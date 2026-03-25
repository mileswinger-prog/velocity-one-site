/* ===== VELOCITY ONE — Premium Interactions ===== */
/* Inspired by Terminal Industries: restrained, smooth, intentional. */

// --- Custom Cursor ---
const cursorDot = document.createElement('div');
cursorDot.className = 'cursor-dot';
document.body.appendChild(cursorDot);

const cursorRing = document.createElement('div');
cursorRing.className = 'cursor-ring';
document.body.appendChild(cursorRing);

let mouseX = -100, mouseY = -100;
let ringX = -100, ringY = -100;

document.addEventListener('mousemove', (e) => {
  mouseX = e.clientX;
  mouseY = e.clientY;
  cursorDot.style.left = mouseX + 'px';
  cursorDot.style.top = mouseY + 'px';
});

function animateRing() {
  ringX += (mouseX - ringX) * 0.12;
  ringY += (mouseY - ringY) * 0.12;
  cursorRing.style.left = ringX + 'px';
  cursorRing.style.top = ringY + 'px';
  requestAnimationFrame(animateRing);
}
animateRing();

// Hover state for interactive elements
const interactiveElements = document.querySelectorAll('a, button, input, textarea, select, .feature-card, .tier-card, .team-card');
interactiveElements.forEach((el) => {
  el.addEventListener('mouseenter', () => {
    cursorDot.classList.add('hovering');
    cursorRing.classList.add('hovering');
  });
  el.addEventListener('mouseleave', () => {
    cursorDot.classList.remove('hovering');
    cursorRing.classList.remove('hovering');
  });
});

// Hide cursor when leaving window
document.addEventListener('mouseleave', () => {
  cursorDot.style.opacity = '0';
  cursorRing.style.opacity = '0';
});
document.addEventListener('mouseenter', () => {
  cursorDot.style.opacity = '1';
  cursorRing.style.opacity = '1';
});


// --- Welcome Intro Animation (homepage only) ---
const introOverlay = document.getElementById('intro-overlay');
if (introOverlay) {
  document.body.classList.add('intro-active');

  // Store original x2 values for speed lines before GSAP manipulates them
  document.querySelectorAll('#speed-lines line').forEach(line => {
    line.dataset.origX2 = line.getAttribute('x2');
  });

  const tl = gsap.timeline({
    onComplete: () => {
      introOverlay.classList.add('done');
      document.body.classList.remove('intro-active');
      setTimeout(() => { introOverlay.remove(); }, 800);
    },
  });

  // Set initial hidden states for all SVG elements
  tl.set('#chev-1, #chev-2, #chev-3', { opacity: 0, x: -100 })
    .set('#speed-lines line', { opacity: 0 })
    .set('#intro-text-velocity', { opacity: 0, x: 30 })
    .set('#intro-text-one', { opacity: 0, x: 20, scale: 1.1, transformOrigin: 'left center' })
    .set('#intro-text-sub', { opacity: 0, y: 6 })

  // Reveal the wrapper (fades in from CSS opacity: 0)
  .to('.intro-logo-wrap', {
    opacity: 1, scale: 1, y: 0,
    duration: 0.3, ease: 'power2.out'
  })

  // 1. Chevrons fly in from left, staggered back-to-front
  .to('#chev-3', {
    x: 0, opacity: 0.5, duration: 0.5, ease: 'power3.out'
  }, 0.35)
  .to('#chev-2', {
    x: 0, opacity: 0.7, duration: 0.5, ease: 'power3.out'
  }, 0.45)
  .to('#chev-1', {
    x: 0, opacity: 0.9, duration: 0.5, ease: 'power3.out'
  }, 0.55)

  // 2. Speed lines shoot across
  .to('#speed-lines line', {
    opacity: function(i, el) { return parseFloat(el.dataset.origOpacity || el.getAttribute('opacity')) || 0.5; },
    duration: 0.4,
    stagger: 0.06,
    ease: 'power2.out'
  }, 0.7)

  // 3. "VELOCITY" text slides in
  .to('#intro-text-velocity', {
    x: 0, opacity: 1, duration: 0.6, ease: 'power2.out'
  }, 0.65)

  // 4. "ONE" text punches in
  .to('#intro-text-one', {
    x: 0, opacity: 1, scale: 1, duration: 0.5, ease: 'back.out(1.4)'
  }, 0.85)

  // 5. Subtitle fades in
  .to('#intro-text-sub', {
    opacity: 1, y: 0, duration: 0.5, ease: 'power2.out'
  }, 1.05)

  // 6. Accent line sweeps open
  .to('.intro-line', {
    width: '220px',
    duration: 0.6,
    ease: 'power2.inOut',
  }, 1.1)

  // 7. Glow pulse on the whole SVG
  .to('#intro-logo-svg', {
    filter: 'drop-shadow(0 0 50px rgba(60, 200, 224, 0.3))',
    duration: 0.5,
    ease: 'power1.inOut',
  }, 1.2)

  // 8. Hold for impact
  .to({}, { duration: 0.9 })

  // 9. Fade out — everything drifts up and fades
  .to('.intro-logo-wrap', {
    opacity: 0,
    y: -20,
    scale: 1.02,
    duration: 0.7,
    ease: 'power2.in',
  })
  .to('.intro-line', {
    opacity: 0,
    width: '0px',
    duration: 0.4,
  }, '-=0.5');
}

