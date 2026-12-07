/**
 * JAGADISH.DEV - 3D Holographic Project Exhibition & 3D Tech Orbit
 */

(function initGalleryAndOrbit3D() {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isMobile = window.innerWidth < 768;
  if (prefersReducedMotion || isMobile || typeof THREE === "undefined") return;

  // ============================================================
  // 1. 3D HOLOGRAPHIC PROJECT EXHIBITION
  // ============================================================
  const stageEl = document.getElementById("projects-3d-stage");
  const hudEl = document.getElementById("projects-3d-hud");
  const data = window.PORTFOLIO_DATA;

  if (stageEl && data && data.projects) {
    const featured = data.projects.filter((p) => p.featured).slice(0, 6);
    const width = stageEl.clientWidth || 900;
    const height = stageEl.clientHeight || 420;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 0.4, 8.8);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "high-performance" });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    stageEl.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xffffff, 0.7));
    const pLight1 = new THREE.PointLight(0x38bdf8, 2.5, 25);
    pLight1.position.set(5, 4, 6);
    scene.add(pLight1);
    const pLight2 = new THREE.PointLight(0x8b5cf6, 2.2, 25);
    pLight2.position.set(-5, -3, 5);
    scene.add(pLight2);

    const galleryGroup = new THREE.Group();
    scene.add(galleryGroup);

    const cards = [];

    function makeHoloTexture(proj) {
      const c = document.createElement("canvas");
      c.width = 512;
      c.height = 320;
      const ctx = c.getContext("2d");

      const grad = ctx.createLinearGradient(0, 0, 512, 320);
      grad.addColorStop(0, "#0b1120");
      grad.addColorStop(1, "#1e1b4b");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 512, 320);

      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 4;
      ctx.strokeRect(8, 8, 496, 304);

      ctx.fillStyle = "#22d3ee";
      ctx.font = "bold 20px monospace";
      ctx.fillText(proj.category.toUpperCase(), 28, 48);

      ctx.fillStyle = "#f8fafc";
      ctx.font = "bold 28px sans-serif";
      const words = proj.title.split(" ");
      let line = "";
      let y = 105;
      words.forEach((w) => {
        if ((line + w).length > 24) {
          ctx.fillText(line, 28, y);
          line = w + " ";
          y += 36;
        } else {
          line += w + " ";
        }
      });
      ctx.fillText(line, 28, y);

      ctx.fillStyle = "#94a3b8";
      ctx.font = "18px monospace";
      ctx.fillText(proj.techStack.slice(0, 4).join(" • "), 28, 265);

      ctx.fillStyle = "#38bdf8";
      ctx.font = "bold 16px sans-serif";
      ctx.fillText("CLICK TO INSPECT ↗", 28, 294);

      return new THREE.CanvasTexture(c);
    }

    featured.forEach((proj, idx) => {
      const angle = ((idx - 2.5) / 5) * 1.15;
      const radius = 5.4;
      const tex = makeHoloTexture(proj);

      const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(2.15, 1.35, 0.08),
        new THREE.MeshStandardMaterial({
          map: tex,
          metalness: 0.35,
          roughness: 0.25,
          transparent: true,
          opacity: 0.94
        })
      );

      mesh.position.set(Math.sin(angle) * radius * 1.35, Math.sin(idx * 1.2) * 0.18, Math.cos(angle) * radius - 4.2);
      mesh.rotation.y = -angle * 0.85;
      mesh.userData = { projectId: proj.id, title: proj.title, baseY: mesh.position.y };

      galleryGroup.add(mesh);
      cards.push(mesh);
    });

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let hoveredCard = null;
    let mouseX = 0;

    stageEl.addEventListener("mousemove", (e) => {
      const rect = stageEl.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      mouseX = pointer.x;

      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(cards);
      if (hits.length > 0) {
        hoveredCard = hits[0].object;
        stageEl.style.cursor = "pointer";
        if (hudEl) hudEl.textContent = `Selected: ${hoveredCard.userData.title} (Click to open)`;
      } else {
        hoveredCard = null;
        stageEl.style.cursor = "default";
        if (hudEl) hudEl.textContent = "Move mouse to explore • Click any 3D frame to inspect";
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

    const clock = new THREE.Clock();
    function animateGallery() {
      requestAnimationFrame(animateGallery);
      const t = clock.getElapsedTime();

      galleryGroup.rotation.y += (mouseX * 0.25 - galleryGroup.rotation.y) * 0.05;

      cards.forEach((c, i) => {
        const targetScale = c === hoveredCard ? 1.12 : 1.0;
        c.scale.x += (targetScale - c.scale.x) * 0.1;
        c.scale.y += (targetScale - c.scale.y) * 0.1;
        c.position.y = c.userData.baseY + Math.sin(t * 1.1 + i) * 0.08;
      });

      renderer.render(scene, camera);
    }
    animateGallery();
  }

  // ============================================================
  // 2. 3D TECHNOLOGY ORBIT (SKILLS)
  // ============================================================
  const orbitEl = document.getElementById("skills-3d-orbit");
  if (orbitEl) {
    const w = orbitEl.clientWidth || 800;
    const h = orbitEl.clientHeight || 260;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, w / h, 0.1, 100);
    camera.position.set(0, 1.2, 7.5);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "high-performance" });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    orbitEl.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xffffff, 0.6));
    const l1 = new THREE.PointLight(0x38bdf8, 2.5, 20);
    l1.position.set(4, 3, 4);
    scene.add(l1);
    const l2 = new THREE.PointLight(0x8b5cf6, 2.2, 20);
    l2.position.set(-4, -2, 3);
    scene.add(l2);

    const orbitGroup = new THREE.Group();
    scene.add(orbitGroup);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(2.8, 0.015, 12, 100),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.35 })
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
      const node = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), mat);
      node.position.set(Math.cos(angle) * 2.8, Math.sin(angle * 2) * 0.25, Math.sin(angle) * 2.8);
      orbitGroup.add(node);
      nodes.push(node);
    }

    const clock = new THREE.Clock();
    function animateOrbit() {
      requestAnimationFrame(animateOrbit);
      const t = clock.getElapsedTime();
      orbitGroup.rotation.y = t * 0.25;
      nodes.forEach((n, i) => {
        n.rotation.x = t * 0.7 + i;
        n.rotation.y = t * 0.5;
      });
      renderer.render(scene, camera);
    }
    animateOrbit();
  }
})();
