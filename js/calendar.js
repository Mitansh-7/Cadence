/* =========================================================
   CADENCE — DEADLINE CALENDAR (js/calendar.js)
   Renders the month grid in the dashboard's calendar widget,
   marking today and any date with a non-completed task due.
   Depends on js/storage.js. Safe to include on any page —
   it no-ops if #calGrid isn't present.
   ========================================================= */

const CadenceCalendar = (() => {

  const WEEKDAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];

  const today = new Date();
  const state = {
    year: today.getFullYear(),
    month: today.getMonth() // 0-indexed
  };

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function getDeadlineSet() {
    const session = CadenceDB.getSession();
    const set = new Set();
    if (!session) return set;
    CadenceDB.getTasks(session.id).forEach(t => {
      if (t.dueDate && t.status !== "completed") set.add(t.dueDate);
    });
    return set;
  }

  function render() {
    const grid = document.getElementById("calGrid");
    const label = document.getElementById("calMonthLabel");
    if (!grid || !label) return;

    grid.innerHTML = "";
    WEEKDAYS.forEach(day => grid.appendChild(el("span", "cal-weekday", day)));

    label.textContent = new Date(state.year, state.month, 1).toLocaleString("default", {
      month: "long",
      year: "numeric"
    });

    const firstOfMonth = new Date(state.year, state.month, 1);
    const startOffset = (firstOfMonth.getDay() + 6) % 7; // Monday = 0
    const totalDays = new Date(state.year, state.month + 1, 0).getDate();
    const prevMonthTotalDays = new Date(state.year, state.month, 0).getDate();

    const todayStr = CadenceDB.todayKey();
    const deadlineSet = getDeadlineSet();

    const cells = [];

    // leading muted days from the previous month
    for (let i = startOffset - 1; i >= 0; i--) {
      cells.push({ day: prevMonthTotalDays - i, muted: true, dateStr: null });
    }

    // real days of this month
    for (let d = 1; d <= totalDays; d++) {
      const dateStr = `${state.year}-${String(state.month + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
      cells.push({ day: d, muted: false, dateStr });
    }

    // trailing muted days to complete the final week
    let trailing = 1;
    while (cells.length % 7 !== 0) {
      cells.push({ day: trailing++, muted: true, dateStr: null });
    }

    cells.forEach(cell => {
      const cellEl = el("span", "cal-day", String(cell.day));
      if (cell.muted) {
        cellEl.classList.add("is-muted");
      } else {
        if (cell.dateStr === todayStr) cellEl.classList.add("is-today");
        if (deadlineSet.has(cell.dateStr)) cellEl.classList.add("has-deadline");
        cellEl.setAttribute("data-date", cell.dateStr);
        cellEl.style.cursor = "pointer";
        cellEl.addEventListener("click", () => {
          document.dispatchEvent(new CustomEvent("cadence:calendarDayClick", { detail: { date: cell.dateStr } }));
        });
      }
      grid.appendChild(cellEl);
    });
  }

  function goToPrevMonth() {
    state.month--;
    if (state.month < 0) { state.month = 11; state.year--; }
    render();
  }

  function goToNextMonth() {
    state.month++;
    if (state.month > 11) { state.month = 0; state.year++; }
    render();
  }

  function init() {
    const grid = document.getElementById("calGrid");
    if (!grid) return;

    const prevBtn = document.getElementById("calPrevBtn");
    const nextBtn = document.getElementById("calNextBtn");
    if (prevBtn) prevBtn.addEventListener("click", goToPrevMonth);
    if (nextBtn) nextBtn.addEventListener("click", goToNextMonth);

    render();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  return { render, goToPrevMonth, goToNextMonth };
})();

window.CadenceCalendar = CadenceCalendar;