// --- Smooth Scrolling with Lenis (tuned for buttery feel) ---
const lenis = new Lenis({
  duration: 1.6,
  easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
  smooth: true,
  smoothTouch: false,
  wheelMultiplier: 0.8,
  touchMultiplier: 1.5,
});

gsap.registerPlugin(ScrollTrigger);

// Connect Lenis to GSAP ScrollTrigger
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((time) => { lenis.raf(time * 1000); });
gsap.ticker.lagSmoothing(0);

// --- Navigation ---
const nav = document.querySelector('.nav');
if (nav) {
  ScrollTrigger.create({
    start: 50,
    onUpdate: (self) => {
      nav.classList.toggle('scrolled', self.scroll() > 50);
    },
  });
}

// Mobile toggle
const navToggle = document.querySelector('.nav-toggle');
const navLinks = document.querySelector('.nav-links');
if (navToggle && navLinks) {
  navToggle.addEventListener('click', () => {
    navLinks.classList.toggle('open');
    const spans = navToggle.querySelectorAll('span');
    const isOpen = navLinks.classList.contains('open');
    spans[0].style.transform = isOpen ? 'rotate(45deg) translate(5px, 5px)' : '';
    spans[1].style.opacity = isOpen ? '0' : '';
    spans[2].style.transform = isOpen ? 'rotate(-45deg) translate(5px, -5px)' : '';
  });
}

// Active nav link
const currentPath = window.location.pathname;
document.querySelectorAll('.nav-links a').forEach((link) => {
  const href = link.getAttribute('href');
  if (currentPath.endsWith(href) || (currentPath === '/' && href === 'index.html')) {
    link.classList.add('active');
  }
});


/* ==============================================
   SCROLL ANIMATIONS — Smooth fade-ups.
   ============================================== */

// --- Generic fade-up ---
gsap.utils.toArray('.anim-fade-up').forEach((el) => {
  gsap.fromTo(el,
    { y: 40, opacity: 0 },
    {
      y: 0,
      opacity: 1,
      duration: 1.2,
      ease: 'power2.out',
      scrollTrigger: {
        trigger: el,
        start: 'top 88%',
        toggleActions: 'play none none none',
      },
    }
  );
});

// --- Fade in (no movement) ---
gsap.utils.toArray('.anim-fade-in').forEach((el) => {
  gsap.fromTo(el,
    { opacity: 0 },
    {
      opacity: 1,
      duration: 1.4,
      ease: 'power2.out',
      scrollTrigger: {
        trigger: el,
        start: 'top 88%',
        toggleActions: 'play none none none',
      },
    }
  );
});

// --- Slide from left ---
gsap.utils.toArray('.anim-slide-left').forEach((el) => {
  gsap.fromTo(el,
    { x: -60, opacity: 0 },
    {
      x: 0,
      opacity: 1,
      duration: 1.2,
      ease: 'power2.out',
      scrollTrigger: {
        trigger: el,
        start: 'top 85%',
        toggleActions: 'play none none none',
      },
    }
  );
});

// --- Slide from right ---
gsap.utils.toArray('.anim-slide-right').forEach((el) => {
  gsap.fromTo(el,
    { x: 60, opacity: 0 },
    {
      x: 0,
      opacity: 1,
      duration: 1.2,
      ease: 'power2.out',
      scrollTrigger: {
        trigger: el,
        start: 'top 85%',
        toggleActions: 'play none none none',
      },
    }
  );
});

