// Lo que llevas puesto y lo que conduces. Tener un buen reloj en un cajón no cambia cómo te ven: llevarlo, sí.
import type { Estado } from './tipos.ts'
import { entre, eur, lim, nota, prob } from './base.ts'
import { COMPRAS, type CatCompra, type Compra } from '../datos/marcas.ts'
import { auto, esCoche } from '../datos/autos.ts'
import { JOYAS } from '../datos/joyas.ts'
import { hace } from './servicio.ts'
type Res = string | true
const C = Object.fromEntries(COMPRAS.map(c => [c.id, c])) as Record<string, Compra>
export const compra = (id: string): Compra | undefined => C[id]
const tiene = (S: Estado, id?: string) => !!id && S.j.cosas.some(c => c.id === id)
export const mios = (S: Estado, cat: CatCompra) => S.j.cosas.filter((c, i, l) => C[c.id]?.cat === cat && l.findIndex(x => x.id === c.id) === i).map(c => C[c.id])
const cumbre = (S: Estado, cat: CatCompra) => mios(S, cat).sort((a, b) => b.img - a.img)[0]
/** El reloj, el coche o el complemento que usas. Si nunca has elegido, el mejor que tienes; '' es no llevar nada. */
export const enUso = (S: Estado, k: 'reloj' | 'coche' | 'bolso'): Compra | undefined => { const l = S.j.lleva?.[k]; return l === '' ? undefined : tiene(S, l) ? C[l!] : cumbre(S, k) }
/** Las joyas puestas, una por sitio. */
export const puestas = (S: Estado): Compra[] => { const l = S.j.lleva?.joyas; if (l) return l.filter(id => tiene(S, id)).map(id => C[id]); const o: Compra[] = [], s = new Set<string>(); for (const c of mios(S, 'joya').sort((a, b) => b.img - a.img)) { const d = JOYAS[c.id]?.en; if (d && !s.has(d) && o.length < 2) { s.add(d); o.push(c) } } return o }
export const llevaPuesto = (S: Estado, id: string) => { const c = C[id]; return c?.cat === 'joya' ? puestas(S).some(x => x.id === id) : c?.cat === 'reloj' || c?.cat === 'coche' || c?.cat === 'bolso' ? enUso(S, c.cat)?.id === id : false }
/** Lo que se ve puesto en tu personaje. Con `prueba`, además lo que te estás probando. */
export function loQueLlevas(S: Estado, prueba?: string | null): { reloj?: string; joyas: string[] } { const c = prueba ? C[prueba] : undefined, r = c?.cat === 'reloj' ? c.id : enUso(S, 'reloj')?.id, j = puestas(S).map(x => x.id); return { ...(r ? { reloj: r } : {}), joyas: c?.cat === 'joya' ? [...j.filter(x => JOYAS[x]?.en !== JOYAS[c.id]?.en), c.id] : j } }
/** Ponerse o quitarse algo. Una joya sustituye a la que hubiera en el mismo sitio. */
export function ponte(S: Estado, id: string): Res {
  const c = C[id]; if (!c || !tiene(S, id)) return 'No es tuyo.'; const L = S.j.lleva ??= {}
  if (c.cat === 'joya') { const ya = puestas(S).map(x => x.id); L.joyas = ya.includes(id) ? ya.filter(x => x !== id) : [...ya.filter(x => JOYAS[x]?.en !== JOYAS[id]?.en), id]; return true }
  if (c.cat === 'reloj' || c.cat === 'coche' || c.cat === 'bolso') { L[c.cat] = enUso(S, c.cat)?.id === id ? '' : id; return true } return 'Esto no se lleva encima.'
}
/** Al comprar algo mejor que lo que usabas, te lo pones; al venderlo, dejas de llevarlo. */
export function estrena(S: Estado, id: string) { const c = C[id], L = S.j.lleva; if (!c || !L) return; if (c.cat === 'joya') { if (L.joyas && !L.joyas.some(x => JOYAS[x]?.en === JOYAS[id]?.en)) L.joyas = [...L.joyas, id] } else if ((c.cat === 'reloj' || c.cat === 'coche' || c.cat === 'bolso') && L[c.cat] !== undefined && (C[L[c.cat]!]?.img ?? 0) < c.img) L[c.cat] = undefined }
export function guarda(S: Estado, id: string) { const L = S.j.lleva; if (!L || tiene(S, id)) return; if (L.reloj === id) L.reloj = undefined; if (L.coche === id) L.coche = undefined; if (L.bolso === id) L.bolso = undefined; if (L.joyas) L.joyas = L.joyas.filter(x => x !== id) }
/* ---------- conducir ---------- */
export const conducibles = (S: Estado) => mios(S, 'coche').filter(c => auto(c.id)).sort((a, b) => b.img - a.img)
/** Termina un paseo al volante: gasolina, rozaduras, multas y lo que se disfruta. */
export function aparca(S: Estado, id: string, v: { km: number; golpes: number; radar: number; min: number }): { t: string; mal?: boolean } {
  const a = auto(id), x = S.j.cosas.find(c => c.id === id); if (!a || !x || v.km < .05) return { t: '' }
  const K = S.macro.precios, gas = v.km * a.km * K, multa = v.radar > 0 ? (v.radar > 60 ? 500 : v.radar > 30 ? 300 : 100) * (hace(S, 'papeles') || S.dia % 2 ? .5 : 1) : 0, abolla = v.golpes > 0 ? Math.min(x.v * .22, v.golpes * (a.f === 'bici' ? 25 : 90 + x.v * .004)) : 0
  S.j.efectivo -= gas + multa; if (abolla) { x.v -= abolla; x.golpe = (x.golpe ?? 0) + abolla } x.km = Math.round(((x.km ?? 0) + v.km) * 10) / 10
  const k = 'vuelta', ult = S.dia - (S.vistos[k] ?? -99), gusto = Math.min(1, v.km / 3) * a.gozo * .45 * (ult > 5 ? 1 : ult > 1 ? .4 : .12) * (v.golpes > 2 ? .4 : 1); S.vistos[k] = S.dia; S.j.animo = lim((S.j.animo ?? 62) + gusto, 0, 100); S.j.energia = lim(S.j.energia + (a.f === 'bici' ? -1.5 : .6), 0, 100); if (a.gozo > 7 && prob(S, .2)) S.j.red = lim(S.j.red + entre(S, .3, .9), 0, 100)
  const km = v.km.toLocaleString('es-ES', { maximumFractionDigits: 1 }), n = C[id].n
  if (multa) nota(S, 'mal', `Multa de ${eur(multa)}`, `Un radar te caza con el ${n}.`); if (abolla > 60) nota(S, 'mal', `Le das un golpe al ${n}`, `Arreglarlo cuesta ${eur(abolla)}.`)
  return { mal: !!multa || abolla > 60, t: `${km} km con el ${n}.${gas > .5 ? ` ${eur(gas)} de ${a.elec ? 'electricidad' : 'gasolina'}.` : ''}${abolla > 1 ? ` Una rozadura de ${eur(abolla)}.` : ''}${multa ? ` Y una multa de ${eur(multa)}.` : ''}` }
}
/** El taller deja el coche como estaba. */
export function repara(S: Estado, id: string): Res { const x = S.j.cosas.find(c => c.id === id); if (!x?.golpe) return 'No tiene nada que arreglar.'; const v = x.golpe * .8; if (S.j.efectivo < v) return `Cuesta ${eur(v)} y tienes ${eur(S.j.efectivo)}.`; S.j.efectivo -= v; x.v += x.golpe; x.golpe = undefined; return true }
export { esCoche }
