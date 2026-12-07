/**
 * JAGADISH.DEV - Live GitHub Integration
 * Fetches public profile & repositories from GitHub REST API with localStorage caching.
 */

(function initGitHubDashboard() {
  const USERNAME = (window.PORTFOLIO_DATA && window.PORTFOLIO_DATA.profile.githubApiUser) || "Jagadish-03S";
  const CACHE_KEY = `jagadish_gh_cache_${USERNAME}`;
  const CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes

  const profileEl = document.getElementById("github-profile-card");
  const reposGridEl = document.getElementById("github-repos-grid");
  const langFilterEl = document.getElementById("github-lang-filter");
  const searchInputEl = document.getElementById("github-search-input");

  if (!profileEl || !reposGridEl) return;

  let allRepos = [];

  function escapeHtml(str) {
    if (!str) return "";
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatDate(isoString) {
    try {
      return new Date(isoString).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric"
      });
    } catch {
      return "";
    }
  }

  function renderProfile(user) {
    profileEl.innerHTML = `
      <div class="gh-profile-inner">
        <img src="${escapeHtml(user.avatar_url)}" alt="${escapeHtml(user.name || user.login)} GitHub Avatar" class="gh-avatar" loading="lazy" />
        <div class="gh-profile-info">
          <div class="gh-profile-header">
            <div>
              <h3>${escapeHtml(user.name || user.login)}</h3>
              <a href="${escapeHtml(user.html_url)}" target="_blank" rel="noopener noreferrer" class="gh-username">@${escapeHtml(user.login)}</a>
            </div>
            <a href="${escapeHtml(user.html_url)}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm">View GitHub Profile</a>
          </div>
          <p class="gh-bio">${escapeHtml(user.bio || "The Creative and Collaborative Student")}</p>
          <div class="gh-stats">
            <div class="gh-stat">
              <span class="gh-stat-val">${Number(user.public_repos || 0)}</span>
              <span class="gh-stat-label">Public Repos</span>
            </div>
            <div class="gh-stat">
              <span class="gh-stat-val">${Number(user.followers || 0)}</span>
              <span class="gh-stat-label">Followers</span>
            </div>
            <div class="gh-stat">
              <span class="gh-stat-val">${Number(user.following || 0)}</span>
              <span class="gh-stat-label">Following</span>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function populateLanguageFilter(repos) {
    if (!langFilterEl) return;
    const langs = Array.from(new Set(repos.map(r => r.language).filter(Boolean))).sort();
    langFilterEl.innerHTML = `<option value="all">All Languages</option>` +
      langs.map(l => `<option value="${escapeHtml(l)}">${escapeHtml(l)}</option>`).join("");
  }

  function renderRepos(repos) {
    if (!repos.length) {
      reposGridEl.innerHTML = `<div class="gh-empty">No matching public repositories found.</div>`;
      return;
    }

    reposGridEl.innerHTML = repos.slice(0, 12).map(repo => `
      <article class="gh-repo-card glass-card">
        <div class="gh-repo-top">
          <a href="${escapeHtml(repo.html_url)}" target="_blank" rel="noopener noreferrer" class="gh-repo-name">
            ${escapeHtml(repo.name)}
          </a>
          ${repo.language ? `<span class="gh-lang-badge">${escapeHtml(repo.language)}</span>` : ""}
        </div>
        <p class="gh-repo-desc">${escapeHtml(repo.description || "No description provided.")}</p>
        <div class="gh-repo-meta">
          <span title="Stars">★ ${Number(repo.stargazers_count || 0)}</span>
          <span title="Forks">⑂ ${Number(repo.forks_count || 0)}</span>
          <span>Updated ${formatDate(repo.updated_at)}</span>
        </div>
        <div class="gh-repo-links">
          <a href="${escapeHtml(repo.html_url)}" target="_blank" rel="noopener noreferrer" class="gh-link">Repository ↗</a>
          ${repo.homepage ? `<a href="${escapeHtml(repo.homepage)}" target="_blank" rel="noopener noreferrer" class="gh-link">Live Demo ↗</a>` : ""}
        </div>
      </article>
    `).join("");
  }

  function applyFilters() {
    const query = (searchInputEl ? searchInputEl.value : "").trim().toLowerCase();
    const lang = langFilterEl ? langFilterEl.value : "all";

    const filtered = allRepos.filter(repo => {
      const matchesLang = lang === "all" || repo.language === lang;
      const matchesQuery = !query ||
        repo.name.toLowerCase().includes(query) ||
        (repo.description && repo.description.toLowerCase().includes(query));
      return matchesLang && matchesQuery;
    });

    renderRepos(filtered);
  }

  function renderError(message) {
    profileEl.innerHTML = `
      <div class="gh-error">
        <p>${escapeHtml(message)}</p>
        <a href="https://github.com/${escapeHtml(USERNAME)}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm">Open GitHub Profile ↗</a>
      </div>
    `;
    reposGridEl.innerHTML = "";
  }

  async function loadGitHubData() {
    try {
      const cachedRaw = localStorage.getItem(CACHE_KEY);
      if (cachedRaw) {
        const cached = JSON.parse(cachedRaw);
        if (Date.now() - cached.timestamp < CACHE_TTL_MS && cached.user && cached.repos) {
          allRepos = cached.repos;
          renderProfile(cached.user);
          populateLanguageFilter(allRepos);
          renderRepos(allRepos);
          return;
        }
      }
    } catch {
      // Ignore storage errors
    }

    try {
      const [userRes, reposRes] = await Promise.all([
        fetch(`https://api.github.com/users/${USERNAME}`),
        fetch(`https://api.github.com/users/${USERNAME}/repos?per_page=100&sort=updated`)
      ]);

      if (!userRes.ok || !reposRes.ok) {
        throw new Error("GitHub API rate limit reached or temporarily unavailable.");
      }

      const user = await userRes.json();
      const repos = await reposRes.json();

      allRepos = Array.isArray(repos) ? repos.filter(r => !r.fork) : [];

      try {
        localStorage.setItem(CACHE_KEY, JSON.stringify({
          timestamp: Date.now(),
          user,
          repos: allRepos
        }));
      } catch {
        // Ignore storage quota errors
      }

      renderProfile(user);
      populateLanguageFilter(allRepos);
      renderRepos(allRepos);
    } catch (err) {
      renderError(err.message || "Unable to load live GitHub data right now.");
    }
  }

  if (searchInputEl) {
    searchInputEl.addEventListener("input", applyFilters);
  }
  if (langFilterEl) {
    langFilterEl.addEventListener("change", applyFilters);
  }

  loadGitHubData();
})();
