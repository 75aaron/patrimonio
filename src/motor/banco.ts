import type { Cuenta, Empresa, Estado, Prestamo } from './tipos.ts'
import { cuotaPrestamo, empresaDe, id, lim, nota, suma, eur, viva } from './base.ts'
import { netoMensual } from '../datos/fiscal.ts'
import { imagenEmpresa, ostentacion, reputacion } from './imagen.ts'
import { deudaDe, patrimonio, valorEmpresa } from './valor.ts'
import { todas } from './holding.ts'
import { empresario } from '../datos/empresarios.ts'
import { opcion } from './departamentos.ts'
export interface Oferta { id: string; n: string; max: number; tin: number; meses: number; aval: boolean; no?: string; frase: string }
export const cuotas = (S: Estado, de: Cuenta) => suma(S.prestamos.filter(p => p.a === de), p => p.cuota)
export const deuda = (S: Estado, de: Cuenta) => suma(S.prestamos.filter(p => p.a === de), p => p.pend)
export const beneficio12 = (e: Empresa) => { const m = e.meses.slice(-12); if (!m.length) return 0; const b = suma(m, x => x.neto + x.intereses); return m.length >= 6 ? b * 12 / m.length : Math.min(b, b * 12 / 6) }
export const ventas12 = (e: Empresa) => suma(e.meses.slice(-12), x => x.ventas)
export const rentasPersonales = (S: Estado) => suma(S.inmuebles.filter(i => i.de === 'personal' && i.uso === 'alquilado'), i => i.renta)
export const ingresoPersonal = (S: Estado) => (S.j.empleo ? netoMensual(S.j.empleo.bruto) : 0) + suma(S.empresas.filter(e => e.estado === 'activa'), e => e.sueldoPropio ? netoMensual(e.sueldoPropio) : e.forma === 'autonomo' ? Math.max(0, beneficio12(e) / 12 * .7) : 0) + rentasPersonales(S) * .7
export const sobrecoste = (S: Estado) => (68 - S.j.credito) * .045 + ostentacion(S, patrimonio(S)) * 1.6 - (reputacion(S) - 40) * .008
/** Lo que te rebaja tu gestora si te has reunido con ella hace menos de tres meses. */
export const trato = (S: Estado) => S.dia - (S.vistos.gestora ?? -999) < 90 ? (S.vistos.gestoraK ?? 0) * .7 : 0
/** Lo que te ofrece hoy el banco para una cuenta. */
export const ofertas = (S: Estado, de: Cuenta) => ofertas0(S, de).map(o => o.tin ? { ...o, tin: +Math.max(1.5, o.tin - trato(S)).toFixed(2) } : o)
function ofertas0(S: Estado, de: Cuenta): Oferta[] {
  const M = S.macro, j = S.j, out: Oferta[] = [], sp = sobrecoste(S), tiene = (n: string) => S.prestamos.some(p => p.a === de && p.n === n)
  if (j.insolvente > 0) return [{ id: 'no', n: 'Bancos cerrados', max: 0, tin: 0, meses: 0, aval: false, no: `Apareces en los ficheros de morosos. Te quedan ${Math.ceil(j.insolvente / 12)} año(s).`, frase: '' }]
  if (de === 'personal') {
    const inc = ingresoPersonal(S), libre = inc * .35 - cuotas(S, 'personal')
    const max = lim(libre / cuotaPrestamo(1, .078, 60), 0, 50000) * M.credito
    out.push({ id: 'consumo', n: 'Préstamo personal', max: Math.floor(max / 500) * 500, tin: +(M.euribor + 4.3 + Math.max(0, sp)).toFixed(2), meses: 60, aval: true, no: j.credito < 38 ? 'Tu historial de pagos es demasiado malo.' : max < 1000 ? 'Tus ingresos no dan para otra cuota.' : undefined, frase: 'La cuota no puede pasar del 35 % de lo que ingresas.' })
    const f = ({ dependiente: 3000, administrativo: 6000, programador: 9000, paleta: 5000, analista: 18000, familiar: 0 } as any)[j.origen] ?? 4000
    out.push({ id: 'familia', n: 'Préstamo de tu familia', max: f, tin: 0, meses: 48, aval: false, no: tiene('Préstamo de tu familia') || S.vistos.familia ? 'Ya les pediste una vez.' : !f ? 'Tu familia ya puso todo lo que tenía.' : undefined, frase: 'Sin intereses. Fallarles cuesta más que dinero.' })
    return out
  }
  const e = empresaDe(S, de)!, b = beneficio12(e), serv = cuotas(S, de) * 12, edad = (S.dia - e.fundada) / 30, img = imagenEmpresa(S, e)
  if (e.hold) { const v = Math.max(0, valorEmpresa(S, e)), T = todas(S, e), D = deudaDe(S, de) + suma(T, q => deudaDe(S, q.id)), m = Math.max(0, Math.min(v * .32, suma(T, beneficio12) * 3.4) * (e.hold.cons.some(c => empresario(c.id)?.aporta === 'dinero') ? 1.15 : 1) - D) * M.credito * lim(j.credito / 68, .3, 1.15); return [{ id: 'grupo', n: 'Préstamo del grupo', max: Math.floor(m / 1000) * 1000, tin: +(M.euribor + 1.55 + sp).toFixed(2), meses: 84, aval: false, no: m < 1e4 ? 'Vuestras empresas todavía no ganan lo suficiente entre todas.' : undefined, frase: 'Responde el grupo entero, no tú. Sirve para comprar otras empresas o empujar las que tienes.' }] }
  out.push({ id: 'micro', n: 'Microcrédito para negocios', max: 30000 * Math.min(1, M.credito + .1), tin: +(M.euribor + 3.4 + Math.max(0, sp) * .5).toFixed(2), meses: 72, aval: true, no: tiene('Microcrédito para negocios') ? 'Solo se concede uno por empresa.' : edad > 36 ? 'Es para empresas de menos de tres años.' : j.credito < 45 ? 'Tu historial no llega al mínimo.' : e.modelo === 'inmo' || e.modelo === 'fondo' ? 'No financia inversión ni inmuebles.' : undefined, frase: 'Como los de MicroBank: piden plan de negocio, no garantías.' })
  const max = Math.max(0, (b * .55 - serv) * 3.7) * M.credito * lim(j.credito / 68, .3, 1.15) * (.88 + img / 420)
  out.push({ id: 'pyme', n: 'Préstamo para la empresa', max: Math.floor(max / 1000) * 1000, tin: +(M.euribor + 1.92 + sp + (edad < 24 ? .9 : 0) - (opcion(e, 'cuentas').id === 'auditor' ? .35 : 0) - (e.plantilla.some(p => p.puesto === 'financiero') || e.grupoDe?.fin ? .3 : 0)).toFixed(2), meses: 60, aval: max > 60000 || j.credito < 70, no: edad < 12 ? 'El banco pide al menos un año de cuentas.' : max < 3000 ? 'Tus beneficios no cubren otra cuota.' : undefined, frase: 'Te prestan según lo que ganas, no según lo que sueñas.' })
  if (e.modelo === 'saas') { const cap = Math.min(300000, e.invertido * .9) * M.credito; out.push({ id: 'enisa', n: 'Préstamo participativo ENISA', max: Math.floor(cap / 1000) * 1000, tin: +(M.euribor + 3.75).toFixed(2), meses: 84, aval: false, no: tiene('Préstamo participativo ENISA') ? 'Ya tienes uno.' : e.op.fase !== 'lanzado' ? 'Piden el producto en el mercado.' : cap < 25000 ? 'Piden que tú y tus socios hayáis puesto al menos lo mismo (mínimo 25.000 €).' : undefined, frase: 'Público y sin aval, para empresas con innovación.' }) }
  return out
}
export function pedir(S: Estado, de: Cuenta, o: Oferta, importe: number) {
  if (o.no || importe > o.max || importe <= 0) return false
  const c = cuotaPrestamo(importe, o.tin / 100, o.meses)
  S.prestamos.push({ id: id(S, 'p'), a: de, n: o.n, pend: importe, ini: importe, tin: o.tin / 100, cuota: c, meses: o.meses, aval: o.aval, impagos: 0 })
  if (de === 'personal') S.j.efectivo += importe; else empresaDe(S, de)!.caja += importe
  if (o.id === 'familia') S.vistos.familia = S.dia
  nota(S, 'tuyo', `Préstamo de ${eur(importe)} concedido`, `${o.n}: ${eur(c)} al mes durante ${o.meses} meses al ${o.tin.toLocaleString('es-ES')} %.`); return true
}
export function amortizar(S: Estado, p: Prestamo, importe: number) { const v = Math.min(importe, p.pend); const k = v * .005 * (p.tin > 0 ? 1 : 0); if (p.a === 'personal') { if (S.j.efectivo < v + k) return false; S.j.efectivo -= v + k } else { const e = empresaDe(S, p.a)!; if (e.caja < v + k) return false; e.caja -= v + k; e.mes.intereses += k }
  p.pend -= v; if (p.pend < 1) S.prestamos = S.prestamos.filter(x => x !== p); else p.cuota = cuotaPrestamo(p.pend, p.tin, p.meses); return true }
