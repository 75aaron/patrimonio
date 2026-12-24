// Lo que mira un inversor antes de comprar: precio, calidad, crecimiento, deuda y tendencia.
import type { Estado } from './tipos.ts'
import { lim, eur } from './base.ts'
import { VALORES, bono10, crecido, estimacion, idx, proximasCuentas, rentaDiv, temasDe } from './bolsa.ts'
import { EFCRISIS, PETROLEO, type Golpe } from '../datos/hechos.ts'
import { CRISIS } from './macro.ts'
import { efectos, fichaDe } from './exterior.ts'
import pasado from '../datos/historia.json' with { type: 'json' }
import cuentas from '../datos/cuentas.json' with { type: 'json' }
type Cuentas = { roe?: number; de?: number; mb?: number; mn?: number; ps?: number; eb?: number; ev?: number; fpe?: number }
const C = cuentas.v as Record<string, Cuentas>, H = pasado.v as Record<string, number[]>
const f1 = (v: number, d = 1) => v.toLocaleString('es-ES', { minimumFractionDigits: d, maximumFractionDigits: d }).replace('-', '−'), pc = (v: number, d = 1) => f1(v * 100, d) + ' %'
const med = (a: number[]) => { const l = a.filter(Number.isFinite).sort((x, y) => x - y); return l.length ? l.length % 2 ? l[l.length >> 1] : (l[l.length / 2 - 1] + l[l.length / 2]) / 2 : NaN }
const anos = (S: Estado) => S.dia / 365
/** Cierres de cada semana, con los dos años reales de antes, y el precio de hoy. */
export function cierres(S: Estado, i: number, n = 160) { const h = S.bolsa.hist[i], p = H[VALORES[i].t] ?? [], a = h.length < n ? [...p.slice(-(n - h.length)), ...h] : h.slice(-n); return [...a, S.bolsa.p[i]] }
const media = (a: number[], n: number) => { const l = a.slice(-n); let s = 0; for (const x of l) s += x; return s / l.length }
/* ---------- lo que dicen las cuentas ---------- */
export interface Ratios { per: number | null; perf: number | null; ps: number | null; ebitda: number | null; pvc: number | null; roe: number | null; mb: number | null; mn: number | null; deuda: number | null; div: number; crece: number | null; previsto: number | null; medio: number | null }
const seguro = (s: string) => s === 'banca' || s === 'seguros'
export function ratios(S: Estado, i: number): Ratios {
  const v = VALORES[i], B = S.bolsa, c = C[v.t] ?? {}, rep = B.rep[i], real = rep - crecido(S, i), sube = Math.log(B.p[i] / v.p), gana = v.pe !== null && v.pe > 0, t = B.trim[i], per = gana ? v.pe! * Math.exp(sube - rep) : null
  const pre = previsto(S, i)
  return { per, perf: per !== null && pre !== null ? per / (1 + pre) : null, ps: c.ps ? c.ps * Math.exp(sube - rep * .7) : null, ebitda: c.ev && c.eb && c.eb > 0 && c.ev > 0 && v.cap && !seguro(v.s) ? Math.max(.5, (c.ev + v.cap * (Math.exp(sube) - 1)) / (c.eb * Math.exp(rep * .85))) : null,
    pvc: gana && c.roe && c.roe > 0 ? v.pe! * c.roe / 100 * Math.exp(sube - rep * .5) : null, roe: c.roe !== undefined ? c.roe / 100 * (c.roe > 0 ? Math.exp(real * .5) : 1) : null, mb: c.mb !== undefined ? c.mb / 100 : null, mn: c.mn !== undefined ? c.mn / 100 * (c.mn > 0 ? Math.exp(real * .35) : 1) : null,
    deuda: c.de !== undefined ? c.de / 100 * Math.exp(-real * .2) : null, div: rentaDiv(S, i), crece: gana && t.length > 4 ? Math.exp(t[4] - t[0]) - 1 : null, previsto: pre, medio: gana ? v.pe! * Math.exp(B.med[i]) : null }
}
/** Lo que los analistas creen que ganará de más en un año. Al empezar es la previsión real, si la hay. */
export function previsto(S: Estado, i: number) { const v = VALORES[i], B = S.bolsa, c = C[v.t]; if (v.etf || v.pe === null || v.pe <= 0) return null; const g0 = c?.fpe ? lim(v.pe / c.fpe - 1, -.35, .7) : .06, k = Math.exp(-S.dia / 260), obj = crecido(S, i) + B.q[i] + .15 * dado(i, trimestre(S, i)); return lim(g0 * k + (.05 + (obj - B.rep[i]) * .45) * (1 - k), -.6, 1) }
const trimestre = (S: Estado, i: number) => Math.floor((proximasCuentas(S, i) + 45) / 91)
/** Un número fijo entre −1 y 1 para cada valor y trimestre: los analistas no cambian de opinión cada día. */
const dado = (i: number, t: number) => { const x = Math.sin(i * 127.1 + t * 311.7) * 43758.5453; return (x - Math.floor(x)) * 2 - 1 }
export function analistas(S: Estado, i: number) { const v = VALORES[i], B = S.bolsa; if (v.etf) return null; const d = dado(i, trimestre(S, i) + 9), pot = lim(.06 + (B.q[i] - B.x[i]) * .38 + d * .17, -.35, .7), n = Math.round(lim(8 + Math.log10((v.cap ?? 1e9) / 1e9) * 10, 5, 42)), c = Math.round(n * lim(.42 + pot * 1.5, .06, .92)), ve = Math.round((n - c) * lim(.24 - pot * .9, .04, .7)); return { obj: B.p[i] * (1 + pot), pot, n, compra: c, vende: ve, espera: n - c - ve } }
/** La mediana de su sector, para comparar. */
let memo: { S?: Estado; d: number; m: Record<string, Ratios> } = { d: -1, m: {} }
export function sector(S: Estado, s: string): Ratios { if (memo.S !== S || memo.d !== S.dia) memo = { S, d: S.dia, m: {} }; return memo.m[s] ??= (() => { let l = VALORES.map((v, i) => ({ v, i })).filter(x => !x.v.etf && x.v.s === s); if (l.length < 3) l = VALORES.map((v, i) => ({ v, i })).filter(x => !x.v.etf); const r = l.map(x => ratios(S, x.i)), o = {} as Record<string, number | null>; for (const k in r[0]) { const m = med(r.map(q => (q as any)[k]).filter((x: any) => x !== null)); o[k] = Number.isNaN(m) ? null : m } return o as unknown as Ratios })() }
/* ---------- lo que dice el precio ---------- */
export function tecnico(S: Estado, i: number) {
  const c = cierres(S, i), p = c[c.length - 1], l = c.slice(-15); let s = 0, b = 0; for (let k = 1; k < l.length; k++) { const d = l[k] - l[k - 1]; if (d > 0) s += d; else b -= d }
  const a = c.slice(-53), rt = a.slice(1).map((x, k) => Math.log(x / a[k])), m = media(rt, 99), vol = Math.sqrt(rt.reduce((q, x) => q + (x - m) ** 2, 0) / Math.max(1, rt.length - 1) * 52), max = Math.max(...a), min = Math.min(...a), max2 = Math.max(...c)
  return { rsi: s + b ? 100 * s / (s + b) : 50, m50: media(c, 10), m200: media(c, 40), vol, max, min, cae: p / max2 - 1, ano: p / a[0] - 1, mes: p / c[Math.max(0, c.length - 5)] - 1, p }
}
export const nivelRSI = (r: number) => r > 70 ? 'ha subido muy deprisa' : r < 30 ? 'ha caído muy deprisa' : 'sin excesos'
/* ---------- resumen en cinco notas ---------- */
export interface Nota { t: string; v: number; e: string; x: string }
const niv = (v: number, l: [string, string, string, string]) => v >= 72 ? l[0] : v >= 50 ? l[1] : v >= 30 ? l[2] : l[3]
/** Cinco notas de 0 a 100. Más alta siempre es mejor para quien compra. */
export function notas(S: Estado, i: number): Nota[] | null {
  const v = VALORES[i]; if (v.etf) return null; const r = ratios(S, i), m = sector(S, v.s), t = tecnico(S, i), o: Nota[] = [], esp = bono10(S)
  { if (r.per === null) o.push({ t: 'Precio', v: 18, e: 'Imposible de medir', x: 'Pierde dinero: se paga por lo que podría llegar a ganar.' }); else { const a = r.per / (m.per ?? 18), b = r.per / (r.medio ?? r.per), k = lim(56 - Math.log(a) * 34 - Math.log(b) * 60 - Math.max(0, r.per - 30) * .35, 2, 98); o.push({ t: 'Precio', v: k, e: niv(k, ['Barata', 'Razonable', 'Algo cara', 'Cara']), x: `Pagas ${f1(r.per)} veces lo que gana al año. ${Math.abs(b - 1) > .07 ? `Su media es ${f1(r.medio!)}.` : `En su sector se pagan ${f1(m.per ?? 18)}.`}` }) } }
  { const roe = r.roe ?? .1, mn = r.mn ?? .05, k = lim(18 + lim(roe, -.2, .4) * 115 + lim(mn, -.3, .35) * 80, 2, 98); o.push({ t: 'Calidad', v: k, e: niv(k, ['Excelente', 'Buena', 'Justa', 'Floja']), x: mn <= 0 ? 'De cada 100 € que vende, pierde dinero.' : `De cada 100 € que vende le quedan ${f1(mn * 100, 0)} €.` }) }
  { const g = r.crece !== null ? r.crece * .4 + (r.previsto ?? 0) * .6 : r.previsto; if (g === null) o.push({ t: 'Crecimiento', v: 45, e: 'Por demostrar', x: 'Todavía no gana dinero.' }); else { const k = lim(38 + g * 210, 2, 98); o.push({ t: 'Crecimiento', v: k, e: niv(k, ['Rápido', 'Bueno', 'Lento', 'Encoge']), x: `${r.crece !== null && Math.abs(r.crece) > .015 ? `En el último año ha ganado un ${pc(Math.abs(r.crece), 0)} ${r.crece >= 0 ? 'más' : 'menos'}. ` : ''}Los analistas esperan ${Math.abs(r.previsto ?? 0) < .005 ? 'que gane lo mismo' : `un ${pc(Math.abs(r.previsto ?? 0), 0)} ${(r.previsto ?? 0) >= 0 ? 'más' : 'menos'}`} para el que viene.` }) } }
  { if (seguro(v.s)) { const k = lim(60 - (S.macro.crisis.some(c => c.activa && (c.id === 'banca' || c.id === 'deuda')) ? 34 : 0), 2, 98); o.push({ t: 'Deuda', v: k, e: niv(k, ['Poca', 'Normal', 'Vigilar', 'Peligrosa']), x: 'Un banco vive de pedir prestado: lo que cuenta es que no haya una crisis de crédito.' }) } else { const d = r.deuda ?? .6, k = lim(88 - d * 34 - Math.max(0, S.macro.euribor - 3) * d * 4, 3, 98); o.push({ t: 'Deuda', v: k, e: niv(k, ['Poca', 'Normal', 'Bastante', 'Mucha']), x: `Debe ${f1(d * 100, 0)} € por cada 100 € que ponen sus dueños.` }) } }
  { const a = t.p / t.m200 - 1, k = lim(50 + a * 170 + (t.m50 > t.m200 ? 8 : -8) - (t.rsi > 74 ? 12 : 0), 2, 98); o.push({ t: 'Tendencia', v: k, e: niv(k, ['Sube con fuerza', 'Sube', 'Baja', 'Cae con fuerza']), x: `Está un ${pc(Math.abs(a), 0)} ${a >= 0 ? 'por encima' : 'por debajo'} de su media de 200 sesiones y ${nivelRSI(t.rsi)}.` }) }
  void esp; return o
}
/** Una frase que resume las cinco notas. No es un consejo: dice qué tipo de inversión es. */
export function veredicto(n: Nota[]) {
  const [p, c, g, d, t] = n.map(x => x.v), alto = (v: number) => v >= 50
  if (p < 20 && c < 30) return 'Es una apuesta: todavía no gana dinero y puede doblarse o hundirse.'
  if (alto(p) && alto(c) && alto(g)) return alto(t) ? 'Buena empresa a buen precio, y además sube.' : 'Buena empresa a buen precio, pero nadie la quiere ahora mismo. Puede tardar.'
  if (alto(p) && !alto(c)) return alto(d) ? 'Está barata porque gana poco. Tiene que mejorar para que suba.' : 'Está barata, pero gana poco y debe mucho. Cuidado.'
  if (alto(p)) return 'Está a buen precio, aunque crece poco.'
  if (alto(c) && alto(g)) return alto(t) ? 'Gran empresa, y se paga como tal. Si decepciona, puede caer mucho.' : 'Gran empresa que sigue cara aunque haya bajado.'
  if (alto(c)) return 'Buena empresa, pero cara para lo poco que crece.'
  return alto(t) ? 'Sube más por la moda que por lo que gana.' : 'Ni barata, ni en buena forma. Hay opciones mejores.'
}
/* ---------- qué le afecta de lo que está pasando ---------- */
export const golpeEn = (i: number, l: Golpe[]) => { const v = VALORES[i], b = v.etf ? 1 : lim(v.beta, .3, 2.2); let f = 0; for (const [k, a] of l) { const [c, x] = k.split(':'); f += c === 'z' ? (v.z === 'RF' || v.z === 'OR' ? 0 : v.z === 'BT' ? x === '*' ? a * 1.2 : 0 : x === '*' || x === v.z ? a * b : v.z === 'MU' ? a * (x === 'US' ? .7 : x === 'EU' ? .3 : 0) : 0) : c === 's' ? (x === v.s ? a * .8 : v.t === 'IBEX' && x === 'banca' ? a * .3 : v.t === 'QQQ' && x === 'tecnologia' ? a * .75 : 0) : c === 't' ? a * (temasDe(i).find(t => t[0] === x)?.[1] ?? 0) : k === 'm:brent' ? v.t === 'BRENT' ? a : a * (PETROLEO[v.t] ?? 0) : k === 'm:oro' ? v.t === 'ORO' ? a : 0 : k === 'm:btc' ? v.t === 'BTC' ? a : 0 : k === 'prima' ? v.t === 'BONO' ? -a * .082 : 0 : c === 'v' && x === v.t ? a : 0 } return f }
export interface Afecta { n: string; f: number; h?: string; c?: string }
export function afecta(S: Estado, i: number): Afecta[] {
  const o: Afecta[] = []; for (const h of S.mundo.hechos) { const f = golpeEn(i, efectos(h)) * h.z; if (Math.abs(f) > .012) o.push({ n: fichaDe(h).n, f, h: h.id }) }
  for (const c of S.macro.crisis) if (c.activa) { const f = golpeEn(i, EFCRISIS[c.id] ?? []) * c.fuerza; if (Math.abs(f) > .012) o.push({ n: CRISIS[c.id].n, f, c: c.id }) } return o.sort((a, b) => Math.abs(b.f) - Math.abs(a.f)).slice(0, 4)
}
/** Los valores que más ganan y más pierden con una lista de golpes. */
export function tocados(l: Golpe[], n = 5) { const a = VALORES.map((_, i) => ({ i, f: golpeEn(i, l) })).filter(x => Math.abs(x.f) > .01).sort((x, y) => y.f - x.f); return { sube: a.filter(x => x.f > 0).slice(0, n), baja: a.filter(x => x.f < 0).reverse().slice(0, n) } }
/* ---------- fondos y materias primas ---------- */
export function perFondo(S: Estado, i: number) { const v = VALORES[i], l = VALORES.map((x, k) => ({ x, k })).filter(({ x, k }) => !x.etf && x.cap && (v.t === 'IWDA' || v.t === 'SPY' ? x.z === 'US' || v.t === 'IWDA' : v.t === 'QQQ' ? x.s === 'tecnologia' : v.t === 'IBEX' ? x.z === 'ES' : temasDe(k).some(t => temasDe(i).some(q => q[0] === t[0] && q[1] >= .9)))); let a = 0, b = 0; for (const { x, k } of l) { const c = x.cap! * S.bolsa.p[k] / x.p, p = ratios(S, k).per; if (p && p < 400) { a += c; b += c / p } } return b ? a / b : null }
/* ---------- el mercado entero ---------- */
/** De 0 (pánico) a 100 (euforia). */
export function miedo(S: Estado) {
  const c = cierres(S, idx.SPY, 60), p = c[c.length - 1], bo = cierres(S, idx.BONO, 8), sem = (a: number[]) => a[a.length - 1] / a[Math.max(0, a.length - 5)] - 1
  let arriba = 0, n = 0; for (let i = 7; i < VALORES.length; i++) if (!VALORES[i].etf) { n++; const q = cierres(S, i, 12); if (q[q.length - 1] > media(q, 10)) arriba++ }
  const l = [50 + (p / media(c, 26) - 1) * 420, 100 - (S.mundo.vix - 9) * 4.4, arriba / n * 100, 100 + (p / Math.max(...c.slice(-53)) - 1) * 520, 50 + (sem(c) - sem(bo)) * 650]; return Math.round(lim(l.reduce((a, x) => a + lim(x, 0, 100), 0) / l.length * 1.12 - 18, 1, 99))
}
export const amplitud = (S: Estado) => { let a = 0, n = 0; VALORES.forEach((v, i) => { if (v.etf) return; n++; const q = cierres(S, i, 44); if (q[q.length - 1] > media(q, 40)) a++ }); return a / n }
export const cape = (S: Estado) => 38.1 * Math.exp(S.bolsa.z.US - .052 * anos(S))
export interface Termo { id: string; t: string; v: string; e: string; x: string; pos: number; k?: 'ok' | 'mal' | 'm'; de: string; a: string }
/** Los relojes que mira cualquier gestor. `pos`: dónde está la aguja, de 0 a 1. */
export function mercado(S: Estado): Termo[] {
  const W = S.mundo, M = S.macro, mi = miedo(S), ca = cape(S), cu = bono10(S) - M.euribor, am = amplitud(S), pr = .57 + W.prima
  return [
    { id: 'miedo', t: 'Miedo y codicia', v: String(mi), e: mi < 25 ? 'Pánico' : mi < 45 ? 'Miedo' : mi < 56 ? 'Calma' : mi < 76 ? 'Codicia' : 'Euforia', x: mi < 25 ? 'Casi todos venden. Históricamente, comprar aquí ha salido bien a varios años vista.' : mi < 45 ? 'La gente está nerviosa y vende antes de preguntar.' : mi < 56 ? 'Ni prisa por comprar ni por vender.' : mi < 76 ? 'Hay ganas de comprar. Los precios empiezan a exigir buenas noticias.' : 'Todo el mundo compra. Es cuando más caro se paga cualquier disgusto.', pos: mi / 100, k: mi < 25 || mi > 80 ? 'm' : undefined, de: 'pánico', a: 'euforia' },
    { id: 'vix', t: 'Volatilidad (VIX)', v: f1(W.vix), e: W.vix < 15 ? 'Tranquilo' : W.vix < 21 ? 'Normal' : W.vix < 30 ? 'Nervioso' : 'Alarma', x: `La bolsa americana se mueve estos días cerca de un ${f1(W.vix / 16)} % por sesión.`, pos: lim((W.vix - 10) / 40, 0, 1), k: W.vix > 30 ? 'mal' : W.vix > 21 ? 'm' : undefined, de: 'calma', a: 'alarma' },
    { id: 'cape', t: 'Precio de la bolsa americana (CAPE)', v: f1(ca), e: ca < 18 ? 'Barata' : ca < 26 ? 'Normal' : ca < 34 ? 'Cara' : 'Muy cara', x: `Se pagan ${f1(ca, 0)} años de beneficios. La media histórica es 17 y el récord, 44 en 1999.`, pos: lim((ca - 8) / 40, 0, 1), k: ca >= 34 ? 'm' : ca < 18 ? 'ok' : undefined, de: 'barata', a: 'cara' },
    { id: 'curva', t: 'Curva de tipos', v: `${cu >= 0 ? '+' : '−'}${f1(Math.abs(cu), 2)}`, e: cu < 0 ? 'Invertida' : cu < .35 ? 'Casi plana' : 'Normal', x: cu < 0 ? 'Prestar a 10 años da menos que a uno. Suele anunciar una recesión.' : 'Prestar a 10 años da más que a uno, como es normal.', pos: lim((cu + 1.5) / 4, 0, 1), k: cu < 0 ? 'mal' : undefined, de: 'invertida', a: 'normal' },
    { id: 'pmi', t: 'Actividad de las empresas (PMI)', v: f1(W.pmi), e: W.pmi > 51.4 ? 'Crece' : W.pmi > 49.5 ? 'Se mantiene' : W.pmi > 46 ? 'Se frena' : 'Cae', x: 'Por encima de 50 las empresas hacen más que el mes pasado; por debajo, menos.', pos: lim((W.pmi - 38) / 22, 0, 1), k: W.pmi < 46 ? 'mal' : W.pmi < 49.5 ? 'm' : undefined, de: 'cae', a: 'crece' },
    { id: 'amplitud', t: 'Acciones que suben', v: pc(am, 0), e: am > .65 ? 'Casi todas' : am > .4 ? 'Repartido' : 'Muy pocas', x: 'Parte de las empresas que cotiza por encima de su media de 200 sesiones.', pos: am, k: am < .25 ? 'mal' : am < .4 ? 'm' : undefined, de: 'ninguna', a: 'todas' },
    { id: 'prima', t: 'Prima de riesgo de España', v: `${f1(pr * 100, 0)} puntos`, e: pr < 1 ? 'Tranquila' : pr < 2 ? 'Vigilada' : 'Peligrosa', x: `España paga un ${f1(bono10(S), 2)} % por pedir prestado a 10 años. Cien puntos son un 1 % más que Alemania.`, pos: lim(pr / 4, 0, 1), k: pr > 2 ? 'mal' : pr > 1 ? 'm' : undefined, de: 'segura', a: 'peligrosa' },
    { id: 'tipos', t: 'Tipos del BCE', v: `${f1(W.bce, 2)} %`, e: W.bce > M.ipc + .4 ? 'Frenan' : W.bce > M.ipc - 1 ? 'Neutros' : 'Animan', x: `Con una inflación del ${f1(M.ipc)} %, ${W.bce > M.ipc ? 'el dinero parado gana algo.' : 'el dinero parado pierde valor.'}`, pos: lim(W.bce / 6, 0, 1), de: 'dinero barato', a: 'dinero caro' },
  ]
}
/** Resumen de cómo está el mercado, en una frase. */
export function resumenMercado(S: Estado) { const m = miedo(S), c = cape(S), cu = bono10(S) - S.macro.euribor; return S.mundo.vix > 32 ? 'Hay tormenta. Quien compra ahora suele pasarlo mal unos meses y bien después.' : c > 34 && m > 60 ? 'La bolsa está cara y la gente, confiada. Mal momento para ir con todo.' : c > 34 ? 'La bolsa americana está cara, pero la gente anda con cuidado. Entrar poco a poco reduce el riesgo.' : cu < 0 ? 'La curva de tipos avisa de una posible recesión.' : c < 20 && m < 45 ? 'Está barata y nadie la quiere: son los momentos que se recuerdan después.' : 'Sin grandes excesos. Mandan los beneficios de cada empresa.' }
/** Los números de un activo, cada uno con lo que significa y si es bueno o malo. */
export interface Fila { t: string; v: string; ref?: string; x: string; k?: 'ok' | 'mal' }
export function tabla(S: Estado, i: number): { t: string; l: Fila[] }[] {
  const v = VALORES[i], r = ratios(S, i), m = sector(S, v.s), t = tecnico(S, i), o: { t: string; l: Fila[] }[] = [], cmp = (a: number | null, b: number | null, menos: boolean, tol = .15): 'ok' | 'mal' | undefined => a === null || b === null || !b ? undefined : a < b * (1 - tol) ? menos ? 'ok' : 'mal' : a > b * (1 + tol) ? menos ? 'mal' : 'ok' : undefined, n = (a: number | null, d = 1) => a === null ? '—' : f1(a, d), p = (a: number | null, d = 1) => a === null ? '—' : pc(a, d)
  if (!v.etf) {
    o.push({ t: 'Si está cara o barata', l: [
      { t: 'PER', v: r.per === null ? 'Pierde dinero' : n(r.per), ref: n(m.per), x: 'Años de beneficios que pagas por la acción.', k: r.per === null ? 'mal' : cmp(r.per, m.per, true) }, { t: 'PER del año que viene', v: r.perf === null ? '—' : n(r.perf), ref: n(m.perf), x: 'Lo mismo, con lo que se espera que gane.', k: cmp(r.perf, m.perf, true) },
      ...(seguro(v.s) ? [] : [{ t: 'EV/EBITDA', v: n(r.ebitda), ref: n(m.ebitda), x: 'Precio de toda la empresa, con su deuda, entre lo que genera.', k: cmp(r.ebitda, m.ebitda, true) }]), { t: 'Precio entre ventas', v: n(r.ps), ref: n(m.ps), x: 'Euros que pagas por cada euro que vende.', k: cmp(r.ps, m.ps, true, .25) }, { t: 'Precio entre valor contable', v: n(r.pvc), ref: n(m.pvc), x: 'Lo que pagas por cada euro de patrimonio.', k: cmp(r.pvc, m.pvc, true, .25) }] })
    o.push({ t: 'Si es buen negocio', l: [
      { t: 'ROE', v: p(r.roe), ref: p(m.roe), x: 'Lo que gana al año con cada 100 € de sus dueños.', k: cmp(r.roe, m.roe, false) }, ...(r.mb === null ? [] : [{ t: 'Margen bruto', v: p(r.mb), ref: p(m.mb), x: 'Lo que queda de cada venta tras el coste del producto.', k: cmp(r.mb, m.mb, false) }]), { t: 'Margen neto', v: p(r.mn), ref: p(m.mn), x: 'Lo que queda de cada venta después de todo.', k: cmp(r.mn, m.mn, false) },
      ...(r.crece === null ? [] : [{ t: 'Beneficio, último año', v: (r.crece >= 0 ? '+' : '') + p(r.crece), ref: m.crece === null ? undefined : (m.crece >= 0 ? '+' : '') + p(m.crece), x: 'Cuánto más gana que hace un año.', k: (r.crece < 0 ? 'mal' : cmp(r.crece, m.crece, false)) as 'ok' | 'mal' | undefined }]), { t: 'Beneficio previsto', v: r.previsto === null ? '—' : (r.previsto >= 0 ? '+' : '') + p(r.previsto), ref: m.previsto === null ? undefined : (m.previsto >= 0 ? '+' : '') + p(m.previsto), x: 'Lo que los analistas esperan para el próximo año.', k: r.previsto === null ? undefined : r.previsto < 0 ? 'mal' : cmp(r.previsto, m.previsto, false) },
      ...(seguro(v.s) ? [] : [{ t: 'Deuda sobre patrimonio', v: p(r.deuda, 0), ref: p(m.deuda, 0), x: 'Más de 200 % es mucho para casi cualquier empresa.', k: (r.deuda ?? 0) > 2 ? 'mal' as const : cmp(r.deuda, m.deuda, true, .3) }]), { t: 'Dividendo', v: r.div ? p(r.div) : 'No reparte', ref: p(m.div), x: 'Lo que paga al año a quien tiene acciones.' }] })
  } else if (v.t === 'BONO') { const b = bono10(S), re = b - S.macro.ipc; o.push({ t: 'Lo que da', l: [{ t: 'Interés', v: `${f1(b, 2)} %`, x: 'Lo que cobras al año si lo mantienes.' }, { t: 'Interés menos inflación', v: `${f1(re, 2)} %`, x: re > 0 ? 'Ganas poder de compra.' : 'Aunque cobres, pierdes poder de compra.', k: re > 0 ? 'ok' : 'mal' }, { t: 'Duración', v: '8,2 años', x: 'Si los tipos suben un 1 %, pierde un 8 %. Si bajan, lo gana.' }] }) }
  else if (v.s === 'fondo') { const pe = perFondo(S, i), pg = perFondo(S, idx.IWDA); o.push({ t: 'Si está caro o barato', l: [{ t: 'PER de sus mayores empresas', v: n(pe), ref: v.t === 'IWDA' ? undefined : n(pg), x: 'Años de beneficios que pagas, de media.', k: v.t === 'IWDA' ? undefined : cmp(pe, pg, true) }, { t: 'Dividendo', v: r.div ? p(r.div) : 'Lo reinvierte', x: r.div ? 'Lo que reparte al año.' : 'No lo cobras: el fondo compra más acciones.' }] }) }
  const w = tecnico(S, idx.IWDA), f = [{ t: 'Beta', v: n(v.beta, 2), x: v.beta > 1.15 ? 'Se mueve más que el mercado, para arriba y para abajo.' : v.beta < .85 ? 'Se mueve menos que el mercado.' : 'Se mueve como el mercado.' }]
  o.push({ t: 'Cómo se mueve el precio', l: [
    { t: 'Último año', v: (t.ano >= 0 ? '+' : '') + pc(t.ano), ref: v.t === 'IWDA' ? undefined : (w.ano >= 0 ? '+' : '') + pc(w.ano), x: 'Lo que ha subido o bajado.', k: t.ano >= 0 ? 'ok' : 'mal' }, { t: 'Desde su máximo', v: t.cae > -.001 ? 'En máximos' : pc(t.cae), ref: v.t === 'IWDA' ? undefined : pc(w.cae), x: 'Lo que ha caído desde su mejor precio en tres años.', k: t.cae < -.3 ? 'mal' : undefined },
    { t: 'Media de 50 sesiones', v: precioTxt(v.m, t.m50), x: t.p > t.m50 ? 'Cotiza por encima: sube a corto plazo.' : 'Cotiza por debajo: baja a corto plazo.', k: t.p > t.m50 ? 'ok' : 'mal' }, { t: 'Media de 200 sesiones', v: precioTxt(v.m, t.m200), x: t.p > t.m200 ? 'Cotiza por encima: la tendencia de fondo es buena.' : 'Cotiza por debajo: la tendencia de fondo es mala.', k: t.p > t.m200 ? 'ok' : 'mal' },
    { t: 'RSI', v: f1(t.rsi, 0), x: t.rsi > 70 ? 'Más de 70: ha subido muy deprisa y suele descansar.' : t.rsi < 30 ? 'Menos de 30: ha caído muy deprisa y suele rebotar.' : 'Entre 30 y 70: ni sube ni baja con exceso.', k: t.rsi > 70 ? 'mal' : t.rsi < 30 ? 'ok' : undefined }, { t: 'Volatilidad', v: pc(t.vol, 0), ref: v.t === 'IWDA' ? undefined : pc(w.vol, 0), x: `En un año malo es normal que caiga un ${pc(Math.min(.95, t.vol * 1.6), 0)} o más.`, k: t.vol > .5 ? 'mal' : undefined }, ...(v.etf ? [] : f)] })
  return o
}
export const precioTxt = (m: string, p: number) => m === 'EUR' ? eur(p, p < 1000 ? 2 : 0) : `${p.toLocaleString('es-ES', { minimumFractionDigits: p < 1000 ? 2 : 0, maximumFractionDigits: p < 1000 ? 2 : 0 })} ${m === 'USD' ? '$' : 'CHF'}`
/* ---------- pisos, empresas en venta y startups ---------- */
export interface Prueba { t: string; v: string; x: string; k?: 'ok' | 'mal' }
const cual = (v: number, ok: number, mal: number): 'ok' | 'mal' | undefined => ok < mal ? v <= ok ? 'ok' : v >= mal ? 'mal' : undefined : v >= ok ? 'ok' : v <= mal ? 'mal' : undefined
export function valoraPiso(S: Estado, d: { pide: number; vale: number; renta: number; gastos: number; cuota?: number }): Prueba[] {
  const n = d.renta * 12 * .74 / (d.pide + d.gastos), b = bono10(S) / 100, h = S.macro.hist, a = h.length > 6 ? h[h.length - 1].vivienda / h[Math.max(0, h.length - 13)].vivienda - 1 : null, dif = d.pide / d.vale - 1, an = d.pide / (d.renta * 12), li = S.macro.liquidez, o: Prueba[] = [
    { t: 'Precio frente a la zona', v: `${dif > 0 ? '+' : ''}${pc(dif)}`, x: dif < -.05 ? 'Está por debajo de lo que se paga por pisos así.' : dif > .06 ? 'Piden más de lo que se paga por pisos así. Negocia.' : 'En línea con lo que se paga cerca.', k: cual(dif, -.05, .07) },
    { t: 'Rentabilidad neta', v: pc(n), x: `Tras comunidad, IBI, seguro y meses vacíos. El bono del Estado da un ${pc(b)} sin hacer nada.`, k: n > b + .005 ? 'ok' : n < b - .005 ? 'mal' : undefined },
    { t: 'Años de alquiler para pagarlo', v: f1(an), x: 'Menos de 18 es bueno para alquilar. Más de 25 solo tiene sentido si sube de precio.', k: cual(an, 18, 25) }]
  if (d.cuota) { const m = d.renta * .8 - d.cuota; o.push({ t: 'Cada mes, con hipoteca', v: `${m > 0 ? '+' : ''}${eur(m)}`, x: m >= 0 ? 'El alquiler paga la cuota y los gastos.' : 'Tendrías que poner dinero todos los meses.', k: m >= 0 ? 'ok' : 'mal' }) }
  if (a !== null) o.push({ t: 'La vivienda en Barcelona', v: `${a > 0 ? '+' : ''}${pc(a)}`, x: 'Lo que han cambiado los precios en el último año.', k: cual(a, .02, -.01) })
  o.push({ t: 'Facilidad para venderlo', v: li > .9 ? 'Alta' : li > .7 ? 'Normal' : 'Baja', x: li > .9 ? 'Los pisos bien de precio duran semanas.' : li > .7 ? 'Cuenta con unos meses.' : 'Hay pocos compradores: puede tardar más de un año.', k: cual(li, .9, .65) }); return o
}
export function valoraEntera(S: Estado, d: { pide: number; ventas: number; margen: number; sec: string; visto: boolean; oculto: number }): Prueba[] {
  const b = d.ventas * d.margen * (d.visto ? 1 - d.oculto : 1), m = d.pide / b, y = d.pide / (b * .75), de = S.macro.demanda[d.sec as keyof typeof S.macro.demanda] ?? 1
  return [{ t: 'Precio entre beneficio', v: `${f1(m)} veces`, x: 'Una pyme así suele venderse por entre 3 y 6 veces lo que gana.', k: cual(m, 3.8, 6) }, { t: 'La recuperas en', v: `${f1(y)} años`, x: 'Si sigue ganando lo mismo, ya pagados los impuestos.', k: cual(y, 5, 8) }, { t: 'Margen', v: pc(d.margen * (d.visto ? 1 - d.oculto : 1)), x: d.margen < .07 ? 'Muy justo: un mal año la deja en pérdidas.' : 'Lo que le queda de cada venta.', k: cual(d.margen, .14, .06) }, { t: 'Precio entre ventas', v: f1(d.pide / d.ventas, 2), x: 'Euros que pagas por cada euro que vende.', k: cual(d.pide / d.ventas, .45, 1.1) }, { t: 'Demanda de su sector', v: f1(de * 100, 0), x: '100 es lo normal.', k: cual(de, 1.03, .85) }, { t: 'Cuentas revisadas', v: d.visto ? d.oculto ? 'Con problemas' : 'Limpias' : 'Sin revisar', x: d.visto ? d.oculto ? 'El beneficio real es menor. Los demás números ya lo tienen en cuenta.' : 'Lo que dicen es verdad.' : 'Todo lo anterior es lo que cuenta quien vende.', k: d.visto ? d.oculto ? 'mal' : 'ok' : 'mal' }]
}
export function valoraStartup(S: Estado, d: { val: number; min: number; fase: number; h?: string }, pone: number): Prueba[] {
  const N = [[1.4e6, 2.8e6], [4.5e6, 7.5e6], [1.8e7, 3.2e7]][d.fase], vc = S.macro.vc, h = S.mundo.hechos.find(h => h.d === d.h), p = pone / Math.max(1, S.j.efectivo), o: Prueba[] = [{ t: 'Valoración', v: `${f1(d.val / 1e6)} M€`, x: `En esta fase lo normal es entre ${f1(N[0] / 1e6)} y ${f1(N[1] / 1e6)} M€.`, k: d.val < N[0] ? 'ok' : d.val > N[1] ? 'mal' : undefined }, { t: 'Dinero para startups', v: vc > 1.05 ? 'Abunda' : vc > .75 ? 'Normal' : 'Escasea', x: vc > .75 ? 'Le será posible encontrar más dinero cuando lo necesite.' : 'Muchas cerrarán porque nadie las financia. A cambio, se entra más barato.', k: vc < .6 ? 'mal' : undefined }]
  if (h) o.push({ t: 'Su tecnología', v: h.f === 'auge' ? 'De moda' : h.f === 'pinchazo' ? 'Se pincha' : 'Promete', x: h.f === 'auge' ? 'Todos quieren entrar y se paga de más. Si se pincha, caerá con las demás.' : h.f === 'pinchazo' ? 'Los inversores huyen del sector.' : 'Puede despegar o quedarse en nada.', k: h.f === 'auge' ? undefined : h.f === 'pinchazo' ? 'mal' : 'ok' })
  o.push({ t: 'De cada diez así', v: d.fase === 0 ? 'Cierran 7' : d.fase === 1 ? 'Cierran 6' : 'Cierran 5', x: 'Una o dos devuelven varias veces lo puesto. Por eso se reparte entre muchas.' }, { t: 'Te juegas', v: p > 1 ? 'Más de lo que tienes' : pc(p, 0), x: 'De tu dinero disponible. Más de un 10 % en una sola startup es mucho riesgo.', k: cual(p, .1, .25) }); return o
}
