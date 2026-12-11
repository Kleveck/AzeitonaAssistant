import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Encaminha /api para o servidor local de análise de refeições (npm run server).
const apiProxy = { '/api': 'http://127.0.0.1:8787' }

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./', import.meta.url)),
    },
  },
  server: { proxy: apiProxy },
  preview: { proxy: apiProxy },
  test: { environment: 'node', include: ['tests/**/*.test.{js,jsx}'] },
})
