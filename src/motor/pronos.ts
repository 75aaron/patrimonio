// Las previsiones del equipo de análisis: cuánto creen que dará cada activo, con qué seguridad y por qué. Cada analista tiene su opinión; juntas aciertan más que por separado.
import type { Empleado, Empresa, Estado } from './tipos.ts'
import { lim, suma } from './base.ts'
import { VALORES, bono10, enEur, idx, rentaDiv } from './bolsa.ts'
import { ratios } from './indicadores.ts'
import { catDe } from '../datos/carrera.ts'
import { ESTRATEGIAS } from '../datos/estrategias.ts'
import { cod, cree, economistas, miraSector, nomSector, previsiones, seHuele, tino, vista } from './prevision.ts'
import { ojo } from './libros.ts'
/** r: lo que se espera ganar en el plazo · lo/hi: donde caerá dos de cada tres veces · p: probabilidad de hacerlo mejor que el mercado · si/de: cuántos lo comprarían · x: por qué */
export interface Prono { i: number; t: string; r: number; lo: number; hi: number; p: number; si: number; de: number; x: string[] }
/** Una apuesta apuntada en su día para poder comprobarla después. */
export interface Apuesta { t: string; e: number; p: number; m: number; d: number; fin: number }
export interface Hecha { t: string; e: number; r: number; m: number; d: number }
/** Quienes miran valores en esta empresa: analistas en una casa de inversión; economistas y finanzas en las demás. */
export const quienMira = (e: Empresa): Empleado[] => { const E = economistas(e), a = e.modelo === 'fondo' ? e.plantilla.filter(p => p.puesto === 'analista' && !p.beca) : e.plantilla.filter(p => p.puesto === 'financiero' && catDe(p) > 0); return [...a, ...E].sort((x, y) => ojo(y) - ojo(x)).slice(0, 14) }
const fi = (z: number) => { const t = 1 / (1 + .2316419 * Math.abs(z)), d = .39894 * Math.exp(-z * z / 2), q = d * t * (.31938 + t * (-.356564 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return z > 0 ? 1 - q : q }
let memo: { S?: Estado; d: number; m: Map<string, Prono[]> } = { d: -1, m: new Map() }
const pc = (v: number) => `${Math.round(Math.abs(v) * 100)} %`
/** Todas las previsiones a un plazo, de mejor a peor. */
export function pronos(S: Estado, e: Empresa | null, dias: number): Prono[] {
  if (memo.S !== S || memo.d !== S.dia) memo = { S, d: S.dia, m: new Map() }
  const A = e ? quienMira(e) : [], k = `${e?.id}:${dias}:${A.map(p => p.id).join()}`, ya = memo.m.get(k); if (ya) return ya
  const q = e ? vista(e) : .45, sal = e ? cod(e.id) + (economistas(e)[0]?.id ?? 0) : 0, h = dias / 365, V = A.length ? A.map(p => ({ id: p.id, z: ojo(p) })) : [{ id: sal, z: .45 }], rh = Math.sqrt(h), cierra = 1 - Math.exp(-.45 * h), k1 = lim(q / 1.5, .15, 1), rui = (.11 * (1.15 - k1)) ** 2, fia = (s: number) => s * s / (s * s + rui) /* lo que hay de señal en una opinión: el resto es ruido y no se cuenta */
  const mer = .042 * h + (miraSector(S, 'fondo', dias, q, sal) - .042 * h) * fia(.09 * rh), dif = (s: string) => (sec[s] ??= (miraSector(S, s, dias, q, sal) - miraSector(S, 'fondo', dias, q, sal)) * fia(.045 * rh)), W = V.map(v => { const r = tino(v.z); return { ...v, r, w: r / (1 - r * r) } }), D = 2 + suma(W, v => v.r * v.w), hu = seHuele(S).filter(x => x.d < dias), sec: Record<string, number> = {}, bon = previsiones(S, q, dias, sal), eu = bon.find(p => p.k === 'euribor')!, br = bon.find(p => p.k === 'brent')!, fase = S.macro.fase, L: Prono[] = []
  VALORES.forEach((v, i) => {
    let mu = 0, sg = .15 * rh, x: string[] = [], si = 0; const y = rentaDiv(S, i), b = lim(v.beta, .3, 2.2)
    if (v.t === 'BONO') { const db = (eu.v - S.macro.euribor) * .62; mu = y * h - db * .082; sg = .05 * rh; si = mu > .02 * h ? V.length : 0; x = [db < -.1 ? 'Si bajan los tipos, los bonos de hoy valen más' : db > .1 ? 'Con tipos al alza, los bonos pierden valor' : `Paga un ${bono10(S).toFixed(1).replace('.', ',')} % al año sin sobresaltos`] }
    else if (v.t === 'BRENT') { mu = br.v; sg = .3 * rh; si = mu > .04 * h ? V.length : 0; x = [br.x] }
    else if (v.t === 'ORO') { mu = (.035 - S.mundo.ciclo * .12 - (S.bolsa.x[i] - .04 * S.dia / 365) * .08) * h + (mer < -.04 ? .03 * h : 0); sg = .15 * rh; si = mu > .045 * h ? V.length : 0; x = [S.mundo.ciclo < -.08 || mer < -.04 ? 'Es donde se refugia el dinero cuando hay miedo' : 'Aguanta cuando todo lo demás cae'] }
    else if (v.t === 'BTC') { mu = (.07 - S.bolsa.x[i] * .06) * h + 1.2 * mer - .1 * h; sg = .6 * rh; si = mu > .1 * h ? V.length : 0; x = ['Puede doblarse o quedarse en la mitad: nadie lo sabe bien'] }
    else if (v.etf) { const ex = v.t === 'QQQ' ? .75 : v.t === 'SMH' ? .9 : v.t === 'BOTZ' ? .5 : v.t === 'IWDA' ? .22 : v.t === 'SPY' ? .33 : 0, s2 = v.t === 'ITA' ? 'defensa' : v.t === 'ICLN' ? 'energia' : v.t === 'IBEX' ? 'banca' : 'tecnologia', w2 = ex || (v.t === 'IBEX' ? .3 : v.t === 'ITA' ? .8 : v.t === 'ICLN' ? .5 : 0), ds = dif(s2); mu = mer * (v.t === 'QQQ' ? 1.12 : v.t === 'SMH' ? 1.3 : 1) + ds * w2 + y * h; sg = (.155 + w2 * .05) * rh; si = Math.round(V.length * lim(.5 + mu * 3, 0, 1)); x = [ds > .02 && w2 > .4 ? `Buen momento para ${nomSector(s2).toLowerCase()}` : fase === 'recuperacion' ? 'Las empresas vuelven a ganar dinero' : mer < 0 ? 'La economía pierde fuerza' : 'Todo el mercado de una vez'] }
    else {
      const u = suma(W, a => { const o = cree(S, i, a.id, a.z) / .22; if (o + mer > .12) si++; return a.w * o }) / D, mis = lim(u * .4, -.9, .9), ds = dif(v.s), idio = v.vol * .78, R = ratios(S, i)
      mu = b * mer + ds + mis * cierra + (y * .4 - idio * idio * .36) * h; sg = Math.sqrt((b * .15) ** 2 + .0064 + idio * idio) * rh * 1.06
      if (mis > .06) x.push(`Vale un ${pc(Math.exp(mis) - 1)} más de lo que cuesta`); else if (mis < -.06) x.push(`Cuesta un ${pc(Math.exp(-mis) - 1)} más de lo que vale`)
      const c = hu.find(q => q.l.some(g => g[0] === 's:' + v.s && Math.abs(g[1]) > .04)); if (c && Math.abs(ds) > .015) x.push(c.t); else if (ds > .025) x.push(`${nomSector(v.s)} pasa por un buen momento`); else if (ds < -.025) x.push(`${nomSector(v.s)} no pasa por un buen momento`)
      if (R.previsto !== null && R.previsto > .15) x.push(`Se espera que gane un ${pc(R.previsto)} más`); if (y > .045) x.push(`Reparte un ${(y * 100).toFixed(1).replace('.', ',')} % en dividendos`); if (R.per !== null && R.per > 0 && R.per < 11 && x.length < 2) x.push(`PER de ${R.per.toFixed(0)}: barata para lo que gana`); if (!x.length) x.push(b > 1.25 ? 'Se mueve más que el mercado, para bien y para mal' : 'Sin nada que la mueva mucho')
    }
    const rel = v.t === 'IWDA' ? 0 : Math.sqrt(Math.max(.0004, sg * sg * .8 - (v.etf && v.s === 'fondo' ? .012 * h : 0))); L.push({ i, t: v.t, r: Math.exp(mu) - 1, lo: Math.exp(mu - sg) - 1, hi: Math.exp(mu + sg) - 1, p: v.t === 'IWDA' ? .5 : fi((mu - mer - .035 * h) / Math.max(.02, rel * 1.15)), si, de: V.length, x: x.slice(0, 2) })
  })
  L.sort((a, b) => b.r - a.r); memo.m.set(k, L); return L
}
export const pronoDe = (S: Estado, e: Empresa | null, t: string, dias = 365) => pronos(S, e, dias).find(p => p.t === t)!
/** Lo que se espera de cada manera de invertir, no solo de la bolsa. Al año. */
export interface Manera { id: string; n: string; ic: string; r: number; lo: number; hi: number; x: string; ir: 'bolsa' | 'inmo' | 'ops' | 'ahorro'; t?: string }
export function maneras(S: Estado, e: Empresa | null, dias = 365): Manera[] {
  const q = e ? vista(e) : .45, sal = e ? cod(e.id) + (economistas(e)[0]?.id ?? 0) : 0, h = dias / 365, P = pronos(S, e, dias), an = (r: number) => (1 + r) ** (1 / h) - 1, V = previsiones(S, q, dias, sal).find(p => p.k === 'vivienda')!, mal = S.macro.fase === 'recesion' ? 1.7 : S.macro.fase === 'desaceleracion' ? 1.25 : S.macro.fase === 'recuperacion' ? .85 : 1, o: Manera[] = []
  for (const [t, n, ic] of [['IWDA', 'Bolsa de todo el mundo', 'mundo'], ['IBEX', 'Bolsa española', 'inversiones'], ['QQQ', 'Tecnológicas de Estados Unidos', 'inversiones'], ['BONO', 'Bonos del Estado', 'columnas'], ['ORO', 'Oro', 'diamante'], ['BTC', 'Bitcoin', 'moneda']] as const) { const p = P.find(p => p.t === t)!; o.push({ id: t, n, ic, r: an(p.r), lo: an(p.lo), hi: an(p.hi), x: p.x[0], ir: 'bolsa', t }) }
  const viv = V.v / h + .034; o.push({ id: 'piso', n: 'Pisos para alquilar', ic: 'inmuebles', r: viv, lo: viv - .05 / Math.sqrt(h), hi: viv + .05 / Math.sqrt(h), x: `${V.x}. Incluye el alquiler, ya sin gastos`, ir: 'inmo' })
  for (const id of ['deuda', 'buyout', 'capital', 'inmo']) { const E = ESTRATEGIAS.find(x => x.id === id)!, r = (1 + E.tir) * (1 - E.mal * mal * (1 - E.rec)) - 1; o.push({ id, n: ({ deuda: 'Prestar a empresas', buyout: 'Comprar empresas enteras', capital: 'Startups', inmo: 'Edificios enteros' } as any)[id], ic: E.ic, r, lo: r - Math.max(E.sig, E.ab * 1.4) * (id === 'capital' ? .75 : .8), hi: r + Math.max(E.sig, E.ab * 1.4), x: id === 'capital' ? 'Casi todas cierran y una paga todas las demás' : mal > 1.2 ? 'Con esta economía fallan más' : E.x.split('. ')[0], ir: 'ops' }) }
  const dep = Math.max(.002, S.macro.euribor / 100 - .008); o.push({ id: 'dep', n: 'Dejarlo en el banco', ic: 'hucha', r: dep, lo: dep - .004, hi: dep + .004, x: `Los precios suben un ${S.macro.ipc.toFixed(1).replace('.', ',')} % al año`, ir: 'ahorro' })
  return o.sort((a, b) => b.r - a.r)
}
/* ---------- comprobar si acertaron ---------- */
/** Cada mes apuntan sus cinco mejores ideas a un año. Cuando llega el día, se miran. */
export function mesPronos(S: Estado, e: Empresa) {
  const T = e.estudio; if (!T || !quienMira(e).length) return; const m = enEur(S, idx.IWDA)
  for (const a of T.ap ?? []) if (a.fin <= S.dia && idx[a.t] !== undefined) { (T.he ??= []).unshift({ t: a.t, e: a.e, r: enEur(S, idx[a.t]) / a.p - 1, m: m / a.m - 1, d: S.dia }); if (T.he.length > 60) T.he.length = 60 }
  T.ap = (T.ap ?? []).filter(a => a.fin > S.dia); if (T.ap.some(a => S.dia - a.d < 85)) return
  for (const p of pronos(S, e, 365).filter(p => p.t !== 'BTC' && !VALORES[p.i].etf).slice(0, 5)) T.ap.push({ t: p.t, e: +p.r.toFixed(3), p: enEur(S, p.i), m, d: S.dia, fin: S.dia + 365 })
}
/** Su historial en cifras: cuántas ganaron al mercado, lo que esperaban y lo que pasó. */
export const historialPronos = (e: Empresa) => { const H = e.estudio?.he ?? []; return H.length ? { n: H.length, ok: H.filter(h => h.r > h.m).length, e: suma(H, h => h.e) / H.length, r: suma(H, h => h.r) / H.length, m: suma(H, h => h.m) / H.length } : null }
