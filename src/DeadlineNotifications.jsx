import { useRef, useState } from "react"
import { CadenceDB } from "../js/storage.js"
import { Dialog } from "./Dialog"
import { Icon } from "./Icon"

export function DeadlineNotifications({ tasks }) {
  const [open, setOpen] = useState(false)
  const button = useRef(null)
  const session = CadenceDB.getSession()
  const today = CadenceDB.todayKey()
  const activeTasks = tasks ?? (session ? CadenceDB.getTasks(session.id) : [])
  const due = CadenceDB.sortTasks(
    activeTasks.filter(
      (task) => task.status !== "completed" && task.dueDate && task.dueDate <= today,
    ),
    "dueDate",
  )

  function close() {
    setOpen(false)
    button.current?.focus()
  }

  return (
    <>
      <button
        type="button"
        ref={button}
        className="topbar-icon-btn"
        aria-label="Notifications"
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      >
        <Icon name="bell" />
        {due.length > 0 && <span className="dot" aria-hidden="true" />}
      </button>
      {open && (
        <Dialog
          id="deadlineNotifications"
          title="Notifications"
          onClose={close}
          autoFocusClose
        >
          {due.length === 0 ? (
            <p className="empty-state">No tasks due today or overdue.</p>
          ) : (
            <ul className="deadline-notifications">
              {due.slice(0, 5).map((task) => (
                <li key={task.id}>
                  <strong>{task.title}</strong>
                  <span>{task.dueDate === today ? "Due today" : "Overdue"}</span>
                </li>
              ))}
            </ul>
          )}
          <div className="modal-actions">
            <a className="btn btn-primary" href="my-tasks.html">View my tasks</a>
          </div>
        </Dialog>
      )}
    </>
  )
}
