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

  /* ---------------- global task search & quick-edit modal ---------------- */

  const SUBJECT_ICONS = {
    "Mathematics": "📐", "English Literature": "📖", "Chemistry": "🧪", "History": "📜",
    "Computer Science": "💻", "Biology": "🧬", "Personal": "🗂️", "General": "📘"
  };

  function escapeHTML(str) {
    const div = document.createElement("div");
    div.textContent = str || "";
    return div.innerHTML;
  }

  function getStatusBadge(task) {
    if (!window.CadenceDB) return { text: task.status, cls: "" };
    const today = CadenceDB.todayKey();
    if (task.status === "completed") return { text: "Completed", cls: "s-completed" };
    if (task.dueDate && task.dueDate < today) return { text: "Overdue", cls: "s-overdue" };
    if (task.status === "in-progress") return { text: "In progress", cls: "s-in-progress" };
    return { text: "Pending", cls: "s-pending" };
  }

  function ensureTaskModal() {
    if (document.getElementById("taskModalBackdrop")) return;
    const modalHTML = `
    <div class="modal-backdrop" id="taskModalBackdrop" hidden>
      <div class="modal" role="dialog" aria-modal="true" aria-labelledby="taskModalTitle">
        <div class="modal-head">
          <h3 id="taskModalTitle">Task Details</h3>
          <button class="icon-btn-ghost" style="background:var(--surface-alt);color:var(--text-secondary);" id="taskModalClose" aria-label="Close">
            <i data-lucide="x"></i>
          </button>
        </div>
        <form id="taskForm" novalidate>
          <input type="hidden" id="taskId" />

          <div class="modal-field">
            <label for="taskTitle">Title</label>
            <input type="text" id="taskTitle" class="auth-input" required />
            <span id="taskTitleError" class="auth-field-error"></span>
          </div>

          <div class="modal-row">
            <div class="modal-field">
              <label for="taskSubject">Subject</label>
              <input type="text" id="taskSubject" class="auth-input" />
            </div>
            <div class="modal-field">
              <label for="taskDueDate">Due date</label>
              <input type="date" id="taskDueDate" class="auth-input" />
            </div>
          </div>

          <div class="modal-row">
            <div class="modal-field">
              <label for="taskPriority">Priority</label>
              <select id="taskPriority" class="auth-input">
                <option value="low">Low</option>
                <option value="medium" selected>Medium</option>
                <option value="high">High</option>
              </select>
            </div>
            <div class="modal-field">
              <label for="taskStatus">Status</label>
              <select id="taskStatus" class="auth-input">
                <option value="pending">Pending</option>
                <option value="in-progress" selected>In progress</option>
                <option value="overdue">Overdue</option>
                <option value="completed">Completed</option>
              </select>
            </div>
          </div>

          <div class="modal-field">
            <label for="taskDescription">Notes (optional)</label>
            <textarea id="taskDescription" class="auth-input" rows="3"></textarea>
          </div>

          <div class="modal-actions">
            <button type="button" class="btn btn-outline" id="taskDeleteBtn">Delete task</button>
            <button type="submit" class="btn btn-primary" id="taskSaveBtn">Save task</button>
          </div>
        </form>
      </div>
    </div>`;
    document.body.insertAdjacentHTML("beforeend", modalHTML);
    if (window.lucide && typeof window.lucide.createIcons === "function") {
      window.lucide.createIcons();
    }
  }

  function openGlobalTaskModal(task) {
    ensureTaskModal();
    const backdrop = document.getElementById("taskModalBackdrop");
    if (!backdrop) return;

    const today = window.CadenceDB ? CadenceDB.todayKey() : "";
    let currentStatus = task.status;
    if (task.dueDate && today && task.dueDate < today && task.status !== "completed") {
      currentStatus = "overdue";
    }

    document.getElementById("taskModalTitle").textContent = "Edit Task";
    document.getElementById("taskId").value = task.id;
    document.getElementById("taskTitle").value = task.title;
    document.getElementById("taskSubject").value = task.subject || "";
    document.getElementById("taskDueDate").value = task.dueDate || "";
    document.getElementById("taskPriority").value = task.priority || "medium";
    document.getElementById("taskStatus").value = currentStatus;
    document.getElementById("taskDescription").value = task.description || "";
    document.getElementById("taskTitleError").textContent = "";

    const delBtn = document.getElementById("taskDeleteBtn");
    if (delBtn) delBtn.hidden = false;

    backdrop.hidden = false;

    if (!backdrop.dataset.globalBound) {
      backdrop.dataset.globalBound = "true";

      const closeBtn = document.getElementById("taskModalClose");
      if (closeBtn) closeBtn.addEventListener("click", () => backdrop.hidden = true);
      backdrop.addEventListener("click", e => { if (e.target === backdrop) backdrop.hidden = true; });

      const form = document.getElementById("taskForm");
      if (form) {
        form.addEventListener("submit", e => {
          e.preventDefault();
          const session = window.CadenceDB ? CadenceDB.getSession() : null;
          if (!session) return;
          const title = document.getElementById("taskTitle").value.trim();
          if (!title) return;

          let statusVal = document.getElementById("taskStatus").value;
          if (statusVal === "overdue") statusVal = "in-progress";

          const payload = {
            title,
            subject: document.getElementById("taskSubject").value.trim() || "General",
            dueDate: document.getElementById("taskDueDate").value || null,
            priority: document.getElementById("taskPriority").value,
            status: statusVal,
            description: document.getElementById("taskDescription").value.trim(),
            progress: statusVal === "completed" ? 100 : statusVal === "pending" ? 0 : undefined
          };
          if (payload.progress === undefined) delete payload.progress;

          const taskId = document.getElementById("taskId").value;
          if (taskId) {
            CadenceDB.updateTask(session.id, taskId, payload);
          } else {
            CadenceDB.addTask(session.id, payload);
          }

          backdrop.hidden = true;
          showToast("Task saved successfully!");
          document.dispatchEvent(new CustomEvent("cadence:tasksChanged"));
        });
      }

      if (delBtn) {
        delBtn.addEventListener("click", () => {
          const taskId = document.getElementById("taskId").value;
          const session = window.CadenceDB ? CadenceDB.getSession() : null;
          if (taskId && session && window.confirm("Delete this task?")) {
            CadenceDB.deleteTask(session.id, taskId);
            backdrop.hidden = true;
            showToast("Task deleted.");
            document.dispatchEvent(new CustomEvent("cadence:tasksChanged"));
          }
        });
      }
    }
  }

  function initGlobalSearch() {
    const searchWrap = document.querySelector(".topbar-search");
    const input = document.getElementById("globalSearchInput") || (searchWrap ? searchWrap.querySelector("input") : null);
    if (!searchWrap || !input) return;

    input.removeAttribute("disabled");
    input.placeholder = "Search tasks, subjects...";

    let popover = searchWrap.querySelector(".global-search-results");
    if (!popover) {
      popover = document.createElement("div");
      popover.className = "global-search-results is-hidden";
      popover.hidden = true;
      searchWrap.appendChild(popover);
    }

    function hidePopover() {
      popover.hidden = true;
      popover.classList.add("is-hidden");
    }

    function showPopover() {
      popover.hidden = false;
      popover.classList.remove("is-hidden");
    }

    function renderSearch(query) {
      if (!window.CadenceDB) return;
      const session = CadenceDB.getSession();
      if (!session) return;
      const q = query.trim().toLowerCase();
      if (!q) {
        hidePopover();
        return;
      }

      const tasks = CadenceDB.getTasks(session.id).filter(t => 
        t.title.toLowerCase().includes(q) ||
        (t.subject && t.subject.toLowerCase().includes(q)) ||
        (t.description && t.description.toLowerCase().includes(q))
      );

      popover.innerHTML = "";
      if (tasks.length === 0) {
        popover.innerHTML = `<div class="global-search-empty">No tasks found matching "${escapeHTML(query)}"</div>`;
      } else {
        const header = document.createElement("div");
        header.className = "global-search-header";
        header.textContent = `Matching Tasks (${tasks.length})`;
        popover.appendChild(header);

        tasks.forEach(task => {
          const icon = SUBJECT_ICONS[task.subject] || "📘";
          const st = getStatusBadge(task);
          const item = document.createElement("div");
          item.className = "search-result-item";
          item.innerHTML = `
            <div class="search-result-left">
              <div class="search-result-icon">${icon}</div>
              <div class="search-result-info">
                <div class="search-result-title">${escapeHTML(task.title)}</div>
                <div class="search-result-sub">${escapeHTML(task.subject)} · Due ${task.dueDate || "No date"}</div>
              </div>
            </div>
            <div class="search-result-right">
              <span class="status-badge ${st.cls}">${st.text}</span>
            </div>
          `;
          item.addEventListener("click", e => {
            e.stopPropagation();
            hidePopover();
            input.value = "";
            input.blur();
            openGlobalTaskModal(task);
          });
          popover.appendChild(item);
        });
      }
      showPopover();
    }

    input.addEventListener("input", e => renderSearch(e.target.value));
    input.addEventListener("focus", e => { if (e.target.value.trim()) renderSearch(e.target.value); });
    input.addEventListener("keydown", e => {
      if (e.key === "Escape") {
        hidePopover();
        input.blur();
      }
    });

    document.addEventListener("click", e => {
      if (!searchWrap.contains(e.target)) {
        hidePopover();
      }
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
    initGlobalSearch();
    initIcons();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  window.CadenceUI = { showToast, openGlobalTaskModal };
})();
