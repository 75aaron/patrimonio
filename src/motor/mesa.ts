// La mesa de inversión: operaciones que llegan, se estudian y se compran con el dinero de la casa o con el de un fondo; inversores que confían o no, y encargos de asesoramiento.
import type { Empresa, Estado } from './tipos.ts'
import { elige, entero, entre, eur, id, lim, normal, nota, opera, prob, suma } from './base.ts'
import { negocio } from '../datos/negocios.ts'
import { CLIENTES, ENCARGOS, ESTRATEGIAS, GRANDES, FUENTES, INVERSORES, PEGAS, estrategia, type TipoEncargo } from '../datos/estrategias.ts'
import { catDe, rinde } from '../datos/carrera.ts'
import { gasta, horas, vende } from './empresa.ts'
import { opcion } from './departamentos.ts'
import { reputacion } from './imagen.ts'
import { niv, mods } from './plan.ts'
import { lanza } from './eventos.ts'
type Res = string | true
export interface Informe { lo: number; hi: number; mal: number; pega?: string; v: 'bien' | 'justo' | 'mal'; quien: string }
export interface Trato { id: string; est: string; n: string; q: string; de: string; min: number; pide: number; dice: number; tir: number; pega?: string; meses: number; vence: number; pw: number; he?: number; inf?: Informe; reb?: number; quien?: number }
export interface Pos { id: string; est: string; n: string; q: string; de: string; e: number; v: number; cob: number; d: number; fin: number; tir: number; pega?: string; ok: 'viva' | 'vendida' | 'perdida'; h: number[]; ayu?: boolean; venta?: number; ult: string; quien?: number }
export interface Fondo2 { id: string; est: string; n: string; obj: number; comp: number; mio: number; llam: number; debe: number; dev: number; volv: number; carry: number; fase: 'captando' | 'invirtiendo' | 'cerrado'; d: number; hasta: number; fin: number; lps: { id: string; v: number }[]; tasa: number; parte: number }
export interface Encargo { id: string; t: string; n: string; c: string; pw: number; he: number; fijo: number; op: number; p: number; hasta: number; si?: boolean }
export interface Mesa { tratos: Trato[]; pos: Pos[]; fondos: Fondo2[]; enc: Encargo[]; inv: Record<string, { r: number; u: number; no?: number }>; hist: { n: string; est: string; e: number; v: number; m: number; ok: boolean }[]; gan: number; busca?: string }
export const mesa = (e: Empresa): Mesa => (e.op.mesa ??= { tratos: [], pos: [], fondos: [], enc: [], inv: {}, hist: [], gan: 0 })
const vivas = (m: Mesa) => m.pos.filter(p => p.ok === 'viva')
/* ---------- historial y fuerza del equipo ---------- */
/** De 0 a 100: lo que tiene que enseñar la casa cuando alguien pregunta por qué fiarse. */
export function historial(S: Estado, e: Empresa): { t: string; v: number; max: number }[] {
  const m = mesa(e), a = (S.dia - e.fundada) / 365, o = e.op, h = o.hist as { vl: number; ref: number }[], n = Math.min(24, h.length - 1), rel = n > 5 ? (o.vl / h[h.length - 1 - n].vl) / (h[h.length - 1].ref / h[h.length - 1 - n].ref) - 1 : 0, b = suma(m.hist, x => x.ok ? 5 : -5), lat = vivas(m), q = suma(lat, p => p.e), L = q ? suma(lat, p => p.v + p.cob) / q - 1 : 0
  const eq = suma(e.plantilla.filter(p => p.puesto === 'analista'), p => [0, .6, 1.5, 3, 5, 7, 10, 13][catDe(p)])
  return [{ t: 'Años trabajando', v: lim(a * 5, 0, 25), max: 25 }, { t: 'Inversiones terminadas', v: lim(b, -10, 25), max: 25 }, { t: 'Cómo van las que tenéis', v: lim(L * 30, -8, 8) + lim(rel * 60, -8, 7), max: 15 }, { t: 'Equipo con experiencia', v: lim(eq + S.j.hab.finanzas / 25, 0, 20), max: 20 }, { t: 'Control y cumplimiento', v: (e.plantilla.some(p => p.puesto === 'compliance') ? 5 : 0) + (opcion(e, 'cuentas').id === 'auditor' ? 2 : 0), max: 7 }, { t: 'Vuestro nombre', v: reputacion(S) * .05 + e.marca * .03, max: 8 }]
}
export const nota100 = (S: Estado, e: Empresa) => lim(suma(historial(S, e), x => x.v), 0, 100)
const analistas = (e: Empresa) => suma(e.plantilla.filter(p => p.puesto === 'analista'), p => p.prod * rinde(p) * (.6 + p.animo / 175))
/** Semanas de trabajo de una persona que saca el equipo cada semana, contigo dentro. */
export const fuerza = (S: Estado, e: Empresa) => Math.max(.08, horas(S, e) / 40 * (.4 + S.j.hab.finanzas / 95)) + analistas(e)
/** De 0 a 2: lo bien que se mira cada operación. */
export const finura = (S: Estado, e: Empresa) => { const a = e.plantilla.filter(p => p.puesto === 'analista'), top = a.length ? Math.max(...a.map(p => p.prod * [.6, .85, 1.05, 1.25, 1.42, 1.55, 1.68, 1.8][catDe(p)])) : 0; return lim(Math.max(top, .35 + S.j.hab.finanzas / 115) + ({ normal: 0, fondo: .32, rapido: -.3 } as Record<string, number>)[opcion(e, 'mirada').id] + ({ gratis: 0, terminal: .12, propios: .26 } as Record<string, number>)[opcion(e, 'datos').id], .15, 2) }
/** Trabajos en marcha: se reparten el tiempo del equipo. */
export const enCurso = (e: Empresa) => { const m = mesa(e); return m.tratos.filter(t => t.he !== undefined && !t.inf).length + m.enc.filter(x => x.si).length }
export const quedaDias = (S: Estado, e: Empresa, falta: number) => Math.ceil(falta / (fuerza(S, e) / Math.max(1, enCurso(e)) / 7))
/* ---------- operaciones que llegan ---------- */
const redondo = (v: number) => { const p = 10 ** Math.max(3, Math.floor(Math.log10(v)) - 1); return Math.round(v / p) * p }
/** El bolsillo más grande con el que se podría entrar. */
export const alcance = (e: Empresa) => Math.max(60000, e.caja * 1.4, ...mesa(e).fondos.filter(f => f.fase === 'invirtiendo').map(f => (f.comp + f.mio - f.llam) * .3))
export function llegaTrato(S: Estado, e: Empresa, cual?: string): Trato | null {
  const m = mesa(e), A = alcance(e), foco = m.fondos.filter(f => f.fase === 'invirtiendo').map(f => f.est), c = ESTRATEGIAS.filter(x => x.min < A * 1.1), est = cual ? estrategia(cual) : m.busca && prob(S, .72) ? estrategia(m.busca) : foco.length && prob(S, .55) ? estrategia(elige(S, foco)) : elige(S, c.length ? c : ESTRATEGIAS.slice(0, 1)), ya = new Set([...m.tratos, ...m.pos].map(t => t.n)), L = est.L.filter(x => !ya.has(x[0])); if (!L.length) return null
  const g = GRANDES[est.id]?.filter(x => !ya.has(x[0])), [n, q] = A > est.max * 1.2 && g?.length && prob(S, .6) ? elige(S, g) : elige(S, L), z = normal(S, 0, 1), tir = est.tir + z * est.ab, techo = Math.max(est.max, A * (est.id === 'arte' ? .08 : .45)), tam = redondo(Math.exp(entre(S, Math.log(Math.max(est.min * 2.2, A * .004)), Math.log(lim(A * 1.5, est.min * 4, techo))))), t: Trato = { id: id(S, 't'), est: est.id, n, q, de: elige(S, FUENTES), min: Math.min(redondo(Math.max(est.min, tam * .12)), tam), pide: tam, dice: +(est.tir + est.ab * (.55 + z * .3 + Math.abs(normal(S, 0, .6)))).toFixed(3), tir, meses: Math.round(entre(S, ...est.meses) / 6) * 6, vence: S.dia + entero(S, 45, 110), pw: +(est.pw * entre(S, .85, 1.2) * (1 + Math.log10(tam / est.min) * .16)).toFixed(1) }
  if (prob(S, lim(.34 - z * .1, .08, .6))) t.pega = elige(S, est.pegas); m.tratos.push(t); return t
}
export const nuevosTratos = (S: Estado, e: Empresa, n: number) => { for (let i = 0; i < n; i++) llegaTrato(S, e) }
export function estudia(S: Estado, e: Empresa, tid: string): Res { const t = mesa(e).tratos.find(t => t.id === tid); if (!t) return 'Ya no está disponible.'; if (t.he !== undefined) return 'Ya lo estáis mirando.'; if (enCurso(e) > 1 + Math.ceil(fuerza(S, e) * 2.4)) return 'No dais para más a la vez. Contrata analistas o acaba algo antes.'; t.he = 0; t.pw *= ({ normal: 1, fondo: 1.5, rapido: .55 } as Record<string, number>)[opcion(e, 'mirada').id]; t.vence = Math.max(t.vence, S.dia + Math.min(200, quedaDias(S, e, t.pw) + 45)); return true }
export const descartaTrato = (e: Empresa, tid: string) => { const m = mesa(e); m.tratos = m.tratos.filter(t => t.id !== tid) }
function acaba(S: Estado, e: Empresa, t: Trato) {
  const x = estrategia(t.est), f = finura(S, e), er = x.ab * lim(1.5 - f * .72, .2, 1.5), v = t.tir + normal(S, 0, er), ve = t.pega && prob(S, lim(.3 + f * .34, .1, .97)) ? t.pega : undefined, a = e.plantilla.filter(p => p.puesto === 'analista').sort((a, b) => catDe(b) - catDe(a))[0], neto = v - x.mal * (1 - x.rec) - (ve ? .08 : 0), bar = x.tir - x.mal * (1 - x.rec)
  t.inf = { lo: +(v - er * 1.05).toFixed(3), hi: +(v + er * 1.05).toFixed(3), mal: 1 - (1 - x.mal) ** (t.meses / 12), pega: ve, v: neto > bar + x.ab * .35 ? 'bien' : neto > bar - x.ab * .55 ? 'justo' : 'mal', quien: a?.n ?? 'Tú' }
  S.j.hab.finanzas = lim(S.j.hab.finanzas + .25, 0, 100); S.aviso.push({ t: `Informe listo: ${t.n}`, d: S.dia }); nota(S, 'tuyo', `Informe listo: ${t.n}`, ve ? `Ojo: ${PEGAS[ve][0]}.` : t.inf.v === 'bien' ? 'Sale mejor que la media.' : t.inf.v === 'justo' ? 'Ni mucho ni poco.' : 'No convence.')
}
/** Pedir una rebaja: con un problema en la mano es más fácil. */
export function regatea(S: Estado, e: Empresa, tid: string): { mal: boolean; t: string } { const m = mesa(e), t = m.tratos.find(t => t.id === tid); if (!t?.inf || t.reb !== undefined) return { mal: true, t: 'Ya lo habéis intentado.' }; const r = prob(S, lim((t.inf.pega ? .62 : .34) + S.j.hab.ventas / 420, .1, .92)); if (!r && prob(S, .22)) { descartaTrato(e, tid); return { mal: true, t: 'Se levantan de la mesa y venden a otro.' } } t.reb = r ? +(t.inf.pega ? entre(S, .1, .22) : entre(S, .04, .1)).toFixed(2) : 0; if (r) { const k = -Math.log(1 - t.reb) / (t.meses / 12); t.tir += k; t.inf.lo += k; t.inf.hi += k } return { mal: !r, t: r ? `Aceptan un ${Math.round(t.reb * 100)} % menos.` : 'No bajan. El precio es el que es.' } }
/* ---------- comprar ---------- */
export const puestoEn = (e: Empresa, de: string) => suma(vivas(mesa(e)).filter(p => p.de === de), p => p.v)
/** Dinero que queda por invertir en un fondo; en la casa, lo que hay en su cuenta. */
export const disponible = (e: Empresa, de: string) => { if (de === 'casa') return Math.max(0, e.caja); const f = mesa(e).fondos.find(f => f.id === de); return f && f.fase === 'invirtiendo' ? Math.max(0, f.comp + f.mio - f.llam) : 0 }
export const topeEn = (e: Empresa, de: string) => { const f = mesa(e).fondos.find(f => f.id === de); return f ? Math.min(disponible(e, de), (f.comp + f.mio) * .25) : disponible(e, de) }
export function invierte(S: Estado, e: Empresa, tid: string, v: number, de = 'casa'): Res {
  const m = mesa(e), t = m.tratos.find(t => t.id === tid), x = t && estrategia(t.est); if (!t || !x) return 'Ya no está disponible.'; if (v < t.min - 1) return `El mínimo son ${eur(t.min)}.`; if (v > t.pide + 1) return `Solo venden ${eur(t.pide)}.`
  const f = m.fondos.find(f => f.id === de); if (f) { if (f.fase !== 'invirtiendo') return 'Ese fondo no puede invertir ahora.'; if (f.est !== t.est) return `Ese fondo solo puede invertir en ${estrategia(f.est).n.toLowerCase()}.`; if (v > topeEn(e, de) + 1) return 'Ninguna inversión puede pasar de la cuarta parte del fondo.'; const c = f.mio / (f.comp + f.mio), p = v * c; if (e.caja < p) return `La casa pone ${eur(p)} y no los tiene.`; e.caja -= p; f.llam += v; f.debe += v - p } else { if (e.caja < v) return `Faltan ${eur(v - e.caja)}.`; e.caja -= v }
  m.pos.push({ id: t.id, est: t.est, n: t.n, q: t.q, de, e: v, v, cob: 0, d: S.dia, fin: S.dia + Math.round(t.meses * 30.4), tir: t.tir, pega: t.pega, ok: 'viva', h: [v], ult: 'Recién comprada' }); m.tratos = m.tratos.filter(q => q !== t); S.j.red = lim(S.j.red + .5, 0, 100); nota(S, 'tuyo', `${e.n} invierte ${eur(v)} en ${t.n}`, f ? `Con el dinero de ${f.n}.` : 'Con dinero de la casa.'); return true
}
/* ---------- cobrar y vender ---------- */
/** Reparte lo que entra: a la casa, o entre los inversores del fondo y la casa según lo pactado. */
function reparte(S: Estado, e: Empresa, p: Pos, v: number, gan: number) {
  if (v <= 0 && !gan) return; const m = mesa(e), f = m.fondos.find(f => f.id === p.de); if (!f) { e.caja += v; e.fisc.base += gan; m.gan += gan; return }
  const c = f.mio / (f.comp + f.mio), L = v * (1 - c), paga = Math.min(L, f.debe), mas = (L - paga) * f.parte; f.debe -= paga; f.dev += L - mas; f.volv += v * c; e.caja += v * c; e.fisc.base += gan * c; m.gan += gan * c; if (mas > 0) { f.carry += mas; vende(S, e, mas, 0); if (mas > 5000) nota(S, 'bien', `Comisión de éxito de ${f.n}`, `${eur(mas)} para la casa.`) }
}
function cierra(S: Estado, e: Empresa, p: Pos, v: number, ok: 'vendida' | 'perdida', ult: string) { const m = mesa(e), meses = Math.max(1, Math.round((S.dia - p.d) / 30.4)); reparte(S, e, p, v, v - p.e); p.ok = ok; p.v = 0; p.ult = ult; p.cob += v; m.hist.unshift({ n: p.n, est: p.est, e: p.e, v: Math.round(p.cob), m: meses, ok: p.cob > p.e * (1 + .05 * meses / 12) }); if (m.hist.length > 60) m.hist.length = 60; const c = m.pos.filter(q => q.ok !== 'viva'); if (c.length > 24) m.pos = m.pos.filter(q => q !== c[0]) }
/** Aceptar una oferta. */
export const cierraTrato = (S: Estado, e: Empresa, p: Pos, v: number) => { p.venta = undefined; cierra(S, e, p, v, 'vendida', `Vendida por ${eur(v)}`); nota(S, p.cob >= p.e ? 'bien' : 'mal', `${e.n} vende ${p.n} por ${eur(v)}`, `En total, ${eur(p.cob)} por los ${eur(p.e)} que se pusieron.`) }
/** Vender sin esperar: siempre hay quien compra, y siempre barato. */
export const conPrisa = (S: Estado, p: Pos) => p.v * estrategia(p.est).ya * lim(.55 + S.macro.liquidez * .45, .7, 1.03)
export function vendeYa(S: Estado, e: Empresa, pid: string): Res { const p = mesa(e).pos.find(p => p.id === pid); if (!p || p.ok !== 'viva') return 'Ya no es vuestra.'; const v = conPrisa(S, p); cierra(S, e, p, v, 'vendida', `Vendida por ${eur(v)}`); nota(S, 'tuyo', `${e.n} vende ${p.n}`, `${eur(v)}. Habíais puesto ${eur(p.e)}${p.cob - v > 1 ? ` y cobrado ${eur(p.cob - v)}` : ''}.`); return true }
export function vendeBien(S: Estado, e: Empresa, pid: string): Res { const p = mesa(e).pos.find(p => p.id === pid); if (!p || p.ok !== 'viva') return 'Ya no es vuestra.'; if (p.venta) return 'Ya estáis buscando comprador.'; if (S.dia - p.d < 300) return 'Es pronto: nadie paga más por algo que acabáis de comprar.'; p.venta = entero(S, 3, 7); p.ult = 'Buscando comprador'; return true }
export const consejos = (e: Empresa) => 1 + suma(e.plantilla.filter(p => p.puesto === 'analista'), p => catDe(p) > 3 ? 3 : catDe(p) > 2 ? 1 : 0)
export function ayuda(e: Empresa, pid: string): Res { const m = mesa(e), p = m.pos.find(p => p.id === pid); if (!p || p.ok !== 'viva') return 'Ya no es vuestra.'; if (p.ayu) { p.ayu = false; return true } if (vivas(m).filter(p => p.ayu).length >= consejos(e)) return 'No tenéis a nadie con experiencia libre. Un vicepresidente o un socio puede llevar tres a la vez.'; p.ayu = true; return true }
/** Cómo sopla el viento para cada tipo de inversión, al año. */
export const viento = (S: Estado, est: string) => { const M = S.macro, r = M.fase === 'recesion' ? 1 : 0, x = M.fase === 'expansion' ? 1 : 0; return est === 'capital' ? (M.vc - 1) * .16 : est === 'inmo' ? x * .018 - r * .06 + (1 - M.euribor / 3.3) * .012 : est === 'buyout' ? x * .02 - r * .075 : est === 'infra' ? (M.ipc - 2.4) * .004 : est === 'arte' ? -r * .06 : est === 'situa' ? r * .05 : 0 }
function mesPos(S: Estado, e: Empresa, p: Pos) {
  const m = mesa(e), x = estrategia(p.est), rec = S.macro.fase === 'recesion', ayu = p.ayu && x.consejo, tir = p.tir + (ayu ? .022 : 0) - (p.pega ? .015 : 0)
  if (prob(S, x.mal / 12 * (rec ? 1.9 : S.macro.fase === 'expansion' ? .75 : 1) * (ayu ? .65 : 1) * (p.pega ? 1.5 : 1))) { const v = p.v * x.rec * entre(S, .5, 1.2); cierra(S, e, p, v, 'perdida', x.id === 'renta' || x.id === 'deuda' ? 'No pudieron devolver el dinero' : 'Cerró'); S.aviso.push({ t: `${p.n} sale mal`, d: S.dia }); return nota(S, 'mal', `${p.n} sale mal`, `${e.n} recupera ${eur(v)} de los ${eur(p.e)} que puso.`) }
  if (p.pega && S.dia - p.d > 100 && prob(S, .13)) { const q = PEGAS[p.pega], k = entre(S, .14, .38); p.v *= 1 - k; p.pega = undefined; p.ult = q[1][0].toUpperCase() + q[1].slice(1); S.aviso.push({ t: `Problema en ${p.n}`, d: S.dia }); nota(S, 'mal', `Problema en ${p.n}: ${q[1]}`, `Vale un ${Math.round(k * 100)} % menos. Un estudio mejor lo habría visto.`) }
  const c = p.v * Math.max(0, tir) * x.caja / 12; if (c > 0) { p.cob += c; reparte(S, e, p, c, c) } p.v *= Math.exp((Math.log1p(Math.max(-.5, tir)) * (1 - x.caja) + viento(S, x.id)) / 12 + normal(S, 0, x.sig / 3.464) - x.sig ** 2 / 24); p.h.push(Math.round(p.v)); if (p.h.length > 130) p.h.shift()
  const edad = (S.dia - p.d) / Math.max(1, p.fin - p.d); if (p.venta && --p.venta <= 0) { p.venta = undefined; const v = p.v * lim(normal(S, 1.01, .09), .8, 1.3) * lim(.7 + S.macro.liquidez * .3, .85, 1.04); lanza(S, 'mesaVenta', { e: e.id, p: p.id, v: Math.round(v / 100) * 100, c: elige(S, COMPRA) }) }
  else if (edad >= 1) { if ((x.id === 'capital' || x.id === 'buyout' || x.id === 'inmo') && rec && edad < 1.35) { p.ult = 'Esperáis a un momento mejor para vender'; return } const v = p.v * (x.id === 'renta' || x.id === 'deuda' ? 1 : lim(normal(S, 1.02, .07), .82, 1.25)); cierra(S, e, p, v, 'vendida', x.id === 'renta' || x.id === 'deuda' ? 'Devuelto entero' : `Vendida por ${eur(v)}`); S.aviso.push({ t: `${p.n}: cobráis ${eur(v)}`, d: S.dia }); nota(S, p.cob > p.e ? 'bien' : 'mal', `${e.n} cobra ${eur(v)} de ${p.n}`, `En total, ${eur(p.cob)} por los ${eur(p.e)} que se pusieron.`) }
  else if (x.consejo && edad > .35 && p.v > p.e * .9 && prob(S, .022)) lanza(S, 'mesaVenta', { e: e.id, p: p.id, v: Math.round(p.v * entre(S, .86, 1.38) / 100) * 100, c: elige(S, COMPRA) })
  else if (x.id === 'capital' && prob(S, .03)) lanza(S, 'mesaRonda', { e: e.id, p: p.id, v: redondo(p.v * entre(S, .15, .4)) })
}
const COMPRA = ['Un grupo alemán', 'Un fondo de Madrid', 'Una familia de Girona', 'La competencia', 'Un fondo norteamericano', 'Una cotizada francesa']
/* ---------- fondos propios ---------- */
export const COSTE_FONDO = 24000
export function creaFondo(S: Estado, e: Empresa, est: string, obj: number, mio: number): Res {
  const m = mesa(e), x = estrategia(est), c = COSTE_FONDO * S.macro.precios; if (e.estado !== 'activa') return 'Hace falta el permiso de la CNMV para llevar dinero de otros.'; if (m.fondos.some(f => f.fase === 'captando')) return 'Acaba de reunir el dinero del fondo anterior.'; if (!e.plantilla.some(p => p.puesto === 'analista')) return 'Nadie pone dinero en un fondo sin equipo. Contrata al menos a un analista.'; if (mio < obj * .02 - 1) return `La casa tiene que poner al menos el 2 %: ${eur(obj * .02)}.`; if (e.caja < c * 1.21 + mio * .25) return `Abogados y folleto cuestan ${eur(c * 1.21)}, y hay que tener una parte de lo vuestro en la cuenta.`
  gasta(S, e, c, 'otros'); const k = m.fondos.filter(f => f.est === est).length + 1; m.fondos.unshift({ id: id(S, 'f'), est, n: `${e.n} ${x.fondo} ${['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'][Math.min(7, k - 1)]}`, obj, comp: 0, mio, llam: 0, debe: 0, dev: 0, volv: 0, carry: 0, fase: 'captando', d: S.dia, hasta: S.dia + 420, fin: S.dia + 420 + Math.round(x.meses[1] * 30.4) + 500, lps: [], tasa: .02, parte: est === 'renta' ? .1 : .2 }); nota(S, 'tuyo', `${e.n} lanza un fondo`, `${m.fondos[0].n}. Queréis reunir ${eur(obj)} en catorce meses.`); return true
}
export function empiezaFondo(S: Estado, e: Empresa, f: Fondo2): Res { if (f.comp < f.obj * .3) return `Hace falta reunir al menos ${eur(f.obj * .3)}.`; f.mio = Math.min(f.mio, Math.max(f.comp * .02, f.mio)); f.fase = 'invirtiendo'; S.j.prestigio = lim(S.j.prestigio + 3, 0, 100); nuevosTratos(S, e, 2); nota(S, 'bien', `${f.n} empieza con ${eur(f.comp + f.mio)}`, `Lo ponen ${f.lps.length} inversores y la casa.`); S.aviso.push({ t: `${f.n} ya puede invertir`, d: S.dia }); return true }
/* ---------- inversores ---------- */
export const relInv = (e: Empresa, i: string) => mesa(e).inv[i] ?? { r: 0, u: -999 }
export const cuidaInversores = (S: Estado, e: Empresa, v: number) => { const m = mesa(e); for (const i of INVERSORES) { const q = m.inv[i.id]; if (q || i.pide < 25) (m.inv[i.id] ??= { r: 4, u: -999 }).r = lim((q?.r ?? 4) + v, 0, 100) } }
export const costeVisita = (S: Estado, i: string) => (INVERSORES.find(x => x.id === i)!.fuera ? 1150 : 90) * S.macro.precios
export function visita(S: Estado, e: Empresa, i: string): { mal: boolean; t: string } {
  const x = INVERSORES.find(x => x.id === i)!, q = (mesa(e).inv[i] ??= { r: 4, u: -999 }), c = costeVisita(S, i), f = 30 - (S.dia - q.u); if (f > 0) return { mal: true, t: `Os visteis hace poco. Espera ${f} días.` }; if (e.caja < c) return { mal: true, t: 'No hay ni para el viaje.' }; if (S.j.baja > 0) return { mal: true, t: 'Estás de baja.' }
  gasta(S, e, c, 'otros'); q.u = S.dia; S.j.energia = lim(S.j.energia - (x.fuera ? 4 : 1.5), 0, 100); const h = nota100(S, e), lejos = x.pide - h, g = entre(S, 6, 13) * (.6 + S.j.hab.ventas / 130 + S.j.red / 260) * (lejos > 18 ? .3 : lejos > 6 ? .65 : 1); q.r = lim(q.r + g, 0, 100); S.j.red = lim(S.j.red + .6, 0, 100); return { mal: lejos > 18, t: lejos > 18 ? 'Te escuchan con educación. Quieren ver más historia antes de hablar de dinero.' : g > 9 ? 'Muy buena reunión. Te presentan a otra persona del equipo.' : 'Te hacen buenas preguntas.' }
}
export const chance = (S: Estado, e: Empresa, i: string, est: string) => { const x = INVERSORES.find(x => x.id === i)!, h = nota100(S, e), k = mods(e); if (h < x.pide - 9 || x.oficial && !e.plantilla.some(p => p.puesto === 'compliance')) return 0; return lim((relInv(e, i).r / 100 * .85 + (h - x.pide) / 120 + .04) * (x.gusta.includes(est) ? 1 : .35) * lim(S.macro.demanda.finanzas, .6, 1.2) * lim(k.dem, .7, 1.5), .01, .92) }
/** Pedirle dinero para un fondo, o para el fondo de bolsa. */
export function pideDinero(S: Estado, e: Empresa, i: string, fid: string): { mal: boolean; t: string } {
  const m = mesa(e), x = INVERSORES.find(x => x.id === i)!, q = (m.inv[i] ??= { r: 4, u: -999 }), f = m.fondos.find(f => f.id === fid), est = f?.est ?? 'bolsa'; if (e.estado !== 'activa') return { mal: true, t: 'Hasta que la CNMV os dé permiso no podéis llevar dinero de otros.' }; if ((q.no ?? 0) > S.dia) return { mal: true, t: `Dijo que ahora no. Vuelve a preguntar en ${(q.no ?? 0) - S.dia} días.` }; if (x.oficial && !e.plantilla.some(p => p.puesto === 'compliance')) return { mal: true, t: 'Solo trabajan con casas que tienen a alguien de cumplimiento normativo.' }
  if (nota100(S, e) < x.pide - 9) { q.no = S.dia + 60; return { mal: true, t: 'Todavía no tenéis historia para lo que exigen.' } } if (!prob(S, chance(S, e, i, est))) { q.no = S.dia + 100; q.r = lim(q.r - 3, 0, 100); return { mal: true, t: elige(S, ['«Me gusta el equipo, no el momento.»', '«Volved a llamarme en tres meses.»', '«Ya tenemos algo parecido.»', '«El comité ha dicho que no.»']) } }
  const tope = f ? Math.max(0, Math.min(f.obj * 1.25 - f.comp, f.obj * (x.oficial ? .3 : .22))) : Math.max(60000, e.op.aum * .5); if (tope < 8000) return { mal: true, t: 'El fondo ya está completo.' }; const v = redondo(Math.min(tope, Math.exp(entre(S, Math.log(x.min), Math.log(x.max))) * lim(.45 + q.r / 110, .4, 1.2))); if (v < 8000) return { mal: true, t: f ? 'El fondo ya está completo.' : 'Prefiere esperar a que el fondo sea más grande.' }; q.no = S.dia + 210; q.r = lim(q.r + 5, 0, 100)
  if (f) { const l = f.lps.find(l => l.id === i); if (l) l.v += v; else f.lps.push({ id: i, v }); f.comp += v } else { e.op.caja += v; e.op.aum += v; e.op.clientes += 1 } S.j.red = lim(S.j.red + 1, 0, 100); nota(S, 'bien', `${x.n}: ${eur(v)} para ${f?.n ?? e.n}`, f ? `Lleváis ${eur(f.comp)} de ${eur(f.obj)}.` : 'Entra en el fondo de bolsa.'); return { mal: false, t: `Ponen ${eur(v)}.` }
}
/** Tu dinero o el de la casa en el fondo de bolsa: así se empieza a tener historia. */
export function semilla(S: Estado, e: Empresa, v: number): Res { if (e.estado !== 'activa') return 'Hasta que la CNMV dé permiso no se puede abrir el fondo. Mientras, invierte con el dinero de la casa.'; if (v > e.caja) return 'No hay tanto en la cuenta.'; e.caja -= v; e.op.caja += v; e.op.aum += v; e.op.propio = (e.op.propio ?? 0) + v / e.op.vl; nota(S, 'tuyo', `${e.n} pone ${eur(v)} en su propio fondo`); return true }
export const valorSemilla = (e: Empresa) => (e.op.propio ?? 0) * (e.op.vl ?? 0)
export function sacaSemilla(e: Empresa, frac = 1): Res { const v = valorSemilla(e) * frac; if (v <= 0) return 'No hay nada vuestro en el fondo.'; if (e.op.caja < v) return `Vende antes algo: el fondo solo tiene ${eur(e.op.caja)} sin invertir.`; e.op.caja -= v; e.op.aum -= v; e.op.propio *= 1 - frac; e.caja += v; return true }
/* ---------- encargos ---------- */
export const tipoEnc = (id: string): TipoEncargo => ENCARGOS.find(x => x.id === id)!
export const puede = (S: Estado, e: Empresa, t: TipoEncargo) => !t.cat || Math.max(S.j.hab.finanzas > 62 ? 4 : S.j.hab.finanzas > 38 ? 3 : S.j.hab.finanzas > 20 ? 2 : 1, ...e.plantilla.filter(p => p.puesto === 'analista').map(catDe)) >= t.cat
function llegaEncargo(S: Estado, e: Empresa) {
  const m = mesa(e), h = nota100(S, e), L = ENCARGOS.filter(t => (!t.cat || h > t.cat * 9) && !m.enc.some(x => x.t === t.id && !x.si)); if (!L.length) return; let r = entre(S, 0, suma(L, t => t.peso)); const t = L.find(t => (r -= t.peso) <= 0) ?? L[0], k = (.85 + h / 90) * S.macro.precios, c = elige(S, CLIENTES.filter(c => !m.enc.some(x => x.c === c)))
  m.enc.push({ id: id(S, 'g'), t: t.id, n: t.t.replace('{c}', c), c, pw: +(t.pw * entre(S, .85, 1.2)).toFixed(1), he: 0, fijo: Math.round(entre(S, ...t.fijo) * k / 100) * 100, op: t.op ? redondo(Math.exp(entre(S, Math.log(t.op[0]), Math.log(t.op[0] + (t.op[1] - t.op[0]) * lim(h / 70, .12, 1))))) : 0, p: t.p ?? 1, hasta: S.dia + entero(S, 25, 60) }); S.aviso.push({ t: `Nuevo encargo para ${e.n}`, d: S.dia })
}
export function acepta(S: Estado, e: Empresa, gid: string): Res { const x = mesa(e).enc.find(x => x.id === gid); if (!x) return 'Ya se lo han dado a otros.'; if (!puede(S, e, tipoEnc(x.t))) return 'El cliente pide a alguien con más experiencia al frente.'; if (enCurso(e) > 1 + Math.ceil(fuerza(S, e) * 2.4)) return 'No dais para más a la vez. Contrata analistas o acaba algo antes.'; x.si = true; x.hasta = S.dia + 9999; return true }
export const rechaza = (e: Empresa, gid: string) => { const m = mesa(e); m.enc = m.enc.filter(x => x.id !== gid) }
function entrega(S: Estado, e: Empresa, x: Encargo) {
  const t = tipoEnc(x.t), m = mesa(e); m.enc = m.enc.filter(y => y !== x); let v = x.fijo, bien = true; if (t.parte) { bien = prob(S, lim(x.p + (finura(S, e) - .9) * .2 + (S.macro.credito - 1) * .25 - (S.macro.fase === 'recesion' ? .1 : 0), .08, .9)); if (bien) v += x.op * t.parte } e.mes.ventas += v; e.ivaRep += v * .21; e.porCobrar.push({ e: v * 1.21, v: S.dia + entero(S, 12, 48), q: x.c }); e.marca = lim(e.marca + (bien ? 1.2 : .2) + (t.parte && bien ? 2 : 0), 1, 100); S.j.red = lim(S.j.red + .8, 0, 100); e.satis = lim(e.satis + (bien ? 2 : -3), 0, 100); if (x.t === 'familia') cuidaInversores(S, e, 2)
  nota(S, bien ? 'bien' : 'mal', `${e.n} termina: ${x.n[0].toLowerCase()}${x.n.slice(1)}`, bien ? `Factura ${eur(v)}.` : `La operación no sale. Solo cobráis los ${eur(v)} fijos.`); S.aviso.push({ t: bien ? `Encargo terminado: ${eur(v)}` : 'La operación no ha salido', d: S.dia })
}
/** El primer día ya hay algo sobre la mesa. */
export function arrancaMesa(S: Estado, e: Empresa) { if (e.op.lista) return; e.op.lista = 1; mesa(e).busca ??= negocio(e.neg)?.x?.est?.[0]; nuevosTratos(S, e, Math.max(0, 4 - mesa(e).tratos.length)); if (!mesa(e).enc.length) llegaEncargo(S, e) }
/* ---------- el paso del tiempo ---------- */
export function diaMesa(S: Estado, e: Empresa) {
  if (!opera(e)) return; arrancaMesa(S, e); const m = mesa(e), n = enCurso(e); if (n) { const k = fuerza(S, e) / n / 7; for (const t of m.tratos) if (t.he !== undefined && !t.inf) { t.he += k; if (t.he >= t.pw) acaba(S, e, t) } for (const x of [...m.enc]) if (x.si) { x.he += k; if (x.he >= x.pw) entrega(S, e, x) } }
  if (m.tratos.some(t => t.vence <= S.dia)) m.tratos = m.tratos.filter(t => t.vence > S.dia || t.he !== undefined && !t.inf); if (m.enc.some(x => x.hasta <= S.dia)) m.enc = m.enc.filter(x => x.hasta > S.dia)
}
export function mesMesa(S: Estado, e: Empresa) {
  if (!opera(e)) return; const m = mesa(e), com = suma(e.plantilla.filter(p => p.puesto === 'comercial'), p => p.prod * rinde(p)), act = 1 + Math.min(3, analistas(e) * .35) + S.j.red / 60 + e.marca / 70 + niv(e, 'marca') * .5
  for (const p of vivas(m)) mesPos(S, e, p)
  const q = Math.min(4, Math.floor(act * entre(S, .5, 1.1) + .3)); if (m.tratos.length < 9) nuevosTratos(S, e, q); if (m.enc.filter(x => !x.si).length < 4) for (let i = 0; i < 3; i++) if (prob(S, lim((.34 + S.j.red / 130 + com * .2 + e.marca / 160 + niv(e, 'clientes') * .2) * S.macro.demanda.finanzas, .1, .8) * [1, .5, .25][i])) llegaEncargo(S, e)
  for (const f of m.fondos) {
    if (f.fase === 'captando') { if (com) for (const i of INVERSORES) if (prob(S, .05 * com * niv0(e))) { const r = pideDinero(S, e, i.id, f.id); if (!r.mal && f.comp >= f.obj) break } if (f.comp >= f.obj) empiezaFondo(S, e, f); else if (S.dia > f.hasta) { if (f.comp >= f.obj * .3) empiezaFondo(S, e, f); else { m.fondos = m.fondos.filter(x => x !== f); S.j.prestigio = lim(S.j.prestigio - 2, 0, 100); nota(S, 'mal', `${f.n} no llega a nacer`, `Reunisteis ${eur(f.comp)} de ${eur(f.obj)}. El dinero vuelve a sus dueños.`); S.aviso.push({ t: `${f.n} no reúne lo suficiente`, d: S.dia }) } } }
    else if (f.fase === 'invirtiendo') { f.debe *= 1 + .08 / 12; const joven = S.dia - f.d < 1900; vende(S, e, (joven ? f.comp : puestoEn(e, f.id)) * f.tasa / 12, 0); if (!vivas(m).some(p => p.de === f.id) && (f.llam > (f.comp + f.mio) * .82 || S.dia > f.d + 1900) && f.llam > 0 || S.dia > f.fin) { for (const p of vivas(m).filter(p => p.de === f.id)) cierra(S, e, p, conPrisa(S, p), 'vendida', 'Vendida al cerrar el fondo'); f.fase = 'cerrado'; const lp = f.llam * f.comp / (f.comp + f.mio), x = lp ? f.dev / lp : 1; S.j.prestigio = lim(S.j.prestigio + (x > 1.6 ? 9 : x > 1.2 ? 4 : -3), 0, 100); for (const l of f.lps) { const q = (m.inv[l.id] ??= { r: 4, u: -999 }); q.r = lim(q.r + (x > 1.6 ? 40 : x > 1.2 ? 18 : -30), 0, 100) } nota(S, x > 1.2 ? 'bien' : 'mal', `Se cierra ${f.n}`, `Devolvéis ${x.toFixed(2).replace('.', ',')} € por cada euro que os confiaron.`) } }
  }
  if (com) for (const i in m.inv) if (prob(S, .22 * com)) m.inv[i].r = lim(m.inv[i].r + entre(S, 1, 4), 0, 100); for (const i in m.inv) m.inv[i].r = Math.max(0, m.inv[i].r - .5)
}
const niv0 = (e: Empresa) => 1 + niv(e, 'clientes') * .4
/** Lo que vale para la casa: lo suyo entero y su parte en cada fondo. */
export function valorMesa(e: Empresa) { const m = e.op?.mesa as Mesa | undefined; if (!m) return 0; let s = 0; for (const p of m.pos) if (p.ok === 'viva') { const f = m.fondos.find(f => f.id === p.de); s += f ? p.v * f.mio / (f.comp + f.mio) : p.v } return s + valorSemilla(e) }
/** Dinero de otros que lleva la casa entre todos sus fondos. */
export const gestionado = (e: Empresa) => (e.op.aum ?? 0) + suma((e.op.mesa as Mesa | undefined)?.fondos.filter(f => f.fase === 'invirtiendo') ?? [], f => f.comp + f.mio)
/** Al cerrar o vender la casa: lo suyo se liquida y lo de los clientes vuelve a sus dueños. */
export function liquidaMesa(S: Estado, e: Empresa) { const m = e.op?.mesa as Mesa | undefined; if (!m) return 0; let s = Math.min(e.op.caja ?? 0, valorSemilla(e)); for (const p of vivas(m)) { const f = m.fondos.find(f => f.id === p.de); s += conPrisa(S, p) * (f ? f.mio / (f.comp + f.mio) : 1) } e.op.mesa = undefined; return s }
/** Lo que hace la dirección cuando tú no estás. */
export function pilotaMesa(S: Estado, e: Empresa, c: number, soloClientes = false) {
  const m = mesa(e), n = soloClientes ? 99 : enCurso(e), cabe = 1 + Math.ceil(fuerza(S, e)); if (n < cabe) { const x = m.enc.find(x => !x.si && puede(S, e, tipoEnc(x.t))); if (x) acepta(S, e, x.id); else { const t = m.tratos.filter(t => t.he === undefined).sort((a, b) => b.dice / estrategia(b.est).tir - a.dice / estrategia(a.est).tir)[0]; if (t) estudia(S, e, t.id) } }
  if (!soloClientes) for (const t of m.tratos.filter(t => t.inf)) { if (t.inf!.v === 'mal' || t.inf!.pega && c > .8) { descartaTrato(e, t.id); continue } if (t.inf!.v === 'justo' && prob(S, .6 * c)) continue; const f = m.fondos.find(f => f.fase === 'invirtiendo' && f.est === t.est), de = f ? f.id : 'casa', v = Math.min(t.pide, f ? topeEn(e, de) * .8 : e.caja * .22); if (v >= t.min && (f || e.caja > v + 90000)) invierte(S, e, t.id, Math.floor(v / 1000) * 1000, de) }
  if (e.estado === 'activa' && prob(S, .25)) { const f = m.fondos.find(f => f.fase === 'captando'), i = elige(S, INVERSORES); if (f) { visita(S, e, i.id); if (relInv(e, i.id).r > 30) pideDinero(S, e, i.id, f.id) } }
}
