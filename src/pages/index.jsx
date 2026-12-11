import { useEffect } from "react"
import { CadenceDB } from "../../js/storage.js"

export default function Splash() {
  useEffect(() => {
    const timer = setTimeout(() => {
      window.location.href = CadenceDB.getSession()
        ? "dashboard.html"
        : "home.html"
    }, 1800)
    return () => clearTimeout(timer)
  }, [])

  return (
    <>
      <div className="loader" role="status" aria-live="polite">
        <div className="brand-mark" aria-hidden="true">
          <svg width="24" height="24" viewBox="0 0 20 20" fill="none">
            <path
              d="M2 14L7 4L10 11L13 6L18 14"
              stroke="#D8F34E"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        <p className="brand-name">Cadence</p>

        <div className="bar-track">
          <div className="bar-fill"></div>
        </div>

        <p className="status-text">
          <span>Getting things ready</span>
          <span className="dots">
            <span>.</span>
            <span>.</span>
            <span>.</span>
          </span>
        </p>
      </div>
    </>
  )
}
