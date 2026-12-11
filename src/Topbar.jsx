import { SidebarToggle, TopbarAvatar } from "./DashboardLayout"
import { Icon } from "./Icon"
import { LogoutButton } from "./Session"

export function Topbar({
  greeting,
  searchId,
  placeholder = "What do you want to find?",
  onSearch,
}) {
  return (
    <div className="dashboard-topbar">
      <p className="topbar-greeting">{greeting}</p>
      <div className="topbar-search">
        <svg className="topbar-search-icon" viewBox="0 0 20 20" fill="none">
          <circle
            cx="9"
            cy="9"
            r="6.5"
            stroke="currentColor"
            strokeWidth="1.6"
          />
          <path
            d="M18 18l-4-4"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
        <input
          type="search"
          id={searchId}
          placeholder={placeholder}
          autoComplete="off"
          aria-label={placeholder}
          disabled={!onSearch}
          onChange={(event) => onSearch?.(event.target.value)}
        />
      </div>
      <div className="topbar-actions">
        <SidebarToggle />
        <button
          type="button"
          className="topbar-icon-btn"
          aria-label="Notifications"
        >
          <Icon name="bell" />
        </button>
        <TopbarAvatar />
        <LogoutButton className="topbar-icon-btn" aria-label="Log out">
          <Icon name="log-out" />
        </LogoutButton>
      </div>
    </div>
  )
}
