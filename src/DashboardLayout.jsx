import { createContext, useContext, useState } from "react"
import { DashboardFooter, DashboardSidebar } from "./LayoutMarkup"
import { Icon } from "./Icon"
import { useSession } from "./Session"

const SidebarContext = createContext(null)

export function DashboardLayout({ children }) {
  const [open, setOpen] = useState(false)
  return (
    <SidebarContext.Provider value={{ open, setOpen }}>
      <div className="dashboard-shell">
        <DashboardSidebar
          open={open}
          closeOnLink={(event) => {
            if (event.target.closest("a")) setOpen(false)
          }}
        />
        <main className="dashboard-main">
          {children}
          <DashboardFooter />
        </main>
      </div>
      {open && (
        <div
          className="sidebar-backdrop"
          onClick={() => setOpen(false)}
          aria-hidden="true"
        />
      )}
    </SidebarContext.Provider>
  )
}

export function SidebarToggle() {
  const { open, setOpen } = useContext(SidebarContext)
  return (
    <button
      className="topbar-icon-btn"
      id="sidebarToggle"
      type="button"
      aria-label="Toggle menu"
      aria-expanded={open}
      onClick={() => setOpen((value) => !value)}
    >
      <Icon name="menu" />
    </button>
  )
}

export function TopbarAvatar() {
  const session = useSession()
  const active = window.location.pathname.endsWith("/profile.html")
  return (
    <a
      href="profile.html"
      className={active ? "topbar-avatar is-active" : "topbar-avatar"}
      aria-label="Your profile"
    >
      {session?.avatarDataUrl ? (
        <img src={session.avatarDataUrl} alt={session.name || "Profile"} />
      ) : (
        <span className="topbar-avatar-fallback" id="topbarAvatarFallback">
          {session?.avatarInitials || "U"}
        </span>
      )}
    </a>
  )
}
