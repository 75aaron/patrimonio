import { loQueVe } from './holding.ts'
import type { Empresa, Estado } from './tipos.ts'
import { costeFase, cubierta, faseDe, ind, rentaUnidad, unidades } from './industria.ts'
import { eur, suma } from './base.ts'
import { PROV, encajeVisible, gastoFijo } from './empresa.ts'
import { enCurso, mesa, nota100 } from './mesa.ts'
import { cabida, manos, manosPide, margenCliente, precioRel } from './local.ts'
const n1 = (v: number) => v.toFixed(1).replace('.', ',')
import { negocio } from '../datos/negocios.ts'
/** En una casa de inversión lo urgente es otra cosa: informes listos, encargos y dinero parado. */
function consejoFondo(S: Estado, e: Empresa): { x: string; t?: string; mal?: boolean } | null {
  const m = mesa(e), l = m.tratos.find(t => t.inf?.v === 'bien' && !t.inf.pega), of = m.enc.filter(x => !x.si), h = S.j.horas[e.id] ?? 0, meses = e.caja / Math.max(300, gastoFijo(S, e)), vivas = m.pos.some(p => p.ok === 'viva')
  if (h < 3 && !e.plantilla.length) return { x: 'Nadie trabaja aquí. Ponte horas o contrata a alguien.', t: 'equipo', mal: true }; if (!e.plan) return null
  if (l) return { x: `El informe de ${l.n} sale bien. Quedan ${Math.max(1, l.vence - S.dia)} días para invertir.`, t: 'dia:ops' }
  if (of.length && enCurso(e) < 2) return { x: meses < 9 ? `Queda dinero para ${Math.max(1, Math.round(meses))} meses y hay ${of.length === 1 ? 'un encargo' : `${of.length} encargos`} esperando respuesta.` : 'Hay encargos esperando respuesta: pagan las nóminas mientras la casa crece.', t: 'dia:enc', mal: meses < 5 }
  if (meses < 5) return null; if (!vivas && !m.tratos.some(t => t.he !== undefined)) return { x: 'El dinero está parado. Pide que estudien una de las oportunidades o compra algo en bolsa.', t: 'dia:ops' }
  if (e.estado === 'activa' && !m.fondos.length && nota100(S, e) > 24 && e.plantilla.some(p => p.puesto === 'analista')) return { x: 'Ya tenéis algo de historia que enseñar. Es buen momento para lanzar vuestro primer fondo.', t: 'dia:fondos' }
  return null
}
/** Lo más urgente de una empresa, dicho como lo diría alguien con experiencia. `t`: pestaña donde se arregla. */
export function consejo(S: Estado, e: Empresa): { x: string; t?: string; mal?: boolean } | null {
  if (e.modelo === 'fondo' && e.caja >= 0 && (e.estado === 'tramite' || e.estado === 'activa')) { const c = consejoFondo(S, e); if (c) return c }
  if (e.estado === 'tramite' || e.caja < 0) return null
  if (e.hold) { const v = loQueVe(S, e)[0]; return v ? { x: `${v.t}. ${v.x}` } : null }
  const o = e.op, ult = e.meses.slice(-3).filter(m => m.neto < 0), gasto = ult.length ? -suma(ult, m => m.neto) / ult.length : 0, horas = S.j.horas[e.id] ?? 0, meses = gasto ? e.caja / gasto : 99
  if (!e.delega && horas < 3 && !e.plantilla.length) return { x: 'Nadie trabaja aquí. Ponte horas o contrata a alguien.', t: 'equipo', mal: true }
  if (ult.length && ult.length === Math.min(3, e.meses.length) && meses < 3 && S.dia - e.abre > 25) return { x: `Pierdes unos ${eur(gasto)} al mes y queda dinero para ${meses < 1 ? 'menos de un mes' : meses < 2 ? 'un mes' : 'dos meses'}. Mete dinero, pide un préstamo o recorta gastos.`, t: 'cuentas', mal: true }
  if (!e.plan && e.modelo !== 'participada') return { x: 'Todavía no has decidido a qué se dedica ni para quién es. Hazlo ahora: no cuesta nada.', t: 'plan' }
  if (e.modelo === 'producto') {
    const dd = o.ped30 * negocio(e.neg)!.x.uds / 30, cam = suma(o.pedidos, (p: any) => p.u), plazo = PROV[o.prov]?.dias ?? 40, x = negocio(e.neg)!.x
    if (o.bajo && o.stock < 2 && !cam) { if (horas < 6 && !o.ads) return { x: 'Sin dinero, tus horas son la publicidad. Dedica tiempo a hacer vídeos y a contestar mensajes.', t: 'equipo' }; if (o.ped30 > 22 && e.caja > x.coste.local * 75) return { x: `Con ${Math.round(o.ped30)} pedidos al mes ya compensa fabricar: ganarías ${eur((x.coste.bajo - x.coste.local) * S.macro.precios, 2)} más por unidad y llegaría antes.`, t: 'dia' }; if (o.web < 45 && e.caja > 1700) return { x: 'Mucha gente entra en la tienda y se va. Mejorarla sube las ventas sin gastar más en anuncios.', t: 'dia' } }
    else {
    if (o.stock < 1 && !cam) return { x: 'No te queda nada que vender. Encarga producción.', t: 'dia', mal: true }
    if (o.stock >= 1 && !o.ads && o.ped30 < 20) return { x: 'Tienes género, pero nadie te conoce. Prueba con 15 o 20 € de publicidad al día durante un mes y mira si gusta.', t: 'dia' }
    if (dd > .5 && !cam && !o.auto && o.stock / dd < plazo + 10) return { x: `Al ritmo de hoy te quedan ${Math.round(o.stock / dd)} días de existencias y reponer tarda ${plazo}. Haz el pedido ya.`, t: 'dia', mal: true }
    if (o.web < 40) return { x: 'Mucha gente entra en la tienda y se va. Mejorarla sube las ventas sin gastar más en anuncios.', t: 'dia' }
    }
  }
  if (e.modelo === 'local') {
    const x = negocio(e.neg)!.x, nec = manosPide(e), hay = manos(S, e), { aforo, gente } = cabida(S, e), rel = precioRel(S, e), mc = margenCliente(S, e)
    if (x.titulo && !e.plantilla.some(p => p.puesto === x.puesto)) return { x: 'Sin nadie titulado no puedes atender.', t: 'equipo', mal: true }
    if (hay < nec * .8) return { x: `Se necesita el trabajo de ${n1(nec)} personas y sois ${n1(hay)}. Se están yendo clientes: contrata o recorta el horario.`, t: 'equipo', mal: true }
    if (mc < 0) return { x: 'Pierdes dinero con cada cliente. Sube precios o baja la calidad del producto.', t: 'dia', mal: true }
    if (o.colas > .3 && gente >= aforo * .95) return { x: 'Te quedas pequeño: hay cola casi todos los días. Sube precios un poco o abre otro local.', t: 'oficina' }
    if (hay > nec * 1.7 && e.plantilla.length > 1 && gasto) return { x: `Hay más manos que trabajo: sois ${n1(hay)} y bastaría con ${n1(nec)}.`, t: 'equipo' }
    if (rel > 1.18 && e.satis < 62) return { x: `Cobras un ${Math.round((rel - 1) * 100)} % más que los demás sin dar más. Baja precios o sube la calidad.`, t: 'dia' }
    if (o.interior < 40) return { x: 'El local está viejo y se nota al entrar. Una reforma ligera atrae a más gente.', t: 'dia' }
    if (gasto && !o.ads && S.dia - e.abre < 400) return { x: 'Aún te conoce poca gente en el barrio. Prueba con 10 € al día en mapas y redes.', t: 'dia' }
  }
  if (e.modelo === 'industria') {
    const U = unidades(e), x = ind(e), f = faseDe(e)
    if (f && !o.f) return { x: e.caja > costeFase(S, e) ? `Toca la siguiente prueba: ${f.n[0].toLowerCase()}${f.n.slice(1)}. Cuesta ${eur(costeFase(S, e))}.` : `La siguiente prueba cuesta ${eur(costeFase(S, e))} y en la caja hay ${eur(e.caja)}. Busca inversores o mete dinero.`, t: 'dia', mal: e.caja < costeFase(S, e) }
    if (f) return null; if (!U && !o.ped.length) return { x: `Todavía no tenéis ${x.u[1]}. Sin eso no se vende nada.`, t: 'dia' }
    if (U && cubierta(e) < .85) return { x: `Falta gente: solo podéis usar el ${Math.round(cubierta(e) * 100)} % de lo que tenéis.`, t: 'equipo', mal: true }
    if (U && o.occ < x.occ * .72 && S.dia - e.abre > 200) return { x: 'Sobra sitio. Baja el precio, gasta más en publicidad o reduce el tamaño.', t: 'dia', mal: gasto > 0 }
    if (U && !gasto && o.occ > x.occ * .97 && !o.ped.length && rentaUnidad(S, e) > 0) return { x: `Vais llenos y cada ${x.u[0]} deja unos ${eur(rentaUnidad(S, e))} al mes. Es buen momento para crecer.`, t: 'dia' }
  }
  if (e.modelo === 'saas') { if (o.fase === 'desarrollo') return horas < 15 && !e.plantilla.some(p => p.puesto === 'programador') ? { x: 'El producto avanza muy despacio. Dale más horas o contrata a alguien que programe.', t: 'equipo' } : null; if (!o.ads && o.clientes < 30) return { x: 'El producto ya funciona. Ahora hacen falta clientes: céntrate en vender o prueba con anuncios.', t: 'dia' } }
  if (e.modelo === 'servicios') { const p = o.proy as any[]; if (!p.length) return { x: e.alta === false ? 'Busca el primer encargo: dedica horas, baja algo el precio y amplía contactos en Vida.' : 'No tienes encargos. Más horas, un precio algo más bajo o unos anuncios traen los primeros.', t: 'dia' }; if (p.filter(q => S.dia > q.fin).length > 1) return { x: 'Llegas tarde a varias entregas y eso cuesta fama. Contrata, subcontrata o acepta menos trabajo.', t: 'equipo', mal: true } }
  const k = e.modelo === 'producto' || e.modelo === 'saas' ? encajeVisible(e) : null
  if (k && k.k < 1) return { x: 'La idea no termina de gustar. Más publicidad no lo arregla: cambia de enfoque.', t: 'dia', mal: true }
  if (S.j.energia < 28 && !e.delega) return { x: 'Estás al límite. Baja horas o contrata antes de que tengas que parar.', t: 'equipo', mal: true }
  if (e.satis < 45) return { x: 'Los clientes no están contentos y lo van contando. Mejora la calidad o la atención.', t: 'equipo', mal: true }
  return null
}
