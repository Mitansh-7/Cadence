import { Icon } from "./Icon"

export function TaskButtons({ className, onEdit, onDelete }) {
  return (
    <div className={className}>
      <button
        type="button"
        data-role="edit"
        aria-label="Edit task"
        onClick={(event) => {
          event.stopPropagation()
          onEdit()
        }}
      >
        <Icon name="pencil" size={13} />
      </button>
      <button
        type="button"
        data-role="delete"
        className="delete-btn"
        aria-label="Delete task"
        onClick={(event) => {
          event.stopPropagation()
          onDelete()
        }}
      >
        <Icon name="trash-2" size={13} />
      </button>
    </div>
  )
}
