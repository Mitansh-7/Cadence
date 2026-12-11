import { useState } from "react"
import { CadenceDB } from "../js/storage.js"
import { Icon } from "./Icon"

const weekdays = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"]

export function DeadlineCalendar({
  tasks,
  selectedDate,
  onSelect,
  compact = false,
}) {
  const [month, setMonth] = useState(() => {
    const now = new Date()
    return new Date(now.getFullYear(), now.getMonth(), 1)
  })
  const year = month.getFullYear()
  const monthIndex = month.getMonth()
  const offset = (month.getDay() + 6) % 7
  const monthLength = new Date(year, monthIndex + 1, 0).getDate()
  const cellCount = Math.ceil((offset + monthLength) / 7) * 7
  const today = CadenceDB.todayKey()
  const deadlines = new Set(
    tasks
      .filter((task) => task.status !== "completed")
      .map((task) => task.dueDate),
  )

  return (
    <>
      <div className="cal-nav" style={compact ? { marginTop: 14 } : undefined}>
        <button
          type="button"
          className="cal-nav-btn"
          id="calPrevBtn"
          aria-label="Previous month"
          onClick={() => setMonth(new Date(year, monthIndex - 1, 1))}
        >
          <Icon name="chevron-left" />
        </button>
        <span className="cal-month-label" id="calMonthLabel">
          {month.toLocaleString(undefined, { month: "long", year: "numeric" })}
        </span>
        <button
          type="button"
          className="cal-nav-btn"
          id="calNextBtn"
          aria-label="Next month"
          onClick={() => setMonth(new Date(year, monthIndex + 1, 1))}
        >
          <Icon name="chevron-right" />
        </button>
      </div>
      <div className="cal-grid" id="calGrid">
        {weekdays.map((day) => (
          <span key={day} className="cal-weekday">
            {day}
          </span>
        ))}
        {Array.from({ length: cellCount }, (_, index) => {
          const day = index - offset + 1
          const date = new Date(year, monthIndex, day)
          const key = CadenceDB.todayKey(date)
          if (date.getMonth() !== monthIndex)
            return (
              <span key={key} className="cal-day is-muted">
                {date.getDate()}
              </span>
            )
          const classes = [
            "cal-day",
            key === today && "is-today",
            deadlines.has(key) && "has-deadline",
          ]
          return (
            <button
              key={key}
              type="button"
              className={classes.filter(Boolean).join(" ")}
              data-date={key}
              aria-label={date.toLocaleDateString(undefined, {
                dateStyle: "full",
              })}
              aria-pressed={key === selectedDate}
              onClick={() => onSelect(key)}
            >
              {day}
            </button>
          )
        })}
      </div>
      <div className="cal-legend">
        <div className="cal-legend-item">
          <span
            className="cal-legend-dot"
            style={{ background: "var(--orange)" }}
          ></span>{" "}
          Today
        </div>
        <div className="cal-legend-item">
          <span
            className="cal-legend-dot"
            style={{ background: "var(--lime)" }}
          ></span>
          {compact ? "Task due" : "Task due — click a date to filter the list"}
        </div>
      </div>
    </>
  )
}
