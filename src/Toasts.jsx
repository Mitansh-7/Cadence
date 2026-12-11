import { useEffect, useRef, useState } from "react"
import { showToast } from "../js/toast.js"

export function Toasts() {
  const [toasts, setToasts] = useState([])
  const sequence = useRef(0)

  useEffect(() => {
    const timers = new Set()
    function receive({ detail }) {
      const { message, type, duration } = detail
      const id = sequence.current++
      setToasts((current) => [
        ...current,
        { id, message, type, leaving: false },
      ])
      const timer = setTimeout(() => {
        timers.delete(timer)
        setToasts((current) =>
          current.map((toast) =>
            toast.id === id ? { ...toast, leaving: true } : toast,
          ),
        )
      }, duration)
      timers.add(timer)
    }
    window.addEventListener("cadence:toast", receive)
    const raw = sessionStorage.getItem("cadence_flash")
    if (raw) {
      sessionStorage.removeItem("cadence_flash")
      try {
        const { message, type } = JSON.parse(raw)
        if (message) showToast(message, type)
      } catch (error) {
        console.error("Cadence: failed to parse flash message", error)
      }
    }
    return () => {
      window.removeEventListener("cadence:toast", receive)
      timers.forEach((timer) => clearTimeout(timer))
    }
  }, [])

  return (
    <div className="toast-container" aria-live="polite">
      {toasts.map(({ id, message, type, leaving }) => (
        <div
          key={id}
          className={[
            "toast",
            type === "error" && "error",
            leaving && "is-leaving",
          ]
            .filter(Boolean)
            .join(" ")}
          onAnimationEnd={() => {
            if (leaving)
              setToasts((current) => current.filter((toast) => toast.id !== id))
          }}
        >
          {message}
        </div>
      ))}
    </div>
  )
}
