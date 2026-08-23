/* =========================================================
   CADENCE — SCHEDULE PAGE (js/schedule.js)
   Renders the Upcoming Deadlines list beside the deadline
   calendar (js/calendar.js handles the calendar itself).
   Listens for "cadence:calendarDayClick" to filter the list
   down to a single date. Depends on js/storage.js.
   ========================================================= */

(() => {

  let dateFilter = null;

  function $(id) { return document.getElementById(id); }
  function userId() {
    const session = CadenceDB.getSession();
    return session ? session.id : null;
  }

  function escapeHTML(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }

  function dayOfWeek(dateStr) {
    return new Date(dateStr + "T00:00:00").toLocaleDateString("en-US", { weekday: "short" });
  }
  function dayOfMonth(dateStr) {
    return new Date(dateStr + "T00:00:00").getDate();
  }

  function dueLabel(dateStr) {
    const today = CadenceDB.todayKey();
    if (dateStr < today) return "Overdue";
    if (dateStr === today) return "Due today";
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    if (dateStr === CadenceDB.todayKey(tomorrow)) return "Due tomorrow";
    return "Due " + new Date(dateStr + "T00:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" });
  }

  function renderList() {
    const container = $("deadlineList");
    if (!container) return;

    const uid = userId();
    const today = CadenceDB.todayKey();
    let tasks = uid
      ? CadenceDB.getTasks(uid).filter(t => t.dueDate && t.status !== "completed")
      : [];

    if (dateFilter) tasks = tasks.filter(t => t.dueDate === dateFilter);
    tasks = CadenceDB.sortTasks(tasks, "dueDate").slice(0, 20);

    container.innerHTML = "";

    if (tasks.length === 0) {
      const empty = document.createElement("p");
      empty.className = "empty-state";
      empty.textContent = dateFilter ? "Nothing due on that date." : "No upcoming deadlines — you're all caught up.";
      container.appendChild(empty);
      return;
    }

    tasks.forEach(task => {
      const urgent = task.dueDate <= today;
      const item = document.createElement("div");
      item.className = "deadline-item";
      item.innerHTML = `
        <div class="deadline-date-badge ${urgent ? "is-urgent" : ""}">
          <span class="dow">${dayOfWeek(task.dueDate)}</span>
          <span class="dom">${dayOfMonth(task.dueDate)}</span>
        </div>
        <div class="deadline-info">
          <p>${escapeHTML(task.title)}</p>
          <span>${escapeHTML(task.subject)} · ${dueLabel(task.dueDate)}</span>
        </div>
      `;
      item.addEventListener("click", () => { window.location.href = "my-tasks.html"; });
      container.appendChild(item);
    });
  }

  function wireCalendarFilter() {
    document.addEventListener("cadence:calendarDayClick", e => {
      const date = e.detail.date;
      dateFilter = dateFilter === date ? null : date;
      renderList();
    });
  }

  function init() {
    const session = CadenceDB.requireAuth("login.html");
    if (!session) return;
    CadenceDB.seedDemoTasksIfNeeded(session.id);

    const avatarFallback = $("topbarAvatarFallback");
    if (avatarFallback) avatarFallback.textContent = session.avatarInitials || "U";

    wireCalendarFilter();
    renderList();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
