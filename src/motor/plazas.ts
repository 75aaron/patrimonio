// Plazas nuevas: tú dices cuántas personas quieres en cada departamento y la empresa las va cubriendo semana a semana.
import type { Empresa, Estado } from './tipos.ts'
import { eur, lim, normal, opera, poisson, suma } from './base.ts'
import { SS_EMPRESA } from '../datos/fiscal.ts'
import { PUESTOS } from '../datos/negocios.ts'
import { base, catDe, escala, rinde, vale } from '../datos/carrera.ts'
import { depsDe, type Dep } from '../datos/departamentos.ts'
import { gentes, jefe, pide } from './departamentos.ts'
import { cap, gasta, gastoFijo, sueldoDe } from './empresa.ts'
import { apunta } from './mando.ts'
import { huella } from './deshacer.ts'
import { faltan, ficha, persDe, ponPers, quienContrata } from './personas.ts'
import { CON_NOMBRE, cuantos, engorda, gente, porLlegar } from './gente.ts'
/** n: cuántas se pidieron · ok: cuántas se han cubierto · s: cuánto se paga (0 justo, 1 normal, 2 por encima) · no: qué lo tiene parado */
export interface Plaza { id: string; dep: string; puesto: string; cat?: number; n: number; ok: number; d: number; s: 0 | 1 | 2; no?: string }
export interface Pedido { dep: string; puesto: string; cat?: number; n: number; s?: 0 | 1 | 2 }
export const PAGAS = [{ n: 'Ajustado', k: .93, v: .6, x: 'Tardan más en llegar' }, { n: 'De mercado', k: 1, v: 1, x: 'Lo normal en el sector' }, { n: 'Por encima', k: 1.12, v: 1.5, x: 'Llegan antes y son mejores' }] as const
/** Bruto al año de una plaza de ese puesto y escalón. */
export const sueldoPlaza = (S: Estado, e: Empresa, puesto: string, cat?: number, s: 0 | 1 | 2 = 1) => Math.round(sueldoDe(e, puesto) * S.macro.sueldos * vale({ puesto, cat }) * PAGAS[s].k / 100) * 100
/** Lo que cuesta al mes, con Seguridad Social. */
export const mesPlaza = (S: Estado, e: Empresa, puesto: string, cat?: number, s: 0 | 1 | 2 = 1) => sueldoPlaza(S, e, puesto, cat, s) / 12 * (1 + SS_EMPRESA[PUESTOS[puesto]?.ss ?? 'oficina'])
/** Buscar a cada persona: anuncios, entrevistas y, para quien manda, un cazatalentos. */
export const buscaPlaza = (S: Estado, puesto: string, cat?: number) => (escala(puesto)[cat ?? 0]?.manda || puesto === 'director' ? 6500 : 320) * S.macro.precios
export const huecoPlazas = (e: Empresa) => e.modelo === 'local' ? 99999 : Math.max(0, cap(e) - gente(e) - 1 - porLlegar(e))
/** Cuántas personas hacen falta para que pedir más no tenga sentido: quien dirige es una sola persona. */
export const topePlaza = (e: Empresa, puesto: string) => puesto === 'director' ? Math.max(0, 1 - cuantos(e, 'director') - porLlegar(e, 'director')) : 5000
export function abrePlazas(S: Estado, e: Empresa, L: Pedido[]): string | true {
  if (!opera(e)) return 'La empresa todavía no ha abierto.'; if (e.modelo === 'participada') return 'Aquí contrata quien la dirige.'; const l = L.map(p => ({ ...p, n: Math.min(Math.floor(p.n), topePlaza(e, p.puesto)) })).filter(p => p.n > 0); if (!l.length) return 'Elige cuántas personas quieres.'
  const c = suma(l, p => mesPlaza(S, e, p.puesto, p.cat, p.s) * Math.min(p.n, 3)); if (e.caja < c * .5) return `En la caja hay ${eur(e.caja)} y solo para empezar hacen falta ${eur(c * .5)}.`
  for (const p of l) { const y = (e.plazas ??= []).find(q => q.dep === p.dep && q.puesto === p.puesto && q.cat === p.cat && q.s === (p.s ?? 1)); if (y) { y.n += p.n; y.no = undefined } else e.plazas.push({ id: 'z' + ++S.cont, dep: p.dep, puesto: p.puesto, ...(p.cat !== undefined ? { cat: p.cat } : {}), n: p.n, ok: 0, d: S.dia, s: p.s ?? 1 }) }
  const t = suma(l, p => p.n); apunta(S, e, 'rrhh', 'Tú', `Abres ${t} ${t > 1 ? 'plazas' : 'plaza'}`, l.slice(0, 3).map(p => `${p.n} de ${PUESTOS[p.puesto].n.toLowerCase()}`).join(', ') + '.'); return true
}
/* ---------- pedir gente en general ---------- */
/** Cuánta gente de cada oficio se busca cuando nadie ha dicho nada más. */
const PESO: Record<string, number> = { programador: 1.6, almacen: 1.4, disenador: .5, encargado: 0, director: 0 }
/** Tú dices un número y recursos humanos lo reparte: primero lo que falta hoy y después lo que pedirá la empresa cuando sea así de grande. */
export function reparteGente(S: Estado, e: Empresa, N: number, s: 0 | 1 | 2 = 1): Pedido[] {
  N = Math.floor(N); if (N < 1) return []; const D = depsDe(e).filter(d => d.id !== 'direccion'), L: Pedido[] = [], T = gente(e) + porLlegar(e) + 1 + N, puesto = (p: string) => suma(L, q => q.puesto === p ? q.n : 0), hay = (p: string) => cuantos(e, p) + porLlegar(e, p) + puesto(p), en = (d: Dep) => suma(d.pu, hay), queda = () => N - suma(L, q => q.n)
  const mete = (dep: string, pu: string, n: number, cat?: number) => { n = Math.min(Math.floor(n), queda(), topePlaza(e, pu)); if (n < 1) return; const E = escala(pu), c = E.length > 1 ? cat ?? Math.max(1, base(pu)) : undefined, y = L.find(q => q.puesto === pu && q.cat === c && q.dep === dep); if (y) y.n += n; else L.push({ dep, puesto: pu, n, s, ...(c !== undefined ? { cat: c } : {}) }) }
  for (const f of faltan({ ...S }, e)) { const d = D.find(d => d.pu.includes(f.puesto)); if (d) mete(d.id, f.puesto, f.n - porLlegar(e, f.puesto), f.cat) }
  /* la gente de apoyo crece con el tamaño; el resto va a hacer el trabajo de la casa */
  const F = ['operaciones', 'producto', 'inversion'], ap = D.filter(d => !F.includes(d.id)).map(d => ({ d, h: Math.max(0, (d.id === 'estudios' && T < 35 ? 0 : pide(e, d.id, T)) - en(d)) })).filter(x => x.h >= .5), fu = D.filter(d => F.includes(d.id)), R = queda(), H = suma(ap, x => x.h), parte = fu.length ? Math.min(R * .62, H) : R
  if (H) for (const x of ap.sort((a, b) => b.h - a.h)) reparte(x.d, Math.max(R > ap.length * 2 ? 1 : 0, Math.round(x.h / H * parte)))
  const P = fu.flatMap(d => d.pu.map(p => ({ d, p, w: (PESO[p] ?? 1) * (p === 'almacen' && e.op.tresPL ? .2 : 1) * (1 + cuantos(e, p)) }))).filter(x => x.w), W = suma(P, x => x.w), R2 = queda(); for (const x of P.sort((a, b) => b.w - a.w)) reparte(x.d, Math.ceil(x.w / W * R2), x.p)
  for (let v = 0; queda() > 0 && v < 9; v++) for (const d of fu.length ? fu : D) { const pu = d.pu.filter(p => PESO[p] !== 0); if (queda() > 0 && pu.length) mete(d.id, pu[v % pu.length], Math.max(1, queda() / 3)) }
  return L
  /** Con unas cuantas personas en un departamento, una de ellas manda. */
  function reparte(d: Dep, n: number, p = d.pu.filter(p => PESO[p] !== 0).sort((a, b) => hay(a) / (PESO[a] ?? 1) - hay(b) / (PESO[b] ?? 1))[0]) { if (!p || n < 1) return; const E = escala(p), m = E.findIndex(x => x.manda); if (m > 0 && en(d) + n >= 5 && !jefe(e, d) && !gentes(e, d).some(q => catDe(q) >= m) && !L.some(q => q.dep === d.id && (q.cat ?? 0) >= m) && n > 1) { mete(d.id, p, 1, m); n-- } mete(d.id, p, n) }
}
/** Lo encarga: se reparte, se abren las plazas y, si no caben, buscan oficina. */
export function pideGente(S: Estado, e: Empresa, N: number, s: 0 | 1 | 2 = 1): string | true { const L = reparteGente(S, e, N, s), r = abrePlazas(S, e, L); if (r === true && !persDe(e).oficina && huecoPlazas(e) < 0) ponPers(e, { oficina: true }); return r }
/** Cambia cuántas se buscan. Con lo ya cubierto o menos, la plaza se cierra. */
export function ajustaPlaza(e: Empresa, id: string, n: number): true { const p = e.plazas?.find(p => p.id === id); if (p) { p.n = n; if (p.n <= p.ok) e.plazas = e.plazas!.filter(q => q !== p) } return true }
/** Cuánta gente llega cada semana a una búsqueda. */
export const ritmoPlaza = (e: Empresa, p: Pick<Plaza, 'n' | 'ok' | 's' | 'cat' | 'puesto'>) => (.45 + (p.n - p.ok) * .16) * (1 + Math.min(1.2, cuantos(e, 'rrhh') * .3) + e.marca / 130) * PAGAS[p.s].v * (escala(p.puesto)[p.cat ?? 0]?.manda ? .55 : 1)
/** Las semanas que faltan, a ojo. */
export function semanasPlaza(e: Empresa, p: Plaza) { let r = p.n - p.ok, w = 0; while (r > .4 && w < 60) { r -= Math.min(r, ritmoPlaza(e, { ...p, n: r, ok: 0 })); w++ } return Math.max(1, w) }
/** Cada lunes llega gente. Se para sola si no hay sitio o no hay dinero para pagarles. */
export function semanaPlazas(S: Estado, e: Empresa) {
  if (!e.plazas?.length) return; if (!opera(e)) { if (e.estado !== 'tramite') e.plazas = []; return } const quien = quienContrata(e)
  for (const p of [...e.plazas]) {
    const queda = p.n - p.ok, m1 = mesPlaza(S, e, p.puesto, p.cat, p.s), c1 = buscaPlaza(S, p.puesto, p.cat), sitio = e.modelo === 'local' ? 1e9 : Math.floor(cap(e) * 1.12) - gente(e) - 1, libre = e.caja - Math.max(0, e.ivaRep - e.ivaSop) - Math.max(0, e.fisc.is) - gastoFijo(S, e) * .8
    if (p.puesto === 'director' && cuantos(e, 'director')) { e.plazas = e.plazas!.filter(q => q !== p); continue }
    if (sitio < 1) { p.no = 'sitio'; continue } const paga = Math.floor(libre / (m1 * 2 + c1)); if (paga < 1) { p.no = 'dinero'; continue } p.no = undefined
    const k = Math.min(queda, sitio, paga, poisson(S, ritmoPlaza(e, p))); if (k < 1) continue
    const E = escala(p.puesto), jefes = !!E[p.cat ?? 0]?.manda, uno = p.puesto === 'director' || jefes || e.plantilla.length < CON_NOMBRE, nom = uno ? Math.min(k, 12) : 0, t = PUESTOS[p.puesto].n, l: string[] = []
    huella(S, { k: 'equipo', key: 'g' + p.puesto }, e, () => {
    for (let i = 0; i < nom; i++) { const q = ficha(S, e, { puesto: p.puesto, n: 1, x: '', ...(p.cat !== undefined ? { cat: p.cat } : {}) }); q.sueldo = Math.round(q.sueldo * PAGAS[p.s].k / 100) * 100; q.animo = lim(q.animo + (p.s - 1) * 8, 0, 100); if (p.s === 2) q.prod = lim(q.prod * 1.05, .3, 1.8); l.push(q.n) }
    const r = k - nom; if (r > 0) engorda(e, p.puesto, r, sueldoPlaza(S, e, p.puesto, p.cat, p.s), lim(normal(S, .97 + (p.s - 1) * .05, .05), .75, 1.25) * rinde({ puesto: p.puesto, cat: p.cat }), 70 + (p.s - 1) * 6)
    gasta(S, e, k * c1, 'personal'); p.ok += k; const fin = p.ok >= p.n; if (fin) e.plazas = e.plazas!.filter(q => q !== p)
    apunta(S, e, 'rrhh', quien, k > 1 ? `Entran ${k} personas` : l.length ? `Entra ${l[0]}` : 'Entra una persona', `${t}. ${fin ? 'Ya están todas las plazas que pediste.' : `Van ${p.ok} de ${p.n}.`}`) }); if (p.ok >= p.n) S.aviso.push({ t: p.n > 1 ? `Cubiertas las ${p.n} plazas de ${t.toLowerCase()}` : `Cubierta la plaza de ${t.toLowerCase()}`, x: e.n, d: S.dia, e: e.id })
  }
}
