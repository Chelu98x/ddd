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
        name: 'FloodConnect',
        short_name: 'FloodConnect',
        description: 'Offline-first flood disaster response network',
        theme_color: '#dc2626',
        background_color: '#0f172a',
        display: 'standalone',
        start_url: '/',
        icons: [{ src:'/favicon.svg', sizes:'any', type:'image/svg+xml', purpose:'any maskable' }]
      },
      workbox: {
        globPatterns:['**/*.{js,css,html,svg,png,ico}'],
        runtimeCaching:[
          {
            urlPattern:/^https:\/\/[a-z]\.tile\.openstreetmap\.org\/.*$/,
            handler:'CacheFirst',
            options:{
              cacheName:'floodconnect-map-tiles',
              expiration:{maxEntries:500,maxAgeSeconds:60*60*24*30},
              cacheableResponse:{statuses:[0,200]}
            }
          },
          {
            urlPattern:/^https:\/\/(nominatim\.openstreetmap\.org|router\.project-osrm\.org)\/.*$/,
            handler:'NetworkFirst',
            options:{
              cacheName:'floodconnect-map-services',
              networkTimeoutSeconds:5,
              expiration:{maxEntries:100,maxAgeSeconds:60*60*24*7},
              cacheableResponse:{statuses:[0,200]}
            }
          }
        ]
      }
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