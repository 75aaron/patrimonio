// Lo que solo hace falta cuando se juega desde el enlace: que funcione sin conexión y que las versiones nuevas lleguen solas.
import { J, abrePartida, guarda, mac, pinta, tostada } from './juego.ts'
const web = !mac && import.meta.env.PROD
/** Mira si en el servidor hay una versión distinta de la que está abierta. */
async function mira() { if (J.version || document.hidden) return; try { const v = await (await fetch('version.json', { cache: 'no-store' })).json(); if (v.hecha && v.hecha !== __HECHA__) { if (J.fase === 'inicio' && !sessionStorage.getItem('puesta')) { sessionStorage.setItem('puesta', v.hecha); location.reload() } else { J.version = true; pinta() } } else sessionStorage.removeItem('puesta') } catch { /* sin conexión: se sigue con la que hay */ } }
export function conecta() {
  // si el navegador le quita la gráfica al juego (pasa en móviles al volver de otra app), se guarda y se vuelve a abrir donde estaba
  // (y si le pasa dos veces seguidas es que el aparato va justo: vuelve con la imagen ligera; a la tercera no insiste y se sigue jugando sin la ciudad en 3D)
  J.m?.cv.addEventListener('webglcontextlost', async () => {
    let n = 0; try { const [t, k] = JSON.parse(sessionStorage.getItem('caidas') ?? '[0,0]'); n = Date.now() - t < 4 * 60e3 ? k : 0; sessionStorage.setItem('caidas', JSON.stringify([Date.now(), n + 1])); if (n) localStorage.setItem('calidad', '1') } catch { }
    await recuerda(); if (n > 1) return tostada('La tarjeta gráfica está saturada. Puedes seguir jugando; la ciudad volverá al abrir el juego de nuevo.', 'mal'); document.hidden ? addEventListener('visibilitychange', () => location.reload(), { once: true }) : location.reload()
  })
  if (!web) return; navigator.serviceWorker?.register('sw.js', { updateViaCache: 'none' }).catch(e => console.warn(e))
  setTimeout(mira, 1500); setInterval(mira, 10 * 60e3); document.addEventListener('visibilitychange', () => { if (!document.hidden) mira() })
}
const recuerda = async () => { if (J.S && J.fase === 'juego') { sessionStorage.setItem('sigue', 'p' + J.S.semilla); await guarda() } }
export async function actualiza() { await recuerda(); location.reload() }
/** Tras actualizar, vuelve a la partida que estaba abierta. */
export function sigue() { const id = sessionStorage.getItem('sigue'); sessionStorage.removeItem('sigue'); if (id && J.partidas.some(p => p.id === id)) abrePartida(id) }