export function prestamosMes(S: Estado) {
  for (const p of [...S.prestamos]) {
    const e = p.a === 'personal' ? null : empresaDe(S, p.a); if (e && !viva(e)) continue
    const i = p.pend * p.tin / 12, c = Math.min(p.cuota, p.pend + i), caja = e ? e.caja : S.j.efectivo
    if (caja < c * .5 && caja < 400) { // impago: no hay dinero para la cuota
      p.impagos++; p.pend += i + 35; S.j.credito = lim(S.j.credito - 4.5, 0, 100); if (e) e.mes.intereses += i + 35
      nota(S, 'mal', `Impagas una cuota de ${eur(c)}`, `${p.n}${e ? ' de ' + e.n : ''}. Tu historial empeora.`); continue
    }
    if (e) { e.caja -= c; e.mes.intereses += i } else S.j.efectivo -= c
    p.pend -= c - i; p.meses--; S.j.credito = lim(S.j.credito + .22 * (1 - S.j.credito / 100), 0, 100)
    if (p.pend < 1 || p.meses <= 0) { S.prestamos = S.prestamos.filter(x => x !== p); S.j.credito = lim(S.j.credito + 2, 0, 100); nota(S, 'bien', `Terminas de pagar: ${p.n.toLowerCase()}`) }
  }
}
export interface Hipoteca { entrada: number; presta: number; tin: number; meses: number; cuota: number; no?: string }
export function hipoteca(S: Estado, de: Cuenta, precio: number, uso: 'hogar' | 'inversion', rentaEsperada = 0): Hipoteca {
  const M = S.macro, ltv = (uso === 'hogar' ? .8 : de === 'personal' ? .65 : .6) * lim(.35 + .65 * M.credito, .4, 1), presta = precio * ltv
  const tin = +(M.euribor + (uso === 'hogar' ? -.1 : 1.15) + Math.max(-.2, sobrecoste(S)) * .5 - trato(S) * .4).toFixed(2), meses = uso === 'hogar' ? 360 : 300, cuota = cuotaPrestamo(presta, tin / 100, meses)
  let no: string | undefined
  if (S.j.insolvente > 0 || S.j.credito < 42) no = 'Con tu historial ningún banco te da una hipoteca.'
  else if (de === 'personal') { if (cuotas(S, 'personal') + cuota > (ingresoPersonal(S) + rentaEsperada * .65) * .36) no = 'La cuota pasaría del 35 % de tus ingresos.' }
  else { const e = empresaDe(S, de)!, col = e.caja + suma(S.inmuebles.filter(i => i.de === de), i => i.compra) - deuda(S, de); if (cuotas(S, de) + cuota > (Math.max(0, beneficio12(e)) / 12 + rentaEsperada) * .85 + S.j.efectivo * .004 + col * .006) no = 'El banco no ve ingresos suficientes en la empresa para esa cuota.' }
  return { entrada: precio - presta, presta, tin, meses, cuota, no }
}
