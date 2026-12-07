/**
 * JAGADISH.DEV - Interactive 3D Hero Scene (Three.js)
 * Respects prefers-reduced-motion and falls back gracefully on mobile/no-WebGL.
 */

(function initHero3D() {
  const container = document.getElementById("hero-3d-canvas");
  if (!container) return;

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isMobile = window.innerWidth < 768;

  if (prefersReducedMotion || isMobile || typeof THREE === "undefined") {
    container.classList.add("fallback-active");
    return;
  }

  let scene, camera, renderer, coreGroup, particles, animationId;
  let mouseX = 0;
  let mouseY = 0;
  let targetX = 0;
  let targetY = 0;

  try {
    scene = new THREE.Scene();

    const width = container.clientWidth || 500;
    const height = container.clientHeight || 500;

    camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.z = 6.2;

    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "high-performance" });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    coreGroup = new THREE.Group();
    scene.add(coreGroup);

    // Outer geometric wireframe icosahedron
    const outerGeo = new THREE.IcosahedronGeometry(1.75, 1);
    const outerMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      wireframe: true,
      transparent: true,
      opacity: 0.35
    });
    const outerMesh = new THREE.Mesh(outerGeo, outerMat);
    coreGroup.add(outerMesh);

    // Inner octahedron core
    const innerGeo = new THREE.OctahedronGeometry(0.95, 0);
    const innerMat = new THREE.MeshStandardMaterial({
      color: 0x8b5cf6,
      emissive: 0x3b82f6,
      emissiveIntensity: 0.45,
      metalness: 0.7,
      roughness: 0.25,
      wireframe: false
    });
    const innerMesh = new THREE.Mesh(innerGeo, innerMat);
    coreGroup.add(innerMesh);

    // Orbital ring 1
    const ring1Geo = new THREE.TorusGeometry(2.35, 0.015, 16, 100);
    const ring1Mat = new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0.45
    });
    const ring1 = new THREE.Mesh(ring1Geo, ring1Mat);
    ring1.rotation.x = Math.PI / 3;
    ring1.rotation.y = Math.PI / 6;
    coreGroup.add(ring1);

    // Orbital ring 2
    const ring2Geo = new THREE.TorusGeometry(2.65, 0.012, 16, 100);
    const ring2Mat = new THREE.MeshBasicMaterial({
      color: 0x8b5cf6,
      transparent: true,
      opacity: 0.35
    });
    const ring2 = new THREE.Mesh(ring2Geo, ring2Mat);
    ring2.rotation.x = -Math.PI / 3.5;
    ring2.rotation.y = -Math.PI / 5;
    coreGroup.add(ring2);

    // Subtle floating particles
    const particleCount = 90;
    const pGeo = new THREE.BufferGeometry();
    const pPos = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount * 3; i += 3) {
      pPos[i] = (Math.random() - 0.5) * 9;
      pPos[i + 1] = (Math.random() - 0.5) * 9;
      pPos[i + 2] = (Math.random() - 0.5) * 6;
    }
    pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
    const pMat = new THREE.PointsMaterial({
      color: 0x38bdf8,
      size: 0.045,
      transparent: true,
      opacity: 0.65
    });
    particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);

    // Cinematic lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
    scene.add(ambientLight);

    const pointLight1 = new THREE.PointLight(0x38bdf8, 2.2, 20);
    pointLight1.position.set(4, 4, 4);
    scene.add(pointLight1);

    const pointLight2 = new THREE.PointLight(0x8b5cf6, 2.0, 20);
    pointLight2.position.set(-4, -3, 3);
    scene.add(pointLight2);

    // Mouse parallax
    window.addEventListener("mousemove", (e) => {
      mouseX = (e.clientX / window.innerWidth - 0.5) * 0.9;
      mouseY = (e.clientY / window.innerHeight - 0.5) * 0.9;
    }, { passive: true });

    // Resize handler
    window.addEventListener("resize", () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w === 0 || h === 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });

    const clock = new THREE.Clock();

    function animate() {
      animationId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      targetX += (mouseX - targetX) * 0.05;
      targetY += (mouseY - targetY) * 0.05;

      coreGroup.rotation.y = elapsed * 0.22 + targetX * 0.8;
      coreGroup.rotation.x = Math.sin(elapsed * 0.3) * 0.15 + targetY * 0.6;

      innerMesh.rotation.y = -elapsed * 0.4;
      innerMesh.rotation.z = elapsed * 0.25;

      ring1.rotation.z = elapsed * 0.18;
      ring2.rotation.z = -elapsed * 0.14;

      particles.rotation.y = elapsed * 0.04;
      particles.rotation.x = targetY * 0.15;

      renderer.render(scene, camera);
    }

    animate();
  } catch (err) {
    container.classList.add("fallback-active");
    if (animationId) cancelAnimationFrame(animationId);
  }
})();
