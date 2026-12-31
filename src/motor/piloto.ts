import { cuantos, gente } from './gente.ts'
import { persDe } from './personas.ts'
import type { Empresa, Estado } from './tipos.ts'
import { empresaDe, entre, lim, prob, suma } from './base.ts'
import { apretado, candidatos, necesaria, horas, contratar as contratar0, costeMensual, costeUnidad, despedir, equipo, pedirStock, PROV } from './empresa.ts'
import { negocio } from '../datos/negocios.ts'
import { anunciar, costeObra, reformar } from './inmo.ts'
import { rentaPiso, valorPiso } from './valor.ts'
import { comprar, valorCartera, vender } from './bolsa.ts'
import { valorFondo } from './fondo.ts'
import { gestores, pautaDe } from './libros.ts'
import { MUEBLES } from '../datos/marcas.ts'
import { mods, refPrecio } from './plan.ts'
import { costeBajo, pasarASL } from './empresa.ts'
import { mudar } from './acciones.ts'
import { pilotaMesa } from './mesa.ts'
import { pilotaIndustria } from './industria.ts'
import { abrirTienda, cabida, carta, enObras, costeReforma, costeTienda, manos, manosPide, redondo, refPlato, reformaLocal, tiendas } from './local.ts'
/** De quien se puede prescindir: nunca de quien dirige. */
const sobra = (e: Empresa) => e.plantilla.filter(p => p.puesto !== 'director' && !p.socio).sort((a, b) => a.prod - b.prod)[0]
/** Lo que hace una directora o un director cuando le delegas la empresa. c = competencia (0,4 a 1,6). */
export function pilota(S: Estado, e: Empresa, c: number) {
  const auto = persDe(e).contrata, contratar = auto ? () => { /* de eso ya se ocupa Recursos humanos */ } : contratar0
  const o = e.op, n = negocio(e.neg), x = n?.x, u = e.meses.slice(-3), ben = u.length ? suma(u, m => m.neto - (m.ln ?? 0)) / u.length : 0, fijo = costeMensual(e) + 400, meses = e.caja / Math.max(300, fijo)
  const mejorDe = (puesto: string) => { const l = candidatos(S, e, puesto); return l.sort((a, b) => b.cv * 40000 - b.sueldo * (1.3 - c * .3) - (a.cv * 40000 - a.sueldo * (1.3 - c * .3)))[0] }
  if (e.modelo !== 'local' && e.plantilla.length + 1 > 1 && apretado(e) < 1 && !persDe(e).oficina) { const sig = e.local === 'casa' ? 'coworking' : e.local === 'coworking' ? 'estudio' : e.local === 'estudio' ? 'planta' : 'sede'; if (meses > 2 && !e.mudanza) mudar(S, e, sig) }
  // con dinero parado y años por delante, invertir en hacerse un nombre sale a cuenta
  const rica = c > .7 && meses > 18 ? Math.max(0, e.caja - fijo * 18) : 0
  if (rica > 3e4 && ['producto', 'saas', 'local', 'servicios'].includes(e.modelo) && !(e.modelo === 'saas' && o.fase === 'desarrollo')) { const t = lim(rica / 60, 0, 1500 + Math.max(0, suma(u, m => m.ventas) / Math.max(1, u.length)) * .16), A = (e.areas ??= {}), hoy = suma(Object.values(A), v => v ?? 0); if (hoy < t * .7) for (const k of ['producto', 'clientes', 'marca'] as const) A[k] = Math.max(A[k] ?? 0, Math.round(t / 3 / 50) * 50) }
  if (e.modelo === 'producto') {
    const dd = Math.max(o.ped30 * x.uds / 30, .25), lead = PROV[o.prov].dias, cam = suma(o.pedidos, (p: any) => p.u); const rot = (o.stock + cam) / dd
    const margen = o.precio / (1 + x.iva) * x.uds - (o.bajo && o.stock < 2 ? costeBajo(S, e) : o.coste || x.coste.portugal * mods(e).coste) * x.uds - x.envio, cac = x.cpc * S.macro.ads / Math.max(.004, x.cvr * .85), sano = margen * (1 + x.repite * 7 * c) / cac
    o.ads = o.stock < 5 && !o.bajo ? 0 : Math.round(lim(Math.max(6, dd / x.uds * margen * .42) * lim(sano, .3, 1.5) * entre(S, .85, 1.15), 0, Math.max(0, e.caja) / 85)); if (rica > 3e4 && sano > 1.05 && o.stock > 40) o.ads = Math.max(o.ads, Math.round(lim(rica / 900, 0, 60 + dd / x.uds * margen * 1.1)))
    if (rot < lead + 26 / c && !(o.bajo && (o.ped30 < 22 || e.caja < 1500))) { const prov = c > .9 && dd * 75 > 500 && x.coste.china < x.coste.portugal * .8 && x.devol < .1 ? 'china' : dd * 60 >= 150 ? 'portugal' : 'local'; let q = Math.round(Math.max(PROV[prov].min, dd * lim(entre(S, 60, 95) / Math.sqrt(c), 45, 120))); const cu = costeUnidad(S, e, prov, q) * 1.21; if (q * cu > e.caja * .75) q = Math.floor(e.caja * .75 / cu); if (q >= PROV[prov].min) pedirStock(S, e, prov, q); else if (e.caja * .8 / (costeUnidad(S, e, 'local', 60) * 1.21) >= 50) pedirStock(S, e, 'local', Math.min(q > 50 ? q : 60, Math.floor(e.caja * .8 / (costeUnidad(S, e, 'local', 60) * 1.21)))) }
    o.precio = Math.round(refPrecio(S, e) * (c > .8 ? 1 + Math.min(.12, e.marca / 700) : entre(S, .88, 1.08)) * 2) / 2
    if (o.ped30 > 240 && !o.tresPL && !e.plantilla.some(p => p.puesto === 'almacen')) o.tresPL = true
    if (o.web < 62 && e.caja > 9000) { e.caja -= 1500; e.mes.otros += 1240; e.ivaSop += 260; o.web += 14 }
    const nec = necesaria(S, e) - horas(S, e) / 38 - gente(e); if (nec > .5 / c && meses > 2.5) contratar(S, e, mejorDe(e.plantilla.length % 2 ? 'soporte' : 'marketing')); else if (nec < -1.6 && ben < 0 && sobra(e)) despedir(S, e, sobra(e)!.id)
  } else if (e.modelo === 'saas') {
    const mrr = o.clientes * o.precio, dev = cuantos(e, 'programador'), arpu = o.precio * x.margen, ltv = arpu / x.churn, cac = x.cpl * S.macro.ads / (x.conv * .85)
    o.ads = o.fase === 'lanzado' ? Math.round(lim(Math.max(8, mrr * .22 / 30) * lim(ltv / cac / 2.2, .2, 1.8) * (e.ultRonda ? 1.7 : 1), 0, Math.max(0, e.caja) / 170)) : 0; o.foco = o.calidad < 62 ? 'producto' : 'ventas'
    if (meses > 11 && dev < 1 + mrr / 9000 + (e.ultRonda ? 2 : 0) && e.caja > 42000) contratar(S, e, mejorDe('programador'))
    if (x.ventas && mrr > 6000 && meses > 9 && cuantos(e, 'comercial') < mrr / 11000) contratar(S, e, mejorDe('comercial'))
    if (necesaria(S, e) > gente(e) + 1.6 && meses > 6) contratar(S, e, mejorDe('soporte')); if (meses < 5 && ben < -2000 && sobra(e)) despedir(S, e, sobra(e)!.id)
    if (o.fase === 'lanzado' && !o.ronda && (meses < 9 || ben < 0) && o.rondas < 4 && prob(S, .16 * c)) { if (e.forma !== 'sl') pasarASL(S, e); if (e.forma === 'sl') o.ronda = { meses: 4 } }
  } else if (e.modelo === 'servicios') {
    const pend = suma(o.proy, (p: any) => p.hrs - p.hec), nof = cuantos(e, x.puesto), sem = pend / Math.max(18, 20 + nof * x.util); o.tarifa = +lim(.9 + o.fama / 190 + (sem > 7 ? .1 : sem < 2 ? -.09 : 0) * c, .75, 1.6).toFixed(2); o.max = c > .8 ? 9 : 14
    if (sem > 6 && meses > 4 && ben > 500 && u.length > 2 && ben > (e.plantilla.length ? 1200 : 700)) contratar(S, e, mejorDe(x.puesto)); else if (sem < 1.6 && nof > 0 && ben < -1500 && u.length > 2) despedir(S, e, e.plantilla.filter(p => p.puesto === x.puesto).sort((a, b) => a.prod - b.prod)[0].id)
    o.ads = sem < 4 ? Math.round(lim(e.caja / 900, 0, 60)) : 0; if (nof > 6 && ben > 7000 && !e.plantilla.some(p => p.puesto === 'comercial')) contratar(S, e, mejorDe('comercial'))
  } else if (e.modelo === 'local') {
    const nec = manosPide(e) * (1.04 + .12 * c), hay = manos(S, e), T = tiendas(S, e), { aforo, gente } = cabida(S, e), v3 = u.length ? suma(u, m => m.ventas) / u.length : 0, cuentaP = (p: string) => e.plantilla.filter(q => q.puesto === p).length
    if (T.length > 1 && cuentaP('encargado') < T.length - 1 && meses > 2) contratar(S, e, mejorDe('encargado'))
    else if ((hay < nec || o.colas > .2 && gente < aforo * .95) && meses > 1.2) contratar(S, e, mejorDe(x.puesto2 && cuentaP(x.puesto2) < cuentaP(x.puesto) * .45 + .3 ? x.puesto2 : x.puesto))
    else if (hay > nec * 1.55 + .6 && ben < 0 && u.length > 1 && e.plantilla.length > 1) despedir(S, e, [...e.plantilla].filter(p => p.puesto !== 'director' && p.puesto !== 'encargado').sort((a, b) => a.prod - b.prod)[0]?.id)
    const f = 1 + lim((e.satis - 58) / 300, -.06, .09) * c + (o.colas > .3 && gente > aforo ? .05 : 0); for (const p of carta(e)) o.precios[p.id] = redondo(refPlato(S, e, p) * f)
    o.nivel = c > .75 ? 2 : 1; o.ads = o.colas > .3 ? 0 : Math.round(lim(v3 * .035 / 30, rica > 3e4 ? Math.min(45 * T.length, rica / 1500) : 5, Math.max(0, e.caja) / 110)); if (o.interior < 46 && e.caja > costeReforma(S, e) * 2) reformaLocal(S, e)
    if (!o.unico && c > .8 && ben > 3200 && u.length > 2 && e.meses.length > 11 && o.tiendas.length - T.length < enObras(o.tiendas.length) && e.satis > 55) { const t = { d: ['gr', 'ei', 'mt', 'sg', 'lc', 'sm', 'hg', 'sa', 'nb', 'cv'][o.tiendas.length % 10], m2: x.m2, calle: 'barrio' }; if (e.caja > costeTienda(S, e, t) * 1.21 + fijo * 2.5) { if (e.forma !== 'sl') pasarASL(S, e); abrirTienda(S, e, t) } }
  } else if (e.modelo === 'industria') pilotaIndustria(S, e, c)
  else if (e.modelo === 'inmo') for (const i of S.inmuebles.filter(i => i.de === e.id)) { if (i.uso !== 'vacio') continue; if (i.estado < .55 && e.caja > costeObra(S, i, 'integral') * .7) reformar(S, i, 'integral'); else if (!i.anuncio) { if (e.neg === 'flip') anunciar(S, i, 'venta', Math.round(valorPiso(S, i) * 1.03 / 1000) * 1000); else anunciar(S, i, 'alquiler', Math.round(rentaPiso(S, i))) } }
  else if (e.modelo === 'fondo') { const solo = pautaDe(e).on && gestores(e).length > 0; if (!solo) pilotaMesa(S, e, c); else pilotaMesa(S, e, c, true); if (solo) return; const propio = e.caja - fijo * 9; if (propio > 40000 && valorCartera(S, e.id + ':p') < e.caja) comprar(S, e.id + ':p', 'IWDA', propio * .25); if (e.estado !== 'activa') return; const lib = o.caja - valorFondo(S, e) * .04; if (lib > 2000) comprar(S, e.id, 'IWDA', lib) }
}
/** Pone la mejor versión que cabe en el presupuesto de cada hueco de la oficina. */
export function amuebla(S: Estado, e: Empresa, presupuesto: number) { for (const h of ['silla', 'mesa', 'luz', 'pared', 'cafe', 'planta'] as const) { const m = MUEBLES.filter(m => m.hueco === h && m.e <= presupuesto / 5).pop(); if (m && e.caja > m.e * 1.21 && m.img > (MUEBLES.find(q => q.id === e.decor[h])?.img ?? 0)) { e.caja -= m.e * 1.21; e.mes.otros += m.e; e.ivaSop += m.e * .21; e.decor[h] = m.id } } }
