import { empujeDe } from './exterior.ts'
import { adelanta } from './momento.ts'
import { diaIndustria, enPlanta, montaIndustria, valorPruebas, valorUnidad } from './industria.ts'
import { caraNombre } from '../datos/caras.ts'
import type { Empleado, Empresa, Estado, Plan0 } from './tipos.ts'
import { activas, elige, entre, entero, eur, id, lim, normal, nota, opera, poisson, prob, suma, viva, fecha } from './base.ts'
import { cuestaNormas, cuidado, diaDeps, mesDeps, norma, normaPor } from './departamentos.ts'
import { diaMesa, gestionado, liquidaMesa, arrancaMesa } from './mesa.ts'
import { cierraLibros } from './libros.ts'
import { cuantos, enGrupos, gente, nomina, rindeGrupo } from './gente.ts'
import { mesGrupos } from './personas.ts'
import { cargaSS, tipoIS } from './politica.ts'
import { apunta } from './mando.ts'
import { valorCartera } from './bolsa.ts'
import { cargo, catDe, escalon, rinde, vale } from '../datos/carrera.ts'
import { PUESTOS, negocio, type Negocio, type Partida } from '../datos/negocios.ts'
import { inquieto, mesFichajes } from './fichajes.ts'
import { impuestosJuntos, saca } from './holding.ts'
import { deduceIdi, diaNuevo, mesNuevo, valorLineas } from './nuevo.ts'
import { LOCALES, type Hueco } from '../datos/marcas.ts'
import { SMI, SS_EMPRESA, cuotaAutonomo, sociedades, netoMensual } from '../datos/fiscal.ts'
import { distrito } from '../datos/barcelona.ts'
import { imagenEmpresa, prodOficina, reputacion } from './imagen.ts'
import { patrimonio, valorEmpresa } from './valor.ts'
import { mesSocio } from './socios.ts'
import { rebaja } from './sitios.ts'
import { diaLocal, manosPide, manos, montaLocal, partidasDe, rentaLocal, tiendas } from './local.ts'
import { diaPlan, huellaMarca, llega, mods, niv, ponPlan, refPrecio, visitas } from './plan.ts'
/** Para que en la oficina se vea a la persona que has contratado. */
export { esMujer } from '../datos/caras.ts'
export const NOMBRES = ['Marta Vila', 'Jordi Puig', 'Laia Serra', 'Pau Ferrer', 'Núria Soler', 'Marc Roca', 'Clara Bosch', 'Oriol Mas', 'Aina Costa', 'Roger Font', 'Júlia Prats', 'Àlex Molina', 'Carla Navarro', 'David Ortiz', 'Sara Giménez', 'Omar Benali', 'Lucía Romero', 'Iván Castro', 'Fatima Zahra', 'Hugo Martín', 'Elena Duran', 'Biel Camps', 'Paula Reig', 'Nil Badia', 'Andrea Ruiz', 'Tomàs Grau', 'Wei Chen', 'Valentina Rojas', 'Bruno Silva', 'Irene Pons', 'Gerard Sala', 'Noa Vidal', 'Adrià Coll', 'Berta Riera', 'Samuel Díaz', 'Mireia Casas']
/** Partidas que no se gastan al abrir: quedan en la cuenta de la empresa para cuando toque. */
export const queda = (p: Partida) => /^(Colchón|Entrada|Impuesto|Impuestos|Puesta|Reforma|Solar|Proyecto|Comercialización|Capital mínimo|Material)/.test(p.n)
export type Loc = { d: string; m2: number; calle: string }
export const costeSegunForma = (n: Negocio, f: 'autonomo' | 'sl', loc?: Loc) => suma(partidasDe(n, loc), p => p.e) - (f === 'autonomo' ? suma(n.abrir.filter(p => p.n.startsWith('Constituir')), p => p.e) : 0) + (f === 'sl' && !n.abrir.some(p => p.n.startsWith('Constituir')) ? 850 : 0)
const DECOR0: Partial<Record<Hueco, string>> = { mesa: 'm0', silla: 's0', luz: 'l0', pared: 'p0', suelo: 'f0', sofa: 'v0', planta: 'g0', almacen: 'a0', cafe: 'c0' }
const COLORES = ['#c8442b', '#2360a8', '#18795a', '#7a3f91', '#c78a16', '#1d7f8c', '#b03a6b', '#5b6b2c']
export function nuevaEmpresa(S: Estado, neg: string, n: string, forma: 'autonomo' | 'sl', distr: string): Empresa {
  return { id: id(S, 'e'), n, neg, modelo: (negocio(neg)?.modelo ?? 'participada'), forma, fundada: S.dia, abre: S.dia, estado: 'activa', caja: 0, pct: 1, socios: [], plantilla: [], local: 'casa', distrito: distr, decor: { ...DECOR0 }, delega: false, sueldoPropio: 0, marca: 3, satis: 70, ivaRep: 0, ivaSop: 0, porCobrar: [], porPagar: [], mes: mesCero(), meses: [], fisc: { ventas: 0, base: 0, perdidas: 0, aniosBen: 0, ventasAnt: 0, is: 0 }, rojo: 0, op: {}, invertido: 0, color: COLORES[S.empresas.length % COLORES.length], clima: 60 }
}
const mesCero = () => ({ ventas: 0, directos: 0, personal: 0, marketing: 0, local: 0, otros: 0, intereses: 0 })
type Cat = keyof ReturnType<typeof mesCero>
export const gasta = (S: Estado, e: Empresa, neto: number, c: Cat, iva = .21) => { e.caja -= neto * (1 + iva); e.ivaSop += neto * iva; e.mes[c] += neto }
export const vende = (S: Estado, e: Empresa, neto: number, iva = .21) => { if (e.alta === false) darAlta(S, e); e.caja += neto * (1 + iva); e.ivaRep += neto * iva; e.mes.ventas += neto }
/** El primer cobro obliga a darse de alta: hasta entonces era un proyecto y no pagaba nada. */
export function darAlta(S: Estado, e: Empresa) {
  e.alta = true; e.altaDia = S.dia; if (e.forma === 'sl') { gasta(S, e, 290, 'otros'); nota(S, 'tuyo', `${e.n} ya es una sociedad`, 'Constituís la SL por internet, con 1 € de capital: 350 € entre notaría, registro y gestión.') } else nota(S, 'tuyo', 'Te das de alta de autónomo', `Primer cobro de ${e.n}. Pagarás 80 € al mes durante el primer año.`)
  S.aviso.push({ t: `Primer cobro de ${e.n}`, d: S.dia })
}
/** Empezar sin dinero: sin trámites, sin SL y sin colchón. Lo que haga falta sale de tu bolsillo cuando toque. */
export function fundarCero(S: Estado, negId: string, nombre: string, distr = 'sm', forma: 'autonomo' | 'sl' = 'autonomo', plan?: Plan0): Empresa | string {
  const n = negocio(negId); if (!n.cero) return 'Este negocio no se puede empezar sin dinero.'
  const e = nuevaEmpresa(S, negId, nombre, forma, distr); e.cero = true; e.alta = false; e.bolsillo = true; e.marca = 1; monta(S, e)
  if (e.modelo === 'producto') { e.op.pedidos = []; e.op.bajo = true; e.op.web = 32 } if (e.modelo === 'saas') e.op.need = n.x.mvp * .5; if (e.modelo === 'servicios') { e.op.fama = 4; e.op.tarifa = .85 } if (plan) ponPlan(S, e, plan)
  S.empresas.push(e); S.j.horas[e.id] = S.j.empleo ? 18 : 45; nota(S, 'tuyo', `Empiezas ${nombre}`, `${n.n}. Sin dinero, con tu ordenador y tus horas.`); S.logros.includes('fundar') || S.logros.push('fundar'); if (S.meta === negId) S.meta = null
  return e
}
/** De cuenta propia a sociedad limitada, con los trámites por internet. */
export function pasarASL(S: Estado, e: Empresa): string | true { if (e.forma === 'sl') return 'Ya es una SL.'; const hay = e.caja + (e.bolsillo ? Math.max(0, S.j.efectivo) : 0); if (hay < 350) return `Registrarla cuesta 350 € y hay ${eur(Math.max(0, hay))}.`; gasta(S, e, 350 / 1.21, 'otros'); e.forma = 'sl'; e.alta = true; e.altaDia ??= S.dia; nota(S, 'tuyo', `${e.n} pasa a ser una SL`, 'Tus bienes quedan aparte y ya puede entrar gente a invertir.'); return true }
function monta(S: Estado, e: Empresa) {
  const x = negocio(e.neg).x
  if (e.modelo === 'producto') e.op = { precio: x.pvp, coste: 0, calidad: 0, stock: 0, pedidos: [], ads: 0, clientes: 0, web: 45, prov: 'portugal', tresPL: false, auto: false, ped30: 0, ped: 0, vis: 0, dev: 0, enc: Math.exp(normal(S, -.06, .3)), giros: 0 }
  if (e.modelo === 'saas') e.op = { precio: x.precio, fase: 'desarrollo', pm: 0, need: x.mvp, calidad: 0, clientes: 0, ads: 0, altas: 0, bajas: 0, ronda: null, rondas: 0, foco: 'producto', vis: 0, enc: Math.exp(normal(S, -.42, .62)), giros: 0 }
  if (e.modelo === 'industria') montaIndustria(S, e)
  if (e.modelo === 'servicios') e.op = { tarifa: 1, fama: 8, proy: [], ads: 0, leads: 0, ganados: 0, max: 9, hechos: 0, subc: true }
}
export function fundar(S: Estado, negId: string, nombre: string, forma: 'autonomo' | 'sl', capital: number, distr = 'sm', ajeno = 0, plan?: Plan0, loc?: Loc): Empresa | string {
  const n = negocio(negId), coste = costeSegunForma(n, forma, loc)
  if (n.soloSL && forma !== 'sl') return 'Este negocio necesita una sociedad limitada.'
  if (S.j.efectivo < capital) return 'No tienes ese dinero.'
  if (n.soloCero) return 'Este negocio se empieza sin dinero.'
  if (capital + ajeno < coste) return `Abrir cuesta ${eur(coste)}.`
  const e = nuevaEmpresa(S, negId, nombre, forma, distr); e.estado = 'tramite'; e.abre = S.dia + Math.round(n.dias * (forma === 'sl' ? 1 : .6)); e.caja = capital + ajeno; e.invertido = capital; S.j.efectivo -= capital
  for (const p of partidasDe(n, loc)) { if (queda(p) || (forma === 'autonomo' && p.n.startsWith('Constituir')) || /producción|Colchón/.test(p.n)) continue; gasta(S, e, p.e / 1.21, 'otros') }
  if (forma === 'sl' && !n.abrir.some(p => p.n.startsWith('Constituir'))) gasta(S, e, 850 / 1.21, 'otros')
  const x = n.x; if (e.modelo === 'local') montaLocal(S, e, loc); else monta(S, e); if (plan) ponPlan(S, e, plan)
  if (e.modelo === 'producto') { const c = x.coste.portugal; e.op.pedidos.push({ u: x.ini, v: e.abre + 8, c, q: 64 }); gasta(S, e, x.ini * c, 'directos'); e.mes.directos -= x.ini * c }
  if (e.modelo === 'inmo') e.op = { modo: negId }
  if (e.modelo === 'fondo') e.op = { aum: 0, caja: 0, vl: 100, hwm: 100, ref: 0, clientes: 0, hist: [], permiso: S.dia + 200, comp: 0 }
  S.empresas.push(e); S.j.horas[e.id] = S.j.empleo ? 18 : 45; if (e.modelo === 'fondo') arrancaMesa(S, e); nota(S, 'tuyo', `Fundas ${nombre}`, `${n.n}. Podrás operar en ${e.abre - S.dia} días.`); S.logros.includes('fundar') || S.logros.push('fundar')
  if (S.meta === negId) S.meta = null
  return e
}
/* ---------- personas ---------- */
/** Horas que rindes: fuera o de baja no hay ninguna, y sin ánimo cunden menos. */
export const horas = (S: Estado, e: Empresa) => S.j.baja > 0 || S.j.fuera || !opera(e) ? 0 : (S.j.horas[e.id] ?? 0) * Math.min(1.12, .8 + (S.j.animo ?? 62) / 310)
export const animoJefe = (S: Estado) => .55 + .45 * lim(S.j.energia / 55, 0, 1)
export const cap = (e: Empresa) => e.modelo === 'local' ? 99999 : (e.modelo === 'industria' ? enPlanta(e) : 0) + Math.floor((LOCALES.find(l => l.id === e.local)!.cap + (e.otras?.length ? suma(e.otras, o => o.n * LOCALES.find(l => l.id === o.l)!.cap) : 0)) * normaPor(e, 'cupo'))
export const apretado = (e: Empresa) => gente(e) + 1 > cap(e) ? .74 : 1
/** Lo que saca adelante la gente de un oficio: cómo trabaja cada uno, su escalón, su ánimo y si alguien les dirige. */
export const equipo = (e: Empresa, puesto: string) => { const L = e.plantilla.filter(p => p.puesto === puesto), g = e.grupos?.length ? rindeGrupo(e, puesto) : 0; return L.length || g ? (suma(L, p => p.prod * rinde(p) * (.6 + p.animo / 175)) + g) * apretado(e) * (1 + prodOficina(e) + niv(e, 'equipo') * .1 + norma(e, 'prod') + (L.length > 2 && L.some(p => escalon(p).manda) ? .06 : 0)) : 0 }
export const alquilerLocal = (S: Estado, e: Empresa) => { const p = S.inmuebles.find(i => i.para === e.id && i.uso === 'propio'); if (!p) return alquiler0(S, e); const m = e.modelo === 'local' ? suma(e.op.tiendas as any[], t => t.m2) : LOCALES.find(l => l.id === e.local)!.m2; return alquiler0(S, e) * Math.max(0, 1 - p.m2 / Math.max(1, m)) }
const alquiler0 = (S: Estado, e: Empresa) => { if (e.modelo === 'local') return suma(e.op.tiendas as any[], t => rentaLocal(S, negocio(e.neg), t)); const l = LOCALES.find(l => l.id === e.local)!; return e.local === 'casa' ? 0 : e.local === 'coworking' ? l.renta * (gente(e) + 1) * S.macro.alquiler : l.m2 * distrito(e.distrito).oficina * S.macro.alquiler * 1.18 + (e.otras?.length ? suma(e.otras, o => o.n * LOCALES.find(l => l.id === o.l)!.m2 * distrito(o.d).oficina) * S.macro.alquiler * 1.18 : 0) }
/** Lo que se paga por ese puesto en este sector. */
export const sueldoDe = (e: Empresa, puesto: string): number => { const x = negocio(e.neg)?.x; return x?.puesto === puesto && x.sueldo ? x.sueldo : PUESTOS[puesto].sueldo }
export interface Candidato { cat?: number; n: string; puesto: string; sueldo: number; prod: number; cv: number; frase: string; cara: string }
const FR = ['Cambia de empresa cada año.', 'Diez años en la competencia.', 'Primer trabajo, muchas ganas.', 'Pide teletrabajo tres días.', 'Viene recomendada por un cliente.', 'Muy buena entrevista.', 'Habla poco y enseña trabajos.', 'Quiere crecer contigo.', 'Negocia duro el sueldo.', 'Vuelve tras un tiempo fuera.']
export function candidatos(S: Estado, e: Empresa, puesto: string): Candidato[] {
  const P = { ...PUESTOS[puesto], sueldo: sueldoDe(e, puesto) }, im = imagenEmpresa(S, e), out: Candidato[] = [], n = 2 + (im > 35 ? 1 : 0) + (im > 65 ? 1 : 0)
  for (let i = 0; i < n; i++) { const prod = lim(normal(S, .86 + im / 480 + reputacion(S) / 900, .24), .3, 1.7), cv = lim(prod + normal(S, 0, .2), .3, 1.7); let nom = elige(S, NOMBRES); for (let k = 0; k < 8 && [...e.plantilla, ...out].some(p => p.n === nom); k++) nom = elige(S, NOMBRES); out.push({ n: nom, cara: caraNombre(nom, [S.j.aspecto.cara, ...e.plantilla.map(p => p.cara), ...out.map(p => p.cara)]), puesto, prod, cv, sueldo: Math.round(Math.max(SMI, P.sueldo * S.macro.sueldos * (.72 + .3 * cv + entre(S, -.05, .07)) * (e.local === 'casa' ? 1.06 : 1)) / 100) * 100, frase: elige(S, FR) }) }
  return out
}
export function contratar(S: Estado, e: Empresa, c: Candidato, calla = false): Empleado { const p = { id: ++S.cont, n: c.n, puesto: c.puesto, sueldo: c.sueldo, prod: c.prod, animo: 72, desde: S.dia, sabido: false, cara: c.cara } as Empleado; if (c.cat !== undefined) p.cat = c.cat; e.plantilla.push(p); if (!calla) nota(S, 'tuyo', `${c.n} entra en ${e.n}`, `${cargo(p)}, ${eur(c.sueldo)} brutos al año.`); if (c.puesto === 'director') e.delega = true; return p }
export const indemniza = (S: Estado, p: Empleado) => p.beca || S.dia - p.desde < 60 ? p.sueldo / 24 : p.sueldo / 365 * 33 * Math.max(.12, (S.dia - p.desde) / 365) + p.sueldo / 365 * 15
export function despedir(S: Estado, e: Empresa, pid: number, calla = false) { const p = e.plantilla.find(x => x.id === pid); if (!p) return; const c = indemniza(S, p); gasta(S, e, c, 'personal', 0); e.plantilla = e.plantilla.filter(x => x !== p); for (const q of e.plantilla) q.animo = lim(q.animo - 7, 0, 100); S.j.prestigio = lim(S.j.prestigio - .6, 0, 100); if (p.puesto === 'director') e.delega = e.plantilla.some(x => x.puesto === 'director'); if (!calla) nota(S, 'tuyo', `${p.n} deja ${e.n}`, `Indemnización de ${eur(c)}.`) }
export const costeMensual = (e: Empresa) => suma(e.plantilla, p => p.sueldo / 12 * (p.beca ? 1.02 : 1 + SS_EMPRESA[PUESTOS[p.puesto].ss ?? 'oficina'])) + (e.grupos?.length ? suma(e.grupos, g => g.n * g.sueldo) / 12 * 1.315 : 0) + (e.sueldoPropio ? e.sueldoPropio / 12 + 315 : 0) + (e.pol ? (c => c.gente + c.otros)(cuestaNormas(e, nomina(e) / 12, suma(e.meses.slice(-3), m => m.ventas) / 3)) : 0)
/* ---------- competencia ---------- */
/** De 0,1 a 1,9: cuánto te elige el cliente frente a los rivales (1 = igual que ellos). */
export function compite(S: Estado, e: Empresa, precioRel: number, calidad: number) {
  const m = S.mercados[e.neg]; if (!m) return 1; let w = 0, u = 0
  for (const q of m.rivales) if (q.activo) { const k = q.peso * (.5 + q.salud / 100); w += k; u += k * (.022 * q.calidad - 1.75 * Math.min(q.precio, 1.5) + .0045 * q.peso) }
  const mia = .022 * calidad - 1.75 * precioRel + .011 * e.marca + .003 * (e.satis - 60) + (1 - mods(e).riv) * .85; return 2 / (1 + Math.exp((w ? u / w : -1) - mia))
}
/** Demanda del momento: economía del sector, modas y noticias. */
export const empuje = (S: Estado, e: Empresa) => sector(S, e) * tend(S, e)
const tend = (S: Estado, e: Empresa) => (S.mercados[e.neg]?.tend ?? 1) * empujeDe(S, e)
const sector = (S: Estado, e: Empresa) => S.macro.demanda[negocio(e.neg).sector]
export const sube = (S: Estado, k: 'ventas' | 'tecnica' | 'obra' | 'finanzas' | 'gestion', h: number) => { S.j.hab[k] = lim(S.j.hab[k] + h * .0042 * (1 - S.j.hab[k] / 100), 0, 100) }
export const publicidad = (S: Estado, e: Empresa) => { let pide = e.op.ads ?? 0; if (!pide) return 0; if (e.op.camp > 0) { const c = Math.min(pide * .5, e.op.camp); e.op.camp -= c; pide -= c } const v = Math.min(pide, (Math.max(0, e.caja) + (e.bolsillo ? Math.max(0, S.j.efectivo - 150) : 0)) / 1.21); gasta(S, e, v, 'marketing'); return v }
export const crece = (e: Empresa, esfuerzoDia: number, esc = 60) => { esfuerzoDia += niv(e, 'marca') * 70; e.marca = lim(e.marca + (1.9 * Math.log1p(esfuerzoDia * 30 / (esc * Math.exp(e.marca * .082))) - 1.25) / 30, 1, 100) }
/** Gente que hace falta para llevar bien una empresa de este tamaño; por debajo, todo empieza a fallar. */
export const necesaria = (S: Estado, e: Empresa) => { const v = suma(e.meses.slice(-3), m => m.ventas - (m.lv ?? 0)) * 4 / S.macro.precios; return e.modelo === 'producto' ? v / 235000 : e.modelo === 'saas' ? v / 125000 + e.op.clientes / (negocio(e.neg).x.precio > 100 ? 90 : negocio(e.neg).x.precio > 20 ? 900 : 9000) : 0 }
export const estructura = (S: Estado, e: Empresa) => { if (e.modelo === 'local') return lim(manos(S, e) / Math.max(.3, manosPide(e)), .25, 1); const n = necesaria(S, e); if (n < 1) return 1; return lim((horas(S, e) / 38 + (suma(e.plantilla, p => p.prod * rinde(p) * (p.puesto === 'director' ? 2.2 : 1)) + (e.grupos?.length ? suma(e.grupos, g => g.n * g.prod) : 0)) * apretado(e)) / n, .25, 1) }
const coordina = (e: Empresa) => { const n = gente(e), d = e.plantilla.some(p => p.puesto === 'director') ? .45 : 1; return 1 / (1 + .02 * d * (Math.max(0, Math.min(n, 40) - 4) + Math.max(0, n - 40) ** .5)) }
/* ---------- marca propia ---------- */
function diaProducto(S: Estado, e: Empresa) {
  const x = negocio(e.neg).x, o = e.op, M = S.macro, m = fecha(S.dia).getUTCMonth(), h = horas(S, e) / 7 * animoJefe(S), hab = S.j.hab.ventas
  for (const p of o.pedidos.filter((p: any) => p.v <= S.dia)) { const t = o.stock + p.u; o.coste = (o.stock * o.coste + p.u * p.c) / t; o.calidad = (o.stock * o.calidad + p.u * p.q) / t; o.stock = t; nota(S, 'tuyo', `Llegan ${p.u} unidades a ${e.n}`); S.vistos.stock = S.dia } o.pedidos = o.pedidos.filter((p: any) => p.v > S.dia)
  const k = mods(e), dem = sector(S, e) * tend(S, e) * x.est[m] * k.dem, ads = publicidad(S, e), bajo = !!o.bajo && o.stock < 2, cal = lim((bajo ? 50 : o.calidad || 60) + k.cal + niv(e, 'producto') * 15, 10, 98), cb = costeBajo(S, e)
  const mult = compite(S, e, o.precio / refPrecio(S, e), cal), cvr = x.cvr * mult * o.enc * k.af * k.conv * llega(k, cal, e.marca) * (.62 + .6 * o.web / 100) * (.6 + .55 * e.satis / 100) * (bajo ? .9 : 1)
  const est = estructura(S, e), anual = o.ped30 * 12 * x.uds * o.precio, techo = 1 / (1 + anual / (4.5e6 * x.tam * k.tam * M.precios)), sat = x.satura * Math.exp(e.marca * .031), clics = visitas(e, ads, x.cpc * M.ads * S.mercados[e.neg].ads, sat, k), org = x.tam * 4.5 * Math.sqrt(k.tam) * (1 + niv(e, 'marca') * .4) * Math.exp(e.marca * .062) + k.viral * viraliza(S, e, Math.max(0, h) * (.35 + hab / 80) + equipo(e, 'marketing') * 4)
  o.vis = o.vis * .93 + (clics + org) * .07
  let ped = poisson(S, (clics + org) * cvr * dem * techo * (.55 + .45 * est) + o.clientes * x.repite * k.rep * (1 + niv(e, 'clientes') * .35) / 30 * (e.satis / 72) * Math.sqrt(mult) * Math.min(1.3, dem))
  if (est < .95 && ped) gasta(S, e, ped * x.uds * o.precio * .09 * (1 - est), 'otros')
  const uds = x.uds, posible = Math.floor(o.stock / uds), falta = ped > posible && !o.bajo; if (falta) ped = posible
  const propio = Math.min(ped, posible), ajeno = ped - propio
  const alm = equipo(e, 'almacen') * 62, mano = o.tresPL ? 1e9 : alm + Math.max(0, h) * 5.5, atendidos = propio
  if (ped > 0) {
    const neto = ped * uds * o.precio / (1 + x.iva); vende(S, e, neto, x.iva); o.stock -= propio * uds; e.mes.directos += propio * uds * o.coste; if (ajeno) gasta(S, e, ajeno * uds * cb, 'directos')
    gasta(S, e, ped * x.envio * M.precios + propio * (o.tresPL ? 2.7 : .45) + neto * .016 + ped * .25, 'directos')
    const dev = x.devol * lim(1.35 - cal / 180, .6, 1.4), d = ped * dev; e.caja -= d * uds * o.precio; e.ivaRep -= d * uds * o.precio * x.iva / (1 + x.iva); e.mes.ventas -= d * uds * o.precio / (1 + x.iva); if (propio) { const r = d * uds * .84 * propio / ped; o.stock += r; e.mes.directos -= r * o.coste } gasta(S, e, d * 3.9, 'directos')
    o.clientes += ped * (1 - dev) * .82
  }
  o.clientes *= 1 - 1 / 300; o.ped30 = o.ped30 * (29 / 30) + ped; o.ped += ped
  const ops = o.tresPL ? 0 : Math.max(0, atendidos - alm) / 5.5, cont = Math.max(0, h - ops)
  const obj = 40 + cal * .52 - (falta ? 16 : 0) - (bajo ? 5 : 0) - (atendidos > mano ? 26 : 0) - (1 - est) * 24 + lim(equipo(e, 'soporte') * 900 / (o.ped30 + 60), 0, 1) * 9 + niv(e, 'clientes') * 10; e.satis += (obj - e.satis) * .02
  crece(e, ads * .2 * huellaMarca(e) + cont * 22 * (.4 + hab / 70) + equipo(e, 'marketing') * 95 + ped * (e.satis - 48) * .035, 55 / x.tam); sube(S, 'ventas', cont); sube(S, 'gestion', ops * .5)
  o.web = lim(o.web - .012 + (equipo(e, 'marketing') * .02) + niv(e, 'marca') * .06, 20, 100)
  if (o.stock < 1 && !o.bajo && o.pedidos.length === 0 && S.dia - (S.vistos['sin' + e.id] ?? -99) > 30) { S.vistos['sin' + e.id] = S.dia; nota(S, 'mal', `${e.n} se queda sin existencias`, 'No vendes nada hasta que llegue otro pedido.') }
}
/** De vez en cuando un vídeo se comparte solo. Es la publicidad de quien no puede pagar anuncios. */
function viraliza(S: Estado, e: Empresa, esfuerzo: number) { const o = e.op; o.viral = (o.viral ?? 0) * .8; if (esfuerzo > 0 && prob(S, Math.min(.02, esfuerzo * .00062))) { const v = Math.exp(normal(S, 5.3, 1.1)); o.viral += v; if (v > 160) { nota(S, 'bien', `Un vídeo de ${e.n} se hace viral`, `Unas ${eur(Math.round(v * 5 / 100) * 100).replace(' €', '')} visitas en pocos días.`); S.aviso.push({ t: `Un vídeo de ${e.n} se hace viral`, d: S.dia }) } } return o.viral }
export const PROV: Record<string, { n: string; dias: number; min: number; q: number }> = { china: { n: 'Asia', dias: 72, min: 500, q: 46 }, portugal: { n: 'Portugal', dias: 34, min: 150, q: 64 }, local: { n: 'Taller local', dias: 17, min: 50, q: 76 } }
export const costeBajo = (S: Estado, e: Empresa) => { const x = negocio(e.neg).x; return (x.coste.bajo ?? x.coste.local) * mods(e).coste * S.macro.precios * (1 - rebaja(S, e)) }
export const costeUnidad = (S: Estado, e: Empresa, prov: string, u: number) => { const x = negocio(e.neg).x, lo = S.macro.crisis.find(c => c.id === 'logistica' && c.activa)?.fuerza ?? 0; return x.coste[prov] * mods(e).coste * S.macro.precios * (1 - rebaja(S, e)) * (1 - Math.min(.24, .055 * Math.log2(Math.max(1, u / PROV[prov].min)))) * (prov === 'china' ? 1 + lo * .7 : 1 + lo * .12) }
export function pedirStock(S: Estado, e: Empresa, prov: string, u: number) { const P = PROV[prov], lo = S.macro.crisis.find(c => c.id === 'logistica' && c.activa)?.fuerza ?? 0; if (u < P.min) return false; const c = costeUnidad(S, e, prov, u); if (e.caja < u * c * 1.21) return false; gasta(S, e, u * c, 'directos'); e.mes.directos -= u * c; e.op.pedidos.push({ u, v: S.dia + Math.round(P.dias * entre(S, .9, 1.25) * (prov === 'china' ? 1 + lo : 1)), c, q: P.q + normal(S, 0, 3) }); e.op.prov = prov; return true }
/* ---------- software ---------- */
function diaSaas(S: Estado, e: Empresa) {
  const x = negocio(e.neg).x, o = e.op, M = S.macro, h = horas(S, e) / 7 * animoJefe(S), t = S.j.hab.tecnica, v = S.j.hab.ventas
  const aProd = o.fase === 'desarrollo' ? 1 : o.foco === 'producto' ? .7 : .25, dev = h * aProd * 7 / 5 / 8 / 21 * (.18 + t / 62) + equipo(e, 'programador') ** .8 / 30 + (niv(e, 'producto') > .02 ? (e.areas?.producto ?? 0) / (4300 * M.sueldos) / 30 * Math.min(1, niv(e, 'producto') * 6) : 0), k = mods(e)
  sube(S, 'tecnica', h * aProd); sube(S, 'ventas', h * (1 - aProd))
  if (o.fase === 'desarrollo') { o.pm += dev; if (o.pm >= o.need) { o.fase = 'lanzado'; if (e.neg === 'app' && e.cero) gasta(S, e, 100, 'otros'); o.calidad = (e.cero ? 39 : 46) + normal(S, 0, 5) + Math.min(10, equipo(e, 'programador') * 3); nota(S, 'bien', `${e.n} sale al mercado`, 'Ya puedes captar clientes. Ahora empieza lo difícil.'); S.aviso.push({ t: `${e.n} sale al mercado`, d: S.dia }) } crece(e, h * 3 + (o.ads ?? 0) * .1); return }
  o.calidad = lim(o.calidad + dev * 4.6 / (1 + o.clientes / (x.techo * .12)) * (1 - o.calidad / 108) - 1.75 / 30, 5, 100)
  const dem = sector(S, e) * tend(S, e) * k.dem, ads = publicidad(S, e), mult = compite(S, e, o.precio / refPrecio(S, e), o.calidad + k.cal) * k.af * llega(k, o.calidad + k.cal, e.marca), est = estructura(S, e), techo = Math.max(0, 1 - o.clientes / (x.techo * k.tam)), sat = x.satura * Math.exp(e.marca * .031)
  const clics = visitas(e, ads, x.cpl * M.ads * S.mercados[e.neg].ads, sat, k), org = 3.4 * Math.sqrt(k.tam) * (1 + niv(e, 'marca') * .4) * Math.exp(e.marca * .06) + k.viral * viraliza(S, e, (h * (1 - aProd) * (.35 + v / 80) + equipo(e, 'marketing') * 4) * (x.precio > 20 ? .5 : 1.3)); o.vis = o.vis * .93 + (clics + org) * .07
  const hv = h * (1 - aProd) * 7 / 5, altas = poisson(S, o.enc * techo * (.5 + .5 * est) * ((clics + org) * x.conv * k.conv * mult * dem + o.clientes * x.viral * k.viral / 30 * mult * (o.calidad / 60)) + techo * (hv / 40 * x.ventas * (.3 + v / 60) + equipo(e, 'comercial') * x.ventas / 5 * 1.25) * mult * dem)
  const churn = x.churn / k.rep * (1 - niv(e, 'clientes') * .24) / 30 * lim(2.15 - o.calidad / 62 - Math.min(.35, equipo(e, 'soporte') * 420 / (o.clientes + 200) * .35), .55, 2.6) * (2 - Math.min(1.15, dem)) * (1.5 - .5 * est), bajas = poisson(S, o.clientes * churn)
  o.clientes = Math.max(0, o.clientes + altas - bajas); o.altas = o.altas * (29 / 30) + altas; o.bajas = o.bajas * (29 / 30) + bajas
  const neto = o.clientes * o.precio / 30; if (neto) { vende(S, e, neto, .21); gasta(S, e, neto * (1 - x.margen - k.margen), 'directos') }
  e.satis += (34 + o.calidad * .6 + niv(e, 'clientes') * 10 - e.satis) * .02; crece(e, ads * .2 * huellaMarca(e) + h * (1 - aProd) * 24 + equipo(e, 'marketing') * 95 + o.clientes / x.techo * 900, 62)
}
/** Cambiar de idea: tiras parte del trabajo y vuelves a probar suerte con el mercado. Hablar con clientes ayuda a acertar. */
export function pivotar(S: Estado, e: Empresa) {
  const o = e.op, saas = e.modelo === 'saas', k = Math.min(.3, S.j.hab.ventas / 420 + S.j.red / 900 + o.giros * .05); o.enc = Math.exp(normal(S, (saas ? -.36 : -.04) + k, saas ? .52 : .24)); o.giros++
  if (saas) { o.calidad *= .55; o.clientes *= .62; o.foco = 'producto' } else { gasta(S, e, 2400 * S.macro.precios, 'otros'); o.web *= .9; o.clientes *= .85 }
  e.marca *= .8; S.j.energia = lim(S.j.energia - 8, 0, 100); nota(S, 'tuyo', `${e.n} cambia de rumbo`, saas ? 'Rehaces el producto con lo que has aprendido de los clientes.' : 'Nueva línea de producto y nuevo mensaje.')
}
/** Lo que se nota desde fuera de si la idea gusta: solo se sabe cuando hay ventas. */
export const encajeVisible = (e: Empresa): null | { n: string; k: number } => { const o = e.op; if (o?.enc === undefined || (e.modelo === 'saas' ? o.clientes < 12 : o.clientes < 30)) return null; const v = o.enc; return v < .55 ? { n: 'Casi nadie lo necesita', k: 0 } : v < .85 ? { n: 'Interesa a pocos', k: 1 } : v < 1.25 ? { n: 'Interesa', k: 2 } : { n: 'La gente lo pide', k: 3 } }
/* ---------- servicios ---------- */
const CLI = ['Clínica Bonanova', 'Hotel Rec', 'Grup Vallès', 'Restaurant Nou', 'Farmàcia Puig', 'Escola Mar Bella', 'Òptica Diagonal', 'Fustes Garraf', 'Immobles Sant Pau', 'Cellers Penedès', 'Tallers Badal', 'Bufet Roca', 'Transports Llobregat', 'Gimnàs Clot', 'Sanitas Barcelona', 'Moritz', 'Ajuntament', 'Port de Barcelona', 'Joieria Rambla', 'Comunitat de veïns']
export function nuevoProyecto(S: Estado, e: Empresa, valor: number, cliente?: string, riesgo = 1) {
  const x = negocio(e.neg).x, base = valor / e.op.tarifa / mods(e).hora, hrs = base * (1 - x.mat) / x.hora * entre(S, .85, 1.1), fuerza = Math.max(20, (horas(S, e) * .55 + cuantos(e, x.puesto) * negocio(e.neg).x.util))
  const p = { id: ++S.cont, c: cliente ?? elige(S, CLI), valor, hrs, hec: 0, mat: base * x.mat, sorp: prob(S, x.riesgo * riesgo) ? entre(S, 1.12, 1.6) : entre(S, .94, 1.08), fin: Math.round(S.dia + 14 + (hrs + suma(e.op.proy, (q: any) => q.hrs - q.hec)) / fuerza * 7 * 1.35), ini: S.dia }
  if (e.alta === false) darAlta(S, e)
  const ad = valor * x.adel; e.caja += ad * 1.21; e.ivaRep += ad * .21; e.op.proy.push(p); return p
}
function diaServicios(S: Estado, e: Empresa) {
  const x = negocio(e.neg).x, o = e.op, M = S.macro, dw = fecha(S.dia).getUTCDay(), hw = horas(S, e) * animoJefe(S), hab = S.j.hab[negocio(e.neg).hab], ads = publicidad(S, e)
  const pend = suma(o.proy, (p: any) => p.hrs * p.sorp - p.hec), ofi = equipo(e, x.puesto) * coordina(e), fuerza = hw * .55 * (.35 + hab / 85) + ofi * x.util, libre = pend / Math.max(8, fuerza) < o.max
  const k = mods(e), hv = hw * (pend > 0 ? .4 : .75), img = imagenEmpresa(S, e), dem = sector(S, e) * tend(S, e) * k.dem
  const leads = x.leads / 30 * (.62 + o.fama / 52 + S.j.red / 95) * (.22 + hv / 38 * (.5 + S.j.hab.ventas / 110) + equipo(e, 'comercial') * .85) * dem + visitas(e, ads, 42 * M.ads, 45, k) + niv(e, 'marca') * .12
  const esc = Math.max(1, leads / 2.5) /* a cierto tamaño ya no llegan más encargos, llegan más grandes */, n = poisson(S, leads / esc); o.leads = o.leads * (29 / 30) + n
  for (let i = 0; i < n; i++) if (libre) { const mult = compite(S, e, o.tarifa, 40 + o.fama * .42); if (prob(S, lim(.27 * mult * k.af * k.conv * llega(k, 40 + o.fama * .5, o.fama) * (.72 + img / 160), .02, .74))) { const talla = (1 + o.fama / 95) ** 1.4 * (1 + Math.sqrt(gente(e)) * .12) * esc, v = x.valor * k.ref * M.precios * o.tarifa * talla * Math.exp(normal(S, -.12, .5)); const p = nuevoProyecto(S, e, v); o.ganados++; if (v > x.valor * k.ref * 2.2) nota(S, 'tuyo', `${e.n} gana un encargo de ${eur(v)}`, p.c) } }
  if (dw > 0 && dw < 6 && o.proy.length) {
    let hd = (hw * .55 * (.35 + hab / 85) + ofi * x.util) / 5; sube(S, negocio(e.neg).hab as any, hw / 7 * .6)
    // si no llegas, subcontratas autónomos: salva el plazo a cambio de casi todo el margen
    const semanas = suma(o.proy, (p: any) => p.hrs * p.sorp - p.hec) / Math.max(8, hd * 5); if (o.subc && semanas > 3.5) { const ex = Math.min(hd * 5 * (semanas - 3.5), 260 + hd * 10) / 15; gasta(S, e, ex * x.hora * .7 * M.precios, 'directos'); hd += ex }
    for (const p of o.proy) { if (hd <= 0) break; const f = p.hrs * p.sorp - p.hec, k = Math.min(hd, f); p.hec += k; hd -= k; e.mes.ventas += p.valor * k / (p.hrs * p.sorp); gasta(S, e, p.mat * p.sorp ** .7 * M.obra * k / (p.hrs * p.sorp), 'directos') }
    for (const p of o.proy.filter((p: any) => p.hec >= p.hrs * p.sorp - .5)) {
      const tarde = Math.max(0, S.dia - p.fin), pena = Math.min(.12, tarde * .0018), resto = p.valor * (1 - x.adel - pena), d = Math.max(8, normal(S, x.cobro * k.cobro, x.cobro * k.cobro * .33))
      e.mes.ventas -= p.valor * pena; e.ivaRep += resto * .21; if (prob(S, .018 + (M.fase === 'recesion' ? .022 : 0))) { nota(S, 'mal', `${p.c} no paga`, `Pierdes ${eur(resto)} de un trabajo terminado en ${e.n}.`); e.mes.otros += resto; e.ivaRep -= resto * .21 } else e.porCobrar.push({ e: resto * 1.21, v: Math.round(S.dia + d), q: p.c })
      const nof = e.plantilla.filter(q => q.puesto === x.puesto), med = nof.length ? suma(nof, q => q.prod) / nof.length : .8, cal = 34 + med * 22 + hab * .17 - tarde * .75 + coordina(e) * 6 + k.cal * .5 + niv(e, 'producto') * 11 + niv(e, 'clientes') * 7 + normal(S, 0, 7); e.satis += (lim(cal, 0, 100) - e.satis) * .2; o.fama = lim(o.fama + (e.satis - 50) * .05 * (1 - o.fama / 100) * Math.min(2.4, p.valor / (x.valor * k.ref)) ** .5, 0, 100); o.hechos++; if (tarde > 30) nota(S, 'mal', `${e.n} entrega tarde`, `${p.c}: ${tarde} días de retraso.`)
    }
    o.proy = o.proy.filter((p: any) => p.hec < p.hrs * p.sorp - .5)
  }
  o.fama = Math.max(3, o.fama * (1 - .0011)); crece(e, ads * .4 + hv * 1.2 + equipo(e, 'marketing') * 90, 80); sube(S, 'ventas', hv / 7); S.j.red = lim(S.j.red + hv * .00045 * (1 - S.j.red / 100), 0, 100)
}
/* ---------- participada (empresa comprada) ---------- */
function mesParticipada(S: Estado, e: Empresa) {
  const o = e.op, k = mods(e), dir = e.plantilla.find(p => p.puesto === 'director'), q = dir ? dir.prod * (.6 + dir.animo / 175) : .55, h = horas(S, e), d = S.macro.demanda[o.sector as 'online'] ?? 1
  o.ventas *= 1 + (S.macro.ipc / 100 + (d - .985) * .32 + (q - 1) * .1 + (o.mejora - 1) * .06 + (k.dem - 1) * .3 + h * .0008) / 12 + normal(S, 0, .011); o.margen = lim(o.margen + ((q - 1) * .02 + (d - 1) * .06 + (o.mejora - 1) * .012 + (1 - k.coste) * .16 + h * .00012) / 12 + normal(S, 0, .002), -.15, o.tope)
  const v = o.ventas / 12, b = v * o.margen; e.caja += b; e.mes.ventas += v; const per = v * .34; e.mes.personal += per; e.mes.directos += v - per - b; o.mejora = 1 + (o.mejora - 1) * .93; e.satis = lim(55 + q * 14, 0, 100)
}
export function diaEmpresa(S: Estado, e: Empresa) {
  if (e.estado === 'tramite') { if (S.dia >= e.abre) { if (e.modelo !== 'fondo' || S.dia >= e.op.permiso) { e.estado = 'activa'; nota(S, 'bien', `${e.n} ya puede operar`, e.modelo === 'fondo' ? 'La CNMV os da permiso para llevar el dinero de otros.' : undefined); S.aviso.push({ t: `${e.n} abre`, d: S.dia }) } } else if (e.modelo !== 'fondo') return }
  if (!opera(e)) return
  if (!e.hold) { diaPlan(S, e); diaDeps(S, e); diaNuevo(S, e) } if (e.modelo === 'fondo') diaMesa(S, e)
  if (e.modelo === 'producto') diaProducto(S, e); else if (e.modelo === 'saas') diaSaas(S, e); else if (e.modelo === 'servicios') diaServicios(S, e); else if (e.modelo === 'local') diaLocal(S, e); else if (e.modelo === 'industria') diaIndustria(S, e)
  if (e.porCobrar.length) { for (const c of e.porCobrar) if (c.v <= S.dia) e.caja += c.e; e.porCobrar = e.porCobrar.filter(c => c.v > S.dia) }
  if (e.porPagar.length) { for (const c of e.porPagar) if (c.v <= S.dia) e.caja -= c.e; e.porPagar = e.porPagar.filter(c => c.v > S.dia) }
  if (e.caja < 0 && e.bolsillo && S.j.efectivo > 0) { const k = Math.min(-e.caja, S.j.efectivo); S.j.efectivo -= k; e.caja += k; e.invertido += k; e.op.tuyo = (e.op.tuyo ?? 0) + k }
  e.rojo = e.caja < 0 ? e.rojo + 1 : 0
}
const KPI = (S: Estado, e: Empresa) => e.modelo === 'producto' ? e.op.ped30 : e.modelo === 'saas' ? e.op.clientes : e.modelo === 'servicios' ? suma(e.op.proy, (p: any) => p.valor) : e.modelo === 'fondo' ? gestionado(e) : e.modelo === 'local' ? (negocio(e.neg).x.cuota ? e.op.clientes : e.op.vis) : e.modelo === 'inmo' ? S.inmuebles.filter(i => i.de === e.id).length : e.modelo === 'industria' ? e.op.occ * 100 : e.op.ventas
/** Gestoría, seguros y programas. Quien empieza sin nada paga lo mínimo y va subiendo con las ventas. */
/** Lo que hay que pagar cada mes aunque no se venda nada. */
export const gastoFijo = (S: Estado, e: Empresa) => costeMensual(e) + alquilerLocal(S, e) + (e.estado === 'activa' ? fijos(S, e) * S.macro.precios : 0)
export function fijos(S: Estado, e: Empresa) {
  const pag = e.plantilla.filter(p => !p.socio).length + enGrupos(e), normal = (e.forma === 'sl' ? 185 : 65) + pag * 58 + (e.modelo === 'saas' ? 140 : e.modelo === 'producto' ? 95 : 60) + (e.modelo === 'fondo' ? 3900 : e.modelo === 'industria' ? 14000 : 0) + (e.modelo === 'local' ? suma(tiendas(S, e), t => t.m2) * negocio(e.neg).x.fijo * 1.02 : 0); if (!e.cero) return normal
  const v = e.meses.slice(-3), k = lim((v.length ? suma(v, m => m.ventas) / v.length : 0) / 6000, 0, 1), min = (e.modelo === 'producto' ? (S.dia - e.fundada < 95 ? 1 : 33) : e.modelo === 'saas' ? Math.max(0, e.op.clientes - 50) * .4 : e.alta === false ? 0 : 20) + (e.forma === 'sl' && e.alta !== false ? 60 : 0)
  return Math.min(normal, min + (normal - min) * k)
}
export function mesEmpresa(S: Estado, e: Empresa) {
  if (!viva(e)) return
  if (!e.hold) { if (e.modelo === 'participada') mesParticipada(S, e); mesNuevo(S, e) }
  // nóminas, local, gestoría, seguros y programas
  const nom = suma(e.plantilla, p => p.sueldo / 12 * (p.beca ? 1.02 : 1 + SS_EMPRESA[PUESTOS[p.puesto].ss ?? 'oficina'])) + (e.grupos?.length ? suma(e.grupos, g => g.n * g.sueldo) / 12 * 1.315 : 0) + nomina(e) / 12 * cargaSS(S); if (nom) gasta(S, e, nom, 'personal', 0)
  if (e.sueldoPropio) { const s = e.sueldoPropio / 12; gasta(S, e, s, 'personal', 0); e.mes.tu = s; const neto = netoMensual(e.sueldoPropio); S.j.efectivo += neto - 315; S.j.fisc.trabajo += s; S.j.fisc.ret += s * .935 - neto }
  if (opera(e)) { const alq = alquilerLocal(S, e); if (alq) gasta(S, e, alq, 'local') } if (e.estado === 'activa') gasta(S, e, fijos(S, e) * S.macro.precios, 'otros')
  if (e.forma === 'autonomo' && e.alta !== false) { const mias = S.empresas.filter(q => viva(q) && q.forma === 'autonomo' && q.alta !== false); if (mias[0] === e) { const med = suma(mias, q => { const n = q.meses.slice(-6); return n.length ? suma(n, m => m.neto) / n.length : 0 }); gasta(S, e, cuotaAutonomo(med, (S.dia - (e.altaDia ?? e.fundada)) / 30.4), 'personal', 0) } }
  mesDeps(S, e, nomina(e) / 12, 1)
  const m = e.mes, neto = m.ventas - m.directos - m.personal - m.marketing - m.local - m.otros - m.intereses
  e.meses.push({ d: S.dia, ...m, neto, caja: e.caja, kpi: KPI(S, e) }); if (e.meses.length > 72) e.meses.shift(); e.fisc.ventas += m.ventas; e.fisc.base += neto; e.mes = mesCero()
  // ánimo, descubrir cómo trabaja cada uno, bajas voluntarias
  mesFichajes(S, e); const cu = cuidado(e), an = norma(e, 'animo') + cu.animo, fiel = cu.fiel * normaPor(e, 'fiel')
  for (const p of [...e.plantilla]) {
    if (p.socio) { if (!p.sabido && S.dia - p.desde > 85) p.sabido = true; mesSocio(S, e, p); continue }
    if (!p.sabido && S.dia - p.desde > 85) { p.sabido = true; if (p.prod < .72) nota(S, 'tuyo', `${p.n} rinde menos de lo que prometía`, e.n) }
    const mer = p.beca ? p.sueldo : sueldoDe(e, p.puesto) * vale(p) * S.macro.sueldos * (p.media ? .5 : 1) * (.72 + .3 * (p.media ? p.prod / .52 : p.prod)); p.animo += (lim(62 + (p.sueldo / mer - 1) * 90 + (apretado(e) < 1 ? -14 : 4) + prodOficina(e) * 120 + niv(e, 'equipo') * 15 + an + (p.prom ? -9 : 0) + (e.caja < 0 ? -22 : 0), 5, 96) - p.animo) * .18
    if (prob(S, (p.animo < 45 ? .07 : p.animo < 60 ? .022 : .007) * inquieto(p) * fiel * (catDe(p) > 4 && p.puesto !== 'director' ? .7 : 1))) { e.plantilla = e.plantilla.filter(x => x !== p); if (p.puesto === 'director') e.delega = e.plantilla.some(x => x.puesto === 'director'); if (gente(e) > 14 && catDe(p) < 4) apunta(S, e, 'rrhh', p.n, 'Se va de la empresa', p.animo < 55 ? 'Estaba a disgusto.' : 'Tiene otra oferta.', 0, true); else nota(S, 'mal', `${p.n} se va de ${e.n}`, p.animo < 55 ? 'Estaba a disgusto.' : 'Tiene otra oferta.') }
  }
  mesGrupos(S, e, an + prodOficina(e) * 120, fiel); e.clima = gente(e) ? (suma(e.plantilla, p => p.animo) + suma(e.grupos ?? [], g => g.n * g.animo)) / gente(e) : 60
  if (neto > 0) S.j.prestigio = lim(S.j.prestigio + Math.min(.55, .06 + neto / 90000) * (1 - S.j.prestigio / 100), 0, 100)
}
/** IVA trimestral: el dinero estaba en tu cuenta, pero no era tuyo. */
export function ivaTrimestre(S: Estado) { for (const e of S.empresas) if (viva(e)) { const d = e.ivaRep - e.ivaSop; if (d > 0) { e.caja -= d; e.ivaRep = e.ivaSop = 0; if (d > 600) nota(S, 'tuyo', `${e.n} ingresa ${eur(d)} de IVA`) } else { e.ivaRep = 0; e.ivaSop = -d } } }
export function cierreAnual(S: Estado, anio: number) {
  impuestosJuntos(S)
  for (const e of S.empresas) if (viva(e)) { const f = e.fisc
    if (e.forma === 'autonomo') S.j.fisc.actividad += f.base * e.pct
    else if (f.base > 0) { const usa = Math.min(f.perdidas, Math.min(1e6, f.base)); f.perdidas -= usa; f.aniosBen++; f.is = Math.max(0, sociedades(f.base - usa, f.ventas, S.dia - e.fundada < 1600 ? f.aniosBen : 9, anio) + (f.base - usa) * tipoIS(S)); f.is -= deduceIdi(e, f.is) } else f.perdidas -= f.base
    f.ventasAnt = f.ventas; f.ventas = 0; f.base = 0 }
}
export function pagarSociedades(S: Estado) { for (const e of S.empresas) if (viva(e) && e.fisc.is > 0) { e.caja -= e.fisc.is; nota(S, 'tuyo', `${e.n} paga ${eur(e.fisc.is)} de Impuesto de Sociedades`); e.fisc.is = 0 } }
export function repartir(S: Estado, e: Empresa, importe: number) { // dividendo o retirada
  if (importe <= 0 || importe > e.caja) return false; e.caja -= importe
  if (e.forma === 'autonomo') { S.j.efectivo += importe * e.pct; return true }
  const ma = e.matriz ? S.empresas.find(q => q.id === e.matriz && viva(q)) : undefined; if (ma) { ma.caja += importe * e.pct; ma.fisc.base += importe * e.pct * .05; return true }
  const mio = importe * e.pct; S.j.efectivo += mio * .81; S.j.fisc.ahorro += mio; S.j.fisc.retA += mio * .19; return true
}
export const aportar = (S: Estado, e: Empresa, v: number) => { if (v <= 0 || v > S.j.efectivo) return false; S.j.efectivo -= v; e.caja += v; e.invertido += v; return true }
/** Sus cuentas de valores, órdenes y aportaciones desaparecen con ella. */
export function olvida(S: Estado, e: Empresa) { for (const c of [e.id, e.id + ':p']) { delete S.carteras[c]; delete S.inv[c] } S.ordenes = S.ordenes.filter(o => o.c !== e.id && o.c !== e.id + ':p'); S.planes = S.planes.filter(p => p.c !== e.id && p.c !== e.id + ':p') }
export function cerrar(S: Estado, e: Empresa, como: 'cierre' | 'concurso') {
  const liq = e.modelo === 'producto' ? e.op.stock * e.op.coste * .28 : e.modelo === 'local' ? suma(e.op.tiendas as any[], t => t.m2) * negocio(e.neg).x.obra * .12 * e.op.interior / 100 : e.modelo === 'industria' ? valorUnidad(S, e) * e.op.u * .62 + valorPruebas(S, e) * .3 : 0; for (const p of e.plantilla) e.caja -= indemniza(S, p) * (como === 'cierre' ? 1 : .6)
  if (e.hold && como === 'cierre') for (const q of S.empresas) if (q.matriz === e.id && viva(q)) saca(S, e, q, true)
  cierraLibros(S, e); const cu = e.modelo === 'fondo' ? e.id + ':p' : e.id; e.caja += valorCartera(S, cu) * .995 + (e.modelo === 'fondo' ? liquidaMesa(S, e) : 0); olvida(S, e)
  for (const q of S.empresas) if (q.matriz === e.id && viva(q)) { e.caja += valorEmpresa(S, q) * q.pct * .75; q.estado = 'vendida'; q.plantilla = []; S.prestamos = S.prestamos.filter(p => p.a !== q.id); delete S.j.horas[q.id]; nota(S, 'tuyo', `${q.n} se vende con prisa`, `Era de ${e.n}.`) } for (const s of S.startups) if (s.de === e.id && s.estado === 'viva') { e.caja += s.val * s.pct * .4; s.estado = 'vendida'; s.ult = `Vendida al cerrar ${e.n}` } for (const m of [...S.momentos ?? []]) if (m.de === e.id || m.de === e.id + ':p') { e.caja += adelanta(S, m); S.momentos = S.momentos!.filter(x => x !== m) }
  e.caja += valorLineas(S, e) * .55; e.lin = []; e.caja += liq + suma(e.porCobrar, c => c.e) * .7
  for (const i of S.inmuebles.filter(i => i.de === e.id)) { const h = S.prestamos.find(p => p.inm === i.id); const v = i.compra * S.macro.vivienda * .74; e.caja += v - (h?.pend ?? 0); S.prestamos = S.prestamos.filter(p => p !== h) } S.inmuebles = S.inmuebles.filter(i => i.de !== e.id); S.promos = S.promos.filter(p => p.de !== e.id)
  const deudas = S.prestamos.filter(p => p.a === e.id); let caja = e.caja - Math.max(0, e.ivaRep - e.ivaSop) - e.fisc.is
  for (const p of deudas) { const q = Math.min(Math.max(0, caja), p.pend); caja -= q; p.pend -= q; if (p.pend < 1) S.prestamos = S.prestamos.filter(x => x !== p); else if (p.aval || e.forma === 'autonomo') { p.a = 'personal'; p.n += ` (aval de ${e.n})`; nota(S, 'mal', `Respondes con tu dinero por ${eur(p.pend)}`, 'Habías avalado el préstamo.') } else S.prestamos = S.prestamos.filter(x => x !== p) }
  if (e.forma === 'autonomo') { S.j.efectivo += caja } else if (caja > 0) { const m = e.matriz ? S.empresas.find(q => q.id === e.matriz && viva(q)) : undefined; if (m) m.caja += caja * e.pct; else S.j.efectivo += caja * e.pct * .93 }
  e.estado = como === 'cierre' ? 'cerrada' : 'concurso'; e.caja = 0; e.plantilla = []; delete S.j.horas[e.id]
  if (como === 'concurso') { S.j.credito = lim(S.j.credito - 17, 0, 100); S.j.prestigio = lim(S.j.prestigio - 11, 0, 100); nota(S, 'mal', `${e.n} entra en concurso de acreedores`, 'La empresa se liquida. Tu nombre queda tocado un tiempo.') } else { S.j.prestigio = lim(S.j.prestigio - 2, 0, 100); nota(S, 'tuyo', `Cierras ${e.n}`) }
}
