// Tu holding: una sociedad por encima de las demás. Reúne el dinero, comparte servicios, tapa agujeros y paga menos impuestos por moverlo.
import type { Empresa, Estado } from './tipos.ts'
import type { Mod } from '../datos/planes.ts'
import { eur, lim, nota, opera, redondo, suma, viva } from './base.ts'
import { aportar, cerrar, gastoFijo, nuevaEmpresa, repartir } from './empresa.ts'
import { deudaDe, valorEmpresa } from './valor.ts'
import { conocidos } from './relaciones.ts'
import { empresario, type Empresario } from '../datos/empresarios.ts'
type Res = string | true
/** serv: servicios comunes · sube: meses de gastos que se dejan en cada empresa antes de subir lo que sobra (0, no se sube) · quieta: empresas de las que no se sube nada · tapa: cubre los números rojos · junto: pagan impuestos como una sola · cons: el consejo · h: movimientos */
export interface Hold { serv: string[]; sube: number; quieta: string[]; tapa: boolean; junto: boolean; rumbo: 'eq' | 'crecer' | 'ahorro'; cons: { id: string; d: number; pide: number }[]; h: { d: number; t: string; v: number }[]; ah?: number }
/** Lo que una empresa recibe de su grupo. */
export interface DelGrupo { l: Mod[]; animo: number; fin?: boolean }
export interface Servicio { id: string; n: string; ic: string; x: string; e: number; pv: number; m: Mod; animo?: number }
export const SERVICIOS: Servicio[] = [
  { id: 'compras', n: 'Compras juntas', ic: 'cajas', x: 'Un solo equipo negocia con los proveedores de todas.', e: 7800, pv: .0018, m: { coste: .982 } },
  { id: 'finanzas', n: 'Finanzas y tesorería', ic: 'cuentas', x: 'Se cobra antes y los bancos os prestan más barato.', e: 6900, pv: .0011, m: { coste: .994, cobro: .93 } },
  { id: 'personas', n: 'Personas', ic: 'persona', x: 'Selección, formación y carrera dentro del grupo.', e: 5800, pv: .0008, m: { vel: 1.03, coste: .996 }, animo: 3 },
  { id: 'tecnologia', n: 'Tecnología', ic: 'codigo', x: 'Los mismos sistemas y los mismos datos para todas.', e: 9400, pv: .0019, m: { coste: .988, conv: 1.015 } },
  { id: 'marca', n: 'Marca de grupo', ic: 'megafono', x: 'Todas ganan nombre cuando una lo gana.', e: 8800, pv: .0016, m: { dem: 1.025, cpc: .97 } },
  { id: 'legal', n: 'Legal y cumplimiento', ic: 'escudo', x: 'Contratos, permisos y pleitos en un solo despacho.', e: 4600, pv: .0006, m: { riv: .985, coste: .997 } },
]
export const RUMBOS: { id: Hold['rumbo']; n: string; x: string; m: Mod }[] = [
  { id: 'eq', n: 'Equilibrio', x: 'Cada empresa sigue su plan.', m: {} },
  { id: 'crecer', n: 'Crecer', x: 'Más ventas y algo más de gasto en todas.', m: { dem: 1.025, coste: 1.014 } },
  { id: 'ahorro', n: 'Ganar más', x: 'Se aprieta el gasto y se vende un poco menos.', m: { dem: .982, coste: .982 } },
]
/* ---------- quién es de quién ---------- */
export const esHold = (e?: Empresa) => !!e?.hold && viva(e)
export const holdings = (S: Estado) => S.empresas.filter(e => esHold(e))
export const hijas = (S: Estado, h: Empresa) => S.empresas.filter(e => e.matriz === h.id && viva(e))
/** Todas las que cuelgan de ella, también las hijas de sus hijas. */
export function todas(S: Estado, h: Empresa): Empresa[] { const o: Empresa[] = [], v = new Set([h.id]); let l = hijas(S, h); while (l.length) { const s: Empresa[] = []; for (const e of l) if (!v.has(e.id)) { v.add(e.id); o.push(e); s.push(...hijas(S, e)) } l = s } return o }
/** Las que se pueden meter: sociedades tuyas que no cuelgan de otra. */
export const caben = (S: Estado) => S.empresas.filter(e => viva(e) && e.forma === 'sl' && !e.matriz && !e.hold && e.pct > .005)
export const CAPITAL = 3000
export const costeCrear = (S: Estado) => redondo(1450 * S.macro.precios)
/** Notaría, registro y asesores por cada empresa que entra o sale. El cambio, bien hecho, no paga impuestos. */
export const costeMeter = (S: Estado, e: Empresa) => redondo(lim(950 + Math.max(0, valorEmpresa(S, e)) * .0004, 950, 90000) * S.macro.precios)
const mov = (S: Estado, h: Empresa, t: string, v: number) => { const L = h.hold!.h; L.push({ d: S.dia, t, v: Math.round(v) }); if (L.length > 60) L.splice(0, L.length - 60) }
/* ---------- crear, meter, sacar y deshacer ---------- */
export function creaHolding(S: Estado, nombre: string, ids: string[]): Empresa | string {
  const n = nombre.trim(), L = caben(S).filter(e => ids.includes(e.id)); if (!n) return 'Ponle nombre.'; if (!L.length) return 'Elige al menos una empresa.'; if (holdings(S).some(h => h.n === n)) return 'Ya tienes un holding con ese nombre.'
  const c = CAPITAL + costeCrear(S) + suma(L, e => costeMeter(S, e)); if (S.j.efectivo < c) return `Hacen falta ${eur(c)} y tienes ${eur(S.j.efectivo)}.`
  S.j.efectivo -= c; const h = nuevaEmpresa(S, 'participada', n, 'sl', L[0].distrito); h.neg = 'holding'; h.modelo = 'participada'; h.delega = true; h.alta = true; h.caja = CAPITAL; h.invertido = CAPITAL; h.marca = Math.max(3, ...L.map(e => e.marca * .6))
  h.op = { ventas: 0, margen: 0, tope: 0, mejora: 1, mult: 0, emp: 0, sector: 'profesional', que: 'La sociedad que reúne a tus empresas' }; h.hold = { serv: [], sube: 0, quieta: [], tapa: true, junto: false, rumbo: 'eq', cons: [], h: [] }
  S.empresas.push(h); S.j.horas[h.id] = 0; for (const e of L) { e.matriz = h.id; if (e.modelo === 'fondo') h.hold.quieta.push(e.id) } S.j.prestigio = lim(S.j.prestigio + 3, 0, 100); reparteServicios(S)
  nota(S, 'tuyo', `Nace ${n}, tu holding`, `${L.length === 1 ? L[0].n + ' es su primera empresa' : `Reúne ${L.length} empresas`}. Ahora el dinero puede ir de una a otra casi sin impuestos.`); S.logros.includes('holding') || S.logros.push('holding'); return h
}
/** Tu empresa pasa a ser del holding y tú, a cambio, tienes más holding. */
export function mete(S: Estado, h: Empresa, e: Empresa): Res {
  if (!esHold(h)) return 'Ese holding ya no existe.'; if (!caben(S).includes(e)) return e.forma !== 'sl' ? 'Primero tiene que ser una SL.' : 'Ya pertenece a otra empresa.'
  const c = costeMeter(S, e); if (h.caja < c && !aportar(S, h, c - h.caja)) return `Notaría y asesores cuestan ${eur(c)}.`
  if (h.pct < .9995) { const H = Math.max(1, valorEmpresa(S, h)), A = Math.max(0, valorEmpresa(S, e)) * e.pct, k = H / (H + A); h.pct = 1 - (1 - h.pct) * k; for (const s of h.socios) s.pct *= k; if (h.cot) h.cot.pub *= k }
  h.caja -= c; h.mes.otros += c; e.matriz = h.id; if (e.modelo === 'fondo') h.hold!.quieta.push(e.id); mov(S, h, `Entra ${e.n}`, -c); reparteServicios(S); nota(S, 'tuyo', `${e.n} entra en ${h.n}`, 'Sigue con su nombre, su gente y sus cuentas.'); return true
}
/** La empresa vuelve a ser tuya directamente. Los socios del holding se llevan su parte de ella. */
export function saca(S: Estado, h: Empresa, e: Empresa, gratis = false): Res {
  if (e.matriz !== h.id) return 'No es de este holding.'; const c = gratis ? 0 : costeMeter(S, e) * 2; if (h.caja < c && !aportar(S, h, c - h.caja)) return `Notaría y asesores cuestan ${eur(c)}.`
  h.caja -= c; h.mes.otros += c; delete e.matriz; if (h.pct < .9995) { const a = e.pct; e.pct = a * h.pct; const q = suma(h.socios, s => s.pct); for (const s of h.socios) e.socios.push({ n: s.n, pct: a * s.pct }); if (1 - h.pct - q > .001) e.socios.push({ n: 'Accionistas', pct: a * (1 - h.pct - q) }) }
  h.hold!.quieta = h.hold!.quieta.filter(i => i !== e.id); if (!gratis) { mov(S, h, `Sale ${e.n}`, -c); nota(S, 'tuyo', `${e.n} sale de ${h.n}`, 'Vuelve a ser tuya directamente.') } reparteServicios(S); return true
}
/** Se acaba el holding: cada empresa vuelve contigo y lo que quede en su caja también. */
export function disuelve(S: Estado, h: Empresa): Res {
  if (!esHold(h)) return 'Ya no existe.'; if (S.prestamos.some(p => p.a === h.id)) return 'Primero hay que devolver sus préstamos.'; if (h.cot) return 'Cotiza en bolsa: no se puede deshacer.'; cerrar(S, h, 'cierre'); return true
}
/* ---------- mover dinero ---------- */
/** Lo que una empresa puede subir sin quedarse corta: lo que pasa de sus gastos de unos meses y de lo que debe a Hacienda. */
export const sobra = (S: Estado, e: Empresa, meses: number) => Math.max(0, e.caja - Math.max(0, gastoFijo(S, e)) * Math.max(1, meses) - Math.max(0, e.ivaRep - e.ivaSop) - Math.max(0, e.fisc.is) - Math.max(0, e.fisc.base) * .25 - suma(e.porPagar, p => p.e))
export function sube(S: Estado, h: Empresa, e: Empresa, v: number): Res { v = Math.floor(v); if (v < 1) return 'No hay nada que subir.'; if (!repartir(S, e, v)) return 'No hay tanto en su caja.'; mov(S, h, `Sube de ${e.n}`, v * e.pct); return true }
export function baja(S: Estado, h: Empresa, e: Empresa, v: number): Res { v = Math.floor(v); if (v < 1) return 'Pon una cantidad.'; if (h.caja < v) return `En ${h.n} hay ${eur(Math.max(0, h.caja))}.`; h.caja -= v; e.caja += v; e.invertido += v; mov(S, h, `Va a ${e.n}`, -v); return true }
/** Cada día: nadie del grupo pasa un día en números rojos si hay con qué. */
export function diaHolding(S: Estado, h: Empresa) {
  if (h.caja < 0) { for (const e of hijas(S, h).filter(opera).map(e => ({ e, s: sobra(S, e, 1) })).sort((a, b) => b.s - a.s)) { if (h.caja >= 0) break; const v = Math.min(e.s, (-h.caja + 1500) / Math.max(.05, e.e.pct)); if (v > 50 && repartir(S, e.e, v)) mov(S, h, `${e.e.n} cubre al holding`, v * e.e.pct) } }
  if (!h.hold!.tapa || h.caja <= 0) return; for (const e of todas(S, h)) if (opera(e) && e.caja < 0 && h.caja > 0) { const v = Math.min(h.caja, -e.caja + Math.max(500, gastoFijo(S, e) * .5)); h.caja -= v; e.caja += v; e.invertido += v; mov(S, h, `Tapa el descubierto de ${e.n}`, -v) } }
