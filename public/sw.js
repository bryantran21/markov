/*
 * Markov service worker — makes the installed app open instantly and work offline.
 *
 * - Page loads: network first, so a new deploy appears on the next launch; falls back
 *   to the cached app shell when offline.
 * - Vite build output under /assets/: cache first. Filenames are content-hashed, so a
 *   cached file is never stale.
 * - Other same-origin files (logos, icons, manifest): served from cache, refreshed in
 *   the background.
 * - Cross-origin requests (e.g. janestreet.com links) are left alone.
 *
 * Assumes every build asset is referenced from index.html (true while the app is one
 * bundle with no dynamic imports); old-build assets are pruned on each fresh page load.
 * Bump VERSION only when this file's caching logic changes.
 */
const VERSION = 'v1'
const CACHE = `markov-${VERSION}`
const SHELL = new URL('./', self.registration.scope).href

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.add(SHELL))
      .then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys()
      await Promise.all(
        // quantdrill- caches are from before the rename
        keys.filter((k) => (k.startsWith('markov-') || k.startsWith('quantdrill-')) && k !== CACHE).map((k) => caches.delete(k)),
      )
      await self.clients.claim()
    })(),
  )
})

/** Drop cached build assets the current index.html no longer references. */
async function pruneAssets(cache, shellResponse) {
  const html = await shellResponse.text()
  const keep = new Set(html.match(/assets\/[\w.-]+/g) || [])
  for (const req of await cache.keys()) {
    const asset = new URL(req.url).pathname.match(/assets\/[\w.-]+$/)
    if (asset && !keep.has(asset[0])) await cache.delete(req)
  }
}

const isShell = (url) => url.href === SHELL || url.href === SHELL + 'index.html'

self.addEventListener('fetch', (event) => {
  const req = event.request
  if (req.method !== 'GET') return
  const url = new URL(req.url)
  if (url.origin !== self.location.origin) return

  if (req.mode === 'navigate') {
    event.respondWith(
      (async () => {
        try {
          const res = await fetch(req)
          if (res.ok && isShell(new URL(url.origin + url.pathname))) {
            const cache = await caches.open(CACHE)
            await cache.put(SHELL, res.clone())
            event.waitUntil(pruneAssets(cache, res.clone()))
          }
          return res
        } catch {
          return (await caches.match(SHELL)) || Response.error()
        }
      })(),
    )
    return
  }

  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE)
      const hit = await cache.match(req)
      const fetchAndStore = () =>
        fetch(req).then((res) => {
          if (res.ok) cache.put(req, res.clone())
          return res
        })
      if (hit) {
        // hashed build files never change; everything else refreshes quietly for next time
        if (!url.pathname.includes('/assets/')) event.waitUntil(fetchAndStore().catch(() => {}))
        return hit
      }
      return fetchAndStore()
    })(),
  )
})
