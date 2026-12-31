// Quién decide qué: lo del día a día lo resuelve tu gente con su criterio, lo importante te lo preguntan, y tú puedes fijar respuestas.
import type { Decision, Estado } from './tipos.ts'
import { empresaDe, eur, suma } from './base.ts'
import { EVENTOS, decide } from './eventos.ts'
import { DE, acierto, apunta, mejorOpcion, resuelve } from './mando.ts'
import { cuenta, mano, tienes } from './servicio.ts'
import { NADA, VUELVE, deshaz, huella, pegaVuelta, type Huella } from './deshacer.ts'
import { patrimonio } from './valor.ts'
import { cargaCampana, cede, paraCampanas, vetadas } from './cifras.ts'
import { laLinea } from './nuevo.ts'
import { fam } from './familia.ts'
import { CARRERAS, COLES } from '../datos/familia.ts'
/** o: qué respuesta se da siempre, 'mejor' para que elija quien lleve ese tema o 'pregunta' para que te lo pregunten siempre · n: cuántas veces se ha usado */
export interface Regla { o: number | 'mejor' | 'pregunta'; n: number; d: number }
export interface Contestado { d: number; ev: string; t: string; o: string; x?: string; q: string; c?: number }
/** modo: 0 te preguntan todo, 1 solo lo importante, 2 nada · tope: lo más que se puede gastar sin preguntarte (0, según lo que haya en la caja) · est: cómo deciden (0 con prudencia, 1 con equilibrio, 2 a lo grande) · avisa: qué te cuentan en la esquina (0 nada, 1 lo que pesa, 2 todo) · para: qué hace el reloj cuando algo espera respuesta · v: puesta al día */
export interface Auto { modo: 0 | 1 | 2; tope: number; est: 0 | 1 | 2; avisa: 0 | 1 | 2; para: 0 | 1 | 2; r: Record<string, Regla>; l?: Contestado[]; v?: number; /** El precio y la publicidad los cambia tu gente (si no, solo recomiendan). */ cifras?: boolean }
export const TOPES = [0, 500, 2000, 10000, 50000, 250000, 1e12]
export const MODOS = [{ n: 'Todo', x: 'Cada cosa espera tu respuesta, salvo lo que tú hayas fijado' }, { n: 'Solo lo importante', x: 'Tu gente resuelve el día a día. A ti te preguntan vender una empresa, dar una parte, comprar a otra o algo muy tuyo' }, { n: 'Nada', x: 'Tu gente resuelve hasta lo importante, pero nunca vende una empresa, da una parte ni hace nada ilegal' }]
export const MANERAS = [{ n: 'Con prudencia', x: 'Gastan poco y evitan sustos' }, { n: 'Con equilibrio', x: 'Buscan lo que mejor sale casi siempre' }, { n: 'A lo grande', x: 'Gastan más y se arriesgan si puede salir muy bien' }]
export const AVISAN = [{ n: 'Nada', x: 'Lo verás en «Decidido» cuando quieras' }, { n: 'Lo que pesa', x: 'Solo lo caro o lo delicado' }, { n: 'Todo', x: 'Cada decisión, en una línea' }]
export const autoDe = (S: Estado): Auto => (S.auto ??= { modo: 1, tope: 0, est: 1, avisa: 1, para: 1, r: {} })
export const ponRegla = (S: Estado, ev: string, o: Regla['o'] | null): true => { const A = autoDe(S); if (o === null) delete A.r[ev]; else A.r[ev] = { o, n: A.r[ev]?.n ?? 0, d: S.dia }; return true }
/** Quien dirige cada departamento decide solo, salvo que quieras que te pregunten todo. */
const reparteMando = (S: Estado) => { const p = autoDe(S).modo === 0; for (const e of S.empresas) if (p) e.pide = true; else if (e.pide) delete e.pide }
export function ponModo(S: Estado, m: Auto['modo']): true { autoAlDia(S); autoDe(S).modo = m; reparteMando(S); return true }
/** Partidas de antes: desde ahora decide tu gente, y lo que ya se había contestado pasa a la lista nueva. */
export function autoAlDia(S: Estado) {
  const A = autoDe(S); if (!A.v) { A.v = 1; A.est ??= 1; A.avisa ??= 1; if (A.modo === 0) A.modo = 1; if (A.tope > 500 && A.tope < 1e11) A.tope = 0; for (const e of S.empresas) if (e.mando) for (const k in e.mando) if (e.mando[k].n < 2) delete e.mando[k]
    const L = (S.huellas ??= []); for (const l of A.l ?? []) L.push({ id: ++S.cont, d: l.d, n: l.q, t: l.t, x: `${l.o}. ${l.x ?? ''}`.trim(), k: 'ev', ev: l.ev, ...(l.c ? { c: l.c } : {}), no: 'Se decidió antes de que se pudiera volver atrás.' }); L.sort((a, b) => b.d - a.d); delete A.l }
  if (A.v < 2) { A.v = 2; if (S.empresas.some(e => e.delega && e.estado === 'activa')) S.aviso.push({ t: 'El precio y la publicidad los decides tú', x: 'Tu gente solo te recomienda. Está en «Ventas», dentro de cada empresa.', d: S.dia }) }
  reparteMando(S)
}
/* ---------- qué es importante ---------- */
const SERIO = new Set(['ofertaCompra', 'ronda', 'socio', 'personalRojo', 'ascenso', 'pideHijo', 'crisisPareja', 'medico'])
/** Lo que nadie hace sin ti: vender o cerrar lo tuyo, dar una parte, saltarse la ley o jugársela con todo. */
const NUNCA: Record<string, number[]> = { ofertaCompra: [0, 1], ronda: [0, 1], socio: [0], sinCaja: [2], personalRojo: [0], cartel: [0], sinfactura: [0], chivatazo: [0], brecha: [2], datos: [1], defecto: [2], accidente: [1], ataque: [2], olaAuge: [1, 2], inspeccion: [1], entrevista: [1], panico: [0], inquilinoCompra: [0], colecciona: [0], bienOferta: [0], estrella: [1], ascenso: [0], pideHijo: [0, 2], crisisPareja: [2], medico: [2] }
export const nunca = (ev: string) => NUNCA[ev] ?? []
/** ¿Esto te lo tienen que preguntar a ti? */
export function importante(S: Estado, d: Decision): boolean {
  if (SERIO.has(d.ev)) return true; const x = d.dat ?? {}, e = x.e ? empresaDe(S, x.e) : undefined, P = Math.max(1, patrimonio(S))
  if (d.ev === 'sinCaja') return !!EVENTOS.sinCaja.op[1].no?.(S, x); if (d.ev === 'absorber') return !!e && e.caja >= (x.v ?? 0) * .7; if (d.ev === 'bienOferta' || d.ev === 'inquilinoCompra') return (x.v ?? 0) > P * .05; if (d.ev === 'mesaVenta') return (x.v ?? 0) > P * .1; return false
}
export const esSerio = (ev: string) => SERIO.has(ev) || ['sinCaja', 'absorber', 'bienOferta', 'inquilinoCompra', 'mesaVenta'].includes(ev)
/* ---------- con qué criterio ---------- */
const dinero = (S: Estado) => S.j.efectivo + suma(S.empresas, e => e.caja)
/** Lo más que pueden gastar en una respuesta sin preguntarte. */
export function presupuesto(S: Estado, d: Decision): number { const A = autoDe(S), e = d.dat?.e ? empresaDe(S, d.dat.e) : undefined; if (e && DE[d.ev] === 'marketing' && !cede(S, e, 'ads')) return Math.max(50, Math.min(A.tope || e.caja * [.08, .2, .45][A.est], paraCampanas(S, e) * 1.21)); return A.tope ? A.tope : e ? Math.max(600, e.caja * [.08, .2, .45][A.est]) : Math.max(120, tienes(S) * [.03, .07, .18][A.est]) }
/** Cuando lo que importa no se ve hasta meses después, manda esto y no la prueba. */
const PREFIERE: Record<string, (S: Estado, x: any, est: number) => number | undefined> = {
  /* si la prueba ha ido muy mal se deja; si ha ido regular, se mejora */ pruebaFloja: (S, x, est) => { const n = laLinea(empresaDe(S, x.e), x.l)?.nota ?? 0; return n < [.42, .3, .16][est] ? 2 : est === 2 && n > .5 ? 0 : EVENTOS.pruebaFloja.op[1].no?.(S, x) ? n > .4 ? 0 : 2 : 1 },
  lineaPierde: (S, x, est) => { const l = laLinea(empresaDe(S, x.e), x.l); return !l || l.ex < [.6, .42, .28][est] || l.obra ? 0 : EVENTOS.lineaPierde.op[1].no?.(S, x) ? 0 : 1 },
  sinCaja: (S, x) => EVENTOS.sinCaja.op[1].no?.(S, x) ? undefined : 1, pideHijo: () => 1,
  cole: (S, _, est) => [2, 1].find(i => COLES[i].mes * S.macro.precios * [90, 60, 36][est] <= tienes(S)) ?? 0,
  estudios: (S, x, est) => { const h = fam(S).hi.find(h => h.id === x.h), t = tienes(S), L = CARRERAS.map((c, i) => ({ i, v: (h && c.va.includes(h.car) ? 10 : 0) + Math.min(4, c.mes / 500), m: c.mes * c.anos * 12 * S.macro.precios })), p = L.filter(c => c.m <= t * [.2, .4, .7][est]).sort((a, b) => b.v - a.v)[0]; return (p ?? L.sort((a, b) => a.m - b.m)[0]).i },
}
/** Quién contesta si no lo haces tú: quien lleva el departamento, quien más sabe de la casa o quien te ayuda con lo tuyo. */
export function quienResponde(S: Estado, d: Decision): { n: string; ac: number; r: ReturnType<typeof resuelve> } | null {
  const r = resuelve(S, d); if (r) return { n: r.p.n, ac: acierto(r.p), r }; const e = d.dat?.e ? empresaDe(S, d.dat.e) : undefined, p = e?.plantilla.filter(p => !p.beca).sort((a, b) => acierto(b) - acierto(a))[0]; if (p) return { n: p.n, ac: acierto(p) * .85, r: null }; const m = mano(S); return m ? { n: m.n, ac: .4 + m.k * .8, r: null } : null
}
/** La respuesta que daría tu gente, o −1 si ninguna le parece bien sin preguntarte. libre: sin mirar el gasto, porque se lo has pedido tú. */
export function eligen(S: Estado, d: Decision, libre = false): number { const est = autoDe(S).est, i = PREFIERE[d.ev]?.(S, d.dat, est); return i !== undefined && !EVENTOS[d.ev].op[i].no?.(S, d.dat) ? i : mejorOpcion(S, d, quienResponde(S, d)?.ac ?? .8, { no: [...nunca(d.ev), ...vetadas(S, d.ev, d.dat?.e ? empresaDe(S, d.dat.e) : undefined)], max: libre ? 1e15 : presupuesto(S, d), est }) }
/** Lo que saldría de las cuentas al dar esa respuesta. Se prueba en una copia del mundo. */
export function cuesta(S: Estado, d: Decision, i: number): number { try { const C: Estado = JSON.parse(JSON.stringify(S)), a = dinero(C); EVENTOS[d.ev].op[i].haz(C, C.decisiones.find(q => q.id === d.id)?.dat ?? d.dat); return Math.max(0, a - dinero(C)) } catch { return 1e15 } }
/** Lo que, una vez firmado, no tiene vuelta. */
const FIRME: Record<string, Record<number, string>> = { ofertaCompra: { 0: 'La empresa ya es de otros.', 1: 'La empresa ya es de otros.' }, sinCaja: { 2: 'La empresa está cerrada.' }, personalRojo: { 0: 'El juez ya ha decidido.' }, mesaVenta: { 0: 'Esa inversión ya es de otros.', 1: 'Esa inversión ya es de otros.' } }
/** Da una respuesta y deja apuntado cómo volver atrás. */
export function responde(S: Estado, d: Decision, i: number, q: string, m: Partial<Huella> = {}): { x: string; h?: Huella } {
  const E = EVENTOS[d.ev], t = E.tit(S, d.dat), o = E.op[i].t, a = dinero(S), e = d.dat?.e ? empresaDe(S, d.dat.e) : undefined, r = q === 'Tú' ? null : quienResponde(S, d)?.r, dep = r?.dep.id ?? (e && q !== 'Tú' ? DE[d.ev] ?? 'direccion' : undefined), dat = JSON.parse(JSON.stringify(d.dat ?? {})); delete dat.auto; let x = '', c = 0
  huella(S, { k: 'ev', ev: d.ev, o: i, dat, n: q, t, ...(e ? { e: e.id } : {}), ...(dep ? { dep } : {}), ...(E.grave ? { grave: true } : {}), ...m }, null, () => { x = decide(S, d, i, q) ?? ''; c = Math.max(0, a - dinero(S)); if (q === 'Tú') return; if (e && dep === 'marketing') cargaCampana(S, e, c / 1.21); if (e && dep) apunta(S, e, dep, q, t, `${o}. ${x}`, c > 1 ? c : undefined); else if (!e && S.j.casa && mano(S)?.n === q) cuenta(S, t, `Ha contestado por ti: ${o[0].toLowerCase()}${o.slice(1)}. ${x}`) })
  const h = S.huellas?.[0]; if (!h || h.k !== 'ev' || h.ev !== d.ev || h.d !== S.dia) return { x }; h.x = x; if (c > 1) h.c = Math.round(c); const no = FIRME[d.ev]?.[i]; if (no && !(i === 1 && /^Se levantan/.test(x)) && !(i === 1 && e && S.empresas.includes(e) && d.ev === 'ofertaCompra' && e.estado === 'activa')) { h.no = no; delete h.p } return { x, h }
}
/** Al acabar el día: lo cotidiano se resuelve; lo importante, lo que has pedido que te pregunten y lo que se pasa del gasto te espera. */
export function respondeSolo(S: Estado) {
  const A = autoDe(S), L: { h?: Huella; t: string; x: string; o: string; e?: string; n: string }[] = []; autoAlDia(S)
  for (const d of [...S.decisiones]) {
    const R = A.r[d.ev], E = EVENTOS[d.ev]; if (!E || d.dat?.auto || R?.o === 'pregunta') continue; const Q = quienResponde(S, d), deja = (auto: string) => { d.dat = { ...d.dat, auto } }; let i: number
    if (typeof R?.o === 'number') { i = R.o; const op = E.op[i]; if (!op) continue; if (op.no?.(S, d.dat)) { deja('no'); continue } if (A.tope < 1e11 && cuesta(S, d, i) > presupuesto(S, d)) { deja('tope'); continue } }
    else { if (!R) { if (A.modo === 0 && (S.dia - d.dia < 3 || !Q?.r || Q.r.n < (E.grave ? 2 : 1))) continue; if (A.modo === 1 && importante(S, d)) continue } i = eligen(S, d); if (i < 0) { if (A.modo < 2) { deja('tope'); continue } i = E.calla } }
    if (R) { R.n++; R.d = S.dia } const t = E.tit(S, d.dat), o = E.op[i].t, n = typeof R?.o === 'number' ? 'Tú' : Q?.n ?? 'Tu criterio', { x, h } = responde(S, d, i, n, typeof R?.o === 'number' ? { por: 'Es la respuesta que tienes fijada.' } : {}); L.push({ h, t, x, o, e: d.dat?.e, n })
  }
  const pesa = (l: typeof L[0]) => A.avisa === 2 || A.avisa === 1 && (!!l.h?.grave || (l.h?.c ?? 0) > Math.max(1500, (l.e ? empresaDe(S, l.e)?.caja ?? 0 : S.j.efectivo) * .06))
  for (const l of L) if (pesa(l)) S.aviso.push({ t: l.t, x: `${l.o}. ${l.x}`, k: 'auto', d: S.dia, n: l.n, ...(l.e ? { e: l.e } : {}), ...(l.h ? { h: l.h.id } : {}) })
}
const quita = (S: Estado, id: number): string | true => { const h = S.huellas?.find(q => q.id === id); return h && pegaVuelta(S, h, true) === NADA ? true : deshaz(S, id, true) }
/** Cambia una respuesta ya dada por otra: primero se deshace la de antes. Con la misma suerte que aquel día, para que no sea un truco. */
export function cambia(S: Estado, id: number, i: number): string | true {
  const h = S.huellas?.find(q => q.id === id); if (!h || h.k !== 'ev' || !h.ev || h.rng === undefined) return 'Ya no se puede cambiar.'; if (S.dia - h.d > VUELVE) return 'Esa oportunidad ya pasó.'; const E = EVENTOS[h.ev], ev = h.ev, rng = h.rng, antes = E.op[h.o ?? 0].t, dat = JSON.parse(JSON.stringify(h.dat ?? {}))
  try { const C: Estado = JSON.parse(JSON.stringify(S)), r = quita(C, id); if (r !== true) return r; E.tit(C, dat); const no = E.op[i].no?.(C, dat); if (no) return no; E.op[i].haz(C, JSON.parse(JSON.stringify(dat))) } catch { return 'Ha cambiado demasiado desde entonces.' }
  const r = quita(S, id); if (r !== true) return r; S.huellas = S.huellas!.filter(q => q !== h); const d: Decision = { id: 'd' + ++S.cont, ev, dia: S.dia, vence: S.dia + 1, dat }, hoy = S.rng; S.decisiones.push(d); S.rng = rng; responde(S, d, i, 'Tú', { por: `Antes: ${antes[0].toLowerCase()}${antes.slice(1)}.` }); S.rng = hoy; return true
}
/** Qué otras respuestas se podían dar, y por qué alguna no. */
export function otras(S: Estado, h: Huella): { i: number; t: string; x?: string; no?: string }[] { if (h.k !== 'ev' || h.no || !h.ev || !EVENTOS[h.ev] || h.rng === undefined || h.des !== undefined || S.dia - h.d > VUELVE) return []; try { return EVENTOS[h.ev].op.map((o, i) => { const no = o.no?.(S, h.dat), x = o.d?.(S, h.dat); return { i, t: o.t, ...(x ? { x } : {}), ...(no ? { no } : {}) } }).filter(o => o.i !== h.o) } catch { return [] } }
/** Frase corta con lo que hace hoy tu gente. */
export const cuentaAuto = (S: Estado) => { const A = autoDe(S), f = Object.values(A.r).length; return `${MODOS[A.modo].x}.${A.modo ? ` ${MANERAS[A.est].x}${A.tope > 1e11 ? ', sin límite de gasto' : A.tope ? `, hasta ${eur(A.tope)} cada vez` : ''}.` : ''}${f ? ` Tienes ${f === 1 ? 'una respuesta fijada' : `${f} respuestas fijadas`}.` : ''}` }
