/**
 * JAGADISH.DEV - Main Application Logic
 */

document.addEventListener("DOMContentLoaded", () => {
  const data = window.PORTFOLIO_DATA;
  if (!data) return;

  // Populate Instagram Profile Card from js/data.js (no fake counts)
  const ig = data.profile && data.profile.instagramProfile;
  if (ig) {
    const igAvatar = document.getElementById("ig-avatar");
    const igUser = document.getElementById("ig-username");
    const igName = document.getElementById("ig-display-name");
    const igBio = document.getElementById("ig-bio");
    const igPosts = document.getElementById("ig-posts");
    const igFollowers = document.getElementById("ig-followers");
    const igFollowing = document.getElementById("ig-following");
    const igFollow = document.getElementById("ig-follow-btn");
    const igView = document.getElementById("ig-view-btn");

    if (igAvatar && ig.avatar) igAvatar.src = ig.avatar;
    if (igUser && ig.username) igUser.textContent = ig.username;
    if (igName && ig.displayName) igName.textContent = ig.displayName;
    if (igBio && ig.bio) igBio.innerHTML = ig.bio.replace(/\n/g, "<br />");
    if (igPosts) igPosts.textContent = ig.posts || "—";
    if (igFollowers) igFollowers.textContent = ig.followers || "—";
    if (igFollowing) igFollowing.textContent = ig.following || "—";
    if (igFollow && ig.profileUrl) igFollow.href = ig.profileUrl;
    if (igView && ig.profileUrl) igView.href = ig.profileUrl;
  }

  // Footer year
  const yearEl = document.getElementById("current-year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // Mobile Nav Toggle
  const navToggle = document.getElementById("nav-toggle");
  const navLinks = document.getElementById("nav-links");
  if (navToggle && navLinks) {
    navToggle.addEventListener("click", () => {
      const isOpen = navLinks.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });

    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navLinks.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // Scroll Progress & Back to Top
  const scrollProgress = document.getElementById("scroll-progress");
  const backToTop = document.getElementById("back-to-top");
  const sections = document.querySelectorAll("main section[id]");
  const navItems = document.querySelectorAll(".nav-link");

  window.addEventListener("scroll", () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (scrollProgress && docHeight > 0) {
      scrollProgress.style.width = `${(scrollTop / docHeight) * 100}%`;
    }

    if (backToTop) {
      backToTop.classList.toggle("visible", scrollTop > 400);
    }

    let currentId = "home";
    sections.forEach((sec) => {
      if (scrollTop >= sec.offsetTop - 130) {
        currentId = sec.getAttribute("id");
      }
    });

    navItems.forEach((item) => {
      const href = item.getAttribute("href");
      item.classList.toggle("active", href === `#${currentId}`);
    });
  }, { passive: true });

  if (backToTop) {
    backToTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  // ============================================================
  // 1. TECHNICAL SKILLS
  // ============================================================
  const skillsFilterBar = document.getElementById("skills-filter-bar");
  const skillsGrid = document.getElementById("skills-grid");
  let activeSkillCat = "all";

  function renderSkills() {
    if (!skillsGrid) return;
    const cats = activeSkillCat === "all"
      ? data.skillCategories
      : data.skillCategories.filter((c) => c.id === activeSkillCat);

    skillsGrid.innerHTML = cats.map((cat) => `
      <div class="skill-category-card glass-card">
        <h3>${cat.name}</h3>
        <div class="skill-items">
          ${cat.items.map((item) => `
            <span class="skill-chip">
              ${item.icon ? `<img src="${item.icon}" alt="${item.name} logo" loading="lazy" />` : ""}
              <span>${item.name}</span>
            </span>
          `).join("")}
        </div>
      </div>
    `).join("");
  }

  if (skillsFilterBar) {
    const buttons = [{ id: "all", name: "All" }, ...data.skillCategories];
    skillsFilterBar.innerHTML = buttons.map((b) => `
      <button type="button" class="filter-btn ${b.id === activeSkillCat ? "active" : ""}" data-skill-cat="${b.id}">
        ${b.name}
      </button>
    `).join("");

    skillsFilterBar.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-skill-cat]");
      if (!btn) return;
      activeSkillCat = btn.dataset.skillCat;
      skillsFilterBar.querySelectorAll(".filter-btn").forEach((el) => el.classList.remove("active"));
      btn.classList.add("active");
      renderSkills();
    });
  }
  renderSkills();

  // ============================================================
  // 2. PROJECTS (FEATURED + ALL + MODAL)
  // ============================================================
  const featuredGrid = document.getElementById("featured-projects-grid");
  const allProjectsGrid = document.getElementById("all-projects-grid");
  const projectsFilterBar = document.getElementById("projects-filter-bar");
  const projectSearchInput = document.getElementById("project-search-input");

  let activeProjectCat = "All";

  function statusClass(status) {
    if (status === "Completed") return "status-completed";
    if (status === "In Progress") return "status-in-progress";
    return "status-concept";
  }

  function createProjectCardHTML(p) {
    return `
      <article class="project-card glass-card">
        <div>
          <div class="project-card-top">
            <span class="project-category">${p.category}</span>
            <span class="status-badge ${statusClass(p.status)}">${p.status}</span>
          </div>
          <h3>${p.title}</h3>
          <p class="project-desc">${p.shortDesc}</p>
          <div class="tech-tags">
            ${p.techStack.map((t) => `<span class="tech-tag">${t}</span>`).join("")}
          </div>
        </div>
        <div class="project-actions">
          <button type="button" class="btn btn-primary btn-sm" data-project-id="${p.id}">View Details</button>
          <a href="${p.githubUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm">GitHub ↗</a>
          ${p.liveUrl ? `<a href="${p.liveUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm">Live Demo ↗</a>` : ""}
        </div>
      </article>
    `;
  }

  if (featuredGrid) {
    const featured = data.projects.filter((p) => p.featured);
    featuredGrid.innerHTML = featured.map(createProjectCardHTML).join("");
  }

  function renderAllProjects() {
    if (!allProjectsGrid) return;
    const query = (projectSearchInput ? projectSearchInput.value : "").trim().toLowerCase();

    const filtered = data.projects.filter((p) => {
      const matchCat = activeProjectCat === "All" || p.category === activeProjectCat;
      const matchQuery = !query ||
        p.title.toLowerCase().includes(query) ||
        p.shortDesc.toLowerCase().includes(query) ||
        p.techStack.some((t) => t.toLowerCase().includes(query));
      return matchCat && matchQuery;
    });

    allProjectsGrid.innerHTML = filtered.length
      ? filtered.map(createProjectCardHTML).join("")
      : `<p class="gh-empty">No projects match your current filter.</p>`;
  }

  if (projectsFilterBar) {
    const categories = ["All", ...Array.from(new Set(data.projects.map((p) => p.category)))];
    projectsFilterBar.innerHTML = categories.map((cat) => `
      <button type="button" class="filter-btn ${cat === activeProjectCat ? "active" : ""}" data-proj-cat="${cat}">
        ${cat}
      </button>
    `).join("");

    projectsFilterBar.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-proj-cat]");
      if (!btn) return;
      activeProjectCat = btn.dataset.projCat;
      projectsFilterBar.querySelectorAll(".filter-btn").forEach((el) => el.classList.remove("active"));
      btn.classList.add("active");
      renderAllProjects();
    });
  }

  if (projectSearchInput) {
    projectSearchInput.addEventListener("input", renderAllProjects);
  }
  renderAllProjects();

  // Project Detail Modal
  const modal = document.getElementById("project-modal");
  const modalBody = document.getElementById("modal-body");
  const modalClose = document.getElementById("modal-close");

  function openProjectModal(projectId) {
    const p = data.projects.find((item) => item.id === projectId);
    if (!p || !modal || !modalBody) return;

    modalBody.innerHTML = `
      <span class="project-category">${p.category} • ${p.status}</span>
      <h2 id="modal-title" style="margin: 0.35rem 0 0.75rem; font-family: var(--font-display);">${p.title}</h2>
      <p style="color: var(--text-secondary);">${p.shortDesc}</p>

      <div class="modal-section">
        <h4>Problem Statement</h4>
        <p>${p.problem}</p>
      </div>
      <div class="modal-section">
        <h4>Proposed Solution</h4>
        <p>${p.solution}</p>
      </div>
      <div class="modal-section">
        <h4>Architecture</h4>
        <p>${p.architecture}</p>
      </div>
      <div class="modal-section">
        <h4>Key Features</h4>
        <ul>${p.features.map((f) => `<li>${f}</li>`).join("")}</ul>
      </div>
      <div class="modal-section">
        <h4>Technologies Used</h4>
        <div class="tech-tags">${p.techStack.map((t) => `<span class="tech-tag">${t}</span>`).join("")}</div>
      </div>
      <div class="modal-section">
        <h4>Challenges &amp; Learning</h4>
        <p>${p.challenges}</p>
      </div>
      <div class="project-actions" style="margin-top: 1.5rem;">
        <a href="${p.githubUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">View Source on GitHub ↗</a>
        ${p.liveUrl ? `<a href="${p.liveUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm">Live Demo ↗</a>` : ""}
      </div>
    `;

    modal.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeProjectModal() {
    if (!modal) return;
    modal.hidden = true;
    document.body.style.overflow = "";
  }

  document.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-project-id]");
    if (btn) {
      openProjectModal(btn.dataset.projectId);
    }
  });

  if (modalClose) modalClose.addEventListener("click", closeProjectModal);
  if (modal) {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeProjectModal();
    });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal && !modal.hidden) closeProjectModal();
  });

  // ============================================================
  // 3. HACKATHONS, RESEARCH, TOOLS, CERTIFICATIONS
  // ============================================================
  const hackathonsGrid = document.getElementById("hackathons-grid");
  if (hackathonsGrid) {
    hackathonsGrid.innerHTML = data.hackathons.map((h) => `
      <article class="hackathon-card glass-card">
        <div class="hackathon-meta">
          <span class="hackathon-badge">${h.badge}</span>
          <span class="hackathon-date">${h.date}</span>
        </div>
        <h3>${h.title}</h3>
        <div class="hackathon-role">${h.role}</div>
        <p>${h.description}</p>
      </article>
    `).join("");
  }

  const researchGrid = document.getElementById("research-grid");
  if (researchGrid) {
    researchGrid.innerHTML = data.research.map((r) => `
      <article class="research-card glass-card">
        <span class="hackathon-badge">${r.status}</span>
        <h3>${r.title}</h3>
        <p>${r.description}</p>
        <div class="tech-tags">
          ${r.technologies.map((t) => `<span class="tech-tag">${t}</span>`).join("")}
        </div>
      </article>
    `).join("");
  }

  const toolsFilterBar = document.getElementById("tools-filter-bar");
  const toolsGrid = document.getElementById("tools-grid");
  let activeToolCat = "All";

  function renderTools() {
    if (!toolsGrid) return;
    const groups = activeToolCat === "All"
      ? data.devTools
      : data.devTools.filter((g) => g.category === activeToolCat);

    const flatTools = groups.flatMap((g) => g.tools.map((t) => ({ ...t, category: g.category })));
    toolsGrid.innerHTML = flatTools.map((t) => `
      <div class="tool-card glass-card">
        <div class="tool-icon">
          ${t.icon ? `<img src="${t.icon}" alt="${t.name} logo" loading="lazy" />` : t.name.slice(0, 2).toUpperCase()}
        </div>
        <div class="tool-info">
          <h4>${t.name}</h4>
          <p>${t.desc}</p>
        </div>
      </div>
    `).join("");
  }

  if (toolsFilterBar) {
    const toolCats = ["All", ...data.devTools.map((g) => g.category)];
    toolsFilterBar.innerHTML = toolCats.map((c) => `
      <button type="button" class="filter-btn ${c === activeToolCat ? "active" : ""}" data-tool-cat="${c}">
        ${c}
      </button>
    `).join("");

    toolsFilterBar.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-tool-cat]");
      if (!btn) return;
      activeToolCat = btn.dataset.toolCat;
      toolsFilterBar.querySelectorAll(".filter-btn").forEach((el) => el.classList.remove("active"));
      btn.classList.add("active");
      renderTools();
    });
  }
  renderTools();

  const certsGrid = document.getElementById("certs-grid");
  if (certsGrid) {
    certsGrid.innerHTML = data.certifications.map((c, idx) => `
      <article class="cert-card glass-card">
        ${c.image ? `
          <div class="cert-thumb-wrap" data-cert-idx="${idx}" role="button" tabindex="0" aria-label="View ${c.title}">
            <img src="${c.image}" alt="${c.title}" class="cert-thumb" loading="lazy" />
          </div>
        ` : ""}
        <span class="hackathon-badge">${c.date}</span>
        <h3 style="margin: 0.6rem 0 0.25rem; font-family: var(--font-display);">${c.title}</h3>
        <p style="color: var(--accent-blue); font-size: 0.88rem; margin-bottom: 0.5rem;">${c.issuer}</p>
        <p style="color: var(--text-secondary); font-size: 0.9rem;">${c.description}</p>
      </article>
    `).join("");

    certsGrid.addEventListener("click", (e) => {
      const thumb = e.target.closest("[data-cert-idx]");
      if (!thumb || !modal || !modalBody) return;
      const cert = data.certifications[Number(thumb.dataset.certIdx)];
      if (!cert) return;
      modalBody.innerHTML = `
        <span class="project-category">${cert.date} • ${cert.issuer}</span>
        <h2 id="modal-title" style="margin: 0.35rem 0 0.75rem; font-family: var(--font-display);">${cert.title}</h2>
        <img src="${cert.image}" alt="${cert.title}" style="width: 100%; border-radius: 10px; margin: 0.75rem 0;" />
        <p style="color: var(--text-secondary);">${cert.description}</p>
      `;
      modal.hidden = false;
      document.body.style.overflow = "hidden";
    });
  }

  // Resume Print / Download PDF
  const downloadResumeBtn = document.getElementById("download-resume-btn");
  if (downloadResumeBtn) {
    downloadResumeBtn.addEventListener("click", () => {
      window.print();
    });
  }

  // 3D College ID Flip Card (Tap / Click support for mobile & keyboard)
  document.querySelectorAll(".id-flip-card").forEach((card) => {
    card.addEventListener("click", () => {
      card.classList.toggle("flipped");
    });
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        card.classList.toggle("flipped");
      }
    });
  });

  // ============================================================
  // DIGITAL VISITING CARD (PNG DOWNLOAD + VCARD .VCF DOWNLOAD)
  // ============================================================
  const vcardPngBtn = document.getElementById("download-vcard-png");
  const vcardVcfBtn = document.getElementById("download-vcard-vcf");
  const vcardStatus = document.getElementById("vcard-status");

  if (vcardVcfBtn) {
    vcardVcfBtn.addEventListener("click", () => {
      const vcf = [
        "BEGIN:VCARD",
        "VERSION:3.0",
        "N:S;Jagadish;;;",
        "FN:Jagadish S",
        "ORG:Jain Institute of Technology, Davanagere",
        "TITLE:Software Developer | CSE Student (2024-2028)",
        "TEL;TYPE=CELL:+919148858149",
        "EMAIL:sjagadish89772@gmail.com",
        "URL:https://jagadish-03s.github.io/jaggu-web/",
        "ADR;TYPE=HOME:;;Davanagere;Karnataka;;India",
        "NOTE:GitHub: https://github.com/Jagadish-03S | LinkedIn: https://www.linkedin.com/in/jagadish-s-05070a36a | CGPA: 8.4",
        "END:VCARD"
      ].join("\r\n");

      const blob = new Blob([vcf], { type: "text/vcard;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "Jagadish_S.vcf";
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      if (vcardStatus) vcardStatus.textContent = "Contact card (Jagadish_S.vcf) downloaded!";
    });
  }

  if (vcardPngBtn) {
    vcardPngBtn.addEventListener("click", () => {
      const canvas = document.createElement("canvas");
      const W = 1050;
      const H = 600;
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext("2d");

      const renderCard = (img, qrImg) => {
        // Pearl-white gradient background
        const bg = ctx.createLinearGradient(0, 0, W, H);
        bg.addColorStop(0, "#ffffff");
        bg.addColorStop(0.55, "#f4f7fc");
        bg.addColorStop(1, "#eaefff");
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, W, H);

        // Soft decorative orbs
        const orb1 = ctx.createRadialGradient(W - 90, 90, 10, W - 90, 90, 260);
        orb1.addColorStop(0, "rgba(2, 132, 199, 0.14)");
        orb1.addColorStop(1, "rgba(2, 132, 199, 0)");
        ctx.fillStyle = orb1;
        ctx.fillRect(0, 0, W, H);

        const orb2 = ctx.createRadialGradient(140, H - 80, 10, 140, H - 80, 220);
        orb2.addColorStop(0, "rgba(109, 40, 217, 0.11)");
        orb2.addColorStop(1, "rgba(109, 40, 217, 0)");
        ctx.fillStyle = orb2;
        ctx.fillRect(0, 0, W, H);

        // Top gradient accent bar
        const bar = ctx.createLinearGradient(0, 0, W, 0);
        bar.addColorStop(0, "#0284c7");
        bar.addColorStop(1, "#6d28d9");
        ctx.fillStyle = bar;
        ctx.fillRect(0, 0, W, 14);

        // Outer border
        ctx.strokeStyle = "rgba(2, 132, 199, 0.28)";
        ctx.lineWidth = 3;
        ctx.strokeRect(2, 2, W - 4, H - 4);

        // Circular portrait photo
        const cx = 170;
        const cy = 250;
        const r = 104;
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, r + 6, 0, Math.PI * 2);
        ctx.fillStyle = bar;
        ctx.fill();
        ctx.restore();

        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.clip();
        if (img && img.complete && img.naturalWidth > 0) {
          const scale = Math.max((r * 2) / img.naturalWidth, (r * 2) / img.naturalHeight);
          const sw = img.naturalWidth * scale;
          const sh = img.naturalHeight * scale;
          ctx.drawImage(img, cx - sw / 2, cy - r - (sh - r * 2) * 0.12, sw, sh);
        } else {
          ctx.fillStyle = "#e2e8f0";
          ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
        }
        ctx.restore();

        // Brand under photo
        ctx.fillStyle = "#0f172a";
        ctx.font = "800 24px Outfit, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("JAGADISH.DEV", cx, cy + r + 52);
        ctx.fillStyle = "#0284c7";
        ctx.font = "500 15px monospace";
        ctx.fillText("Learn. Build. Innovate.", cx, cy + r + 80);

        // Vertical divider
        ctx.strokeStyle = "rgba(15, 23, 42, 0.12)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(324, 90);
        ctx.lineTo(324, H - 90);
        ctx.stroke();

        // Center details
        ctx.textAlign = "left";
        const x0 = 362;
        ctx.fillStyle = "#0f172a";
        ctx.font = "800 44px Outfit, sans-serif";
        ctx.fillText("Jagadish S", x0, 146);

        ctx.fillStyle = "#0284c7";
        ctx.font = "600 19px monospace";
        ctx.fillText("Software Developer  |  CSE Student", x0, 184);

        ctx.fillStyle = "#475569";
        ctx.font = "500 17px sans-serif";
        ctx.fillText("Jain Institute of Technology, Davanagere (2024–2028)", x0, 218);

        // Thin horizontal divider
        ctx.strokeStyle = "rgba(2, 132, 199, 0.25)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x0, 242);
        ctx.lineTo(830, 242);
        ctx.stroke();

        const rows = [
          ["Phone", "+91 9148858149"],
          ["Email", "sjagadish89772@gmail.com"],
          ["GitHub", "github.com/Jagadish-03S"],
          ["LinkedIn", "in/jagadish-s-05070a36a"],
          ["Portfolio", "jagadish-03s.github.io/jaggu-web"],
          ["Location", "Davanagere, Karnataka"]
        ];
        let ry = 292;
        rows.forEach(([label, val]) => {
          ctx.fillStyle = "#0284c7";
          ctx.font = "700 16px monospace";
          ctx.fillText(label, x0, ry);
          ctx.fillStyle = "#1e293b";
          ctx.font = "500 17px sans-serif";
          ctx.fillText(val, x0 + 108, ry);
          ry += 40;
        });

        // Right-side QR Code Box
        if (qrImg && qrImg.complete && qrImg.naturalWidth > 0) {
          const qrBoxX = 852;
          const qrBoxY = 236;
          const qrBoxW = 160;
          const qrBoxH = 192;

          ctx.fillStyle = "#ffffff";
          ctx.strokeStyle = "rgba(15, 23, 42, 0.14)";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect ? ctx.roundRect(qrBoxX, qrBoxY, qrBoxW, qrBoxH, 14) : ctx.rect(qrBoxX, qrBoxY, qrBoxW, qrBoxH);
          ctx.fill();
          ctx.stroke();

          ctx.drawImage(qrImg, qrBoxX + 14, qrBoxY + 14, 132, 132);

          ctx.fillStyle = "#475569";
          ctx.font = "600 14px monospace";
          ctx.textAlign = "center";
          ctx.fillText("Scan Portfolio", qrBoxX + qrBoxW / 2, qrBoxY + 172);
        }

        // Bottom note
        ctx.textAlign = "left";
        ctx.fillStyle = "#64748b";
        ctx.font = "500 15px monospace";
        ctx.fillText("CGPA: 8.4  •  Blood Group: O+  •  Open to Collaborate", x0, H - 36);

        try {
          const link = document.createElement("a");
          link.download = "Jagadish_S_Visiting_Card.png";
          link.href = canvas.toDataURL("image/png");
          document.body.appendChild(link);
          link.click();
          link.remove();
          if (vcardStatus) vcardStatus.textContent = "Visiting card with QR code downloaded!";
        } catch {
          if (vcardStatus) vcardStatus.textContent = "Could not export PNG due to browser security restrictions.";
        }
      };

      const loadImage = (src, useCors) => new Promise((resolve) => {
        const image = new Image();
        if (useCors) image.crossOrigin = "anonymous";
        image.onload = () => resolve(image);
        image.onerror = () => resolve(null);
        image.src = src;
      });

      const qrUrl = "https://api.qrserver.com/v1/create-qr-code/?size=260x260&data=https://jagadish-03s.github.io/jaggu-web/";
      Promise.all([
        loadImage("assets/jagadish-portrait.jpg", false),
        loadImage(qrUrl, true)
      ]).then(([photoImg, qrImg]) => renderCard(photoImg, qrImg));
    });
  }

  // Contact Form (validated, opens user's email client with prefilled subject & body)
  const contactForm = document.getElementById("contact-form");
  const contactStatus = document.getElementById("contact-form-status");
  if (contactForm && contactStatus) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("contact-name").value.trim();
      const email = document.getElementById("contact-email").value.trim();
      const message = document.getElementById("contact-message").value.trim();

      if (name.length < 2) {
        contactStatus.textContent = "Please enter your name (at least 2 characters).";
        contactStatus.className = "form-status error";
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        contactStatus.textContent = "Please enter a valid email address.";
        contactStatus.className = "form-status error";
        return;
      }
      if (message.length < 10) {
        contactStatus.textContent = "Please enter a message of at least 10 characters.";
        contactStatus.className = "form-status error";
        return;
      }

      const subject = encodeURIComponent(`Portfolio Inquiry from ${name}`);
      const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`);
      contactStatus.textContent = "Opening your email client to send the message...";
      contactStatus.className = "form-status info";
      window.location.href = `mailto:${data.profile.email}?subject=${subject}&body=${body}`;
    });
  }
  // Scroll-triggered cinematic one-after-another reveals for sections & cards
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if ("IntersectionObserver" in window && !prefersReduced) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible", "cin-visible", "revealed");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.04, rootMargin: "0px 0px -20px 0px" });

    // Stagger section headers (kicker -> title -> subtitle)
    document.querySelectorAll("main section[id]:not(#home) .section-header").forEach((header) => {
      Array.from(header.children).forEach((el, idx) => {
        el.classList.add("cin-reveal");
        el.style.transitionDelay = `${idx * 95}ms`;
        observer.observe(el);
      });
    });

    const cardSelector = [
      ".about-photo-col",
      ".about-bio",
      ".journey-timeline",
      ".skill-category-card",
      ".project-card",
      ".hackathon-card",
      ".research-card",
      ".tool-card",
      ".gh-profile-card",
      ".gh-contributions",
      ".gh-insight-card",
      ".gh-activity-card",
      ".gh-repo-card",
      ".education-card",
      ".cert-card",
      ".resume-card",
      ".contact-info",
      ".contact-form"
    ].join(", ");

    const observeCards = () => {
      // Group stagger delay relative to parent container so every row opens one after another
      const parentCounts = new WeakMap();
      document.querySelectorAll(cardSelector).forEach((card) => {
        if (card.dataset.revealBound) return;
        card.dataset.revealBound = "1";
        const parent = card.parentElement || document.body;
        const idx = parentCounts.get(parent) || 0;
        parentCounts.set(parent, idx + 1);
        card.classList.add("reveal-item");
        card.style.transitionDelay = `${Math.min(idx * 85, 510)}ms`;
        observer.observe(card);
      });
    };
    observeCards();

    // Observe dynamically rendered cards (filters, GitHub repos)
    const mo = new MutationObserver(() => observeCards());
    mo.observe(document.body, { childList: true, subtree: true });

    // Safety check so items already in view on initial load reveal immediately
    requestAnimationFrame(() => {
      const vh = window.innerHeight || document.documentElement.clientHeight;
      document.querySelectorAll(".cin-reveal, .reveal-item").forEach((el) => {
        if (el.getBoundingClientRect().top < vh * 0.96) {
          el.classList.add("is-visible", "cin-visible", "revealed");
        }
      });
    });
  }

  // Interactive 3D tilt hover on desktop cards
  if (window.innerWidth >= 960 && !prefersReduced) {
    document.addEventListener("mousemove", (e) => {
      const card = e.target.closest(".project-card, .skill-category-card, .hackathon-card, .cert-card");
      if (!card) return;
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `perspective(900px) rotateY(${(x * 7).toFixed(2)}deg) rotateX(${(-y * 7).toFixed(2)}deg) translateY(-4px)`;
    }, { passive: true });

    document.addEventListener("mouseout", (e) => {
      const card = e.target.closest(".project-card, .skill-category-card, .hackathon-card, .cert-card");
      if (card && !card.contains(e.relatedTarget)) {
        card.style.transform = "";
      }
    }, { passive: true });
  }
});