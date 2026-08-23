/* =========================================================
   CADENCE — DASHBOARD PAGE LOGIC (js/dashboard.js)
   Ties everything together: auth guard, greeting/avatar, the
   hero task card, Due Today, the stat chip, Recent Activity
   bars, and the Chart.js productivity chart. Re-renders on
   "cadence:tasksChanged", dispatched by js/tasks.js.
   Depends on js/storage.js (and Chart.js, loaded via CDN).
   ========================================================= */

const CadenceDashboardPage = (() => {

  const SUBJECT_ICONS = {
    "Mathematics": "📐", "English Literature": "📖", "Chemistry": "🧪", "History": "📜",
    "Computer Science": "💻", "Biology": "🧬", "Personal": "🗂️", "General": "📘"
  };

  let chartInstance = null;
  let chartRange = "daily";

  function $(id) { return document.getElementById(id); }
  function iconFor(subject) { return SUBJECT_ICONS[subject] || "📘"; }
  function capitalize(str) { return str.charAt(0).toUpperCase() + str.slice(1); }

  function formatDueLabel(dateStr) {
    if (!dateStr) return "No due date";
    const today = CadenceDB.todayKey();
    if (dateStr === today) return "Due today";
    if (dateStr < today) return "Overdue";
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    if (dateStr === CadenceDB.todayKey(tomorrow)) return "Due tomorrow";
    return "Due " + new Date(dateStr + "T00:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" });
  }

  /* ---------------- greeting / avatar ---------------- */

  function renderGreeting(session) {
    const nameEl = $("greetingName");
    if (nameEl) nameEl.textContent = session.name.split(" ")[0] || "Student";
    const avatarEl = $("topbarAvatarFallback");
    if (avatarEl) avatarEl.textContent = session.avatarInitials || "U";
  }

  /* ---------------- hero task card ---------------- */

  function pickHeroTask(tasks) {
    const withDue = tasks
      .filter(t => t.status !== "completed" && t.dueDate)
      .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));
    return withDue[0] || tasks.find(t => t.status !== "completed") || null;
  }

  function renderHero(tasks) {
    const iconEl = $("heroTaskIcon"), titleEl = $("heroTaskTitle"), metaEl = $("heroTaskMeta"), statsEl = $("heroTaskStats");
    if (!titleEl) return;

    const task = pickHeroTask(tasks);
    if (!task) {
      iconEl.textContent = "🎉";
      titleEl.textContent = "All caught up!";
      metaEl.textContent = "No active tasks right now.";
      statsEl.innerHTML = "";
      return;
    }

    iconEl.textContent = iconFor(task.subject);
    titleEl.textContent = task.title;
    metaEl.textContent = `${formatDueLabel(task.dueDate)} · ${task.subject}`;
    statsEl.innerHTML = `
      <span><i data-lucide="list-checks" width="14" height="14"></i> ${task.progress}% done</span>
      <span><i data-lucide="flag" width="14" height="14"></i> ${capitalize(task.priority)} priority</span>
    `;
    if (window.lucide) window.lucide.createIcons();
  }

  /* ---------------- Due Today ---------------- */

  function renderDueToday(stats) {
    const headline = $("dueTodayHeadline");
    const count = $("dueTodayCount");
    const label = `${stats.dueToday} task${stats.dueToday === 1 ? "" : "s"}`;
    if (headline) headline.textContent = `You have ${stats.dueToday === 0 ? "no" : stats.dueToday} task${stats.dueToday === 1 ? "" : "s"} due today`;
    if (count) count.textContent = label;
  }

  /* ---------------- stat chip ---------------- */

  function renderChip(stats) {
    const chip = $("statChipValue");
    if (chip) chip.textContent = `${stats.completed}/${stats.total}`;
  }

  /* ---------------- Recent Activity bars ---------------- */

  function renderActivity(tasks, stats) {
    const total = stats.total || 1;
    const today = CadenceDB.todayKey();
    const overdueCount = tasks.filter(t => t.dueDate && t.dueDate < today && t.status !== "completed").length;
    const inProgressCount = tasks.filter(t => t.status === "in-progress").length;

    setBar("activityCompletedPct", "activityCompletedBar", Math.round((stats.completed / total) * 100));
    setBar("activityProgressPct", "activityProgressBar", Math.round((inProgressCount / total) * 100));
    setBar("activityOverduePct", "activityOverdueBar", Math.round((overdueCount / total) * 100));
  }

  function setBar(labelId, barId, pct) {
    const label = $(labelId), bar = $(barId);
    if (label) label.textContent = `${pct}%`;
    if (bar) bar.style.width = `${pct}%`;
  }

  /* ---------------- productivity chart ---------------- */

  function buildDailySeries(tasks) {
    const labels = [], data = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = CadenceDB.todayKey(d);
      labels.push(d.toLocaleDateString("en-US", { weekday: "short" }));
      data.push(tasks.filter(t => t.completedAt && t.completedAt.slice(0, 10) === key).length);
    }
    return { labels, data };
  }

  function buildWeeklySeries(tasks) {
    const labels = [], data = [];
    for (let w = 7; w >= 0; w--) {
      const end = new Date();
      end.setDate(end.getDate() - w * 7);
      const start = new Date(end);
      start.setDate(start.getDate() - 6);
      labels.push(`Wk ${8 - w}`);
      data.push(tasks.filter(t => {
        if (!t.completedAt) return false;
        const d = new Date(t.completedAt);
        return d >= start && d <= end;
      }).length);
    }
    return { labels, data };
  }

  function renderChart(tasks) {
    const canvas = $("productivityChart");
    if (!canvas || typeof Chart === "undefined") return;

    const { labels, data } = chartRange === "daily" ? buildDailySeries(tasks) : buildWeeklySeries(tasks);
    const styles = getComputedStyle(document.documentElement);
    const lime = styles.getPropertyValue("--lime").trim() || "#d8f34e";
    const textMuted = styles.getPropertyValue("--text-muted").trim() || "#6f6f78";

    if (chartInstance) {
      chartInstance.data.labels = labels;
      chartInstance.data.datasets[0].data = data;
      chartInstance.update();
      return;
    }

    chartInstance = new Chart(canvas.getContext("2d"), {
      type: "line",
      data: {
        labels,
        datasets: [{
          label: "Tasks completed",
          data,
          borderColor: lime,
          backgroundColor: "rgba(216, 243, 78, 0.15)",
          fill: true,
          tension: 0.4,
          pointRadius: 3,
          pointBackgroundColor: lime,
          borderWidth: 2
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: { mode: "index", intersect: false }
        },
        scales: {
          x: { grid: { display: false }, ticks: { color: textMuted, font: { size: 11 } } },
          y: {
            beginAtZero: true,
            ticks: { color: textMuted, stepSize: 1, font: { size: 11 } },
            grid: { color: "rgba(255, 255, 255, 0.08)" }
          }
        }
      }
    });
  }

  function wireChartToggle() {
    const toggle = $("chartRangeToggle");
    if (!toggle) return;
    toggle.querySelectorAll("button").forEach(btn => {
      btn.addEventListener("click", () => {
        toggle.querySelectorAll("button").forEach(b => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        chartRange = btn.dataset.range;
        const session = CadenceDB.getSession();
        if (session) renderChart(CadenceDB.getTasks(session.id));
      });
    });
  }

  /* ---------------- orchestration ---------------- */

  function renderAll() {
    const session = CadenceDB.getSession();
    if (!session) return;
    const tasks = CadenceDB.getTasks(session.id);
    const stats = CadenceDB.getStats(session.id);

    renderGreeting(session);
    renderHero(tasks);
    renderDueToday(stats);
    renderChip(stats);
    renderActivity(tasks, stats);
    renderChart(tasks);
  }

  function init() {
    const session = CadenceDB.requireAuth("login.html");
    if (!session) return;
    CadenceDB.seedDemoTasksIfNeeded(session.id);

    renderAll();
    wireChartToggle();

    document.addEventListener("cadence:tasksChanged", renderAll);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  return { renderAll };
})();

window.CadenceDashboardPage = CadenceDashboardPage;
