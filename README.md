# Cadence Student Task Manager

Cadence is a React and Vite app for managing coursework, deadlines, and study sessions.

## Run locally

Use Node.js 20.19+ or 22.12+ and run these commands from the folder containing `package.json`.

```sh
npm install
npm run dev
```

Open the local URL printed by Vite. Run `npm run build` to generate the production site in `dist/` and `npm run preview` to serve that build locally.

## Project structure

- `src/pages/` contains the React page components. The HTML files at the project root keep the original page URLs available on static hosts.
- `src/` contains shared components for navigation, task editing, the calendar, and charts.
- `js/storage.js` contains the existing browser storage layer. Accounts, tasks, notes, and timer settings are saved in this browser for the site address in use.

Cadence is a frontend-only student project. Accounts and contact submissions are stored locally.

## Front End Engineering-II topics used

These examples correspond to the theory plan in the Front End Engineering-II course handout (25CSE0203).

| CHO theory lectures | Topic | Example in Cadence |
| --- | --- | --- |
| 13–18 | Browser storage and JSON | `js/storage.js` saves accounts, tasks, and notes. |
| 19–30 | Vite, JSX, props, lists, conditional rendering, and controlled inputs | `src/pages/my-tasks.jsx` renders task rows and controls the status, priority, and sort inputs with state. |
| 31–36 | `useState`, `useEffect`, `useRef`, and custom hooks | `src/useTasks.js` shares task state between two pages. `src/ProductivityChart.jsx` uses refs for the canvas and chart, and effects for setup, updates, and cleanup. |
| 49–54 | Context API and local versus shared state | `src/DashboardLayout.jsx` shares mobile sidebar state with the menu button. Search and filter state belongs to each page. |
| 55–66 | Form validation, modals, toasts, search, filtering, and sorting | `src/TaskEditor.jsx` checks the task title. `src/Dialog.jsx` and `src/Toasts.jsx` provide shared feedback components. |
| 73–78 | Lazy loading and code splitting | `src/main.jsx` uses JavaScript dynamic imports to load the requested page. |

Cadence navigates with standard links to its existing HTML entry pages. The React entry checks the current session before opening protected pages.
