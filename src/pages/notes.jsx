import { useState } from "react"
import { CadenceDB } from "../../js/storage.js"
import { showToast } from "../../js/toast.js"
import { DashboardLayout } from "../DashboardLayout"
import { Dialog } from "../Dialog"
import { Icon } from "../Icon"
import { Topbar } from "../Topbar"

export default function Notes() {
  const { id } = CadenceDB.getSession()
  const [notes, setNotes] = useState(() => CadenceDB.getNotes(id))
  const [search, setSearch] = useState("")
  const [draft, setDraft] = useState(null)
  const query = search.trim().toLowerCase()
  const visible = notes.filter((note) =>
    [note.title, note.content].some((value) =>
      value.toLowerCase().includes(query),
    ),
  )

  function save(event) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    const note = {
      title: fields.get("title").trim(),
      content: fields.get("content").trim(),
    }
    if (draft.id) {
      CadenceDB.updateNote(id, draft.id, note)
      showToast("Note updated.")
    } else {
      CadenceDB.addNote(id, note)
      showToast("Note added.")
    }
    setNotes(CadenceDB.getNotes(id))
    setDraft(null)
  }

  function remove(noteId) {
    if (!window.confirm("Delete this note? This can't be undone.")) return
    CadenceDB.deleteNote(id, noteId)
    showToast("Note deleted.")
    setNotes(CadenceDB.getNotes(id))
    setDraft(null)
  }

  return (
    <>
      <DashboardLayout>
        <Topbar
          greeting="Quick thoughts, kept close to your tasks"
          searchId="noteSearchInput"
          placeholder="Search your notes…"
          onSearch={setSearch}
        />

        <div className="task-toolbar">
          <h1 className="dashboard-title" style={{ marginBottom: 0 }}>
            Notes
          </h1>
          <button
            type="button"
            className="btn btn-primary"
            id="addNoteBtn"
            onClick={() => setDraft({})}
          >
            <Icon name="plus" /> Add note
          </button>
        </div>

        <div className="notes-grid" id="notesGrid">
          {visible.length === 0 && (
            <p className="empty-state" style={{ gridColumn: "1 / -1" }}>
              {query
                ? "No notes match your search."
                : "No notes yet — add your first one above."}
            </p>
          )}
          {visible.map((note) => (
            <article
              className="note-card"
              key={note.id}
              onClick={() => setDraft(note)}
            >
              <div className="note-card-actions">
                <button
                  type="button"
                  aria-label="Edit note"
                  onClick={(event) => {
                    event.stopPropagation()
                    setDraft(note)
                  }}
                >
                  <Icon name="pencil" size={13} />
                </button>
                <button
                  type="button"
                  aria-label="Delete note"
                  className="delete-btn"
                  onClick={(event) => {
                    event.stopPropagation()
                    remove(note.id)
                  }}
                >
                  <Icon name="trash-2" size={13} />
                </button>
              </div>
              <h4>{note.title}</h4>
              <p>
                {note.content || (
                  <em style={{ color: "var(--text-muted)" }}>No content</em>
                )}
              </p>
              <p className="note-card-date">
                Updated{" "}
                {new Date(note.updatedAt).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                })}
              </p>
            </article>
          ))}
        </div>
      </DashboardLayout>

      {draft && (
        <Dialog
          id="noteModal"
          title={draft.id ? "Edit Note" : "Add Note"}
          onClose={() => setDraft(null)}
        >
          <form id="noteForm" onSubmit={save}>
            <div className="modal-field">
              <label htmlFor="noteTitle">Title</label>
              <input
                type="text"
                id="noteTitle"
                name="title"
                className="auth-input"
                placeholder="e.g. Office hours, study group ideas…"
                defaultValue={draft.title}
                autoFocus
              />
            </div>
            <div className="modal-field">
              <label htmlFor="noteContent">Note</label>
              <textarea
                id="noteContent"
                name="content"
                className="auth-input"
                rows="6"
                placeholder="Write anything…"
                defaultValue={draft.content}
              />
            </div>
            <div className="modal-actions">
              {draft.id && (
                <button
                  type="button"
                  className="btn btn-outline"
                  id="noteDeleteBtn"
                  onClick={() => remove(draft.id)}
                >
                  Delete note
                </button>
              )}
              <button
                type="submit"
                className="btn btn-primary"
                id="noteSaveBtn"
              >
                {draft.id ? "Save changes" : "Add note"}
              </button>
            </div>
          </form>
        </Dialog>
      )}
    </>
  )
}
