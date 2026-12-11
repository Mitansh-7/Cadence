import { useEffect } from "react"
import { initPomodoro } from "../js/pomodoro.js"
import { Icon } from "./Icon"

export function FocusTimer() {
  useEffect(() => initPomodoro(), [])
  return (
    <div className="area-group widget widget-pomodoro" id="pomodoroWidget">
      <div className="widget-head">
        <div>
          <p className="pomo-eyebrow">STUDY</p>
          <h3>Focus Timer</h3>
        </div>
        <span className="pomo-mode-badge" id="pomoModeBadge">
          Focus
        </span>
      </div>

      {/* Default / Custom toggle */}
      <div className="pomo-toggle-row">
        <div className="pomo-toggle" id="pomoToggle">
          <button type="button" className="is-active" data-mode="default">
            Default (25m)
          </button>
          <button type="button" data-mode="custom">
            Custom
          </button>
        </div>
      </div>

      {/* Custom time inputs (hidden by default) */}
      <div className="pomo-custom-row" id="pomoCustomRow" hidden>
        <label>
          Focus{" "}
          <input
            type="number"
            id="pomoFocusInput"
            defaultValue="25"
            min="1"
            max="120"
          />{" "}
          <span className="pomo-unit">min</span>
        </label>
        <label>
          Break{" "}
          <input
            type="number"
            id="pomoBreakInput"
            defaultValue="5"
            min="1"
            max="60"
          />{" "}
          <span className="pomo-unit">min</span>
        </label>
        <button className="pomo-set-btn" id="pomoSetBtn">
          Set
        </button>
      </div>

      {/* Circular timer display */}
      <div className="pomo-ring-wrap" id="pomoRingWrap">
        <svg className="pomo-ring-svg" viewBox="0 0 200 200">
          <defs>
            <linearGradient id="pomoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#7c6ffa" />
              <stop offset="100%" stopColor="#d8f34e" />
            </linearGradient>
          </defs>
          <circle className="pomo-ring-track" cx="100" cy="100" r="88" />
          <circle
            className="pomo-ring-progress"
            id="pomoRingProgress"
            cx="100"
            cy="100"
            r="88"
          />
        </svg>
        <div className="pomo-time" id="pomoTime">
          25:00
        </div>
      </div>

      {/* Session dots */}
      <div className="pomo-session-dots" id="pomoSessionDots">
        <span className="pomo-dot"></span>
        <span className="pomo-dot"></span>
        <span className="pomo-dot"></span>
        <span className="pomo-dot"></span>
      </div>

      {/* Controls */}
      <div className="pomo-controls">
        <button
          className="pomo-ctrl-btn"
          id="pomoResetBtn"
          aria-label="Reset timer"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="1 4 1 10 7 10" />
            <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" />
          </svg>
        </button>
        <button className="pomo-start-btn" id="pomoStartBtn">
          Start
        </button>
        <button
          className="pomo-ctrl-btn"
          id="pomoSkipBtn"
          aria-label="Skip to next session"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polygon points="5 4 15 12 5 20 5 4" />
            <line x1="19" y1="5" x2="19" y2="19" />
          </svg>
        </button>
      </div>

      {/* Session counter */}
      <p className="pomo-session-label" id="pomoSessionLabel">
        Session 1 of 4
      </p>
    </div>
  )
}