// --- Scale in ---
gsap.utils.toArray('.anim-scale-in').forEach((el) => {
  gsap.fromTo(el,
    { scale: 0.95, opacity: 0 },
    {
      scale: 1,
      opacity: 1,
      duration: 1.2,
      ease: 'power2.out',
      scrollTrigger: {
        trigger: el,
        start: 'top 88%',
        toggleActions: 'play none none none',
      },
    }
  );
});


/* ==============================================
   STAGGERED GRID ANIMATIONS
   ============================================== */

gsap.utils.toArray('.features-grid, .tier-grid, .stats-row, .team-grid, .faq-grid, .use-cases-grid').forEach((grid) => {
  const items = grid.children;
  gsap.fromTo(items,
    { y: 30, opacity: 0 },
    {
      y: 0,
      opacity: 1,
      duration: 0.8,
      stagger: 0.1,
      ease: 'power2.out',
      scrollTrigger: {
        trigger: grid,
        start: 'top 85%',
        toggleActions: 'play none none none',
      },
    }
  );
});


/* ==============================================
   WORD-BY-WORD TEXT REVEAL
   ============================================== */

gsap.utils.toArray('.word-reveal').forEach((el) => {
  const text = el.textContent.trim();
  el.innerHTML = '';
  const words = text.split(/\s+/);

  words.forEach((word, i) => {
    const span = document.createElement('span');
    span.className = 'word';
    span.textContent = word;
    el.appendChild(span);
    if (i < words.length - 1) {
      el.appendChild(document.createTextNode(' '));
    }
  });

  const wordSpans = el.querySelectorAll('.word');

  wordSpans.forEach((span, i) => {
    gsap.fromTo(span,
      { opacity: 0.15 },
      {
        opacity: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: el,
          start: 'top 75%',
          end: 'bottom 40%',
          scrub: 0.3,
          onUpdate: (self) => {
            const wordStart = i / wordSpans.length;
            const wordEnd = (i + 1) / wordSpans.length;
            const p = self.progress;

            if (p >= wordEnd) {
              span.style.opacity = 1;
            } else if (p >= wordStart) {
              const local = (p - wordStart) / (wordEnd - wordStart);
              span.style.opacity = 0.15 + (0.85 * local);
            } else {
              span.style.opacity = 0.15;
            }
          },
        },
      }
    );
  });
});


/* ==============================================
   CINEMATIC HERO SCROLL SEQUENCE
   ============================================== */

