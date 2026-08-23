/* =========================================================
   CADENCE — SHARED PAGE LOGIC (js/main.js)
   Loaded on every page: mobile nav/sidebar toggles, footer
   year, the flash-message toast, active-link highlighting,
   and Lucide icon initialization.
   ========================================================= */

(() => {

  /* ---------------- footer year ---------------- */
  function initFooterYear() {
    const el = document.getElementById("copyrightYear");
    if (el) el.textContent = new Date().getFullYear();
  }

  /* ---------------- landing page nav toggle ---------------- */
  function initNavToggle() {
    const toggle = document.getElementById("navToggle");
    const menu = document.getElementById("navMenu");
    if (!toggle || !menu) return;

    toggle.addEventListener("click", () => {
      const isOpen = menu.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(isOpen));
    });

    menu.querySelectorAll("a").forEach(link => {
      link.addEventListener("click", () => {
        menu.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ---------------- dashboard sidebar toggle (mobile) ---------------- */
  function initSidebarToggle() {
    const toggle = document.getElementById("sidebarToggle");
    const sidebar = document.querySelector(".sidebar");
    if (!toggle || !sidebar) return;

    let backdrop = document.querySelector(".sidebar-backdrop");
    if (!backdrop) {
      backdrop = document.createElement("div");
      backdrop.className = "sidebar-backdrop";
      backdrop.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,0.5);z-index:55;display:none;";
      document.body.appendChild(backdrop);
    }

    function open() {
      sidebar.classList.add("is-open");
      backdrop.style.display = "block";
    }
    function close() {
      sidebar.classList.remove("is-open");
      backdrop.style.display = "none";
    }

    toggle.addEventListener("click", () => {
      sidebar.classList.contains("is-open") ? close() : open();
    });
    backdrop.addEventListener("click", close);
    sidebar.querySelectorAll("a").forEach(link => link.addEventListener("click", close));
  }

  /* ---------------- active nav-link highlighting ---------------- */
  function initActiveLinks() {
    const current = window.location.pathname.split("/").pop() || "home.html";
    document.querySelectorAll(".sidebar-nav-link, .nav-links a").forEach(link => {
      const href = (link.getAttribute("href") || "").split("/").pop();
      if (href && href === current) {
        link.classList.add("is-active");
      }
    });
  }

  /* ---------------- flash toast ---------------- */
  function ensureToastContainer() {
    let container = document.querySelector(".toast-container");
    if (!container) {
      container = document.createElement("div");
      container.className = "toast-container";
      container.setAttribute("aria-live", "polite");
      document.body.appendChild(container);
    }
    return container;
  }

  function showToast(message, type = "success", duration = 4000) {
    const container = ensureToastContainer();
    const toast = document.createElement("div");
    toast.className = `toast ${type === "error" ? "error" : ""}`.trim();
    toast.textContent = message;
    container.appendChild(toast);

    setTimeout(() => {
      toast.classList.add("is-leaving");
      toast.addEventListener("animationend", () => toast.remove(), { once: true });
    }, duration);
  }

  function initFlashToast() {
    const raw = sessionStorage.getItem("cadence_flash");
    if (!raw) return;
    sessionStorage.removeItem("cadence_flash");
    try {
      const { message, type } = JSON.parse(raw);
      if (message) showToast(message, type);
    } catch (err) {
      console.error("Cadence: failed to parse flash message", err);
    }
  }

  /* ---------------- icons ---------------- */
  function initIcons() {
    if (window.lucide && typeof window.lucide.createIcons === "function") {
      window.lucide.createIcons();
    }
  }

  /* ---------------- topbar avatar (shared across authenticated pages) ---------------- */
  function initTopbarAvatar() {
    if (!window.CadenceDB) return;
    const session = CadenceDB.getSession();
    if (!session || !session.avatarDataUrl) return;
    document.querySelectorAll(".topbar-avatar").forEach(el => {
      el.innerHTML = `<img src="${session.avatarDataUrl}" alt="${session.name || "Profile"}" />`;
    });
  }

  /* ---------------- theme toggle ---------------- */
  const THEME_KEY = "cadence_theme";
  const SUN_ICON = '<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="4.5" stroke="currentColor" stroke-width="1.8"/><path d="M12 2.5v2.2M12 19.3v2.2M4.2 4.2l1.55 1.55M18.25 18.25l1.55 1.55M2.5 12h2.2M19.3 12h2.2M4.2 19.8l1.55-1.55M18.25 5.75l1.55-1.55" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
  const MOON_ICON = '<svg viewBox="0 0 24 24" fill="none"><path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>';

  function currentTheme() {
    return document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
  }

  function applyTheme(theme, btn) {
    if (theme === "light") {
      document.documentElement.setAttribute("data-theme", "light");
    } else {
      document.documentElement.removeAttribute("data-theme");
    }
    localStorage.setItem(THEME_KEY, theme);
    if (btn) {
      btn.innerHTML = theme === "light" ? MOON_ICON : SUN_ICON;
      btn.setAttribute("aria-label", theme === "light" ? "Switch to dark theme" : "Switch to light theme");
    }
  }

  function initThemeToggle() {
    if (document.querySelector(".theme-toggle-btn")) return; // don't double-inject

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "theme-toggle-btn";
    applyTheme(currentTheme(), btn);

    const host = document.querySelector(".topbar-actions") || document.querySelector(".nav-actions");
    if (host) {
      // Place it first in the group so it reads as global chrome, not a page action.
      host.insertBefore(btn, host.firstChild);
    } else {
      // Auth pages (login/register/forgot-password) have no navbar/topbar —
      // pin it in the corner so the toggle is still reachable everywhere.
      btn.style.position = "fixed";
      btn.style.top = "16px";
      btn.style.right = "16px";
      btn.style.zIndex = "70";
      document.body.appendChild(btn);
    }

    btn.addEventListener("click", () => {
      applyTheme(currentTheme() === "light" ? "dark" : "light", btn);
    });
  }

  /* ---------------- init ---------------- */
  function init() {
    initFooterYear();
    initNavToggle();
    initSidebarToggle();
    initActiveLinks();
    initFlashToast();
    initTopbarAvatar();
    initThemeToggle();
    initIcons();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  window.CadenceUI = { showToast };
})();
