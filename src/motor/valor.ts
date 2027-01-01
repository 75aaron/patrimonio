import { gente } from './gente.ts'
import { valorLineas } from './nuevo.ts'
import type { Empresa, Estado, Inmueble } from './tipos.ts'
import { lim, suma, viva } from './base.ts'
import { negocio } from '../datos/negocios.ts'
import { DESCUENTO_CIERRE, TOPE_ALQUILER, distrito } from '../datos/barcelona.ts'
import { valorCartera } from './bolsa.ts'
import { valorMesa } from './mesa.ts'
import { valorMomentos } from './momento.ts'
import { valorIndustria } from './industria.ts'
import { enLibros } from './libros.ts'
import { COMPRAS } from '../datos/marcas.ts'
import { valorAhorro, valorCasas, valorProyectos } from './ahorro.ts'
import { totalDebido } from './relaciones.ts'
import { tipoInm } from '../datos/inmuebles.ts'
import { valorBienes } from './bienes.ts'
const porUd = (t: { ud?: number; m: [number, number] }, venta: number, m2: number) => t.ud! * (venta / 5300) ** .85 * m2 / ((t.m[0] + t.m[1]) / 2)
export const deudaDe = (S: Estado, de: string) => suma(S.prestamos.filter(p => p.a === de), p => p.pend)
export const valorPiso = (S: Estado, i: { distrito: string; m2: number; estado: number; ajuste: number; tipo?: string }) => { const d = distrito(i.distrito), t = tipoInm(i.tipo); return (t.ud ? porUd(t, d.venta, i.m2) * .935 : d.venta * DESCUENTO_CIERRE * t.v * i.m2) * S.macro.vivienda * (.76 + .36 * i.estado) * i.ajuste * (t.vive ? 1 + .12 * Math.max(0, 60 - i.m2) / 60 : 1) }
export const rentaPiso = (S: Estado, i: { distrito: string; m2: number; estado: number; tipo?: string }) => { const t = tipoInm(i.tipo), d = distrito(i.distrito); return t.r ? (t.ud ? porUd(t, d.venta, i.m2) : d.venta * DESCUENTO_CIERRE * t.v * i.m2) * t.r * S.macro.alquiler * (.82 + .24 * i.estado) : d.alquiler * (t.id === 'atico' ? 1.17 : t.id === 'casa' ? .84 : 1) * TOPE_ALQUILER * S.macro.alquiler * i.m2 * (.82 + .24 * i.estado) * (1 + .3 * Math.max(0, 60 - i.m2) / 60) }
const ult = (e: Empresa, n = 12) => e.meses.slice(-n)
export const crecimiento = (e: Empresa) => { const a = suma(ult(e, 3), m => m.ventas - (m.lv ?? 0)), b = suma(e.meses.slice(-9, -6), m => m.ventas - (m.lv ?? 0)); return b > 100 ? lim(a / b - 1, -.7, 2.5) : 0 }
/** Valor de toda la empresa (capital), con múltiplos de mercado de pyme. */
const dentro = new Set<Empresa>()
export function valorEmpresa(S: Estado, e: Empresa): number {
  if (!viva(e) || dentro.has(e)) return 0; dentro.add(e); try { return vale(S, e) } finally { dentro.delete(e) }
}
function vale(S: Estado, e: Empresa): number {
  const deu = deudaDe(S, e.id), cob = suma(e.porCobrar, x => x.e) * .92 - suma(e.porPagar, x => x.e), base = e.caja + cob - deu - Math.max(0, e.ivaRep - e.ivaSop) - e.fisc.is, m = ult(e), b = suma(m, x => x.neto + x.intereses - (x.ln ?? 0)) * (m.length >= 9 ? 12 / m.length : 1), g = crecimiento(e), x = negocio(e.neg)?.x
  let v = 0
  if (e.modelo === 'producto') v = Math.max(e.op.stock * e.op.coste * .5, b * lim(3.1 + g * 1.6, 2, 6) + e.op.stock * e.op.coste * .6)
  else if (e.modelo === 'saas') { const arr = e.op.clientes * e.op.precio * 12; v = arr * x.mult * lim(.5 + g * .8, .3, 1.6) * lim(S.macro.vc, .3, 1.25); if (e.ultRonda) v = Math.max(v, e.ultRonda.post * .22 * Math.max(0, 1 - (S.dia - e.ultRonda.d) / 700)) }
  else if (e.modelo === 'servicios') v = Math.max(0, b * lim(2.7 + g, 1.8, 4.6))
  else if (e.modelo === 'local') v = Math.max(suma(e.op.tiendas as { m2: number }[], t => t.m2) * x.obra * .2 * S.macro.precios, b * lim(2.9 + g + (e.op.tiendas.length - 1) * .12, 2, 5.5))
  else if (e.modelo === 'inmo') v = suma(S.inmuebles.filter(i => i.de === e.id), i => valorPiso(S, i)) + suma(S.promos.filter(p => p.de === e.id), p => p.gastado * .95 - p.cobrado - p.credito)
  else if (e.modelo === 'fondo') v = Math.max(0, b * (1.8 + 4.2 * (1 - Math.exp(-gente(e) / 7)))) + e.op.aum * .008 /* una casa que depende de una persona vale poco: sin ella no hay clientes */
  else if (e.modelo === 'industria') v = valorIndustria(S, e, b, g)
  else if (e.modelo === 'participada') v = Math.max(e.op.ventas * .12, e.op.ventas * e.op.margen * e.op.mult)
  const suyo = valorLineas(S, e) + (e.modelo === 'fondo' ? valorCartera(S, e.id + ':p') + valorMesa(e) * .95 + enLibros(S, e, 'casa') : valorCartera(S, e.id) + enLibros(S, e, 'casa')), hijas = suma(S.empresas, q => q.matriz === e.id ? valorEmpresa(S, q) * q.pct : 0)
  return Math.max(viva(e) && e.forma === 'sl' ? 0 : -1e12, base + v + suyo + hijas + valorStartups(S, e.id) + valorMomentos(S, e.id) + (e.modelo === 'fondo' ? valorMomentos(S, e.id + ':p') : 0))
}
export const valorStartups = (S: Estado, de = 'personal') => suma(S.startups.filter(s => s.estado === 'viva' && (s.de ?? 'personal') === de), s => s.val * s.pct * .75)
export function desglose(S: Estado) {
  return { efectivo: S.j.efectivo, bolsa: valorCartera(S, 'personal'), empresas: suma(S.empresas, e => e.matriz ? 0 : valorEmpresa(S, e) * e.pct), inmuebles: suma(S.inmuebles.filter(i => i.de === 'personal'), i => valorPiso(S, i)), startups: valorStartups(S), cosas: suma(S.j.cosas, c => c.v), ahorro: valorAhorro(S), proyectos: valorProyectos(S) + valorMomentos(S, 'personal'), casas: valorCasas(S), bienes: valorBienes(S), deudas: -deudaDe(S, 'personal') - suma(S.j.deudaHacienda, d => d.e) - totalDebido(S) }
}
export const patrimonio = (S: Estado) => { const d = desglose(S); return d.efectivo + d.bolsa + d.empresas + d.inmuebles + d.startups + d.cosas + d.ahorro + d.proyectos + d.casas + d.bienes + d.deudas }
export const ETAPAS = [
  { n: 'Sants', desde: -1e15, t: 'Llegar a fin de mes' }, { n: 'Gràcia', desde: 80000, t: 'Aguantar y crecer' }, { n: 'Poblenou', desde: 550000, t: 'Una empresa de verdad' }, { n: 'Eixample', desde: 5e6, t: 'Un grupo' }, { n: 'Pedralbes', desde: 40e6, t: 'Una fortuna' },
]
