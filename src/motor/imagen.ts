import type { Empresa, Estado } from './tipos.ts'
import { COMPRAS, HOGARES, MUEBLES, NIVEL_VIDA, ROPA, LOCALES, HUECOS, type Hueco, type Perfil } from '../datos/marcas.ts'
import { negocio } from '../datos/negocios.ts'
import { lim, suma } from './base.ts'
const mejor = (S: Estado, cat: string) => Math.max(0, ...S.j.cosas.map(c => COMPRAS.find(x => x.id === c.id)!).filter(c => c.cat === cat).map(c => c.img))
export const ropa = (S: Estado) => ROPA.find(x => x.id === (S.j.diario ?? S.j.ropa)) ?? ROPA[0]
/** Imagen personal de 0 a 100: cómo te ven antes de que abras la boca. */
export const imagenPersonal = (S: Estado) => {
  const h = HOGARES.find(x => x.id === S.j.hogar), extra = Math.max(mejor(S, 'barco'), mejor(S, 'aire'), mejor(S, 'arte'))
  return lim(ropa(S).img * .42 + mejor(S, 'coche') * .17 + mejor(S, 'reloj') * .11 + (h?.img ?? 40) * .14 + NIVEL_VIDA[S.j.nivel].img * .1 + extra * .06 + 6, 0, 100)
}
export const encaje = (S: Estado, p: Perfil) => ropa(S).va[p] ?? .4
export const imagenOficina = (e: Empresa) => {
  if (e.modelo === 'local') return lim(e.op.interior * .8 + e.op.nivel * 6, 0, 100)
  const l = LOCALES.find(x => x.id === e.local)!, hs = Object.keys(HUECOS) as Hueco[]
  const d = suma(hs, h => (MUEBLES.find(m => m.id === e.decor[h])?.img ?? 2) * (h === 'mesa' || h === 'sofa' || h === 'pared' ? 1.4 : 1)) / (hs.length + 1.2)
  return lim(l.img * .4 + d * .6 + (e.local === 'casa' ? -4 : 6), 0, 100)
}
export const prodOficina = (e: Empresa) => e.modelo === 'local' ? (e.op.interior - 55) / 900 : suma(Object.values(e.decor), m => MUEBLES.find(x => x.id === m)?.prod ?? 0) / 100 + (e.local === 'casa' ? -.06 : e.local === 'coworking' ? .02 : .04)
/** Lo que transmite la empresa a clientes, bancos y candidatos. Ir disfrazado para tu sector resta. */
export const imagenEmpresa = (S: Estado, e: Empresa) => { const p = negocio(e.neg)?.perfil ?? 'ejecutivo'; return lim(imagenPersonal(S) * (.35 + .65 * encaje(S, p)) * .5 + imagenOficina(e) * .5, 0, 100) }
/** Vivir muy por encima de lo que tienes: los bancos y tu equipo lo notan. */
export const ostentacion = (S: Estado, patrimonio: number) => { const lujo = suma(S.j.cosas, c => c.v) + (HOGARES.find(h => h.id === S.j.hogar)?.mes ?? 0) * 8 + NIVEL_VIDA[S.j.nivel].mes * 8; return lim((lujo - 9000) / Math.max(25000, patrimonio) - .32, 0, 1) }
export const reputacion = (S: Estado) => lim(S.j.prestigio * .5 + imagenPersonal(S) * .27 + S.j.red * .23, 0, 100)
