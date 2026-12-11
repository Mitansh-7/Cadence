export function SidebarLink({ href, children }) {
  const active = window.location.pathname.endsWith("/" + href)
  return (
    <a
      href={href}
      className={active ? "sidebar-nav-link is-active" : "sidebar-nav-link"}
      aria-current={active ? "page" : undefined}
    >
      {children}
    </a>
  )
}
