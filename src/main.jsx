import { useEffect } from "react"
import { createRoot } from "react-dom/client"
import { CadenceDB } from "../js/storage.js"
import { Toasts } from "./Toasts"
import "./root.css"

const pages = {
  index: () => import("./pages/index.jsx"),
  home: () => import("./pages/home.jsx"),
  about: () => import("./pages/about.jsx"),
  contact: () => import("./pages/contact.jsx"),
  login: () => import("./pages/login.jsx"),
  register: () => import("./pages/register.jsx"),
  "forgot-password": () => import("./pages/forgot-password.jsx"),
  dashboard: () => import("./pages/dashboard.jsx"),
  "my-tasks": () => import("./pages/my-tasks.jsx"),
  schedule: () => import("./pages/schedule.jsx"),
  notes: () => import("./pages/notes.jsx"),
  analytics: () => import("./pages/analytics.jsx"),
  profile: () => import("./pages/profile.jsx"),
  "privacy-policy": () => import("./pages/privacy-policy.jsx"),
  "terms-and-conditions": () => import("./pages/terms-and-conditions.jsx"),
}
const protectedPages = new Set([
  "dashboard",
  "my-tasks",
  "schedule",
  "notes",
  "analytics",
  "profile",
])
const authPages = new Set(["login", "register", "forgot-password"])

function PageRoot({ Page, initialize }) {
  useEffect(() => {
    const cleanup = initialize?.map((init) => init()) ?? []
    if (window.location.hash) {
      const id = window.location.hash.slice(1)
      document.getElementById(id)?.scrollIntoView()
    }
    return () => cleanup.reverse().forEach((dispose) => dispose?.())
  }, [initialize])

  return (
    <>
      <Toasts />
      <Page />
    </>
  )
}

async function start() {
  const page = (
    window.location.pathname.split("/").pop() || "index.html"
  ).replace(/\.html$/, "")
  const session = CadenceDB.getSession()

  if (protectedPages.has(page) && !session) {
    window.location.replace("login.html")
    return
  }

  if (authPages.has(page) && session) {
    window.location.replace("dashboard.html")
    return
  }

  if (protectedPages.has(page)) CadenceDB.seedDemoTasksIfNeeded(session.id)

  const root = createRoot(document.getElementById("root"))
  const loadPage = Object.hasOwn(pages, page) ? pages[page] : null
  if (!loadPage) {
    root.render(
      <p>
        Page not found. <a href="./home.html">Go to Cadence</a>
      </p>,
    )
    return
  }

  const { default: Page, initialize } = await loadPage()
  root.render(<PageRoot Page={Page} initialize={initialize} />)
}

start()
