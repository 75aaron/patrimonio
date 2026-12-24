// Negocios a pie de calle: dónde está el local, la carta con sus precios, quién atiende y cuánta gente cabe.
import type { Empresa, Estado } from './tipos.ts'
import { eur, fecha, lim, normal, nota, poisson, suma } from './base.ts'
import { negocio, type Negocio, type Partida } from '../datos/negocios.ts'
import type { Plato } from '../datos/negocios-mas.ts'
import { distrito } from '../datos/barcelona.ts'
import { compite, empuje, equipo, gasta, horas, animoJefe, publicidad, crece, sube, vende } from './empresa.ts'
import { mods, niv, visitas, llega, huellaMarca } from './plan.ts'
export interface Tienda { id: number; d: string; m2: number; calle: string; abre: number }
export const CALLES: { id: string; n: string; x: string; k: number; renta: number; tras: number }[] = [
  { id: 'tranquila', n: 'Calle tranquila', x: 'Solo entra quien viene a propósito.', k: .62, renta: .74, tras: .55 },
  { id: 'barrio', n: 'Calle de barrio', x: 'Vecinos todos los días y alguna sorpresa.', k: 1, renta: 1, tras: 1 },
  { id: 'comercial', n: 'Eje comercial', x: 'Mucha gente andando y rivales al lado.', k: 1.62, renta: 1.85, tras: 1.9 },
  { id: 'prime', n: 'Donde pasa todo el mundo', x: 'Turistas, escaparate y un alquiler que quita el sueño.', k: 2.5, renta: 4.1, tras: 3.6 },
]
export const NIVELES = [
  { n: 'Económico', x: 'Lo justo. El cliente lo nota.', cal: 42, coste: .8 }, { n: 'Normal', x: 'Lo que usa casi todo el mundo.', cal: 58, coste: 1 }, { n: 'Bueno', x: 'Proveedores elegidos uno a uno.', cal: 71, coste: 1.24 }, { n: 'El mejor', x: 'Sin mirar el precio.', cal: 84, coste: 1.62 },
]
export const HORARIOS = { corto: { n: 'Corto', x: 'Cierras un día y las noches.', v: .8, h: .78 }, normal: { n: 'Normal', x: 'El habitual del sector.', v: 1, h: 1 }, largo: { n: 'Largo', x: 'Abres cuando los demás cierran. Hace falta más gente.', v: 1.17, h: 1.24 } } as const
export const calle = (id: string) => CALLES.find(c => c.id === id) ?? CALLES[1]
/** Cuánta gente anda por cada distrito y cuánto está dispuesta a pagar. */
export const pisadas = (d: string) => ({ cv: 1.34, ei: 1.24, gr: 1.14, mt: 1.02, sg: .92, lc: .94, sm: .98, sa: .84, hg: .82, nb: .78 })[d] ?? 1
export const bolsillo = (d: string) => 1 + (distrito(d).prestigio - 50) / 260
export const rentaLocal = (S: Estado | null, n: Negocio, t: { d: string; m2: number; calle: string }) => n.x.sinLocal ? 260 : t.m2 * distrito(t.d).oficina * calle(t.calle).renta * (n.x.renta ?? 1) * 1.45 * (S?.macro.alquiler ?? 1)
/** Lo que cuesta abrir según el local que elijas: la obra crece con los metros y el traspaso con la calle. */
export function partidasLocal(n: Negocio, t: { d: string; m2: number; calle: string }): Partida[] {
  if (n.x.sinLocal) return n.abrir; const x = n.x, km = t.m2 / x.m2, base = rentaLocal(null, n, { d: 'sm', m2: x.m2, calle: 'barrio' }), r = rentaLocal(null, n, t)
  return n.abrir.map(p => ({ n: p.n, e: Math.round(p.e * (/^Fianza/.test(p.n) ? r / base : /[Tt]raspaso/.test(p.n) ? km ** .6 * calle(t.calle).tras * pisadas(t.d) : /[Oo]bra|Reforma|Local e|imagen/.test(p.n) ? km ** .85 : /Constituir|Licencia|Autoriz|Homologa|Marca/.test(p.n) ? 1 : /Colchón/.test(p.n) ? .5 * km + .5 * r / base : km ** .55) / 100) * 100 }))
}
export const partidasDe = (n: Negocio, loc?: { d: string; m2: number; calle: string }) => n.modelo === 'local' && loc ? partidasLocal(n, loc) : n.abrir
export const carta = (e: Empresa): Plato[] => negocio(e.neg).x.carta
export const tiendas = (S: Estado, e: Empresa): Tienda[] => (e.op.tiendas as Tienda[]).filter(t => t.abre <= S.dia)
/** Precio habitual de una línea de la carta para el público, la zona y el nivel que has elegido. */
export const refPlato = (S: Estado, e: Empresa, p: Plato) => { const t = e.op.tiendas as Tienda[]; return p.p * S.macro.precios * mods(e).ref * suma(t, t => bolsillo(t.d)) / Math.max(1, t.length) }
export const costePlato = (S: Estado, e: Empresa, p: Plato) => p.c * S.macro.precios * mods(e).coste * (1 + (NIVELES[e.op.nivel].coste - 1) * (negocio(e.neg).x.nv ?? 1))
/** Cuánto pide cada cliente a estos precios: si algo es caro, lo pide menos gente. */
export const pide = (S: Estado, e: Empresa, p: Plato, precio = e.op.precios[p.id] as number) => p.q * lim((precio / refPlato(S, e, p)) ** -.85, .25, 1.6)
export const ticket = (S: Estado, e: Empresa) => suma(carta(e), p => pide(S, e, p) * e.op.precios[p.id])
export const precioRel = (S: Estado, e: Empresa) => { const c = carta(e); return suma(c, p => p.q * (e.op.precios[p.id] as number)) / suma(c, p => p.q * refPlato(S, e, p)) }
export const margenCliente = (S: Estado, e: Empresa) => suma(carta(e), p => pide(S, e, p) * (e.op.precios[p.id] / (1 + negocio(e.neg).x.iva) - costePlato(S, e, p)))
/** Calidad que recibe el cliente: producto, equipo, local cuidado y tu oficio. */
export const calidadLocal = (S: Estado, e: Empresa) => { const eq = e.plantilla.filter(p => p.puesto !== 'director'), m = eq.length ? suma(eq, p => p.prod) / eq.length : .85, sinE = Math.max(0, tiendas(S, e).length - 1 - e.plantilla.filter(p => p.puesto === 'encargado').length); return lim(NIVELES[e.op.nivel].cal + mods(e).cal + niv(e, 'producto') * 13 + (m - .9) * 24 + (e.op.interior - 50) * .14 + S.j.hab.gestion * .04 - sinE * 6, 8, 98) }
/** Personas a jornada completa trabajando, contándote a ti. */
export function manos(S: Estado, e: Empresa) {
  const x = negocio(e.neg).x, mia = horas(S, e) * animoJefe(S) / 38 * (.6 + S.j.hab.gestion / 170), a = equipo(e, x.puesto) + equipo(e, 'encargado') * 1.15, b = x.puesto2 ? equipo(e, x.puesto2) : 0, tot = a + b + mia
  return tot * (x.puesto2 && tot > .3 ? .5 + .5 * lim((b + mia * .5) / (tot * .3), 0, 1) : 1)
}
export const cabida = (S: Estado, e: Empresa) => { const x = negocio(e.neg).x, T = tiendas(S, e), H = HORARIOS[e.op.horario as 'normal']; return { aforo: suma(T, t => t.m2) * x.aforo * H.v, gente: x.solo ? 1e9 : manos(S, e) * x.atiende * 5 / 7 / H.h * (x.cuota ? 1 / x.uso * 7 / 5 : 1) } }
/** Gente nueva que entraría un día normal si eres como los demás. */
export const alcance = (S: Estado, e: Empresa) => { const x = negocio(e.neg).x; return suma(tiendas(S, e), t => (x.sinLocal ? 1 : calle(t.calle).k * pisadas(t.d)) * (t.m2 / x.m2) ** .4) * x.pasa }
export function montaLocal(S: Estado, e: Empresa, loc?: { d: string; m2: number; calle: string }) {
  const x = negocio(e.neg).x; e.op = { tiendas: [{ id: ++S.cont, d: loc?.d ?? e.distrito, m2: loc?.m2 ?? x.m2, calle: loc?.calle ?? 'barrio', abre: 0 }], precios: {}, nivel: 1, horario: 'normal', reparto: x.reparto > .3, ads: 0, clientes: 0, vis: 0, ven: 0, interior: 62, enc: Math.exp(normal(S, -.07 + S.j.hab.ventas / 1500, .24)), giros: 0, colas: 0 }; e.local = 'local'
  for (const p of x.carta as Plato[]) e.op.precios[p.id] = redondo(refPlato(S, e, p))
}
export const redondo = (v: number) => v < 4 ? Math.round(v * 20) / 20 : v < 20 ? Math.round(v * 10) / 10 : v < 120 ? Math.round(v * 2) / 2 : Math.round(v / 5) * 5
/** Un día con la persiana subida. */
export function diaLocal(S: Estado, e: Empresa) {
  const x = negocio(e.neg).x, o = e.op, M = S.macro, f = fecha(S.dia), dw = f.getUTCDay(), m = f.getUTCMonth(), k = mods(e), H = HORARIOS[o.horario as 'normal'], T = tiendas(S, e), h = horas(S, e) / 7 * animoJefe(S); if (!T.length) return
  const cal = calidadLocal(S, e), pr = precioRel(S, e), mult = compite(S, e, pr, cal) * k.af * llega(k, cal, e.marca), dem = empuje(S, e) * k.dem * Math.sqrt(k.tam), ads = publicidad(S, e), base = alcance(S, e), { aforo, gente } = cabida(S, e), cupo = Math.min(aforo, gente)
  const cl = x.cuota ? 0 : .3 * x.vuelve, ini = 1 / (1 + cl), sem = x.sem[dw] * (o.horario === 'corto' && dw === 1 ? .1 : 1), hoy = sem * x.est[m] * dem, boca = lim(e.satis / 66, .25, 1.35) * (.82 + e.marca / 170), clics = visitas(e, ads, x.cpc * 3.4 * M.ads, x.satura * T.length, k) + k.viral * (equipo(e, 'marketing') * 3 + h * .1)
  let ventas = 0, coste = 0, n = 0
  if (x.cuota) {
    const alta = poisson(S, (base * boca + clics * 1.6) * x.conv * mult * k.conv * o.enc * x.est[m] * dem * lim(1.25 - o.clientes / Math.max(1, aforo), 0, 1)), baja = poisson(S, o.clientes * x.baja / 30 / k.rep * lim(2.5 - e.satis / 46, .5, 2.6) * (1 - niv(e, 'clientes') * .25) * lim(.55 + pr * .45, .7, 1.8))
    o.clientes = Math.max(0, o.clientes + alta - baja); o.altas = (o.altas ?? 0) * (29 / 30) + alta; o.bajas = (o.bajas ?? 0) * (29 / 30) + baja; n = o.clientes * x.uso * sem; const c = carta(e)
    for (const p of c) { const u = o.clientes / 30 * (p.id === 'cuota' ? 1 : pide(S, e, p)); ventas += u * o.precios[p.id]; coste += u * costePlato(S, e, p) } o.colas += ((o.clientes > gente ? lim(o.clientes / Math.max(1, gente) - 1, 0, 1) : 0) - o.colas) * .06
  } else {
    const nuevos = (base * ini * boca * mult * k.conv * o.enc * H.v + clics * mult) * hoy, fijos = o.clientes * x.vuelve * k.rep / 30 * sem * x.est[m] * Math.min(1.2, dem) * lim(1.35 - pr * .35, .5, 1.15), quieren = poisson(S, nuevos + fijos), punta = sem ** .55, tope = Math.min(aforo * 1.25, gente * punta); n = Math.min(quieren, Math.floor(tope))
    const lleno = quieren / Math.max(1, tope), nue = n * nuevos / Math.max(.01, nuevos + fijos); o.colas += (lim((lleno - .9) * 1.6, 0, 1) - o.colas) * .06; o.clientes = Math.max(0, o.clientes + nue * .034 * lim((e.satis - 30) / 36, .1, 1.5) - o.clientes * .0036 / k.rep * lim(2.1 - e.satis / 60, .5, 2) * (1 - niv(e, 'clientes') * .25))
    for (const p of carta(e)) { const u = n * pide(S, e, p); ventas += u * o.precios[p.id]; coste += u * costePlato(S, e, p) * 1.035 }
    if (o.reparto && x.reparto) { const r = Math.min(poisson(S, base * x.reparto * .42 * mult * hoy * (.7 + e.marca / 90)), Math.max(0, gente * punta * 1.5 - n)); const t = ticket(S, e) * 1.18; o.rep = (o.rep ?? 0) * (29 / 30) + r; ventas += r * t; coste += r * suma(carta(e), p => pide(S, e, p) * costePlato(S, e, p)) * 1.18; if (r) gasta(S, e, r * (t / (1 + x.iva) * .29 + .35), 'directos') }
  }
  const neto = ventas / (1 + x.iva); if (neto > 0) { vende(S, e, neto, x.iva); gasta(S, e, coste, 'directos', x.iva ? .1 : .21); gasta(S, e, ventas * .0065, 'otros') }
  o.vis = o.vis * (29 / 30) + n / 30; o.ven = o.ven * (29 / 30) + ventas; o.interior = lim(o.interior - .018 - n / Math.max(1, aforo) * .012 + niv(e, 'marca') * .02, 12, 100)
  const obj = 25 + cal * .62 - o.colas * 34 - (pr - 1) * 16 + niv(e, 'clientes') * 10 + (o.interior - 50) * .08; e.satis += (lim(obj, 2, 98) - e.satis) * .022
  crece(e, ads * .25 * huellaMarca(e) + n * (e.satis - 50) * .012 / T.length ** .3 + h * 5 + equipo(e, 'marketing') * 80, 62); sube(S, 'gestion', h * .8); sube(S, 'ventas', h * .35)
  if (o.colas > .45 && S.dia - (S.vistos['cola' + e.id] ?? -99) > 60) { S.vistos['cola' + e.id] = S.dia; nota(S, 'mal', `${e.n} no da abasto`, gente < aforo ? 'La gente se va sin que nadie la atienda. Falta equipo.' : 'El local se queda pequeño.') }
}
/** Personas que harían falta con la gente que viene hoy. */
export const manosPide = (e: Empresa) => { const x = negocio(e.neg).x; return x.solo ? .2 : x.cuota ? e.op.clientes * x.uso / x.atiende : e.op.vis * HORARIOS[e.op.horario as 'normal'].h / (x.atiende * 5 / 7) * 1.12 }
export const costeTienda = (S: Estado, e: Empresa, t: { d: string; m2: number; calle: string }) => { const n = negocio(e.neg), P = partidasLocal(n, t); return suma(P.filter(p => !/Constituir|Colchón|Marca/.test(p.n)), p => p.e) / 1.21 * S.macro.precios }
/** Obras a la vez: una al principio, más cuando ya sois una cadena. */
export const enObras = (n: number) => 1 + Math.floor(n / 8)
export function abrirTienda(S: Estado, e: Empresa, t: { d: string; m2: number; calle: string }): string | true {
  const c = costeTienda(S, e, t), n = negocio(e.neg); if (e.forma !== 'sl') return 'Para abrir otro hace falta ser una SL.'; if ((e.op.tiendas as Tienda[]).filter(q => q.abre > S.dia).length >= enObras(e.op.tiendas.length)) return e.op.tiendas.length > 9 ? 'No dais para más obras a la vez.' : 'Ya tienes otro en obras.'; if (e.meses.length < 6) return 'Espera a que el primero lleve al menos seis meses.'; if (e.caja < c * 1.21) return `Abrirlo cuesta ${eur(c * 1.21)} y en la caja hay ${eur(Math.max(0, e.caja))}.`
  gasta(S, e, c, 'otros'); const abre = S.dia + Math.round(n.dias * .8 + 15); e.op.tiendas.push({ id: ++S.cont, ...t, abre }); nota(S, 'tuyo', `${e.n} abrirá en ${distrito(t.d).n}`, `Obras y licencias hasta dentro de ${abre - S.dia} días.`); return true
}
export function cerrarTienda(S: Estado, e: Empresa, id: number): string | true { const l = e.op.tiendas as Tienda[], t = l.find(t => t.id === id); if (!t || l.length < 2) return 'Es el único que tienes.'; gasta(S, e, rentaLocal(S, negocio(e.neg), t) * 2, 'local'); e.op.tiendas = l.filter(q => q !== t); e.op.clientes *= 1 - 1 / l.length; nota(S, 'tuyo', `${e.n} cierra el local de ${distrito(t.d).n}`); return true }
export const costeReforma = (S: Estado, e: Empresa) => suma(e.op.tiendas as Tienda[], t => t.m2) * negocio(e.neg).x.obra * .22 * S.macro.precios
export function reformaLocal(S: Estado, e: Empresa): string | true { const c = costeReforma(S, e); if (e.caja < c * 1.21) return `Cuesta ${eur(c * 1.21)} y la caja no llega.`; if (e.op.interior > 88) return 'El local ya está impecable.'; gasta(S, e, c, 'otros'); e.op.interior = lim(e.op.interior + 28, 0, 100); return true }
