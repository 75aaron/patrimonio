// Guarda el juego en el aparato para que abra al momento y funcione sin conexión. vite.config.js rellena la lista de archivos.
const V = __ARCHIVOS__, YA = __PRIMERO__, C = 'patrimonio', B = new URL('./', self.location).href
const clave = r => B + r + '?h=' + V[r]
const baja = async r => { const c = await caches.open(C), k = clave(r); let q = await c.match(k); if (q) return q; q = await fetch(B + r, { cache: 'no-cache' }); if (q.status === 200) await c.put(k, q.clone()).catch(() => { }); return q }
/** ¿Esta página pide archivos de esta versión? Solo entonces se guarda para abrir sin conexión. */
const cuadra = async q => { const l = (await q.clone().text()).match(/assets\/[^"']+/g); return !!l && l.every(r => V[r]) }
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil((async () => { await Promise.allSettled(YA.map(baja)); try { const q = await fetch(B, { cache: 'no-cache' }); if (q.ok && await cuadra(q)) await (await caches.open(C)).put(B, q) } catch { } })()) })
self.addEventListener('activate', e => e.waitUntil((async () => {
  const c = await caches.open(C), vale = new Set([B, ...Object.keys(V).map(clave)]); for (const q of await c.keys()) if (!vale.has(q.url)) await c.delete(q); await self.clients.claim()
})()))
self.addEventListener('fetch', e => {
  const u = e.request.url; if (e.request.method !== 'GET' || !u.startsWith(B)) return; const r = u.slice(B.length).split(/[?#]/)[0]
  // la página, siempre la última; si no hay conexión, la guardada
  if (e.request.mode === 'navigate' && (!r || r === 'index.html')) return e.respondWith((async () => { const c = await caches.open(C); try { const q = await fetch(u, { cache: 'no-cache', signal: AbortSignal.timeout(6000) }); if (q.ok && await cuadra(q)) await c.put(B, q.clone()).catch(() => { }); return q } catch { const q = await c.match(B); return q && await cuadra(q) ? q : fetch(u, { cache: 'no-cache' }) } })())
  if (V[r]) e.respondWith(baja(r))
})
