/**
 * JAGADISH.DEV - 3D Exhibition Billboard & Tech Orbit
 */

(function initGalleryAndOrbit3D() {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isMobile = window.innerWidth < 768;
  if (prefersReducedMotion || isMobile || typeof THREE === "undefined") return;

  // ============================================================
  // 1. CONTINUOUS SLIDING 3D PROJECT EXHIBITION
  // ============================================================
  const stageEl = document.getElementById("projects-3d-stage");
  const data = window.PORTFOLIO_DATA;

  if (stageEl && data && data.projects) {
    const featured = data.projects.filter((p) => p.featured).slice(0, 6);
    const width = stageEl.clientWidth || 1100;
    const height = stageEl.clientHeight || 420;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 0.1, 8.2);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "high-performance" });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    stageEl.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xffffff, 0.85));
    const pLight1 = new THREE.PointLight(0x38bdf8, 2.4, 30);
    pLight1.position.set(6, 4, 7);
    scene.add(pLight1);
    const pLight2 = new THREE.PointLight(0x8b5cf6, 2.0, 30);
    pLight2.position.set(-6, -3, 6);
    scene.add(pLight2);

    const cards = [];
    const spacing = 4.2;
    const totalWidth = featured.length * spacing;

    function makeCardTexture(proj) {
      const c = document.createElement("canvas");
      c.width = 640;
      c.height = 400;
      const ctx = c.getContext("2d");

      const grad = ctx.createLinearGradient(0, 0, 640, 400);
      grad.addColorStop(0, "#0b1120");
      grad.addColorStop(1, "#1e1b4b");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 640, 400);

      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 4;
      ctx.strokeRect(10, 10, 620, 380);

      ctx.fillStyle = "#22d3ee";
      ctx.font = "bold 22px monospace";
      ctx.fillText(proj.category.toUpperCase(), 34, 56);

      ctx.fillStyle = "#f8fafc";
      ctx.font = "bold 34px sans-serif";
      const words = proj.title.split(" ");
      let line = "";
      let y = 120;
      words.forEach((w) => {
        if ((line + w).length > 22) {
          ctx.fillText(line, 34, y);
          line = w + " ";
          y += 42;
        } else {
          line += w + " ";
        }
      });
      ctx.fillText(line, 34, y);

      ctx.fillStyle = "#94a3b8";
      ctx.font = "20px monospace";
      ctx.fillText(proj.techStack.slice(0, 4).join(" • "), 34, 325);

      ctx.fillStyle = "#38bdf8";
      ctx.font = "bold 18px sans-serif";
      ctx.fillText("VIEW CASE STUDY ↗", 34, 362);

      return new THREE.CanvasTexture(c);
    }

    featured.forEach((proj, idx) => {
      const tex = makeCardTexture(proj);
      const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(3.5, 2.2, 0.08),
        new THREE.MeshStandardMaterial({
          map: tex,
          metalness: 0.3,
          roughness: 0.25
        })
      );
      mesh.position.x = idx * spacing - totalWidth / 2;
      mesh.userData = { projectId: proj.id };
      scene.add(mesh);
      cards.push(mesh);
    });

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let hoveredCard = null;
    let isPaused = false;

    stageEl.addEventListener("mouseenter", () => { isPaused = true; });
    stageEl.addEventListener("mouseleave", () => {
      isPaused = false;
      hoveredCard = null;
      stageEl.style.cursor = "default";
    });

    stageEl.addEventListener("mousemove", (e) => {
      const rect = stageEl.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(cards);
      if (hits.length > 0) {
        hoveredCard = hits[0].object;
        stageEl.style.cursor = "pointer";
      } else {
        hoveredCard = null;
        stageEl.style.cursor = "default";
      }
    }, { passive: true });

    stageEl.addEventListener("click", () => {
      if (hoveredCard && hoveredCard.userData.projectId) {
        const triggerBtn = document.querySelector(`[data-project-id="${hoveredCard.userData.projectId}"]`);
        if (triggerBtn) triggerBtn.click();
      }
    });

    window.addEventListener("resize", () => {
      const w = stageEl.clientWidth;
      const h = stageEl.clientHeight;
      if (!w || !h) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });

    function animateGallery() {
      requestAnimationFrame(animateGallery);
      const speed = isPaused ? 0 : 0.018;

      cards.forEach((c) => {
        c.position.x -= speed;
        if (c.position.x < -totalWidth / 2 - spacing / 2) {
          c.position.x += totalWidth;
        }
        // Subtle curved exhibition perspective
        c.rotation.y = -c.position.x * 0.045;
        c.position.z = -Math.abs(c.position.x) * 0.14;

        const targetScale = c === hoveredCard ? 1.08 : 1.0;
        c.scale.x += (targetScale - c.scale.x) * 0.1;
        c.scale.y += (targetScale - c.scale.y) * 0.1;
      });

      renderer.render(scene, camera);
    }
    animateGallery();
  }

  // ============================================================
  // 2. TECHNOLOGY ORBIT (SKILLS)
  // ============================================================
  const orbitEl = document.getElementById("skills-3d-orbit");
  if (orbitEl) {
    const w = orbitEl.clientWidth || 900;
    const h = orbitEl.clientHeight || 220;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 100);
    camera.position.set(0, 1.1, 5.2);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "high-performance" });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    orbitEl.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xffffff, 0.7));
    const l1 = new THREE.PointLight(0x38bdf8, 2.8, 20);
    l1.position.set(4, 3, 4);
    scene.add(l1);
    const l2 = new THREE.PointLight(0x8b5cf6, 2.4, 20);
    l2.position.set(-4, -2, 3);
    scene.add(l2);

    const orbitGroup = new THREE.Group();
    scene.add(orbitGroup);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(2.6, 0.02, 12, 100),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.45 })
    );
    ring.rotation.x = Math.PI / 2;
    orbitGroup.add(ring);

    const techCount = 14;
    const nodes = [];
    for (let i = 0; i < techCount; i++) {
      const angle = (i / techCount) * Math.PI * 2;
      const mat = new THREE.MeshStandardMaterial({
        color: i % 2 === 0 ? 0x38bdf8 : 0x8b5cf6,
        metalness: 0.85,
        roughness: 0.2
      });
      const node = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), mat);
      node.position.set(Math.cos(angle) * 2.6, Math.sin(angle * 2) * 0.22, Math.sin(angle) * 2.6);
      orbitGroup.add(node);
      nodes.push(node);
    }

    const clock = new THREE.Clock();
    function animateOrbit() {
      requestAnimationFrame(animateOrbit);
      const t = clock.getElapsedTime();
      orbitGroup.rotation.y = t * 0.28;
      nodes.forEach((n, i) => {
        n.rotation.x = t * 0.7 + i;
        n.rotation.y = t * 0.5;
      });
      renderer.render(scene, camera);
    }
    animateOrbit();
  }
})();
