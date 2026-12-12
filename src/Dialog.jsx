import { useEffect } from "react"
import { Icon } from "./Icon"

export function Dialog({ id, title, onClose, autoFocusClose = false, children }) {
  useEffect(() => {
    function closeOnEscape(event) {
      if (event.key === "Escape") onClose()
    }
    document.addEventListener("keydown", closeOnEscape)
    return () => document.removeEventListener("keydown", closeOnEscape)
  }, [onClose])

  return (
    <div
      className="modal-backdrop"
      id={id + "Backdrop"}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby={id + "Title"}
      >
        <div className="modal-head">
          <h3 id={id + "Title"}>{title}</h3>
          <button
            type="button"
            className="icon-btn-ghost"
            style={{
              background: "var(--surface-alt)",
              color: "var(--text-secondary)",
            }}
            id={id + "Close"}
            onClick={onClose}
            aria-label="Close"
            autoFocus={autoFocusClose}
          >
            <Icon name="x" />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}
