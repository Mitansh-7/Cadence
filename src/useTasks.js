import { useState } from "react"
import { CadenceDB } from "../js/storage.js"
import { showToast } from "../js/toast.js"

const subjectIcons = {
  Mathematics: "📐",
  "English Literature": "📖",
  Chemistry: "🧪",
  History: "📜",
  "Computer Science": "💻",
  Biology: "🧬",
  Personal: "🗂️",
}

export function subjectIcon(subject) {
  return subjectIcons[subject] || "📘"
}

export function capitalize(text) {
  return text.charAt(0).toUpperCase() + text.slice(1)
}

export function taskDueLabel(task, { dashboard = false } = {}) {
  const { status, dueDate } = task
  if (dashboard && status === "completed") return "Completed"
  if (!dueDate) return "No due date"
  const today = CadenceDB.todayKey()
  if (status !== "completed" && dueDate < today) return "Overdue"
  if (dueDate === today) return dashboard ? "Due today" : "Today"
  const tomorrow = new Date()
  tomorrow.setDate(tomorrow.getDate() + 1)
  if (dueDate === CadenceDB.todayKey(tomorrow))
    return dashboard ? "Due tomorrow" : "Tomorrow"
  const date = new Date(dueDate + "T00:00:00").toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  })
  return dashboard ? "Due " + date : date
}

export function useTasks() {
  const { id } = CadenceDB.getSession()
  const [tasks, setTasks] = useState(() => CadenceDB.getTasks(id))
  const [draft, setDraft] = useState(null)

  function refresh() {
    setTasks(CadenceDB.getTasks(id))
  }

  function save(taskId, payload) {
    if (taskId) {
      CadenceDB.updateTask(id, taskId, payload)
      showToast("Task updated.")
    } else {
      CadenceDB.addTask(id, payload)
      showToast("Task added.")
    }
    setDraft(null)
    refresh()
  }

  function remove(taskId) {
    if (!window.confirm("Delete this task? This can't be undone.")) return
    CadenceDB.deleteTask(id, taskId)
    showToast("Task deleted.")
    setDraft(null)
    refresh()
  }

  function toggle(taskId) {
    const updated = CadenceDB.toggleComplete(id, taskId)
    if (!updated) return
    showToast(
      updated.status === "completed"
        ? "Task marked complete."
        : "Task reopened.",
    )
    refresh()
  }

  return { tasks, draft, setDraft, save, remove, toggle }
}
