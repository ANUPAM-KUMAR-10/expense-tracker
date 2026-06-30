import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Configures the frontend to cleanly forward /api calls to our backend port
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': 'http://localhost:3001'
    }
  }
})
