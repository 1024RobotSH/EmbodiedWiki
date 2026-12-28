import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { SITE_BASE } from './scripts/site-config.mjs'

export default defineConfig({
  base: process.env.GITHUB_ACTIONS ? SITE_BASE : '/',
  plugins: [react()],
})
