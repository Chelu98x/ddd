import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'QuakeConnect',
        short_name: 'QuakeConnect',
        description: 'Offline-first earthquake emergency response network',
        theme_color: '#dc2626',
        background_color: '#0f172a',
        display: 'standalone',
        start_url: '/',
        icons: [{ src:'/favicon.svg', sizes:'any', type:'image/svg+xml', purpose:'any maskable' }]
      },
      workbox: { globPatterns:['**/*.{js,css,html,svg,png,ico}'] }
    })
  ],
  server: {
    host: '0.0.0.0',
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
    },
  },
})