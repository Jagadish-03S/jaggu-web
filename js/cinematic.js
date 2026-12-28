/**
 * JAGADISH.DEV - Cinematic layer
 * 1) One scroll-driven particle scene that morphs between shapes (Three.js r128)
 * 2) Opening title sequence  3) Scene indicator  4) 3D project reel
 */
(function cinematic() {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const root = document.documentElement;

  // ---------- Scene list (one per chapter of the page) ----------
  const SCENES = [
    // id, label, shape, x offset (fraction of half view), y, opacity
    ["home", "Opening", "planet", 0.45, 0, 0.95],
    ["about", "Origin", "helix", 0.8, 0, 0.55],
    ["skills", "Arsenal", "knot", 0, 0, 0.4],
    ["featured-projects", "Selected Work", "tunnel", 0, 0, 0.6],
    ["projects", "The Archive", "cube", 0, 0, 0.3],
    ["achievements", "Battles", "vortex", 0, 0, 0.45],
    ["github", "Open Source", "wave", 0, -0.2, 0.45],
    ["education", "Foundations", "helix", -0.8, 0, 0.45],
    ["resume", "Dossier", "knot", 0, 0, 0.3],
    ["contact", "Finale", "planet", 0, 0, 0.5]
  ];

  // ---------- Scene indicator ----------
  const hud = document.createElement("div");
  hud.className = "scene-hud is-hidden";
  hud.setAttribute("aria-hidden", "true");
  hud.innerHTML = '<span class="scene-no">01</span><span class="scene-name">Opening</span>';
  document.body.appendChild(hud);

  let anchors = [];
  function measure() {
    anchors = SCENES.map((s) => {
      const el = document.getElementById(s[0]);
      return el ? el.getBoundingClientRect().top + window.scrollY : null;
    });
  }

  // Returns a fractional scene index for the current scroll position
  function scenePosition() {
    const vh = window.innerHeight;
    let pos = 0;
    for (let i = 1; i < SCENES.length; i++) {
      if (anchors[i] === null) continue;
      // Morph while the next section travels up the screen
      const p = (window.scrollY + vh * 0.85 - anchors[i]) / (vh * 0.7);
      if (p <= 0) break;
      pos = i - 1 + Math.min(p, 1);
    }
    return pos;
  }

  function updateHud() {
    const i = Math.round(scenePosition());
    hud.firstChild.textContent = String(i + 1).padStart(2, "0");
    hud.lastChild.textContent = SCENES[i][1];
    hud.classList.toggle("is-hidden", i === 0);
  }
  window.addEventListener("scroll", updateHud, { passive: true });

  // ---------- 3D project reel (desktop) ----------
  function initReel() {
    const section = document.getElementById("featured-projects");
    const grid = document.getElementById("featured-projects-grid");
    if (reduced || !section || !grid || !grid.children.length) return;

    const slots = Array.from(grid.children).map((card) => {
      const slot = document.createElement("div");
      slot.className = "reel-slot";
      grid.appendChild(slot);
      slot.appendChild(card);
      return slot;
    });

    let distance = 0;
    let on = false;

    function layout() {
      section.classList.remove("reel-on");
      section.style.height = "";
      grid.style.transform = "";
      slots.forEach((s) => (s.style.transform = s.style.opacity = ""));
      on = window.innerWidth >= 1000 && window.innerHeight >= 640;
      if (on) {
        section.classList.add("reel-on");
        const stage = section.firstElementChild;
        // Fall back to the grid if a card cannot fit on screen
        if (stage.scrollHeight > window.innerHeight + 2) {
          section.classList.remove("reel-on");
          on = false;
        } else {
          const first = slots[0];
          const last = slots[slots.length - 1];
          distance = last.offsetLeft - first.offsetLeft;
          section.style.height = `${window.innerHeight + distance}px`;
        }
      }
      measure();
      update();
    }

    function update() {
      if (!on) return;
      const top = section.getBoundingClientRect().top;
      const p = Math.min(Math.max(-top / distance, 0), 1);
      const x = -p * distance;
      grid.style.transform = `translate3d(${x}px,0,0)`;
      const mid = window.innerWidth / 2;
      slots.forEach((s) => {
        const left = grid.parentElement.getBoundingClientRect().left + s.offsetLeft + x;
        const d = Math.max(-1.4, Math.min(1.4, (left + s.offsetWidth / 2 - mid) / mid));
        s.style.transform = `perspective(1400px) translateZ(${-Math.abs(d) * 160}px) rotateY(${-d * 28}deg)`;
        s.style.opacity = String(1 - Math.min(Math.abs(d), 1) * 0.45);
      });
    }

    // Keyboard users: bring a focused card to the centre
    grid.addEventListener("focusin", (e) => {
      if (!on) return;
      const i = slots.findIndex((s) => s.contains(e.target));
      if (i < 0 || !e.target.matches(":focus-visible")) return;
      grid.parentElement.scrollLeft = 0;
      const top = section.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({ top: top + slots[i].offsetLeft - slots[0].offsetLeft });
    });

    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", layout);
    layout();
  }

  // ---------- Particle scene ----------
  function initScene() {
    if (reduced || typeof THREE === "undefined") return null;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, powerPreference: "high-performance" });
    } catch {
      return null;
    }

    const mobile = window.innerWidth < 768;
    const N = mobile ? 6000 : 16000;
    const canvas = renderer.domElement;
    canvas.id = "cine-canvas";
    canvas.setAttribute("aria-hidden", "true");
    document.body.prepend(canvas);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, mobile ? 1.5 : 1.75));

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
    camera.position.z = 12;

    const rand = (a, b) => a + Math.random() * (b - a);
    const TAU = Math.PI * 2;

    function build(fn) {
      const out = new Float32Array(N * 3);
      for (let i = 0; i < N; i++) out.set(fn(i, i / N), i * 3);
      return out;
    }

    // Sample the name from a 2D canvas so particles can spell it
    function nameShape(width) {
      const c = document.createElement("canvas");
      c.width = 1000;
      c.height = 220;
      const g = c.getContext("2d");
      g.fillStyle = "#fff";
      g.font = "800 180px Outfit, system-ui, sans-serif";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText("JAGADISH", 500, 115, 980);
      const px = g.getImageData(0, 0, 1000, 220).data;
      const pts = [];
      for (let y = 0; y < 220; y += 2) {
        for (let x = 0; x < 1000; x += 2) {
          if (px[(y * 1000 + x) * 4 + 3] > 128) pts.push([x, y]);
        }
      }
      return build(() => {
        const p = pts[(Math.random() * pts.length) | 0] || [500, 110];
        return [((p[0] - 500) / 1000) * width, ((110 - p[1]) / 1000) * width, rand(-0.12, 0.12)];
      });
    }

    const shapes = {
      // Sphere with a tilted ring
      planet: build((i, t) => {
        if (t < 0.6) {
          const u = Math.random() * 2 - 1;
          const a = Math.random() * TAU;
          const r = Math.sqrt(1 - u * u) * 2.3;
          return [Math.cos(a) * r, u * 2.3, Math.sin(a) * r];
        }
        const a = Math.random() * TAU;
        const r = rand(3.1, 4.4);
        const x = Math.cos(a) * r;
        const z = Math.sin(a) * r;
        return [x, z * 0.34 + x * 0.22 + rand(-0.04, 0.04), z];
      }),
      helix: build((i, t) => {
        const y = (Math.random() - 0.5) * 11;
        const a = y * 1.25 + (i % 2) * Math.PI;
        if (i % 9 === 0) {
          const k = Math.random() * 2 - 1;
          const step = Math.round(y * 3) / 3;
          return [Math.cos(step * 1.25) * 1.5 * k, step, Math.sin(step * 1.25) * 1.5 * k];
        }
        return [Math.cos(a) * 1.5 + rand(-0.1, 0.1), y, Math.sin(a) * 1.5 + rand(-0.1, 0.1)];
      }),
      knot: build(() => {
        const u = Math.random() * TAU * 2;
        const r = 2 + Math.cos(1.5 * u);
        return [
          r * Math.cos(u) * 1.5 + rand(-0.2, 0.2),
          r * Math.sin(u) * 1.5 + rand(-0.2, 0.2),
          Math.sin(1.5 * u) * 1.8 + rand(-0.2, 0.2)
        ];
      }),
      tunnel: build((i) => {
        const ring = i % 28;
        const a = Math.random() * TAU;
        const r = 5.6 + rand(-0.08, 0.08);
        return [Math.cos(a) * r, Math.sin(a) * r * 0.7, 6 - ring * 1.3];
      }),
      cube: build((i) => {
        const p = [rand(-1, 1), rand(-1, 1), rand(-1, 1)];
        // Keep two coordinates on the faces to draw the 12 edges and a lattice
        const snap = i % 4 === 0 ? 3 : 1;
        const free = (Math.random() * 3) | 0;
        for (let k = 0; k < 3; k++) if (k !== free) p[k] = Math.round(p[k] * snap) / snap;
        return [p[0] * 4, p[1] * 4, p[2] * 4];
      }),
      vortex: build((i, t) => {
        const r = Math.pow(Math.random(), 0.6) * 7 + 0.3;
        const a = r * 0.9 + ((i % 4) / 4) * TAU + rand(-0.3, 0.3);
        return [Math.cos(a) * r, Math.sin(a) * r * 0.55, Math.sin(a) * r * 0.45 + rand(-0.15, 0.15)];
      }),
      wave: build((i) => {
        const cols = Math.ceil(Math.sqrt(N * 2));
        const x = ((i % cols) / cols - 0.5) * 24;
        const z = (((i / cols) | 0) / (N / cols) - 0.5) * 12;
        return [x, Math.sin(x * 0.7) * Math.cos(z * 0.8) * 0.9 - 2, z];
      })
    };

    const seeds = build(() => [Math.random(), Math.random(), Math.random()]);
    const geo = new THREE.BufferGeometry();
    const attr = (arr) => new THREE.BufferAttribute(new Float32Array(arr), 3);
    geo.setAttribute("position", attr(shapes.planet));
    geo.setAttribute("aTo", attr(shapes.helix));
    geo.setAttribute("aName", attr(shapes.planet));
    geo.setAttribute("aSeed", attr(seeds));

    const uniforms = {
      uMix: { value: 0 },
      uName: { value: 0 },
      uTime: { value: 0 },
      uAlpha: { value: 0.9 },
      uSize: { value: 1 },
      uRot: { value: new THREE.Matrix3() },
      uOffset: { value: new THREE.Vector3() },
      uScale: { value: 1 }
    };

    const points = new THREE.Points(geo, new THREE.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: `
        attribute vec3 aTo, aName, aSeed;
        uniform float uMix, uName, uTime, uSize, uScale;
        uniform mat3 uRot;
        uniform vec3 uOffset;
        varying vec3 vColor;
        varying float vTwinkle;
        void main() {
          float m = smoothstep(0.0, 1.0, clamp(uMix * 1.4 - aSeed.x * 0.4, 0.0, 1.0));
          vec3 p = mix(position, aTo, m);
          p += (aSeed - 0.5) * sin(m * 3.14159) * 4.0;
          p = uRot * p * uScale + uOffset;
          float n = smoothstep(0.0, 1.0, clamp(uName * 1.5 - aSeed.y * 0.5, 0.0, 1.0));
          p = mix(p, aName, n);
          p += 0.04 * sin(uTime * 1.3 + aSeed * 40.0);
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = (1.4 + aSeed.z * aSeed.z * 3.6) * uSize * (12.0 / -mv.z);
          vec3 amber = vec3(1.0, 0.68, 0.30);
          vec3 teal = vec3(0.22, 0.85, 0.82);
          vColor = mix(teal, amber, smoothstep(-3.5, 3.5, p.x - uOffset.x + p.y));
          vColor = mix(vColor, vec3(1.0), step(0.93, aSeed.z));
          vTwinkle = 0.65 + 0.35 * sin(uTime * 2.0 + aSeed.x * 60.0);
        }`,
      fragmentShader: `
        uniform float uAlpha;
        varying vec3 vColor;
        varying float vTwinkle;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          if (d > 0.5) discard;
          gl_FragColor = vec4(vColor, smoothstep(0.5, 0.05, d) * uAlpha * vTwinkle);
        }`
    }));
    points.frustumCulled = false;
    scene.add(points);

    // Distant starfield for depth
    const starPos = new Float32Array((mobile ? 500 : 1400) * 3);
    for (let i = 0; i < starPos.length; i += 3) {
      starPos.set([rand(-40, 40), rand(-30, 30), rand(-45, -8)], i);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
    const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({
      color: 0x9fb4d8, size: 0.07, transparent: true, opacity: 0.7, depthWrite: false
    }));
    scene.add(stars);

    let halfW = 8;
    function resize() {
      const w = window.innerWidth;
      const h = window.innerHeight;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      halfW = Math.tan((25 * Math.PI) / 180) * 12 * camera.aspect;
      uniforms.uSize.value = renderer.getPixelRatio();
    }
    window.addEventListener("resize", resize);
    resize();

    let mx = 0;
    let my = 0;
    window.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      mx = e.clientX / window.innerWidth - 0.5;
      my = e.clientY / window.innerHeight - 0.5;
    }, { passive: true });

    let segment = 0;
    let smooth = scenePosition();
    let introStart = 0;
    let introEnd = 0;
    const mat4 = new THREE.Matrix4();
    const euler = new THREE.Euler();
    const clock = new THREE.Clock();

    function setSegment(i) {
      segment = i;
      geo.attributes.position.array.set(shapes[SCENES[i][2]]);
      geo.attributes.aTo.array.set(shapes[SCENES[Math.min(i + 1, SCENES.length - 1)][2]]);
      geo.attributes.position.needsUpdate = true;
      geo.attributes.aTo.needsUpdate = true;
    }
    setSegment(Math.min(Math.floor(smooth), SCENES.length - 2));

    function frame() {
      requestAnimationFrame(frame);
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.elapsedTime;
      smooth += (scenePosition() - smooth) * (1 - Math.exp(-dt * 4));

      const i = Math.min(Math.floor(smooth), SCENES.length - 2);
      if (i !== segment) setSegment(i);
      const f = smooth - i;
      const a = SCENES[i];
      const b = SCENES[i + 1];
      const lerp = (k) => a[k] + (b[k] - a[k]) * f;

      // Narrow screens: centre the shape, shrink it and dim it behind the text
      const narrow = camera.aspect < 1;
      uniforms.uScale.value = narrow ? 0.62 : 1;
      uniforms.uOffset.value.set(narrow ? 0 : lerp(3) * halfW, lerp(4) * 4, 0);
      uniforms.uAlpha.value = lerp(5) * (narrow ? 0.4 : 0.85);
      uniforms.uMix.value = f;
      uniforms.uTime.value = t;

      // Tunnel and wave should face the camera; other shapes keep turning
      const still = (s) => (s[2] === "tunnel" || s[2] === "wave" ? 0 : 1);
      const spin = still(a) + (still(b) - still(a)) * f;
      euler.set(0.18 * spin + my * 0.3, Math.sin(t * 0.22) * 0.9 * spin + mx * 0.5, 0);
      uniforms.uRot.value.setFromMatrix4(mat4.makeRotationFromEuler(euler));

      // Opening sequence: hold the name, then release into the first scene
      let n = 0;
      if (introEnd) {
        const now = performance.now();
        if (now < introEnd) n = Math.min((now - introStart) / 900, 1);
        else n = Math.max(1 - (now - introEnd) / 1400, 0);
        if (n === 0 && now > introEnd) introEnd = 0;
      }
      uniforms.uName.value = n;
      if (n > 0) uniforms.uAlpha.value = Math.max(uniforms.uAlpha.value, n * 0.9);

      camera.position.x += (mx * 1.2 - camera.position.x) * 0.04;
      camera.position.y += (-my * 0.8 - camera.position.y) * 0.04;
      camera.lookAt(0, 0, 0);
      stars.rotation.z = t * 0.006 + smooth * 0.08;
      stars.position.z = smooth * 1.4;
      renderer.render(scene, camera);
    }
    frame();

    return {
      playIntro(ms) {
        geo.attributes.aName.array.set(nameShape(Math.min(halfW * 1.7, 13)));
        geo.attributes.aName.needsUpdate = true;
        introStart = performance.now();
        introEnd = introStart + ms;
      },
      skipIntro() {
        if (introEnd > performance.now()) introEnd = performance.now();
      }
    };
  }

  // ---------- Opening title sequence (once per tab session) ----------
  function initIntro(world) {
    let seen = false;
    try { seen = sessionStorage.getItem("cine_intro") === "1"; } catch { /* ignore */ }
    if (!world || seen || window.scrollY > 40 || location.hash) return;
    try { sessionStorage.setItem("cine_intro", "1"); } catch { /* ignore */ }

    const ms = 3000;
    const overlay = document.createElement("div");
    overlay.className = "intro";
    overlay.innerHTML =
      '<span class="intro-kicker">a portfolio by</span>' +
      '<span class="intro-role">Software Developer &middot; CSE Student</span>' +
      '<button type="button" class="intro-skip">Skip intro</button>';
    document.body.appendChild(overlay);
    root.classList.add("intro-running");
    world.playIntro(ms);

    let done = false;
    function end() {
      if (done) return;
      done = true;
      world.skipIntro();
      root.classList.remove("intro-running");
      overlay.classList.add("intro-out");
      setTimeout(() => overlay.remove(), 900);
    }
    setTimeout(end, ms);
    overlay.addEventListener("click", end);
    ["wheel", "touchstart", "keydown"].forEach((ev) =>
      window.addEventListener(ev, end, { once: true, passive: true })
    );
  }

  function start() {
    document.body.classList.add("cine");
    measure();
    initReel();
    const world = initScene();
    const fonts = document.fonts ? document.fonts.load("800 180px Outfit").catch(() => {}) : Promise.resolve();
    Promise.race([fonts, new Promise((r) => setTimeout(r, 700))]).then(() => initIntro(world));
    updateHud();
    // Section heights change as GitHub data and images arrive
    if ("ResizeObserver" in window) new ResizeObserver(measure).observe(document.body);
  }

  // Loaded after main.js, so this runs once its cards are rendered
  if (document.readyState === "complete") start();
  else document.addEventListener("DOMContentLoaded", start);
})();
