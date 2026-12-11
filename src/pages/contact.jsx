import { useState } from "react"
import { CadenceAuth } from "../../js/auth.js"
import { SiteHeader } from "../SiteHeader"
import { SiteFooter } from "../LayoutMarkup"
import { Icon } from "../Icon"

export default function Contact() {
  const [errors, setErrors] = useState({})
  const [banner, setBanner] = useState(null)

  function submit(event) {
    event.preventDefault()
    const form = event.currentTarget
    const fields = new FormData(form)
    const name = fields.get("name").trim()
    const email = fields.get("email").trim()
    const subject = fields.get("subject")
    const message = fields.get("message").trim()
    const next = {}
    if (name.length < 2) next.name = "Enter your full name."
    if (!CadenceAuth.isValidEmail(email))
      next.email = "Enter a valid email address."
    if (!subject) next.subject = "Choose a topic."
    if (message.length < 10)
      next.message = "Give us a few more details (10+ characters)."
    setErrors(next)
    setBanner(null)
    if (Object.keys(next).length) return

    try {
      const key = "cadence_contact_messages"
      const existing = JSON.parse(localStorage.getItem(key) || "[]")
      existing.push({
        name,
        email,
        subject,
        message,
        submittedAt: new Date().toISOString(),
      })
      localStorage.setItem(key, JSON.stringify(existing))
      setBanner({
        type: "success",
        message:
          "Thanks, " +
          name.split(" ")[0] +
          " — your message was saved on this device.",
      })
      form.reset()
    } catch {
      setBanner({
        type: "error",
        message: "Your browser couldn't save this message. Please try again.",
      })
    }
  }

  return (
    <>
      {/* NAVBAR */}
      <SiteHeader />

      <main id="main">
        {/* PAGE HERO */}
        <section className="page-hero">
          <div className="page-hero-inner">
            <p className="eyebrow">
              <span className="eyebrow-dot"></span>Get in touch
            </p>
            <h1>We'd like to hear from you</h1>
            <p>
              Question, bug report, or just feedback on the dashboard — send it
              over and we'll get back to you.
            </p>
          </div>
        </section>

        {/* CONTACT GRID */}
        <section className="contact-section">
          <div className="contact-grid">
            {/* Info column */}
            <div>
              <div className="contact-info-card">
                <div className="contact-info-icon">
                  <Icon name="mail" />
                </div>
                <h3>Email us</h3>
                <p>
                  For general questions or support:{" "}
                  <a href="mailto:hello@cadence.app">hello@cadence.app</a>
                </p>
              </div>
              <div className="contact-info-card">
                <div className="contact-info-icon">
                  <Icon name="clock" />
                </div>
                <h3>Response time</h3>
                <p>
                  We typically reply within 1–2 business days. This is a student
                  project, so weekends may be quieter.
                </p>
              </div>
              <div className="contact-info-card">
                <div className="contact-info-icon">
                  <Icon name="life-buoy" />
                </div>
                <h3>Already a user?</h3>
                <p>
                  For account issues, use the Support link in your dashboard
                  sidebar — it'll get you here faster with your context
                  attached.
                </p>
              </div>
            </div>

            {/* Form column */}
            <div className="contact-form-card">
              <h2>Send a message</h2>
              <p>Fields marked with an asterisk are required.</p>

              <div
                id="contactBanner"
                className={"auth-banner " + (banner?.type || "")}
                hidden={!banner}
                role="status"
              >
                {banner?.message}
              </div>

              <form id="contactForm" onSubmit={submit} noValidate>
                <div className="contact-form-row">
                  <div className="auth-field">
                    <label htmlFor="contactName">Full name *</label>
                    <input
                      type="text"
                      id="contactName"
                      name="name"
                      className="auth-input"
                      placeholder="Jordan Avery"
                      autoComplete="name"
                      required
                    />
                    <span id="contactNameError" className="auth-field-error">
                      {errors.name}
                    </span>
                  </div>
                  <div className="auth-field">
                    <label htmlFor="contactEmail">Email *</label>
                    <input
                      type="email"
                      id="contactEmail"
                      name="email"
                      className="auth-input"
                      placeholder="you@school.edu"
                      autoComplete="email"
                      required
                    />
                    <span id="contactEmailError" className="auth-field-error">
                      {errors.email}
                    </span>
                  </div>
                </div>

                <div className="auth-field">
                  <label htmlFor="contactSubject">Subject *</label>
                  <select
                    id="contactSubject"
                    name="subject"
                    className="auth-input"
                    required
                    defaultValue=""
                  >
                    <option value="" disabled>
                      Choose a topic
                    </option>
                    <option value="Bug report">Bug report</option>
                    <option value="Feature request">Feature request</option>
                    <option value="Account help">Account help</option>
                    <option value="Feedback">General feedback</option>
                    <option value="Other">Other</option>
                  </select>
                  <span id="contactSubjectError" className="auth-field-error">
                    {errors.subject}
                  </span>
                </div>

                <div className="auth-field">
                  <label htmlFor="contactMessage">Message *</label>
                  <textarea
                    id="contactMessage"
                    name="message"
                    className="auth-input"
                    rows="5"
                    placeholder="What's going on?"
                    required
                  ></textarea>
                  <span id="contactMessageError" className="auth-field-error">
                    {errors.message}
                  </span>
                </div>

                <button
                  type="submit"
                  className="btn btn-primary auth-submit"
                  style={{ width: "auto" }}
                >
                  Send message
                </button>
              </form>
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <SiteFooter />
    </>
  )
}
