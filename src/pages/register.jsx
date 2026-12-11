import { initAuth } from "../../js/auth.js"
import { Brand } from "../Session"

export const initialize = [initAuth]

export default function Register() {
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
              Set up your
              <br />
              board in a minute.
            </h2>
            <p>
              Add your first assignments, pick a priority, and Cadence sorts the
              rest — free for every student.
            </p>
          </div>

          <div className="auth-mock" aria-hidden="true">
            <div className="auth-mock-card auth-mock-hero">
              <p className="mock-label">Your Tasks</p>
              <div className="auth-mock-bar b1">
                <span></span>
              </div>
              <div className="auth-mock-bar b2">
                <span></span>
              </div>
            </div>
            <div className="auth-mock-row">
              <div className="auth-mock-card auth-mock-ring">
                <div
                  className="ring"
                  style={{ "--val": "45", "--c": "#ff7a45" }}
                >
                  45%
                </div>
              </div>
              <div className="auth-mock-card">
                <div className="auth-mock-list">
                  <div className="auth-mock-list-item">
                    <span className="auth-mock-dot lime"></span>Quiz — Biology
                  </div>
                  <div className="auth-mock-list-item">
                    <span className="auth-mock-dot purple"></span>Reading —
                    History
                  </div>
                </div>
              </div>
            </div>
          </div>

          <p className="auth-panel-quote">
            <strong>"Setup took less time than my morning coffee."</strong> — a
            Cadence student
          </p>
        </aside>

        {/* RIGHT — auth form */}
        <section className="auth-form-side">
          <div className="auth-card">
            <div className="auth-card-head">
              <h1>Create your account</h1>
              <p>
                Already have an account? <a href="login.html">Log in</a>
              </p>
            </div>

            <div id="registerBanner" className="auth-banner" hidden></div>

            <form id="registerForm" noValidate>
              <div className="auth-field">
                <label htmlFor="registerName">Full name</label>
                <input
                  type="text"
                  id="registerName"
                  className="auth-input"
                  placeholder="Jordan Avery"
                  autoComplete="name"
                  required
                />
                <span
                  id="registerNameError"
                  className="auth-field-error"
                ></span>
              </div>

              <div className="auth-field">
                <label htmlFor="registerEmail">Email</label>
                <input
                  type="email"
                  id="registerEmail"
                  className="auth-input"
                  placeholder="you@school.edu"
                  autoComplete="email"
                  required
                />
                <span
                  id="registerEmailError"
                  className="auth-field-error"
                ></span>
              </div>

              <div className="auth-field">
                <label htmlFor="registerPassword">Password</label>
                <div className="auth-input-wrap">
                  <input
                    type="password"
                    id="registerPassword"
                    className="auth-input has-icon-right"
                    placeholder="At least 8 characters"
                    autoComplete="new-password"
                    required
                  />
                  <button
                    type="button"
                    id="registerPasswordToggle"
                    className="auth-input-icon-btn"
                    aria-label="Show password"
                  ></button>
                </div>
                <div id="registerStrengthBars" className="auth-strength">
                  <span className="auth-strength-bar"></span>
                  <span className="auth-strength-bar"></span>
                  <span className="auth-strength-bar"></span>
                </div>
                <span
                  id="registerStrengthLabel"
                  className="auth-strength-label"
                ></span>
                <span
                  id="registerPasswordError"
                  className="auth-field-error"
                ></span>
              </div>

              <div className="auth-field">
                <label htmlFor="registerConfirmPassword">
                  Confirm password
                </label>
                <div className="auth-input-wrap">
                  <input
                    type="password"
                    id="registerConfirmPassword"
                    className="auth-input has-icon-right"
                    placeholder="Re-enter your password"
                    autoComplete="new-password"
                    required
                  />
                  <button
                    type="button"
                    id="registerConfirmToggle"
                    className="auth-input-icon-btn"
                    aria-label="Show password"
                  ></button>
                </div>
                <span
                  id="registerConfirmError"
                  className="auth-field-error"
                ></span>
              </div>

              <div className="auth-captcha">
                <div className="auth-captcha-row">
                  <div
                    id="registerCaptchaCode"
                    className="auth-captcha-code"
                  ></div>
                  <button
                    type="button"
                    id="registerCaptchaRefresh"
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
                  id="registerCaptchaInput"
                  className="auth-input"
                  placeholder="Enter the code above"
                  autoComplete="off"
                  required
                />
                <span
                  id="registerCaptchaError"
                  className="auth-field-error"
                ></span>
              </div>

              <div className="auth-field">
                <label className="auth-checkbox wraps">
                  <input type="checkbox" id="registerTerms" />
                  <span>
                    I agree to the{" "}
                    <a
                      href="terms-and-conditions.html"
                      className="auth-link"
                      target="_blank"
                      rel="noopener"
                    >
                      Terms &amp; Conditions
                    </a>{" "}
                    and{" "}
                    <a
                      href="privacy-policy.html"
                      className="auth-link"
                      target="_blank"
                      rel="noopener"
                    >
                      Privacy Policy
                    </a>
                  </span>
                </label>
                <span
                  id="registerTermsError"
                  className="auth-field-error"
                ></span>
              </div>

              <button type="submit" className="btn btn-primary auth-submit">
                Create account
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
