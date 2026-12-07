import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/usuarios": {
        target: "https://agrodata-production-50791c5e.up.railway.app",
        changeOrigin: true
      },
      "/analises": {
        target: "https://agrodata-production-50791c5e.up.railway.app",
        changeOrigin: true
      },
    },
  },
})
