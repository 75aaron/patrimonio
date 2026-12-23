import type { Cuenta, Estado, Bolsa } from './tipos.ts'
import { cola, empresaDe, entre, eur, fecha, lim, normal, nota, prob, r } from './base.ts'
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
}
export function dividendos(S: Estado) { // trimestrales, con el 19 % retenido
  for (const c in S.carteras) for (const t in S.carteras[c]) { const i = idx[t], v = VALORES[i]; if (!v.div) continue; const b = S.carteras[c][t].n * enEur(S, i) * v.div / 4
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
  const P = (S.carteras[c] ??= {}), a = (P[t] ??= { n: 0, coste: 0 }); a.coste += importe; a.n += n; mueve(S, c, -importe); return true
}
export function vender(S: Estado, c: Cuenta, t: string, frac = 1) {
  const a = S.carteras[c]?.[t]; if (!a) return 0; const i = idx[t], n = a.n * frac, b = n * enEur(S, i), k = comision(b, VALORES[i], false), g = b - k - a.coste * frac
  if (c === 'personal') S.j.fisc.ahorro += g; else { const e = empresaDe(S, c); if (e && e.modelo !== 'fondo') e.fisc.base += g }
  mueve(S, c, b - k); a.n -= n; a.coste *= 1 - frac; if (frac >= .999) delete S.carteras[c][t]; return g
}
export const valorCartera = (S: Estado, c: Cuenta) => { let s = 0; const P = S.carteras[c]; if (P) for (const t in P) s += P[t].n * enEur(S, idx[t]); return s }
