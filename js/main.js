/* ==========================================================================
   Jagadish S - Personal Portfolio JavaScript
   Features: Route Map Canvas · Theme Switcher · Ticker · Nav · Form
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initThemeSwitcher();        // 1. Theme Switcher (Dark/Light/System)
  initRouteMapCanvas();       // 2. Interactive Academic + Tech Route Map Canvas
  initMobileNav();            // 3. Mobile Drawer Navigation
  initStickyHeader();         // 4. Sticky Nav + Active Section Observer
  initScrollReveal();         // 5. Scroll Reveal Animations
  initContactForm();          // 6. Contact Form Handler
  initProfileImageFallback(); // 7. Profile Image Fallback
  initResumeButton();         // 8. Resume Download Button
});

/* --------------------------------------------------------------------------
   1. Theme Switcher — Dark / Light / System (Persisted in localStorage)
   -------------------------------------------------------------------------- */
function initThemeSwitcher() {
  const toggleBtn   = document.getElementById('theme-toggle-btn');
  const dropdown    = document.getElementById('theme-dropdown');
  const toggleIcon  = document.getElementById('theme-toggle-icon');
  const toggleLabel = document.getElementById('theme-toggle-label');
  const options     = document.querySelectorAll('.theme-option');

  if (!toggleBtn || !dropdown) return;

  const THEMES = {
    dark:   { icon: '🌙', label: 'Dark',   attr: 'dark'  },
    light:  { icon: '☀️', label: 'Light',  attr: 'light' },
    system: { icon: '💻', label: 'System', attr: null    }
  };

  // Detect system preference
  const prefersDark = () => window.matchMedia('(prefers-color-scheme: dark)').matches;

  // Apply theme to <html> element
  function applyTheme(mode) {
    const html = document.documentElement;
    if (mode === 'dark') {
      html.setAttribute('data-theme', 'dark');
    } else if (mode === 'light') {
      html.setAttribute('data-theme', 'light');
    } else {
      // System default
      html.setAttribute('data-theme', prefersDark() ? 'dark' : 'light');
    }
  }

  // Update the toggle button appearance
  function updateButtonUI(mode) {
    const t = THEMES[mode];
    if (toggleIcon)  toggleIcon.textContent  = t.icon;
    if (toggleLabel) toggleLabel.textContent = t.label;
    options.forEach(opt => {
      opt.classList.toggle('active', opt.dataset.themeVal === mode);
    });
  }

  // Set a theme and persist it
  function setTheme(mode) {
    localStorage.setItem('portfolioTheme', mode);
    applyTheme(mode);
    updateButtonUI(mode);
    closeDropdown();
  }

  // Load persisted theme (default = dark)
  const saved = localStorage.getItem('portfolioTheme') || 'dark';
  applyTheme(saved);
  updateButtonUI(saved);

  // Listen for system preference changes (relevant when mode = "system")
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
    const current = localStorage.getItem('portfolioTheme') || 'dark';
    if (current === 'system') applyTheme('system');
  });

  // Toggle dropdown open/close
  function openDropdown() {
    dropdown.classList.add('open');
    toggleBtn.setAttribute('aria-expanded', 'true');
  }
  function closeDropdown() {
    dropdown.classList.remove('open');
    toggleBtn.setAttribute('aria-expanded', 'false');
  }

  toggleBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    dropdown.classList.contains('open') ? closeDropdown() : openDropdown();
  });

  options.forEach(opt => {
    opt.addEventListener('click', () => setTheme(opt.dataset.themeVal));
  });

  // Close on outside click
  document.addEventListener('click', (e) => {
    if (!e.target.closest('#theme-switcher-wrapper')) closeDropdown();
  });

  // Keyboard accessibility
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeDropdown();
  });
}

/* --------------------------------------------------------------------------
   2. Interactive Technology & Education Route Map Canvas
   
   Renders a live node graph tracing:
     Academic Journey: SSLC → PUC → BE CSE 5th Sem
     Core Technologies: Python · Java · SQL · IoT · DSA
     Tools: GitHub · VS Code · XAMPP · PostgreSQL
     Social Nodes: LinkedIn · Instagram · X · Email
   
   Features:
     - Named, typed nodes with icons/labels
     - Defined edges (relationships)
     - Smooth floating/drifting positions
     - Light pulse animations emanating from nodes
     - Mouse proximity: nodes glow & get repelled
     - Theme-aware colors
   -------------------------------------------------------------------------- */
