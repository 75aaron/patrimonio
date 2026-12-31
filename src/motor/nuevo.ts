// Lo nuevo dentro de cada empresa: productos, líneas, áreas de actividad e investigación. Todo sale de su caja y nada está asegurado.
import type { Empresa, Estado } from './tipos.ts'
import { elige, entre, eur, lim, normal, nota, opera, prob, redondo, suma, viva } from './base.ts'
import { negocio } from '../datos/negocios.ts'
import { AREAS_N, catalogo, cercania, focosDe, lanzaDe, type Foco, type Lanza, type Tipo } from '../datos/nuevo.ts'
import type { Mod } from '../datos/planes.ts'
import { gasta, nuevaEmpresa, vende } from './empresa.ts'
import { gente } from './gente.ts'
import { mods, niv } from './plan.ts'
import { quienMira } from './cifras.ts'
import { depsDe } from '../datos/departamentos.ts'
import { jefe } from './departamentos.ts'
import { apunta } from './mando.ts'
import { huella } from './deshacer.ts'
type Res = string | true
/** base: ventas al mes si todo va como se espera · ex: cómo ha gustado (1, lo esperado) · act: lo que queda en edificios, máquinas o préstamos · fz: fuerza que le queda · h: [día, ventas, resultado] de cada mes */
export interface Linea { id: string; k: string; t: Tipo; n: string; ic: string; d: number; fin: number; est: 'prep' | 'lista' | 'venta' | 'cerrada'; inv: number; gas: number; act: number; base: number; ex: number; cal: number; precio: number; ads: number; prueba?: boolean; nota?: number; sal?: number; fz: number; h: [number, number, number][]; mv: number; mn: number; gan: number; ver: number; rojo: number; obra?: { q: 'amplia' | 'renueva'; fin: number; base: number }; para?: boolean; dep?: number }
/** mes: euros al mes · niv: nivel de cada camino · av: de 0 a 1 en el nivel de ahora · cu: lo que cuesta ese nivel · hall: hallazgos sin aprovechar */
export interface Idi { mes: number; foco: string; auto?: boolean; niv: Record<string, number>; av: number; cu: number; st: number; anio: number; tot: number; pat: { n: string; d: number }[]; hall: number; h: { d: number; t: string; x: string; b?: boolean }[] }
export interface IdeaN { id: string; k: string; que: 'lanza' | 'amplia' | 'renueva' | 'idi'; l?: string; n: string; x: string; inv: number; d: number; fin: number; q: string }
/* ---------- cuentas de la casa ---------- */
/** Ventas al mes de lo de siempre, sin contar lo nuevo. */
export const ventasBase = (e: Empresa) => { if (e.modelo === 'participada') return (e.op.ventas ?? 0) / 12; const u = e.meses.slice(-3); return u.length ? Math.max(0, suma(u, m => m.ventas - (m.lv ?? 0)) / u.length) : 0 }
export const lineas = (e: Empresa) => (e.lin ?? []).filter(l => l.est !== 'cerrada')
const vendiendo = (e: Empresa) => lineas(e).filter(l => l.est === 'venta')
const datos = (e: Empresa, l: Linea): Lanza => l.k === 'px' ? PUNTERO : lanzaDe(e.neg, e.modelo, l.k) ?? AREAS_N[0]
/** Lo que sale de un hallazgo del laboratorio: menos dudas y mucho más recorrido. */
export const PUNTERO: Lanza = { id: 'px', t: 'producto', n: 'Producto salido del laboratorio', x: 'Usa un hallazgo vuestro. Nadie más puede hacerlo.', ic: 'chip2', riesgo: .24, margen: .55, dias: 150, vida: 60, tam: .9, k: 2.4, min: 9000 }
export const maxNuevos = (e: Empresa) => Math.min(14, 1 + Math.floor(depsDe(e).filter(d => jefe(e, d)).length / 2) + Math.floor(Math.sqrt(gente(e)) / 3))
export const enPrep = (e: Empresa) => lineas(e).filter(l => l.est === 'prep' || l.est === 'lista').length
/** Lo que se suele poner para que salga bien, sin IVA. */
export const normalInv = (S: Estado, e: Empresa, a: Lanza) => redondo(Math.max(a.min * S.macro.precios, a.t === 'area' ? 0 : ventasBase(e) * a.k!))
const baseDe = (S: Estado, e: Empresa, a: Lanza, inv: number) => {
  const P = S.macro.precios; if (a.t === 'area') { const T = a.tope!, i = inv / P; return T * (1 - Math.exp(-i * a.rot! / T)) / 12 * (.88 + .22 * cercania(e.neg, a, e.op.sector)) }
  const n = normalInv(S, e, a); return Math.max(ventasBase(e), n / a.k!) / P * a.tam! * (inv / n) ** .55
}
const FIJO = (a: Lanza) => a.margen * (a.t === 'area' ? .28 * (1 - .7 * (a.activo ?? 0)) : .24)
const costeV = (e: Empresa, a: Lanza) => lim((1 - a.margen) * (a.t === 'area' ? 1 : mods(e).coste), .05, .97)
const beta = (cv: number, cal: number) => 1 / (1 - cv) * lim(1 - (cal - 55) / 140, .55, 1.4)
export const saber = (e: Empresa) => e.idi ? suma(Object.values(e.idi.niv), n => n) : 0
const calidad = (S: Estado, e: Empresa, a: Lanza, inv: number) => lim(44 + quienMira(e, 'precio').ac * 11 + niv(e, 'producto') * 8 + Math.min(16, saber(e) * 2.6) + 7 * Math.log2(Math.max(.2, inv / normalInv(S, e, a))) + (e.satis - 60) * .08, 15, 97)
const animo = (S: Estado, e: Empresa, a: Lanza, cal: number) => ({ mu: -.03 - a.riesgo * .36 + (cal - 55) / 110 + (a.t === 'area' ? cercania(e.neg, a, e.op.sector) * .12 - .05 : 0) + e.marca / 520, sg: .16 + .6 * a.riesgo })
const saturado = (e: Empresa) => 1 / (1 + .06 * Math.max(0, vendiendo(e).filter(l => l.t !== 'area').length - 3))
export const demanda = (S: Estado, e: Empresa) => S.macro.demanda[(negocio(e.neg)?.sector ?? e.op.sector ?? 'profesional') as 'online'] ?? 1
/** Un mes a pleno ritmo: ventas y lo que queda. ex: si gusta más o menos de lo esperado. */
function mesDe(S: Estado, e: Empresa, a: Lanza, q: { base: number; ex: number; cal: number; precio: number; ads: number; r?: number; fz?: number }) {
  const P = S.macro.precios, r = q.r ?? 1, cv = costeV(e, a), pub = Math.min(1.12, .46 + .62 * (1 - Math.exp(-q.ads / Math.max(1, q.base * P * .045))) + e.marca / 420), u = q.base * P * q.ex * r * (q.fz ?? 1) * Math.exp(-beta(cv, q.cal) * (q.precio - 1)) * pub * demanda(S, e) * saturado(e), v = u * q.precio, dir = u * cv, per = q.base * P * FIJO(a) * (.5 + .5 * r) * (.5 + .5 * Math.min(1.4, q.ex))
  return { v, dir, per, neto: v - dir - per - q.ads }
}
/** El precio que recomiendan, en veces lo habitual. */
export const precioN = (e: Empresa, a: Lanza, cal: number) => { const cv = costeV(e, a); return Math.round(lim(cv + 1 / beta(cv, cal), .75, 1.6) * 50) / 50 }
/** Lo que recomiendan gastar al mes en anunciarlo. */
export function adsN(S: Estado, e: Empresa, a: Lanza, base: number, ex = 1): number { const s = base * S.macro.precios * .045, k = base * S.macro.precios * ex * a.margen * .62 / Math.max(1, s); return k > 1 ? redondo(s * Math.min(2, Math.log(k))) : 0 }
export interface Previsto { base: number; cal: number; precio: number; ads: number; dias: number; mal: number; normal: number; bien: number; ventas: number; vuelve: number | null; total: number }
/** Lo que cabe esperar antes de decidir. Quien sabe más se equivoca menos, pero nadie lo sabe seguro. */
export function preve(S: Estado, e: Empresa, a: Lanza, inv: number, precio?: number, ads?: number, prueba = true): Previsto {
  const base = baseDe(S, e, a, inv), cal = calidad(S, e, a, inv), { mu, sg } = animo(S, e, a, cal), p = precio ?? precioN(e, a, cal), g = ads ?? adsN(S, e, a, base), con = (z: number) => mesDe(S, e, a, { base, cal, precio: p, ads: g, ex: Math.exp(mu + z * sg) }), n = con(.1), am = amortiza(a, inv * (a.activo ?? 0)), t = inv * (1 - (a.activo ?? 0) * .9)
  return { base, cal, precio: p, ads: g, dias: a.dias + (prueba ? 25 : 0), mal: con(-1).neto - am, normal: n.neto - am, bien: con(1).neto - am, ventas: n.v, vuelve: n.neto - am > 0 ? t / (n.neto - am) + (a.t === 'producto' ? 3 : 7) : null, total: inv * (prueba ? 1.06 : 1) }
}
const VIDA: Record<string, number> = { alquileres: 0, prestar: 0, solar: 28, hoteles: 26, datos: 13 }
const amortiza = (a: Lanza, act: number) => { const y = VIDA[a.id] ?? 11; return y ? act / y / 12 : 0 }
const IVA: Record<string, number> = { prestar: 0, salud: 0, escuela: 0, alimentos: .1, viajes: .1, hoteles: .1, cafes: .1 }
/* ---------- lanzar ---------- */
export function lanza(S: Estado, e: Empresa, k: string, q: { n?: string; inv: number; precio?: number; ads?: number; prueba?: boolean }): Res {
  const a = k === 'px' ? PUNTERO : lanzaDe(e.neg, e.modelo, k); if (!a) return 'Eso ya no se puede lanzar.'; if (!opera(e) || e.estado !== 'activa') return 'Primero tiene que abrir la empresa.'; if (e.op.fase === 'desarrollo') return 'Primero lanzad lo que ya estáis haciendo.'
  if (k === 'px' && !e.idi?.hall) return 'Hace falta un hallazgo del laboratorio.'; if (a.t === 'area' && e.forma !== 'sl') return 'Para abrir un área nueva hace falta ser una SL.'; if (enPrep(e) >= maxNuevos(e)) return `Ya preparáis ${enPrep(e)} a la vez. Con más responsables y más gente podríais con más.`
  const inv = Math.max(q.inv, normalInv(S, e, a) * .4), T = inv * (q.prueba ? 1.06 : 1); if (e.caja < T * 1.21) return `Hacen falta ${eur(T * 1.21)} y en la caja hay ${eur(Math.max(0, e.caja))}.`
  const p = preve(S, e, a, inv, q.precio, q.ads, q.prueba), { mu, sg } = animo(S, e, a, p.cal), n = (q.n ?? '').trim() || a.n
  ;(e.lin ??= []).push({ id: 'l' + ++S.cont, k, t: a.t, n, ic: a.ic, d: S.dia, fin: S.dia + Math.round(p.dias * entre(S, .92, 1.25)), est: 'prep', inv: T, gas: 0, act: 0, base: p.base, ex: lim(Math.exp(normal(S, mu, sg)), .03, 3.4), cal: p.cal, precio: p.precio, ads: p.ads, ...(q.prueba ? { prueba: true } : {}), fz: 1, h: [], mv: 0, mn: 0, gan: 0, ver: 1, rojo: 0 }); if (k === 'px') e.idi!.hall--
  nota(S, 'tuyo', `${e.n} prepara algo nuevo: ${n}`, `${eur(T)} repartidos en unos ${Math.round(p.dias / 30)} meses.`); return true
}
/** Paga una parte de lo que cuesta: lo que se queda en edificios o máquinas no es un gasto. */
function paga(S: Estado, e: Empresa, l: Linea, v: number) { const f = datos(e, l).activo ?? 0; if (f) { e.caja -= v * f * 1.21; e.ivaSop += v * f * .21; l.act += v * f } const g = v * (1 - f); if (g) { gasta(S, e, g, 'otros'); e.mes.ln = (e.mes.ln ?? 0) - g; l.mn -= g } l.gas += v }
export function alaventa(S: Estado, e: Empresa, l: Linea) {
  l.est = 'venta'; l.sal = S.dia; l.fz = 1; const a = datos(e, l); if (a.marca) e.marca = lim(e.marca + a.marca * Math.min(1, l.ex), 1, 100); nota(S, 'bien', `${e.n} ya vende ${l.n}`, a.t === 'area' ? 'Es un negocio nuevo dentro de la empresa.' : undefined); S.aviso.push({ t: `${l.n} ya está en marcha`, x: `${e.n}. Mira cómo va en «Crecer».`, d: S.dia, e: e.id, k: 'ok' })
}
export const laLinea = (e: Empresa | undefined, id: string) => e?.lin?.find(l => l.id === id && l.est !== 'cerrada')
/** Un tiempo y un dinero más antes de salir. */
export function remata(S: Estado, e: Empresa, l: Linea): number { const v = l.inv * .25; l.est = 'prep'; l.inv += v; l.fin = S.dia + Math.max(20, Math.round((l.fin - l.d) * .35)); l.ex = lim(l.ex * entre(S, 1.08, 1.5), .03, 3); l.cal = lim(l.cal + 7, 0, 98); l.prueba = false; return v }
/** Se deja: se recupera algo de lo que queda. */
export function deja(S: Estado, e: Empresa, l: Linea, f = .62): number { const v = l.act * f + (l.est === 'venta' ? 0 : l.gas * .06); e.caja += v; l.est = 'cerrada'; l.act = 0; nota(S, 'tuyo', `${e.n} deja ${l.n}`, v > 100 ? `Se recuperan ${eur(v)}.` : undefined); return v }
/* ---------- cuidar lo que ya se vende ---------- */
export const ultimos = (l: Linea, n = 3) => { const u = l.h.slice(-n); return u.length ? { v: suma(u, x => x[1]) / u.length, n: suma(u, x => x[2]) / u.length } : { v: 0, n: 0 } }
export function valorLinea(S: Estado, e: Empresa, l: Linea): number {
  if (l.est === 'cerrada') return 0; if (l.est !== 'venta') return l.act * .9 + (l.gas - l.act) * .6; const t = (S.dia - l.sal!) / 30.4, cuna = Math.max(0, l.inv * (1 - (datos(e, l).activo ?? 0)) * .6 * (1 - t / 14)), u = l.h.slice(-12), n = u.length ? suma(u, x => x[2]) * 12 / u.length : 0, act = l.act * (l.k === 'alquileres' ? S.macro.vivienda / (l.dep || S.macro.vivienda) : 1), m = l.t === 'area' ? 5.2 : l.t === 'linea' ? 3.6 : 1.8; return Math.max(act * .86 + cuna, Math.min(n * m + act * .35, n > 0 ? 1e15 : 0), 0)
}
export const valorLineas = (S: Estado, e: Empresa) => e.lin ? suma(e.lin, l => valorLinea(S, e, l)) + (e.idi ? e.idi.pat.length * Math.max(2000, ventasBase(e) * .05) : 0) : 0
export const costeRenueva = (S: Estado, l: Linea) => redondo(l.inv * .42)
export function amplia(S: Estado, e: Empresa, id: string, v: number): Res {
  const l = laLinea(e, id); if (!l || l.est !== 'venta') return 'Ahora no se puede.'; if (l.obra) return 'Ya lo estáis ampliando.'; if (v < l.inv * .1) return `Por menos de ${eur(l.inv * .1)} no se nota.`; if (e.caja < v * 1.21) return `Hacen falta ${eur(v * 1.21)}.`; const a = datos(e, l), P = S.macro.precios
  let nb: number; if (a.t === 'area') { const T = a.tope!, x = l.base * 12, i0 = -Math.log(Math.max(1e-6, 1 - Math.min(.999, x / T))) * T / a.rot!; nb = T * (1 - Math.exp(-(i0 + v / P) * a.rot! / T)) / 12 } else nb = l.base * ((l.inv + v) / l.inv) ** .55
  paga(S, e, l, v); l.inv += v; l.obra = { q: 'amplia', fin: S.dia + Math.round(a.dias * .5), base: Math.max(l.base, nb) }; nota(S, 'tuyo', `${e.n} amplía ${l.n}`, `${eur(v)}. Se notará en unos ${Math.round(a.dias * .5 / 30) || 1} meses.`); return true
}
export function renueva(S: Estado, e: Empresa, id: string): Res { const l = laLinea(e, id); if (!l || l.est !== 'venta') return 'Ahora no se puede.'; if (l.obra) return 'Ya hay una versión nueva en camino.'; const v = costeRenueva(S, l), a = datos(e, l); if (e.caja < v * 1.21) return `Hacen falta ${eur(v * 1.21)}.`; paga(S, e, l, v); l.obra = { q: 'renueva', fin: S.dia + Math.round(a.dias * .55), base: l.base }; nota(S, 'tuyo', `${e.n} prepara la versión ${l.ver + 1} de ${l.n}`, eur(v)); return true }
export function vendeLinea(S: Estado, e: Empresa, id: string): Res { const l = laLinea(e, id); if (!l || l.est !== 'venta') return 'Ahora no se puede.'; if (l.h.length < 6) return 'Hace falta medio año de cuentas para que alguien la compre.'; const v = redondo(valorLinea(S, e, l) * .94); if (v < 1000) return 'Nadie pagaría nada por ella.'; e.caja += v; e.fisc.base += v - l.act; l.est = 'cerrada'; l.act = 0; nota(S, 'tuyo', `${e.n} vende ${l.n}`, `Entran ${eur(v)}.`); return true }
/** Una línea que ya anda sola pasa a ser una empresa del grupo. */
export function separa(S: Estado, e: Empresa, id: string): Res {
  const l = laLinea(e, id); if (!l || l.est !== 'venta') return 'Ahora no se puede.'; if (e.forma !== 'sl') return 'Hace falta ser una SL.'; const u = l.h.slice(-6), V = suma(u, x => x[1]) * 2, N = suma(u, x => x[2]) * 2; if (u.length < 6 || V < 9e4) return 'Tiene que llevar medio año y vender al menos 90.000 € al año.'; if (N <= 0) return 'Mientras pierda dinero, mejor dentro.'; const c = redondo(Math.max(4000, V * .01)); if (e.caja < c * 1.21) return `Notaría y abogados cuestan ${eur(c * 1.21)}.`
  const v = valorLinea(S, e, l), m = lim(N / V, .02, .6), h = nuevaEmpresa(S, 'participada', l.n, 'sl', e.distrito); h.modelo = 'participada'; h.matriz = e.id; h.local = 'estudio'; h.marca = lim(e.marca * .7, 8, 90); h.invertido = l.inv; h.delega = true; h.op = { ventas: V, margen: m, tope: Math.min(.7, m + .05), mejora: 1, mult: lim(v / (V * m), 2.5, 16), emp: personasDe(S, e, l), sector: negocio(e.neg)?.sector ?? 'profesional', que: `Nació dentro de ${e.n}`, neg: e.neg }; h.caja = Math.min(V * .04, Math.max(0, e.caja - c * 1.21) * .2); e.caja -= h.caja; S.j.horas[h.id] = 0
  const q = quienMira(e, 'precio'); h.plantilla.push({ id: ++S.cont, n: elige(S, ['Berta Solà', 'Iván Crespo', 'Naoual Haddad', 'Marc Oliveras', 'Júlia Ferrer', 'Tomás Beltrán']), puesto: 'director', sueldo: redondo(lim(52000 + V * .0009, 52000, 280000)), prod: lim(q.ac * .9 + entre(S, 0, .25), .7, 1.35), animo: 74, desde: S.dia, sabido: true, anos: 12 }); S.empresas.push(h); gasta(S, e, c, 'otros'); l.est = 'cerrada'; l.act = 0; nota(S, 'tuyo', `${l.n} ya es una empresa`, `Pertenece a ${e.n}. Tiene sus cuentas y su propia dirección.`); return true
}
export const personasDe = (S: Estado, e: Empresa, l: Linea) => Math.max(1, Math.round(l.base * 12 * FIJO(datos(e, l)) * (.5 + .5 * Math.min(1.4, l.ex)) / 34000 + ultimos(l).v * 12 / S.macro.precios / 420000))
/* ---------- cada día ---------- */
const TAU: Record<Tipo, number> = { producto: 2.2, linea: 4, area: 6 }
export function diaNuevo(S: Estado, e: Empresa) {
  if (e.idi) diaIdi(S, e); if (!e.lin?.length) return
  for (const l of e.lin) {
    if (l.est === 'prep') { const v = Math.max(0, l.inv - l.gas) / Math.max(1, l.fin - S.dia); l.para = v > 0 && e.caja < v * 12; if (l.para) l.fin++; else if (v) paga(S, e, l, v); if (S.dia >= l.fin) acaba(S, e, l); continue }
    if (l.est !== 'venta') continue; const a = datos(e, l), t = (S.dia - l.sal!) / 30.4
    if (l.obra && S.dia >= l.obra.fin) { if (l.obra.q === 'amplia') { l.base = l.obra.base; nota(S, 'bien', `${l.n} ya es más grande`, e.n) } else { l.ver++; l.fz = 1; l.sal = S.dia - 60; l.ex = lim(l.ex * entre(S, .84, 1.24), .05, 3.4); l.cal = lim(l.cal + 3, 0, 98); nota(S, 'bien', `Sale la versión ${l.ver} de ${l.n}`, e.n) } delete l.obra }
    l.fz *= 1 - (a.vida && t > a.vida ? .06 : a.t === 'producto' ? .004 : .0035) / 30.4; const m = mesDe(S, e, a, { ...l, r: 1 - Math.exp(-(t + .25) / TAU[l.t]) }), f = 1 / 30.4; if (l.para = e.caja < 0) m.v *= .8
    vende(S, e, m.v * f, IVA[a.id] ?? .21); gasta(S, e, m.dir * f, 'directos', a.id === 'prestar' ? 0 : .1); gasta(S, e, m.per * f, 'personal', 0); if (l.ads) gasta(S, e, l.ads * f, 'marketing'); const n = (m.v - m.dir - m.per - l.ads) * f; l.mv += m.v * f; l.mn += n; e.mes.lv = (e.mes.lv ?? 0) + m.v * f; e.mes.ln = (e.mes.ln ?? 0) + n
  }
}
function acaba(S: Estado, e: Empresa, l: Linea) {
  if (l.prueba) { l.nota = lim(l.ex * Math.exp(normal(S, 0, .1)), .02, 3); l.prueba = false; if (l.nota < .6) { l.est = 'lista'; S.decisiones.push({ id: 'd' + ++S.cont, ev: 'pruebaFloja', dia: S.dia, vence: S.dia + 20, dat: { e: e.id, l: l.id } }); return } } alaventa(S, e, l)
}
/** El cierre de mes de lo nuevo, antes de cerrar el de la empresa. */
export function mesNuevo(S: Estado, e: Empresa) {
  if (!viva(e)) return; if (e.lin) { for (const l of e.lin) { if (l.est === 'cerrada') continue; const a = datos(e, l)
    if (l.est === 'venta') { if (l.k === 'alquileres') l.dep ??= S.macro.vivienda; const am = amortiza(a, l.act); if (am) { l.act = Math.max(0, l.act - am); e.mes.otros += am; e.mes.ln = (e.mes.ln ?? 0) - am; l.mn -= am } if (l.k === 'prestar' && prob(S, S.macro.fase === 'recesion' ? .4 : .16)) { const p = l.act * entre(S, .002, S.macro.fase === 'recesion' ? .022 : .011); l.act -= p; e.mes.otros += p; e.mes.ln = (e.mes.ln ?? 0) - p; l.mn -= p; if (p > 3000) nota(S, 'mal', `Un cliente de ${l.n} no devuelve ${eur(p)}`, e.n) } }
    l.h.push([S.dia, Math.round(l.mv), Math.round(l.mn)]); if (l.h.length > 72) l.h.shift(); l.gan += l.mn; const t = l.sal === undefined ? 0 : (S.dia - l.sal) / 30.4
    if (l.est === 'venta') { l.rojo = l.mn < 0 && !l.obra ? l.rojo + 1 : 0; if (t > 5.5 && t < 6.6 && l.ver === 1) { if (l.ex > 1.35) { e.marca = lim(e.marca + 5, 1, 100); S.j.prestigio = lim(S.j.prestigio + 2, 0, 100); nota(S, 'bien', `${l.n} es un éxito`, `Vende ${eur(l.mv)} al mes en ${e.n}.`); S.aviso.push({ t: `${l.n} es un éxito`, x: `${eur(l.mv)} al mes. Quizá toque ampliarlo.`, d: S.dia, e: e.id, k: 'ok' }) } else if (l.ex < .45) nota(S, 'mal', `${l.n} no acaba de gustar`, e.n) }
      if (l.rojo >= 5 && t > (l.t === 'area' ? 14 : 8) && S.dia - (e.usos?.['pi' + l.id] ?? -999) > 260 && !S.decisiones.some(d => d.dat?.l === l.id)) { (e.usos ??= {})['pi' + l.id] = S.dia; S.decisiones.push({ id: 'd' + ++S.cont, ev: 'lineaPierde', dia: S.dia, vence: S.dia + 25, dat: { e: e.id, l: l.id, v: redondo(Math.max(500, l.inv * .18)) } }) } }
    l.mv = l.mn = 0 } if (e.lin.length > 40) { const v = e.lin.find(l => l.est === 'cerrada'); if (v) e.lin = e.lin.filter(l => l !== v) } }
  if (e.idi?.pat.length) { const v = ventasBase(e) * .004 * e.idi.pat.filter(p => S.dia - p.d < 7300).length; if (v > 1) { vende(S, e, v); e.mes.lv = (e.mes.lv ?? 0) + v; e.mes.ln = (e.mes.ln ?? 0) + v } } proponeN(S, e)
}
/* ---------- investigar ---------- */
const SUELE: Record<string, number> = { producto: .025, saas: .12, servicios: .02, local: .012, industria: .04, fondo: .04, inmo: .01, participada: .015 }
/** Lo que se suele gastar al mes en un negocio así. */
export const idiNormal = (S: Estado, e: Empresa) => redondo(Math.max(150 * S.macro.precios, ventasBase(e) * (SUELE[e.modelo] ?? .02)))
export const costeNivel = (S: Estado, e: Empresa, f: string) => redondo(Math.max((e.modelo === 'industria' ? 3e5 : 1800) * S.macro.precios, ventasBase(e) * (SUELE[e.modelo] ?? .02) * 7) * 1.55 ** (e.idi?.niv[f] ?? 0))
const mejorFoco = (S: Estado, e: Empresa): string => { const L = focosDe(e.modelo), n = (f: Foco) => e.idi?.niv[f.id] ?? 0; return [...L].sort((a, b) => n(a) - n(b))[0].id }
export function ponIdi(S: Estado, e: Empresa, mes: number) { if (!e.idi) { const f = focosDe(e.modelo)[0].id; e.idi = { mes, foco: f, auto: true, niv: {}, av: 0, cu: costeNivel(S, e, f), st: entre(S, .7, 1.5), anio: 0, tot: 0, pat: [], hall: 0, h: [] } } else e.idi.mes = Math.max(0, mes) }
export function ponFoco(S: Estado, e: Empresa, f: string): Res { const i = e.idi; if (!i) return 'Primero pon dinero.'; if (i.foco === f) return true; i.foco = f; i.auto = false; i.cu = costeNivel(S, e, f); i.av *= .25; i.st = entre(S, .7, 1.5); return true }
export const talento = (e: Empresa) => { const D = depsDe(e), p = ['producto', 'tecnologia', 'operaciones', 'direccion'].map(k => D.find(d => d.id === k)).map(d => d && jefe(e, d)).find(Boolean); return lim(.55 + (p ? p.prod * .42 : quienMira(e, 'precio').ac * .22) + niv(e, 'equipo') * .15 + Math.min(.2, saber(e) * .012), .5, 1.5) }
/** Meses que faltan al ritmo de ahora, más o menos. */
export const faltaIdi = (e: Empresa) => { const i = e.idi; return !i || i.mes < 1 ? null : (1 - Math.min(.97, i.av)) * i.cu * 1.08 / (rinde(i) * talento(e)) }
const rinde = (i: Idi) => { const tope = i.cu / 3; return i.mes <= tope ? i.mes : tope * (i.mes / tope) ** .6 }
function diaIdi(S: Estado, e: Empresa) {
  const i = e.idi!; if (i.mes < 1) return; const v = i.mes / 30.4; if (e.caja < v * 14) return; gasta(S, e, v, 'otros'); e.mes.ln = (e.mes.ln ?? 0) - v; i.anio += v; i.tot += v; i.av += rinde(i) / 30.4 / i.cu * talento(e) / i.st; if (i.av < 1) return
  const f = focosDe(e.modelo).find(f => f.id === i.foco) ?? focosDe(e.modelo)[0], az = entre(S, 0, 1), n = i.niv[f.id] ?? 0, cuenta = (t: string, x: string, b?: boolean) => { i.h.unshift({ d: S.dia, t, x, ...(b ? { b } : {}) }); if (i.h.length > 14) i.h.pop(); nota(S, b ? 'bien' : 'tuyo', `${e.n}: ${t[0].toLowerCase()}${t.slice(1)}`, x) }; i.av = 0
  if (az < .13) { i.cu = redondo(i.cu * .7); i.st = entre(S, .7, 1.5); cuenta('Un camino sin salida', `«${f.n}» no ha funcionado así. La próxima vez costará menos.`); return }
  i.niv[f.id] = n + 1; if (az > .86) { i.niv[f.id]++; i.hall++; i.pat.push({ n: f.n, d: S.dia }); e.marca = lim(e.marca + 3, 1, 100); S.j.prestigio = lim(S.j.prestigio + 2, 0, 100); cuenta('Un hallazgo', `«${f.n}» sube dos niveles, hay patente y podéis sacar un producto que nadie más tiene.`, true); S.aviso.push({ t: `Hallazgo en ${e.n}`, x: 'Hay patente y un producto nuevo posible.', d: S.dia, e: e.id, k: 'ok' }) }
  else { if (az > .7) i.pat.push({ n: f.n, d: S.dia }); cuenta(`${f.n}, nivel ${n + 1}`, az > .7 ? 'Además lo habéis patentado: otros os pagarán por usarlo.' : f.x, true); S.aviso.push({ t: `${f.n}: nivel ${n + 1}`, x: `${e.n}. ${f.x}`, d: S.dia, e: e.id, k: 'ok' }) }
  if (i.auto !== false) i.foco = mejorFoco(S, e); i.cu = costeNivel(S, e, i.foco); i.st = entre(S, .7, 1.5)
}
/** Lo que mejora la empresa todo lo investigado. */
export function modsIdi(e: Empresa): Mod[] { if (!e.idi) return []; const o: Mod[] = []; for (const f of focosDe(e.modelo)) { const n = e.idi.niv[f.id] ?? 0; if (!n) continue; const k = (1 - .82 ** n) / .18, m: Mod = {}; for (const q in f.m) { const z = q as keyof Mod; m[z] = z === 'cal' ? f.m.cal! * k : f.m[z]! ** k } o.push(m) } return o }
/** Hacienda devuelve parte de lo investigado: un 25 %, sin pasar de la mitad del impuesto. */
export function deduceIdi(e: Empresa, cuota: number): number { const i = e.idi; if (!i) return 0; const v = Math.min(i.anio * .25, cuota * .5); i.anio = 0; return v }
/* ---------- lo que propone el equipo ---------- */
function proponeN(S: Estado, e: Empresa) {
  if (e.ideas) e.ideas = e.ideas.filter(i => i.fin > S.dia && (!i.l || !!laLinea(e, i.l) && !laLinea(e, i.l)!.obra)); if (e.estado !== 'activa' || !opera(e) || e.op.fase === 'desarrollo' || gente(e) < 2 || (e.ideas?.length ?? 0) >= 3) return; const q = quienMira(e, 'precio'), est = S.auto?.est ?? 1, libre = e.caja * [.14, .24, .38][est], ya = (k: string, l?: string) => e.ideas?.some(i => i.k === k && i.l === l) || S.dia - (e.usos?.['noi' + k + (l ?? '')] ?? -999) < 260
  const da = (o: Omit<IdeaN, 'id' | 'd' | 'fin' | 'q'>) => { const i: IdeaN = { ...o, id: 'i' + ++S.cont, d: S.dia, fin: S.dia + 120, q: q.n }; if (e.cede?.nuevo && i.inv * 1.21 < e.caja * .12) { huella(S, { k: 'equipo', key: 'noi' + i.k + (i.l ?? '') }, e, () => { if (haceIdea(S, e, i) === true) apunta(S, e, 'direccion', q.n, `Lanza ${i.n}`, i.x, i.inv) }); return } (e.ideas ??= []).push(i); if (S.dia - (e.usos?.diidea ?? -999) > 150 && !S.empresas.some(q => S.dia - (q.usos?.diidea ?? -999) < 24)) { (e.usos ??= {}).diidea = S.dia; S.aviso.push({ t: `${q.n.split(' ')[0]} propone ${i.que === 'lanza' ? 'lanzar algo nuevo' : i.que === 'amplia' ? `ampliar ${i.n}` : i.que === 'renueva' ? `renovar ${i.n}` : 'investigar'}`, x: `${e.n}. ${i.que === 'lanza' ? i.n + '. ' : ''}Unos ${eur(i.inv)}.`, k: 'idea', d: S.dia, e: e.id }) } }
  for (const l of vendiendo(e)) { if (l.obra) continue; const a = datos(e, l), t = (S.dia - l.sal!) / 30.4, c = costeRenueva(S, l); if (a.vida && t > a.vida * .85 && l.ex > .7 && c < libre && !ya('renueva', l.id)) return da({ k: 'renueva', que: 'renueva', l: l.id, n: l.n, inv: c, x: 'Empieza a pasar de moda. Con una versión nueva vuelve a empezar.' }); const am = redondo(Math.min(l.inv * .8, libre)); if (t > 7 && l.ex > 1.12 && ultimos(l).n > 0 && am > l.inv * .3 && !ya('amplia', l.id) && prob(S, .4)) return da({ k: 'amplia', que: 'amplia', l: l.id, n: l.n, inv: am, x: 'Se vende mejor de lo previsto y se queda corto.' }) }
  if (!e.idi?.mes && saber(e) === 0 && !ya('idi') && libre > idiNormal(S, e) * 6 && prob(S, .16)) return da({ k: 'idi', que: 'idi', n: 'Empezar a investigar', inv: idiNormal(S, e), x: 'Es lo que gastan al mes las empresas como la nuestra.' })
  if (enPrep(e) >= Math.max(1, maxNuevos(e) - 1) || !prob(S, .2 + q.ac * .1)) return; const usados = new Set(lineas(e).map(l => l.k)), L = [...(e.idi?.hall ? [PUNTERO] : []), ...catalogo(e.neg, e.modelo), ...(e.forma === 'sl' && gente(e) > 7 ? AREAS_N : [])].filter(a => !usados.has(a.id) && !ya(a.id) && a.riesgo < [.36, .6, 1][est]).map(a => ({ a, c: normalInv(S, e, a) })).filter(x => x.c * 1.21 < libre); if (!L.length) return
  const W = L.map(x => { const p = preve(S, e, x.a, x.c); return { ...x, p, w: (p.normal * 12 / x.c * 2 + (x.a.t === 'area' ? cercania(e.neg, x.a, e.op.sector) * .5 - .2 : .15)) * entre(S, .5, 1.5) } }).filter(x => x.p.normal > 0).sort((a, b) => b.w - a.w)[0]; if (!W) return
  da({ k: W.a.id, que: 'lanza', n: W.a.n, inv: redondo(Math.max(W.c, W.a.t === 'area' ? Math.min(libre * .7, W.c * 4) : W.c)), x: W.p.vuelve ? `Si va como esperamos, se recupera en ${W.p.vuelve < 20 ? `${Math.round(W.p.vuelve)} meses` : `${Math.round(W.p.vuelve / 12)} años`}.` : W.a.x })
}
export function haceIdea(S: Estado, e: Empresa, i: IdeaN): Res { return i.que === 'lanza' ? lanza(S, e, i.k, { inv: i.inv, prueba: true }) : i.que === 'amplia' ? amplia(S, e, i.l!, i.inv) : i.que === 'renueva' ? renueva(S, e, i.l!) : (ponIdi(S, e, i.inv), true) }
export function aceptaIdea(S: Estado, e: Empresa, id: string): Res { const i = e.ideas?.find(i => i.id === id); if (!i) return 'Ya no está.'; const r = haceIdea(S, e, i); if (r === true) { e.ideas = e.ideas!.filter(q => q !== i); const p = e.plantilla.find(p => p.n === i.q); if (p) p.animo = lim(p.animo + 4, 0, 100) } return r }
export function descartaIdea(S: Estado, e: Empresa, id: string): true { const i = e.ideas?.find(i => i.id === id); if (i) { e.ideas = e.ideas!.filter(q => q !== i); (e.usos ??= {})['noi' + i.k + (i.l ?? '')] = S.dia } return true }
/** Cuando una empresa se junta con otra, lo nuevo se va con ella. */
export function juntaNuevo(a: Empresa, b: Empresa) { if (b.lin?.length) (a.lin ??= []).push(...b.lin); if (b.idi) { if (!a.idi) a.idi = b.idi; else { for (const f in b.idi.niv) a.idi.niv[f] = Math.max(a.idi.niv[f] ?? 0, b.idi.niv[f]); a.idi.pat.push(...b.idi.pat); a.idi.mes += b.idi.mes; a.idi.hall += b.idi.hall } } b.lin = []; delete b.idi }
