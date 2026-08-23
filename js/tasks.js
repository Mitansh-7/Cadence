/* =========================================================
   CADENCE — TASK UI LOGIC (js/tasks.js)
   Owns the Add/Edit/Delete modal, the Task Progress list,
   the High Priority Tasks list, search, filter, sort, and
   the complete-toggle. Depends on js/storage.js.

   Fires "cadence:tasksChanged" on document whenever tasks are
   added, edited, deleted, or completed — js/dashboard.js and
   js/calendar.js listen for this to refresh the rest of the
   page without tasks.js needing to know about them.
   ========================================================= */

const CadenceTasks = (() => {

  const PAGE_SIZE = 4;

  const SUBJECT_ICONS = {
    "Mathematics": "📐",
    "English Literature": "📖",
    "Chemistry": "🧪",
    "History": "📜",
    "Computer Science": "💻",
    "Biology": "🧬",
    "Personal": "🗂️",
    "General": "📘"
  };
  const THUMB_TINTS = [
    "rgba(216, 243, 78, 0.18)",
    "rgba(255, 122, 69, 0.18)",
    "rgba(124, 111, 250, 0.18)",
    "rgba(91, 141, 253, 0.18)"
  ];
  const PRIORITY_COLOR = { high: "var(--orange)", medium: "var(--purple)", low: "var(--lime)" };

  const state = {
    search: "",
    status: "all",
    sort: "dueDate",
    dateFilter: null,
    progressPage: 0,
    editingTaskId: null
  };

  function $(id) { return document.getElementById(id); }
  function userId() {
    const session = CadenceDB.getSession();
    return session ? session.id : null;
  }

  function iconFor(subject) { return SUBJECT_ICONS[subject] || "📘"; }

  function formatDue(dateStr, status) {
    if (status === "completed") return "Completed";
    if (!dateStr) return "No due date";
    const today = CadenceDB.todayKey();
    if (dateStr === today) return "Due today";
    if (dateStr < today) return "Overdue";
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    if (dateStr === CadenceDB.todayKey(tomorrow)) return "Due tomorrow";
    return "Due " + new Date(dateStr + "T00:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" });
  }

  /* ---------------- data helpers ---------------- */

  function getFilteredSortedTasks() {
    const uid = userId();
    if (!uid) return [];
    let tasks = CadenceDB.filterTasks(CadenceDB.getTasks(uid), {
      status: state.status,
      search: state.search
    });
    if (state.dateFilter) {
      tasks = tasks.filter(t => t.dueDate === state.dateFilter);
    }
    return CadenceDB.sortTasks(tasks, state.sort);
  }

  function getProgressTasks() {
    const uid = userId();
    if (!uid) return [];
    const tasks = CadenceDB.getTasks(uid).filter(t => t.status !== "completed");
    return CadenceDB.sortTasks(tasks, "dueDate");
  }

  /* ---------------- rendering: Task Progress (sidebar-right widget) ---------------- */

  function renderProgressList() {
    const container = $("progressList");
    if (!container) return;

    const tasks = getProgressTasks();
    const totalPages = Math.max(1, Math.ceil(tasks.length / PAGE_SIZE));
    state.progressPage = Math.min(state.progressPage, totalPages - 1);
    const pageTasks = tasks.slice(state.progressPage * PAGE_SIZE, state.progressPage * PAGE_SIZE + PAGE_SIZE);
    const today = CadenceDB.todayKey();

    container.innerHTML = "";

    if (pageTasks.length === 0) {
      container.appendChild(emptyState("No active tasks — add one below to get started."));
    } else {
      pageTasks.forEach((task, i) => {
        const item = document.createElement("div");
        item.className = "progress-item";
        item.dataset.taskId = task.id;

        const tint = THUMB_TINTS[i % THUMB_TINTS.length];
        const isOverdue = task.dueDate && task.dueDate < today && task.status !== "completed";
        const color = isOverdue ? "var(--orange)" : (task.status === "in-progress" ? "var(--purple)" : "#38bdf8");

        item.innerHTML = `
          <div class="progress-thumb" style="background:${tint};">${iconFor(task.subject)}</div>
          <div class="progress-info">
            <p>${escapeHTML(task.title)}</p>
            <a href="#" data-role="continue">${formatDue(task.dueDate, task.status)}</a>
          </div>
          <div class="ring" data-clickable data-role="ring" style="--val:${task.progress}; --c:${color};">${task.progress}%</div>
          <div class="progress-item-actions">
            <button type="button" data-role="edit" aria-label="Edit task"><i data-lucide="pencil" width="13" height="13"></i></button>
            <button type="button" data-role="delete" class="delete-btn" aria-label="Delete task"><i data-lucide="trash-2" width="13" height="13"></i></button>
          </div>
        `;

        item.querySelector('[data-role="ring"]').addEventListener("click", e => {
          e.stopPropagation();
          toggleComplete(task.id);
        });
        item.querySelector('[data-role="delete"]').addEventListener("click", e => {
          e.stopPropagation();
          confirmDelete(task.id);
        });
        item.querySelector('[data-role="edit"]').addEventListener("click", e => {
          e.stopPropagation();
          openModal("edit", task);
        });
        item.addEventListener("click", () => openModal("edit", task));

        container.appendChild(item);
      });
    }

    const prevBtn = $("progressPrevBtn");
    const nextBtn = $("progressNextBtn");
    if (prevBtn) prevBtn.disabled = state.progressPage === 0;
    if (nextBtn) nextBtn.disabled = state.progressPage >= totalPages - 1;

    if (window.lucide) window.lucide.createIcons();
  }

  /* ---------------- rendering: High Priority Tasks ---------------- */

  function renderPriorityList() {
    const container = $("priorityList");
    if (!container) return;

    const tasks = getFilteredSortedTasks().slice(0, 9);
    const today = CadenceDB.todayKey();
    container.innerHTML = "";

    if (tasks.length === 0) {
      container.appendChild(emptyState("No tasks match your search or filters."));
      return;
    }

    tasks.forEach(task => {
      const isOverdue = task.dueDate && task.dueDate < today && task.status !== "completed";
      const card = document.createElement("article");
      const accentClass = isOverdue ? " is-overdue-card" : (task.priority === "high" ? " is-accent" : "");
      card.className = "priority-card" + accentClass;
      card.dataset.taskId = task.id;
      card.innerHTML = `
        <div class="priority-card-icon">${iconFor(task.subject)}</div>
        <h4>${escapeHTML(task.title)}</h4>
        <p class="priority-card-meta">${escapeHTML(task.subject)}</p>
        <div class="priority-card-stats">
          <div><span>Due</span><strong>${formatDue(task.dueDate, task.status)}</strong></div>
          <div><span>Priority</span><strong>${capitalize(task.priority)}</strong></div>
          <div><span>Progress</span><strong>${task.progress}%</strong></div>
        </div>
      `;
      card.addEventListener("click", () => openModal("edit", task));
      container.appendChild(card);
    });
  }

  function emptyState(message) {
    const el = document.createElement("p");
    el.className = "empty-state";
    el.style.gridColumn = "1 / -1";
    el.textContent = message;
    return el;
  }

  function escapeHTML(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }
  function capitalize(str) { return str.charAt(0).toUpperCase() + str.slice(1); }

  /* ---------------- actions ---------------- */

  function toggleComplete(taskId) {
    const uid = userId();
    if (!uid) return;
    const updated = CadenceDB.toggleComplete(uid, taskId);
    if (updated) {
      if (window.CadenceUI) {
        window.CadenceUI.showToast(updated.status === "completed" ? "Task marked complete." : "Task reopened.");
      }
      renderAll();
    }
  }

  function confirmDelete(taskId) {
    const uid = userId();
    if (!uid) return;
    const ok = window.confirm("Delete this task? This can't be undone.");
    if (!ok) return;
    CadenceDB.deleteTask(uid, taskId);
    if (window.CadenceUI) window.CadenceUI.showToast("Task deleted.");
    renderAll();
  }

  /* ---------------- modal ---------------- */

  function openModal(mode, task) {
    const backdrop = $("taskModalBackdrop");
    if (!backdrop) return;

    state.editingTaskId = mode === "edit" && task ? task.id : null;
    $("taskModalTitle").textContent = mode === "edit" ? "Edit Task" : "Add Task";
    $("taskDeleteBtn").hidden = mode !== "edit";
    $("taskSaveBtn").textContent = mode === "edit" ? "Save changes" : "Add task";

    const today = CadenceDB.todayKey();
    let currentStatus = task ? task.status : "pending";
    if (task && task.dueDate && task.dueDate < today && task.status !== "completed") {
      currentStatus = "overdue";
    }

    $("taskId").value = task ? task.id : "";
    $("taskTitle").value = task ? task.title : "";
    $("taskSubject").value = task ? task.subject : "";
    $("taskDueDate").value = task ? task.dueDate || "" : "";
    $("taskPriority").value = task ? task.priority : "medium";
    $("taskStatus").value = currentStatus;
    $("taskDescription").value = task ? task.description || "" : "";
    $("taskTitleError").textContent = "";

    backdrop.hidden = false;
    setTimeout(() => $("taskTitle").focus(), 50);
  }

  function closeModal() {
    const backdrop = $("taskModalBackdrop");
    if (!backdrop) return;
    backdrop.hidden = true;
    state.editingTaskId = null;
    $("taskForm").reset();
  }

  function handleFormSubmit(e) {
    e.preventDefault();
    const uid = userId();
    if (!uid) return;

    const title = $("taskTitle").value.trim();
    if (!title) {
      $("taskTitleError").textContent = "Give this task a title.";
      return;
    }

    let statusVal = $("taskStatus").value;
    if (statusVal === "overdue") statusVal = "in-progress";

    const payload = {
      title,
      subject: $("taskSubject").value.trim() || "General",
      dueDate: $("taskDueDate").value || null,
      priority: $("taskPriority").value,
      status: statusVal,
      description: $("taskDescription").value.trim(),
      progress: statusVal === "completed" ? 100
        : statusVal === "pending" ? 0
        : undefined
    };
    if (payload.progress === undefined) delete payload.progress;

    if (state.editingTaskId) {
      CadenceDB.updateTask(uid, state.editingTaskId, payload);
      if (window.CadenceUI) window.CadenceUI.showToast("Task updated.");
    } else {
      CadenceDB.addTask(uid, payload);
      if (window.CadenceUI) window.CadenceUI.showToast("Task added.");
    }

    closeModal();
    renderAll();
  }

  /* ---------------- wiring ---------------- */

  function wireControls() {
    const searchInput = $("globalSearchInput");
    if (searchInput) {
      searchInput.addEventListener("input", () => {
        state.search = searchInput.value;
        renderPriorityList();
      });
    }

    const filterSelect = $("taskFilterSelect");
    if (filterSelect) {
      filterSelect.addEventListener("change", () => {
        state.status = filterSelect.value;
        renderPriorityList();
      });
    }

    const sortSelect = $("taskSortSelect");
    if (sortSelect) {
      sortSelect.addEventListener("change", () => {
        state.sort = sortSelect.value;
        renderPriorityList();
      });
    }

    const prevBtn = $("progressPrevBtn");
    const nextBtn = $("progressNextBtn");
    if (prevBtn) prevBtn.addEventListener("click", () => { state.progressPage--; renderProgressList(); });
    if (nextBtn) nextBtn.addEventListener("click", () => { state.progressPage++; renderProgressList(); });

    const addBtn = $("addTaskBtn");
    if (addBtn) addBtn.addEventListener("click", () => openModal("add"));

    const closeBtn = $("taskModalClose");
    if (closeBtn) closeBtn.addEventListener("click", closeModal);

    const backdrop = $("taskModalBackdrop");
    if (backdrop) {
      backdrop.addEventListener("click", e => { if (e.target === backdrop) closeModal(); });
    }
    document.addEventListener("keydown", e => {
      if (e.key === "Escape" && backdrop && !backdrop.hidden) closeModal();
    });

    const form = $("taskForm");
    if (form) form.addEventListener("submit", handleFormSubmit);

    const deleteBtn = $("taskDeleteBtn");
    if (deleteBtn) {
      deleteBtn.addEventListener("click", () => {
        if (state.editingTaskId) confirmDelete(state.editingTaskId);
        closeModal();
      });
    }

    document.addEventListener("cadence:calendarDayClick", e => {
      const date = e.detail.date;
      state.dateFilter = state.dateFilter === date ? null : date;
      renderPriorityList();
      const section = $("tasks");
      if (section) section.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  /* ---------------- public: render + init ---------------- */

  function renderAll() {
    renderProgressList();
    renderPriorityList();
    if (window.CadenceCalendar) window.CadenceCalendar.render();
    document.dispatchEvent(new CustomEvent("cadence:tasksChanged"));
  }

  function init() {
    if (!$("progressList") && !$("priorityList")) return; // not a dashboard-shaped page
    wireControls();
    renderAll();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  return { renderAll, openModal };
})();

window.CadenceTasks = CadenceTasks;