function initRouteMapCanvas() {
  const canvas = document.getElementById('bg-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let W = 0, H = 0;
  let animId = null;
  let time = 0;

  const mouse = { x: null, y: null, radius: 160 };

  window.addEventListener('mousemove', e => { mouse.x = e.clientX; mouse.y = e.clientY; });
  window.addEventListener('mouseleave', () => { mouse.x = null; mouse.y = null; });

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
    buildNodes();
  }

  // -------- Node Definitions --------
  // Positions are percentages of canvas [x%, y%]
  const NODE_DEFS = [
    // ---- Academic Journey (top-left arc) ----
    { id: 'sslc',    label: 'SSLC',       icon: '🏫', type: 'edu',    px: 0.10, py: 0.20 },
    { id: 'puc',     label: 'PUC',        icon: '📚', type: 'edu',    px: 0.20, py: 0.35 },
    { id: 'be',      label: 'BE CSE',     icon: '🎓', type: 'edu',    px: 0.32, py: 0.48 },

    // ---- Core Technologies (center cluster) ----
    { id: 'python',  label: 'Python',     icon: '🐍', type: 'tech',   px: 0.50, py: 0.38 },
    { id: 'java',    label: 'Java',       icon: '☕', type: 'tech',   px: 0.58, py: 0.28 },
    { id: 'sql',     label: 'SQL',        icon: '🗄️',type: 'tech',   px: 0.52, py: 0.56 },
    { id: 'iot',     label: 'IoT',        icon: '📡', type: 'tech',   px: 0.44, py: 0.63 },
    { id: 'dsa',     label: 'DSA',        icon: '🧠', type: 'tech',   px: 0.64, py: 0.48 },
    { id: 'web',     label: 'Web Dev',    icon: '🌐', type: 'tech',   px: 0.60, py: 0.65 },

    // ---- Tools (right cluster) ----
    { id: 'github',  label: 'GitHub',     icon: '⚙️', type: 'tool',   px: 0.78, py: 0.30 },
    { id: 'vscode',  label: 'VS Code',    icon: '💻', type: 'tool',   px: 0.80, py: 0.48 },
    { id: 'xampp',   label: 'XAMPP',      icon: '🛠️',type: 'tool',   px: 0.75, py: 0.62 },
    { id: 'psql',    label: 'PostgreSQL', icon: '🐘', type: 'tool',   px: 0.68, py: 0.75 },

    // ---- Social Nodes (bottom row) ----
    { id: 'linkedin',label: 'LinkedIn',   icon: '💼', type: 'social', px: 0.20, py: 0.78 },
    { id: 'insta',   label: 'Instagram',  icon: '📸', type: 'social', px: 0.35, py: 0.85 },
    { id: 'twitter', label: 'X',          icon: '✖', type: 'social', px: 0.50, py: 0.80 },
    { id: 'email',   label: 'Email',      icon: '✉️', type: 'social', px: 0.15, py: 0.62 },
  ];

  // -------- Edge Definitions --------
  const EDGE_DEFS = [
    // Academic chain
    ['sslc', 'puc'], ['puc', 'be'],
    // Academic → Tech
    ['be', 'python'], ['be', 'java'], ['be', 'sql'], ['be', 'iot'], ['be', 'dsa'],
    // Tech interconnections
    ['python', 'sql'], ['python', 'iot'], ['java', 'dsa'], ['sql', 'psql'],
    ['dsa', 'python'], ['dsa', 'java'], ['iot', 'web'],
    // Tech → Tools
    ['python', 'vscode'], ['java', 'vscode'], ['web', 'github'],
    ['sql', 'xampp'], ['psql', 'xampp'],
    // Tools interconnections
    ['github', 'vscode'], ['vscode', 'xampp'],
    // Social cluster
    ['email', 'linkedin'], ['linkedin', 'insta'], ['insta', 'twitter'],
    // BE → Social
    ['be', 'linkedin'], ['be', 'email'],
    // GitHub → Social
    ['github', 'linkedin'],
  ];

  // -------- Type Color Map --------
  const TYPE_COLORS = {
    edu:    { base: '#00f2fe', glow: 'rgba(0,242,254,',   radius: 18 },
    tech:   { base: '#9d4edd', glow: 'rgba(157,78,221,',  radius: 15 },
    tool:   { base: '#3b82f6', glow: 'rgba(59,130,246,',  radius: 14 },
    social: { base: '#10b981', glow: 'rgba(16,185,129,',  radius: 13 },
  };

  let nodes = [];
  let edges = [];

  function buildNodes() {
    const nodeMap = {};
    nodes = NODE_DEFS.map(def => {
      const node = {
        ...def,
        x:      def.px * W,
        y:      def.py * H,
        bx:     def.px * W,  // base x
        by:     def.py * H,  // base y
        vx:     (Math.random() - 0.5) * 0.25,
        vy:     (Math.random() - 0.5) * 0.25,
        offset: Math.random() * Math.PI * 2,  // animation phase
        pulses: [],  // light pulses
        pulseTimer: Math.random() * 200,
      };
      nodeMap[def.id] = node;
      return node;
    });

    edges = EDGE_DEFS
      .map(([a, b]) => ({ a: nodeMap[a], b: nodeMap[b] }))
      .filter(e => e.a && e.b);
  }

  // -------- Pulse object --------
  function createPulse(node) {
    return { r: 0, maxR: 55, alpha: 0.7, speed: 0.9 };
  }

  // -------- Drawing Helpers --------
  function isLightTheme() {
    return document.documentElement.getAttribute('data-theme') === 'light';
  }

  function drawEdge(a, b, alpha) {
    const light = isLightTheme();
    const grad = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
    const ca   = TYPE_COLORS[a.type];
    const cb   = TYPE_COLORS[b.type];
    grad.addColorStop(0, ca.glow + alpha * (light ? 0.12 : 0.18) + ')');
    grad.addColorStop(1, cb.glow + alpha * (light ? 0.12 : 0.18) + ')');
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.strokeStyle = grad;
    ctx.globalAlpha = 1;
    ctx.lineWidth   = 0.5;
    ctx.stroke();
  }

  function drawNode(node) {
    const light = isLightTheme();
    const tc    = TYPE_COLORS[node.type];
    const r     = tc.radius;

    // Compute mouse distance for proximity glow
    let proximityGlow = 0;
    if (mouse.x !== null && mouse.y !== null) {
      const dx = mouse.x - node.x;
      const dy = mouse.y - node.y;
      const d  = Math.sqrt(dx * dx + dy * dy);
      if (d < mouse.radius) {
        proximityGlow = 1 - d / mouse.radius;
      }
    }

    // Outer pulse rings
    node.pulses.forEach(p => {
      const a = p.alpha * (1 - p.r / p.maxR) * 0.45;
      ctx.beginPath();
      ctx.arc(node.x, node.y, p.r, 0, Math.PI * 2);
      ctx.strokeStyle = tc.glow + a + ')';
      ctx.globalAlpha = 1;
      ctx.lineWidth   = 0.6;
      ctx.stroke();
    });

    // Proximity glow ring
    if (proximityGlow > 0.05) {
      const glowGrad = ctx.createRadialGradient(node.x, node.y, r * 0.5, node.x, node.y, r * 2);
      glowGrad.addColorStop(0, tc.glow + (proximityGlow * 0.35) + ')');
      glowGrad.addColorStop(1, tc.glow + '0)');
      ctx.beginPath();
      ctx.arc(node.x, node.y, r * 2, 0, Math.PI * 2);
      ctx.fillStyle   = glowGrad;
      ctx.globalAlpha = 1;
      ctx.fill();
    }

    // Node body (filled circle with gradient)
    const bgGrad = ctx.createRadialGradient(node.x - r * 0.3, node.y - r * 0.3, 0, node.x, node.y, r);
    const baseAlpha = light ? 0.1 : 0.13;
    bgGrad.addColorStop(0, tc.glow + (baseAlpha + proximityGlow * 0.2) + ')');
    bgGrad.addColorStop(1, 'rgba(7,11,20,' + (light ? 0.02 : 0.25) + ')');
    ctx.beginPath();
    ctx.arc(node.x, node.y, r, 0, Math.PI * 2);
    ctx.fillStyle   = bgGrad;
    ctx.globalAlpha = 1;
    ctx.fill();

    // Node border ring
    ctx.beginPath();
    ctx.arc(node.x, node.y, r, 0, Math.PI * 2);
    ctx.strokeStyle = tc.glow + (0.28 + proximityGlow * 0.35) + ')';
    ctx.globalAlpha = 1;
    ctx.lineWidth   = proximityGlow > 0.05 ? 1.2 : 0.7;
    ctx.stroke();

    // Emoji icon
    ctx.globalAlpha = light ? 0.55 : 0.65;
    ctx.font        = `${Math.round(r * 0.72)}px serif`;
    ctx.textAlign   = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle   = '#ffffff';
    ctx.fillText(node.icon, node.x, node.y);

    // Label below
    const labelAlpha = light ? 0.4 : 0.5;
    ctx.globalAlpha  = labelAlpha + proximityGlow * 0.25;
    ctx.font         = `600 ${Math.max(8, Math.round(r * 0.5))}px 'Outfit', sans-serif`;
    ctx.fillStyle    = light ? '#334155' : tc.base;
    ctx.shadowBlur   = proximityGlow > 0.1 ? 5 : 0;
    ctx.shadowColor  = tc.base;
    ctx.fillText(node.label, node.x, node.y + r + 11);
    ctx.shadowBlur   = 0;
  }

  // -------- Animation Loop --------
  function animate() {
    ctx.clearRect(0, 0, W, H);
    ctx.globalAlpha = 1;
    time += 0.012;

    const light = isLightTheme();

    nodes.forEach(node => {
      // Gentle drift around base position
      const drift = 10;
      node.x = node.bx + Math.sin(time * 0.4 + node.offset)         * drift;
      node.y = node.by + Math.cos(time * 0.35 + node.offset * 1.3)  * drift;

      // Mouse repulsion
      if (mouse.x !== null && mouse.y !== null) {
        const dx = mouse.x - node.x;
        const dy = mouse.y - node.y;
        const d  = Math.sqrt(dx * dx + dy * dy);
        if (d < mouse.radius && d > 0) {
          const force = (mouse.radius - d) / mouse.radius;
          node.x -= (dx / d) * force * 16;
          node.y -= (dy / d) * force * 16;
        }
      }

      // Pulse emitter
      node.pulseTimer++;
      const interval = node.type === 'edu' ? 160 : 240;
      if (node.pulseTimer > interval) {
        node.pulses.push(createPulse(node));
        node.pulseTimer = 0;
      }

      // Update pulses
      node.pulses = node.pulses.filter(p => p.r < p.maxR);
      node.pulses.forEach(p => {
        p.r     += p.speed;
        p.alpha *= 0.97;
      });
    });

    // Draw edges first (behind nodes)
    edges.forEach(({ a, b }) => {
      const dx = a.x - b.x;
      const dy = a.y - b.y;
      const d  = Math.sqrt(dx * dx + dy * dy);
      const maxD = 0.42 * Math.min(W, H);
      if (d < maxD) {
        const alpha = (1 - d / maxD) * (light ? 0.35 : 0.5);
        drawEdge(a, b, alpha);
      }
    });

    // Draw nodes
    nodes.forEach(node => drawNode(node));

    animId = requestAnimationFrame(animate);
  }

  resize();
  window.addEventListener('resize', () => {
    if (animId) cancelAnimationFrame(animId);
    resize();
    animate();
  });
  animate();
}

