import { useState } from "react"
import { CadenceDB } from "../js/storage.js"
import { Icon } from "./Icon"
import { TaskButtons } from "./TaskButtons"
import { capitalize, subjectIcon, taskDueLabel } from "./useTasks"

const pageSize = 4
const tints = [
  "rgba(216, 243, 78, 0.18)",
  "rgba(255, 122, 69, 0.18)",
  "rgba(124, 111, 250, 0.18)",
  "rgba(91, 141, 253, 0.18)",
]
const priorityColors = {
  high: "var(--orange)",
  medium: "var(--purple)",
  low: "var(--lime)",
}
const iconButtonStyle = {
  background: "var(--surface-alt)",
  color: "var(--text-secondary)",
}

export function TaskProgress({ tasks, onEdit, onDelete, onToggle }) {
  const [page, setPage] = useState(0)
  const active = CadenceDB.sortTasks(
    tasks.filter((task) => task.status !== "completed"),
    "dueDate",
  )
  const lastPage = Math.max(0, Math.ceil(active.length / pageSize) - 1)
  const index = Math.min(page, lastPage)
  const visible = active.slice(index * pageSize, (index + 1) * pageSize)

  return (
    <div className="area-side widget widget-progress">
      <div className="widget-head">
        <div>
          <h3>Task Progress</h3>
          <p className="widget-sub">This week</p>
        </div>
        <div className="widget-controls">
          <a
            href="my-tasks.html"
            className="widget-link"
            style={{ marginRight: 4 }}
          >
            View all
          </a>
          <button
            type="button"
            className="icon-btn-ghost"
            style={iconButtonStyle}
            id="progressPrevBtn"
            aria-label="Previous tasks"
            disabled={index === 0}
            onClick={() => setPage(index - 1)}
          >
            <Icon name="chevron-left" />
          </button>
          <button
            type="button"
            className="icon-btn-ghost"
            style={iconButtonStyle}
            id="progressNextBtn"
            aria-label="Next tasks"
            disabled={index === lastPage}
            onClick={() => setPage(index + 1)}
          >
            <Icon name="chevron-right" />
          </button>
        </div>
      </div>
      <div id="progressList">
        {visible.length === 0 && (
          <p className="empty-state">
            No active tasks — add one below to get started.
          </p>
        )}
        {visible.map((task, i) => (
          <div
            className="progress-item"
            key={task.id}
            data-task-id={task.id}
            onClick={() => onEdit(task)}
          >
            <div className="progress-thumb" style={{ background: tints[i] }}>
              {subjectIcon(task.subject)}
            </div>
            <div className="progress-info">
              <p>{task.title}</p>
              <a href="#tasks" onClick={(event) => event.preventDefault()}>
                {taskDueLabel(task, { dashboard: true })}
              </a>
            </div>
            <button
              type="button"
              className="ring"
              data-clickable=""
              data-role="ring"
              aria-label="Mark complete"
              style={{
                "--val": task.progress,
                "--c": priorityColors[task.priority] || "var(--lime)",
              }}
              onClick={(event) => {
                event.stopPropagation()
                onToggle(task.id)
              }}
            >
              {task.progress}%
            </button>
            <TaskButtons
              className="progress-item-actions"
              onEdit={() => onEdit(task)}
              onDelete={() => onDelete(task.id)}
            />
          </div>
        ))}
      </div>
      <button
        type="button"
        className="btn widget-add-btn"
        id="addTaskBtn"
        onClick={() => onEdit({})}
      >
        <Icon name="plus" /> Add new task
      </button>
    </div>
  )
}

export function PriorityTasks({ tasks, search, date, onEdit, sectionRef }) {
  const [status, setStatus] = useState("all")
  const [sort, setSort] = useState("dueDate")
  const matching = CadenceDB.filterTasks(tasks, { status, search }).filter(
    (task) => !date || task.dueDate === date,
  )
  const visible = CadenceDB.sortTasks(matching, sort).slice(0, 9)

  return (
    <div className="area-priority widget" id="tasks" ref={sectionRef}>
      <div className="widget-head">
        <h3>High Priority Tasks</h3>
        <div className="widget-controls">
          <a
            href="my-tasks.html"
            className="widget-link"
            style={{ marginRight: 4 }}
          >
            View all
          </a>
          <select
            className="widget-select"
            id="taskFilterSelect"
            aria-label="Filter tasks"
            value={status}
            onChange={(event) => setStatus(event.target.value)}
          >
            <option value="all">All statuses</option>
            <option value="pending">Pending</option>
            <option value="in-progress">In progress</option>
            <option value="completed">Completed</option>
          </select>
          <select
            className="widget-select"
            id="taskSortSelect"
            aria-label="Sort tasks"
            value={sort}
            onChange={(event) => setSort(event.target.value)}
          >
            <option value="dueDate">Due date</option>
            <option value="priority">Priority</option>
            <option value="title">Title</option>
            <option value="createdAt">Newest</option>
          </select>
        </div>
      </div>
      <div className="priority-list" id="priorityList">
        {visible.length === 0 && (
          <p className="empty-state" style={{ gridColumn: "1 / -1" }}>
            No tasks match your search or filters.
          </p>
        )}
        {visible.map((task) => (
          <article
            className={
              task.priority === "high"
                ? "priority-card is-accent"
                : "priority-card"
            }
            key={task.id}
            data-task-id={task.id}
            onClick={() => onEdit(task)}
          >
            <div className="priority-card-icon">
              {subjectIcon(task.subject)}
            </div>
            <h4>{task.title}</h4>
            <p className="priority-card-meta">{task.subject}</p>
            <div className="priority-card-stats">
              <div>
                <span>Due</span>
                <strong>{taskDueLabel(task, { dashboard: true })}</strong>
              </div>
              <div>
                <span>Priority</span>
                <strong>{capitalize(task.priority)}</strong>
              </div>
              <div>
                <span>Progress</span>
                <strong>{task.progress}%</strong>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  )
}
