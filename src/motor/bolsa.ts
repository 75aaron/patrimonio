import type { Cuenta, Estado, Bolsa, Inversion, Operacion, Orden } from './tipos.ts'
import { cola, empresaDe, entre, eur, fecha, lim, normal, nota, prob, r } from './base.ts'
import pasado from '../datos/historia.json' with { type: 'json' }
import datos from '../datos/valores.json' with { type: 'json' }
import { TASA_TOBIN } from '../datos/fiscal.ts'
import { enCrisis } from './macro.ts'
export interface Valor { t: string; n: string; s: string; z: string; m: string; p: number; pe: number | null; bpa: number | null; beta: number; div: number; cap: number | null; vol: number; etf?: string; mn: number | null }
const E = (t: string, n: string, z: string, m: string, p: number, etf: string, div = 0, beta = 1): Valor => ({ t, n, s: 'fondo', z, m, p, pe: null, bpa: null, beta, div, cap: null, vol: 0, etf, mn: null })
export const VALORES: Valor[] = [
  E('IWDA', 'iShares MSCI World', 'MU', 'USD', 140.03, 'Unas 1.400 empresas de países desarrollados. Comisión anual del 0,20 %'), E('SPY', 'SPDR S&P 500', 'US', 'USD', 729.08, 'Las 500 mayores de Estados Unidos', .0109), E('QQQ', 'Invesco Nasdaq 100', 'US', 'USD', 671.11, 'Las 100 grandes del Nasdaq, sobre todo tecnología', .0052, 1.2), E('IBEX', 'Fondo IBEX 35', 'ES', 'EUR', 195.37, 'Las 35 mayores de la bolsa española', .035),
  { ...E('BONO', 'Bonos del Estado a 10 años', 'RF', 'EUR', 100, 'Renta fija española. Baja cuando suben los tipos', .0382, 0), s: 'renta fija' }, { ...E('ORO', 'Oro físico', 'OR', 'USD', 358.53, 'Suele aguantar cuando todo cae', 0, 0), s: 'materias' }, { ...E('BTC', 'Bitcoin', 'BT', 'USD', 46272.23, 'Puede doblarse o caer un 60 % en un año', 0, 0), s: 'cripto' },
  ...(datos.valores as any[]).map(v => ({ ...v })),
]
export const idx: Record<string, number> = Object.fromEntries(VALORES.map((v, i) => [v.t, i]))
const SECT = [...new Set(VALORES.map(v => v.s))]
export const bolsaInicial = (S: { rng: number }): Bolsa => ({ z: { G: 0, ES: 0, EU: 0, US: 0 }, s: Object.fromEntries(SECT.map(s => [s, 0])), sig: .13, x: VALORES.map(() => 0), q: VALORES.map(v => v.etf ? 0 : normal(S, 0, .2)), p: VALORES.map(v => v.p), ayer: VALORES.map(v => v.p), hist: VALORES.map(v => [v.p]), ruido: VALORES.map(() => normal(S, 0, 1)) })
export const enEur = (S: Estado, i: number, p = S.bolsa.p[i]) => VALORES[i].m === 'USD' ? p / S.macro.eurusd : VALORES[i].m === 'CHF' ? p * 1.07 : p
const D: Record<string, number> = { expansion: .108, desaceleracion: .01, recesion: -.17, recuperacion: .24 }, SG: Record<string, number> = { expansion: .125, desaceleracion: .17, recesion: .28, recuperacion: .18 }
export function bolsaDia(S: Estado) {
  const dw = fecha(S.dia).getUTCDay(); if (dw === 0 || dw === 6) return
  const B = S.bolsa, M = S.macro, dt = 1 / 252, q = Math.sqrt(dt)
  const cri = enCrisis(M, 'banca') + enCrisis(M, 'aranceles') * .6 + enCrisis(M, 'pandemia') * .8 + enCrisis(M, 'tipos') * .4 + enCrisis(M, 'ia') * .5
  B.sig += (SG[M.fase] + cri * .1 - B.sig) * .035
  const g = D[M.fase] * dt + B.sig * q * cola(S) - (S.dia - (S.vistos.crisis ?? -999) < 35 ? cri * .0075 : 0)
  if (Math.abs(g) > .035) nota(S, 'economia', g < 0 ? 'Desplome en las bolsas de todo el mundo' : 'La bolsa firma su mejor sesión en meses'); B.sig = lim(B.sig + (Math.abs(g) - .78 * B.sig * q) * .35, .07, .5)
  for (const z of ['ES', 'EU', 'US']) B.z[z] += g + normal(S, 0, .065 * q); B.z.G += g
  const ia = enCrisis(M, 'ia')
  for (const s of SECT) { let d = -B.s[s] * .25 * dt + .085 * q * normal(S); if (s === 'tecnologia') d -= ia * .32 * dt; if (s === 'banca') d += (enCrisis(M, 'tipos') * .1 - enCrisis(M, 'banca') * .5) * dt; if (s === 'inmobiliario') d -= (enCrisis(M, 'vivienda') * .3 + enCrisis(M, 'tipos') * .2) * dt; if (s === 'energia') d += enCrisis(M, 'energia') * .35 * dt; if (s === 'turismo') d -= enCrisis(M, 'pandemia') * .8 * dt; B.s[s] += d }
  const trim = S.dia % 91
  for (let i = 0; i < VALORES.length; i++) {
    const v = VALORES[i]; B.ayer[i] = B.p[i]
    if (v.t === 'BONO') { B.p[i] = 100 * (1 - (M.euribor - 3.35) * .062) * (1 + normal(S, 0, .001)); continue }
    if (v.t === 'ORO') { B.x[i] += .035 * dt + cri * .1 * dt + .15 * q * normal(S); B.p[i] = v.p * Math.exp(B.x[i]); continue }
    if (v.t === 'BTC') { B.x[i] += .06 * dt + 1.3 * g + .5 * q * cola(S) - B.x[i] * .05 * dt; B.p[i] = v.p * Math.exp(B.x[i]); continue }
    if (v.etf) { const b = v.z === 'MU' ? .7 * B.z.US + .3 * B.z.EU + .22 * B.s.tecnologia : v.t === 'QQQ' ? 1.12 * B.z.US + .75 * B.s.tecnologia : v.t === 'IBEX' ? B.z.ES + .3 * B.s.banca : B.z.US + .33 * B.s.tecnologia; B.p[i] = v.p * Math.exp(b); continue }
    const idio = v.vol * .78
    // cada trimestre las empresas presentan resultados y cambia lo que valen de verdad
    if (trim === (i * 7) % 60 + 18) { const sor = normal(S, 0, .055 + idio * .1); B.q[i] = lim(B.q[i] + sor, -1.6, 1.4); B.x[i] += sor * .55; if (S.carteras.personal?.[v.t] && Math.abs(sor) > .05) nota(S, 'mercado', `${v.n} ${sor > 0 ? 'supera' : 'decepciona con'} sus resultados`, `La acción se mueve un ${(sor * 55).toFixed(1).replace('.', ',')} %.`) }
    B.x[i] += (B.q[i] - B.x[i]) * .45 * dt + idio * q * cola(S)
    B.p[i] = Math.max(v.p * .004, v.p * Math.exp(lim(v.beta, .3, 2.2) * B.z[v.z] + .8 * B.s[v.s] + B.x[i]))
  }
  if (dw === 5) for (let i = 0; i < VALORES.length; i++) { const h = B.hist[i]; h.push(+B.p[i].toPrecision(5)); if (h.length > 320) h.shift() }
  B.dia ??= VALORES.map((_, i) => [+B.ayer[i].toPrecision(5)]); for (let i = 0; i < VALORES.length; i++) { const h = B.dia[i]; h.push(+B.p[i].toPrecision(5)); if (h.length > 66) h.shift() }
  cruza(S); anota(S)
}
/* ---------- la cuenta de valores: historia, órdenes y aportaciones ---------- */
export const inv = (S: Estado, c: Cuenta): Inversion => (S.inv[c] ??= { h: [], ops: [], real: 0, div: 0, com: 0 })
const apunta = (S: Estado, c: Cuenta, o: Operacion) => { const I = inv(S, c); I.ops.unshift(o); if (I.ops.length > 240) I.ops.length = 240 }
export const costeCartera = (S: Estado, c: Cuenta) => { let s = 0; const P = S.carteras[c]; if (P) for (const t in P) s += P[t].coste; return s }
const c2 = (v: number) => Math.round(v * 100) / 100
/** Un punto al día. Lo que tiene más de un año se queda en un punto por semana. */
function anota(S: Estado) { for (const c in S.inv) { const I = S.inv[c], h = I.h; if (!I.ops.length) continue; h.push([S.dia, c2(valorCartera(S, c)), c2(costeCartera(S, c)), c2(I.real + I.div)]); if (h.length > 620) I.h = h.filter((x, i) => i > h.length - 262 || i % 3 === 0) } }
/** Órdenes a precio: se cumplen el primer día que la cotización llega. */
function cruza(S: Estado) {
  for (const o of [...S.ordenes]) { const p = S.bolsa.p[idx[o.t]], v = VALORES[idx[o.t]]; if (o.c !== 'personal' && !empresaDe(S, o.c)) { S.ordenes = S.ordenes.filter(x => x !== o); continue } if (o.k === 'venta' ? p < o.lim : p > o.lim) continue
    S.ordenes = S.ordenes.filter(x => x !== o); if (o.k === 'compra') { const ok = comprar(S, o.c, o.t, o.e); nota(S, ok ? 'tuyo' : 'mal', ok ? `Se cumple tu orden de compra de ${v.n}` : `Tu orden de ${v.n} no se cumple`, ok ? `${eur(o.e)} al precio que pediste.` : 'No había dinero en la cuenta.'); S.aviso.push({ t: ok ? `Orden cumplida: compras ${v.n}` : `Sin dinero para la orden de ${v.n}`, d: S.dia }) }
    else if (S.carteras[o.c]?.[o.t]) { const g = vender(S, o.c, o.t, o.e); nota(S, 'tuyo', `Se vende ${v.n} por tu orden`, `${g >= 0 ? 'Ganas' : 'Pierdes'} ${eur(Math.abs(g))}.`); S.aviso.push({ t: `Orden cumplida: vendes ${v.n}`, d: S.dia }) } }
}
export function ordena(S: Estado, o: Omit<Orden, 'id' | 'd'>) { S.ordenes.push({ ...o, id: 'o' + ++S.cont, d: S.dia }); return true }
/** Aportaciones de cada mes. */
export function planesMes(S: Estado) { for (const p of S.planes) { if (p.c !== 'personal' && !empresaDe(S, p.c)) continue; if (cajaDe(S, p.c) < p.e + 50 || !comprar(S, p.c, p.t, p.e)) nota(S, 'mal', `Este mes no se invierte en ${VALORES[idx[p.t]].n}`, 'No había dinero suficiente para tu aportación.') } S.planes = S.planes.filter(p => p.c === 'personal' || empresaDe(S, p.c)) }
/* Los dos años anteriores a la partida son reales. */
const FIN = Math.round((Date.parse(pasado.fin) - Date.UTC(2027, 0, 4)) / 864e5)
/** Cotización de un valor: [día, precio]. Días negativos = antes de empezar. */
export function serie(S: Estado, i: number, dias: number): [number, number][] {
  const B = S.bolsa, d = B.dia?.[i] ?? [], des = S.dia - dias, dw = (fecha(S.dia).getUTCDay() + 6) % 7, fin = S.dia - Math.max(0, dw - 4), out: [number, number][] = []
  let k = fin; if (dias <= 95) { for (let j = d.length - 1; j >= 0; j--) { out.push([k, d[j]]); k -= (((k % 7) + 7) % 7) === 0 ? 3 : 1 } }
  const lim0 = out.length ? out[out.length - 1][0] : S.dia + 1, h = B.hist[i], uv = S.dia - ((dw + 3) % 7), sem: [number, number][] = []
  for (let j = h.length - 1; j >= 0; j--) { const x = j === 0 && h.length < 320 ? 0 : uv - (h.length - 1 - j) * 7; if (x < lim0) sem.push([x, h[j]]) }
  const p = (pasado.v as Record<string, number[]>)[VALORES[i].t] ?? []; for (let j = p.length - 1; j >= 0; j--) { const x = FIN - (p.length - 1 - j) * 7; if (x < lim0 && !(h.length >= 320 && x > uv - 319 * 7)) sem.push([x, p[j]]) }
  const t = [...out, ...sem.sort((a, b) => b[0] - a[0])].reverse().filter(x => x[0] >= des); if (!t.length || t[t.length - 1][0] < S.dia) t.push([S.dia, B.p[i]]); return t
}
export const haceDias = (S: Estado, i: number, dias: number) => { const s = serie(S, i, dias + 6), o = S.dia - dias; let m = s[0]; for (const x of s) if (x[0] <= o) m = x; return m ? S.bolsa.p[i] / m[1] - 1 : 0 }
export function dividendos(S: Estado) { // trimestrales, con el 19 % retenido
  for (const c in S.carteras) for (const t in S.carteras[c]) { const i = idx[t], v = VALORES[i]; if (!v.div) continue; const b = S.carteras[c][t].n * enEur(S, i) * v.div / 4
    inv(S, c).div += c === 'personal' ? b * .81 : b; apunta(S, c, { d: S.dia, t, k: 'd', n: S.carteras[c][t].n, p: S.bolsa.p[i], e: c2(c === 'personal' ? b * .81 : b) })
    if (c === 'personal') { S.j.efectivo += b * .81; S.j.fisc.ahorro += b; S.j.fisc.retA += b * .19 } else { const e = empresaDe(S, c); if (e) { if (e.modelo === 'fondo') e.op.caja += b; else { e.caja += b; e.fisc.base += b } } } }
}
/** Lo que un análisis de la empresa sugiere que vale. Con más conocimientos de finanzas, menos ruido. */
export const estimacion = (S: Estado, i: number) => { const v = VALORES[i]; if (v.etf || v.s === 'materias' || v.s === 'cripto') return null; const err = .34 * (1 - S.j.hab.finanzas / 135); return S.bolsa.p[i] * Math.exp(S.bolsa.q[i] - S.bolsa.x[i] + S.bolsa.ruido[i] * err) }
export const cajaDe = (S: Estado, c: Cuenta) => c === 'personal' ? S.j.efectivo : (() => { const e = empresaDe(S, c)!; return e.modelo === 'fondo' ? e.op.caja : e.caja })()
const mueve = (S: Estado, c: Cuenta, v: number) => { if (c === 'personal') S.j.efectivo += v; else { const e = empresaDe(S, c)!; if (e.modelo === 'fondo') e.op.caja += v; else e.caja += v } }
export const comision = (e: number, v: Valor, compra: boolean) => 1 + e * (.0006 + (v.m !== 'EUR' ? .0025 : 0) + (compra && v.z === 'ES' && !v.etf && (v.cap ?? 0) > 1e9 ? TASA_TOBIN : 0))
export function comprar(S: Estado, c: Cuenta, t: string, importe: number) {
  const i = idx[t], v = VALORES[i], k = comision(importe, v, true); if (importe < 1 || cajaDe(S, c) < importe) return false
  const n = (importe - k) / enEur(S, i); if (n <= 0) return false
  const P = (S.carteras[c] ??= {}), a = (P[t] ??= { n: 0, coste: 0 }); a.coste += importe; a.n += n; mueve(S, c, -importe); inv(S, c).com += k; apunta(S, c, { d: S.dia, t, k: 'c', n, p: S.bolsa.p[i], e: c2(importe), com: c2(k) }); return true
}
export function vender(S: Estado, c: Cuenta, t: string, frac = 1) {
  const a = S.carteras[c]?.[t]; if (!a) return 0; const i = idx[t], n = a.n * frac, b = n * enEur(S, i), k = comision(b, VALORES[i], false), g = b - k - a.coste * frac
  if (c === 'personal') S.j.fisc.ahorro += g; else { const e = empresaDe(S, c); if (e && e.modelo !== 'fondo') e.fisc.base += g }
  const I = inv(S, c); I.real += g; I.com += k; apunta(S, c, { d: S.dia, t, k: 'v', n, p: S.bolsa.p[i], e: c2(b - k), g: c2(g), com: c2(k) })
  mueve(S, c, b - k); a.n -= n; a.coste *= 1 - frac; if (frac >= .999) delete S.carteras[c][t]; return g
}
export const valorCartera = (S: Estado, c: Cuenta) => { let s = 0; const P = S.carteras[c]; if (P) for (const t in P) s += P[t].n * enEur(S, idx[t]); return s }
