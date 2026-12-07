/**
 * JAGADISH.DEV - Main Application Logic
 */

document.addEventListener("DOMContentLoaded", () => {
  const data = window.PORTFOLIO_DATA;
  if (!data) return;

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
      // Scroll-triggered visual motion for sections
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
        }
      });
    }, { threshold: 0.12 });

    document.querySelectorAll("main section[id]:not(#home)").forEach((sec) => {
      sec.classList.add("reveal-on-scroll");
      observer.observe(sec);
    });
  }
});

    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navLinks.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
        // Scroll-triggered visual motion for sections
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
        }
      });
    }, { threshold: 0.12 });

    document.querySelectorAll("main section[id]:not(#home)").forEach((sec) => {
      sec.classList.add("reveal-on-scroll");
      observer.observe(sec);
    });
  }
});
      // Scroll-triggered visual motion for sections
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
        }
      });
    }, { threshold: 0.12 });

    document.querySelectorAll("main section[id]:not(#home)").forEach((sec) => {
      sec.classList.add("reveal-on-scroll");
      observer.observe(sec);
    });
  }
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
      // Scroll-triggered visual motion for sections
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
        }
      });
    }, { threshold: 0.12 });

    document.querySelectorAll("main section[id]:not(#home)").forEach((sec) => {
      sec.classList.add("reveal-on-scroll");
      observer.observe(sec);
    });
  }
});

    navItems.forEach((item) => {
      const href = item.getAttribute("href");
      item.classList.toggle("active", href === `#${currentId}`);
      // Scroll-triggered visual motion for sections
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
        }
      });
    }, { threshold: 0.12 });

    document.querySelectorAll("main section[id]:not(#home)").forEach((sec) => {
      sec.classList.add("reveal-on-scroll");
      observer.observe(sec);
    });
  }
});
  }, { passive: true   // Scroll-triggered visual motion for sections
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
        }
      });
    }, { threshold: 0.12 });

    document.querySelectorAll("main section[id]:not(#home)").forEach((sec) => {
      sec.classList.add("reveal-on-scroll");
      observer.observe(sec);
    });
  }
});

  if (backToTop) {
    backToTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth"   // Scroll-triggered visual motion for sections
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
        }
      });
    }, { threshold: 0.12 });

    document.querySelectorAll("main section[id]:not(#home)").forEach((sec) => {
      sec.classList.add("reveal-on-scroll");
      observer.observe(sec);
    });
  }
});
      // Scroll-triggered visual motion for sections
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
        }
      });
    }, { threshold: 0.12 });

    document.querySelectorAll("main section[id]:not(#home)").forEach((sec) => {
      sec.classList.add("reveal-on-scroll");
      observer.observe(sec);
    });
  }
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
      // Scroll-triggered visual motion for sections
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
        }
      });
    }, { threshold: 0.12 });

    document.querySelectorAll("main section[id]:not(#home)").forEach((sec) => {
      sec.classList.add("reveal-on-scroll");
      observer.observe(sec);
    });
  }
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
      // Scroll-triggered visual motion for sections
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
        }
      });
    }, { threshold: 0.12 });

    document.querySelectorAll("main section[id]:not(#home)").forEach((sec) => {
      sec.classList.add("reveal-on-scroll");
      observer.observe(sec);
    });
  }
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
      // Scroll-triggered visual motion for sections
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
        }
      });
    }, { threshold: 0.12 });

    document.querySelectorAll("main section[id]:not(#home)").forEach((sec) => {
      sec.classList.add("reveal-on-scroll");
      observer.observe(sec);
    });
  }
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
    // Scroll-triggered visual motion for sections
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
        }
      });
    }, { threshold: 0.12 });

    document.querySelectorAll("main section[id]:not(#home)").forEach((sec) => {
      sec.classList.add("reveal-on-scroll");
      observer.observe(sec);
    });
  }
});

  if (modalClose) modalClose.addEventListener("click", closeProjectModal);
  if (modal) {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeProjectModal();
      // Scroll-triggered visual motion for sections
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
        }
      });
    }, { threshold: 0.12 });

    document.querySelectorAll("main section[id]:not(#home)").forEach((sec) => {
      sec.classList.add("reveal-on-scroll");
      observer.observe(sec);
    });
  }
});
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal && !modal.hidden) closeProjectModal();
    // Scroll-triggered visual motion for sections
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
        }
      });
    }, { threshold: 0.12 });

    document.querySelectorAll("main section[id]:not(#home)").forEach((sec) => {
      sec.classList.add("reveal-on-scroll");
      observer.observe(sec);
    });
  }
});

  // ============================================================
  // 3. HACKATHONS, RESEARCH, TOOLS, CERTIFICATIONS
  // ============================================================
  const hackathonsGrid = document.getElementById("hackathons-grid");
  if (hackathonsGrid) {
    const cardsHTML = data.hackathons.map((h) => `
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
    hackathonsGrid.className = "marquee-wrapper";
    hackathonsGrid.innerHTML = `<div class="marquee-track">${cardsHTML}${cardsHTML}</div>`;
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
      // Scroll-triggered visual motion for sections
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
        }
      });
    }, { threshold: 0.12 });

    document.querySelectorAll("main section[id]:not(#home)").forEach((sec) => {
      sec.classList.add("reveal-on-scroll");
      observer.observe(sec);
    });
  }
});
  }
  renderTools();

  const certsGrid = document.getElementById("certs-grid");
  if (certsGrid) {
    const certsHTML = data.certifications.map((c, idx) => `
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
    certsGrid.className = "marquee-wrapper";
    certsGrid.innerHTML = `<div class="marquee-track">${certsHTML}${certsHTML}</div>`;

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
      // Scroll-triggered visual motion for sections
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
        }
      });
    }, { threshold: 0.12 });

    document.querySelectorAll("main section[id]:not(#home)").forEach((sec) => {
      sec.classList.add("reveal-on-scroll");
      observer.observe(sec);
    });
  }
});
  }

  // Resume Print / Download PDF
  const downloadResumeBtn = document.getElementById("download-resume-btn");
  if (downloadResumeBtn) {
    downloadResumeBtn.addEventListener("click", () => {
      window.print();
      // Scroll-triggered visual motion for sections
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
        }
      });
    }, { threshold: 0.12 });

    document.querySelectorAll("main section[id]:not(#home)").forEach((sec) => {
      sec.classList.add("reveal-on-scroll");
      observer.observe(sec);
    });
  }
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
      // Scroll-triggered visual motion for sections
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
        }
      });
    }, { threshold: 0.12 });

    document.querySelectorAll("main section[id]:not(#home)").forEach((sec) => {
      sec.classList.add("reveal-on-scroll");
      observer.observe(sec);
    });
  }
});
  }
  // Scroll-triggered visual motion for sections
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
        }
      });
    }, { threshold: 0.12 });

    document.querySelectorAll("main section[id]:not(#home)").forEach((sec) => {
      sec.classList.add("reveal-on-scroll");
      observer.observe(sec);
    });
  }
});
