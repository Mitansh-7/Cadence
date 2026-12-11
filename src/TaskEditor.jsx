import { useState } from "react"
import { Dialog } from "./Dialog"

export function TaskEditor({ task, onClose, onSave, onDelete }) {
  const [error, setError] = useState("")
  const editing = Boolean(task.id)

  function submit(event) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    const title = fields.get("title").trim()
    if (!title) {
      setError("Give this task a title.")
      return
    }
    const status = fields.get("status")
    const payload = {
      title,
      subject: fields.get("subject").trim() || "General",
      dueDate: fields.get("dueDate") || null,
      priority: fields.get("priority"),
      status,
      description: fields.get("description").trim(),
    }
    if (status === "completed") payload.progress = 100
    if (status === "pending") payload.progress = 0
    onSave(task.id, payload)
  }

  return (
    <Dialog
      id="taskModal"
      title={editing ? "Edit Task" : "Add Task"}
      onClose={onClose}
    >
      <form id="taskForm" onSubmit={submit} noValidate>
        <div className="modal-field">
          <label htmlFor="taskTitle">Title</label>
          <input
            type="text"
            id="taskTitle"
            name="title"
            className="auth-input"
            placeholder="e.g. Chemistry lab report"
            defaultValue={task.title}
            required
            autoFocus
          />
          <span id="taskTitleError" className="auth-field-error">
            {error}
          </span>
        </div>
        <div className="modal-row">
          <div className="modal-field">
            <label htmlFor="taskSubject">Subject</label>
            <input
              type="text"
              id="taskSubject"
              name="subject"
              className="auth-input"
              placeholder="e.g. Chemistry"
              defaultValue={task.subject}
            />
          </div>
          <div className="modal-field">
            <label htmlFor="taskDueDate">Due date</label>
            <input
              type="date"
              id="taskDueDate"
              name="dueDate"
              className="auth-input"
              defaultValue={task.dueDate ?? ""}
            />
          </div>
        </div>
        <div className="modal-row">
          <div className="modal-field">
            <label htmlFor="taskPriority">Priority</label>
            <select
              id="taskPriority"
              name="priority"
              className="auth-input"
              defaultValue={task.priority ?? "medium"}
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>
          <div className="modal-field">
            <label htmlFor="taskStatus">Status</label>
            <select
              id="taskStatus"
              name="status"
              className="auth-input"
              defaultValue={task.status ?? "pending"}
            >
              <option value="pending">Pending</option>
              <option value="in-progress">In progress</option>
              <option value="completed">Completed</option>
            </select>
          </div>
        </div>
        <div className="modal-field">
          <label htmlFor="taskDescription">Notes (optional)</label>
          <textarea
            id="taskDescription"
            name="description"
            className="auth-input"
            rows="3"
            placeholder="Any extra detail…"
            defaultValue={task.description}
          />
        </div>
        <div className="modal-actions">
          {editing && (
            <button
              type="button"
              className="btn btn-outline"
              id="taskDeleteBtn"
              onClick={() => onDelete(task.id)}
            >
              Delete task
            </button>
          )}
          <button type="submit" className="btn btn-primary" id="taskSaveBtn">
            {editing ? "Save changes" : "Add task"}
          </button>
        </div>
      </form>
    </Dialog>
  )
}
