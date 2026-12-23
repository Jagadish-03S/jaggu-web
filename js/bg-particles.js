/**
 * JAGADISH.DEV - Minimalist Floating Background Particles
 * Clean, airy, uncluttered soft bokeh dots drifting gently across the white gradient.
 */

(function initBgParticles() {
  const canvas = document.getElementById("bg-particles-canvas");
  if (!canvas) return;

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefersReducedMotion) return;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  let width = window.innerWidth;
  let height = window.innerHeight;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener("resize", resize);

  const count = width < 768 ? 14 : 24;
  const palette = [
    "rgba(56, 189, 248, 0.20)",
    "rgba(139, 92, 246, 0.16)",
    "rgba(148, 163, 184, 0.18)"
  ];

  const dots = Array.from({ length: count }, (_, i) => ({
    x: Math.random() * width,
    y: Math.random() * height,
    vx: (Math.random() - 0.5) * 0.28,
    vy: -0.12 - Math.random() * 0.22,
    r: 2.5 + Math.random() * 5.5,
    color: palette[i % palette.length],
    phase: Math.random() * Math.PI * 2
  }));

  function step() {
    ctx.clearRect(0, 0, width, height);

    for (const d of dots) {
      d.x += d.vx;
      d.y += d.vy;
      d.phase += 0.01;

      if (d.y < -20) {
        d.y = height + 20;
        d.x = Math.random() * width;
      }
      if (d.x < -20) d.x = width + 20;
      if (d.x > width + 20) d.x = -20;

      const r = d.r + Math.sin(d.phase) * 0.8;
      ctx.beginPath();
      ctx.arc(d.x, d.y, Math.max(1, r), 0, Math.PI * 2);
      ctx.fillStyle = d.color;
      ctx.fill();
    }

    requestAnimationFrame(step);
  }

  requestAnimationFrame(step);
})();
