// Lo que solo hace falta cuando se juega desde el enlace: que funcione sin conexión y que las versiones nuevas lleguen solas.
import { J, abrePartida, guarda, mac, pinta } from './juego.ts'
const web = !mac && import.meta.env.PROD
/** Mira si en el servidor hay una versión distinta de la que está abierta. */
async function mira() { if (J.version || document.hidden) return; try { const v = await (await fetch('version.json', { cache: 'no-store' })).json(); if (v.hecha && v.hecha !== __HECHA__) { if (J.fase === 'inicio' && !sessionStorage.getItem('puesta')) { sessionStorage.setItem('puesta', v.hecha); location.reload() } else { J.version = true; pinta() } } else sessionStorage.removeItem('puesta') } catch { /* sin conexión: se sigue con la que hay */ } }
export function conecta() {
  // si el navegador le quita la gráfica al juego (pasa en móviles al volver de otra app), se guarda y se vuelve a abrir donde estaba
  J.m?.cv.addEventListener('webglcontextlost', () => { recuerda(); document.hidden ? addEventListener('visibilitychange', () => location.reload(), { once: true }) : location.reload() })
  if (!web) return; navigator.serviceWorker?.register('sw.js', { updateViaCache: 'none' }).catch(e => console.warn(e))
  setTimeout(mira, 1500); setInterval(mira, 10 * 60e3); document.addEventListener('visibilitychange', () => { if (!document.hidden) mira() })
}
const recuerda = () => { if (J.S && J.fase === 'juego') { guarda(); sessionStorage.setItem('sigue', 'p' + J.S.semilla) } }
export async function actualiza() { recuerda(); await guarda(); location.reload() }
/** Tras actualizar, vuelve a la partida que estaba abierta. */
export function sigue() { const id = sessionStorage.getItem('sigue'); sessionStorage.removeItem('sigue'); if (id && J.partidas.some(p => p.id === id)) abrePartida(id) }
