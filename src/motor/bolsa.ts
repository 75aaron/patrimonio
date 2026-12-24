import type { Cuenta, Empresa, Estado, Bolsa, Inversion, Operacion, Orden } from './tipos.ts'
import { cola, empresaDe, entre, eur, fecha, lim, normal, nota, prob, propia, r } from './base.ts'
import pasado from '../datos/historia.json' with { type: 'json' }
import datos from '../datos/valores.json' with { type: 'json' }
import { TASA_TOBIN } from '../datos/fiscal.ts'
import { enCrisis } from './macro.ts'
import { PETROLEO, TEMAS } from '../datos/hechos.ts'
export interface Valor { t: string; n: string; s: string; z: string; m: string; p: number; pe: number | null; bpa: number | null; beta: number; div: number; cap: number | null; vol: number; etf?: string; mn: number | null }
const E = (t: string, n: string, z: string, m: string, p: number, etf: string, div = 0, beta = 1): Valor => ({ t, n, s: 'fondo', z, m, p, pe: null, bpa: null, beta, div, cap: null, vol: 0, etf, mn: null })
export const VALORES: Valor[] = [
  E('IWDA', 'iShares MSCI World', 'MU', 'USD', 140.03, 'Unas 1.400 empresas de países desarrollados. Comisión anual del 0,20 %'), E('SPY', 'SPDR S&P 500', 'US', 'USD', 729.08, 'Las 500 mayores de Estados Unidos', .0109), E('QQQ', 'Invesco Nasdaq 100', 'US', 'USD', 671.11, 'Las 100 grandes del Nasdaq, sobre todo tecnología', .0052, 1.2), E('IBEX', 'Fondo IBEX 35', 'ES', 'EUR', 195.37, 'Las 35 mayores de la bolsa española', .035),
  { ...E('BONO', 'Bonos del Estado a 10 años', 'RF', 'EUR', 100, 'Renta fija española. Baja cuando suben los tipos', .0382, 0), s: 'renta fija' }, { ...E('ORO', 'Oro físico', 'OR', 'USD', 358.53, 'Suele aguantar cuando todo cae', 0, 0), s: 'materias' }, { ...E('BTC', 'Bitcoin', 'BT', 'USD', 46272.23, 'Puede doblarse o caer un 60 % en un año', 0, 0), s: 'cripto' },
  ...(datos.valores as any[]).map(v => ({ ...v })),
  // van al final a propósito: las partidas guardadas recuerdan cada valor por su posición
  E('SMH', 'VanEck Semiconductor', 'US', 'USD', 448.23, 'Las 25 mayores empresas de chips', .003, 1.6), E('ITA', 'iShares Aerospace & Defense', 'US', 'USD', 75.11, 'Las empresas de defensa y aviación de Estados Unidos', .006, .9), E('ICLN', 'iShares Clean Energy', 'US', 'USD', 14.84, 'Un centenar de empresas de energía limpia de todo el mundo', .013, 1.1), E('BOTZ', 'Global X Robotics & AI', 'US', 'USD', 31.18, 'Empresas de robots y automatización', .002, 1.3), E('EEM', 'iShares Emerging Markets', 'US', 'USD', 56.71, 'Grandes empresas de China, India, Taiwán y Brasil', .02, .9),
  { ...E('BRENT', 'Petróleo Brent', 'OR', 'USD', 90.43, 'Se mueve con las guerras y con lo que deciden los países petroleros', 0, 0), s: 'materias' },
]
export const idx: Record<string, number> = Object.fromEntries(VALORES.map((v, i) => [v.t, i]))
const SECT = [...new Set(VALORES.map(v => v.s))]
/** Temas que mueven cada valor. */
const TV: [string, number][][] = VALORES.map(v => Object.entries(TEMAS).filter(([, x]) => x.v[v.t]).map(([k, x]) => [k, x.v[v.t]]))
const ceros = () => VALORES.map(() => 0)
export const bolsaInicial = (S: { rng: number }): Bolsa => ({ z: { G: 0, ES: 0, EU: 0, US: 0 }, s: Object.fromEntries(SECT.map(s => [s, 0])), sig: .13, x: ceros(), q: VALORES.map(v => v.etf ? 0 : normal(S, 0, .2)), p: VALORES.map(v => v.p), ayer: VALORES.map(v => v.p), hist: VALORES.map(v => [v.p]), ruido: VALORES.map(() => normal(S, 0, 1)), t: {}, br: 0, rep: ceros(), trim: VALORES.map(() => [0]), med: ceros() })
/** Partidas de antes: entran los valores nuevos y se rellena lo que no existía. */
export function bolsaAlDia(S: Estado) {
  const B = S.bolsa, hay = B.x.length, n = VALORES.length; for (const s of SECT) B.s[s] ??= 0
  for (let i = hay; i < n; i++) { const p = VALORES[i].p; B.x.push(0); B.q.push(VALORES[i].etf ? 0 : normal(S, 0, .2)); B.p.push(p); B.ayer.push(p); B.hist.push([p]); B.ruido.push(normal(S, 0, 1)); B.dia?.push([p]) }
  if (!B.t) { B.t = {}; B.br = 0; B.rep = VALORES.map((v, i) => i < hay && !v.etf ? lim(v.beta, .3, 2.2) * B.z[v.z] + .8 * B.s[v.s] + B.q[i] * .7 : 0); B.trim = B.rep.map(x => [x]); B.med = ceros() }
  while (B.rep.length < n) { B.rep.push(0); B.trim.push([0]); B.med.push(0) }
  if (B.p[idx.BRENT] === VALORES[idx.BRENT].p) for (let i = hay; i < n; i++) { B.p[i] = B.ayer[i] = precio(S, i); B.hist[i] = [B.p[i]]; if (B.dia) B.dia[i] = [B.p[i]] }
  repara(S)
}
/** Tapa cualquier hueco: si a un valor le falta un dato, vuelve a arrancar desde su precio de hoy. Los demás no se tocan. */
function repara(S: Estado) {
  const B = S.bolsa, n = VALORES.length, num = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x), lista = (h: unknown) => Array.isArray(h) && h.length > 0 && h.every(num)
  /** Un precio que se multiplica por cuatro de un día para otro es de otra empresa: se queda lo que viene después. */
  const limpia = (h: number[]) => { let c = 0; for (let k = 1; k < h.length; k++) if (h[k] / h[k - 1] > 4 || h[k] / h[k - 1] < .25) c = k; return c ? h.slice(c) : h }
  for (let i = 0; i < n; i++) {
    if (!num(B.x[i])) B.x[i] = 0; if (!num(B.q[i])) B.q[i] = VALORES[i].etf ? 0 : normal(S, 0, .2); if (!num(B.ruido[i])) B.ruido[i] = normal(S, 0, 1); if (!num(B.med[i])) B.med[i] = 0
    if (!num(B.rep[i])) B.rep[i] = VALORES[i].etf ? 0 : lim(VALORES[i].beta, .3, 2.2) * B.z[VALORES[i].z] + .8 * B.s[VALORES[i].s] + B.q[i] * .7; if (!lista(B.trim[i])) B.trim[i] = [B.rep[i]]
    if (!num(B.p[i]) || B.p[i] <= 0) B.p[i] = precio(S, i); if (!num(B.ayer[i]) || B.ayer[i] <= 0) B.ayer[i] = B.p[i]
    B.hist[i] = lista(B.hist[i]) ? limpia(B.hist[i]) : [B.p[i]]; if (B.dia) B.dia[i] = lista(B.dia[i]) ? limpia(B.dia[i]) : [B.p[i]]
  }
}
export const enEur = (S: Estado, i: number, p = S.bolsa.p[i]) => VALORES[i].m === 'USD' ? p / S.macro.eurusd : VALORES[i].m === 'CHF' ? p * 1.07 : p
const D: Record<string, number> = { expansion: .088, desaceleracion: .0, recesion: -.12, recuperacion: .19 }, SG: Record<string, number> = { expansion: .1, desaceleracion: .14, recesion: .22, recuperacion: .15 }
export const temasDe = (i: number) => TV[i]
const temas = (S: Estado, i: number) => { let t = 0; for (const [k, w] of TV[i]) t += w * (S.bolsa.t[k] ?? 0); return t }
/** Lo que vale hoy un valor, juntando el mercado, su sector, los temas que lo mueven y lo suyo propio. */
function precio(S: Estado, i: number) {
  const B = S.bolsa, v = VALORES[i], z = B.z, s = B.s, t = v.t
  if (t === 'BONO') return 100 * Math.exp(-(bono10(S) - 3.82) * .082)
  if (t === 'BRENT') return v.p * Math.exp(B.br)
  if (t === 'ORO' || t === 'BTC') return v.p * Math.exp(B.x[i])
  if (v.etf) return v.p * Math.exp((t === 'IWDA' ? .7 * z.US + .3 * z.EU + .22 * s.tecnologia : t === 'QQQ' ? 1.12 * z.US + .75 * s.tecnologia : t === 'IBEX' ? z.ES + .3 * s.banca : t === 'SMH' ? 1.3 * z.US + .9 * s.tecnologia : t === 'ITA' ? .8 * z.US + .8 * s.defensa : t === 'ICLN' ? .5 * z.US + .5 * z.EU + .5 * s.energia : t === 'BOTZ' ? 1.1 * z.US + .5 * s.tecnologia : t === 'EEM' ? .8 * z.G + .2 * z.US : z.US + .33 * s.tecnologia) + temas(S, i) + B.x[i])
  return Math.max(v.p * .004, v.p * Math.exp(lim(v.beta, .3, 2.2) * z[v.z] + .8 * s[v.s] + temas(S, i) + (PETROLEO[t] ?? 0) * B.br + B.x[i]))
}
/** Interés del bono español a 10 años. Baja cuando se huele una recesión. */
export const bono10 = (S: Estado) => Math.max(.1, 3.82 + (S.macro.euribor - 3.35) * .62 + S.mundo.prima + S.mundo.ciclo * 1.1)
/** Cuándo presenta cuentas una empresa: cada trimestre, y si cae en fin de semana, el lunes. */
const TRIM = 91, turno = (i: number) => (i * 7) % 60 + 18, resto = (S: Estado, i: number) => ((S.dia - turno(i)) % TRIM + TRIM) % TRIM
export const presentaHoy = (S: Estado, i: number) => { const d = resto(S, i); return S.dia >= turno(i) && (d === 0 || fecha(S.dia).getUTCDay() === 1 && d < 3) }
export const proximasCuentas = (S: Estado, i: number) => { let d = S.dia + TRIM - resto(S, i); const w = fecha(d).getUTCDay(); if (w === 6) d += 2; if (w === 0) d += 1; return d }
const CICLO: Record<string, number> = { expansion: 0, desaceleracion: -.07, recesion: -.24, recuperacion: -.1 }, PMI: Record<string, number> = { expansion: 52.6, desaceleracion: 48.6, recesion: 43.5, recuperacion: 54.5 }
const ANO = (S: Estado) => S.dia / 365, SUBE = .052
/** Lo que habría crecido ya el beneficio de una empresa como esta, en logaritmo. */
export const crecido = (S: Estado, i: number) => SUBE * ANO(S) * lim(VALORES[i].beta, .3, 2.2)
/** Una sesión de bolsa. `W`: lo que empujan hoy las noticias, por clave. */
export function bolsaDia(S: Estado, W: Record<string, number>) {
  const dw = fecha(S.dia).getUTCDay(); if (dw === 0 || dw === 6) return
  const B = S.bolsa, M = S.macro, X = S.mundo, dt = 1 / 252, q = Math.sqrt(dt), g0 = W['z:*'] ?? 0
  const cri = enCrisis(M, 'banca') + enCrisis(M, 'aranceles') * .6 + enCrisis(M, 'pandemia') * .8 + enCrisis(M, 'tipos') * .4 + enCrisis(M, 'ia') * .5 + enCrisis(M, 'deuda') * .3 + enCrisis(M, 'china') * .3
  B.sig += (SG[M.fase] + cri * .07 - B.sig) * .035; X.ciclo += (CICLO[M.fase] - X.ciclo) * .012; X.prima += (W.prima ?? 0) - X.prima * .0015 + normal(S, 0, .026); X.pmi += (PMI[M.fase] - cri * 2.2 - X.pmi) * .018 + normal(S, 0, .09)
  // la bolsa sube con los beneficios; si se aleja mucho de ellos, a la larga vuelve
  const g = D[M.fase] * dt - (B.z.G - SUBE * ANO(S)) * .17 * dt + B.sig * q * cola(S) - (S.dia - (S.vistos.crisis ?? -999) < 35 ? cri * .0055 : 0) + g0
  if (Math.abs(g) > .035) nota(S, 'economia', g < 0 ? 'Desplome en las bolsas de todo el mundo' : 'La bolsa firma su mejor sesión en meses'); B.sig = lim(B.sig + (Math.abs(g) - .78 * B.sig * q) * .35, .07, .5)
  X.vix += (lim(5.5 + B.sig * 112, 10, 80) - X.vix) * .3 + normal(S, 0, .022) * X.vix
  B.z.G += g; for (const z of ['ES', 'EU', 'US']) B.z[z] += g + normal(S, 0, .062 * q) - (B.z[z] - B.z.G) * .12 * dt + (W['z:' + z] ?? 0)
  const E = enCrisis(M, 'tipos')
  for (const s of SECT) { let d = -B.s[s] * .25 * dt + .08 * q * normal(S) + (W['s:' + s] ?? 0); if (s === 'tecnologia') d -= enCrisis(M, 'ia') * .14 * dt; if (s === 'banca') d += (E * .06 - enCrisis(M, 'banca') * .2) * dt; if (s === 'inmobiliario') d -= (enCrisis(M, 'vivienda') * .16 + E * .1) * dt; if (s === 'turismo') d -= enCrisis(M, 'pandemia') * .2 * dt; B.s[s] += d }
  for (const k in TEMAS) B.t[k] = (B.t[k] ?? 0) * (1 - .13 * dt) + .055 * q * normal(S) + (W['t:' + k] ?? 0)
  B.br += -(B.br - .018 * ANO(S) - X.ciclo * 1.1) * .55 * dt + .27 * q * cola(S) + (W['m:brent'] ?? 0)
  for (let i = 0; i < VALORES.length; i++) {
    const v = VALORES[i]; B.ayer[i] = B.p[i]
    if (v.t === 'ORO') B.x[i] += (.035 - X.ciclo * .12 - (B.x[i] - .04 * ANO(S)) * .08) * dt + .15 * q * normal(S) + (W['m:oro'] ?? 0)
    else if (v.t === 'BTC') B.x[i] += (.07 - B.x[i] * .06) * dt + 1.2 * g + .5 * q * cola(S) + (W['m:btc'] ?? 0)
    else if (v.etf) { if (TV[i].length && v.t !== 'QQQ') B.x[i] += -B.x[i] * .5 * dt + .07 * q * normal(S) }
    else {
      const idio = v.vol * .78
      if (presentaHoy(S, i)) presenta(S, i, idio)
      B.x[i] += (B.q[i] - B.x[i]) * .45 * dt + idio * q * cola(S) + (W['v:' + v.t] ?? 0)
    }
    B.p[i] = precio(S, i)
  }
  if (dw === 5) for (let i = 0; i < VALORES.length; i++) { const h = B.hist[i], v = VALORES[i]; h.push(+B.p[i].toPrecision(5)); if (h.length > 320) h.shift(); if (!v.etf) B.med[i] += (Math.log(B.p[i] / v.p) - B.rep[i] - B.med[i]) / 80 }
  B.dia ??= VALORES.map((_, i) => [+B.ayer[i].toPrecision(5)]); for (let i = 0; i < VALORES.length; i++) { const h = B.dia[i]; h.push(+B.p[i].toPrecision(5)); if (h.length > 66) h.shift() }
  cruza(S); anota(S)
}
/** Una empresa publica sus cuentas: cambia lo que gana, y el precio se mueve por lo que no se esperaba. */
function presenta(S: Estado, i: number, idio: number) {
  const B = S.bolsa, v = VALORES[i], sor = normal(S, 0, .055 + idio * .1), peso = (idio * idio * .42 + (v.div ?? 0) * .6) / 4 /* la acción media se queda por detrás del índice: lo que gana la bolsa lo ganan unas pocas */; B.q[i] = lim(B.q[i] + sor - peso, -1.6, 1.4); B.x[i] += sor * .55 - peso
  const obj = crecido(S, i) + B.q[i] + .5 * B.s[v.s] + .7 * temas(S, i) + (PETROLEO[v.t] ?? 0) * B.br + S.mundo.ciclo * lim(v.beta, .3, 2)
  B.rep[i] += (obj - B.rep[i]) * .28 + sor * .3; const t = B.trim[i]; t.push(+B.rep[i].toFixed(4)); if (t.length > 5) t.shift()
  if ((S.sigue.includes(v.t) || Object.values(S.carteras).some(c => c[v.t])) && (Math.abs(sor) > .035)) nota(S, 'empresa', `${v.n} ${sor > 0 ? 'gana más de lo que se esperaba' : 'gana menos de lo que se esperaba'}`, `La acción ${sor > 0 ? 'sube' : 'cae'} un ${Math.abs(sor * 55).toFixed(1).replace('.', ',')} % tras presentar resultados.`, { v: [v.t] })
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
/** Lo que reparte un valor al año, sobre su precio de hoy. Las empresas reparten según lo que ganan. */
export const rentaDiv = (S: Estado, i: number) => { const v = VALORES[i], B = S.bolsa; return v.t === 'BONO' ? bono10(S) / 100 : v.etf || !v.div ? v.div : v.div * lim(Math.exp(B.rep[i]) * v.p / B.p[i], .15, 4) }
export function dividendos(S: Estado) { // trimestrales, con el 19 % retenido
  for (const c in S.carteras) for (const t in S.carteras[c]) { const i = idx[t], y = rentaDiv(S, i); if (!y) continue; const b = S.carteras[c][t].n * enEur(S, i) * y / 4
    inv(S, c).div += c === 'personal' ? b * .81 : b; apunta(S, c, { d: S.dia, t, k: 'd', n: S.carteras[c][t].n, p: S.bolsa.p[i], e: c2(c === 'personal' ? b * .81 : b) })
    if (c === 'personal') { S.j.efectivo += b * .81; S.j.fisc.ahorro += b; S.j.fisc.retA += b * .19 } else { const e = empresaDe(S, c); if (e) { if (deClientes(e, c)) e.op.caja += b; else { e.caja += b; e.fisc.base += b } } } }
}
/** Lo que un análisis de la empresa sugiere que vale. Con más conocimientos de finanzas, menos ruido. */
export const estimacion = (S: Estado, i: number) => { const v = VALORES[i]; if (v.etf || v.pe === null && v.bpa === null || v.s === 'materias' || v.s === 'cripto') return null; const err = .34 * (1 - S.j.hab.finanzas / 135); return S.bolsa.p[i] * Math.exp(S.bolsa.q[i] - S.bolsa.x[i] + S.bolsa.ruido[i] * err) }
/** En una gestora hay dos bolsillos: el dinero de los clientes y el suyo. */
export const deClientes = (e: Empresa, c: Cuenta) => e.modelo === 'fondo' && !propia(c)
export const cajaDe = (S: Estado, c: Cuenta) => c === 'personal' ? S.j.efectivo : (() => { const e = empresaDe(S, c)!; return deClientes(e, c) ? e.op.caja : e.caja })()
/** Entra dinero en una cuenta y la ganancia tributa donde toca. */
export const cobraEn = (S: Estado, c: Cuenta, v: number, g: number) => { mueve(S, c, v); if (c === 'personal') S.j.fisc.ahorro += g; else { const e = empresaDe(S, c); if (e && !deClientes(e, c)) e.fisc.base += g } }
export const mueve = (S: Estado, c: Cuenta, v: number) => { if (c === 'personal') S.j.efectivo += v; else { const e = empresaDe(S, c)!; if (deClientes(e, c)) e.op.caja += v; else e.caja += v } }
export const comision = (e: number, v: Valor, compra: boolean) => 1 + e * (.0006 + (v.m !== 'EUR' ? .0025 : 0) + (compra && v.z === 'ES' && !v.etf && (v.cap ?? 0) > 1e9 ? TASA_TOBIN : 0))
export function comprar(S: Estado, c: Cuenta, t: string, importe: number) {
  const i = idx[t], v = VALORES[i], k = comision(importe, v, true); if (importe < 1 || cajaDe(S, c) < importe) return false
  const n = (importe - k) / enEur(S, i); if (n <= 0) return false
  const P = (S.carteras[c] ??= {}), a = (P[t] ??= { n: 0, coste: 0 }); a.coste += importe; a.n += n; mueve(S, c, -importe); inv(S, c).com += k; apunta(S, c, { d: S.dia, t, k: 'c', n, p: S.bolsa.p[i], e: c2(importe), com: c2(k) }); return true
}
export function vender(S: Estado, c: Cuenta, t: string, frac = 1) {
  const a = S.carteras[c]?.[t]; if (!a) return 0; const i = idx[t], n = a.n * frac, b = n * enEur(S, i), k = comision(b, VALORES[i], false), g = b - k - a.coste * frac
  if (c === 'personal') S.j.fisc.ahorro += g; else { const e = empresaDe(S, c); if (e && !deClientes(e, c)) e.fisc.base += g }
  const I = inv(S, c); I.real += g; I.com += k; apunta(S, c, { d: S.dia, t, k: 'v', n, p: S.bolsa.p[i], e: c2(b - k), g: c2(g), com: c2(k) })
  mueve(S, c, b - k); a.n -= n; a.coste *= 1 - frac; if (frac >= .999) delete S.carteras[c][t]; return g
}
export const valorCartera = (S: Estado, c: Cuenta) => { let s = 0; const P = S.carteras[c]; if (P) for (const t in P) s += P[t].n * enEur(S, idx[t]); return s }
