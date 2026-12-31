import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Served from https://<user>.github.io/games/
export default defineConfig({
  base: '/games/',
  plugins: [react()],
})
