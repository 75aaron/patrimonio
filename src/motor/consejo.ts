import type { Empresa, Estado } from './tipos.ts'
import { eur, suma } from './base.ts'
import { PROV, encajeVisible } from './empresa.ts'
import { negocio } from '../datos/negocios.ts'
/** Lo más urgente de una empresa, dicho como lo diría alguien con experiencia. `t`: pestaña donde se arregla. */
export function consejo(S: Estado, e: Empresa): { x: string; t?: string; mal?: boolean } | null {
  if (e.estado === 'tramite' || e.caja < 0) return null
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
  if (e.modelo === 'saas') { if (o.fase === 'desarrollo') return horas < 15 && !e.plantilla.some(p => p.puesto === 'programador') ? { x: 'El producto avanza muy despacio. Dale más horas o contrata a alguien que programe.', t: 'equipo' } : null; if (!o.ads && o.clientes < 30) return { x: 'El producto ya funciona. Ahora hacen falta clientes: céntrate en vender o prueba con anuncios.', t: 'dia' } }
  if (e.modelo === 'servicios') { const p = o.proy as any[]; if (!p.length) return { x: e.alta === false ? 'Busca el primer encargo: dedica horas, baja algo el precio y amplía contactos en Vida.' : 'No tienes encargos. Más horas, un precio algo más bajo o unos anuncios traen los primeros.', t: 'dia' }; if (p.filter(q => S.dia > q.fin).length > 1) return { x: 'Llegas tarde a varias entregas y eso cuesta fama. Contrata, subcontrata o acepta menos trabajo.', t: 'equipo', mal: true } }
  const k = e.modelo === 'producto' || e.modelo === 'saas' ? encajeVisible(e) : null
  if (k && k.k < 1) return { x: 'La idea no termina de gustar. Más publicidad no lo arregla: cambia de enfoque.', t: 'dia', mal: true }
  if (S.j.energia < 28 && !e.delega) return { x: 'Estás al límite. Baja horas o contrata antes de que tengas que parar.', t: 'equipo', mal: true }
  if (e.satis < 45) return { x: 'Los clientes no están contentos y lo van contando. Mejora la calidad o la atención.', t: 'equipo', mal: true }
  return null
}
