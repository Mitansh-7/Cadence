import { useRef, useState } from "react"
import { CadenceDB } from "../../js/storage.js"
import { DeadlineCalendar } from "../DeadlineCalendar"
import { PriorityTasks, TaskProgress } from "../DashboardTaskLists"
import { ProductivityChart } from "../ProductivityChart"
import { TaskEditor } from "../TaskEditor"
import { capitalize, subjectIcon, taskDueLabel, useTasks } from "../useTasks"
import {
  DashboardLayout,
  SidebarToggle,
  TopbarAvatar,
} from "../DashboardLayout"
import { LogoutButton } from "../Session"
import { FocusTimer } from "../FocusTimer"
import { Icon } from "../Icon"

export default function Dashboard() {
  const session = CadenceDB.getSession()
  const { tasks, draft, setDraft, save, remove, toggle } = useTasks()
  const [search, setSearch] = useState("")
  const [date, setDate] = useState(null)
  const prioritySection = useRef(null)
  const active = tasks.filter((task) => task.status !== "completed")
  const hero =
    CadenceDB.sortTasks(
      active.filter((task) => task.dueDate),
      "dueDate",
    )[0] || active[0]
  const today = CadenceDB.todayKey()
  const due = active.filter((task) => task.dueDate === today).length
  const completed = tasks.length - active.length
  const percent = (count) => Math.round((100 * count) / (tasks.length || 1))
  const activity = [
    {
      id: "Completed",
      label: "Tasks Completed",
      pct: percent(completed),
      tint: "lime",
    },
    {
      id: "Progress",
      label: "In Progress",
      pct: percent(
        active.filter((task) => task.status === "in-progress").length,
      ),
      tint: "orange",
    },
    {
      id: "Overdue",
      label: "Overdue",
      pct: percent(
        active.filter((task) => task.dueDate && task.dueDate < today).length,
      ),
      tint: "purple",
    },
  ]

  return (
    <>
      <DashboardLayout>
        <div className="dashboard-topbar">
          <p className="topbar-greeting">
            Welcome back,{" "}
            <span id="greetingName">
              {session.name.split(" ")[0] || "Student"}
            </span>
            !
          </p>

          <div className="topbar-search">
            <svg className="topbar-search-icon" viewBox="0 0 20 20" fill="none">
              <circle
                cx="9"
                cy="9"
                r="6.5"
                stroke="currentColor"
                strokeWidth="1.6"
              />
              <path
                d="M18 18l-4-4"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </svg>
            <input
              type="search"
              id="globalSearchInput"
              placeholder="What do you want to find?"
              aria-label="Search tasks"
              autoComplete="off"
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <div className="topbar-actions">
            <SidebarToggle />
            <button className="topbar-icon-btn" aria-label="Settings">
              <Icon name="settings" />
            </button>
            <button className="topbar-icon-btn" aria-label="Notifications">
              <Icon name="bell" />
              <span className="dot"></span>
            </button>
            <TopbarAvatar />
            <LogoutButton className="topbar-icon-btn" aria-label="Log out">
              <Icon name="log-out" />
            </LogoutButton>
          </div>
        </div>

        <h1 className="dashboard-title">Dashboard</h1>

        <div className="dashboard-grid">
          {/* Your Tasks (hero) */}
          <div className="area-hero widget widget-hero" id="heroTaskWidget">
            <div className="widget-head">
              <h3>Your Tasks</h3>
              <div className="widget-controls">
                <span className="preview-pill">Continue</span>
                <button className="icon-btn-ghost" aria-label="More options">
                  <Icon name="more-horizontal" />
                </button>
              </div>
            </div>
            <div className="hero-task-card" id="heroTaskCard">
              <div className="hero-task-icon" id="heroTaskIcon">
                {hero ? subjectIcon(hero.subject) : "🎉"}
              </div>
              <div>
                <p className="hero-task-title" id="heroTaskTitle">
                  {hero?.title ?? "All caught up!"}
                </p>
                <p className="hero-task-meta" id="heroTaskMeta">
                  {hero
                    ? taskDueLabel(hero, { dashboard: true }) +
                      " · " +
                      hero.subject
                    : "No active tasks right now."}
                </p>
              </div>
            </div>
            <div className="hero-task-stats" id="heroTaskStats">
              {hero && (
                <>
                  <span>
                    <Icon name="list-checks" size={14} /> {hero.progress}% done
                  </span>
                  <span>
                    <Icon name="flag" size={14} /> {capitalize(hero.priority)}{" "}
                    priority
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Due Today */}
          <div className="area-due widget widget-due">
            <div className="widget-head">
              <h3>Due Today</h3>
              <button
                className="icon-btn-ghost"
                style={{
                  background: "var(--surface-alt)",
                  color: "var(--text-secondary)",
                }}
                aria-label="Expand"
              >
                <Icon name="arrow-up-right" />
              </button>
            </div>
            <div className="widget-due-body">
              <p id="dueTodayHeadline">
                You have {due || "no"} {due === 1 ? "task" : "tasks"} due today
              </p>
              <p>
                Stay ahead by tackling your high-priority tasks first — Cadence
                has already sorted them for you.
              </p>
              <div className="widget-due-tags">
                <span className="tag-pill" id="dueTodayCount">
                  {due} {due === 1 ? "task" : "tasks"}
                </span>
                <span>
                  <Icon name="clock" width="14" height="14" /> Today
                </span>
              </div>
            </div>
            <a
              href="my-tasks.html"
              className="btn btn-accent-orange"
              style={{ width: "100%", justifyContent: "center" }}
            >
              View Tasks
            </a>
          </div>

          {/* Stat chip */}
          <div className="area-chip widget widget-chip">
            <div className="widget-chip-icon">
              <Icon name="calendar-check-2" />
            </div>
            <p className="widget-chip-value" id="statChipValue">
              {completed}/{tasks.length}
            </p>
            <p className="widget-chip-label">done today</p>
          </div>

          <TaskProgress
            tasks={tasks}
            onEdit={setDraft}
            onDelete={remove}
            onToggle={toggle}
          />

          {/* Pomodoro Focus Timer */}
          <FocusTimer />

          {/* Productivity Analytics */}
          <ProductivityChart tasks={tasks} dashboard />

          <PriorityTasks
            tasks={tasks}
            search={search}
            date={date}
            onEdit={setDraft}
            sectionRef={prioritySection}
          />

          {/* Recent Activity */}
          <div className="area-activity widget">
            <div className="widget-head">
              <h3>Recent Activity</h3>
            </div>
            <div
              className="widget-activity-illustration"
              aria-hidden="true"
            ></div>
            {activity.map(({ id, label, pct, tint }) => (
              <div className="activity-bar-row" key={id}>
                <div className="activity-bar-head">
                  <span>{label}</span>
                  <span id={"activity" + id + "Pct"}>{pct}%</span>
                </div>
                <div className="activity-bar-track">
                  <div
                    className={"activity-bar-fill c-" + tint}
                    id={"activity" + id + "Bar"}
                    style={{ width: pct + "%" }}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Deadline Calendar */}
          <div className="area-cal widget widget-calendar" id="calendar">
            <div className="widget-head" style={{ marginBottom: "0" }}>
              <h3
                style={{
                  fontSize: "13px",
                  textTransform: "uppercase",
                  letterSpacing: "0.05em",
                  color: "var(--text-muted)",
                }}
              >
                Deadlines
              </h3>
              <a href="schedule.html" className="widget-link">
                Full schedule
              </a>
            </div>
            <DeadlineCalendar
              tasks={tasks}
              selectedDate={date}
              compact
              onSelect={(day) => {
                setDate((current) => (current === day ? null : day))
                prioritySection.current?.scrollIntoView({
                  behavior: "smooth",
                  block: "start",
                })
              }}
            />
          </div>
        </div>
      </DashboardLayout>

      {draft && (
        <TaskEditor
          task={draft}
          onClose={() => setDraft(null)}
          onSave={save}
          onDelete={remove}
        />
      )}
    </>
  )
}
