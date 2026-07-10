import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // GitHub Pages sometimes serves the app from a sub-path.
  // Using a relative base prevents blank pages caused by missing assets.
  base: './',
})

