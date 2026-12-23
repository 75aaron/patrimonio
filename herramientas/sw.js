// Guarda el juego en el aparato para que abra al momento y funcione sin conexión. vite.config.js rellena la lista de archivos.
const V = __ARCHIVOS__, YA = __PRIMERO__, C = 'patrimonio', B = new URL('./', self.location).href
const clave = r => B + r + '?h=' + V[r]
const baja = async r => { const c = await caches.open(C), k = clave(r); let q = await c.match(k); if (q) return q; q = await fetch(B + r, { cache: 'no-cache' }); if (q.status === 200) await c.put(k, q.clone()).catch(() => { }); return q }
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(Promise.allSettled(YA.map(baja))) })
self.addEventListener('activate', e => e.waitUntil((async () => {
  const c = await caches.open(C), vale = new Set([B, ...Object.keys(V).map(clave)]); for (const q of await c.keys()) if (!vale.has(q.url)) await c.delete(q); await self.clients.claim()
})()))
self.addEventListener('fetch', e => {
  const u = e.request.url; if (e.request.method !== 'GET' || !u.startsWith(B)) return; const r = u.slice(B.length).split(/[?#]/)[0]
  // la página, siempre la última; si no hay conexión, la guardada
  if (e.request.mode === 'navigate' && (!r || r === 'index.html')) return e.respondWith((async () => { const c = await caches.open(C); try { const q = await fetch(u, { cache: 'no-cache', signal: AbortSignal.timeout(6000) }); if (q.ok) await c.put(B, q.clone()).catch(() => { }); return q } catch { return await c.match(B) ?? Response.error() } })())
  if (V[r]) e.respondWith(baja(r))
})
