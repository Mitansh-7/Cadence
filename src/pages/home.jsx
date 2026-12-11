import { Icon } from "../Icon"
import { SiteHeader } from "../SiteHeader"
import { SiteFooter } from "../LayoutMarkup"

export default function Home() {
  return (
    <>
      {/* NAVBAR */}
      <SiteHeader />

      <main id="main">
        {/* HERO */}
        <section className="hero">
          <div className="hero-inner">
            <div className="hero-copy">
              <p className="eyebrow">
                <span className="eyebrow-dot"></span>Built for students juggling
                everything
              </p>
              <h1 className="hero-title">
                Every deadline,
                <br />
                one clear view.
              </h1>
              <p className="hero-sub">
                Cadence turns your scattered assignments, projects and quizzes
                into a single calm dashboard — so nothing slips through the
                cracks between classes.
              </p>
              <div className="hero-cta">
                <a href="register.html" className="btn btn-primary btn-lg">
                  Get started free
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <path
                      d="M3 8h10M9 4l4 4-4 4"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </a>
                <a href="#how-it-works" className="btn btn-outline btn-lg">
                  See how it works
                </a>
              </div>
              <p className="hero-note">
                No install needed. Free for every student, always.
              </p>
            </div>

            <div className="hero-visual" aria-hidden="true">
              <div className="preview-card preview-hero">
                <div className="preview-hero-head">
                  <span>Your Tasks</span>
                  <span className="preview-pill">Continue</span>
                </div>
                <div className="preview-hero-body">
                  <div className="preview-icon">📐</div>
                  <div>
                    <p className="preview-hero-title">
                      Linear Algebra Problem Set
                    </p>
                    <p className="preview-hero-sub">
                      Due tomorrow · 4 of 6 done
                    </p>
                  </div>
                </div>
                <div className="preview-hero-stats">
                  <span>7 subtasks</span>
                  <span>2 files</span>
                  <span>3h left</span>
                </div>
              </div>

              <div className="preview-card preview-ring">
                <p className="preview-ring-label">Task Progress</p>
                <div className="ring-row">
                  <div
                    className="ring"
                    style={{ "--val": "80", "--c": "#ff8a4c" }}
                  >
                    80%
                  </div>
                  <div className="ring-text">
                    <p>Essay draft</p>
                    <span>Due Fri</span>
                  </div>
                </div>
                <div className="ring-row">
                  <div
                    className="ring"
                    style={{ "--val": "34", "--c": "#8b7dff" }}
                  >
                    34%
                  </div>
                  <div className="ring-text">
                    <p>Lab report</p>
                    <span>Due Mon</span>
                  </div>
                </div>
              </div>

              <div className="preview-card preview-cal">
                <div className="preview-cal-head">
                  <span>March</span>
                </div>
                <div className="preview-cal-grid">
                  <span className="muted">M</span>
                  <span className="muted">T</span>
                  <span className="muted">W</span>
                  <span className="muted">T</span>
                  <span className="muted">F</span>
                  <span className="muted">S</span>
                  <span className="muted">S</span>
                  <span></span>
                  <span></span>
                  <span>1</span>
                  <span>2</span>
                  <span>3</span>
                  <span>4</span>
                  <span>5</span>
                  <span>6</span>
                  <span>7</span>
                  <span className="dot-today">8</span>
                  <span>9</span>
                  <span className="dot-task">10</span>
                  <span>11</span>
                  <span>12</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* STATS STRIP */}
        <section className="stats-strip">
          <div className="stats-inner">
            <div className="stat">
              <p className="stat-num">48,200+</p>
              <p className="stat-label">Tasks organized this term</p>
            </div>
            <div className="stat">
              <p className="stat-num">96%</p>
              <p className="stat-label">Deadlines met on time</p>
            </div>
            <div className="stat">
              <p className="stat-num">3.2 hrs</p>
              <p className="stat-label">Average time saved weekly</p>
            </div>
          </div>
        </section>

        {/* FEATURES */}
        <section className="features" id="features">
          <div className="section-head">
            <p className="eyebrow">
              <span className="eyebrow-dot"></span>Everything in one place
            </p>
            <h2>Built around how coursework actually works</h2>
            <p className="section-sub">
              Six views that mirror the way assignments actually pile up — not
              another generic to-do list.
            </p>
          </div>

          <div className="feature-grid">
            <article className="feature-card feature-accent-lime">
              <Icon className="feature-icon" name="list-checks" />
              <h3>Task Progress</h3>
              <p>
                Track every assignment from "not started" to "done," with visual
                progress rings that update as you check off subtasks.
              </p>
            </article>

            <article className="feature-card">
              <Icon className="feature-icon" name="calendar-clock" />
              <h3>Deadline Calendar</h3>
              <p>
                A month view built for students — every due date, quiz and
                submission marked exactly where it falls.
              </p>
            </article>

            <article className="feature-card">
              <Icon className="feature-icon" name="flame" />
              <h3>High Priority Tasks</h3>
              <p>
                Surface what actually needs your attention today, ranked by
                deadline and weight, not just the order you typed it in.
              </p>
            </article>

            <article className="feature-card">
              <Icon className="feature-icon" name="bar-chart-3" />
              <h3>Productivity Analytics</h3>
              <p>
                See your completion trend week over week, and spot the days you
                tend to fall behind before it becomes a pattern.
              </p>
            </article>

            <article className="feature-card">
              <Icon className="feature-icon" name="users" />
              <h3>Shared Tasks</h3>
              <p>
                Split group project work with classmates and see who owns what,
                without another spreadsheet.
              </p>
            </article>

            <article className="feature-card">
              <Icon className="feature-icon" name="bell" />
              <h3>Due Today</h3>
              <p>
                A single, honest number each morning — exactly what's due today,
                so you always know where to start.
              </p>
            </article>
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section className="how-it-works" id="how-it-works">
          <div className="section-head">
            <p className="eyebrow">
              <span className="eyebrow-dot"></span>Three steps, every week
            </p>
            <h2>From syllabus chaos to a clear week</h2>
          </div>

          <div className="steps">
            <div className="step">
              <span className="step-num">01</span>
              <h3>Add your tasks</h3>
              <p>
                Drop in assignments, readings and projects as they're assigned —
                set a subject, priority and due date in seconds.
              </p>
            </div>
            <div className="step">
              <span className="step-num">02</span>
              <h3>Let Cadence sort it</h3>
              <p>
                Everything lands on your dashboard already organized by what's
                due today, this week, and what can wait.
              </p>
            </div>
            <div className="step">
              <span className="step-num">03</span>
              <h3>Track your momentum</h3>
              <p>
                Check things off, watch your completion rate climb, and walk
                into finals week without a single surprise.
              </p>
            </div>
          </div>
        </section>

        {/* CTA BANNER */}
        <section className="cta-banner">
          <div className="cta-banner-inner">
            <h2>Ready to get ahead of your deadlines?</h2>
            <p>
              Join Cadence and turn your semester into something you can
              actually see.
            </p>
            <a href="register.html" className="btn btn-primary btn-lg">
              Create your free account
            </a>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <SiteFooter />
    </>
  )
}
