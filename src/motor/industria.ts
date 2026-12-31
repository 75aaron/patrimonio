// Los negocios gigantes: primero años de pruebas que pueden fallar, después aviones, fábricas o barcos que hay que llenar cada día.
import type { Empresa, Estado } from './tipos.ts'
import { cuotaPrestamo, entre, eur, fecha, id, lim, normal, nota, prob, suma } from './base.ts'
import { IND, type Fase, type Ind } from '../datos/gigantes.ts'
import { PUESTOS, negocio } from '../datos/negocios.ts'
import { apretado, compite, crece, empuje, equipo, gasta, horas, publicidad, sueldoDe, vende } from './empresa.ts'
import { extrasPais, llega, mods, niv } from './plan.ts'
import { gente, cuantos } from './gente.ts'
import { enCrisis } from './macro.ts'
import type { Falta } from './personas.ts'
type Res = string | true
/** i: paso en el que está · ini/fin: del paso en marcha · u: unidades propias · l: alquiladas · ped: encargadas · occ: ocupación de hoy · para: días sin poder trabajar · fallos: veces que ha salido mal */
export interface OpInd { i: number; f: { ini: number; fin: number; gas: number; e: number } | null; u: number; l: number; ped: { n: number; d: number; al?: boolean }[]; precio: number; occ: number; ads: number; para: number; fallos: number; auto: boolean; ult?: { t: string; x: string; d: number; bien?: boolean }[]; vend: number; edad: number; puesto: number; /** llegadas hace poco: crecer deprisa cuesta */ nuevas?: number; giro?: number; ronda?: any; rondas?: number }
export const ind = (e: Pick<Empresa, 'neg'>): Ind => IND[e.neg]
export const opi = (e: Empresa) => e.op as OpInd
export const montaIndustria = (S: Estado, e: Empresa) => { const x = ind(e), nace = !x.fases; e.op = { i: 0, f: null, u: x.alq ? 0 : x.ini, l: x.alq ? x.ini : 0, ped: [], precio: 1, occ: nace ? x.occ * .55 : 0, ads: 0, para: 0, fallos: 0, auto: true, ult: [], vend: 0, edad: 0, puesto: x.alq ? 0 : x.ini * x.e } satisfies OpInd; e.marca = 4 }
/** El paso de pruebas que toca, o nada si ya se puede vender. */
export const faseDe = (e: Empresa): Fase | null => ind(e).fases?.[opi(e).i] ?? null
export const vende1 = (e: Empresa) => !faseDe(e)
export const unidades = (e: Empresa) => opi(e).u + opi(e).l
/** Lo que saldrá bien la próxima prueba: el equipo que hay, lo aprendido y lo que se invierte en producto. */
export const suerte = (e: Empresa) => { const f = faseDe(e); if (!f) return 0; const n = cuantos(e, 'ingeniero') + cuantos(e, 'cientifico'), q = n ? (equipo(e, 'ingeniero') + equipo(e, 'cientifico')) / n : .6; return lim(f.p + (q - 1) * .22 + Math.min(.1, n / 260) + Math.min(.16, opi(e).fallos * .08) + niv(e, 'producto') * .08, .12, .97) }
/** Ingenieros y científicos que pide cada etapa de pruebas. */
const pideFase = (e: Empresa) => { const f = faseDe(e); return f ? Math.round(6 + Math.sqrt(f.e / 1e6) * 4.2) : 0 }
export const costeFase = (S: Estado, e: Empresa) => (faseDe(e)?.e ?? 0) * S.macro.precios * (opi(e).fallos ? .55 : 1)
export function empiezaFase(S: Estado, e: Empresa): Res { const o = opi(e), f = faseDe(e); if (!f) return 'Ya podéis vender.'; if (o.f) return 'Ya está en marcha.'; if (e.estado !== 'activa') return 'Todavía estáis con los permisos.'; const c = costeFase(S, e); if (e.caja < c * .3) return `Conviene tener al menos ${eur(c * .3)} antes de empezar.`; o.f = { ini: S.dia, fin: S.dia + Math.round(f.dias * (o.fallos ? .55 : 1) * entre(S, .92, 1.15)), gas: 0, e: c }; nota(S, 'tuyo', `${e.n} empieza: ${f.n[0].toLowerCase()}${f.n.slice(1)}`, `${eur(c)} en unos ${Math.round((o.f.fin - S.dia) / 30)} meses.`); return true }
/** Vender lo conseguido a uno de los grandes: se cobra y se vuelve a empezar. */
export const valorPruebas = (S: Estado, e: Empresa) => { const F = ind(e).fases; if (!F) return 0; const o = opi(e), hechas = F.slice(0, o.i), g = suma(hechas, f => f.e); if (!g) return 0; let k = 1; for (const f of hechas) k *= 1 / f.p; return g * lim(k * .62, .8, 4.2) * lim(S.macro.vc, .45, 1.2) * S.macro.precios }
export function vendeProyecto(S: Estado, e: Empresa): Res { const v = valorPruebas(S, e) * entre(S, .85, 1.15); if (v <= 0 || vende1(e)) return 'Todavía no hay nada que vender.'; const o = opi(e); e.caja += v; e.fisc.base += v; e.mes.ventas += v; o.i = 0; o.f = null; o.fallos = 0; e.marca = lim(e.marca + 6, 1, 100); S.j.prestigio = lim(S.j.prestigio + 4, 0, 100); nota(S, 'bien', `${e.n} vende su proyecto por ${eur(v)}`, 'Un grande sigue con las pruebas. Vosotros, a por el siguiente.'); return true }
/* ---------- comprar y alquilar unidades ---------- */
/** Comprar muchas a la vez sale más barato. */
export const rebajaPor = (n: number) => 1 - Math.min(.22, .045 * Math.log2(Math.max(1, n)))
export const precioUnidad = (S: Estado, e: Empresa, n = 1) => ind(e).e * S.macro.precios * rebajaPor(n)
export const alquilerUnidad = (S: Estado, e: Empresa) => ind(e).alq * S.macro.precios * (1 + (S.macro.euribor - 3) * .03)
/** Dinero de golpe por alquilar una: tres meses de fianza y ponerla en marcha. */
export const altaUnidad = (S: Estado, e: Empresa) => alquilerUnidad(S, e) * 3 + ind(e).e * (ind(e).alta ?? 0) * S.macro.precios
/** Lo que presta el banco por comprar, con lo comprado de garantía. */
export function creditoUnidades(S: Estado, e: Empresa, n: number) { const c = precioUnidad(S, e, n) * n, u = e.meses.slice(-12), ben = u.length ? suma(u, m => m.neto + m.intereses) * 12 / u.length : 0, deu = suma(S.prestamos.filter(p => p.a === e.id), p => p.pend), max = (valorUnidad(S, e) * opi(e).u + c) * .55 + Math.max(0, ben) * 1.6 - deu; return Math.max(0, Math.min(c * .65, max)) * lim(S.macro.credito, .3, 1) * (S.j.insolvente > 0 ? 0 : 1) * (ben < 0 && opi(e).u > 1 ? .5 : 1) }
export function compraUnidades(S: Estado, e: Empresa, n: number, alq = false, banco = false): Res {
  const x = ind(e), o = opi(e); if (!vende1(e)) return 'Primero hay que terminar las pruebas.'; if (n < 1) return 'Elige cuántas.'; if (e.estado !== 'activa') return 'Todavía estáis con los permisos.'
  if (x.tope && unidades(e) + suma(o.ped, p => p.n) + n > x.tope) return `No caben más de ${x.tope}.`; const c = alq ? altaUnidad(S, e) * n : precioUnidad(S, e, n) * n, pres = banco && !alq ? creditoUnidades(S, e, n) : 0; if (e.caja < c - pres) return `Hacen falta ${eur(c - pres)} en la caja y hay ${eur(Math.max(0, e.caja))}.`
  if (pres > 0) { const tin = (S.macro.euribor + 2.6) / 100; S.prestamos.push({ id: id(S, 'p'), a: e.id, n: `Crédito para ${n} ${x.u[n > 1 ? 1 : 0]}`, pend: pres, ini: pres, tin, cuota: cuotaPrestamo(pres, tin, 108), meses: 108, aval: false, impagos: 0 }) }
  e.caja -= c - pres; if (alq) { e.mes.local += c } else o.puesto += c; o.ped.push({ n, d: S.dia + Math.round(x.plazo * (alq ? .45 : 1) * entre(S, .9, 1.15)), ...(alq ? { al: true } : {}) }); nota(S, 'tuyo', `${e.n} ${alq ? 'alquila' : 'encarga'} ${n} ${x.u[n > 1 ? 1 : 0]}`, `${eur(c)}${alq ? ' entre fianza y puesta en marcha' : pres > 0 ? `, ${eur(pres)} del banco` : ''}. Llegan en unos ${Math.max(1, Math.round(x.plazo * (alq ? .45 : 1) / 30))} meses.`); return true
}
export const valorUnidad = (S: Estado, e: Empresa) => { const x = ind(e), o = opi(e); return x.e * S.macro.precios * lim(.86 - .7 * o.edad / (x.vida * 365), .16, .86) }
export function vendeUnidades(S: Estado, e: Empresa, n: number, alq = false): Res { const o = opi(e), x = ind(e); if (alq) { n = Math.min(n, o.l); if (n < 1) return 'No tenéis ninguna alquilada.'; const c = alquilerUnidad(S, e) * 4 * n; if (e.caja < c) return `Devolverlas antes de tiempo cuesta ${eur(c)}.`; e.caja -= c; e.mes.local += c; o.l -= n; return true } n = Math.min(n, o.u); if (n < 1) return 'No tenéis ninguna propia.'; const v = valorUnidad(S, e) * n * lim(.7 + S.macro.liquidez * .28, .75, 1); const k = n / o.u; e.caja += v; e.fisc.base += v - o.puesto * k; o.puesto *= 1 - k; o.u -= n; nota(S, 'tuyo', `${e.n} vende ${n} ${x.u[n > 1 ? 1 : 0]}`, `Recibís ${eur(v)}.`); return true }
/* ---------- el día a día ---------- */
/** Cuánto encarece el petróleo o la luz lo que cuesta moverlo todo. */
const energia = (S: Estado) => lim(Math.exp(S.bolsa.br) * (1 + enCrisis(S.macro, 'energia') * .4), .5, 2.6)
/** Lo que se cobra hoy por lo mismo, según el mercado: intereses para un banco, fletes para una naviera, el precio de la luz para un parque. */
export const mercado = (S: Estado, e: Empresa) => { const x = ind(e), lo = enCrisis(S.macro, 'logistica'); return (x.interes ? lim(.62 + S.macro.euribor * .115, .62, 1.5) : 1) * (x.flete ? 1 + lo * .9 : 1) * (e.neg === 'energia' ? lim(.55 + .45 * energia(S), .6, 1.9) : 1) }
/** Parte de la plantilla que hace falta y sí está. */
export function cubierta(e: Empresa) { const x = ind(e), U = unidades(e); if (!U) return 1; let s = 0, t = 0; for (const p in x.gente) { const q = x.gente[p] * U; t += q; s += Math.min(q, equipo(e, p) * .98) } return t ? lim(s / t, 0, 1) : 1 }
/** Cuánto venderíais como mucho en todos los países donde estáis. */
export const mercadoTotal = (S: Estado, e: Empresa) => ind(e).tam * S.macro.precios * (1 + extrasPais(e)) * mods(e).tam
/** La ocupación hacia la que vais, con lo que sois hoy. */
export function objetivo(S: Estado, e: Empresa, mas = 0) {
  const x = ind(e), o = opi(e), k = mods(e), cap = x.v * 12 * (unidades(e) + mas) * S.macro.precios, sat = 1 / (1 + (cap / (mercadoTotal(S, e) * .2)) ** 1.3), cal = lim(46 + (e.satis - 60) * .5 + k.cal + niv(e, 'producto') * 16 + cubierta(e) * 12, 10, 98), m = compite(S, e, 1, cal), pr = o.precio / k.ref / (1 + (e.marca - 30) / 480 * (1 - x.va)), nom = x.comun ? .97 + e.marca / 2400 : .6 + .46 * (1 - Math.exp(-e.marca / 26))
  const f = nom * lim(pr, .4, 4) ** -(1 / (1 - x.va) + .3) * m ** .42 * (empuje(S, e) * k.dem * k.conv) ** .62 * k.af ** .7 * llega(k, cal, e.marca) * sat * (.96 + niv(e, 'clientes') * .06); return lim(x.occ * f / (1 + (f / 1.13) ** 5) ** .2, .03, .97)
}
/** Hacerse un nombre cuesta más cuanto más grande es el negocio. */
const pesoMarca = (x: Ind) => 9000 * (x.v / 3e6) ** .6
export function diaIndustria(S: Estado, e: Empresa) {
  const x = ind(e), o = opi(e), M = S.macro, k = mods(e), h = horas(S, e) / 7, ads = publicidad(S, e), f = faseDe(e)
  if (f) { crece(e, h * 6 + ads * .08 + equipo(e, 'marketing') * 60, pesoMarca(x) * .5); if (o.f) { const t = Math.max(1, o.f.fin - o.f.ini), g = o.f.e / t; if (e.caja < g * 4) { o.f.fin++; o.f.ini++; if (S.dia - (S.vistos['para' + e.id] ?? -99) > 60) { S.vistos['para' + e.id] = S.dia; nota(S, 'mal', `${e.n} para las pruebas`, 'No queda dinero para seguir. Hacen falta inversores, un préstamo o tu cuenta.'); S.aviso.push({ t: `${e.n} se queda sin dinero para las pruebas`, d: S.dia }) } } else { gasta(S, e, g / 1.21, 'otros'); o.f.gas += g; const falta = pideFase(e), hay = equipo(e, 'ingeniero') + equipo(e, 'cientifico'); if (hay < falta * .6 && S.dia % 2) o.f.fin++; if (S.dia >= o.f.fin) acaba(S, e, f) } } return }
  if (o.ped.length) for (const p of o.ped.filter(p => p.d <= S.dia)) { const antes = unidades(e); if (p.al) o.l += p.n; else { o.edad = o.edad * o.u / Math.max(1, o.u + p.n); o.u += p.n } o.nuevas = (o.nuevas ?? 0) + p.n; o.occ = o.occ * (antes + p.n * .45) / Math.max(1, antes + p.n); if (!antes) o.occ = x.occ * .4; nota(S, 'bien', `${e.n} recibe ${p.n} ${x.u[p.n > 1 ? 1 : 0]}`); S.aviso.push({ t: `${e.n}: llega${p.n > 1 ? 'n' : ''} ${p.n} ${x.u[p.n > 1 ? 1 : 0]}`, d: S.dia }) } o.ped = o.ped.filter(p => p.d > S.dia)
  const U = unidades(e); o.edad++; crece(e, h * 30 + ads * .3 + equipo(e, 'marketing') * 120 + U * 60, pesoMarca(x)); if (!U) return; o.nuevas = (o.nuevas ?? 0) * (1 - 1 / 320); const prisa = U > 2 ? lim(o.nuevas / U, 0, 1.2) : 0
  const ob = objetivo(S, e), cu = cubierta(e); o.occ += (ob - o.occ) * .013; const mes = fecha(S.dia).getUTCMonth(), est = x.est?.[mes] ?? 1, van = o.para > 0 ? (o.para--, 0) : 1
  const llena = Math.min(.99, o.occ * est) * Math.min(1, .12 + cu * .95) * van, venta = x.v / 30.4 * U * llena * o.precio * M.precios * mercado(S, e)
  if (venta > 0) { const iva = x.interes ? 0 : .1; vende(S, e, venta, iva); const paro = x.interes ? 1 + Math.max(0, M.paro - 11) * .16 + (M.fase === 'recesion' ? .5 : 0) : 1; gasta(S, e, x.v / 30.4 * U * llena * x.va * M.precios * k.coste * k.ref ** .9 * paro * (x.flete || x.interes ? 1 : mercado(S, e) ** .3), 'directos', iva) }
  gasta(S, e, x.fijo / 30.4 * U * M.precios * k.coste * (1 + prisa * .14) * (1 - x.crudo + x.crudo * energia(S)), 'otros', .1); if (o.l) gasta(S, e, alquilerUnidad(S, e) / 30.4 * o.l, 'local', .1)
  // lo propio se gasta: hay que ir renovándolo
  if (o.u) gasta(S, e, x.e * gastado(x) / (x.vida * 365) * o.u * M.precios, 'otros', .1); o.vend = o.vend * (29 / 30) + venta
  e.satis += (lim(44 + cu * 18 + niv(e, 'producto') * 12 + niv(e, 'clientes') * 10 + k.cal * .6 - Math.max(0, o.occ - .9) * 60 - prisa * 15 + (apretado(e) < 1 ? -6 : 0) + (o.precio < .9 ? 3 : 0), 5, 98) - e.satis) * .015
}
function apuntaU(o: OpInd, S: Estado, t: string, x: string, bien?: boolean) { (o.ult ??= []).unshift({ t, x, d: S.dia, ...(bien ? { bien } : {}) }); if (o.ult.length > 12) o.ult.length = 12 }
function acaba(S: Estado, e: Empresa, f: Fase) {
  const o = opi(e), x = ind(e), p = suerte(e); o.f = null
  if (prob(S, p)) { o.i++; o.fallos = 0; e.marca = lim(e.marca + 5, 1, 100); S.j.prestigio = lim(S.j.prestigio + 2, 0, 100); const q = faseDe(e); apuntaU(o, S, `${f.n}: superado`, q ? `Ahora toca: ${q.n.toLowerCase()}.` : 'Ya podéis vender.', true); nota(S, 'bien', `${e.n} supera: ${f.n[0].toLowerCase()}${f.n.slice(1)}`, q ? `Queda ${x.fases!.length - o.i} ${x.fases!.length - o.i > 1 ? 'pasos' : 'paso'}.` : `Ya se puede fabricar y vender. Encarga ${x.u[2] === 'f' ? 'la primera' : 'el primer'} ${x.u[0]}.`); S.aviso.push({ t: `${e.n}: prueba superada`, d: S.dia }) }
  else { o.fallos++; e.marca = lim(e.marca - 2, 1, 100); for (const p of e.plantilla) p.animo = lim(p.animo - 6, 0, 100); apuntaU(o, S, `${f.n}: ha fallado`, f.mal); nota(S, 'mal', `${e.n}: la prueba falla`, `${f.mal} Repetirla cuesta ${eur(costeFase(S, e))}, y ahora sabéis más.`); S.aviso.push({ t: `${e.n}: la prueba ha fallado`, d: S.dia }) }
}
/** Cada mes puede pasar algo, bueno o malo. */
export function mesIndustria(S: Estado, e: Empresa) {
  const x = ind(e), o = opi(e); if (e.estado !== 'activa' || !vende1(e) || !unidades(e)) return; const vm = Math.max(o.vend, x.v * .2)
  for (const z of x.sustos) if (prob(S, z.p * (z.bien ? .6 + e.satis / 150 : 1.25 - cubierta(e) * .3))) { if (z.occ) o.occ = lim(o.occ + z.occ, .03, .97); if (z.marca) e.marca = lim(e.marca + z.marca, 1, 100); if (z.para) o.para += z.para; if (z.pres) S.j.prestigio = lim(S.j.prestigio + z.pres, 0, 100); const c = (z.e ?? 0) * vm; if (c > 0) gasta(S, e, c, 'otros', 0); else if (c < 0) { e.caja -= c; e.mes.ventas -= c } apuntaU(o, S, z.t, z.x, z.bien); nota(S, z.bien ? 'bien' : 'mal', `${e.n}: ${z.t[0].toLowerCase()}${z.t.slice(1)}`, z.x + (c > 1000 ? ` Cuesta ${eur(c)}.` : c < -1000 ? ` Entran ${eur(-c)}.` : '')); break }
  if (e.neg === 'futbol' && fecha(S.dia).getUTCMonth() === 5) { const q = lim(normal(S, o.occ * 60 + Math.min(40, unidades(e) * 2.6), 13), 0, 100), t = q > 88 ? ['Campeones', 60e6, 14] : q > 74 ? ['Os clasificáis para Europa', 22e6, 7] : q > 50 ? ['Temporada tranquila', 4e6, 0] : q > 34 ? ['Os salváis en la última jornada', 1e6, -2] : ['Descenso', 0, -12]; const pr = (t[1] as number) * lim(unidades(e) / 14, .05, 1) * S.macro.precios; if (pr) { e.caja += pr; e.mes.ventas += pr } e.marca = lim(e.marca + (t[2] as number), 1, 100); if (q <= 34) o.occ *= .7; S.j.prestigio = lim(S.j.prestigio + (t[2] as number) * .5, 0, 100); apuntaU(o, S, t[0] as string, pr ? `Premios por ${eur(pr)}.` : 'Un año para olvidar.', q > 74); nota(S, q > 50 ? 'bien' : 'mal', `${e.n}: ${(t[0] as string)[0].toLowerCase()}${(t[0] as string).slice(1)}`, pr ? `Premios por ${eur(pr)}.` : undefined) }
}
/** Quien trabaja en el aire, en el mar o en la fábrica no necesita mesa en la oficina. */
export const enPlanta = (e: Empresa) => suma(Object.keys(ind(e).gente), p => cuantos(e, p))
/** Quién hace falta para mover lo que hay y lo que está a punto de llegar. */
export function faltaIndustria(S: Estado, e: Empresa): Falta[] {
  const x = ind(e), L: Falta[] = [], f = faseDe(e); if (f) { if (!opi(e).f) return L; const q = pideFase(e), pu = x.gente.cientifico ? 'cientifico' : 'ingeniero', n = cuantos(e, pu); if (n < q) L.push({ puesto: pu, n: q - n, x: `Para ${f.n[0].toLowerCase()}${f.n.slice(1)}`, ...(n === 0 ? { cat: 4 } : {}) }); return L }
  const U = unidades(e) + suma(opi(e).ped.filter(p => p.d - S.dia < 35), p => p.n); for (const p in x.gente) { const q = Math.ceil(x.gente[p] * U * 1.03), n = cuantos(e, p); if (n < q) L.push({ puesto: p, n: q - n, x: `Para que ${x.u[2] === 'f' ? 'las' : 'los'} ${x.u[1]} no paren`, ...(n === 0 && p !== 'futbolista' ? { cat: 4 } : {}) }) } return L.sort((a, b) => b.n - a.n)
}
/** Lo que deja al mes una unidad más, llena como las de ahora. */
export function rentaUnidad(S: Estado, e: Empresa, alq = false) { const x = ind(e), o = opi(e), P = S.macro.precios, k = mods(e), pre = unidades(e) ? o.precio : k.ref, occ = unidades(e) ? Math.max(.1, o.occ) : x.occ * .85, v = x.v * occ * pre * P * mercado(S, e); let g = 0; for (const p in x.gente) g += x.gente[p] * sueldoDe(e, p) * S.macro.sueldos / 12 * 1.32; return v - x.v * occ * x.va * P * k.coste * k.ref ** .9 - x.fijo * P * k.coste * (1 - x.crudo + x.crudo * energia(S)) - g - (alq ? alquilerUnidad(S, e) : x.e * gastado(x) / (x.vida * 12) * P) }
/** Lo que decide la dirección cada semana cuando se le delega. */
export function pilotaIndustria(S: Estado, e: Empresa, c: number) {
  const o = opi(e), x = ind(e), u = e.meses.slice(-3), ben = u.length ? suma(u, m => m.neto - (m.ln ?? 0)) / u.length : 0, sale = u.length ? suma(u, m => m.ventas - m.neto - (m.lv ?? 0) + (m.ln ?? 0)) / u.length : 0
  const busca = () => { if (!o.ronda && e.forma === 'sl' && !e.cot && S.dia - (e.ultRonda?.d ?? -999) > 200 && prob(S, .2 * c)) o.ronda = { meses: 4 } }
  if (faseDe(e)) { if (!o.f) { if (e.caja > costeFase(S, e) * (o.fallos ? .5 : .75) + sale * 3) empiezaFase(S, e); else busca() } o.ads = 0; return }
  o.precio = +lim(mods(e).ref * (1 + ((o.occ - x.occ) * .4 * c + (e.marca - 30) / 480) * (1 - x.va)), .5, 2.6).toFixed(3); o.ads = Math.round(lim(Math.max(o.vend * .03, x.v * (e.marca < 35 ? .07 : .02)) / 30, 0, Math.max(0, e.caja) / 200)); if (!o.auto || o.ped.length > 3) return
  const U = unidades(e), pd = suma(o.ped, p => p.n), m = Math.max(1, Math.floor(U * .1)), llena = o.occ > x.occ * .9 && objetivo(S, e, pd + m) > x.occ * .9 || U + pd === 0
  if (ben < 0 && U > 3 && objetivo(S, e) < x.occ * .8 && prob(S, .4 * c)) { vendeUnidades(S, e, Math.ceil(U * .07), o.l > 0); return }
  if (!llena || pd > U * .3 || (o.nuevas ?? 0) > U * .4 && U > 3 || !prob(S, .3 * c)) return
  const cc = precioUnidad(S, e, m) * m, cr = creditoUnidades(S, e, m), /* la primera tarda en llegar y no vende nada mientras tanto */ res = sale * (x.alq ? 2.4 : 2) + (U ? 0 : sale * x.plazo / 34 + x.fijo * S.macro.precios * 2.5); if (e.caja > cc + res * 1.6 && rentaUnidad(S, e) > 0) compraUnidades(S, e, m); else if (e.caja > cc - cr + res && rentaUnidad(S, e) > cr * (S.macro.euribor + 2.6) / 1200) compraUnidades(S, e, m, false, true); else if (x.alq && e.caja > altaUnidad(S, e) * m + sale * 2.2 && rentaUnidad(S, e, true) > 0 && (ben > 0 || U === 0)) compraUnidades(S, e, m, true); else if (!U && !o.ped.length && e.caja < cc) busca()
}
/** Valor para quien quiera comprarla: lo que gana, lo que tiene y lo que ha investigado. */
/** Dinero que no se puede invertir fuera porque hará falta pronto. */
export function reserva(S: Estado, e: Empresa) { const o = opi(e), x = ind(e), f = faseDe(e), P = S.macro.precios; if (!f) return precioUnidad(S, e, 1) * (unidades(e) ? .5 : 1); const q = x.fases![o.i + 1]; return (o.f ? Math.max(0, o.f.e - o.f.gas) : costeFase(S, e)) + (q ? q.e * P : x.e * P) }
export function valorIndustria(S: Estado, e: Empresa, ben: number, g: number) { const w = e.meses.slice(-24); if (w.length > 12) ben = (ben + suma(w, m => m.neto + m.intereses) * 12 / w.length) / 2; const x = ind(e), o = opi(e); if (!vende1(e)) return valorPruebas(S, e) * .8 + (o.f ? o.f.gas * .35 : 0); const pie = valorUnidad(S, e) * o.u * .88 + suma(o.ped.filter(p => !p.al), p => p.n) * x.e * .8, pat = x.fases ? suma(x.fases, f => f.e) * .4 : 0; return Math.max(pie + pat, ben * lim(x.mult * (1 + g * .6), x.mult * .6, x.mult * 1.8)) }
/** Lo que dura poco hay que reponerlo entero; lo que dura mucho se va arreglando. */
const gastado = (x: Ind) => x.vida < 6 ? .9 : .55
export const nombrePuesto = (p: string) => PUESTOS[p]?.n ?? p
export { negocio, gente }
