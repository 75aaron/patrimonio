// Lo que se ve detrás del panel: tu oficina, tu casa o el sitio en el que estás, de verdad y contigo dentro.
import type { Estado } from '../motor/tipos.ts'
import type { Mundo } from '../mundo/mundo.ts'
import type { Visita } from '../mundo/pie/paseo.ts'
import { viva } from '../motor/base.ts'
import { RUTA } from '../ruta.ts'
import { J } from './juego.ts'
import { teVes } from './cosas.tsx'
import { fotoLocal, paseable, sitioPie, visita, type Destino } from './visita.ts'
/** Qué toca enseñar según el panel abierto, y su foto mientras se monta. */
export function detras(S: Estado): { d: Destino; img: string } | null {
  const { p, id } = J.nav; if (p === 'empresas') { const e = S.empresas.find(x => x.id === id && viva(x)); if (!e) return null; if (paseable(e)) return { d: { q: 'oficina', id: e.id }, img: fotoLocal(e) }; return e.modelo !== 'local' && e.local === 'casa' ? { d: { q: 'casa' }, img: hogar(S) } : null }
  if (teVes()) return null; const t = J.pestana.vida ?? 'tu'; if (p === 'vida' && (t === 'casa' || t === 'compras' || t === 'ayuda' || t === 'tu' && !J.m?.ligero)) return { d: { q: 'casa' }, img: hogar(S) }
  if (p === 'sitios' && J.dentro && sitioPie(J.dentro)) return { d: { q: 'sitio', id: J.dentro }, img: 'sitios/' + J.dentro }
  return null
}
const hogar = (S: Estado) => 'hogares/' + (S.j.hogar === 'propio' ? 'estudio' : S.j.hogar)
/** Lo que obliga a montar la escena otra vez. La ropa, los precios o los clientes no. */
export const claveDe = (v: Visita) => { const d = v.datos as any; return JSON.stringify([v.plano, v.clave, v.titulo, !!v.noche, d.nivel, d.neg, d.paleta, d.decor, v.gente.map(p => (p as any).nombre), d.coches?.map((c: any) => c.id), d.relojes?.length, d.joyas?.length, d.arte, !!d.lingotes, !!d.fajos, v.vista]) }
let img = '', pedida = ''
/** Pone el fondo. En el móvil basta la foto: gasta menos batería y datos. */
export function ponDetras(S: Estado, m: Mundo): boolean {
  const T = detras(S), v = T && visita(S, T.d); if (!T || !v) { img = pedida = ''; return false }
  if (m.ligero) { m.sale(); m.tapado = true; m.alPintar([]); return true }
  const k = claveDe(v); if (pedida !== k) { pedida = k; m.fondo(v, k).catch(e => { console.error(e); if (pedida === k) m.sale() }) } else void m.fondo(v, k).catch(() => { }); return true
}
export function Detras({ S, m }: { S: Estado; m: Mundo }) {
  const T = detras(S); if (!T) return null; const v = visita(S, T.d); if (!v) return null; const k = claveDe(v), ya = !m.ligero && m.enFondo(k); if (ya) img = T.img
  return <div class={`detras ${ya || !m.ligero && img === T.img ? 'ido' : ''}`} key={T.img}><img src={`${RUTA}foto/${T.img}.webp`} alt="" draggable={false} /></div>
}
