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