/* --------------------------------------------------------------------------
   3. Mobile Drawer Navigation Toggle
   -------------------------------------------------------------------------- */
function initMobileNav() {
  const toggleBtn = document.getElementById('mobile-toggle');
  const navLinks  = document.getElementById('nav-links');
  const navItems  = document.querySelectorAll('.nav-link');

  if (!toggleBtn || !navLinks) return;

  toggleBtn.addEventListener('click', () => {
    navLinks.classList.toggle('open');
    const isExpanded = navLinks.classList.contains('open');
    toggleBtn.setAttribute('aria-expanded', isExpanded);
    toggleBtn.innerHTML = isExpanded ? '<i>✕</i>' : '<i>☰</i>';
  });

  navItems.forEach(item => {
    item.addEventListener('click', () => {
      navLinks.classList.remove('open');
      toggleBtn.innerHTML = '<i>☰</i>';
    });
  });
}

/* --------------------------------------------------------------------------
   4. Sticky Navbar & Active Section Scroll Observer
   -------------------------------------------------------------------------- */
function initStickyHeader() {
  const navbar   = document.getElementById('navbar');
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');

  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 50);

    let current = '';
    sections.forEach(section => {
      const sectionTop    = section.offsetTop - 130;
      const sectionHeight = section.offsetHeight;
      if (window.scrollY >= sectionTop && window.scrollY < sectionTop + sectionHeight) {
        current = section.getAttribute('id');
      }
    });

    navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${current}`) {
        link.classList.add('active');
      }
    });
  });
}

/* --------------------------------------------------------------------------
   5. Scroll Reveal Animations (IntersectionObserver)
   -------------------------------------------------------------------------- */
function initScrollReveal() {
  const revealElements = document.querySelectorAll('.reveal');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) entry.target.classList.add('active');
    });
  }, { root: null, rootMargin: '0px', threshold: 0.12 });

  revealElements.forEach(el => observer.observe(el));
}

/* --------------------------------------------------------------------------
   6. Contact Form Handler & Toast Feedback
   -------------------------------------------------------------------------- */
function initContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name    = document.getElementById('form-name').value.trim();
    const email   = document.getElementById('form-email').value.trim();
    const message = document.getElementById('form-message').value.trim();

    if (!name || !email || !message) {
      showToast('Please fill in all required fields.', 'warning');
      return;
    }

    showToast(`Thank you, ${name}! Your message has been sent successfully.`, 'success');
    form.reset();
  });
}

function showToast(message, type = 'success') {
  let toast = document.getElementById('toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast';
    toast.className = 'toast-notification';
    document.body.appendChild(toast);
  }

  const icon = type === 'success' ? '✓' : '⚠️';
  toast.innerHTML = `<span style="font-weight:bold;font-size:1.1rem;color:var(--accent-cyan)">${icon}</span> <span>${message}</span>`;
  toast.classList.add('show');

  setTimeout(() => toast.classList.remove('show'), 4200);
}

/* --------------------------------------------------------------------------
   7. Profile Image Fallback
   -------------------------------------------------------------------------- */
function initProfileImageFallback() {
  const profileImg = document.getElementById('profile-img');
  const fallback   = document.getElementById('profile-fallback');
  if (!profileImg || !fallback) return;

  const exts = ['assets/profile.jpg', 'assets/profile.png', 'assets/profile.jpeg', 'assets/profile.webp'];
  let idx = 0;

  profileImg.addEventListener('error', () => {
    idx++;
    if (idx < exts.length) {
      profileImg.src = exts[idx];
    } else {
      profileImg.style.display = 'none';
      fallback.style.display   = 'flex';
    }
  });

  profileImg.addEventListener('load', () => {
    profileImg.style.display = 'block';
    fallback.style.display   = 'none';
  });
}

/* --------------------------------------------------------------------------
   8. Resume Button Handler
   -------------------------------------------------------------------------- */
function initResumeButton() {
  const resumeBtn = document.getElementById('resume-btn');
  if (!resumeBtn) return;

  resumeBtn.addEventListener('click', () => {
    fetch('assets/resume.pdf', { method: 'HEAD' })
      .then(res => {
        if (!res.ok) showToast('Resume pending upload — add resume.pdf to assets/.', 'warning');
      })
      .catch(() => {/* local protocol fallback */});
  });
}
