// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  ssr: true,
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  
  devServer: {
    port: 3000
  },
  
  future: {
    compatibilityVersion: 4,
  },

  modules: [
    '@pinia/nuxt',
    'nuxt-lucide-icons',
    '@nuxtjs/tailwindcss',
    '@nuxtjs/supabase',
    'nuxt-security',
    '@vite-pwa/nuxt'
  ],

  supabase: {
    redirectOptions: {
      login: '/login',
      callback: '/confirm',
      exclude: ['/', '/onboarding'],
    }
  },

  pwa: {
    registerType: 'autoUpdate',
    manifest: {
      name: 'Fatur SaaS',
      short_name: 'Fatur',
      description: 'Sistema de Gestão Financeira em Angola',
      theme_color: '#0f172a',
      background_color: '#0f172a',
      display: 'standalone',
      orientation: 'portrait',
      icons: [
        {
          src: 'icon-192.png',
          sizes: '192x192',
          type: 'image/png'
        },
        {
          src: 'icon-512.png',
          sizes: '512x512',
          type: 'image/png'
        },
        {
          src: 'icon-512.png',
          sizes: '512x512',
          type: 'image/png',
          purpose: 'any maskable'
        }
      ]
    },
    workbox: {
      navigateFallback: '/',
      globPatterns: ['**/*.{js,css,html,png,svg,ico}'],
      runtimeCaching: [
        {
          urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
          handler: 'CacheFirst',
          options: {
            cacheName: 'google-fonts-cache',
            expiration: {
              maxEntries: 10,
              maxAgeSeconds: 60 * 60 * 24 * 365 // 1 year
            },
            cacheableResponse: {
              statuses: [0, 200]
            }
          }
        }
      ]
    },
    client: {
      installPrompt: true,
      periodicSyncForUpdates: 3600
    },
    devOptions: {
      enabled: false,
      type: 'classic'
    }
  },

  security: {
    // ... existing security config
    rateLimiter: {
      tokensPerInterval: 20, // Máximo de 20 requisições
      interval: 60000, // por minuto por IP (bloqueia força bruta agressiva)
      headers: false,
    },
    headers: {
      xFrameOptions: 'DENY',
      xXSSProtection: '1; mode=block',
      xContentTypeOptions: 'nosniff',
      referrerPolicy: 'strict-origin-when-cross-origin',
      strictTransportSecurity: false // Desativado para evitar problemas no localhost:3000
    }
  },

  runtimeConfig: {
    public: {
      supabaseUrl: process.env.SUPABASE_URL,
      supabaseKey: process.env.SUPABASE_KEY,
    },
  },

  css: ['~/assets/css/main.css'],

  app: {
    head: {
      title: 'Fatur - Sistema de Faturação de Angola',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=0' },
        { name: 'description', content: 'Software de faturação multi-empresa em conformidade com a AGT.' },
        { name: 'theme-color', content: '#0f172a' },
        { name: 'mobile-web-app-capable', content: 'yes' },
        { name: 'apple-mobile-web-app-status-bar-style', content: 'black-translucent' }
      ],
      link: [
        { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' }
      ]
    },
    pageTransition: { name: 'page', mode: 'out-in' },
    layoutTransition: { name: 'layout', mode: 'out-in' }
  },

  router: {
    options: {
      linkActiveClass: 'active',
      linkExactActiveClass: 'active'
    }
  }
})
