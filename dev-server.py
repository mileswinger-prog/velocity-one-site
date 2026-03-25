#!/usr/bin/env python3
"""
Lightweight dev server with live reload for local development.
Run: python dev-server.py
Then open http://localhost:3000 in your browser.
Any file changes will auto-refresh the page.
"""

import http.server
import socketserver
import os
import json
import time
import threading
import hashlib

PORT = 3000
DIRECTORY = os.path.dirname(os.path.abspath(__file__))

# Track file modification times
file_hashes = {}
last_change_time = time.time()

LIVE_RELOAD_SCRIPT = """
<!-- Live Reload - Dev Server -->
<script>
(function() {
  let lastCheck = 0;
  async function checkForChanges() {
    try {
      const res = await fetch('/__reload_check');
      const data = await res.json();
      if (lastCheck > 0 && data.lastChange > lastCheck) {
        location.reload();
      }
      lastCheck = data.lastChange;
    } catch(e) {}
  }
  setInterval(checkForChanges, 800);
})();
</script>
"""

def scan_files():
    """Scan all project files and return a combined hash."""
    global last_change_time
    changed = False
    for root, dirs, files in os.walk(DIRECTORY):
        # Skip hidden dirs and node_modules
        dirs[:] = [d for d in dirs if not d.startswith('.') and d != 'node_modules' and d != '__pycache__']
        for f in files:
            if f == 'dev-server.py':
                continue
            filepath = os.path.join(root, f)
            ext = os.path.splitext(f)[1].lower()
            if ext in ('.html', '.css', '.js', '.svg', '.json'):
                try:
                    mtime = os.path.getmtime(filepath)
                    old_mtime = file_hashes.get(filepath)
                    if old_mtime is not None and mtime != old_mtime:
                        changed = True
                        print(f"  Changed: {os.path.relpath(filepath, DIRECTORY)}")
                    file_hashes[filepath] = mtime
                except OSError:
                    pass
    if changed:
        last_change_time = time.time()

def file_watcher():
    """Background thread that watches for file changes."""
    while True:
        scan_files()
        time.sleep(0.5)

class DevHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=DIRECTORY, **kwargs)

    def do_GET(self):
        # Serve reload check endpoint
        if self.path == '/__reload_check':
            self.send_response(200)
            self.send_header('Content-Type', 'application/json')
            self.send_header('Cache-Control', 'no-cache')
            self.end_headers()
            self.wfile.write(json.dumps({"lastChange": last_change_time}).encode())
            return

        # For HTML files, inject the live reload script
        if self.path.endswith('.html') or self.path == '/' or self.path.endswith('/'):
            return self.serve_html_with_reload()

        return super().do_GET()

    def serve_html_with_reload(self):
        # Determine file path
        path = self.path
        if path == '/' or path.endswith('/'):
            path = path + 'index.html'

        filepath = os.path.join(DIRECTORY, path.lstrip('/'))
        try:
            with open(filepath, 'r', encoding='utf-8') as f:
                content = f.read()

            # Inject live reload script before </body>
            if '</body>' in content:
                content = content.replace('</body>', LIVE_RELOAD_SCRIPT + '</body>')

            encoded = content.encode('utf-8')
            self.send_response(200)
            self.send_header('Content-Type', 'text/html; charset=utf-8')
            self.send_header('Content-Length', len(encoded))
            self.send_header('Cache-Control', 'no-cache')
            self.end_headers()
            self.wfile.write(encoded)
        except FileNotFoundError:
            self.send_error(404, "File not found")

    def log_message(self, format, *args):
        # Suppress reload check logs
        if '/__reload_check' not in str(args):
            super().log_message(format, *args)

def main():
    # Initial scan
    scan_files()

    # Start file watcher thread
    watcher = threading.Thread(target=file_watcher, daemon=True)
    watcher.start()

    # Start server
    with socketserver.TCPServer(("", PORT), DevHandler) as httpd:
        print(f"""
  +----------------------------------------------+
  |   Velocity One -- Dev Server Running         |
  +----------------------------------------------+
  |                                              |
  |   Local:  http://localhost:{PORT}              |
  |                                              |
  |   * Live reload enabled                      |
  |   * Edit any HTML/CSS/JS file and the        |
  |     browser will refresh automatically       |
  |                                              |
  |   Press Ctrl+C to stop                       |
  +----------------------------------------------+
""")
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\n  Server stopped.")

if __name__ == '__main__':
    main()
