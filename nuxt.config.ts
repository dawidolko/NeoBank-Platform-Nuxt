// Nuxt settings: security headers, head tags, the scheduled task and the Polish addresses of the site pages.
// https://nuxt.com/docs/api/configuration/nuxt-config
import { SITE_PAGES, matchSitePage } from './shared/site'

export default defineNuxtConfig({
  compatibilityDate: '2025-01-01',
  devtools: { enabled: true },

  modules: ['@nuxt/eslint'],

  css: ['~/assets/css/main.css'],

  future: {
    compatibilityVersion: 4,
  },

  hooks: {
    // Site pages have an address per language; both open the same file.
    'pages:extend'(pages) {
      const polish = pages.flatMap((page) => {
        const site = matchSitePage(page.path)
        return site ? [{ ...page, name: `pl-${String(page.name)}`, path: SITE_PAGES[site.key].pl }] : []
      })
      pages.push(...polish)
    },
    // A reader of a public page should not download the bank in the background.
    'build:manifest'(manifest) {
      for (const file of Object.values(manifest)) file.prefetch = false
    },
  },

  nitro: {
    // Standalone bundle so the production image can run on a bare Node runtime.
    preset: 'node-server',
    compressPublicAssets: { gzip: true, brotli: true },
    // Standing orders are paid by a scheduled task rather than on page load,
    // so they fire whether or not anyone is using the app.
    experimental: { tasks: true },
    scheduledTasks: {
      // Hourly: an order due at 09:00 is paid within the hour, and a missed
      // window is caught up on the next tick rather than skipped.
      '0 * * * *': ['standing-orders:run'],
    },
    // Money is BigInt end to end; the default es2019 target cannot emit BigInt
    // literals and would break the ledger at runtime.
    esbuild: {
      options: { target: 'es2022' },
    },
  },

  vite: {
    build: { target: 'es2022' },
    esbuild: { target: 'es2022' },
    optimizeDeps: { esbuildOptions: { target: 'es2022' } },
  },

  runtimeConfig: {
    sessionTtlHours: '720', // NUXT_SESSION_TTL_HOURS — 30 days
    public: {
      appName: 'NeoBank',
    },
  },

  typescript: {
    strict: true,
    typeCheck: false, // run explicitly via `npm run typecheck`
  },

  // Security headers. A banking UI must never be framable, and the CSP keeps
  // any injected markup from reaching an outside origin.
  routeRules: {
    '/**': {
      headers: {
        'x-frame-options': 'DENY',
        'x-content-type-options': 'nosniff',
        'referrer-policy': 'strict-origin-when-cross-origin',
        'permissions-policy': 'camera=(), microphone=(), geolocation=(), payment=()',
        'content-security-policy': [
          "default-src 'self'",
          // Nuxt inlines its hydration payload and the theme bootstrap script.
          "script-src 'self' 'unsafe-inline'",
          "style-src 'self' 'unsafe-inline'",
          "img-src 'self' data:",
          "font-src 'self' data:",
          "connect-src 'self'",
          "form-action 'self'",
          "frame-ancestors 'none'",
          "base-uri 'self'",
          "object-src 'none'",
        ].join('; '),
      },
    },
    // The statement export is per-user data; never let a proxy cache it.
    '/api/**': { headers: { 'cache-control': 'no-store' } },
    '/sw.js': { headers: { 'cache-control': 'no-cache' } },
    '/fonts/**': { headers: { 'cache-control': 'public, max-age=31536000, immutable' } },
    '/screens/**': { headers: { 'cache-control': 'public, max-age=86400' } },
  },

  app: {
    head: {
      title: 'NeoBank, a demonstration bank',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
        { name: 'theme-color', content: '#ffffff', media: '(prefers-color-scheme: light)' },
        { name: 'theme-color', content: '#161919', media: '(prefers-color-scheme: dark)' },
        { name: 'referrer', content: 'strict-origin-when-cross-origin' },
      ],
      link: [
        { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' },
        { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
        { rel: 'manifest', href: '/site.webmanifest' },
        {
          rel: 'preload',
          href: '/fonts/instrument-sans-latin.woff2',
          as: 'font',
          type: 'font/woff2',
          crossorigin: 'anonymous',
        },
        { rel: 'preload', href: '/fonts/unbounded-latin.woff2', as: 'font', type: 'font/woff2', crossorigin: 'anonymous' },
      ],
      script: [
        {
          // Applies the stored theme before first paint, so a dark-mode user
          // never sees a white flash on load.
          innerHTML: `(()=>{try{var t=localStorage.getItem('neobank-theme');if(t==='dark'||t==='light')document.documentElement.setAttribute('data-theme',t)}catch(e){}})()`,
          tagPosition: 'head',
        },
        { src: '/a11y/a11y-panel.js', defer: true, 'data-accent': '#007557' },
      ],
    },
  },
})
