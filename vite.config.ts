import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

const pagesBasePath = process.env.VITE_BASE_PATH?.trim()

export default defineConfig({
  base: pagesBasePath || '/',
  plugins: [react()],
  build: {
    target: 'es2022',
    sourcemap: true,
    chunkSizeWarningLimit: 1_050,
  },
  test: {
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
    css: true,
  },
})
