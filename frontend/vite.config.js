import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  // Priority:
  // 1. Explicit env variable
  // 2. Docker default
  // 3. Localhost fallback
  const backendUrl =
    env.VITE_BACKEND_URL ||
    (process.env.DOCKER ? 'http://host.docker.internal:8000' : 'http://localhost:8000')

  return {
    plugins: [react()],

    server: {
      port: 5174,
      proxy: {
        '/api': {
          target: backendUrl,
          changeOrigin: true,
        },
      },
    },

    build: {
      outDir: 'dist',
    },
  }
})