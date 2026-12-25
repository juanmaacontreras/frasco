// Internet first; what was last seen when there is none.
const CACHE = 'frasco', FILES = ['pantalla.html', 'control.html', 'lib/look.css', 'lib/pantalla.css', 'lib/config.js', 'lib/api.js', 'lib/juego.js', 'lib/slides.js',
  'lib/dibujos.js', 'lib/panuelo.js', 'lib/ejemplo.js', 'lib/vivo.js', 'lib/pantalla.js', 'lib/control.js', 'img/galton.jpg', 'img/bernoulli.webp']
addEventListener('install', e => { skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))) })
addEventListener('activate', e => e.waitUntil(clients.claim()))
addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copy))) }
    return r
  }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r ?? Response.error())))
})
