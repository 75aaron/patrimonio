// Decisiones que solo toma quien juega: mudanzas, muebles, sueldos, ropa, casa, contactos y venta de empresas.
import type { Empresa, Estado } from './tipos.ts'
import { activas, elige, entre, entero, eur, lim, nota, suma } from './base.ts'
import { alquilerLocal, costeUnidad, gasta, pedirStock, PROV } from './empresa.ts'
import { negocio } from '../datos/negocios.ts'
import { HOGARES, LOCALES, MUEBLES, ROPA } from '../datos/marcas.ts'
import { valorEmpresa } from './valor.ts'
import { lanza } from './eventos.ts'
type Res = string | true
const falta = (v: number, hay: number, q: string) => `Faltan ${eur(v - hay)} en ${q}.`
export const costeMudanza = (S: Estado, e: Empresa, local: string, d = e.distrito) => { if (local === 'casa' || local === e.local && d === e.distrito) return 0; const m = alquilerLocal(S, { ...e, local, distrito: d }); return local === 'coworking' ? m : m * 2 + (local === 'estudio' ? 1200 : local === 'planta' ? 14000 : 90000) }
export function mudar(S: Estado, e: Empresa, local: string, d = e.distrito): Res {
  const l = LOCALES.find(x => x.id === local)!, c = costeMudanza(S, e, local, d); if (e.plantilla.length + 1 > l.cap) return `Sois ${e.plantilla.length + 1} y ahí caben ${l.cap}.`
  if (e.caja < c * 1.21) return falta(c * 1.21, e.caja, 'la empresa'); if (c) gasta(S, e, c, 'local'); e.local = local; e.distrito = d; for (const p of e.plantilla) p.animo = lim(p.animo + (l.img > 20 ? 4 : -6), 0, 100)
  nota(S, 'tuyo', `${e.n} se muda`, `${l.n}. ${c ? `Fianza y traslado: ${eur(c)}.` : 'Sin alquiler.'}`); return true
}
export function amueblar(S: Estado, e: Empresa, id: string): Res { const m = MUEBLES.find(x => x.id === id)!, viejo = MUEBLES.find(x => x.id === e.decor[m.hueco]), c = m.e * S.macro.precios, vende = (viejo?.e ?? 0) * .3; if (viejo?.id === id) return true; if (e.caja < (c - vende) * 1.21) return falta((c - vende) * 1.21, e.caja, 'la empresa'); gasta(S, e, c - vende, 'otros'); e.decor[m.hueco] = id; return true }
export const costeWeb = (S: Estado) => 1250 * S.macro.precios
export function mejorarWeb(S: Estado, e: Empresa): Res { const c = costeWeb(S); if (e.caja < c * 1.21) return falta(c * 1.21, e.caja, 'la empresa'); if (e.op.web > 92) return 'La tienda ya no puede mejorar mucho más.'; gasta(S, e, c, 'otros'); e.op.web = lim(e.op.web + 14, 0, 100); return true }
export function buscarRonda(e: Empresa): Res { if (e.op.ronda) return 'Ya estás hablando con inversores.'; if (e.forma !== 'sl') return 'Los inversores solo entran en una SL.'; e.op.ronda = { meses: 4 }; return true }
export function ponerEnVenta(S: Estado, e: Empresa): Res { if (valorEmpresa(S, e) < 8000) return 'Ahora mismo nadie pagaría por ella: necesita beneficios.'; e.op.venta = { meses: entero(S, 3, 6) }; nota(S, 'tuyo', `Pones ${e.n} en venta`, 'Un intermediario busca comprador. Suele tardar entre tres y seis meses.'); return true }
export function subirSueldo(S: Estado, e: Empresa, id: number, k = .06) { const p = e.plantilla.find(x => x.id === id); if (!p) return; p.sueldo = Math.round(p.sueldo * (1 + k) / 100) * 100; p.animo = lim(p.animo + 11, 0, 100) }
export const costePlan = (e: Empresa) => Math.max(9000, e.op.ventas * .022)
export function planMejora(S: Estado, e: Empresa): Res { const c = costePlan(e); if (e.caja < c * 1.21) return falta(c * 1.21, e.caja, 'la empresa'); if (e.op.mejora > 1.9) return 'El último plan todavía está en marcha.'; gasta(S, e, c, 'otros'); e.op.mejora += .55; nota(S, 'tuyo', `Plan de mejora en ${e.n}`, 'Procesos, precios y equipo comercial. Se notará durante el próximo año.'); return true }
export function vestir(S: Estado, id: string): Res { const r = ROPA.find(x => x.id === id)!, c = r.e * S.macro.precios; if (!S.j.armario.includes(id)) { if (S.j.efectivo < c) return falta(c, S.j.efectivo, 'tu cuenta'); S.j.efectivo -= c; S.j.armario.push(id) } S.j.ropa = id; return true }
export function vivirEn(S: Estado, id: string): Res { if (id === S.j.hogar) return true; if (id === 'propio') { S.j.hogar = id; return true } const h = HOGARES.find(x => x.id === id)!, c = id === 'padres' ? 0 : h.mes * S.macro.alquiler * 2 + 350; if (S.j.efectivo < c) return falta(c, S.j.efectivo, 'tu cuenta'); S.j.efectivo -= c; S.j.hogar = id; nota(S, 'tuyo', `Te mudas: ${h.n.toLowerCase()}`, c ? `Fianza, primer mes y mudanza: ${eur(c)}.` : undefined); return true }
export const dejarEmpleo = (S: Estado) => { if (S.j.empleo) nota(S, 'tuyo', `Dejas tu trabajo`, 'Ganas cuarenta horas a la semana y pierdes la nómina. Al irte por decisión propia no cobras paro.'); S.j.empleo = null }
export const buscarEmpleo = (S: Estado) => { if (!S.j.empleo && !S.j.buscando) S.j.buscando = entero(S, 1, 3) }
export const espera = (S: Estado, k: string, dias: number) => Math.max(0, dias - (S.dia - (S.vistos[k] ?? -999)))
export function contactos(S: Estado): Res { const c = 95 * S.macro.precios; if (espera(S, 'cenas', 14)) return 'Deja pasar un par de semanas entre una y otra.'; if (S.j.efectivo < c) return falta(c, S.j.efectivo, 'tu cuenta'); S.j.efectivo -= c; S.vistos.cenas = S.dia; S.j.energia = lim(S.j.energia - 3, 0, 100); S.j.red = lim(S.j.red + entre(S, .6, 2.2) * (1 - S.j.red / 100), 0, 100); return true }
export function curso(S: Estado, k: keyof Estado['j']['hab']): Res { const c = 690 * S.macro.precios; if (espera(S, 'curso', 60)) return 'Termina primero el curso en el que estás.'; if (S.j.efectivo < c) return falta(c, S.j.efectivo, 'tu cuenta'); S.j.efectivo -= c; S.vistos.curso = S.dia; S.j.energia = lim(S.j.energia - 7, 0, 100); S.j.hab[k] = lim(S.j.hab[k] + 7 * (1 - S.j.hab[k] / 100), 0, 100); return true }
/** Reposición automática para quien la activa, y búsqueda de comprador. */
export function diaAcciones(S: Estado) {
  for (const e of activas(S)) if (e.modelo === 'producto' && e.op.auto && !e.delega) { const o = e.op, x = negocio(e.neg).x, dd = Math.max(o.ped30 * x.uds / 30, .2), cam = suma(o.pedidos, (p: any) => p.u); if ((o.stock + cam) / dd < PROV[o.prov].dias + 21 && S.dia - (S.vistos['auto' + e.id] ?? -99) > 6) { S.vistos['auto' + e.id] = S.dia; const cu = costeUnidad(S, e, o.prov, 300) * 1.21, u = Math.min(Math.round(Math.max(PROV[o.prov].min, dd * 75)), Math.floor(Math.max(0, e.caja) * .7 / cu)); if (u >= PROV[o.prov].min) { pedirStock(S, e, o.prov, u); nota(S, 'tuyo', `${e.n} repone ${u} unidades`) } else nota(S, 'mal', `${e.n} no puede reponer`, 'La caja no llega para el pedido mínimo.') } }
}
export function mesAcciones(S: Estado) { for (const e of activas(S)) if (e.op?.venta && --e.op.venta.meses <= 0) { const v = valorEmpresa(S, e); e.op.venta = undefined; if (v > 8000 && S.macro.credito > .35) lanza(S, 'ofertaCompra', { e: e.id, c: elige(S, ['Un competidor de Valencia', 'Un fondo de Madrid', 'Una familia inversora', 'Un grupo cotizado', 'Dos antiguos directivos del sector']), v: Math.round(v * entre(S, .74, 1.18) / 1000) * 1000 }); else nota(S, 'mal', `Nadie compra ${e.n}`, 'El intermediario no ha encontrado interesados a un precio razonable.') } }
