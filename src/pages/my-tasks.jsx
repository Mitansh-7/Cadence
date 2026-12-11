import { useState } from "react"
import { CadenceDB } from "../../js/storage.js"
import { DashboardLayout } from "../DashboardLayout"
import { Icon } from "../Icon"
import { TaskButtons } from "../TaskButtons"
import { TaskEditor } from "../TaskEditor"
import { Topbar } from "../Topbar"
import { capitalize, subjectIcon, taskDueLabel, useTasks } from "../useTasks"

function taskStatus(task) {
  if (task.status === "completed")
    return { label: "Completed", className: "s-completed" }
  if (task.dueDate && task.dueDate < CadenceDB.todayKey())
    return { label: "Overdue", className: "s-overdue" }
  return {
    label: task.status === "in-progress" ? "In progress" : "Pending",
    className: "",
  }
}

function TaskRow({ task, edit, remove, toggle }) {
  const status = taskStatus(task)
  const completed = task.status === "completed"
  return (
    <tr data-task-id={task.id} onClick={edit}>
      <td>
        <button
          type="button"
          className={completed ? "table-check is-done" : "table-check"}
          data-role="toggle"
          aria-label={completed ? "Reopen task" : "Mark complete"}
          onClick={(event) => {
            event.stopPropagation()
            toggle()
          }}
        >
          <Icon name="check" size={13} />
        </button>
      </td>
      <td>
        <div className="table-task-title">
          {subjectIcon(task.subject)} {task.title}
        </div>
        <div className="table-task-subject">{task.subject}</div>
      </td>
      <td>
        <span className={`priority-badge p-${task.priority}`}>
          {capitalize(task.priority)}
        </span>
      </td>
      <td>{taskDueLabel(task)}</td>
      <td>
        <span className="table-progress-track">
          <span
            className="table-progress-fill"
            style={{ width: task.progress + "%" }}
          ></span>
        </span>
        <span className="table-progress-label">{task.progress}%</span>
      </td>
      <td>
        <span className={`status-badge ${status.className}`}>
          {status.label}
        </span>
      </td>
      <td>
        <TaskButtons
          className="table-actions"
          onEdit={edit}
          onDelete={remove}
        />
      </td>
    </tr>
  )
}

export default function MyTasks() {
  const { tasks, draft, setDraft, save, remove, toggle } = useTasks()
  const [search, setSearch] = useState("")
  const [status, setStatus] = useState("all")
  const [priority, setPriority] = useState("all")
  const [sort, setSort] = useState("dueDate")
  const filtered = CadenceDB.filterTasks(tasks, { search, status }).filter(
    (task) => priority === "all" || task.priority === priority,
  )
  const visible = CadenceDB.sortTasks(filtered, sort)
  const countLabel =
    visible.length === tasks.length
      ? `${tasks.length} task${tasks.length === 1 ? "" : "s"}`
      : `Showing ${visible.length} of ${tasks.length} tasks`

  return (
    <>
      <DashboardLayout>
        <Topbar
          greeting="All your work, in one table"
          searchId="taskSearchInput"
          placeholder="Search your tasks…"
          onSearch={setSearch}
        />
        <h1 className="dashboard-title">My Tasks</h1>
        <div className="task-toolbar">
          <div className="task-toolbar-filters">
            <select
              className="widget-select"
              id="statusFilterSelect"
              aria-label="Filter by status"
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
              id="priorityFilterSelect"
              aria-label="Filter by priority"
              value={priority}
              onChange={(event) => setPriority(event.target.value)}
            >
              <option value="all">All priorities</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
            <select
              className="widget-select"
              id="sortSelect"
              aria-label="Sort tasks"
              value={sort}
              onChange={(event) => setSort(event.target.value)}
            >
              <option value="dueDate">Sort: Due date</option>
              <option value="priority">Sort: Priority</option>
              <option value="title">Sort: Title</option>
              <option value="createdAt">Sort: Newest</option>
            </select>
          </div>
          <button
            type="button"
            className="btn btn-primary"
            id="addTaskBtn"
            onClick={() => setDraft({})}
          >
            <Icon name="plus" /> Add task
          </button>
        </div>

        <p className="task-count" id="taskCount">
          {countLabel}
        </p>
        <div className="widget">
          <div className="task-table-wrap">
            <table className="task-table">
              <thead>
                <tr>
                  <th></th>
                  <th>Task</th>
                  <th>Priority</th>
                  <th>Due date</th>
                  <th>Progress</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody id="taskTableBody">
                {visible.length === 0 && (
                  <tr>
                    <td colSpan={7} className="empty-state">
                      No tasks match your search or filters.
                    </td>
                  </tr>
                )}
                {visible.map((task) => (
                  <TaskRow
                    key={task.id}
                    task={task}
                    edit={() => setDraft(task)}
                    remove={() => remove(task.id)}
                    toggle={() => toggle(task.id)}
                  />
                ))}
              </tbody>
            </table>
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