const heroSequence = document.getElementById('hero-sequence');
if (heroSequence) {

  // --- Pin the hero viewport while scrolling through the sequence ---
  ScrollTrigger.create({
    trigger: '#hero-sequence',
    start: 'top top',
    end: 'bottom bottom',
    pin: '#hero-pin',
    pinSpacing: false,
  });

  // --- Video parallax (slow drift) ---
  const heroVid = document.querySelector('.hero-video-wrap video');
  if (heroVid) {
    gsap.to(heroVid, {
      scale: 1.15,
      ease: 'none',
      scrollTrigger: {
        trigger: '#hero-sequence',
        start: 'top top',
        end: 'bottom bottom',
        scrub: true,
      },
    });
  }

  // --- Overlay darkens as you scroll deeper ---
  gsap.fromTo('#hero-overlay',
    { opacity: 0.15 },
    {
      opacity: 0.75,
      ease: 'power1.in',
      scrollTrigger: {
        trigger: '#hero-sequence',
        start: 'top top',
        end: '70% top',
        scrub: true,
      },
    }
  );

  // --- Particles fade in during mid-scroll ---
  const particleCanvas = document.getElementById('hero-particles');
  if (particleCanvas) {
    gsap.to(particleCanvas, {
      opacity: 0.6,
      ease: 'none',
      scrollTrigger: {
        trigger: '#hero-sequence',
        start: '20% top',
        end: '50% top',
        scrub: true,
      },
    });

    // Initialize particle system
    const pCtx = particleCanvas.getContext('2d');
    let pW, pH, dots = [];

    function resizeParticles() {
      pW = particleCanvas.width = particleCanvas.parentElement.offsetWidth;
      pH = particleCanvas.height = particleCanvas.parentElement.offsetHeight;
      dots = [];
      const count = Math.floor((pW * pH) / 12000);
      for (let i = 0; i < count; i++) {
        dots.push({
          x: Math.random() * pW,
          y: Math.random() * pH,
          r: Math.random() * 1.5 + 0.3,
          vx: (Math.random() - 0.5) * 0.15,
          vy: (Math.random() - 0.5) * 0.15,
          o: Math.random() * 0.4 + 0.05,
        });
      }
    }

    function drawParticles() {
      pCtx.clearRect(0, 0, pW, pH);
      dots.forEach(d => {
        pCtx.beginPath();
        pCtx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        pCtx.fillStyle = `rgba(0, 212, 170, ${d.o})`;
        pCtx.fill();
        d.x += d.vx;
        d.y += d.vy;
        if (d.x < 0 || d.x > pW) d.vx *= -1;
        if (d.y < 0 || d.y > pH) d.vy *= -1;
      });
      requestAnimationFrame(drawParticles);
    }

    resizeParticles();
    drawParticles();
    window.addEventListener('resize', resizeParticles);
  }

  // --- Fiber glow lines draw in ---
  const fiberLines = document.querySelectorAll('.fiber-line');
  fiberLines.forEach(line => {
    const length = line.getTotalLength();
    line.style.strokeDasharray = length;
    line.style.strokeDashoffset = length;
  });

  gsap.to('#hero-fiber-lines', {
    opacity: 1,
    ease: 'none',
    scrollTrigger: {
      trigger: '#hero-sequence',
      start: '30% top',
      end: '45% top',
      scrub: true,
    },
  });

  gsap.to('.fiber-line', {
    strokeDashoffset: 0,
    ease: 'none',
    stagger: 0.05,
    scrollTrigger: {
      trigger: '#hero-sequence',
      start: '30% top',
      end: '70% top',
      scrub: true,
    },
  });

  // --- Scroll text phases ---

  // Initial phase: visible on load, fades out as you start scrolling
  gsap.fromTo('#phase-initial',
    { opacity: 1, y: 0 },
    {
      opacity: 0, y: -50, ease: 'power2.in',
      scrollTrigger: { trigger: '#hero-sequence', start: 'top top', end: '12% top', scrub: true },
    }
  );

  // Phase 2: Deals per rep (12% - 35%)
  gsap.fromTo('#phase-2', { opacity: 0, y: 50, scale: 0.95 }, {
    opacity: 1, y: 0, scale: 1, ease: 'power2.out',
    scrollTrigger: { trigger: '#hero-sequence', start: '12% top', end: '18% top', scrub: true },
  });
  gsap.to('#phase-2', {
    opacity: 0, y: -40, ease: 'power2.in',
    scrollTrigger: { trigger: '#hero-sequence', start: '30% top', end: '36% top', scrub: true },
  });

  // Phase 4: Close rate stat (36% - 58%)
  gsap.fromTo('#phase-4', { opacity: 0, y: 40 }, {
    opacity: 1, y: 0, ease: 'power2.out',
    scrollTrigger: { trigger: '#hero-sequence', start: '36% top', end: '42% top', scrub: true },
  });
  gsap.to('#phase-4', {
    opacity: 0, y: -30, ease: 'power2.in',
    scrollTrigger: { trigger: '#hero-sequence', start: '52% top', end: '58% top', scrub: true },
  });

  // Phase 5: CTA (58% - stays visible through end of pin)
  gsap.fromTo('#phase-5', { opacity: 0, y: 30 }, {
    opacity: 1, y: 0, ease: 'power2.out',
    scrollTrigger: { trigger: '#hero-sequence', start: '58% top', end: '64% top', scrub: true },
  });

}


/* ==============================================
   VIDEO SECTIONS — Gentle parallax
   ============================================== */

gsap.utils.toArray('.video-section').forEach((section) => {
  const video = section.querySelector('video');
  if (!video) return;

  gsap.to(video, {
    yPercent: 10,
    ease: 'none',
    scrollTrigger: {
      trigger: section,
      start: 'top bottom',
      end: 'bottom top',
      scrub: true,
    },
  });
});


/* ==============================================
   SPLIT SECTION MEDIA — Gentle float parallax
   ============================================== */

gsap.utils.toArray('.split-media').forEach((media) => {
  gsap.fromTo(media,
    { y: 30 },
    {
      y: -30,
      ease: 'none',
      scrollTrigger: {
        trigger: media,
        start: 'top bottom',
        end: 'bottom top',
        scrub: true,
      },
    }
  );
});


/* ==============================================
   NUMBER COUNTERS — Count up on scroll enter
   ============================================== */

