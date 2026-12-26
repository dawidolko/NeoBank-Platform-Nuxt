/* Service worker. Each build gets its own cache name, which is how the page learns about a new version. */
export const serviceWorker = (build: string) => `// NeoBank service worker, build ${build}
const CACHE = 'neobank-${build}'
const OFFLINE = '/offline.html'
const KEEP = /^\\/(_nuxt|fonts)\\//

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll([OFFLINE, '/fonts/instrument-sans-latin.woff2', '/fonts/unbounded-latin.woff2', '/favicon.svg'])))
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((names) => Promise.all(names.filter((name) => name !== CACHE).map((name) => caches.delete(name)))).then(() => self.clients.claim()),
  )
})

self.addEventListener('message', (event) => {
  if (event.data === 'update') self.skipWaiting()
})

// Pages and API answers hold somebody's data, so they always come from the network and are never stored.
self.addEventListener('fetch', (event) => {
  const { request } = event
  const url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== self.location.origin) return

  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).catch(() => caches.match(OFFLINE)))
  } else if (KEEP.test(url.pathname)) {
    event.respondWith(
      caches.match(request).then((hit) => hit || fetch(request).then((answer) => {
        if (answer.ok) { const copy = answer.clone(); caches.open(CACHE).then((cache) => cache.put(request, copy)) }
        return answer
      })),
    )
  }
})
`

export default defineEventHandler((event) => {
  setHeader(event, 'content-type', 'text/javascript; charset=utf-8')
  return serviceWorker(useRuntimeConfig(event).app.buildId ?? 'dev')
})
