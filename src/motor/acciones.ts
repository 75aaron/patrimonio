// Decisiones que solo toma quien juega: mudanzas, muebles, sueldos, ropa, casa, contactos y venta de empresas.
import { gente } from './gente.ts'
import type { Empresa, Estado } from './tipos.ts'
import { opera, fecha, activas, elige, entre, entero, eur, lim, nota, prob, suma } from './base.ts'
import { ingresoPersonal } from './banco.ts'
import { alquilerLocal, costeUnidad, gasta, pedirStock, PROV } from './empresa.ts'
import { negocio } from '../datos/negocios.ts'
import { HOGARES, LOCALES, MUEBLES, ROPA } from '../datos/marcas.ts'
import { valorEmpresa } from './valor.ts'
import { lanza } from './eventos.ts'
type Res = string | true
const falta = (v: number, hay: number, q: string) => `Faltan ${eur(v - hay)} en ${q}.`
/** Meses de contrato obligatorio, obra y equipamiento, y días hasta poder entrar. */
export const CONTRATO: Record<string, { min: number; obra: number; dias: number }> = { casa: { min: 0, obra: 0, dias: 0 }, coworking: { min: 1, obra: 0, dias: 0 }, estudio: { min: 12, obra: 2600, dias: 12 }, planta: { min: 36, obra: 48000, dias: 50 }, sede: { min: 60, obra: 420000, dias: 130 }, torre: { min: 96, obra: 3.4e6, dias: 210 }, campus: { min: 120, obra: 2.1e7, dias: 330 } }
/** Lo que cuesta romper el contrato actual antes de tiempo: un mes por año que quede, y la fianza. */
export const costeRomper = (S: Estado, e: Empresa) => { const q = (e.contrato?.fin ?? 0) - S.dia; return q > 0 ? alquilerLocal(S, e) * Math.max(1, q / 365) : 0 }
export const costeMudanza = (S: Estado, e: Empresa, local: string, d = e.distrito) => { if (local === e.local && d === e.distrito) return 0; const m = alquilerLocal(S, { ...e, local, distrito: d }), k = CONTRATO[local]; return costeRomper(S, e) + (local === 'casa' ? 0 : local === 'coworking' ? m : m * 4 + k.obra * S.macro.precios) }
/** Ningún propietario firma con quien no puede pagar. */
export const solvente = (S: Estado, e: Empresa, local: string, d = e.distrito) => { if (local === 'casa' || local === 'coworking') return true; const m = alquilerLocal(S, { ...e, local, distrito: d }), v = suma(e.meses.slice(-12), x => x.ventas); return v > m * 12 * 5 || e.caja - costeMudanza(S, e, local, d) * 1.21 > m * 12 }
export function mudar(S: Estado, e: Empresa, local: string, d = e.distrito): Res {
  const l = LOCALES.find(x => x.id === local)!, c = costeMudanza(S, e, local, d), k = CONTRATO[local]; if (e.mudanza) return 'Ya estáis preparando una mudanza.'; if (gente(e) + 1 > l.cap) return `Sois ${gente(e) + 1} y ahí caben ${l.cap}.`
  if (!solvente(S, e, local, d)) return 'El propietario no lo ve claro: pide que el alquiler no pase de una quinta parte de lo que vendéis, o un año de alquiler en el banco.'
  if (e.caja < c * 1.21) return falta(c * 1.21, e.caja, 'la empresa'); const vuelve = e.contrato && S.dia >= e.contrato.fin ? e.contrato.fianza : 0; if (c) gasta(S, e, c, 'local'); if (vuelve) e.caja += vuelve
  e.contrato = k.min > 1 ? { fin: S.dia + k.dias + k.min * 30, fianza: alquilerLocal(S, { ...e, local, distrito: d }) * 2 } : undefined
  if (k.dias) { e.mudanza = { local, d, dia: S.dia + k.dias }; nota(S, 'tuyo', `${e.n} firma una oficina nueva`, `${l.n}: ${k.min / 12} ${k.min > 12 ? 'años' : 'año'} de contrato. Fianza, obra y traslado, ${eur(c)}. Podréis entrar en ${k.dias} días.`) } else entra(S, e, local, d); return true
}
function entra(S: Estado, e: Empresa, local: string, d: string) { const l = LOCALES.find(x => x.id === local)!, a = LOCALES.find(x => x.id === e.local)!; e.local = local; e.distrito = d; e.mudanza = undefined; for (const p of e.plantilla) p.animo = lim(p.animo + (l.img > a.img ? 6 : -6), 0, 100); nota(S, 'tuyo', `${e.n} se muda`, `${l.n}.`) }
export function amueblar(S: Estado, e: Empresa, id: string): Res { const m = MUEBLES.find(x => x.id === id)!, viejo = MUEBLES.find(x => x.id === e.decor[m.hueco]), c = m.e * S.macro.precios, vende = (viejo?.e ?? 0) * .3; if (viejo?.id === id) return true; if (e.caja < (c - vende) * 1.21) return falta((c - vende) * 1.21, e.caja, 'la empresa'); gasta(S, e, c - vende, 'otros'); e.decor[m.hueco] = id; return true }
export const costeWeb = (S: Estado) => 1250 * S.macro.precios
export function mejorarWeb(S: Estado, e: Empresa): Res { const c = costeWeb(S); if (e.caja < c * 1.21) return falta(c * 1.21, e.caja, 'la empresa'); if (e.op.web > 92) return 'La tienda ya no puede mejorar mucho más.'; gasta(S, e, c, 'otros'); e.op.web = lim(e.op.web + 14, 0, 100); return true }
export function buscarRonda(e: Empresa): Res { if (e.op.ronda) return 'Ya estás hablando con inversores.'; if (e.forma !== 'sl') return 'Los inversores solo entran en una SL.'; e.op.ronda = { meses: 4 }; return true }
export function ponerEnVenta(S: Estado, e: Empresa): Res { if (valorEmpresa(S, e) < 8000) return 'Ahora mismo nadie pagaría por ella: necesita beneficios.'; e.op.venta = { meses: entero(S, 3, 6) }; nota(S, 'tuyo', `Pones ${e.n} en venta`, 'Un intermediario busca comprador. Suele tardar entre tres y seis meses.'); return true }
export function subirSueldo(S: Estado, e: Empresa, id: number, k = .06) { const p = e.plantilla.find(x => x.id === id); if (!p) return; p.sueldo = Math.round(p.sueldo * (1 + k) / 100) * 100; p.animo = lim(p.animo + 11, 0, 100) }
export const costePlan = (e: Empresa) => Math.max(9000, e.op.ventas * .022)
export function planMejora(S: Estado, e: Empresa): Res { const c = costePlan(e); if (e.caja < c * 1.21) return falta(c * 1.21, e.caja, 'la empresa'); if (e.op.mejora > 1.9) return 'El último plan todavía está en marcha.'; gasta(S, e, c, 'otros'); e.op.mejora += .55; nota(S, 'tuyo', `Plan de mejora en ${e.n}`, 'Procesos, precios y equipo comercial. Se notará durante el próximo año.'); return true }
export type Look = 'diario' | 'finde' | 'noche' | 'deporte'
/** Compra la prenda si hace falta y la guarda para una ocasión. */
export function vestir(S: Estado, id: string, para: Look = 'diario'): Res {
  const j = S.j, r = ROPA.find(x => x.id === id)!, c = r.e * S.macro.precios; if (!j.armario.includes(id)) { if (j.efectivo < c) return falta(c, j.efectivo, 'tu cuenta'); j.efectivo -= c; j.armario.push(id) }
  j.diario ??= j.ropa; if (para === 'diario') j.diario = id; else (j.looks ??= {})[para] = id; seViste(S); return true
}
/** Lo que llevas hoy: entre semana lo de diario; el fin de semana, de noche o para hacer deporte, lo que hayas elegido. */
export function seViste(S: Estado, para?: Look) { const j = S.j; if (!j.diario) return; const g = fecha(S.dia).getUTCDay(), k = para ?? (g === 0 || g === 6 ? 'finde' : 'diario'), q = k === 'diario' ? undefined : j.looks?.[k]; j.ropa = q && j.armario.includes(q) ? q : j.diario }
/** Entrar a vivir: fianza, dos meses más de garantía, el primer mes y la mudanza. Irte antes de seis meses cuesta uno. */
export const costeCasa = (S: Estado, id: string) => { const h = HOGARES.find(x => x.id === id)!, act = HOGARES.find(x => x.id === S.j.hogar), pronto = act && act.id !== 'padres' && S.dia - (S.j.desdeCasa ?? -999) < 180 ? act.mes * S.macro.alquiler : 0; return pronto + (id === 'padres' ? 0 : h.mes * S.macro.alquiler * (id === 'habitacion' ? 2 : 4) + (h.mes > 3000 ? 2400 : 420) * S.macro.precios) }
/** Lo que piensa el casero de ti, de 0 a 1. Pide que el alquiler no pase de un tercio de lo que ganas. */
export function visto(S: Estado, id: string) { const h = HOGARES.find(x => x.id === id)!; if (id === 'padres') return 1; const r = h.mes * S.macro.alquiler, k = r / Math.max(1, ingresoPersonal(S)), col = S.j.efectivo - costeCasa(S, id) > r * 18; if (id === 'habitacion') return k < .75 || col ? .95 : 0; if (S.j.insolvente && !col) return 0; return col ? .9 : k <= .22 ? .95 : k <= .3 ? .8 : k <= .36 ? .55 : 0 }
export function vivirEn(S: Estado, id: string): Res {
  const j = S.j; if (id === j.hogar) return true; if (j.busca) return 'Ya estás esperando la respuesta de otro casero.'
  if (id === 'propio') { j.efectivo += j.fianza ?? 0; j.fianza = 0; j.hogar = id; j.desdeCasa = S.dia; return true }
  const h = HOGARES.find(x => x.id === id)!, c = costeCasa(S, id), p = visto(S, id); if (!p) return `Con lo que ganas no te lo alquilan: ${eur(h.mes * S.macro.alquiler)} al mes es más de un tercio de tus ingresos. También vale tener año y medio de alquiler ahorrado.`
  if (j.efectivo < c) return falta(c, j.efectivo, 'tu cuenta')
  if (id === 'padres') { j.efectivo += (j.fianza ?? 0) - c; j.fianza = 0; j.hogar = id; j.desdeCasa = S.dia; nota(S, 'tuyo', 'Vuelves a casa de tus padres'); return true }
  j.efectivo -= c; j.busca = { id, d: S.dia + entero(S, id === 'habitacion' ? 4 : 9, id === 'habitacion' ? 10 : 24), c, p }; nota(S, 'tuyo', `Quieres vivir en: ${h.n.toLowerCase()}`, `Has dejado ${eur(c)} de señal, fianza y primer mes. Hay más gente mirándolo; te dirán algo en unas semanas.`); return true
}
/** Contestan los caseros y acaban las obras de las oficinas. */
export function diaMudanzas(S: Estado) {
  const j = S.j, b = j.busca; for (const e of S.empresas.filter(opera)) if (e.mudanza && S.dia >= e.mudanza.dia) entra(S, e, e.mudanza.local, e.mudanza.d)
  if (!b || S.dia < b.d) return; j.busca = undefined; const h = HOGARES.find(x => x.id === b.id)!; if (!prob(S, b.p)) { j.efectivo += b.c; nota(S, 'mal', 'El casero ha elegido a otro', `${h.n}. Te devuelven los ${eur(b.c)}.`); return S.aviso.push({ t: 'El piso se lo queda otra persona', d: S.dia }) }
  const v = j.fianza ?? 0; j.efectivo += v; j.fianza = h.mes * S.macro.alquiler * (h.id === 'habitacion' ? 1 : 3); j.hogar = h.id; j.desdeCasa = S.dia; S.aviso.push({ t: 'Te dan las llaves', d: S.dia }); nota(S, 'bien', `Te mudas: ${h.n.toLowerCase()}`, v ? `Recuperas ${eur(v)} de la fianza anterior.` : 'Ya tienes las llaves.')
}
export const dejarEmpleo = (S: Estado) => { if (S.j.empleo) nota(S, 'tuyo', `Dejas tu trabajo`, 'Ganas cuarenta horas a la semana y pierdes la nómina. Al irte por decisión propia no cobras paro.'); S.j.empleo = null }
export const buscarEmpleo = (S: Estado) => { if (!S.j.empleo && !S.j.buscando) S.j.buscando = entero(S, 1, 3) }
export const espera = (S: Estado, k: string, dias: number) => Math.max(0, dias - (S.dia - (S.vistos[k] ?? -999)))
export function contactos(S: Estado): Res { const c = 95 * S.macro.precios; if (espera(S, 'cenas', 14)) return 'Deja pasar un par de semanas entre una y otra.'; if (S.j.efectivo < c) return falta(c, S.j.efectivo, 'tu cuenta'); S.j.efectivo -= c; S.vistos.cenas = S.dia; S.j.energia = lim(S.j.energia - 3, 0, 100); S.j.red = lim(S.j.red + entre(S, .6, 2.2) * (1 - S.j.red / 100), 0, 100); return true }
export function curso(S: Estado, k: keyof Estado['j']['hab']): Res { const c = 690 * S.macro.precios; if (espera(S, 'curso', 60)) return 'Termina primero el curso en el que estás.'; if (S.j.efectivo < c) return falta(c, S.j.efectivo, 'tu cuenta'); S.j.efectivo -= c; S.vistos.curso = S.dia; S.j.energia = lim(S.j.energia - 7, 0, 100); S.j.hab[k] = lim(S.j.hab[k] + 7 * (1 - S.j.hab[k] / 100), 0, 100); return true }
/** Reposición automática para quien la activa, y búsqueda de comprador. */
export function diaAcciones(S: Estado) {
  diaMudanzas(S)
  for (const e of activas(S)) if (e.modelo === 'producto' && e.op.auto && !e.delega) { const o = e.op, x = negocio(e.neg).x, dd = Math.max(o.ped30 * x.uds / 30, .2), cam = suma(o.pedidos, (p: any) => p.u); if ((o.stock + cam) / dd < PROV[o.prov].dias + 21 && S.dia - (S.vistos['auto' + e.id] ?? -99) > 6) { S.vistos['auto' + e.id] = S.dia; const cu = costeUnidad(S, e, o.prov, 300) * 1.21, u = Math.min(Math.round(Math.max(PROV[o.prov].min, dd * 75)), Math.floor(Math.max(0, e.caja) * .7 / cu)); if (u >= PROV[o.prov].min) { pedirStock(S, e, o.prov, u); nota(S, 'tuyo', `${e.n} repone ${u} unidades`) } else nota(S, 'mal', `${e.n} no puede reponer`, 'La caja no llega para el pedido mínimo.') } }
}
export function mesAcciones(S: Estado) { for (const e of activas(S)) if (e.op?.venta && --e.op.venta.meses <= 0) { const v = valorEmpresa(S, e); e.op.venta = undefined; if (v > 8000 && S.macro.credito > .35) lanza(S, 'ofertaCompra', { e: e.id, c: elige(S, ['Un competidor de Valencia', 'Un fondo de Madrid', 'Una familia inversora', 'Un grupo cotizado', 'Dos antiguos directivos del sector']), v: Math.round(v * entre(S, .74, 1.18) / 1000) * 1000 }); else nota(S, 'mal', `Nadie compra ${e.n}`, 'El intermediario no ha encontrado interesados a un precio razonable.') } }
