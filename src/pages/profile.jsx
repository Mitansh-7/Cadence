import {
  DashboardLayout,
  SidebarToggle,
  TopbarAvatar,
} from "../DashboardLayout"
import { LogoutButton } from "../Session"
import { initProfile } from "../../js/profile.js"
import { Icon } from "../Icon"

export const initialize = [initProfile]

export default function Profile() {
  return (
    <>
      <DashboardLayout>
        <div className="dashboard-topbar">
          <p className="topbar-greeting">Account settings</p>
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
              placeholder="What do you want to find?"
              autoComplete="off"
              disabled
            />
          </div>
          <div className="topbar-actions">
            <SidebarToggle />
            <button className="topbar-icon-btn" aria-label="Notifications">
              <Icon name="bell" />
            </button>
            <TopbarAvatar />
            <LogoutButton className="topbar-icon-btn" aria-label="Log out">
              <Icon name="log-out" />
            </LogoutButton>
          </div>
        </div>

        <h1 className="dashboard-title">Profile</h1>

        <div className="profile-grid">
          {/* Profile details */}
          <div className="widget">
            <div className="widget-head">
              <h3>Personal details</h3>
            </div>

            <div className="profile-avatar-row">
              <div className="profile-avatar" id="profileAvatarWrap">
                <span id="profileAvatarFallback">ST</span>
                <img id="profileAvatarImg" alt="" hidden />
                <button
                  type="button"
                  className="profile-avatar-upload-btn"
                  id="profileAvatarUploadBtn"
                  aria-label="Change profile photo"
                >
                  <Icon name="camera" width="13" height="13" />
                </button>
                <input
                  type="file"
                  id="profileAvatarInput"
                  accept="image/*"
                  hidden
                />
              </div>
              <div>
                <p className="profile-meta-name" id="profileDisplayName">
                  Student
                </p>
                <p className="profile-meta-since" id="profileMemberSince">
                  Member since —
                </p>
              </div>
            </div>

            <div id="profileBanner" className="auth-banner" hidden></div>

            <form id="profileForm" noValidate>
              <div className="modal-field">
                <label htmlFor="profileName">Full name</label>
                <input
                  type="text"
                  id="profileName"
                  className="auth-input"
                  required
                />
                <span id="profileNameError" className="auth-field-error"></span>
              </div>
              <div className="modal-field">
                <label htmlFor="profileEmail">Email</label>
                <input
                  type="email"
                  id="profileEmail"
                  className="auth-input"
                  required
                />
                <span
                  id="profileEmailError"
                  className="auth-field-error"
                ></span>
              </div>
              <button type="submit" className="btn btn-primary">
                Save changes
              </button>
            </form>

            <div className="profile-footer-actions">
              <span style={{ fontSize: "12.5px", color: "var(--text-muted)" }}>
                Signed in on this device
              </span>
              <LogoutButton type="button" className="profile-logout-link">
                <Icon name="log-out" width="14" height="14" /> Log out
              </LogoutButton>
            </div>
          </div>

          {/* Change password */}
          <div className="widget">
            <div className="widget-head">
              <h3>Change password</h3>
            </div>

            <div id="passwordBanner" className="auth-banner" hidden></div>

            <form id="passwordForm" noValidate>
              <div className="modal-field">
                <label htmlFor="currentPassword">Current password</label>
                <div className="auth-input-wrap">
                  <input
                    type="password"
                    id="currentPassword"
                    className="auth-input has-icon-right"
                    autoComplete="current-password"
                    required
                  />
                  <button
                    type="button"
                    id="currentPasswordToggle"
                    className="auth-input-icon-btn"
                    aria-label="Show password"
                  ></button>
                </div>
                <span
                  id="currentPasswordError"
                  className="auth-field-error"
                ></span>
              </div>

              <div className="modal-field">
                <label htmlFor="newPassword">New password</label>
                <div className="auth-input-wrap">
                  <input
                    type="password"
                    id="newPassword"
                    className="auth-input has-icon-right"
                    placeholder="At least 8 characters"
                    autoComplete="new-password"
                    required
                  />
                  <button
                    type="button"
                    id="newPasswordToggle"
                    className="auth-input-icon-btn"
                    aria-label="Show password"
                  ></button>
                </div>
                <div id="newPasswordStrengthBars" className="auth-strength">
                  <span className="auth-strength-bar"></span>
                  <span className="auth-strength-bar"></span>
                  <span className="auth-strength-bar"></span>
                </div>
                <span
                  id="newPasswordStrengthLabel"
                  className="auth-strength-label"
                ></span>
                <span id="newPasswordError" className="auth-field-error"></span>
              </div>

              <div className="modal-field">
                <label htmlFor="confirmNewPassword">Confirm new password</label>
                <div className="auth-input-wrap">
                  <input
                    type="password"
                    id="confirmNewPassword"
                    className="auth-input has-icon-right"
                    autoComplete="new-password"
                    required
                  />
                  <button
                    type="button"
                    id="confirmNewPasswordToggle"
                    className="auth-input-icon-btn"
                    aria-label="Show password"
                  ></button>
                </div>
                <span
                  id="confirmNewPasswordError"
                  className="auth-field-error"
                ></span>
              </div>

              <button type="submit" className="btn btn-primary">
                Update password
              </button>
            </form>
          </div>
        </div>

        {/* Personal task stats */}
        <p className="widget-subheading" style={{ marginTop: "28px" }}>
          Your stats
        </p>
        <div className="stats-grid">
          <div className="widget" style={{ textAlign: "center" }}>
            <div className="widget-chip-icon" style={{ margin: "0 auto 10px" }}>
              <Icon name="list-checks" />
            </div>
            <p className="widget-chip-value" id="profileStatTotal">
              0
            </p>
            <p className="widget-chip-label">Total tasks</p>
          </div>
          <div className="widget" style={{ textAlign: "center" }}>
            <div className="widget-chip-icon" style={{ margin: "0 auto 10px" }}>
              <Icon name="check-circle-2" />
            </div>
            <p className="widget-chip-value" id="profileStatCompleted">
              0
            </p>
            <p className="widget-chip-label">Completed</p>
          </div>
          <div className="widget" style={{ textAlign: "center" }}>
            <div className="widget-chip-icon" style={{ margin: "0 auto 10px" }}>
              <Icon name="hourglass" />
            </div>
            <p className="widget-chip-value" id="profileStatPending">
              0
            </p>
            <p className="widget-chip-label">Pending</p>
          </div>
          <div className="widget" style={{ textAlign: "center" }}>
            <div className="widget-chip-icon" style={{ margin: "0 auto 10px" }}>
              <Icon name="alarm-clock" />
            </div>
            <p className="widget-chip-value" id="profileStatDueToday">
              0
            </p>
            <p className="widget-chip-label">Due today</p>
          </div>
          <div className="widget" style={{ textAlign: "center" }}>
            <div className="widget-chip-icon" style={{ margin: "0 auto 10px" }}>
              <Icon name="trending-up" />
            </div>
            <p className="widget-chip-value" id="profileStatCompletion">
              0%
            </p>
            <p className="widget-chip-label">Completion rate</p>
          </div>
        </div>
      </DashboardLayout>
    </>
  )
}
