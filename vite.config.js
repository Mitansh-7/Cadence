import { readdirSync } from "node:fs"
import { fileURLToPath } from "node:url"
import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"

const entries = readdirSync(new URL(".", import.meta.url))
  .filter(file => file.endsWith(".html"))
  .map(file => fileURLToPath(new URL(file, import.meta.url)))

export default defineConfig({
  base: "./",
  plugins: [react()],
  build: {
    rolldownOptions: { input: entries },
  },
})
