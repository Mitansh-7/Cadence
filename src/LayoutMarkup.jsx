import { Icon } from "./Icon"
import { SidebarLink } from "./SidebarLink"

export function DashboardSidebar({ open, closeOnLink }) {
  return (
    <aside
      className={open ? "sidebar is-open" : "sidebar"}
      onClick={closeOnLink}
    >
      <div className="sidebar-header">
        <a href="dashboard.html" className="brand" aria-label="Cadence home">
          <span className="brand-mark" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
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
      </div>

      <p className="sidebar-section-title">Main Tools</p>
      <nav className="sidebar-nav" aria-label="Primary">
        <SidebarLink href="dashboard.html">
          <Icon name="home" className="nav-icon" /> Home
        </SidebarLink>
        <SidebarLink href="analytics.html">
          <Icon name="bar-chart-3" className="nav-icon" /> Analytics
        </SidebarLink>
        <SidebarLink href="my-tasks.html">
          <Icon name="list-checks" className="nav-icon" /> My Tasks
        </SidebarLink>
        <SidebarLink href="schedule.html">
          <Icon name="calendar-days" className="nav-icon" /> Schedule
        </SidebarLink>
        <SidebarLink href="notes.html">
          <Icon name="notebook-pen" className="nav-icon" /> Notes
        </SidebarLink>
      </nav>

      <div className="sidebar-divider"></div>

      <nav className="sidebar-secondary" aria-label="Communication">
        <a href="#" className="sidebar-nav-link">
          <Icon name="message-circle" className="nav-icon" /> Chat
          <span className="nav-badge">5</span>
        </a>
        <a href="#" className="sidebar-nav-link">
          <Icon name="users" className="nav-icon" /> Meetings
          <span className="nav-badge">3</span>
        </a>
      </nav>

      <div className="sidebar-spacer"></div>

      <div className="sidebar-promo">
        <div className="sidebar-promo-icon">
          <Icon name="life-buoy" />
        </div>
        <h4>Support</h4>
        <p>Stuck on something? Our team can help you get back on track.</p>
        <a href="contact.html" className="sidebar-promo-btn">
          Go to Support
        </a>
      </div>
    </aside>
  )
}

export function DashboardFooter() {
  return (
    <footer className="dashboard-footer">
      <p>
        &copy; <span>{new Date().getFullYear()}</span> Cadence. All rights
        reserved.
      </p>
      <nav className="dashboard-footer-links" aria-label="Footer">
        <a href="about.html">About Us</a>
        <a href="contact.html">Contact Us</a>
        <a href="privacy-policy.html">Privacy Policy</a>
        <a href="terms-and-conditions.html">Terms &amp; Conditions</a>
      </nav>
      <div className="dashboard-footer-social">
        <a href="#" aria-label="Cadence on Twitter / X">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none">
            <path
              d="M18 3h3l-7.5 8.6L22 21h-6.6l-5.2-6.4L4 21H1l8-9.2L2 3h6.8l4.7 5.8L18 3z"
              fill="currentColor"
            />
          </svg>
        </a>
        <a href="#" aria-label="Cadence on Instagram">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none">
            <rect
              x="3"
              y="3"
              width="18"
              height="18"
              rx="5"
              stroke="currentColor"
              strokeWidth="1.6"
            />
            <circle
              cx="12"
              cy="12"
              r="4"
              stroke="currentColor"
              strokeWidth="1.6"
            />
          </svg>
        </a>
      </div>
    </footer>
  )
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <a href="home.html" className="brand" aria-label="Cadence home">
            <span className="brand-mark" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 20 20" fill="none">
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
          <p>A calmer way to manage coursework.</p>
        </div>

        <nav className="footer-col" aria-label="Company">
          <h4>Company</h4>
          <ul>
            <li>
              <a href="about.html">About Us</a>
            </li>
            <li>
              <a href="contact.html">Contact Us</a>
            </li>
          </ul>
        </nav>

        <nav className="footer-col" aria-label="Legal">
          <h4>Legal</h4>
          <ul>
            <li>
              <a href="privacy-policy.html">Privacy Policy</a>
            </li>
            <li>
              <a href="terms-and-conditions.html">Terms &amp; Conditions</a>
            </li>
          </ul>
        </nav>

        <div className="footer-col">
          <h4>Follow</h4>
          <div className="social-links">
            <a href="#" aria-label="Cadence on Twitter / X">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <path
                  d="M18 3h3l-7.5 8.6L22 21h-6.6l-5.2-6.4L4 21H1l8-9.2L2 3h6.8l4.7 5.8L18 3z"
                  fill="currentColor"
                />
              </svg>
            </a>
            <a href="#" aria-label="Cadence on Instagram">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <rect
                  x="3"
                  y="3"
                  width="18"
                  height="18"
                  rx="5"
                  stroke="currentColor"
                  strokeWidth="1.6"
                />
                <circle
                  cx="12"
                  cy="12"
                  r="4"
                  stroke="currentColor"
                  strokeWidth="1.6"
                />
                <circle cx="17.5" cy="6.5" r="1.2" fill="currentColor" />
              </svg>
            </a>
            <a href="#" aria-label="Cadence on LinkedIn">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <rect
                  x="3"
                  y="3"
                  width="18"
                  height="18"
                  rx="3"
                  stroke="currentColor"
                  strokeWidth="1.6"
                />
                <path
                  d="M7.5 10v7M7.5 7.2v.1M11 17v-4.2c0-1.5 1-2.5 2.3-2.5S15.5 11.3 15.5 12.8V17"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
              </svg>
            </a>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <p>
          &copy; <span>{new Date().getFullYear()}</span> Cadence. All rights
          reserved.
        </p>
      </div>
    </footer>
  )
}
