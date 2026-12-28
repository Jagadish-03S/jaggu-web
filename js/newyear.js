/**
 * JAGADISH.DEV - New Year 2027 Special Decoration
 * Lightweight champagne-gold & sky-blue sparkle confetti + live countdown to 2027.
 */

(function initNewYear2027() {
  const banner = document.getElementById("ny-banner");
  const countdownEl = document.getElementById("ny-countdown");
  const celebrateBtn = document.getElementById("ny-celebrate-btn");
  const closeBtn = document.getElementById("ny-close-btn");
  const canvas = document.getElementById("ny-confetti-canvas");

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Respect per-session banner dismiss
  if (banner) {
    try {
      if (sessionStorage.getItem("ny2027_banner_closed") === "1") {
        banner.hidden = true;
      }
    } catch {
      // Ignore storage errors
    }

    if (closeBtn) {
      closeBtn.addEventListener("click", () => {
        banner.hidden = true;
        try {
          sessionStorage.setItem("ny2027_banner_closed", "1");
        } catch {
          // Ignore
        }
      });
    }
  }

  // Live countdown to New Year 2027
  if (countdownEl) {
    const target = new Date("2027-01-01T00:00:00+05:30").getTime();

    const updateCountdown = () => {
      const now = Date.now();
      const diff = target - now;

      if (diff <= 0) {
        countdownEl.textContent = "Welcome 2027! ✨";
        return;
      }

      const d = Math.floor(diff / 86400000);
      const h = Math.floor((diff % 86400000) / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      countdownEl.textContent = `${d}d ${String(h).padStart(2, "0")}h ${String(m).padStart(2, "0")}m ${String(s).padStart(2, "0")}s to 2027`;
    };

    updateCountdown();
    setInterval(updateCountdown, 1000);
  }

  // Classy gold, champagne, sky-blue & violet confetti burst
  if (!canvas || prefersReduced) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  let pieces = [];
  let animId = null;

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener("resize", resize);

  const colors = ["#d4af37", "#f59e0b", "#fde68a", "#0284c7", "#8b5cf6", "#38bdf8"];

  function launchBurst(count = 75) {
    const w = canvas.width;
    for (let i = 0; i < count; i++) {
      pieces.push({
        x: Math.random() * w,
        y: -15 - Math.random() * 140,
        vx: (Math.random() - 0.5) * 3.2,
        vy: 2.2 + Math.random() * 3.4,
        size: 5 + Math.random() * 6,
        color: colors[Math.floor(Math.random() * colors.length)],
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.16,
        shape: i % 3 === 0 ? "circle" : "rect",
        alpha: 0.92
      });
    }
    if (!animId) animate();
  }

  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    pieces = pieces.filter((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vrot;
      p.vy += 0.03; // gentle gravity
      if (p.y > canvas.height * 0.78) {
        p.alpha -= 0.02;
      }

      if (p.alpha <= 0 || p.y > canvas.height + 30) return false;

      ctx.save();
      ctx.globalAlpha = Math.max(0, p.alpha);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      if (p.shape === "circle") {
        ctx.beginPath();
        ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.6);
      }
      ctx.restore();
      return true;
    });

    if (pieces.length > 0) {
      animId = requestAnimationFrame(animate);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      animId = null;
    }
  }

  if (celebrateBtn) {
    celebrateBtn.addEventListener("click", () => launchBurst(90));
  }

  // Gentle welcome sparkle burst shortly after page load
  setTimeout(() => launchBurst(60), 650);
})();
