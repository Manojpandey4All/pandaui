import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Runs against src/ directly (not dist/) so the example doubles as a smoke test
// of the source. Deps resolve from the repo root's node_modules.
export default defineConfig({ root: import.meta.dirname, plugins: [react()] })