/* ---------- servicios comunes y consejo ---------- */
const mesDe = (e: Empresa) => { const u = e.meses.slice(-6), n = Math.max(1, u.length); return { v: suma(u, m => m.ventas) / n, c: suma(u, m => m.directos + m.personal + m.marketing + m.local + m.otros) / n } }
export const ventasGrupo = (S: Estado, h: Empresa) => suma(todas(S, h), e => mesDe(e).v)
export const cuestaServicio = (S: Estado, h: Empresa, s: Servicio) => redondo(s.e * S.macro.sueldos + ventasGrupo(S, h) * s.pv)
/** Lo que dejaría al mes, a ojo, con las cuentas de los últimos seis meses. */
export const rindeServicio = (S: Estado, h: Empresa, m: Mod) => redondo(suma(todas(S, h).filter(opera), e => { const { v, c } = mesDe(e); return c * .62 * (1 - (m.coste ?? 1)) + v * .33 * ((m.dem ?? 1) - 1 + (m.conv ?? 1) - 1 + (1 - (m.riv ?? 1)) * .3) + v * .004 * (1 - (m.cobro ?? 1)) * 10 }))
/** Lo que trae cada consejero: abre las puertas de lo que sabe. */
export function traeConsejero(x: Empresario): { m: Mod; animo?: number; t: string } { const k = 1 + x.nivel; switch (x.aporta) { case 'clientes': return { m: { dem: 1 + .005 * k }, t: 'Trae clientes a todas' }; case 'dinero': return { m: { coste: 1 - .002 * k }, t: 'Los bancos os prestan más' }; case 'prensa': return { m: { dem: 1 + .003 * k, cpc: 1 - .01 * k }, t: 'Se habla más de vosotros' }; case 'personal': return { m: { vel: 1 + .008 * k }, animo: 1 + .5 * k, t: 'La gente se queda más' }; case 'pisos': return { m: { coste: 1 - .003 * k }, t: 'Alquileres y obras más baratos' }; default: return { m: { coste: 1 - .004 * k }, t: 'Evita errores caros' } } }
export const pideConsejero = (S: Estado, x: Empresario) => redondo([900, 2200, 5200, 13000][x.nivel] * S.macro.precios)
/** Quién aceptaría sentarse en tu consejo: gente que ya se fía de ti. */
export const posibles = (S: Estado, h: Empresa) => conocidos(S).filter(x => (S.rel![x.id]?.a ?? -99) >= 18 && !holdings(S).some(q => q.hold!.cons.some(c => c.id === x.id))).sort((a, b) => b.nivel - a.nivel || S.rel![b.id].a - S.rel![a.id].a)
export const MAXCONS = 6
export function sienta(S: Estado, h: Empresa, id: string): Res { const x = empresario(id), C = h.hold!.cons; if (!x) return 'Ya no está.'; if (C.length >= MAXCONS) return `Un consejo de más de ${MAXCONS} no decide nada.`; if ((S.rel?.[id]?.a ?? -99) < 18) return `${x.n} todavía no se fía tanto de ti.`; C.push({ id, d: S.dia, pide: pideConsejero(S, x) }); reparteServicios(S); nota(S, 'tuyo', `${x.n} entra en el consejo de ${h.n}`, traeConsejero(x).t + '.'); return true }
export function levanta(S: Estado, h: Empresa, id: string): Res { const x = empresario(id); h.hold!.cons = h.hold!.cons.filter(c => c.id !== id); const r = S.rel?.[id]; if (r) r.a = lim(r.a - 9, -100, 100); reparteServicios(S); if (x) nota(S, 'tuyo', `${x.n} deja el consejo de ${h.n}`); return true }
export const costeConsejo = (h: Empresa) => suma(h.hold!.cons, c => c.pide)
/** Apunta en cada empresa lo que le llega de su grupo. */
export function reparteServicios(S: Estado) {
  for (const e of S.empresas) if (e.grupoDe) delete e.grupoDe
  for (const h of holdings(S)) { const H = h.hold!, sv = SERVICIOS.filter(s => H.serv.includes(s.id)), cs = H.cons.map(c => empresario(c.id)).filter(Boolean).map(traeConsejero), l = [RUMBOS.find(r => r.id === H.rumbo)!.m, ...sv.map(s => s.m), ...cs.map(c => c.m)].filter(m => Object.keys(m).length), animo = suma(sv, s => s.animo ?? 0) + suma(cs, c => c.animo ?? 0), fin = H.serv.includes('finanzas'); if (l.length) for (const e of todas(S, h)) e.grupoDe = { l, animo, fin } }
}
export function ponServicio(S: Estado, h: Empresa, id: string): Res { const H = h.hold!, s = SERVICIOS.find(s => s.id === id)!; if (H.serv.includes(id)) H.serv = H.serv.filter(x => x !== id); else { if (hijas(S, h).length < 2) return 'Con una sola empresa no hay nada que compartir.'; H.serv.push(id); nota(S, 'tuyo', `${h.n}: ${s.n.toLowerCase()} para todo el grupo`, s.x) } reparteServicios(S); return true }
export const ponRumbo = (S: Estado, h: Empresa, r: Hold['rumbo']): Res => { h.hold!.rumbo = r; reparteServicios(S); return true }
/* ---------- cada mes ---------- */
/** Los servicios los pagan entre todas, lo que sobra sube y las cuentas del grupo se suman en una sola. */
export function mesHolding(S: Estado) {
  for (const h of holdings(S)) {
    const H = h.hold!, T = todas(S, h).filter(opera), V = Math.max(1, ventasGrupo(S, h)), u = h.meses[h.meses.length - 1]
    if (u) { for (const e of T) { const m = e.meses[e.meses.length - 1]; if (!m || m.d !== u.d) continue; for (const k of ['ventas', 'directos', 'personal', 'marketing', 'local', 'otros', 'intereses', 'neto'] as const) u[k] += m[k] } u.kpi = T.length }
    const c = suma(SERVICIOS.filter(s => H.serv.includes(s.id)), s => cuestaServicio(S, h, s)); if (c && T.length) for (const e of T) { const p = c * (mesDe(e).v / V || 1 / T.length); e.caja -= p; e.mes.otros += p }
    if (H.junto) { h.caja -= 420 * S.macro.precios; h.mes.otros += 420 * S.macro.precios } const cc = costeConsejo(h); if (cc) { h.caja -= cc; h.mes.personal += cc; if (H.cons.some(c => empresario(c.id)?.nivel === 3)) S.j.prestigio = lim(S.j.prestigio + .15, 0, 100) }
    if (H.cons.some(c => !S.rel?.[c.id] || S.rel[c.id].a < -8)) for (const q of [...H.cons]) if (!S.rel?.[q.id] || S.rel[q.id].a < -8) levanta(S, h, q.id)
    if (H.sube) { let t = 0; for (const e of hijas(S, h).filter(opera)) { if (H.quieta.includes(e.id) || e.hold) continue; const v = Math.floor(sobra(S, e, H.sube)); if (v < 500 || !repartir(S, e, v)) continue; t += v * e.pct } if (t) mov(S, h, 'Lo que sobra en las empresas', t) }
  }
  reparteServicios(S)
}
/** Una sola declaración: lo que una pierde se resta de lo que otra gana. Antes de calcular los impuestos del año. */
export function impuestosJuntos(S: Estado) {
  for (const h of holdings(S)) { if (!h.hold!.junto) continue; const L = [h, ...hijas(S, h).filter(e => e.pct >= .75 && e.forma === 'sl')], pos = suma(L, e => Math.max(0, e.fisc.base)), neg = suma(L, e => Math.max(0, -e.fisc.base)), k = Math.min(pos, neg); h.hold!.ah = Math.round(k * .25); if (k < 1) continue
    for (const e of L) e.fisc.base += e.fisc.base > 0 ? -k * e.fisc.base / pos : k * -e.fisc.base / neg; nota(S, 'bien', `${h.n} ahorra ${eur(k * .25)} en impuestos`, 'Las pérdidas de unas empresas se restan de lo que ganan las otras.') }
}
/** El dinero de vender una empresa, o parte, va a quien era su dueño. Dentro de un holding casi no paga impuestos. */
export function cobraVenta(S: Estado, e: Empresa, v: number, coste: number): Empresa | null { const m = e.matriz ? S.empresas.find(q => q.id === e.matriz && viva(q)) : undefined, g = Math.max(0, v - coste); if (m) { m.caja += v; m.fisc.base += g * .05; if (m.hold) mov(S, m, `Venta de ${e.n}`, v); return m } S.j.efectivo += v; S.j.fisc.ahorro += g; return null }
/* ---------- lo que ve el consejo ---------- */
export function loQueVe(S: Estado, h: Empresa): { t: string; x: string; id?: string }[] {
  const o: { t: string; x: string; id?: string }[] = [], L = hijas(S, h).filter(opera), v = L.map(e => ({ e, v: Math.max(0, valorEmpresa(S, e)) * e.pct, n: suma(e.meses.slice(-12), m => m.neto), k: e.meses.length })), T = suma(v, x => x.v), gordo = [...v].sort((a, b) => b.v - a.v)[0], mal = v.filter(x => x.k >= 12 && x.n < 0).sort((a, b) => a.n - b.n)[0], D = deudaDe(S, h.id) + suma(todas(S, h), e => deudaDe(S, e.id)), quieto = suma(L.filter(e => !h.hold!.quieta.includes(e.id)), e => sobra(S, e, 9))
  if (mal) o.push({ t: `${mal.e.n} pierde ${eur(-mal.n)} al año`, x: 'O tiene un plan para darle la vuelta o conviene venderla.', id: mal.e.id }); if (gordo && L.length > 1 && gordo.v > T * .7) o.push({ t: `Todo depende de ${gordo.e.n}`, x: `Es el ${Math.round(gordo.v / T * 100)} % del grupo. Un mal año suyo lo paga todo.`, id: gordo.e.id })
  if (!h.hold!.sube && quieto > 2e4) o.push({ t: `Hay ${eur(quieto)} parados en las empresas`, x: 'Súbelos al holding y ponlos donde más rindan.' }); if (D > T * .5 && D > 5e4) o.push({ t: `El grupo debe ${eur(D)}`, x: 'Es mucho para lo que vale. Con una crisis, los bancos aprietan.' })
  const mejor = v.filter(x => x.k >= 12 && x.v > 0 && x.n > 0).sort((a, b) => b.n / b.v - a.n / a.v)[0]; if (mejor && L.length > 1 && h.caja > 3e4) o.push({ t: `${mejor.e.n} es donde mejor rinde el dinero`, x: `Gana al año el ${Math.round(mejor.n / mejor.v * 100)} % de lo que vale. En el holding hay ${eur(h.caja)}.`, id: mejor.e.id })
  if (!h.hold!.junto && v.some(x => x.e.fisc.base < -5e3) && v.some(x => x.e.fisc.base > 2e4)) o.push({ t: 'Unas ganan y otras pierden', x: 'Si pagáis los impuestos juntas, se restan.' }); return o
}
