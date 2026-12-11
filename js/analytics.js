import { CadenceDB } from "./storage.js";

function cssVar(name, fallback) {
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || fallback;
}



export function subjectChartConfig(tasks) {
  const counts = new Map();
  tasks.forEach(({ subject }) => counts.set(subject, (counts.get(subject) || 0) + 1));
  const labels = [...counts.keys()];
  const data = [...counts.values()];

  const purple = cssVar("--purple", "#7c6ffa");
  const textMuted = cssVar("--text-muted", "#6f6f78");

  if (labels.length === 0) return null;

  return {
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
  };
}

/* ---------------- status doughnut chart ---------------- */

export function statusChartConfig(tasks) {
  const today = CadenceDB.todayKey();
  const completed = tasks.filter(t => t.status === "completed").length;
  const overdue = tasks.filter(t => t.dueDate && t.dueDate < today && t.status !== "completed").length;
  const inProgress = tasks.filter(t => t.status === "in-progress" && !(t.dueDate && t.dueDate < today)).length;
  const pending = tasks.filter(t => t.status === "pending" && !(t.dueDate && t.dueDate < today)).length;

  const lime = cssVar("--lime", "#d8f34e");
  const orange = cssVar("--orange", "#ff7a45");
  const purple = cssVar("--purple", "#7c6ffa");
  const surfaceAlt = cssVar("--surface-alt", "#26272d");
  const textSecondary = cssVar("--text-secondary", "#a6a6b0");

  if (tasks.length === 0) return null;

  return {
    type: "doughnut",
    data: {
      labels: ["Completed", "In progress", "Pending", "Overdue"],
      datasets: [{
        data: [completed, inProgress, pending, overdue],
        backgroundColor: [lime, purple, surfaceAlt, orange],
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
          labels: { color: textSecondary, boxWidth: 10, font: { size: 11 }, padding: 14 }
        }
      }
    }
  };
}
