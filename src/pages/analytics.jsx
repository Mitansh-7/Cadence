import { useEffect, useRef, useState } from "react"
import Chart from "chart.js/auto"
import { CadenceDB } from "../../js/storage.js"
import { statusChartConfig, subjectChartConfig } from "../../js/analytics.js"
import { DashboardLayout } from "../DashboardLayout"
import { Icon } from "../Icon"
import { ProductivityChart } from "../ProductivityChart"
import { Topbar } from "../Topbar"

function BreakdownChart({ id, title, tasks, getConfig }) {
  const canvas = useRef(null)

  useEffect(() => {
    const config = getConfig(tasks)
    if (!config) return
    const chart = new Chart(canvas.current, config)
    return () => chart.destroy()
  }, [tasks, getConfig])

  return (
    <div className="widget">
      <div className="widget-head">
        <h3>{title}</h3>
      </div>
      <div className="chart-canvas-wrap short">
        <canvas id={id} ref={canvas} />
      </div>
    </div>
  )
}

export default function Analytics() {
  const { id } = CadenceDB.getSession()
  const [tasks] = useState(() => CadenceDB.getTasks(id))
  const stats = CadenceDB.getStats(id)
  const today = CadenceDB.todayKey()
  const overdue = tasks.filter(
    (task) =>
      task.dueDate && task.dueDate < today && task.status !== "completed",
  ).length
  const summary = [
    {
      id: "statTotal",
      icon: "list-checks",
      value: stats.total,
      label: "Total tasks",
    },
    {
      id: "statCompleted",
      icon: "check-circle-2",
      value: stats.completed,
      label: "Completed",
    },
    {
      id: "statPending",
      icon: "hourglass",
      value: stats.pending,
      label: "Pending",
    },
    {
      id: "statOverdue",
      icon: "alarm-clock-off",
      value: overdue,
      label: "Overdue",
    },
    {
      id: "statCompletion",
      icon: "trending-up",
      value: stats.completionPercentage + "%",
      label: "Completion rate",
    },
  ]

  return (
    <DashboardLayout>
      <Topbar greeting="How the semester's actually going" />
      <h1 className="dashboard-title">Analytics</h1>
      <div className="stats-grid" style={{ marginTop: 0, marginBottom: 24 }}>
        {summary.map(({ id, icon, value, label }) => (
          <div className="widget" key={id} style={{ textAlign: "center" }}>
            <div className="widget-chip-icon" style={{ margin: "0 auto 10px" }}>
              <Icon name={icon} />
            </div>
            <p className="widget-chip-value" id={id}>
              {value}
            </p>
            <p className="widget-chip-label">{label}</p>
          </div>
        ))}
      </div>
      <ProductivityChart tasks={tasks} />
      <div className="profile-grid">
        <BreakdownChart
          id="subjectChart"
          title="Tasks by Subject"
          tasks={tasks}
          getConfig={subjectChartConfig}
        />
        <BreakdownChart
          id="statusChart"
          title="Tasks by Status"
          tasks={tasks}
          getConfig={statusChartConfig}
        />
      </div>
    </DashboardLayout>
  )
}
