import { useEffect, useState } from "react"
import { CadenceAuth } from "../js/auth.js"
import { CadenceDB } from "../js/storage.js"

export function useSession() {
  const [session, setSession] = useState(CadenceDB.getSession)
  useEffect(() => {
    const update = () => setSession(CadenceDB.getSession())
    window.addEventListener("cadence:profileChanged", update)
    window.addEventListener("storage", update)
    return () => {
      window.removeEventListener("cadence:profileChanged", update)
      window.removeEventListener("storage", update)
    }
  }, [])
  return session
}

export function Brand({ size = 20 }) {
  const session = useSession()
  return (
    <a
      href={session ? "dashboard.html" : "home.html"}
      className="brand"
      aria-label="Cadence home"
    >
      <span className="brand-mark" aria-hidden="true">
        <svg width={size} height={size} viewBox="0 0 20 20" fill="none">
          <path
            d="M2 14L7 4L10 11L13 6L18 14"
            stroke="#D8F34E"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <span className="brand-name">Cadence</span>
    </a>
  )
}

export function LogoutButton(props) {
  return (
    <button {...props} type="button" onClick={() => CadenceAuth.logout()} />
  )
}
