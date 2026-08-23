/* =========================================================
   CADENCE — ANALYTICS PAGE (js/analytics.js)
   Stat row + three Chart.js charts: productivity over time,
   tasks by subject, tasks by status. Depends on js/storage.js
   and Chart.js (loaded via CDN in analytics.html).
   ========================================================= */

(() => {

  let productivityChart = null;
  let subjectChart = null;
  let statusChart = null;
  let chartRange = "daily";

  function $(id) { return document.getElementById(id); }
  function cssVar(name, fallback) {
    const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    return v || fallback;
  }

  /* ---------------- stats row ---------------- */

  function renderStats(userId) {
    const stats = CadenceDB.getStats(userId);
    const today = CadenceDB.todayKey();
    const overdue = CadenceDB.getTasks(userId).filter(t => t.dueDate && t.dueDate < today && t.status !== "completed").length;

    $("statTotal").textContent = stats.total;
    $("statCompleted").textContent = stats.completed;
    $("statPending").textContent = stats.pending;
    $("statOverdue").textContent = overdue;
    $("statCompletion").textContent = `${stats.completionPercentage}%`;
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

  function renderProductivityChart(tasks) {
    const canvas = $("productivityChart");
    if (!canvas || typeof Chart === "undefined") return;

    const { labels, data } = chartRange === "daily" ? buildDailySeries(tasks) : buildWeeklySeries(tasks);
    const lime = cssVar("--lime", "#d8f34e");
    const textMuted = cssVar("--text-muted", "#6f6f78");

    if (productivityChart) {
      productivityChart.data.labels = labels;
      productivityChart.data.datasets[0].data = data;
      productivityChart.update();
      return;
    }

    productivityChart = new Chart(canvas.getContext("2d"), {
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
        plugins: { legend: { display: false }, tooltip: { mode: "index", intersect: false } },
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

  function wireChartToggle(tasks) {
    const toggle = $("chartRangeToggle");
    if (!toggle) return;
    toggle.querySelectorAll("button").forEach(btn => {
      btn.addEventListener("click", () => {
        toggle.querySelectorAll("button").forEach(b => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        chartRange = btn.dataset.range;
        renderProductivityChart(tasks);
      });
    });
  }

  /* ---------------- subject bar chart ---------------- */

  function renderSubjectChart(tasks) {
    const canvas = $("subjectChart");
    if (!canvas || typeof Chart === "undefined") return;

    const counts = {};
    tasks.forEach(t => { counts[t.subject] = (counts[t.subject] || 0) + 1; });
    const labels = Object.keys(counts);
    const data = Object.values(counts);

    const purple = cssVar("--purple", "#7c6ffa");
    const textMuted = cssVar("--text-muted", "#6f6f78");

    if (subjectChart) subjectChart.destroy();
    if (labels.length === 0) return;

    subjectChart = new Chart(canvas.getContext("2d"), {
      type: "bar",
      data: {
        labels,
        datasets: [{ data, backgroundColor: purple, borderRadius: 6, maxBarThickness: 28 }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { display: false }, ticks: { color: textMuted, font: { size: 10.5 } } },
          y: { beginAtZero: true, ticks: { color: textMuted, stepSize: 1, font: { size: 11 } }, grid: { color: "rgba(255,255,255,0.08)" } }
        }
      }
    });
  }

  /* ---------------- status doughnut chart ---------------- */

  function renderStatusChart(tasks, userId) {
    const canvas = $("statusChart");
    if (!canvas || typeof Chart === "undefined") return;

    const today = CadenceDB.todayKey();
    const completed = tasks.filter(t => t.status === "completed").length;
    const overdue = tasks.filter(t => t.dueDate && t.dueDate < today && t.status !== "completed").length;
    const inProgress = tasks.filter(t => t.status === "in-progress" && !(t.dueDate && t.dueDate < today)).length;
    const pending = tasks.filter(t => t.status === "pending" && !(t.dueDate && t.dueDate < today)).length;

    const lime = cssVar("--lime", "#d8f34e");
    const orange = cssVar("--orange", "#ff7a45");
    const purple = cssVar("--purple", "#7c6ffa");
    const cyan = "#38bdf8";

    if (statusChart) statusChart.destroy();
    if (tasks.length === 0) return;

    statusChart = new Chart(canvas.getContext("2d"), {
      type: "doughnut",
      data: {
        labels: ["Completed", "In progress", "Pending", "Overdue"],
        datasets: [{
          data: [completed, inProgress, pending, overdue],
          backgroundColor: [lime, purple, cyan, orange],
          borderColor: "transparent",
          borderRadius: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: "68%",
        plugins: {
          legend: {
            position: "bottom",
            labels: { color: cssVar("--text-secondary", "#a6a6b0"), boxWidth: 10, font: { size: 11 }, padding: 14 }
          }
        }
      }
    });
  }

  /* ---------------- refresh all ---------------- */

  function renderAll() {
    const session = CadenceDB.getSession();
    if (!session) return;
    const tasks = CadenceDB.getTasks(session.id);
    renderStats(session.id);
    renderProductivityChart(tasks);
    renderSubjectChart(tasks);
    renderStatusChart(tasks, session.id);
  }

  /* ---------------- init ---------------- */

  function init() {
    const session = CadenceDB.requireAuth("login.html");
    if (!session) return;
    CadenceDB.seedDemoTasksIfNeeded(session.id);

    const avatarFallback = $("topbarAvatarFallback");
    if (avatarFallback) avatarFallback.textContent = session.avatarInitials || "U";

    renderAll();
    const sessionTasks = CadenceDB.getTasks(session.id);
    wireChartToggle(sessionTasks);

    document.addEventListener("cadence:tasksChanged", renderAll);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
