// Respuestas automáticas: lo que ya has decidido una vez para siempre, y hasta dónde pueden llegar sin preguntarte.
import type { Decision, Estado } from './tipos.ts'
import { suma } from './base.ts'
import { EVENTOS, decide } from './eventos.ts'
import { acierto, apunta, mejorOpcion, resuelve } from './mando.ts'
import { mano } from './servicio.ts'
/** o: qué respuesta se da siempre, o 'mejor' para que elija quien lleve ese tema · n: cuántas veces se ha usado */
export interface Regla { o: number | 'mejor'; n: number; d: number }
export interface Contestado { d: number; ev: string; t: string; o: string; x?: string; q: string; c?: number }
/** modo: 0 te preguntan todo, 1 solo lo serio, 2 nada · tope: lo más que se puede gastar sin preguntarte · para: qué hace el reloj cuando algo espera respuesta (0 nada, 1 se para el último día, 2 se para siempre) */
export interface Auto { modo: 0 | 1 | 2; tope: number; para: 0 | 1 | 2; r: Record<string, Regla>; l: Contestado[] }
export const TOPES = [500, 2000, 10000, 50000, 250000, 1e12]
export const MODOS = [{ n: 'Pregúntame todo', x: 'Solo se contesta solo lo que tú hayas fijado' }, { n: 'Solo lo serio', x: 'Lo del día a día lo resuelve tu gente; lo grave te lo preguntan' }, { n: 'No me preguntes', x: 'Tu gente lo resuelve todo y te lo cuenta' }]
export const autoDe = (S: Estado): Auto => (S.auto ??= { modo: 0, tope: [2000, 2000, 10000, 50000, 250000][S.etapa] ?? 2000, para: 1, r: {}, l: [] })
export const ponRegla = (S: Estado, ev: string, o: Regla['o'] | null): true => { const A = autoDe(S); if (o === null) delete A.r[ev]; else A.r[ev] = { o, n: A.r[ev]?.n ?? 0, d: S.dia }; return true }
const dinero = (S: Estado) => S.j.efectivo + suma(S.empresas, e => e.caja)
/** Lo que saldría de las cuentas al dar esa respuesta. Se prueba en una copia del mundo. */
export function cuesta(S: Estado, d: Decision, i: number): number { try { const C: Estado = JSON.parse(JSON.stringify(S)), a = dinero(C); EVENTOS[d.ev].op[i].haz(C, C.decisiones.find(q => q.id === d.id)?.dat ?? d.dat); return Math.max(0, a - dinero(C)) } catch { return 1e15 } }
/** Quién contesta si no lo haces tú. */
export function quienResponde(S: Estado, d: Decision) { const r = resuelve(S, d), m = !r && !d.dat?.e ? mano(S) : undefined; return r ? { n: r.p.n, ac: acierto(r.p), r } : m ? { n: m.n, ac: .4 + m.k * .8, r: null } : null }
/** Contesta por ti a una decisión concreta. */
export function responde(S: Estado, d: Decision, i: number, q: string): string {
  const t = EVENTOS[d.ev].tit(S, d.dat), o = EVENTOS[d.ev].op[i].t, a = dinero(S), r = quienResponde(S, d)?.r, x = decide(S, d, i), c = Math.max(0, a - dinero(S)), A = autoDe(S)
  A.l.unshift({ d: S.dia, ev: d.ev, t, o, q, ...(x ? { x } : {}), ...(c > 1 ? { c: Math.round(c) } : {}) }); if (A.l.length > 60) A.l.length = 60; if (r && q !== 'Tú') apunta(S, r.e, r.dep.id, r.p.n, t, `${o}. ${x}`, c > 1 ? c : undefined); return x
}
/** Al acabar el día: lo que tiene respuesta fijada se contesta; lo que se pasa del tope o no se puede, te espera. */
export function respondeSolo(S: Estado) {
  const A = S.auto; if (!A || !A.modo && !Object.keys(A.r).length) return
  for (const d of [...S.decisiones]) {
    const R = A.r[d.ev], E = EVENTOS[d.ev]; if (!E || d.dat?.auto || !R && (!A.modo || A.modo === 1 && E.grave)) continue
    const Q = quienResponde(S, d), i = R && R.o !== 'mejor' ? R.o : mejorOpcion(S, d, Q?.ac ?? .75), op = E.op[i]; if (!op) continue
    if (op.no?.(S, d.dat)) { d.dat = { ...d.dat, auto: 'no' }; continue } const c = A.tope > 1e11 ? 0 : cuesta(S, d, i); if (c > A.tope) { d.dat = { ...d.dat, auto: 'tope' }; continue }
    if (R) { R.n++; R.d = S.dia } const t = E.tit(S, d.dat), n = R && R.o !== 'mejor' ? 'Tú' : Q?.n ?? 'Tu criterio', x = responde(S, d, i, n); S.aviso.push({ t, x: `${op.t}. ${x}`, k: 'auto', d: S.dia, e: d.dat?.e })
  }
}
