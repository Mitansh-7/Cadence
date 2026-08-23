/* =========================================================
   CADENCE — MY TASKS PAGE (js/my-tasks.js)
   Full task table: every task, live search/filter/sort, and
   the Add/Edit/Delete/Complete modal. Depends on js/storage.js.
   ========================================================= */

(() => {

  const SUBJECT_ICONS = {
    "Mathematics": "📐", "English Literature": "📖", "Chemistry": "🧪", "History": "📜",
    "Computer Science": "💻", "Biology": "🧬", "Personal": "🗂️", "General": "📘"
  };

  const state = { search: "", status: "all", priority: "all", sort: "dueDate", editingTaskId: null };

  function $(id) { return document.getElementById(id); }
  function iconFor(subject) { return SUBJECT_ICONS[subject] || "📘"; }
  function capitalize(str) { return str.charAt(0).toUpperCase() + str.slice(1); }

  function escapeHTML(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }

  function formatDue(dateStr, status) {
    if (!dateStr) return "No due date";
    const today = CadenceDB.todayKey();
    if (status !== "completed" && dateStr < today) return "Overdue";
    if (dateStr === today) return "Today";
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    if (dateStr === CadenceDB.todayKey(tomorrow)) return "Tomorrow";
    return new Date(dateStr + "T00:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" });
  }

  function statusLabel(task) {
    const today = CadenceDB.todayKey();
    if (task.status === "completed") return { text: "Completed", cls: "s-completed" };
    if (task.dueDate && task.dueDate < today) return { text: "Overdue", cls: "s-overdue" };
    if (task.status === "in-progress") return { text: "In progress", cls: "s-in-progress" };
    return { text: "Pending", cls: "s-pending" };
  }

  function getProgressFillColor(task, today) {
    if (task.status === "completed") return "var(--lime)";
    if (task.dueDate && task.dueDate < today && task.status !== "completed") return "var(--orange)";
    if (task.status === "in-progress") return "var(--purple)";
    return "#38bdf8"; // cyan for pending
  }

  /* ---------------- data + render ---------------- */

  function userId() {
    const session = CadenceDB.getSession();
    return session ? session.id : null;
  }

  function getFilteredSortedTasks() {
    const uid = userId();
    if (!uid) return [];
    let tasks = CadenceDB.filterTasks(CadenceDB.getTasks(uid), { status: state.status, search: state.search });
    if (state.priority !== "all") tasks = tasks.filter(t => t.priority === state.priority);
    return CadenceDB.sortTasks(tasks, state.sort);
  }

  function renderTable() {
    const body = $("taskTableBody");
    const countEl = $("taskCount");
    if (!body) return;

    const uid = userId();
    const total = uid ? CadenceDB.getTasks(uid).length : 0;
    const tasks = getFilteredSortedTasks();
    const today = CadenceDB.todayKey();

    countEl.textContent = tasks.length === total
      ? `${total} task${total === 1 ? "" : "s"}`
      : `Showing ${tasks.length} of ${total} tasks`;

    body.innerHTML = "";

    if (tasks.length === 0) {
      const row = document.createElement("tr");
      row.innerHTML = `<td colspan="7" class="empty-state">No tasks match your search or filters.</td>`;
      body.appendChild(row);
      return;
    }

    tasks.forEach(task => {
      const status = statusLabel(task);
      const fillColor = getProgressFillColor(task, today);
      const row = document.createElement("tr");
      row.dataset.taskId = task.id;
      row.innerHTML = `
        <td><button class="table-check ${task.status === "completed" ? "is-done" : ""}" data-role="toggle" aria-label="Mark complete"><i data-lucide="check" width="13" height="13"></i></button></td>
        <td>
          <div class="table-task-title">${iconFor(task.subject)} ${escapeHTML(task.title)}</div>
          <div class="table-task-subject">${escapeHTML(task.subject)}</div>
        </td>
        <td><span class="priority-badge p-${task.priority}">${capitalize(task.priority)}</span></td>
        <td>${formatDue(task.dueDate, task.status)}</td>
        <td>
          <span class="table-progress-track"><span class="table-progress-fill" style="width:${task.progress}%; background:${fillColor};"></span></span>
          <span class="table-progress-label">${task.progress}%</span>
        </td>
        <td><span class="status-badge ${status.cls}">${status.text}</span></td>
        <td>
          <div class="table-actions">
            <button data-role="edit" aria-label="Edit task"><i data-lucide="pencil" width="13" height="13"></i></button>
            <button data-role="delete" class="delete-btn" aria-label="Delete task"><i data-lucide="trash-2" width="13" height="13"></i></button>
          </div>
        </td>
      `;
      row.querySelector('[data-role="toggle"]').addEventListener("click", e => { e.stopPropagation(); toggleComplete(task.id); });
      row.querySelector('[data-role="edit"]').addEventListener("click", e => { e.stopPropagation(); openModal("edit", task); });
      row.querySelector('[data-role="delete"]').addEventListener("click", e => { e.stopPropagation(); confirmDelete(task.id); });
      row.addEventListener("click", () => openModal("edit", task));
      body.appendChild(row);
    });

    if (window.lucide) window.lucide.createIcons();
  }

  /* ---------------- actions ---------------- */

  function toggleComplete(taskId) {
    const uid = userId();
    if (!uid) return;
    const updated = CadenceDB.toggleComplete(uid, taskId);
    if (updated) {
      if (window.CadenceUI) window.CadenceUI.showToast(updated.status === "completed" ? "Task marked complete." : "Task reopened.");
      renderTable();
      document.dispatchEvent(new CustomEvent("cadence:tasksChanged"));
    }
  }

  function confirmDelete(taskId) {
    const uid = userId();
    if (!uid) return;
    if (!window.confirm("Delete this task? This can't be undone.")) return;
    CadenceDB.deleteTask(uid, taskId);
    if (window.CadenceUI) window.CadenceUI.showToast("Task deleted.");
    renderTable();
    document.dispatchEvent(new CustomEvent("cadence:tasksChanged"));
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

    let status = $("taskStatus").value;
    if (status === "overdue") status = "in-progress";

    const payload = {
      title,
      subject: $("taskSubject").value.trim() || "General",
      dueDate: $("taskDueDate").value || null,
      priority: $("taskPriority").value,
      status,
      description: $("taskDescription").value.trim(),
      progress: status === "completed" ? 100 : status === "pending" ? 0 : undefined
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
    renderTable();
    document.dispatchEvent(new CustomEvent("cadence:tasksChanged"));
  }

  /* ---------------- wiring ---------------- */

  function wireControls() {
    const searchInput = $("globalSearchInput") || $("taskSearchInput");
    if (searchInput) searchInput.addEventListener("input", () => { state.search = searchInput.value; renderTable(); });

    const statusSelect = $("statusFilterSelect");
    if (statusSelect) statusSelect.addEventListener("change", () => { state.status = statusSelect.value; renderTable(); });

    const prioritySelect = $("priorityFilterSelect");
    if (prioritySelect) prioritySelect.addEventListener("change", () => { state.priority = prioritySelect.value; renderTable(); });

    const sortSelect = $("sortSelect");
    if (sortSelect) sortSelect.addEventListener("change", () => { state.sort = sortSelect.value; renderTable(); });

    const addBtn = $("addTaskBtn");
    if (addBtn) addBtn.addEventListener("click", () => openModal("add"));

    const closeBtn = $("taskModalClose");
    if (closeBtn) closeBtn.addEventListener("click", closeModal);

    const backdrop = $("taskModalBackdrop");
    if (backdrop) backdrop.addEventListener("click", e => { if (e.target === backdrop) closeModal(); });

    document.addEventListener("keydown", e => {
      if (e.key === "Escape" && backdrop && !backdrop.hidden) closeModal();
    });

    const form = $("taskForm");
    if (form) form.addEventListener("submit", handleFormSubmit);

    const deleteBtn = $("taskDeleteBtn");
    if (deleteBtn) deleteBtn.addEventListener("click", () => {
      if (state.editingTaskId) confirmDelete(state.editingTaskId);
      closeModal();
    });
  }

  function init() {
    const session = CadenceDB.requireAuth("login.html");
    if (!session) return;
    CadenceDB.seedDemoTasksIfNeeded(session.id);

    const avatarFallback = $("topbarAvatarFallback");
    if (avatarFallback) avatarFallback.textContent = session.avatarInitials || "U";

    wireControls();
    renderTable();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