gsap.utils.toArray('.counter').forEach((counter) => {
  const target = parseInt(counter.getAttribute('data-target'), 10);
  const suffix = counter.getAttribute('data-suffix') || '';
  const prefix = counter.getAttribute('data-prefix') || '';

  const obj = { val: 0 };
  gsap.to(obj, {
    val: target,
    duration: 2,
    ease: 'power2.out',
    scrollTrigger: {
      trigger: counter,
      start: 'top 88%',
      toggleActions: 'play none none none',
    },
    onUpdate: () => {
      counter.textContent = prefix + Math.round(obj.val).toLocaleString() + suffix;
    },
  });
});


/* ==============================================
   PARTICLES — Subtle floating dots
   ============================================== */

function initParticles(canvasId) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let width, height, particles;

  function resize() {
    width = canvas.width = canvas.parentElement.offsetWidth;
    height = canvas.height = canvas.parentElement.offsetHeight;
  }

  function createParticles() {
    particles = [];
    const count = Math.floor((width * height) / 20000);
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: Math.random() * 1.2 + 0.3,
        vx: (Math.random() - 0.5) * 0.2,
        vy: (Math.random() - 0.5) * 0.2,
        opacity: Math.random() * 0.3 + 0.05,
      });
    }
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);
    particles.forEach((p) => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(0, 212, 170, ${p.opacity})`;
      ctx.fill();
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0 || p.x > width) p.vx *= -1;
      if (p.y < 0 || p.y > height) p.vy *= -1;
    });
    requestAnimationFrame(draw);
  }

  resize();
  createParticles();
  draw();
  window.addEventListener('resize', () => { resize(); createParticles(); });
}

document.querySelectorAll('[data-particles]').forEach((el) => {
  const canvas = document.createElement('canvas');
  canvas.id = 'particles-' + Math.random().toString(36).substr(2, 9);
  canvas.style.cssText = 'position:absolute;inset:0;pointer-events:none;';
  el.style.position = 'relative';
  el.appendChild(canvas);
  initParticles(canvas.id);
});


/* ==============================================
   SECTION PARALLAX — Subtle background movement
   for depth on scroll
   ============================================== */

gsap.utils.toArray('.grid-bg').forEach((bg) => {
  gsap.to(bg, {
    y: -40,
    ease: 'none',
    scrollTrigger: {
      trigger: bg.parentElement,
      start: 'top bottom',
      end: 'bottom top',
      scrub: true,
    },
  });
});


/* ==============================================
   ANIMATED GRADIENT BORDER for featured tier card
   Uses a rotating pseudo-element via CSS animation.
   We also add a subtle glow pulse via JS.
   ============================================== */

const featuredCard = document.querySelector('.tier-card.featured');
if (featuredCard) {
  // Create an animated gradient border element
  const borderEl = document.createElement('div');
  borderEl.style.cssText = `
    position: absolute;
    inset: -1px;
    border-radius: 17px;
    z-index: -1;
    pointer-events: none;
    overflow: hidden;
  `;

  const spinner = document.createElement('div');
  spinner.style.cssText = `
    position: absolute;
    top: 50%;
    left: 50%;
    width: 200%;
    height: 200%;
    transform: translate(-50%, -50%);
    background: conic-gradient(from 0deg, #00d4aa, #0099ff, transparent, #00d4aa);
    animation: featured-spin 4s linear infinite;
    opacity: 0.3;
  `;

  // Add keyframes dynamically
  if (!document.getElementById('featured-spin-style')) {
    const style = document.createElement('style');
    style.id = 'featured-spin-style';
    style.textContent = `
      @keyframes featured-spin {
        to { transform: translate(-50%, -50%) rotate(360deg); }
      }
    `;
    document.head.appendChild(style);
  }

  borderEl.appendChild(spinner);
  featuredCard.style.position = 'relative';
  featuredCard.appendChild(borderEl);
}


/* ==============================================
   RECRUITING NARRATIVE — Scroll-Pinned Story
   ============================================== */

if (document.getElementById('recruit-narrative')) {

  const rn = '#recruit-narrative';

  // Phase 1: Hook — visible at start, fades out
  gsap.fromTo('#recruit-hook',
    { opacity: 1, y: 0 },
    {
      opacity: 0, y: -60, ease: 'power2.in',
      scrollTrigger: { trigger: rn, start: 'top top', end: '15% top', scrub: true },
    }
  );

  // Phase 2: "Let us prove it" (15% - 35%)
  gsap.fromTo('#recruit-proof',
    { opacity: 0, y: 50, scale: 0.95 },
    {
      opacity: 1, y: 0, scale: 1, ease: 'power2.out',
      scrollTrigger: { trigger: rn, start: '15% top', end: '22% top', scrub: true },
    }
  );
  gsap.to('#recruit-proof', {
    opacity: 0, y: -50, ease: 'power2.in',
    scrollTrigger: { trigger: rn, start: '30% top', end: '37% top', scrub: true },
  });

  // Phase 3: Simone's story (37% - 60%)
  gsap.fromTo('#recruit-story',
    { opacity: 0, y: 40 },
    {
      opacity: 1, y: 0, ease: 'power2.out',
      scrollTrigger: { trigger: rn, start: '37% top', end: '44% top', scrub: true },
    }
  );
  gsap.to('#recruit-story', {
    opacity: 0, y: -40, ease: 'power2.in',
    scrollTrigger: { trigger: rn, start: '55% top', end: '62% top', scrub: true },
  });

  // Phase 4: "Dozens of Simones" (62% - 80%)
  gsap.fromTo('#recruit-dozens',
    { opacity: 0, y: 40 },
    {
      opacity: 1, y: 0, ease: 'power2.out',
      scrollTrigger: { trigger: rn, start: '62% top', end: '68% top', scrub: true },
    }
  );
  gsap.to('#recruit-dozens', {
    opacity: 0, y: -30, ease: 'power2.in',
    scrollTrigger: { trigger: rn, start: '74% top', end: '80% top', scrub: true },
  });

  // Phase 5: "You could be next" + Apply CTA (80% - stays)
  gsap.fromTo('#recruit-apply',
    { opacity: 0, y: 30, scale: 0.95 },
    {
      opacity: 1, y: 0, scale: 1, ease: 'power2.out',
      scrollTrigger: { trigger: rn, start: '80% top', end: '88% top', scrub: true },
    }
  );
}

// ── Beyond the Door — Scroll-Driven Financial Ecosystem ──
if (document.getElementById('beyond-narrative')) {

  const bn = '#beyond-narrative';

  // Phase 1: Hook — visible at start, fades out (0% - 15%)
  gsap.fromTo('#beyond-hook',
    { opacity: 1, y: 0 },
    {
      opacity: 0, y: -60, ease: 'power2.in',
      scrollTrigger: { trigger: bn, start: 'top top', end: '12% top', scrub: true },
    }
  );

  // Phase 2: Earn (12% - 32%)
  gsap.fromTo('#beyond-earn',
    { opacity: 0, y: 50, scale: 0.95 },
    {
      opacity: 1, y: 0, scale: 1, ease: 'power2.out',
      scrollTrigger: { trigger: bn, start: '12% top', end: '20% top', scrub: true },
    }
  );
  gsap.to('#beyond-earn', {
    opacity: 0, y: -50, ease: 'power2.in',
    scrollTrigger: { trigger: bn, start: '28% top', end: '35% top', scrub: true },
  });

  // Phase 3: Invest (35% - 55%)
  gsap.fromTo('#beyond-invest',
    { opacity: 0, y: 50, scale: 0.95 },
    {
      opacity: 1, y: 0, scale: 1, ease: 'power2.out',
      scrollTrigger: { trigger: bn, start: '35% top', end: '43% top', scrub: true },
    }
  );
  gsap.to('#beyond-invest', {
    opacity: 0, y: -50, ease: 'power2.in',
    scrollTrigger: { trigger: bn, start: '50% top', end: '57% top', scrub: true },
  });

  // Phase 4: Launch (57% - 77%)
  gsap.fromTo('#beyond-launch',
    { opacity: 0, y: 50, scale: 0.95 },
    {
      opacity: 1, y: 0, scale: 1, ease: 'power2.out',
      scrollTrigger: { trigger: bn, start: '57% top', end: '65% top', scrub: true },
    }
  );
  gsap.to('#beyond-launch', {
    opacity: 0, y: -50, ease: 'power2.in',
    scrollTrigger: { trigger: bn, start: '72% top', end: '79% top', scrub: true },
  });

  // Phase 5: Closer — "launchpad" (79% - stays)
  gsap.fromTo('#beyond-closer',
    { opacity: 0, y: 30, scale: 0.95 },
    {
      opacity: 1, y: 0, scale: 1, ease: 'power2.out',
      scrollTrigger: { trigger: bn, start: '79% top', end: '88% top', scrub: true },
    }
  );
}

console.log('Velocity One — premium mode');
