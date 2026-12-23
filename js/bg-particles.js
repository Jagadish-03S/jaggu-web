/**
 * JAGADISH.DEV - Interactive Floating Particle & Constellation Network
 * Smooth light-theme background animation with mouse parallax & connecting lines.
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

  const isMobile = width < 768;
  const count = isMobile ? 34 : 72;
  const maxDist = isMobile ? 110 : 145;
  const mouse = { x: -9999, y: -9999, radius: 150 };

  window.addEventListener("mousemove", (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  }, { passive: true });

  window.addEventListener("mouseleave", () => {
    mouse.x = -9999;
    mouse.y = -9999;
  }, { passive: true });

  const palette = [
    "rgba(2, 132, 199, 0.48)",   // sky blue
    "rgba(109, 40, 217, 0.40)",  // violet
    "rgba(8, 145, 178, 0.42)",   // cyan
    "rgba(148, 163, 184, 0.45)"  // silver slate
  ];

  const particles = Array.from({ length: count }, (_, i) => ({
    x: Math.random() * width,
    y: Math.random() * height,
    vx: (Math.random() - 0.5) * 0.65,
    vy: (Math.random() - 0.5) * 0.65,
    r: 2 + Math.random() * 3.8,
    color: palette[i % palette.length],
    pulsePhase: Math.random() * Math.PI * 2,
    pulseSpeed: 0.015 + Math.random() * 0.02
  }));

  function step() {
    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.pulsePhase += p.pulseSpeed;

      // Wrap smoothly around viewport edges
      if (p.x < -10) p.x = width + 10;
      if (p.x > width + 10) p.x = -10;
      if (p.y < -10) p.y = height + 10;
      if (p.y > height + 10) p.y = -10;

      // Soft mouse repulsion/drift
      const dxm = p.x - mouse.x;
      const dym = p.y - mouse.y;
      const distM = Math.hypot(dxm, dym);
      if (distM > 0 && distM < mouse.radius) {
        const force = (mouse.radius - distM) / mouse.radius;
        p.x += (dxm / distM) * force * 1.4;
        p.y += (dym / distM) * force * 1.4;
      }

      // Draw glowing node
      const r = p.r + Math.sin(p.pulsePhase) * 0.9;
      ctx.beginPath();
      ctx.arc(p.x, p.y, Math.max(1, r), 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.fill();

      // Connect nearby particles
      for (let j = i + 1; j < particles.length; j++) {
        const q = particles[j];
        const dx = p.x - q.x;
        const dy = p.y - q.y;
        const dist = Math.hypot(dx, dy);
        if (dist < maxDist) {
          const alpha = (1 - dist / maxDist) * 0.2;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(q.x, q.y);
          ctx.strokeStyle = `rgba(2, 132, 199, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }

      // Connect to mouse cursor
      if (distM < mouse.radius) {
        const alpha = (1 - distM / mouse.radius) * 0.3;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(mouse.x, mouse.y);
        ctx.strokeStyle = `rgba(109, 40, 217, ${alpha.toFixed(3)})`;
        ctx.lineWidth = 1.1;
        ctx.stroke();
      }
    }

    requestAnimationFrame(step);
  }

  requestAnimationFrame(step);
})();
