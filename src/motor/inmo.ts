import type { Cuenta, Empresa, Estado, Inmueble, Oportunidad, Promocion } from './tipos.ts'
import { elige, empresaDe, entre, entero, eur, id, lim, normal, nota, prob, suma, viva } from './base.ts'
import { DISTRITOS, DESCUENTO_CIERRE, REFORMA_M2, OBRA_NUEVA_M2, distrito } from '../datos/barcelona.ts'
import { AJD_OBRA_NUEVA, itp } from '../datos/fiscal.ts'
import { gasta } from './empresa.ts'
import { hipoteca } from './banco.ts'
import { rentaPiso, valorPiso } from './valor.ts'
import { cuotaPrestamo } from './base.ts'
import { mods } from './plan.ts'
import { TIPOS, modoAlq, tipoInm, type TipoInm } from '../datos/inmuebles.ts'
import { tiene } from './servicio.ts'
const caja = (S: Estado, de: Cuenta) => de === 'personal' ? S.j.efectivo : empresaDe(S, de)!.caja
export const mueve = (S: Estado, de: Cuenta, v: number, c: 'otros' | 'local' | 'intereses' = 'otros', contable = true) => { if (de === 'personal') S.j.efectivo += v; else { const e = empresaDe(S, de)!; e.caja += v; if (contable) { if (v < 0) e.mes[c] -= v; else e.mes.ventas += v } } }
const jitter = (S: Estado, d: string): [number, number] => { const c = distrito(d).c; return [Math.round(c[0] + normal(S, 0, 420)), Math.round(c[1] + normal(S, 0, 420))] }
const ESTADO_MOT = ['Anuncio de portal.', 'Lo enseña una agencia del barrio.', 'Particular, sin prisa.', 'Ya ha habido tres visitas hoy.']
/** Un inmueble de un tipo y un distrito concretos, a la venta. */
export function generaInmueble(S: Estado, tipo: TipoInm = 'piso', dis?: string, subasta = false): Oportunidad {
  const t = tipoInm(tipo), caros = S.etapa >= 3, D = (caros || dis ? DISTRITOS : DISTRITOS.filter(x => x.venta < 6000 || prob(S, .35))).filter(d => dis ? d.id === dis : !t.ds || t.ds.includes(d.id)), d = D.length ? elige(S, D) : distrito(dis ?? t.ds?.[0] ?? 'ei'), [m0, m1] = t.m
  const m2 = Math.round(tipo === 'piso' ? prob(S, .7) ? entre(S, 38, 85) : entre(S, 85, caros ? 240 : 130) : m0 + (m1 - m0) * entre(S, 0, 1) ** (caros ? 1.2 : 1.8)), estado = lim(entre(S, .05, 1), 0, 1), ajuste = +(entre(S, .9, 1.12)).toFixed(3)
  const v = valorPiso(S, { distrito: d.id, m2, estado, ajuste, tipo }), urg = prob(S, .22), pr = v < 6e4 ? 500 : 1000, pide = Math.round(v * (subasta ? entre(S, .58, .78) : urg ? entre(S, .86, .96) : entre(S, .99, 1.16)) / pr) * pr, sol = jitter(S, d.id), n = entero(S, 3, 380)
  const mot = subasta ? 'Subasta judicial. Sin visita, sin hipoteca y puede haber ocupantes.' : urg ? elige(S, t.vive ? ['Herencia: los hermanos quieren vender ya.', 'El dueño se muda en un mes.', 'Divorcio: aceptan negociar.', 'Un fondo cierra el año y suelta cartera.'] : ['La empresa que lo usaba ha cerrado.', 'Un banco quiere quitárselo de encima.', 'Jubilación: no hay quien siga.', 'Un fondo cierra el año y suelta cartera.']) : elige(S, ESTADO_MOT)
  return { id: id(S, 'o'), tipo: subasta ? 'subasta' : 'piso', t: `${elige(S, d.calles)}, ${n}`, txt: mot, vence: S.dia + (subasta ? entero(S, 9, 20) : Math.round(entre(S, 6, 44) * (pide < v * .97 ? .45 : 1) / Math.max(.4, S.macro.liquidez) * (t.sale < .6 ? 1.6 : 1))), dat: { m2, estado, ajuste, pide, sol, desc: urg ? .06 : .035, regateado: false, ...(tipo === 'piso' ? {} : { tipo }) }, distrito: d.id }
}
export function generaPiso(S: Estado, subasta = false): Oportunidad { const L = TIPOS.filter(t => S.etapa >= t.min && (!subasta || t.peso > 1.5)), tot = suma(L, t => t.peso); let q = entre(S, 0, tot), t = L[0]; for (const x of L) if ((q -= x.peso) <= 0) { t = x; break } return generaInmueble(S, t.id, undefined, subasta) }
/** Hipoteca para comprar esto: cada tipo tiene su tope y lo pequeño no se hipoteca. */
export function hipotecaDe(S: Estado, de: Cuenta, o: Oportunidad, hogar = false) { const t = tipoInm(o.dat.tipo), h = hipoteca(S, de, o.dat.pide, hogar ? 'hogar' : 'inversion', rentaPiso(S, { ...o.dat, distrito: o.distrito! })); if (!t.ltv || o.dat.pide < 38000) return { ...h, no: 'Por tan poco dinero no hacen hipotecas.' }; if (t.ltv < 1) { const k = t.ltv; h.presta *= k; h.cuota *= k; h.entrada = o.dat.pide - h.presta } return h }
export const pisosDe = (S: Estado) => suma(S.inmuebles.filter(i => i.de === 'personal' || (empresaDe(S, i.de)?.pct ?? 0) > .5), () => 1)
export function gastosCompra(S: Estado, precio: number) { return itp(precio, pisosDe(S) >= 5) + 1150 + precio * .0028 + 420 }
export function regatear(S: Estado, o: Oportunidad) { if (o.dat.regateado) return ''; o.dat.regateado = true; const f = o.dat.desc + S.j.hab.ventas / 1400 + (1 - S.macro.liquidez) * .08; if (prob(S, .16)) { o.vence = S.dia; return 'El vendedor se ofende y retira la oferta.' } if (prob(S, .3)) return 'No bajan ni un euro.'; const b = Math.round(o.dat.pide * entre(S, .35, 1) * f / 500) * 500; o.dat.pide -= b; return `Aceptan bajar ${eur(b)}.` }
export function comprarPiso(S: Estado, de: Cuenta, o: Oportunidad, conHipoteca: boolean, hogar = false): string {
  const p = o.dat.pide, g = gastosCompra(S, p), t = tipoInm(o.dat.tipo); if (hogar && !t.vive) return `Nadie puede vivir en ${t.un}.`
  if (o.tipo === 'subasta') conHipoteca = false
  const h = conHipoteca ? hipotecaDe(S, de, o, hogar) : null; if (h?.no) return h.no
  const pone = (h ? h.entrada : p) + g; if (caja(S, de) < pone) return `Necesitas ${eur(pone)} y no los tienes en esa cuenta.`
  mueve(S, de, -pone, 'otros', false); const k: Inmueble = { id: id(S, 'i'), de, dir: o.t, distrito: o.distrito!, m2: o.dat.m2, estado: o.dat.estado, compra: p, gastos: g, dia: S.dia, ajuste: o.dat.ajuste, sol: o.dat.sol, uso: hogar ? 'vivienda' : 'vacio', renta: 0, ...(o.dat.tipo ? { tipo: o.dat.tipo } : {}) }
  if (o.tipo === 'subasta' && prob(S, .33)) { k.impago = S.dia + entero(S, 150, 420); nota(S, 'mal', `${k.dir} está ocupado`, 'Tendrás que esperar al desahucio para usarlo.') }
  S.inmuebles.push(k); if (h) S.prestamos.push({ id: id(S, 'p'), a: de, n: `Hipoteca de ${k.dir}`, pend: h.presta, ini: h.presta, tin: h.tin / 100, cuota: h.cuota, meses: h.meses, aval: true, inm: k.id, impagos: 0 })
  if (hogar) { S.j.hogar = 'propio'; S.j.hogarPropio = k.id } S.ops = S.ops.filter(x => x !== o); S.j.red = lim(S.j.red + .5, 0, 100)
  nota(S, 'tuyo', `Compras ${k.dir}`, `${t.n}, ${k.m2} m² en ${distrito(k.distrito).n} por ${eur(p)}, más ${eur(g)} de impuestos y gastos.`); S.logros.includes('piso') || S.logros.push('piso'); return ''
}
/** A quién se lo alquilas o vendes cambia el precio que se acepta y lo que tarda. */
const planDe = (S: Estado, de: Cuenta) => de === 'personal' ? null : (e => e?.plan ? mods(e) : null)(empresaDe(S, de))
export const refRenta = (S: Estado, i: Inmueble) => { const k = planDe(S, i.de); return Math.round(rentaPiso(S, i) * (tipoInm(i.tipo).vive ? modoAlq(i.modo).k : 1) * (k ? k.ref * (.88 + .12 * k.af) : 1)) }
export const refVenta = (S: Estado, i: Inmueble) => { const k = planDe(S, i.de); return valorPiso(S, i) * (k ? k.ref * (.94 + .06 * k.af) : 1) }
export const costeObra = (S: Estado, i: Inmueble, n: 'lavado' | 'integral' | 'lujo') => i.m2 * tipoInm(i.tipo).obra * REFORMA_M2[n] * S.macro.precios * S.macro.obra * (activaReformas(S) ? .84 : 1)
const activaReformas = (S: Estado) => S.empresas.some(e => e.neg === 'reformas' && e.estado === 'activa' && e.pct > .5)
export function reformar(S: Estado, i: Inmueble, n: 'lavado' | 'integral' | 'lujo') {
  if (i.uso === 'alquilado' || i.uso === 'obra' || i.uso === 'propio' || (i.impago ?? 0) > S.dia) return false; const c = costeObra(S, i, n); if (caja(S, i.de) < c * .5) return false
  const dias = Math.round((n === 'lavado' ? 28 : 75 + i.m2 * .7) * entre(S, .95, prob(S, .3) ? 1.8 : 1.2)); i.uso = 'obra'; i.anuncio = undefined; i.obra = { fin: S.dia + dias, nivel: n, coste: c }; mueve(S, i.de, -c * .5, 'otros', false); i.gastos += c * .5; return true
}
export const anunciar = (S: Estado, i: Inmueble, tipo: 'venta' | 'alquiler', precio: number) => { if (i.uso === 'obra' || i.uso === 'propio' || i.uso === 'alquilado' && tipo === 'alquiler' || (i.impago ?? 0) > S.dia) return false; i.anuncio = { tipo, precio, desde: S.dia }; return true }
function venderPiso(S: Estado, i: Inmueble, precio: number) {
  const h = S.prestamos.find(p => p.inm === i.id), com = precio * .036, plus = Math.max(0, precio - i.compra) * .012 + 350, neto = precio - com - plus, gan = precio - com - plus - i.compra - i.gastos
  if (h) { S.prestamos = S.prestamos.filter(p => p !== h) } mueve(S, i.de, neto - (h ? h.pend * 1.004 : 0), 'otros', false)
  if (i.de === 'personal') S.j.fisc.ahorro += gan; else { const e = empresaDe(S, i.de)!; e.mes.ventas += Math.max(0, gan); e.mes.otros += Math.max(0, -gan) }
  if (S.j.hogarPropio === i.id) { S.j.hogarPropio = undefined; S.j.hogar = 'habitacion' } S.inmuebles = S.inmuebles.filter(x => x !== i); nota(S, gan >= 0 ? 'bien' : 'mal', `Vendes ${i.dir} por ${eur(precio)}`, `${gan >= 0 ? 'Ganas' : 'Pierdes'} ${eur(Math.abs(gan))} después de gastos y antes de impuestos.`); if (gan > 0) S.j.prestigio = lim(S.j.prestigio + .8, 0, 100)
}
export function diaInmuebles(S: Estado) {
  for (const i of [...S.inmuebles]) {
    if (i.obra && S.dia >= i.obra.fin) { const extra = i.obra.coste * (.5 + (prob(S, .34) ? entre(S, .05, .3) : 0)); mueve(S, i.de, -extra, 'otros', false); i.gastos += extra; i.estado = Math.max(i.estado, i.obra.nivel === 'lavado' ? Math.min(.62, i.estado + .25) : i.obra.nivel === 'integral' ? .93 : 1.12); if (i.obra.nivel === 'lujo') i.ajuste *= 1.05; i.uso = S.j.hogarPropio === i.id ? 'vivienda' : 'vacio'; i.obra = undefined; nota(S, 'bien', `Termina la obra de ${i.dir}`, `Último pago: ${eur(extra)}.`) }
    if (i.uso === 'vacio' && !i.anuncio && (i.agencia || i.de === 'personal' && i.modo && tiene(S, 'patrimonio')) && (i.impago ?? 0) <= S.dia) i.anuncio = { tipo: 'alquiler', precio: refRenta(S, i), desde: S.dia }
    if (i.anuncio && i.uso !== 'obra') { const a = i.anuncio, tp = tipoInm(i.tipo)
      if (a.tipo === 'venta') { const f = a.precio / refVenta(S, i), p = .021 * (planDe(S, i.de)?.vel ?? 1) * Math.exp(-9.5 * (f - 1)) * S.macro.liquidez * (i.uso === 'alquilado' ? tp.vive ? .3 : .9 : 1) * Math.min(1, tp.sale + .2); if (prob(S, lim(p, 0, .3))) venderPiso(S, i, Math.round(a.precio * entre(S, .965, 1) / 500) * 500) }
      else { const f = a.precio / refRenta(S, i); if (f <= 1.03 && prob(S, lim(.085 * tp.sale * Math.exp(-5 * (f - 1)), 0, .5))) { i.uso = 'alquilado'; i.renta = a.precio; i.anuncio = undefined; nota(S, 'bien', `Alquilas ${i.dir}`, `${eur(i.renta)} al mes.`) } } }
  }
}
export function mesInmuebles(S: Estado) {
  for (const i of S.inmuebles) { const tp = tipoInm(i.tipo), mo = modoAlq(tp.vive ? i.modo : undefined), v = valorPiso(S, i), fijo = v * .0034 / 12 + i.m2 * tp.gasto + (tp.ud ? 5 : 22); mueve(S, i.de, -fijo, 'local')
    if (i.uso === 'alquilado') { if ((i.impago ?? 0) > S.dia) { if ((i.impago! - S.dia) < 32) { i.uso = 'vacio'; i.renta = 0; nota(S, 'tuyo', `Recuperas ${i.dir}`, 'El inquilino que no pagaba se ha ido.') } continue }
      const neta = i.renta * (i.agencia ? .88 : 1); mueve(S, i.de, neta); if (i.de === 'personal') S.j.fisc.actividad += (neta - fijo) * (tp.vive && mo.id === 'normal' ? .5 : .9)
      const kp = planDe(S, i.de); if (prob(S, (.0035 + Math.max(0, S.macro.paro - 10) * .0007) * (kp ? 1 - kp.cal * .45 : 1) * tp.impago * mo.impago * (i.agencia ? .7 : 1))) { i.impago = S.dia + entero(S, 200, 480); nota(S, 'mal', `Tu inquilino de ${i.dir} deja de pagar`, 'El desahucio tardará meses.') } else if (prob(S, .018 * tp.rota * mo.rota / (kp?.rep ?? 1))) { i.uso = 'vacio'; i.renta = 0; i.estado = Math.max(.1, i.estado - (tp.ud ? .01 : .06) * Math.min(1.4, mo.gasta) / Math.max(1, mo.rota * .6)); nota(S, 'tuyo', `Se va el inquilino de ${i.dir}`) } }
    i.estado = Math.max(.05, i.estado - .0011 * mo.gasta) }
}
/** Que una empresa tuya se instale en un inmueble tuyo: deja de pagar alquiler por esos metros. */
export function instala(S: Estado, i: Inmueble, e: Empresa | null): string | true { if (!e) { if (i.uso === 'propio') { i.uso = 'vacio'; i.para = undefined } return true } const t = tipoInm(i.tipo); if (i.uso !== 'vacio') return 'Antes tiene que estar vacío.'; if (!sirvePara(e, t.id)) return `${e.n} no puede trabajar ahí.`; for (const q of S.inmuebles) if (q.para === e.id) { q.para = undefined; q.uso = 'vacio' } i.anuncio = undefined; i.uso = 'propio'; i.para = e.id; nota(S, 'tuyo', `${e.n} se instala en ${i.dir}`, 'Un alquiler menos que pagar.'); return true }
export const sirvePara = (e: Empresa, tipo: string) => viva(e) && (e.modelo === 'local' ? tipo === 'local' && !negocioSinLocal(e) : !['casa', 'coworking'].includes(e.local) && (tipo === 'oficina' || tipo === 'edificio' || tipo === 'local' || tipo === 'nave' && e.modelo === 'producto'))
const negocioSinLocal = (e: Empresa) => !(e.op.tiendas?.length)
/* ---------- obra nueva ---------- */
export function generaSolar(S: Estado): Oportunidad {
  const d = elige(S, DISTRITOS.filter(x => x.venta < (S.etapa > 3 ? 9e9 : 6000))), viv = entero(S, 6, S.etapa > 3 ? 48 : 16), m2 = viv * entero(S, 78, 98), venta = d.venta * 1.24 * S.macro.vivienda, residual = venta * .8 - OBRA_NUEVA_M2 * S.macro.precios * 1.3, pide = Math.round(Math.max(420, residual * entre(S, .7, 1.02)) * m2 / 10000) * 10000
  return { id: id(S, 'o'), tipo: 'solar', t: `Solar en ${elige(S, d.calles)}`, txt: `Caben ${viv} viviendas, ${m2.toLocaleString('es-ES')} m² construidos. La licencia tarda alrededor de un año.`, vence: S.dia + entero(S, 25, 80), dat: { viv, m2, pide, sol: jitter(S, d.id), venta: Math.round(venta) }, distrito: d.id }
}
export function comprarSolar(S: Estado, e: Empresa, o: Oportunidad): string {
  const g = o.dat.pide * (.10 + AJD_OBRA_NUEVA * .5), proy = o.dat.m2 * 82; if (e.caja < o.dat.pide + g + proy * .4) return `Necesitas ${eur(o.dat.pide + g + proy * .4)} para el solar, los impuestos y el proyecto.`
  mueve(S, e.id, -(o.dat.pide + g + proy * .4), 'otros', false); S.promos.push({ id: id(S, 'q'), de: e.id, dir: o.t.replace('Solar en ', ''), distrito: o.distrito!, viv: o.dat.viv, m2: o.dat.m2, suelo: o.dat.pide, fase: 'licencia', hasta: S.dia + entero(S, 260, 480), pre: 0, vendidas: 0, cobrado: 0, credito: 0, gastado: o.dat.pide + g + proy * .4, precioM2: Math.round(o.dat.venta * mods(e).ref), costeM2: OBRA_NUEVA_M2 * mods(e).coste, inicio: S.dia })
  S.ops = S.ops.filter(x => x !== o); nota(S, 'tuyo', `Compras un solar en ${distrito(o.distrito!).n}`, `Pides licencia para ${o.dat.viv} viviendas.`); return ''
}
export function mesPromos(S: Estado) {
  for (const p of [...S.promos]) { const e = empresaDe(S, p.de); if (!e || !viva(e)) continue
    const kp = mods(e), mer = distrito(p.distrito).venta * 1.24 * S.macro.vivienda * kp.ref * (.9 + .1 * kp.af), coste = p.m2 * p.costeM2 * S.macro.precios * S.macro.obra
    if (p.fase === 'licencia' && S.dia >= p.hasta) { p.fase = 'preventa'; const t = p.m2 * 82 * .6; mueve(S, p.de, -t, 'otros', false); p.gastado += t; nota(S, 'bien', `Licencia concedida en ${p.dir}`, 'Vende la mitad sobre plano y el banco financiará la obra.') }
    if (p.fase === 'preventa' || p.fase === 'obra') { const f = p.precioM2 / mer, ritmo = p.viv * .062 * kp.vel * Math.exp(-5 * (f - 1)) * S.macro.liquidez * S.macro.demanda.construccion * (.8 + e.marca / 260); let n = Math.min(p.viv - p.vendidas, Math.floor(ritmo) + (prob(S, ritmo % 1) ? 1 : 0)); if (n > 0) { const v = n * p.m2 / p.viv * p.precioM2 * .2; p.vendidas += n; p.cobrado += v; mueve(S, p.de, v, 'otros', false) } const k = p.viv * 210 + 900; mueve(S, p.de, -k, 'otros', false); p.gastado += k }
    if (p.fase === 'preventa' && p.vendidas >= p.viv * .5) { if (S.macro.credito > .55) { p.fase = 'obra'; p.hasta = S.dia + entero(S, 540, 700); p.pre = coste / 20; nota(S, 'bien', `Empieza la obra en ${p.dir}`, `El banco financia el 80 % de los ${eur(coste)} de construcción.`) } }
    else if (p.fase === 'obra') { const c = coste / 20, prop = c * .2; mueve(S, p.de, -prop - p.credito * (S.macro.euribor + 2.4) / 1200, 'otros', false); p.credito += c * .8; p.gastado += prop + p.credito * (S.macro.euribor + 2.4) / 1200
      if (S.dia >= p.hasta) { const tot = p.vendidas * p.m2 / p.viv * p.precioM2, cobra = tot - p.cobrado, resto = p.viv - p.vendidas, vr = resto * p.m2 / p.viv * mer * .9, ing = cobra + vr - p.credito, ben = tot + vr - p.credito - p.gastado; mueve(S, p.de, ing, 'otros', false); e.mes.ventas += Math.max(0, ben); e.mes.otros += Math.max(0, -ben); S.promos = S.promos.filter(x => x !== p); e.marca = lim(e.marca + 12, 0, 100); S.j.prestigio = lim(S.j.prestigio + 5, 0, 100); nota(S, ben > 0 ? 'bien' : 'mal', `Entregas ${p.viv} viviendas en ${p.dir}`, `${ben > 0 ? 'Beneficio' : 'Pérdida'} de ${eur(Math.abs(ben))} antes de impuestos.`); S.aviso.push({ t: `Entregas ${p.viv} viviendas en ${p.dir}`, d: S.dia }) } }
  }
}
