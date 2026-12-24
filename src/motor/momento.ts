// Las inversiones del momento: salen según lo que se prevé, valen según lo que pasa de verdad y se cobran al vencer.
import type { Cuenta, Empresa, Estado, Oportunidad } from './tipos.ts'
import type { Sector } from '../datos/negocios.ts'
import { empresaDe, entero, entre, eur, fechaTxt, id, lim, normal, nota, prob, suma, viva } from './base.ts'
import { MOMENTO, planDe, type Vista } from '../datos/momento.ts'
import { AUGES } from '../datos/hechos.ts'
import { VALORES, cajaDe, cobraEn, enEur, idx, mueve } from './bolsa.ts'
import { demandaEsperada, miraSector, previsiones } from './prevision.ts'
import { hayAyuda, pol, demandaPol } from './politica.ts'
import { ley } from '../datos/politica.ts'
import { patrimonio } from './valor.ts'
/** b: cómo estaba cada cosa de la que depende el día que se compró · z: su suerte propia · v0: lo que se puso */
export interface Momento { id: string; de: Cuenta; k: string; n: string; x: string; d: number; fin: number; v0: number; renta: number; b: number[]; z: number; ley?: string; g?: number; q?: number; p?: number }
export const momentos = (S: Estado, de?: Cuenta) => (S.momentos ??= []).filter(m => de === undefined || m.de === de)
const SECS: Record<string, number[]> = {}; VALORES.forEach((v, i) => (SECS[v.s] ??= []).push(i)); SECS.fondo = [idx.IWDA]
const mide = (S: Estado, k: string): number => { const M = S.macro, [a, b] = k.split(':'); if (a === 's') { const l = SECS[b] ?? SECS.fondo; return Math.exp(suma(l, i => Math.log(S.bolsa.p[i] / VALORES[i].p)) / l.length) } if (a === 'm') return enEur(S, idx[b]); if (a === 'd') return M.demanda[b as Sector] ?? 1; return k === 'viv' ? M.vivienda : k === 'alq' ? M.alquiler : k === 'pre' ? M.precios : 1 + M.euribor / 100 }
export function valorMomento(S: Estado, m: Momento) { const t = (S.dia - m.d) / 365; if (m.ley || m.g !== undefined) return m.v0; const P = planDe(m.k); return Math.max(0, m.v0 * (1 + m.renta * t + P.dr.reduce((s, [k, c], i) => s + c * (mide(S, k) / m.b[i] - 1), 0) + m.z * lim((S.dia - m.d) / (m.fin - m.d), 0, 1))) }
export const valorMomentos = (S: Estado, de: Cuenta): number => S.momentos?.length ? suma(momentos(S, de), m => valorMomento(S, m)) : 0
/** El futuro, visto con más o menos acierto: 0,45 es leer el periódico. */
export function vistaDe(S: Estado, q = .45, sal = 0): Vista {
  const P = Object.fromEntries(previsiones(S, q, 365, sal).map(p => [p.k, p.v])), A = S.mundo.hechos.find(h => h.k === 'auge' && h.f !== 'pinchazo')
  return { bolsa: P.bolsa, viv: P.vivienda, eur: P.euribor, ipc: P.ipc, brent: P.brent, consumo: P.consumo, fase: S.macro.fase, euribor: S.macro.euribor, auge: A ? AUGES[A.d].n.toLowerCase() : undefined, guerra: S.mundo.hechos.some(h => h.k === 'guerra'), s: s => miraSector(S, s, 365, q, sal), d: s => demandaEsperada(S, s, q, sal) / Math.max(.7, S.macro.demanda[s] / demandaPol(S, s)), ayuda: s => hayAyuda(S, s) }
}
/** Lo que se espera ganar al año con una oferta, y cuánto puede desviarse. */
export function espera(S: Estado, d: { k: string; dias: number; renta: number; ley?: string; p?: number; g?: number; q?: number }, q = .45, sal = 0): { r: number; e: number } {
  const h = d.dias / 365; if (d.g !== undefined) { const p = d.ley ? pol(S).tram.find(t => t.id === d.ley)?.p ?? .5 : d.p!; return { r: (p * d.g + (1 - p) * d.q!) / Math.max(.5, h), e: Math.sqrt(p * (1 - p)) * (d.g - d.q!) } }
  const P = planDe(d.k), v = vistaDe(S, q, sal), D = (k: string) => { const [a, b] = k.split(':'); return a === 's' ? v.s(b) : a === 'm' ? b === 'BRENT' ? v.brent : b === 'ORO' ? .02 - Math.min(0, v.bolsa) * .4 : v.bolsa : a === 'd' ? v.d(b as Sector) - 1 : k === 'viv' ? v.viv : k === 'alq' ? v.viv * .7 : k === 'pre' ? v.ipc / 100 : (v.eur - v.euribor) / 100 }
  const e = Math.sqrt(P.vol ** 2 / Math.max(.5, h) + suma(P.dr, ([k, c]) => (c * (k[0] === 's' ? .17 : k === 'm:BRENT' ? .28 : k[0] === 'm' ? .16 : k[0] === 'd' ? .07 : k === 'viv' ? .05 : k === 'eur' ? .011 : .012)) ** 2)); return { r: d.renta + suma(P.dr, ([k, c]) => c * D(k)), e }
}
export const riesgoTxt = (e: number) => e < .045 ? 'Bajo' : e < .11 ? 'Medio' : e < .24 ? 'Alto' : 'Muy alto'
/** Una oferta nueva, del tamaño de quien la mira. */
export function generaMomento(S: Estado): Oportunidad | null {
  const v = vistaDe(S), hay = new Set(S.ops.filter(o => o.tipo === 'momento').map(o => o.dat.k)), W = Math.max(8000, patrimonio(S)), T = pol(S).tram.filter(t => t.vota - S.dia > 25 && !hay.has('ley' + t.id) && (ley(t.id).ef.golpes?.length || ley(t.id).ef.sector))
  if (T.length && prob(S, .17)) { const t = T[entero(S, 0, T.length - 1)], l = ley(t.id), mal = prob(S, .35), p = mal ? 1 - t.p : t.p, g = +(entre(S, .82, 1.02) * (1 - p) / Math.max(.12, p) + .04).toFixed(2), max = Math.max(3000, W * entre(S, .02, .15)); return { id: id(S, 'o'), tipo: 'momento', t: `${mal ? 'Apostar a que no sale' : 'Prepararse para'}: ${l.n[0].toLowerCase()}${l.n.slice(1)}`, txt: mal ? `Contratos que pagan si la ley se cae.` : `${l.x} Contratos y terrenos que valdrán más si se aprueba.`, vence: t.vota - 3, dat: { k: 'ley' + t.id, ley: t.id, ic: 'columnas', sec: 'Política', dias: t.vota - S.dia + 2, renta: 0, min: 1000, max: Math.round(max / 1000) * 1000, g: Math.min(g, 5), q: -.92, si: !mal, por: `Se vota ${fechaTxt(t.vota)} y hoy tiene un ${Math.round(t.p * 100)} % de posibilidades. ${mal ? 'Si no sale' : 'Si sale'}, ${l.ef.golpes?.length ? 'varios sectores se moverán el mismo día' : 'cambia el negocio de mucha gente'}.` } } }
  const L = MOMENTO.filter(p => !hay.has(p.k) && p.min <= W * .8).map(p => ({ p, w: p.peso(v) })).filter(x => x.w > .05); if (!L.length) return null; let x = entre(S, 0, suma(L, q => q.w)); const p = (L.find(q => (x -= q.w) <= 0) ?? L[0]).p
  const max = Math.max(p.min * 2, W * entre(S, ...p.tam)), z = 10 ** (Math.floor(Math.log10(max)) - 1); return { id: id(S, 'o'), tipo: 'momento', t: p.n, txt: p.x, vence: S.dia + entero(S, 16, 60), dat: { k: p.k, ic: p.ic, sec: p.sec, dias: entero(S, ...p.dias), renta: p.renta ? +(p.renta + (p.dr.some(q => q[0] === 'eur') || p.renta < 0 ? 0 : (S.macro.euribor - 3.35) * .004) + normal(S, 0, .004)).toFixed(3) : 0, min: p.min, max: Math.round(max / z) * z, por: p.por(v), ...(p.todo ?? {}) } }
}
export const caben = (S: Estado) => 3 + Math.min(5, S.etapa)
export function diaMomentos(S: Estado) {
  const n = S.ops.filter(o => o.tipo === 'momento').length; if (n < caben(S) && prob(S, .035 + (caben(S) - n) * .012)) { const o = generaMomento(S); if (o) { S.ops.push(o); if (S.ops.length < 90 && S.dia % 3 === 0) nota(S, 'mercado', `Oportunidad: ${o.t[0].toLowerCase()}${o.t.slice(1)}`, o.dat.por) } }
  for (const m of [...S.momentos ?? []]) if (m.fin <= S.dia) cobraMomento(S, m)
}
export function entraMomento(S: Estado, o: Oportunidad, v: number, c: Cuenta): string | true {
  const d = o.dat; if (v < d.min) return `Se entra a partir de ${eur(d.min)}.`; if (v > d.max) return `Como mucho aceptan ${eur(d.max)}.`; if (cajaDe(S, c) < v) return `En esa cuenta hay ${eur(Math.max(0, cajaDe(S, c)))}.`
  mueve(S, c, -v); const P = d.g === undefined ? planDe(d.k) : null; (S.momentos ??= []).push({ id: id(S, 'm'), de: c, k: d.k, n: o.t, x: o.txt, d: S.dia, fin: S.dia + d.dias, v0: v, renta: d.renta, b: P ? P.dr.map(q => mide(S, q[0])) : [], z: P ? normal(S, 0, P.vol) : 0, ...(d.g !== undefined ? { g: d.g, q: d.q, p: d.p ?? (d.si ? 1 : 0), ...(d.ley ? { ley: d.ley } : {}) } : {}) })
  d.max -= v; if (d.max < d.min) S.ops = S.ops.filter(q => q !== o); S.j.red = lim(S.j.red + .4, 0, 100); nota(S, 'tuyo', `${c === 'personal' ? 'Inviertes' : empresaDe(S, c)!.n + ' invierte'} ${eur(v)}: ${o.t[0].toLowerCase()}${o.t.slice(1)}`, `Se cobra ${fechaTxt(S.dia + d.dias)}.`); return true
}
/** Salir antes: siempre hay quien compra, con descuento. */
export const adelanta = (S: Estado, m: Momento) => valorMomento(S, m) * (m.g !== undefined ? .55 : .955)
export function cobraMomento(S: Estado, m: Momento, antes = false) {
  let v = antes ? adelanta(S, m) : valorMomento(S, m); if (!antes && m.g !== undefined) { const ok = m.ley ? !!pol(S).hist.find(h => h.l === m.ley)?.ok === (m.p === 1) : prob(S, m.p!); v = m.v0 * (1 + (ok ? m.g : m.q!)) }
  S.momentos = S.momentos!.filter(x => x !== m); const g = v - m.v0, e = m.de === 'personal' ? null : empresaDe(S, m.de); cobraEn(S, e && !viva(e) ? 'personal' : m.de, v, g); nota(S, g >= 0 ? 'bien' : 'mal', `${m.n}: ${g >= 0 ? 'ganas' : 'pierdes'} ${eur(Math.abs(g))}`, `Pusiste ${eur(m.v0)} y vuelven ${eur(v)}${e ? ` a ${e.n}` : ''}.`); S.aviso.push({ t: `${m.n}: ${g >= 0 ? '+' : '−'}${eur(Math.abs(g))}`, d: S.dia })
}
/** La mejor de las que hay, para quien la busca con ese acierto. */
export const mejorMomento = (S: Estado, q: number, sal: number, caja: number) => S.ops.filter(o => o.tipo === 'momento' && o.dat.min <= caja * .2).map(o => ({ o, ...espera(S, o.dat, q, sal) })).filter(x => x.r > .035).sort((a, b) => b.r / (.06 + b.e) - a.r / (.06 + a.e))[0]
export type { Empresa }
