import { initAuth } from "../../js/auth.js"
import { Brand } from "../Session"

export const initialize = [initAuth]

export default function ForgotPassword() {
  return (
    <>
      <div className="auth-shell">
        {/* LEFT — illustration panel */}
        <aside className="auth-panel">
          <div className="auth-panel-top">
            <a href="login.html" className="auth-back-link">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path
                  d="M13 8H3M7 4L3 8l4 4"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              Back to log in
            </a>
            <Brand />
          </div>

          <div className="auth-panel-copy">
            <h2>
              Locked out
              <br />
              happens to everyone.
            </h2>
            <p>
              Verify your email and you'll be back to your task board in under a
              minute — no new account needed.
            </p>
          </div>

          <div className="auth-mock" aria-hidden="true">
            <div className="auth-mock-card auth-mock-hero">
              <p className="mock-label">Task Progress</p>
              <div className="auth-mock-bar b1">
                <span></span>
              </div>
              <div className="auth-mock-bar b2">
                <span></span>
              </div>
            </div>
            <div className="auth-mock-card">
              <div className="auth-mock-list">
                <div className="auth-mock-list-item">
                  <span className="auth-mock-dot lime"></span>Everything stays
                  exactly as you left it
                </div>
                <div className="auth-mock-list-item">
                  <span className="auth-mock-dot purple"></span>Your tasks and
                  progress are safe
                </div>
              </div>
            </div>
          </div>

          <p className="auth-panel-quote">
            <strong>"Reset my password in like 30 seconds."</strong> — a Cadence
            student
          </p>
        </aside>

        {/* RIGHT — auth form */}
        <section className="auth-form-side">
          <div className="auth-card">
            {/* ---- Step 1: verify email ---- */}
            <form id="forgotStep1" noValidate>
              <div className="auth-card-head">
                <h1>Reset your password</h1>
                <p>
                  Enter the email on your account and we'll verify it's you.
                </p>
              </div>

              <div id="forgotBanner1" className="auth-banner" hidden></div>

              <div className="auth-field">
                <label htmlFor="forgotEmail">Email</label>
                <input
                  type="email"
                  id="forgotEmail"
                  className="auth-input"
                  placeholder="you@school.edu"
                  autoComplete="email"
                  required
                />
                <span id="forgotEmailError" className="auth-field-error"></span>
              </div>

              <div className="auth-captcha">
                <div className="auth-captcha-row">
                  <div
                    id="forgotCaptchaCode1"
                    className="auth-captcha-code"
                  ></div>
                  <button
                    type="button"
                    id="forgotCaptchaRefresh1"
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
                  id="forgotCaptchaInput1"
                  className="auth-input"
                  placeholder="Enter the code above"
                  autoComplete="off"
                  required
                />
                <span
                  id="forgotCaptchaError1"
                  className="auth-field-error"
                ></span>
              </div>

              <button type="submit" className="btn btn-primary auth-submit">
                Continue
              </button>
            </form>

            {/* ---- Step 2: set new password ---- */}
            <form id="forgotStep2" noValidate hidden>
              <div className="auth-card-head">
                <h1>Set a new password</h1>
                <p>Choose something you haven't used before.</p>
              </div>

              <div id="forgotBanner2" className="auth-banner" hidden></div>

              <div className="auth-field">
                <label htmlFor="forgotNewPassword">New password</label>
                <div className="auth-input-wrap">
                  <input
                    type="password"
                    id="forgotNewPassword"
                    className="auth-input has-icon-right"
                    placeholder="At least 8 characters"
                    autoComplete="new-password"
                    required
                  />
                  <button
                    type="button"
                    id="forgotPasswordToggle"
                    className="auth-input-icon-btn"
                    aria-label="Show password"
                  ></button>
                </div>
                <div id="forgotStrengthBars" className="auth-strength">
                  <span className="auth-strength-bar"></span>
                  <span className="auth-strength-bar"></span>
                  <span className="auth-strength-bar"></span>
                </div>
                <span
                  id="forgotStrengthLabel"
                  className="auth-strength-label"
                ></span>
                <span
                  id="forgotNewPasswordError"
                  className="auth-field-error"
                ></span>
              </div>

              <div className="auth-field">
                <label htmlFor="forgotConfirmPassword">
                  Confirm new password
                </label>
                <div className="auth-input-wrap">
                  <input
                    type="password"
                    id="forgotConfirmPassword"
                    className="auth-input has-icon-right"
                    placeholder="Re-enter your new password"
                    autoComplete="new-password"
                    required
                  />
                  <button
                    type="button"
                    id="forgotConfirmToggle"
                    className="auth-input-icon-btn"
                    aria-label="Show password"
                  ></button>
                </div>
                <span
                  id="forgotConfirmPasswordError"
                  className="auth-field-error"
                ></span>
              </div>

              <button type="submit" className="btn btn-primary auth-submit">
                Reset password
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
