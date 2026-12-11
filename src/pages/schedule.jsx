import { useState } from "react"
import { CadenceDB } from "../../js/storage.js"
import { DashboardLayout } from "../DashboardLayout"
import { DeadlineCalendar } from "../DeadlineCalendar"
import { Topbar } from "../Topbar"
import { taskDueLabel } from "../useTasks"

export default function Schedule() {
  const { id } = CadenceDB.getSession()
  const [selectedDate, setSelectedDate] = useState(null)
  const [tasks] = useState(() => CadenceDB.getTasks(id))
  const today = CadenceDB.todayKey()
  const upcoming = CadenceDB.sortTasks(
    tasks.filter(
      (task) =>
        task.dueDate &&
        task.status !== "completed" &&
        (!selectedDate || task.dueDate === selectedDate),
    ),
    "dueDate",
  ).slice(0, 20)

  return (
    <DashboardLayout>
      <Topbar greeting="Everything due, laid out on a calendar" />
      <h1 className="dashboard-title">Schedule</h1>
      <div className="schedule-grid">
        <div className="widget widget-calendar large">
          <DeadlineCalendar
            tasks={tasks}
            selectedDate={selectedDate}
            onSelect={(day) =>
              setSelectedDate((current) => (current === day ? null : day))
            }
          />
        </div>
        <div className="widget">
          <div className="widget-head">
            <h3>Upcoming Deadlines</h3>
            <a href="my-tasks.html" className="widget-link">
              Manage all
            </a>
          </div>
          <div id="deadlineList">
            {upcoming.length === 0 && (
              <p className="empty-state">
                {selectedDate
                  ? "Nothing due on that date."
                  : "No upcoming deadlines — you're all caught up."}
              </p>
            )}
            {upcoming.map((task) => {
              const due = new Date(task.dueDate + "T00:00:00")
              return (
                <a key={task.id} href="my-tasks.html" className="deadline-item">
                  <div
                    className={
                      task.dueDate <= today
                        ? "deadline-date-badge is-urgent"
                        : "deadline-date-badge"
                    }
                  >
                    <span className="dow">
                      {due.toLocaleDateString("en-US", { weekday: "short" })}
                    </span>
                    <span className="dom">{due.getDate()}</span>
                  </div>
                  <div className="deadline-info">
                    <p>{task.title}</p>
                    <span>
                      {task.subject} · {taskDueLabel(task, { dashboard: true })}
                    </span>
                  </div>
                </a>
              )
            })}
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
