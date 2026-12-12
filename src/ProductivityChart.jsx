import { useEffect, useRef, useState } from "react"
import Chart from "chart.js/auto"
import { CadenceDB } from "../js/storage.js"

function buildDailySeries(tasks) {
  const labels = [],
    data = []
  for (let i = 6; i >= 0; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    const key = CadenceDB.todayKey(d)
    labels.push(d.toLocaleDateString("en-US", { weekday: "short" }))
    data.push(
      tasks.filter(
        (task) => task.completedAt && CadenceDB.todayKey(new Date(task.completedAt)) === key,
      ).length,
    )
  }
  return { labels, data }
}

function buildWeeklySeries(tasks) {
  const labels = [],
    data = []
  for (let w = 7; w >= 0; w--) {
    const end = new Date()
    end.setDate(end.getDate() - w * 7)
    const start = new Date(end)
    start.setDate(start.getDate() - 6)
    const startKey = CadenceDB.todayKey(start)
    const endKey = CadenceDB.todayKey(end)
    labels.push(`Wk ${8 - w}`)
    data.push(
      tasks.filter((t) => {
        if (!t.completedAt) return false
        const key = CadenceDB.todayKey(new Date(t.completedAt))
        return key >= startKey && key <= endKey
      }).length,
    )
  }
  return { labels, data }
}

export function ProductivityChart({ tasks, dashboard = false }) {
  const [range, setRange] = useState("daily")
  const canvas = useRef(null)
  const chart = useRef(null)

  useEffect(() => {
    const styles = getComputedStyle(document.documentElement)
    const lime = styles.getPropertyValue("--lime").trim() || "#d8f34e"
    const textMuted =
      styles.getPropertyValue("--text-muted").trim() || "#6f6f78"
    chart.current = new Chart(canvas.current, {
      type: "line",
      data: {
        labels: [],
        datasets: [
          {
            label: "Tasks completed",
            data: [],
            borderColor: lime,
            backgroundColor: "rgba(216, 243, 78, 0.15)",
            fill: true,
            tension: 0.4,
            pointRadius: 3,
            pointBackgroundColor: lime,
            borderWidth: 2,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: { mode: "index", intersect: false },
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: textMuted, font: { size: 11 } },
          },
          y: {
            beginAtZero: true,
            ticks: { color: textMuted, stepSize: 1, font: { size: 11 } },
            grid: { color: "rgba(255, 255, 255, 0.08)" },
          },
        },
      },
    })
    return () => chart.current.destroy()
  }, [])

  useEffect(() => {
    const { labels, data } =
      range === "daily" ? buildDailySeries(tasks) : buildWeeklySeries(tasks)
    chart.current.data.labels = labels
    chart.current.data.datasets[0].data = data
    chart.current.update()
  }, [tasks, range])

  return (
    <div
      className={
        dashboard ? "area-analytics widget widget-chart" : "widget widget-chart"
      }
      id={dashboard ? "analytics" : undefined}
      style={dashboard ? undefined : { marginBottom: 24 }}
    >
      <div className="widget-head">
        <h3>
          {dashboard ? "Productivity Analytics" : "Productivity Over Time"}
        </h3>
        <div className={dashboard ? "widget-controls" : undefined}>
          {dashboard && (
            <a href="analytics.html" className="widget-link">
              Full view
            </a>
          )}
          <div className="chart-toggle" id="chartRangeToggle">
            <button
              type="button"
              data-range="daily"
              className={range === "daily" ? "is-active" : undefined}
              onClick={() => setRange("daily")}
            >
              Daily
            </button>
            <button
              type="button"
              data-range="weekly"
              className={range === "weekly" ? "is-active" : undefined}
              onClick={() => setRange("weekly")}
            >
              Weekly
            </button>
          </div>
        </div>
      </div>
      <div
        className={dashboard ? "chart-canvas-wrap" : "chart-canvas-wrap tall"}
      >
        <canvas id="productivityChart" ref={canvas} />
      </div>
    </div>
  )
}
