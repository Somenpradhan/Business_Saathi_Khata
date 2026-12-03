import fs from 'node:fs'
import path from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const SPA_ROUTES = [
  'dashboard',
  'billing',
  'billing/new',
  'udhar',
  'inventory',
  'products',
  'ai-assistant',
  'assistant',
  'reports',
  'admin',
  'admin/dashboard',
]

function spaRouteFallbackPlugin() {
  return {
    name: 'spa-route-fallback',
    closeBundle() {
      const distDir = path.resolve(process.cwd(), 'dist')
      const indexHtml = path.join(distDir, 'index.html')
      if (!fs.existsSync(indexHtml)) return

      const html = fs.readFileSync(indexHtml, 'utf8')
      fs.writeFileSync(path.join(distDir, '404.html'), html)

      for (const route of SPA_ROUTES) {
        const routeDir = path.join(distDir, route)
        fs.mkdirSync(routeDir, { recursive: true })
        fs.writeFileSync(path.join(routeDir, 'index.html'), html)
      }
    },
  }
}

export default defineConfig({
  plugins: [react(), spaRouteFallbackPlugin()],
})
