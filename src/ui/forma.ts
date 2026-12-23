// En qué clase de pantalla se juega. El CSS lo lee de <html data-f="…">.
//  ''      ordenador o tableta tumbada: panel a la derecha
//  'alto'  móvil o tableta de pie: el panel sube desde abajo y el menú va al pie
//  'bajo'  móvil tumbado: panel a la derecha, todo más compacto
export const F = { f: '' as '' | 'alto' | 'bajo', ancha: false, tactil: matchMedia('(pointer:coarse)').matches || navigator.maxTouchPoints > 1 && innerWidth < 900 }
export function mideForma() {
  const w = innerWidth, h = innerHeight, antes = F.f + F.ancha
  F.f = h > w && w <= 1000 || w <= 620 ? 'alto' : h <= 540 && w <= 1000 ? 'bajo' : ''; F.ancha = w >= 720
  const d = document.documentElement; if (F.f) d.dataset.f = F.f; else delete d.dataset.f; d.toggleAttribute('data-tactil', F.tactil); return antes !== F.f + F.ancha
}
/** Lo que tapan la barra, el menú y el panel, medido en la pantalla: así la cámara centra lo que de verdad se ve. */
export interface Tapado { i: number; a: number; d: number; b: number }
const q = (s: string) => document.querySelector<HTMLElement>(s)
export function tapado(fase: string, panel: boolean): Tapado {
  const W = innerWidth, H = innerHeight
  if (F.f === 'alto') { const s = fase === 'juego' ? q('.sup') : null, p = fase === 'nueva' ? q('.asis') : panel ? q('.marco') : null, n = fase === 'juego' ? q('.nav') : null; return { i: 0, a: s ? s.offsetTop + s.offsetHeight : 0, d: 0, b: H - Math.min(H, p ? p.offsetTop : H, n ? n.offsetTop : H) } }
  if (F.f === 'bajo') { const p = fase === 'nueva' ? q('.asis') : panel ? q('.marco') : null, n = fase === 'juego' ? q('.nav') : null; return { i: n ? n.offsetLeft + n.offsetWidth : 0, a: 0, d: p ? W - p.offsetLeft : 0, b: 0 } }
  return { i: fase === 'juego' ? 112 : 0, a: 0, d: fase === 'nueva' ? 714 : panel ? (W <= 1240 ? 574 : 676) : 0, b: 0 }
}
