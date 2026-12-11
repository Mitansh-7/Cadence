import { useState } from "react"
import { Brand, LogoutButton, useSession } from "./Session"

export function SiteHeader() {
  const [open, setOpen] = useState(false)
  const session = useSession()
  const page = window.location.pathname.split("/").pop()
  const home = page === "home.html" ? "" : "home.html"

  return (
    <header className="site-header" id="siteHeader">
      <nav className="navbar" aria-label="Primary">
        <Brand />
        <button
          className="nav-toggle"
          id="navToggle"
          type="button"
          aria-expanded={open}
          aria-controls="navMenu"
          aria-label="Toggle navigation menu"
          onClick={() => setOpen((value) => !value)}
        >
          <span></span>
          <span></span>
          <span></span>
        </button>
        <div className={open ? "nav-menu open" : "nav-menu"} id="navMenu">
          <ul
            className="nav-links"
            onClick={(event) => {
              if (event.target.closest("a")) setOpen(false)
            }}
          >
            <li>
              <a href={home + "#features"}>Features</a>
            </li>
            <li>
              <a href={home + "#how-it-works"}>How it works</a>
            </li>
            <li>
              <a
                href="about.html"
                className={page === "about.html" ? "is-active" : undefined}
              >
                About
              </a>
            </li>
            <li>
              <a
                href="contact.html"
                className={page === "contact.html" ? "is-active" : undefined}
              >
                Contact
              </a>
            </li>
          </ul>
          <div className="nav-actions">
            {session ? (
              <>
                <a href="dashboard.html" className="btn btn-ghost">
                  Dashboard
                </a>
                <LogoutButton className="btn btn-primary">Log out</LogoutButton>
              </>
            ) : (
              <>
                <a href="login.html" className="btn btn-ghost">
                  Log in
                </a>
                <a href="register.html" className="btn btn-primary">
                  Get started
                </a>
              </>
            )}
          </div>
        </div>
      </nav>
    </header>
  )
}
