import { initAuth } from "../../js/auth.js"
import { Brand } from "../Session"

export const initialize = [initAuth]

export default function Login() {
  return (
    <>
      <div className="auth-shell">
        {/* LEFT — illustration panel */}
        <aside className="auth-panel">
          <div className="auth-panel-top">
            <a href="home.html" className="auth-back-link">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path
                  d="M13 8H3M7 4L3 8l4 4"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              Back to home
            </a>
            <Brand />
          </div>

          <div className="auth-panel-copy">
            <h2>
              Every deadline,
              <br />
              one clear view.
            </h2>
            <p>
              Log back in to see exactly what's due today, what's slipping, and
              what you can leave for later.
            </p>
          </div>

          <div className="auth-mock" aria-hidden="true">
            <div className="auth-mock-row">
              <div className="auth-mock-card auth-mock-hero">
                <p className="mock-label">Due Today</p>
                <div className="auth-mock-bar b1">
                  <span></span>
                </div>
                <div className="auth-mock-bar b2">
                  <span></span>
                </div>
              </div>
              <div className="auth-mock-card auth-mock-ring">
                <div
                  className="ring"
                  style={{ "--val": "72", "--c": "#7c6ffa" }}
                >
                  72%
                </div>
              </div>
            </div>
            <div className="auth-mock-card">
              <div className="auth-mock-list">
                <div className="auth-mock-list-item">
                  <span className="auth-mock-dot lime"></span>Essay draft — due
                  Friday
                </div>
                <div className="auth-mock-list-item">
                  <span className="auth-mock-dot orange"></span>Lab report — due
                  Monday
                </div>
                <div className="auth-mock-list-item">
                  <span className="auth-mock-dot purple"></span>Group wireframes
                  — due Wed
                </div>
              </div>
            </div>
          </div>

          <p className="auth-panel-quote">
            <strong>"I finally stopped missing submission windows."</strong> — a
            Cadence student
          </p>
        </aside>

        {/* RIGHT — auth form */}
        <section className="auth-form-side">
          <div className="auth-card">
            <div className="auth-card-head">
              <h1>Welcome back</h1>
              <p>
                New to Cadence? <a href="register.html">Create an account</a>
              </p>
            </div>

            <div id="loginBanner" className="auth-banner" hidden></div>

            <form id="loginForm" noValidate>
              <div className="auth-field">
                <label htmlFor="loginEmail">Email</label>
                <input
                  type="email"
                  id="loginEmail"
                  className="auth-input"
                  placeholder="you@school.edu"
                  autoComplete="email"
                  required
                />
                <span id="loginEmailError" className="auth-field-error"></span>
              </div>

              <div className="auth-field">
                <label htmlFor="loginPassword">Password</label>
                <div className="auth-input-wrap">
                  <input
                    type="password"
                    id="loginPassword"
                    className="auth-input has-icon-right"
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    required
                  />
                  <button
                    type="button"
                    id="loginPasswordToggle"
                    className="auth-input-icon-btn"
                    aria-label="Show password"
                  ></button>
                </div>
                <span
                  id="loginPasswordError"
                  className="auth-field-error"
                ></span>
              </div>

              <div className="auth-row-between">
                <label className="auth-checkbox">
                  <input type="checkbox" id="loginRemember" />
                  Remember me
                </label>
                <a href="forgot-password.html" className="auth-link">
                  Forgot password?
                </a>
              </div>

              <div className="auth-captcha">
                <div className="auth-captcha-row">
                  <div
                    id="loginCaptchaCode"
                    className="auth-captcha-code"
                  ></div>
                  <button
                    type="button"
                    id="loginCaptchaRefresh"
                    className="auth-captcha-refresh"
                    aria-label="Get a new code"
                  >
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                      <path
                        d="M13.5 8a5.5 5.5 0 11-1.6-3.9M13.5 2.5v3h-3"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </button>
                </div>
                <input
                  type="text"
                  id="loginCaptchaInput"
                  className="auth-input"
                  placeholder="Enter the code above"
                  autoComplete="off"
                  required
                />
                <span
                  id="loginCaptchaError"
                  className="auth-field-error"
                ></span>
              </div>

              <button type="submit" className="btn btn-primary auth-submit">
                Log in
              </button>
            </form>
          </div>
        </section>

        {/* COMPACT FOOTER */}
        <footer className="auth-footer">
          <p>
            &copy; <span>{new Date().getFullYear()}</span> Cadence. All rights
            reserved.
          </p>
          <nav className="auth-footer-links" aria-label="Footer">
            <a href="about.html">About Us</a>
            <a href="contact.html">Contact Us</a>
            <a href="privacy-policy.html">Privacy Policy</a>
            <a href="terms-and-conditions.html">Terms &amp; Conditions</a>
          </nav>
          <div className="auth-footer-social">
            <a href="#" aria-label="Cadence on Twitter / X">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                <path
                  d="M18 3h3l-7.5 8.6L22 21h-6.6l-5.2-6.4L4 21H1l8-9.2L2 3h6.8l4.7 5.8L18 3z"
                  fill="currentColor"
                />
              </svg>
            </a>
            <a href="#" aria-label="Cadence on Instagram">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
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
      </div>
    </>
  )
}
