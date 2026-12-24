// Tu dinero fuera de la bolsa: cuentas, depósitos, oro, fondos cerrados, proyectos y casas de fuera.
import type { Estado } from './tipos.ts'
import { entre, entero, eur, fecha, lim, normal, nota, prob, suma } from './base.ts'
import { producto2, proyecto2, PRODUCTOS } from '../datos/ahorro.ts'
import { CASAS, type Casa2 } from '../datos/ocio.ts'
import { idx } from './bolsa.ts'
import { cuotaPrestamo } from './base.ts'
import { ingresoPersonal, cuotas, sobrecoste } from './banco.ts'
type Res = string | true
/** e: lo que pusiste · v: lo que vale hoy · r: interés fijado al entrar · u: cuánto oro (en unidades del índice) */
export interface Hucha { id: string; t: string; e: number; v: number; d: number; fin?: number; r?: number; u?: number; mal?: boolean; cob?: number }
export interface Proy2 { id: string; e: number; v: number; d: number; ult: number; tot: number }
export interface CasaMia { id: string; e: number; v: number; d: number; alq: boolean; noches: number; tot: number }
const paga = (S: Estado, v: number) => S.j.efectivo < v ? `Te faltan ${eur(v - S.j.efectivo)}.` : true
export const interes = (S: Estado, t: string) => { const p = producto2(t); return p.sobre === undefined ? 0 : Math.max(.1, S.mundo.bce + p.sobre) }
export const oro = (S: Estado) => S.bolsa.p[idx.ORO]
export function pon(S: Estado, t: string, v: number): Res {
  const p = producto2(t); if (v < p.min) return `El mínimo son ${eur(p.min)}.`; const r = paga(S, v); if (r !== true) return r; S.j.efectivo -= v; const L = (S.ahorro ??= []), ya = p.meses === 0 ? L.find(h => h.t === t) : undefined
  if (t === 'lingote') { const u = v * .97 / oro(S); if (ya) { ya.e += v; ya.u! += u; ya.v = ya.u! * oro(S) } else L.push({ id: 'h' + ++S.cont, t, e: v, v: v * .97, d: S.dia, u }) }
  else if (ya) { ya.e += v; ya.v += v } else L.push({ id: 'h' + ++S.cont, t, e: v, v, d: S.dia, fin: p.meses ? S.dia + Math.round(p.meses * 30.4) : undefined, r: p.sobre !== undefined && p.meses ? interes(S, t) : undefined, cob: 0 })
  return true
}
/** Lo que recibirías si lo sacas hoy. */
export function saldria(S: Estado, h: Hucha) { const p = producto2(h.t); if (h.t === 'cuenta' || h.t === 'efectivo' || h.t === 'lingote') return h.v; if (h.t === 'vino') return h.v * .88; if (h.t === 'deposito') return h.e; if (h.t === 'letras') return h.v * .997; return p.g === 'fuerte' ? h.v * .55 : h.v * .86 }
export function saca(S: Estado, id: string, v?: number): Res {
  const L = S.ahorro ?? [], h = L.find(x => x.id === id); if (!h) return 'Ya no está.'; const parte = v && v < h.v && !h.fin ? v / h.v : 1, da = saldria(S, h) * parte, puse = h.e * parte; S.j.efectivo += da; if (da - puse > 0 && h.t !== 'cuenta' && h.t !== 'efectivo') S.j.fisc.ahorro += da - puse; else if (h.t !== 'cuenta' && h.t !== 'efectivo') S.j.fisc.ahorro += da - puse
  if (parte < 1) { h.v *= 1 - parte; h.e *= 1 - parte; if (h.u) h.u *= 1 - parte } else S.ahorro = L.filter(x => x !== h); return true
}
export function mesAhorro(S: Estado) {
  const L = S.ahorro ?? [], cobra = (v: number) => { S.j.efectivo += v * .81; S.j.fisc.ahorro += v; S.j.fisc.retA += v * .19 }
  for (const h of [...L]) { const p = producto2(h.t); if (!p) continue
    if (h.t === 'cuenta') { const i = h.v * interes(S, 'cuenta') / 1200; h.v += i * .81; h.e += i * .81; S.j.fisc.ahorro += i; S.j.fisc.retA += i * .19 }
    else if (h.t === 'efectivo') { if (h.v > 3000 && prob(S, .0012)) { const v = h.v * entre(S, .3, 1); h.v -= v; h.e = h.v; nota(S, 'mal', 'Han entrado en tu casa', `Se llevan ${eur(v)} en billetes. El seguro no cubre efectivo.`); S.aviso.push({ t: 'Han entrado a robar en tu casa', d: S.dia }) } if (h.v < 1) S.ahorro = S.ahorro!.filter(x => x !== h) }
    else if (h.t === 'lingote') h.v = h.u! * oro(S)
    else if (p.sobre !== undefined) { if (!h.mal && p.falla && prob(S, p.falla / 12)) { h.mal = true; h.v *= entre(S, .15, .7); nota(S, 'mal', `Problemas con ${p.n.toLowerCase()}`, 'Dejan de pagar. Recuperarás una parte cuando venza.') } if (!h.mal) { const i = h.e * (h.r ?? 0) / 1200; if (p.paga) { cobra(i); h.cob = (h.cob ?? 0) + i } else h.v += i } if (h.t === 'solar') h.v = h.mal ? h.v : h.e * (1 - (S.dia - h.d) / (h.fin! - h.d) * .55) }
    else { const m = (S.dia - h.d) / 30.4, k = h.t === 'capital' ? (m < 30 ? -.012 : (p.mu! + .07) / 12) : h.t === 'cine' ? 0 : p.mu! / 12; h.v = Math.max(h.e * .02, h.v * Math.exp(k + (S.macro.pib - 1.2) / 900 + p.sd! / Math.sqrt(12) * .5 * normal(S))) }
    if (h.fin && S.dia >= h.fin) { if (h.t === 'cine') h.v = h.e * Math.exp(normal(S, -.65, .95)); else if (h.t === 'capital' || h.t === 'privado') h.v *= Math.exp(normal(S, 0, p.sd! * .9)); const da = h.v; S.j.efectivo += da; S.j.fisc.ahorro += da - h.e; S.ahorro = S.ahorro!.filter(x => x !== h); nota(S, da >= h.e ? 'bien' : 'mal', `Vence: ${p.n.toLowerCase()}`, `Pusiste ${eur(h.e)} y vuelven ${eur(da)}${h.cob ? `, además de ${eur(h.cob)} en intereses` : ''}.`); S.aviso.push({ t: `Vuelven ${eur(da)} de ${p.n.toLowerCase()}`, d: S.dia }); if (h.t === 'cine' && da > h.e * 1.8) S.j.prestigio = lim(S.j.prestigio + 6, 0, 100) } }
  /* proyectos */
  for (const y of S.proy2 ?? []) { const p = proyecto2(y.id), g = p.mes * S.macro.precios * (1 + (S.macro.pib - 1.2) / 12) + p.sd * normal(S); y.ult = g; y.tot += g; S.j.efectivo += g; if (g > 0) S.j.fisc.ahorro += g; y.v *= Math.exp(p.sube / 12 + .02 * normal(S)); S.j.animo = lim((S.j.animo ?? 62) + p.animo * .22, 0, 100); S.j.prestigio = lim(S.j.prestigio + p.pres * .035, 0, 100)
    if (y.id === 'futbol' && fecha(S.dia).getUTCMonth() === 5) { const q = entre(S, 0, 1); if (q > .74) { y.v *= 1.7; S.j.prestigio = lim(S.j.prestigio + 5, 0, 100); S.j.animo = lim(S.j.animo + 20, 0, 100); nota(S, 'bien', 'Tu club asciende', 'Badalona entera en la calle. El valor del club se dispara.'); S.aviso.push({ t: 'Tu club de fútbol sube de categoría', d: S.dia }) } else if (q < .2) { y.v *= .6; S.j.animo = lim(S.j.animo - 12, 0, 100); nota(S, 'mal', 'Tu club desciende', 'Silbidos en la última jornada. Media plantilla se va.') } else nota(S, 'tuyo', 'Tu club termina a media tabla', 'Ni sube ni baja.') } }
  /* casas de fuera */
  const M = fecha(S.dia).getUTCMonth()
  for (const c of S.casas ?? []) { const p = CASAS.find(x => x.id === c.id)!; c.v *= Math.exp(p.sube / 12 + .006 * normal(S)); S.j.efectivo -= p.mes * S.macro.precios; c.tot -= p.mes * S.macro.precios; if (c.alq) { const t = p.vista === 'nieve' ? [22, 22, 18, 6, 1, 2, 5, 7, 2, 2, 5, 20] : p.vista === 'ciudad' ? [11, 12, 15, 17, 18, 17, 15, 13, 17, 18, 13, 15] : [3, 3, 5, 9, 13, 20, 28, 29, 18, 8, 3, 4], n = Math.max(0, Math.round((t[M] - (c.noches ?? 0)) * entre(S, .75, 1.1))), g = n * p.noche * S.macro.precios * .62; S.j.efectivo += g; S.j.fisc.trabajo += g * .7; c.tot += g } c.noches = 0 }
}
/* ---------- proyectos ---------- */
export function entraProyecto(S: Estado, id: string): Res { const p = proyecto2(id), v = p.e * S.macro.precios, r = paga(S, v); if (r !== true) return r; if (S.proy2?.some(y => y.id === id)) return 'Ya es tuyo.'; S.j.efectivo -= v; (S.proy2 ??= []).push({ id, e: v, v: id === 'fundacion' ? v * .1 : v * .94, d: S.dia, ult: 0, tot: 0 }); S.j.prestigio = lim(S.j.prestigio + p.pres * .5, 0, 100); nota(S, 'bien', `${p.n}: es tuyo`, p.x); return true }
export function vendeProyecto(S: Estado, id: string): Res { const y = S.proy2?.find(q => q.id === id); if (!y) return 'No es tuyo.'; S.j.efectivo += y.v * .93; S.j.fisc.ahorro += y.v * .93 - y.e; S.proy2 = S.proy2!.filter(q => q !== y); nota(S, 'tuyo', `Vendes: ${proyecto2(id).n.toLowerCase()}`, `Recuperas ${eur(y.v * .93)}.`); return true }
/* ---------- casas de fuera ---------- */
export const GASTOS_CASA = .11
export function hipotecaCasa(S: Estado, c: Casa2) { const v = c.e * S.macro.vivienda, presta = Math.round(v * .6 / 1000) * 1000, tin = +(S.macro.euribor + 1.1 + Math.max(0, sobrecoste(S))).toFixed(2), cuota = cuotaPrestamo(presta, tin / 100, 240), libre = ingresoPersonal(S) * .4 - cuotas(S, 'personal'); return { v, presta, tin, cuota, entrada: v * (1 + GASTOS_CASA) - presta, no: S.j.insolvente > 0 ? 'Estás en un fichero de morosos' : cuota > libre ? `Con lo que ganas no te dan ${eur(cuota)} al mes` : undefined } }
export function compraCasa(S: Estado, id: string, conHipoteca: boolean): Res { const c = CASAS.find(x => x.id === id)!, h = hipotecaCasa(S, c), v = conHipoteca ? h.entrada : h.v * (1 + GASTOS_CASA); if (S.casas?.some(x => x.id === id)) return 'Ya es tuya.'; if (conHipoteca && h.no) return h.no + '.'; const r = paga(S, v); if (r !== true) return r; S.j.efectivo -= v; if (conHipoteca) S.prestamos.push({ id: 'p' + ++S.cont, a: 'personal', n: `Hipoteca de ${c.l}`, pend: h.presta, ini: h.presta, tin: h.tin / 100, cuota: h.cuota, meses: 240, aval: false, impagos: 0 } as any); (S.casas ??= []).push({ id, e: h.v, v: h.v, d: S.dia, alq: false, noches: 0, tot: 0 }); nota(S, 'bien', `${c.n} en ${c.l}: es tuya`, c.x); S.aviso.push({ t: `Tienes casa en ${c.l}`, d: S.dia }); return true }
export function vendeCasa(S: Estado, id: string): Res { const x = S.casas?.find(q => q.id === id), c = CASAS.find(q => q.id === id)!; if (!x) return 'No es tuya.'; const h = S.prestamos.find(p => p.n === `Hipoteca de ${c.l}`); S.j.efectivo += x.v * .95 - (h?.pend ?? 0); S.j.fisc.ahorro += x.v * .95 - x.e; S.prestamos = S.prestamos.filter(p => p !== h); S.casas = S.casas!.filter(q => q !== x); nota(S, 'tuyo', `Vendes la casa de ${c.l}`, `${eur(x.v * .95)}${h ? ', y cancelas la hipoteca' : ''}.`); return true }
/* ---------- para el patrimonio ---------- */
export const valorAhorro = (S: Estado) => suma(S.ahorro ?? [], h => h.v)
export const valorProyectos = (S: Estado) => suma(S.proy2 ?? [], y => y.v)
export const valorCasas = (S: Estado) => suma(S.casas ?? [], c => c.v)
/** Cuando todo se hunde: se liquida lo que se pueda. */
export function liquida(S: Estado) { for (const h of [...S.ahorro ?? []]) saca(S, h.id); for (const y of [...S.proy2 ?? []]) vendeProyecto(S, y.id); for (const c of [...S.casas ?? []]) vendeCasa(S, c.id) }
export { PRODUCTOS }
