// Las carteras del equipo: cada persona recibe dinero según su cargo, lo invierte con su propio criterio dentro de la pauta de la casa y responde de lo que gana.
import { huella } from './deshacer.ts'
import { reserva } from './industria.ts'
import type { Empleado, Empresa, Estado } from './tipos.ts'
import { elige, eur, lim, opera, prob, redondo, suma } from './base.ts'
import { VALORES, comision, enEur, idx, rentaDiv } from './bolsa.ts'
import { NOMBRE } from '../datos/hechos.ts'
import { catDe } from '../datos/carrera.ts'
import { gastoFijo } from './empresa.ts'
import { acierto, apunta } from './mando.ts'
import { ESTRATEGIAS, estrategia } from '../datos/estrategias.ts'
import { creaFondo, disponible, enCurso, estudia, fuerza, invierte, mesa, nota100, topeEn, vendeBien, vendeYa, conPrisa, consejos, ayuda, descartaTrato, regatea } from './mesa.ts'
import { cree, miraSector } from './prevision.ts'
import { critDe, pasa, permite, type Criterios } from './criterios.ts'
import { pronoDe, pronos } from './pronos.ts'
/** Lo que la empresa permite: cuánto riesgo, en qué, cuánto en una sola cosa, cuándo se corta una pérdida y qué parte del dinero se reparte. */
export interface Pauta { on: boolean; riesgo: 0 | 1 | 2; clases: Clase[]; tope: number; corte: number; parte: number; fondo: number; tratos: boolean; fondos: boolean; crit?: Criterios }
export type Clase = 'acciones' | 'indices' | 'bonos' | 'materias' | 'cripto'
export type Estilo = 'valor' | 'tendencia' | 'sectores' | 'prudente'
/** n: cuántas · des: el día en que lo deshiciste */
export interface OpLibro { d: number; t: string; k: 'c' | 'v'; e: number; g?: number; x: string; n?: number; des?: number }
/** cap: lo que se le ha dado · v: valor en la última cuenta · vl: 100 el primer día · ref: el índice mundial ese día · max: el mejor momento de vl */
export interface Libro { q: number; de: 'casa' | 'fondo'; cap: number; caja: number; pos: Record<string, { n: number; c: number; m?: number; d?: number }>; v: number; vl: number; ref: number; max: number; est: Estilo; ini: number; gan: number; gan0?: number; h: [number, number, number][]; ops: OpLibro[]; /** Lo que has corregido: hasta cuándo no puede volver a comprarlo o a venderlo. */ veto?: Record<string, number>; fija?: Record<string, number> }
export const CLASES: { id: Clase; n: string; x: string }[] = [{ id: 'acciones', n: 'Acciones', x: 'Empresas de España, Europa y Estados Unidos' }, { id: 'indices', n: 'Fondos de índice', x: 'Mercados enteros de una vez' }, { id: 'bonos', n: 'Bonos', x: 'Deuda del Estado' }, { id: 'materias', n: 'Oro y petróleo', x: 'Van a su aire' }, { id: 'cripto', n: 'Bitcoin', x: 'Sube y baja mucho' }]
export const RIESGOS = [{ n: 'Prudente', x: 'Mucho bono y poca sorpresa' }, { n: 'Equilibrado', x: 'La mayor parte en bolsa, con colchón' }, { n: 'Atrevido', x: 'Casi todo invertido y en menos cosas' }]
export const ESTILOS: Record<Estilo, { n: string; x: string }> = { valor: { n: 'Busca gangas', x: 'Compra lo que cree barato y espera' }, tendencia: { n: 'Sigue la tendencia', x: 'Compra lo que ya sube' }, sectores: { n: 'Apuesta por sectores', x: 'Mira la economía y elige dónde estar' }, prudente: { n: 'Prefiere dormir tranquilo', x: 'Índices, bonos y pocas aventuras' } }
const claseDe = (i: number): Clase => { const s = VALORES[i].s; return s === 'fondo' ? 'indices' : s === 'renta fija' ? 'bonos' : s === 'materias' ? 'materias' : s === 'cripto' ? 'cripto' : 'acciones' }
const esCasa = (e: Empresa) => e.modelo === 'fondo'
export const pautaDe = (e: Empresa): Pauta => e.pauta ?? (esCasa(e) ? { on: true, riesgo: 1, clases: ['acciones', 'indices', 'bonos', 'materias'], tope: .12, corte: .18, parte: .6, fondo: .92, tratos: true, fondos: true } : { on: true, riesgo: 0, clases: ['indices', 'bonos'], tope: .3, corte: .12, parte: .5, fondo: 0, tratos: false, fondos: false })
export const ponPauta = (e: Empresa, p: Partial<Pauta>) => { e.pauta = { ...pautaDe(e), ...p } }
/* ---------- quién lleva dinero y cuánto ---------- */
/** Lo máximo que puede mover cada escalón de inversión por su cuenta, antes de mirar cómo le va. */
export const LIMITES = [0, 50e3, 250e3, 1e6, 5e6, 2e7, 8e7, Infinity], PESO = [0, 1, 2, 4, 8, 14, 24, 40]
/** Quien puede llevar cartera en esta empresa. En una que no es de inversión, solo finanzas o quien dirige. */
export const gestores = (e: Empresa) => e.plantilla.filter(p => !p.beca && (esCasa(e) ? p.puesto === 'analista' && catDe(p) > 0 : p.puesto === 'financiero' && catDe(p) > 1 || p.puesto === 'director' && !e.plantilla.some(q => q.puesto === 'financiero' && catDe(q) > 1)))
const rango = (e: Empresa, p: Empleado) => esCasa(e) ? catDe(p) : p.puesto === 'director' ? 5 : catDe(p) + 1
const librosDe = (e: Empresa, p: number) => (e.libros ?? []).filter(l => l.q === p)
/** De 0,5 a 2,5: cuánto se fía la casa de alguien después de ver sus números frente al mercado. */
export const confianza = (S: Estado, e: Empresa, p: Empleado) => { const L = librosDe(e, p.id); if (!L.length) return 1; const l = L.sort((a, b) => a.ini - b.ini)[0], a = (S.dia - l.ini) / 365; return a < .2 ? 1 : lim(1 + (l.vl / 100 - refHoy(S) / l.ref) * 4 * Math.min(1, a * 1.4), .4, 2.5) }
export const limiteDe = (S: Estado, e: Empresa, p: Empleado) => LIMITES[Math.min(7, rango(e, p))] * confianza(S, e, p) * S.macro.precios
export const refHoy = (S: Estado) => S.bolsa.p[idx.IWDA] / S.macro.eurusd
export const valorLibro = (S: Estado, l: Libro) => { let s = l.caja; for (const t in l.pos) s += l.pos[t].n * enEur(S, idx[t]); return s }
export const enLibros = (S: Estado, e: Empresa, de: 'casa' | 'fondo') => e.libros?.length ? suma(e.libros, l => l.de === de ? valorLibro(S, l) : 0) : 0
/** Pone al día la nota de una cartera (como un fondo: el dinero que entra o sale no cuenta como ganancia). */
function pulsa(S: Estado, l: Libro) { const v = valorLibro(S, l); if (l.v > 1) l.vl *= lim(v / l.v, .5, 2); l.v = v; if (l.vl > l.max) l.max = l.vl }
const mete = (S: Estado, l: Libro, v: number) => { pulsa(S, l); l.caja += v; l.cap += v; l.v += v }
/** Lo que la casa no toca nunca: unos meses de gastos y lo que se debe a Hacienda. */
export const colchon = (S: Estado, e: Empresa) => { const u = e.meses.slice(-3), sale = u.length ? suma(u, m => Math.max(0, m.ventas - m.neto)) / u.length : 0, f = gastoFijo(S, e); return (esCasa(e) ? 5 * f + 15000 : 4 * f + 2.5 * sale + 12000) + Math.max(0, e.ivaRep - e.ivaSop) + Math.max(0, e.fisc.is) + (S.dia % 365 > 200 ? Math.max(0, e.fisc.base) * .2 : 0) + suma(e.porPagar, c => c.e) + (e.modelo === 'industria' ? reserva(S, e) : 0) }
export const paraRepartir = (S: Estado, e: Empresa, de: 'casa' | 'fondo') => { const P = pautaDe(e), v = enLibros(S, e, de); return de === 'fondo' ? (esCasa(e) && e.estado === 'activa' ? Math.max(0, (e.op.caja + v) * P.fondo) : 0) : Math.max(0, (e.caja + v - colchon(S, e)) * P.parte) }
/** Ojo para invertir: sobre todo talento, algo de oficio y las ganas con las que viene. */
export const ojo = (p: Empleado) => lim(p.prod * (.72 + p.animo / 270) * (.82 + .06 * catDe(p)), .3, 1.75)
const az = (...n: number[]) => { let h = 2166136261; for (const x of n) h = Math.imul(h ^ (x | 0), 16777619), h ^= h >>> 15; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296 }
const nuevo = (S: Estado, e: Empresa, p: Empleado, de: 'casa' | 'fondo'): Libro => ({ q: p.id, de, cap: 0, caja: 0, pos: {}, v: 0, vl: 100, ref: refHoy(S), max: 100, est: esCasa(e) ? (['valor', 'tendencia', 'sectores', 'valor', 'prudente'] as Estilo[])[Math.floor(az(p.id, 7) * 5)] : 'prudente', ini: S.dia, gan: 0, h: [], ops: [] })
/** Reparte el dinero entre quienes lo invierten: más a quien tiene más cargo y a quien lo hace mejor. */
export function reparteCapital(S: Estado, e: Empresa) {
  const P = pautaDe(e), G = P.on && opera(e) ? gestores(e) : [], L = (e.libros ??= []); for (const l of [...L]) if (!G.some(p => p.id === l.q) || l.de === 'fondo' && P.fondo <= 0 || l.de === 'casa' && P.parte <= 0) cierraLibro(S, e, l)
  if (!G.length) return
  for (const de of ['casa', 'fondo'] as const) {
    let T = paraRepartir(S, e, de); const W: { p: Empleado; w: number; max: number; t: number }[] = G.map(p => ({ p, w: PESO[Math.min(7, rango(e, p))] * confianza(S, e, p), max: limiteDe(S, e, p) - suma(librosDe(e, p.id).filter(l => l.de !== de), l => l.cap), t: 0 }))
    if (de === 'casa') for (const x of W) if (x.p.crit?.cap !== undefined) { x.t = x.max = Math.min(x.p.crit.cap, Math.max(0, e.caja + enLibros(S, e, 'casa') - colchon(S, e))); T = Math.max(0, T - x.t) }
    for (let k = 0; k < 4 && T > 1; k++) { const A = W.filter(x => x.t < x.max - 1); if (!A.length) break; const s = suma(A, x => x.w); let u = 0; for (const x of A) { const d = Math.min(T * x.w / s, x.max - x.t); x.t += d; u += d } T -= u }
    for (const x of W) { let l = L.find(l => l.q === x.p.id && l.de === de); const v = l ? valorLibro(S, l) : 0; if (x.t < 3000 && !l) continue; if (!l) L.push(l = nuevo(S, e, x.p, de))
      const d = x.t - v; if (d > Math.max(2000, v * .12)) { const hay = de === 'casa' ? e.caja - colchon(S, e) * .8 : e.op.caja, c = Math.min(d, hay); if (c > 1500) { if (de === 'casa') e.caja -= c; else e.op.caja -= c; mete(S, l, Math.floor(c)); if (de === 'casa') e.caja += c - Math.floor(c); else e.op.caja += c - Math.floor(c) } } else if (d < -Math.max(3000, v * .3)) saca(S, e, l, -d, 'La casa le retira dinero') }
  }
}
/** Sale dinero de una cartera: primero lo que está sin invertir y luego un poco de todo. */
export function saca(S: Estado, e: Empresa, l: Libro, v: number, x: string) {
  const V = valorLibro(S, l); v = Math.min(v, V); if (l.caja < v) { const f = Math.min(1, (v - l.caja) / Math.max(1, V - l.caja) * 1.01); for (const t in l.pos) vendeLibro(S, e, l, t, f, x) } v = Math.min(v, l.caja); pulsa(S, l); l.caja -= v; l.cap = Math.max(0, l.cap - v); l.v -= v; if (l.de === 'casa') e.caja += v; else e.op.caja += v; return v
}
export function cierraLibro(S: Estado, e: Empresa, l: Libro) { for (const t in l.pos) vendeLibro(S, e, l, t, 1, 'Se cierra la cartera'); if (l.de === 'casa') e.caja += l.caja; else e.op.caja += l.caja; l.caja = 0; e.libros = e.libros!.filter(q => q !== l) }
export function cierraLibros(S: Estado, e: Empresa) { for (const l of [...(e.libros ?? [])]) cierraLibro(S, e, l) }
/* ---------- comprar y vender ---------- */
/** Mover mucho dinero en una empresa pequeña mueve el precio en contra. */
const roce = (i: number, v: number) => { const c = VALORES[i].cap; return c ? Math.min(.03, .35 * v / c) : 0 }
const anotaOp = (l: Libro, o: OpLibro) => { l.ops.unshift(o); if (l.ops.length > 40) l.ops.length = 40 }
function compraLibro(S: Estado, l: Libro, t: string, v: number, x: string) { const i = idx[t], q = VALORES[i]; v = Math.min(v, l.caja); if (v < 200) return false; const k = comision(v, q, true) + v * roce(i, v), n = (v - k) / enEur(S, i), a = (l.pos[t] ??= { n: 0, c: 0 }); a.n += n; a.c += v; a.m = Math.max(a.m ?? 0, enEur(S, i)); a.d ??= S.dia; l.caja -= v; anotaOp(l, { d: S.dia, t, k: 'c', e: Math.round(v), n, x }); return true }
function vendeLibro(S: Estado, e: Empresa, l: Libro, t: string, f: number, x: string) { const a = l.pos[t], i = idx[t]; if (!a) return; const b = a.n * f * enEur(S, i), k = comision(b, VALORES[i], false) + b * roce(i, b), g = b - k - a.c * f; l.caja += b - k; l.gan += g; if (l.de === 'casa') e.fisc.base += g; a.n *= 1 - f; a.c *= 1 - f; if (f > .995) delete l.pos[t]; anotaOp(l, { d: S.dia, t, k: 'v', e: Math.round(b - k), g: Math.round(g), x }) }
const nomS = (s: string) => (NOMBRE['s:' + s] ?? s).toLowerCase()
/** Lo que cree alguien de un valor. Quien tiene más oficio se equivoca menos, y tarda un trimestre en cambiar de idea. */
export function opina(S: Estado, i: number, p: { id: number }, ac: number, est: Estilo): { v: number; x: string } {
  const B = S.bolsa, v = VALORES[i], h = B.hist[i], m3 = h.length > 13 ? B.p[i] / h[h.length - 14] - 1 : 0, sec = miraSector(S, v.s, 180, ac, p.id)
  const barato = v.etf ? 0 : cree(S, i, p.id, ac), bono = v.s === 'renta fija'
  const s = est === 'valor' ? barato * 1.1 + sec * .25 : est === 'tendencia' ? m3 * .55 + barato * .35 + sec * .35 : est === 'sectores' ? sec * 1.1 + barato * .4 + (v.etf ? .03 : 0) : (v.etf ? .16 : -.12) + barato * .4 + sec * .3 + (bono ? .1 : 0)
  const x = bono ? 'Algo tranquilo para equilibrar la cartera' : v.etf && est !== 'sectores' ? 'Para estar en todo el mercado sin apostar por nadie' : est === 'tendencia' && m3 > .05 ? `Sube un ${Math.round(m3 * 100)} % en tres meses` : est === 'sectores' && sec > .03 ? `Cree que ${nomS(v.s)} irá bien` : barato > .08 ? `La ve un ${Math.round((1 - Math.exp(-barato)) * 100)} % barata` : sec > .02 ? `Buen momento para ${nomS(v.s)}` : 'Le encaja con lo que ya tiene'
  return { v: s, x }
}
/** Un lunes en la mesa de alguien: corta lo que va mal, recoge lo que ya dio y compra lo que más le gusta. */
function opera1(S: Estado, e: Empresa, l: Libro, p: Empleado) {
  const C = critDe(e, p), P = { ...pautaDe(e), riesgo: C.ri ?? pautaDe(e).riesgo }, est = C.est || l.est, ac = ojo(p), V = valorLibro(S, l); if (V < 500) return
  const mer = C.prev ? pronoDe(S, e, 'IWDA').r : 0, mira = (i: number) => { let o = opina(S, i, p, ac, est); if (C.prev) { const q = pronos(S, e, 365).find(q => q.i === i)!, d = q.r - mer; o = { v: o.v * .4 + d * 1.1, x: d > .02 ? `El equipo espera un ${Math.round(q.r * 100)} % en un año` : o.x } } return C.si.includes(VALORES[i].t) ? { v: o.v + .3, x: 'Está en tu lista' } : o }
  const nota1 = new Map<number, { v: number; x: string }>(), op = (i: number) => { let o = nota1.get(i); if (!o) nota1.set(i, o = mira(i)); return o }
  let ventas = 0; for (const t of Object.keys(l.pos)) { if (ventas > 2) break; if ((l.fija?.[t] ?? 0) > S.dia) continue; const a = l.pos[t], i = idx[t], pr = enEur(S, i), g = a.n * pr / a.c - 1, o = op(i), espera = C.pl > 0 && S.dia - (a.d ?? -9999) < C.pl * 30; a.m = Math.max(a.m ?? pr, pr); if (!P.clases.includes(claseDe(i))) { vendeLibro(S, e, l, t, 1, 'La pauta ya no lo permite'); ventas++; continue }
    if (!permite(i, C) || !espera && !pasa(S, i, C, 1.5)) { vendeLibro(S, e, l, t, 1, C.no.includes(t) ? 'Le has pedido que no lo tenga' : 'Ya no cumple tus criterios'); ventas++; continue }
    if (C.rec && claseDe(i) !== 'bonos' && g > C.rec) { vendeLibro(S, e, l, t, 1, `Recoge un ${Math.round(g * 100)} %, como pediste`); ventas++; continue }
    if (a.n * pr > V * P.tope * 1.6 && claseDe(i) === 'acciones') { vendeLibro(S, e, l, t, 1 - V * P.tope / (a.n * pr), 'Pesaba demasiado'); ventas++; continue }
    if (claseDe(i) !== 'bonos' && g < -P.corte) { vendeLibro(S, e, l, t, 1, `Corta la pérdida: −${Math.round(-g * 100)} %`); ventas++ } else if (espera || C.si.includes(t)) continue; else if (est === 'tendencia' && g > .06 && pr < a.m * .87) { vendeLibro(S, e, l, t, 1, 'Ha dejado de subir'); ventas++ } else if (claseDe(i) === 'acciones' && o.v < -.1 && prob(S, .5)) { vendeLibro(S, e, l, t, 1, g > .05 ? `Recoge un ${Math.round(g * 100)} % de ganancia` : 'Ha cambiado de idea'); ventas++ } }
  // cuánto quiere tener en bolsa: el riesgo de la casa, su estilo y cómo ve la economía
  const eco = miraSector(S, 'fondo', 270, ac, p.id), quiere = lim([.45, .78, .97][P.riesgo] * (est === 'prudente' ? .85 : 1) + lim(eco * 1.6, -.35, .12), .1, 1), dentro = suma(Object.keys(l.pos), t => claseDe(idx[t]) === 'bonos' ? 0 : l.pos[t].n * enEur(S, idx[t])) / V, bonos = P.clases.includes('bonos')
  if (dentro > quiere + .2 && P.riesgo < 2) { const t = Object.keys(l.pos).filter(t => claseDe(idx[t]) !== 'bonos').sort((a, b) => op(idx[a]).v - op(idx[b]).v)[0]; if (t) vendeLibro(S, e, l, t, 1, 'Quiere menos bolsa') }
  const nPos = V < 6e4 ? 5 : V < 1e6 ? 9 : V < 2e7 ? 15 : V < 1e9 ? 22 : 30, cabe = Math.min(P.tope, 1.25 / nPos)
  if (dentro < quiere - .03 && l.caja > V * .02) { const c = VALORES.map((_, i) => i).filter(i => P.clases.includes(claseDe(i)) && claseDe(i) !== 'bonos' && (claseDe(i) !== 'cripto' || P.riesgo > 0) && pasa(S, i, C) && !((l.veto?.[VALORES[i].t] ?? 0) > S.dia)); const L = c.map(i => ({ i, o: op(i) })).filter(z => z.o.v > (claseDe(z.i) === 'indices' ? -.02 : .05) && !(S.dia - (l.ops.find(q => q.t === VALORES[z.i].t && q.k === 'v')?.d ?? -999) < 60)).sort((a, b) => b.o.v - a.o.v); let k = 0, gasto = (quiere - dentro) * V
    for (const { i, o } of L) { if (k >= (V > 1e6 ? 4 : 2) || gasto < 200) break; const cl = claseDe(i), t = VALORES[i].t, ya = l.pos[t] ? l.pos[t].n * enEur(S, i) : 0, tope = V * (cl === 'indices' ? Math.max(P.tope, .34) : cl === 'cripto' ? Math.min(P.tope, .05) : cl === 'materias' ? Math.min(P.tope, .1) : cabe), v = Math.min(tope - ya, gasto, l.caja, VALORES[i].cap && cl === 'acciones' ? VALORES[i].cap! * .03 : Infinity); if (v < Math.max(200, V * .015)) continue; if (compraLibro(S, l, t, v, o.x)) { gasto -= v; k++ } } }
  if (bonos && l.caja > V * .06 && !((l.veto?.BONO ?? 0) > S.dia)) { const b = l.pos.BONO ? l.pos.BONO.n * enEur(S, idx.BONO) : 0, v = Math.min(l.caja - V * .03, V * (1 - quiere) - b); if (v > Math.max(200, V * .03)) compraLibro(S, l, 'BONO', v, 'Algo tranquilo para equilibrar la cartera') }
  else if (l.pos.BONO && dentro < quiere - .08 && l.caja < V * .04) vendeLibro(S, e, l, 'BONO', .5, 'Lo cambia por bolsa')
}
/** Por qué no se puede deshacer una compra o una venta de tu gente; vacío si se puede. */
export function pegaOp(S: Estado, l: Libro, o: OpLibro): string { if (o.des !== undefined) return 'Ya está deshecho.'; if (S.dia - o.d > 180) return 'Ha pasado demasiado tiempo.'; if (o.k === 'c') return l.pos[o.t] ? '' : 'Ya lo vendió.'; return l.caja < 200 ? 'No tiene dinero libre para volver a comprarlo.' : '' }
/** Deshace una compra o una venta, al precio de hoy. Quien la hizo no la repite en medio año. */
export function deshazOp(S: Estado, e: Empresa, l: Libro, o: OpLibro): string | true {
  const no = pegaOp(S, l, o); if (no) return no; const i = idx[o.t], quien = e.plantilla.find(p => p.id === l.q)?.n.split(' ')[0] ?? 'Tu gente'; pulsa(S, l)
  if (o.k === 'c') { const a = l.pos[o.t], f = o.n ? Math.min(1, o.n / a.n) : 1, v = a.n * f * enEur(S, i); vendeLibro(S, e, l, o.t, f, 'Lo has deshecho tú'); (l.veto ??= {})[o.t] = S.dia + 180; S.aviso.push({ t: `${quien} vende ${VALORES[i].n}`, x: `${eur(v)}, al precio de hoy. No volverá a comprarlo en medio año.`, d: S.dia, e: e.id }) }
  else { const v = Math.min(o.e, l.caja); compraLibro(S, l, o.t, v, 'Lo has deshecho tú'); (l.fija ??= {})[o.t] = S.dia + 180; S.aviso.push({ t: `${quien} vuelve a comprar ${VALORES[i].n}`, x: `${eur(v)}, al precio de hoy. No lo venderá en medio año.`, d: S.dia, e: e.id }) }
  pulsa(S, l); o.des = S.dia; return true
}
/** Pides al equipo que compre algo ya: cada cartera pone una parte de lo que tiene, sin pasarse de lo máximo en una sola cosa. */
export function pideEquipo(S: Estado, e: Empresa, t: string, f = .06) {
  const P = pautaDe(e), i = idx[t]; let n = 0, q = 0; for (const l of e.libros ?? []) { const V = valorLibro(S, l), ya = l.pos[t] ? l.pos[t].n * enEur(S, i) : 0, v = Math.min(V * f, V * Math.max(P.tope, claseDe(i) === 'indices' ? .34 : 0) - ya); if (v < 100) continue; if (l.caja < v && l.pos.BONO) vendeLibro(S, e, l, 'BONO', Math.min(1, (v - l.caja) / Math.max(1, l.pos.BONO.n * enEur(S, idx.BONO)) * 1.02), 'Hace sitio para lo que has pedido')
    if (l.caja < v * .6) { const k = Object.keys(l.pos).filter(k => k !== t && !(critDe(e, e.plantilla.find(p => p.id === l.q)!).si.includes(k))).sort((a, b) => l.pos[a].n * enEur(S, idx[a]) / l.pos[a].c - l.pos[b].n * enEur(S, idx[b]) / l.pos[b].c)[0]; if (k) vendeLibro(S, e, l, k, Math.min(1, (v - l.caja) / Math.max(1, l.pos[k].n * enEur(S, idx[k])) * 1.02), 'Hace sitio para lo que has pedido') }
    const c = Math.min(v, l.caja); if (compraLibro(S, l, t, c, 'Lo has pedido tú')) { n += c; q++ } } return { v: Math.round(n), q }
}
/** Una casa con todo metido en operaciones largas también tiene que pagar nóminas: busca comprador con tiempo y, si no llega, vende barato. */
function aireDeTratos(S: Estado, e: Empresa) {
  const f = gastoFijo(S, e), V = mesa(e).pos.filter(p => p.ok === 'viva' && p.de === 'casa' && p.v > 3000); if (!V.length || e.caja > f * 3.5) return; const quien = gestores(e).sort((a, b) => catDe(b) - catDe(a))[0].n
  if (e.caja < f * 1.2) { const x = V.filter(p => conPrisa(S, p) > f).sort((a, b) => conPrisa(S, b) / b.v - conPrisa(S, a) / a.v || a.v - b.v)[0] ?? V.sort((a, b) => b.v - a.v)[0], v = Math.round(conPrisa(S, x)); huella(S, { k: 'equipo', no: 'Ya es de otro: una venta firmada no se deshace.' }, e, () => { if (vendeYa(S, e, x.id) === true) apunta(S, e, 'inversion', quien, `Vende ${x.n}`, `La casa necesita caja: ${eur(v)}, por debajo de lo que vale.`, 0, true) }); return }
  if (V.some(p => p.venta)) return; const x = V.filter(p => S.dia - p.d >= 300).sort((a, b) => b.v / b.e - a.v / a.e)[0]; if (x && !(S.dia - (e.usos?.['nov' + x.id] ?? -999) < 360)) huella(S, { k: 'equipo', key: 'v' + x.id }, e, () => { if (vendeBien(S, e, x.id) === true) apunta(S, e, 'inversion', quien, `Busca comprador para ${x.n}`, 'Queda poca caja y conviene vender con tiempo.') })
}
/** Cada lunes, después de mirar los precios. */
export function semanaLibros(S: Estado, e: Empresa) {
  if (!opera(e)) return; const P = pautaDe(e); if (!e.libros?.length && !P.on) return
  // si la caja se queda corta, lo primero es pagar las nóminas
  if (e.libros?.length && e.caja < gastoFijo(S, e) * 1.6) { let f = gastoFijo(S, e) * 3 - e.caja; for (const l of e.libros.filter(l => l.de === 'casa').sort((a, b) => a.vl - b.vl)) { if (f <= 0) break; f -= saca(S, e, l, f, 'La casa necesita el dinero') } }
  if (esCasa(e) && P.on && P.tratos && gestores(e).length) aireDeTratos(S, e)
  if (esCasa(e) && e.op.caja < 0) for (const l of e.libros!.filter(l => l.de === 'fondo')) { if (e.op.caja >= 0) break; saca(S, e, l, -e.op.caja * 1.02 + 100, 'Un cliente retira su dinero') }
  for (const l of e.libros ?? []) { const p = e.plantilla.find(p => p.id === l.q); if (!p) continue; pulsa(S, l); if (prob(S, .55 + acierto(p) * .25)) opera1(S, e, l, p); pulsa(S, l); l.h.push([S.dia, +l.vl.toFixed(2), +(refHoy(S) / l.ref * 100).toFixed(2)]); if (l.h.length > 160) l.h = l.h.filter((_, i) => i % 2 === 0 || i > l.h.length - 60) }
  if (P.on && esCasa(e)) semanaTratos(S, e)
}
export function mesLibros(S: Estado, e: Empresa) {
  if (!opera(e)) return; for (const l of e.libros ?? []) for (const t in l.pos) { const i = idx[t], y = rentaDiv(S, i), b = l.pos[t].n * enEur(S, i) * y / 12; if (b > 0) { l.caja += b; l.gan += b; if (l.de === 'casa') e.fisc.base += b } }
  reparteCapital(S, e)
}
/* ---------- operaciones privadas: las estudian y las cierran quienes tienen cargo para ello ---------- */
/** De lo que ha cerrado alguien en privado: cuántas, cuánto puso y cuánto vale. */
export const tratosDe = (e: Empresa, p: number) => { const l = mesa(e).pos.filter(x => x.quien === p), pone = suma(l, x => x.e); return { n: l.length, e: pone, v: suma(l, x => x.v + x.cob), vivas: l.filter(x => x.ok === 'viva').length } }
function semanaTratos(S: Estado, e: Empresa) {
  const P = pautaDe(e), m = mesa(e), J = gestores(e).filter(p => catDe(p) > 2).sort((a, b) => catDe(b) - catDe(a)); if (!P.tratos || !J.length) return
  const riesgo = (id: string) => (id === 'capital' || id === 'situa' || id === 'arte') ? 2 : id === 'buyout' || id === 'deuda' ? 1 : 0, vale = (id: string) => P.riesgo >= riesgo(id) || m.fondos.some(f => f.fase === 'invirtiendo' && f.est === id)
  if (enCurso(e) < 1 + Math.ceil(fuerza(S, e) * 1.6)) { const t = m.tratos.filter(t => t.he === undefined && vale(t.est)).sort((a, b) => b.dice / estrategia(b.est).tir - a.dice / estrategia(a.est).tir)[0]; if (t) { const p = elige(S, J); if (estudia(S, e, t.id) === true) { t.quien = p.id; apunta(S, e, 'inversion', p.n, `Estudia ${t.n}`, estrategia(t.est).n) } } }
  for (const t of m.tratos.filter(t => t.inf)) { const p = J.find(p => p.id === t.quien) ?? J[0], ac = acierto(p); if (t.inf!.v === 'mal' || t.inf!.pega && prob(S, ac * .55)) { apunta(S, e, 'inversion', p.n, `Descarta ${t.n}`, t.inf!.pega ? 'Hay algo que no le gusta en el informe.' : 'No da lo que pide la casa.'); descartaTrato(e, t.id); continue }
    if (t.reb === undefined && prob(S, .6)) { const r = regatea(S, e, t.id); if (!m.tratos.includes(t)) { apunta(S, e, 'inversion', p.n, `Pierde ${t.n}`, r.t, 0, true); continue } }
    if (t.inf!.v === 'justo' && prob(S, .35 * ac)) continue; const f = m.fondos.find(f => f.fase === 'invirtiendo' && f.est === t.est), tope = limiteDe(S, e, p) * (f ? 3 : .6), v = Math.min(t.pide, tope, f ? topeEn(e, f.id) * .85 : Math.max(0, e.caja - colchon(S, e)) * .35 * P.parte / .6); if (v < t.min) continue
    const x = Math.max(t.min, Math.floor(v / 1000) * 1000), de = f ? f.id : 'casa'; huella(S, { k: 'equipo', ...(f ? { no: 'Es dinero de clientes: esa inversión solo se puede vender.' } : {}) }, e, () => { if (invierte(S, e, t.id, x, de) !== true) return; const q = m.pos.find(q => q.id === t.id); if (q) q.quien = p.id; apunta(S, e, 'inversion', p.n, `Invierte en ${t.n}`, `${estrategia(t.est).n}, con ${f ? 'dinero de ' + f.n : 'dinero de la casa'}.`, x) }) }
  for (const x of m.pos) if (x.ok === 'viva' && !x.ayu && estrategia(x.est).consejo && m.pos.filter(p => p.ayu && p.ok === 'viva').length < consejos(e)) ayuda(e, x.id)
  if (prob(S, .12)) { const x = m.pos.filter(x => x.ok === 'viva' && !x.venta && S.dia - x.d > 500 && x.v > x.e * 1.6 && S.macro.fase !== 'recesion' && estrategia(x.est).consejo)[0]; if (x && !(S.dia - (e.usos?.['nov' + x.id] ?? -999) < 360)) huella(S, { k: 'equipo', key: 'v' + x.id }, e, () => { if (vendeBien(S, e, x.id) === true) apunta(S, e, 'inversion', (e.plantilla.find(p => p.id === x.quien) ?? J[0]).n, `Busca comprador para ${x.n}`, `Vale un ${Math.round((x.v / x.e - 1) * 100)} % más de lo que costó.`) }) }
  // un socio con historia lanza el siguiente fondo de la casa
  const so = J.find(p => catDe(p) > 4); if (P.fondos && so && e.estado === 'activa' && !m.fondos.some(f => f.fase === 'captando') && prob(S, .05)) { const h = nota100(S, e), n = m.fondos.filter(f => f.fase === 'invirtiendo').length; if (h > 34 && n < 1 + h / 14) { const est = elige(S, ESTRATEGIAS.filter(x => vale(x.id) && !m.fondos.some(f => f.est === x.id && f.fase === 'invirtiendo' && disponible(e, f.id) > (f.comp + f.mio) * .3))), obj = est && redondo(Math.max(2e6, ...m.fondos.map(f => f.comp * 1.8), 2e6 * Math.exp((h - 30) / 11))), mio = obj * .02; if (est && e.caja > colchon(S, e) + mio + 4e4 && !(S.dia - (e.usos?.nofondo ?? -999) < 360)) huella(S, { k: 'equipo', key: 'fondo' }, e, () => { if (creaFondo(S, e, est.id, obj, mio) === true) apunta(S, e, 'inversion', so.n, `Lanza un fondo de ${est.fondo.toLowerCase()}`, `Quiere reunir ${eur(obj)}.`) }) } }
}
/* ---------- para enseñarlo ---------- */
export interface FilaLibro { p: Empleado; l: Libro; v: number; r: number; ref: number; tope: number }
export const filas = (S: Estado, e: Empresa): FilaLibro[] => (e.libros ?? []).flatMap(l => { const p = e.plantilla.find(p => p.id === l.q); return p ? [{ p, l, v: valorLibro(S, l), r: l.vl / 100 - 1, ref: refHoy(S) / l.ref - 1, tope: limiteDe(S, e, p) }] : [] }).sort((a, b) => b.v - a.v)
/** Las últimas compras y ventas de todo el equipo, juntas. */
export const ultimas = (e: Empresa, n = 12) => (e.libros ?? []).flatMap(l => l.ops.map(o => ({ ...o, o, l, q: e.plantilla.find(p => p.id === l.q)?.n ?? '' }))).sort((a, b) => b.d - a.d).slice(0, n)
/** Lo que tiene el equipo entre todos, por valor. */
export function juntas(S: Estado, e: Empresa) { const m: Record<string, { v: number; c: number; q: number }> = {}; for (const l of e.libros ?? []) for (const t in l.pos) { const a = (m[t] ??= { v: 0, c: 0, q: 0 }); a.v += l.pos[t].n * enEur(S, idx[t]); a.c += l.pos[t].c; a.q++ } return Object.entries(m).map(([t, a]) => ({ t, ...a })).sort((a, b) => b.v - a.v) }
