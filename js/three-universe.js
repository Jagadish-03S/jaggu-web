/**
 * JAGADISH.DEV - Continuous 3D Universe (GLSL Liquid-Metal Shader + Particle Tunnel + GSAP ScrollTrigger)
 */

(function initUniverse3D() {
  const canvas = document.getElementById("universe-3d-canvas");
  if (!canvas || typeof THREE === "undefined") return;

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isMobile = window.innerWidth < 768;

  if (prefersReducedMotion) return;

  let scene, camera, renderer, tunnelPoints, shaderMesh, uniforms, animId;
  let mouseX = 0;
  let mouseY = 0;
  let scrollProgress = 0;

  try {
    scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0xf8fafc, 0.028);

    camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 150);
    camera.position.set(0, 0, 12);

    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: !isMobile,
      powerPreference: "high-performance"
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.25 : 1.75));

    // 1. Custom GLSL Liquid-Metal Background Plane
    const vertexShader = `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `;

    const fragmentShader = `
      uniform float uTime;
      uniform vec2 uMouse;
      uniform float uScroll;
      varying vec2 vUv;

      void main() {
        vec2 uv = vUv - 0.5;
        float dist = length(uv - uMouse * 0.15);
        float wave1 = sin(uv.x * 6.0 + uTime * 0.4 + uScroll * 3.0) * cos(uv.y * 5.0 - uTime * 0.3);
        float wave2 = sin(dist * 10.0 - uTime * 0.6) * 0.5;
        float metal = smoothstep(-0.4, 0.8, wave1 + wave2);

        vec3 pureWhite = vec3(1.0, 1.0, 1.0);
        vec3 pearlWhite = vec3(0.945, 0.965, 0.99);
        vec3 iceTint = vec3(0.89, 0.935, 0.985);
        vec3 lavenderTint = vec3(0.935, 0.915, 0.985);

        vec3 col = mix(pureWhite, pearlWhite, metal * 0.65);
        col = mix(col, iceTint, smoothstep(0.15, 0.9, wave1 + 0.35) * 0.45);
        col = mix(col, lavenderTint, smoothstep(0.3, 1.0, wave2 + 0.3) * 0.38);
        gl_FragColor = vec4(col, 0.92);
      }
    `;

    uniforms = {
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uScroll: { value: 0 }
    };

    const planeGeo = new THREE.PlaneGeometry(240, 140, 1, 1);
    const planeMat = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms,
      transparent: true,
      depthWrite: false
    });
    shaderMesh = new THREE.Mesh(planeGeo, planeMat);
    shaderMesh.position.z = -28;
    scene.add(shaderMesh);

    // 2. 3D Particle Tunnel
    const particleCount = isMobile ? 600 : 1800;
    const pGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);

    const cBlue = new THREE.Color(0x7dd3fc);
    const cViolet = new THREE.Color(0xc4b5fd);
    const cSlate = new THREE.Color(0xcbd5e1);

    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;
      const radius = 3.5 + Math.random() * 14;
      const angle = Math.random() * Math.PI * 2;
      positions[i3] = Math.cos(angle) * radius;
      positions[i3 + 1] = Math.sin(angle) * radius;
      positions[i3 + 2] = (Math.random() - 0.5) * 90;

      const pick = i % 3 === 0 ? cBlue : (i % 3 === 1 ? cViolet : cSlate);
      colors[i3] = pick.r;
      colors[i3 + 1] = pick.g;
      colors[i3 + 2] = pick.b;
    }

    pGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    pGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    const pMat = new THREE.PointsMaterial({
      size: isMobile ? 0.12 : 0.10,
      vertexColors: true,
      transparent: true,
      opacity: 0.55,
      blending: THREE.NormalBlending,
      depthWrite: false
    });

    tunnelPoints = new THREE.Points(pGeo, pMat);
    scene.add(tunnelPoints);

    // Mouse & Scroll Listeners
    window.addEventListener("mousemove", (e) => {
      mouseX = (e.clientX / window.innerWidth) * 2 - 1;
      mouseY = -(e.clientY / window.innerHeight) * 2 + 1;
    }, { passive: true });

    if (typeof gsap !== "undefined" && typeof ScrollTrigger !== "undefined") {
      gsap.registerPlugin(ScrollTrigger);
      ScrollTrigger.create({
        trigger: document.body,
        start: "top top",
        end: "bottom bottom",
        onUpdate: (self) => {
          scrollProgress = self.progress;
        }
      });
    } else {
      window.addEventListener("scroll", () => {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        scrollProgress = max > 0 ? window.scrollY / max : 0;
      }, { passive: true });
    }

    window.addEventListener("resize", () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    });

    const clock = new THREE.Clock();

    function animate() {
      animId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      uniforms.uTime.value = t;
      uniforms.uMouse.value.x += (mouseX - uniforms.uMouse.value.x) * 0.05;
      uniforms.uMouse.value.y += (mouseY - uniforms.uMouse.value.y) * 0.05;
      uniforms.uScroll.value += (scrollProgress - uniforms.uScroll.value) * 0.06;

      // Scroll-driven camera journey through the particle tunnel
      const targetZ = 12 - scrollProgress * 28;
      camera.position.z += (targetZ - camera.position.z) * 0.06;
      camera.position.x += (mouseX * 1.1 - camera.position.x) * 0.04;
      camera.position.y += (mouseY * 0.7 - camera.position.y) * 0.04;
      camera.lookAt(0, 0, camera.position.z - 15);

      tunnelPoints.rotation.z = t * 0.03 + scrollProgress * 0.8;

      renderer.render(scene, camera);
    }

    animate();
  } catch (err) {
    if (animId) cancelAnimationFrame(animId);
  }
})();
