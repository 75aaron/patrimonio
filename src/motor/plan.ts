// El plan de cada empresa: qué hace, para quién, cómo cobra, dónde se anuncia, en qué invierte cada mes y qué proyectos lanza.
import { gente } from './gente.ts'
import type { Empresa, Estado, Plan0 } from './tipos.ts'
import { eur, lim, nota, suma, redondo } from './base.ts'
import { negocio } from '../datos/negocios.ts'
import { COBRO, PLANES, POSICION, PROPIA, PROYECTOS, canales, type Area, type Mod, type Proyecto } from '../datos/planes.ts'
import { gasta, pivotar } from './empresa.ts'
import { extras, masProyectos, maxProyectos } from './departamentos.ts'
import { gestionado } from './mesa.ts'
import { cede } from './cifras.ts'
import { pais } from '../datos/paises.ts'
export const idea = (neg: string, id?: string) => id === 'propia' ? PROPIA : PLANES[neg]?.ideas.find(i => i.id === id)
export const publico = (neg: string, id?: string) => PLANES[neg]?.pub.find(p => p.id === id)
export const proyectosDe = (e: Empresa): Proyecto[] => [...PROYECTOS[e.modelo] ?? [], ...masProyectos(e)]
export interface Mods extends Required<Mod> { af: number; margen: number; exige: number }
const UNO: Mods = { dem: 1, riv: 1, mvp: 1, ref: 1, rep: 1, coste: 1, viral: 1, conv: 1, cpc: 1, tam: 1, cal: 0, cobro: 1, hora: 1, vel: 1, af: 1, margen: 0, exige: 0 }
/** Lo que supone un plan antes de saber si gustará: multiplicadores sobre la media del sector. */
export function modsPlan(neg: string, p?: Plan0, extra: Mod[] = []): Mods {
  if (!p) { if (!extra.length) return UNO } const k = { ...UNO }, i = p && idea(neg, p.idea), u = p && publico(neg, p.pub), c = p && COBRO[neg]?.find(c => c.id === p.cobro)
  for (const m of [i?.m, u?.m, p && POSICION.find(x => x.id === p.pos)?.m, c?.m, ...extra]) if (m) for (const q in m) { const z = q as keyof Mod; if (z === 'cal') k.cal += m.cal!; else k[z] *= m[z]! }
  k.af = i && u ? i.af[u.id] ?? (i.id === 'propia' ? 1 : .85) : 1; k.margen = c?.margen ?? 0; k.exige = Math.max(u?.exige ?? 0, (p && POSICION.find(x => x.id === p.pos)?.exige) || 0); return k
}
/** Mercado que suman los países donde ya se vende, en veces el de España. */
export const extrasPais = (e: Empresa) => e.paises?.length ? suma(e.paises, q => pais(q.p).tam * (q.k ?? 0)) : 0
export const mods = (e: Empresa) => { const x = extras(e), X = extrasPais(e); if (X && e.modelo !== 'industria') x.push({ tam: 1 + X, dem: 1 + .3 * X ** .75 }); if (e.hechos?.length) for (const p of proyectosDe(e)) if (e.hechos.includes(p.id)) x.push(p.m); return modsPlan(e.neg, e.plan, x) }
/** Hay públicos que no te miran hasta que la calidad y el nombre acompañan. */
export const llega = (k: Mods, calidad: number, marca: number) => k.exige ? lim((calidad * .62 + marca * .5 - k.exige + 34) / 34, .22, 1.15) : 1
/** Lo que cobra de media quien hace lo mismo que tú. */
export const refPrecio = (S: Estado, e: Empresa) => { const x = negocio(e.neg)?.x ?? {}; return (x.pvp ?? x.precio ?? 0) * S.macro.precios * mods(e).ref }
export const niv = (e: Empresa, a: Area) => e.niv?.[a] ?? 0
/** Visitas que trae la publicidad de hoy, repartida por canales. Cada uno se satura por su cuenta. */
export function visitas(e: Empresa, gasto: number, cpc: number, sat: number, k: Mods): number {
  if (!gasto) return 0; const L = canales(negocio(e.neg)), mix = e.mix, t = mix ? suma(L, c => mix[c.id] ?? 0) : 0; cpc *= k.cpc
  if (!mix || !t) return gasto / cpc * (1 + gasto / sat) ** -.62
  e.op.sat = sat; const cv = (e.op.cv ??= {}); let s = 0
  for (const c of L) { const a = gasto * (mix[c.id] ?? 0) / t; if (!a) continue; const v = a / (cpc * c.cf) * (c.af[e.plan?.pub ?? ''] ?? 1) * (1 + a / (sat * .72)) ** -.62; s += v; const q = (cv[c.id] ??= [0, 0]); q[0] = q[0] * .965 + a; q[1] = q[1] * .965 + v }
  return s
}
/** Cuánto nombre deja la publicidad: un cartel deja más que un clic. */
export const huellaMarca = (e: Empresa) => { const L = canales(negocio(e.neg)), t = e.mix ? suma(L, c => e.mix![c.id] ?? 0) : 0; return t ? suma(L, c => (e.mix![c.id] ?? 0) * c.marca) / t : 1 }
/** Pone euros al día en un canal sin tocar los demás. */
export function ponCanal(e: Empresa, id: string, eurDia: number) { const L = canales(negocio(e.neg)), t = e.mix ? suma(L, c => e.mix![c.id] ?? 0) : 0, hoy = Object.fromEntries(L.map((c, i) => [c.id, t ? (e.op.ads ?? 0) * (e.mix![c.id] ?? 0) / t : i ? 0 : e.op.ads ?? 0])); hoy[id] = eurDia; e.op.ads = suma(Object.values(hoy) as number[], x => x); e.mix = hoy as Record<string, number> }
export const enCanal = (e: Empresa, id: string) => { const L = canales(negocio(e.neg)), t = e.mix ? suma(L, c => e.mix![c.id] ?? 0) : 0; return t ? (e.op.ads ?? 0) * (e.mix![id] ?? 0) / t : L[0].id === id ? e.op.ads ?? 0 : 0 }
/* ---------- inversión de cada mes ---------- */
export const inversionMes = (e: Empresa) => suma(Object.values(e.areas ?? {}), x => x)
/** Cuánto hace falta al mes para que un área se note, según lo que factura la empresa. */
export const escala = (S: Estado, e: Empresa) => { const u = e.meses.slice(-3); return 220 * S.macro.precios + (u.length ? suma(u, m => m.ventas - (m.lv ?? 0)) / u.length : 0) * .045 }
export function diaPlan(S: Estado, e: Empresa) {
  const A = e.areas; if (A || e.niv) { const N = (e.niv ??= { producto: 0, clientes: 0, marca: 0, equipo: 0 }), esc = escala(S, e), hay = e.caja + (e.bolsillo ? Math.max(0, S.j.efectivo - 150) : 0), tot = A ? inversionMes(e) / 30 * 1.21 : 0, paga = tot > 0 && hay > tot * 5
    for (const a of Object.keys(N) as Area[]) { const v = paga ? A![a] ?? 0 : 0; if (v) gasta(S, e, v / 30, a === 'equipo' ? 'personal' : a === 'marca' ? 'marketing' : 'otros'); N[a] += (1 - Math.exp(-v / esc) - N[a]) * .017 } }
  if (e.proys?.length) for (const p of e.proys.filter(p => p.fin <= S.dia)) { const q = proyectosDe(e).find(x => x.id === p.id); e.proys = e.proys.filter(x => x !== p); (e.hechos ??= []).push(p.id); if (q) { if (q.marca) e.marca = lim(e.marca + q.marca, 1, 100); if (q.m.ref && e.op.precio && cede(S, e, 'precio')) e.op.precio = red(e.op.precio * q.m.ref); nota(S, 'bien', `${e.n}: ${q.n[0].toLowerCase()}${q.n.slice(1)}, hecho`, q.x); S.aviso.push({ t: `Proyecto terminado: ${q.n[0].toLowerCase()}${q.n.slice(1)}`, d: S.dia }) } }
}
const red = (v: number) => v < 15 ? Math.round(v * 100 / 5) * 5 / 100 : v < 60 ? Math.round(v * 2) / 2 : Math.round(v)
/** Por qué no se puede lanzar todavía un proyecto. */
export function falta(S: Estado, e: Empresa, p: Proyecto): string | null {
  const c = p.e * S.macro.precios, u = e.meses.slice(-3), v = u.length ? suma(u, m => m.ventas) / u.length : 0
  if (p.pide) { const [q, n] = p.pide; if (q === 'ventas' && v < redondo(n * S.macro.precios)) return `Con ${eur(redondo(n * S.macro.precios))} de ventas al mes`; if (q === 'clientes' && (e.op.clientes ?? 0) < n) return `Con ${n} clientes`; if (q === 'sl' && e.forma !== 'sl') return 'Hace falta ser una SL'; if (q === 'gente' && gente(e) < n) return `Con ${n} personas`; if (q === 'aum' && gestionado(e) < n) return `Con ${eur(n)} de clientes`; if (q === 'fama' && (e.op.fama ?? 0) < n) return `Con fama ${n}` }
  if (e.op.fase === 'desarrollo' && p.id !== 'registro') return 'Cuando esté lanzada'; return e.caja < c * 1.21 ? `Cuesta ${eur(c * 1.21)}` : null
}
export function lanzaProyecto(S: Estado, e: Empresa, id: string): string | true { const p = proyectosDe(e).find(p => p.id === id); if (!p || e.hechos?.includes(id) || e.proys?.some(x => x.id === id)) return 'Ya está en marcha.'; const f = falta(S, e, p); if (f) return f + '.'; if ((e.proys?.length ?? 0) >= maxProyectos(e)) return `Con ${maxProyectos(e)} proyectos a la vez ya vais justos. Con responsables en los departamentos podríais con más.`; gasta(S, e, p.e * S.macro.precios, 'otros'); (e.proys ??= []).push({ id, fin: S.dia + p.dias }); nota(S, 'tuyo', `${e.n} empieza un proyecto`, `${p.n}. Unos ${p.dias} días.`); return true }
/* ---------- decidir y cambiar ---------- */
/** Hasta que no vendes nada, cambiar de plan es gratis: solo existe en tu cabeza. */
export const enPapel = (e: Empresa) => !e.plan || (e.op.ped ?? 0) + (e.op.hechos ?? 0) + (e.op.clientes ?? 0) + (e.op.aum ?? 0) === 0 && e.op.fase !== 'lanzado'
export function ponPlan(S: Estado, e: Empresa, p: Plan0) {
  const a = e.plan, libre = enPapel(e), r0 = mods(e); e.plan = { ...p }; const r1 = mods(e)
  if (e.op.precio && (libre || e.usos?.mioprecio === undefined)) e.op.precio = red(e.op.precio * r1.ref / r0.ref); if (e.op.need && e.op.fase === 'desarrollo') e.op.need *= r1.mvp / r0.mvp
  if (libre) return
  if (a!.idea !== p.idea) pivotar(S, e)
  if (a!.pub !== p.pub) { e.marca = Math.max(1, e.marca * .84); if (e.op.clientes) e.op.clientes *= .86; if (e.op.fama) e.op.fama *= .85; nota(S, 'tuyo', `${e.n} cambia de público`, `Ahora os dirigís a: ${publico(e.neg, p.pub)?.n.toLowerCase()}.`) }
  if (a!.pos !== p.pos) { e.marca = Math.max(1, e.marca * .9); e.satis = lim(e.satis - 5, 0, 100); nota(S, 'tuyo', `${e.n} cambia de posición`, `Ahora: ${POSICION.find(x => x.id === p.pos)?.n.toLowerCase()}.`) }
  if (a!.cobro !== p.cobro) { if (e.op.clientes) e.op.clientes *= p.cobro === 'anuncios' ? 1 : a!.cobro === 'anuncios' ? .12 : .8; e.satis = lim(e.satis - 8, 0, 100); nota(S, 'tuyo', `${e.n} cambia la forma de cobrar`) }
}
/** Lo que se le puede decir a alguien que duda, sin prometer nada. */
export function resumen(neg: string, p: Plan0): [string, string, number][] {
  const k = modsPlan(neg, p), n = negocio(neg), w = (v: number, a: number, b: number, l: [string, string, string]) => v < a ? l[0] : v > b ? l[2] : l[1], o: [string, string, number][] = []
  o.push(['Encaje con ese público', w(k.af, .9, 1.12, ['Flojo', 'Normal', 'Muy bueno']), k.af < .9 ? -1 : k.af > 1.12 ? 1 : 0]); o.push(['Gente interesada', w(k.dem * k.tam, .72, 1.18, ['Poca', 'Normal', 'Mucha']), k.dem * k.tam < .72 ? -1 : k.dem * k.tam > 1.18 ? 1 : 0]); o.push(['Competencia', w(k.riv, .85, 1.15, ['Poca', 'Normal', 'Feroz']), k.riv < .85 ? 1 : k.riv > 1.15 ? -1 : 0])
  if (n.modelo === 'producto' || n.modelo === 'saas') { o.push(['Llegar a un cliente', w(k.cpc / k.conv, .85, 1.2, ['Barato', 'Normal', 'Caro']), k.cpc / k.conv < .85 ? 1 : k.cpc / k.conv > 1.2 ? -1 : 0]); o.push([n.modelo === 'saas' ? 'Tiempo que se quedan' : 'Vuelven a comprar', w(k.rep, .88, 1.15, ['Poco', 'Normal', 'Mucho']), k.rep < .88 ? -1 : k.rep > 1.15 ? 1 : 0]) }
  if (n.modelo === 'servicios') o.push(['Tardan en pagar', w(k.cobro, .85, 1.2, ['Poco', 'Normal', 'Mucho']), k.cobro < .85 ? 1 : k.cobro > 1.2 ? -1 : 0]); if (n.modelo === 'saas') o.push(['Trabajo hasta lanzar', w(k.mvp, .9, 1.15, ['Poco', 'Normal', 'Mucho']), k.mvp < .9 ? 1 : k.mvp > 1.15 ? -1 : 0])
  return o
}
