/**
 * JAGADISH.DEV - Cinematic 3D Hero Scene (Three.js + Raycasting)
 * Custom 3D Metallic JS Monogram, Glass Spheres, Orbital Rings & Floating Cubes.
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

  let scene, camera, renderer, coreGroup, jsGroup, cubes = [], spheres = [], animationId;
  let mouseX = 0, mouseY = 0, targetX = 0, targetY = 0;
  let boostSpin = 0;

  try {
    scene = new THREE.Scene();

    const width = container.clientWidth || 520;
    const height = container.clientHeight || 480;

    camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 0, 7.2);

    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "high-performance" });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    container.appendChild(renderer.domElement);

    coreGroup = new THREE.Group();
    scene.add(coreGroup);

    // 1. Custom 3D Metallic JS Monogram
    jsGroup = new THREE.Group();
    const chromeMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      metalness: 0.92,
      roughness: 0.14,
      emissive: 0x1e3a8a,
      emissiveIntensity: 0.25
    });

    // Build 'J'
    const jStem = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.05, 0.24), chromeMat);
    jStem.position.set(-0.38, 0.12, 0);
    const jHook = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.24, 0.24), chromeMat);
    jHook.position.set(-0.54, -0.38, 0);
    const jTip = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.35, 0.24), chromeMat);
    jTip.position.set(-0.72, -0.25, 0);
    jsGroup.add(jStem, jHook, jTip);

    // Build 'S'
    const sTop = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.22, 0.24), chromeMat);
    sTop.position.set(0.45, 0.52, 0);
    const sMid = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.22, 0.24), chromeMat);
    sMid.position.set(0.45, 0.06, 0);
    const sBot = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.22, 0.24), chromeMat);
    sBot.position.set(0.45, -0.38, 0);
    const sLeft = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.45, 0.24), chromeMat);
    sLeft.position.set(0.27, 0.29, 0);
    const sRight = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.45, 0.24), chromeMat);
    sRight.position.set(0.63, -0.16, 0);
    jsGroup.add(sTop, sMid, sBot, sLeft, sRight);

    coreGroup.add(jsGroup);

    // 2. Massive Rotating Metallic Geometric Structure
    const outerGeo = new THREE.IcosahedronGeometry(2.15, 1);
    const outerMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      metalness: 0.85,
      roughness: 0.2,
      wireframe: true,
      transparent: true,
      opacity: 0.32
    });
    const outerMesh = new THREE.Mesh(outerGeo, outerMat);
    coreGroup.add(outerMesh);

    // 3. Multiple Orbital Rings
    const ring1 = new THREE.Mesh(
      new THREE.TorusGeometry(2.65, 0.022, 16, 120),
      new THREE.MeshStandardMaterial({ color: 0x22d3ee, metalness: 0.9, roughness: 0.15, emissive: 0x0ea5e9, emissiveIntensity: 0.4 })
    );
    ring1.rotation.x = Math.PI / 3;
    ring1.rotation.y = Math.PI / 6;
    coreGroup.add(ring1);

    const ring2 = new THREE.Mesh(
      new THREE.TorusGeometry(3.0, 0.018, 16, 120),
      new THREE.MeshStandardMaterial({ color: 0x8b5cf6, metalness: 0.9, roughness: 0.15, emissive: 0x7c3aed, emissiveIntensity: 0.4 })
    );
    ring2.rotation.x = -Math.PI / 3.2;
    ring2.rotation.y = -Math.PI / 5;
    coreGroup.add(ring2);

    // 4. Floating Transparent Glass Spheres
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xbae6fd,
      metalness: 0.1,
      roughness: 0.05,
      transparent: true,
      opacity: 0.42,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05
    });

    const spherePositions = [
      [-2.3, 1.4, 0.8, 0.28],
      [2.4, -1.2, 0.6, 0.34],
      [-1.8, -1.7, -0.5, 0.22],
      [1.9, 1.6, -0.7, 0.25]
    ];
    spherePositions.forEach(([x, y, z, r]) => {
      const s = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 32), glassMat);
      s.position.set(x, y, z);
      s.userData = { baseY: y, speed: 0.8 + Math.random() * 0.6 };
      coreGroup.add(s);
      spheres.push(s);
    });

    // 5. Animated 3D Cubes
    const cubeMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      metalness: 0.8,
      roughness: 0.2,
      wireframe: false
    });
    for (let i = 0; i < 6; i++) {
      const c = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 0.18), cubeMat);
      const angle = (i / 6) * Math.PI * 2;
      c.position.set(Math.cos(angle) * 2.8, Math.sin(angle) * 1.9, (Math.random() - 0.5) * 1.5);
      c.userData = { angle, radius: 2.8, speed: 0.4 + Math.random() * 0.3 };
      coreGroup.add(c);
      cubes.push(c);
    }

    // 6. Dynamic Cinematic Lighting
    scene.add(new THREE.AmbientLight(0xffffff, 0.5));

    const blueLight = new THREE.PointLight(0x38bdf8, 3.2, 20);
    blueLight.position.set(4, 3, 4);
    scene.add(blueLight);

    const violetLight = new THREE.PointLight(0x8b5cf6, 2.8, 20);
    violetLight.position.set(-4, -3, 3);
    scene.add(violetLight);

    const cyanLight = new THREE.PointLight(0x22d3ee, 2.0, 18);
    cyanLight.position.set(0, 4, -2);
    scene.add(cyanLight);

    // 7. Raycasting for Interactive JS Monogram
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();

    container.addEventListener("mousemove", (e) => {
      const rect = container.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    }, { passive: true });

    container.addEventListener("click", () => {
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(jsGroup.children);
      if (hits.length > 0) {
        boostSpin = 0.25;
      }
    });

    window.addEventListener("mousemove", (e) => {
      mouseX = (e.clientX / window.innerWidth - 0.5) * 1.1;
      mouseY = (e.clientY / window.innerHeight - 0.5) * 1.1;
    }, { passive: true });

    window.addEventListener("resize", () => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (!w || !h) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });

    const clock = new THREE.Clock();

    function animate() {
      animationId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      targetX += (mouseX - targetX) * 0.05;
      targetY += (mouseY - targetY) * 0.05;

      if (boostSpin > 0.001) {
        jsGroup.rotation.y += boostSpin;
        boostSpin *= 0.94;
      } else {
        jsGroup.rotation.y = Math.sin(t * 0.6) * 0.35 + targetX * 0.6;
      }
      jsGroup.rotation.x = Math.cos(t * 0.5) * 0.12 + targetY * 0.4;

      outerMesh.rotation.y = t * 0.18;
      outerMesh.rotation.x = t * 0.12;

      ring1.rotation.z = t * 0.22;
      ring2.rotation.z = -t * 0.18;

      spheres.forEach((s) => {
        s.position.y = s.userData.baseY + Math.sin(t * s.userData.speed) * 0.22;
      });

      cubes.forEach((c) => {
        c.rotation.x = t * 0.8;
        c.rotation.y = t * 0.9;
      });

      coreGroup.rotation.y = targetX * 0.35;
      coreGroup.rotation.x = targetY * 0.25;

      renderer.render(scene, camera);
    }

    animate();
  } catch (err) {
    container.classList.add("fallback-active");
    if (animationId) cancelAnimationFrame(animationId);
  }
})();
