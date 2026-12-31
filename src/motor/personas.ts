// La empresa se ocupa de su gente: ve quién falta y lo contrata, revisa a cada uno, asciende a los mejores, reparte bonus y busca sitio cuando no caben.
import { huella } from './deshacer.ts'
import type { Empleado, Empresa, Estado } from './tipos.ts'
import { eur, lim, normal, nota, opera, prob, suma } from './base.ts'
import { SS_EMPRESA } from '../datos/fiscal.ts'
import { PUESTOS, negocio } from '../datos/negocios.ts'
import { IND } from '../datos/gigantes.ts'
import { LOCALES } from '../datos/marcas.ts'
import { distrito } from '../datos/barcelona.ts'
import { cargo, catDe, escala, vale } from '../datos/carrera.ts'
import { depsDe } from '../datos/departamentos.ts'
import { cap, candidatos, contratar, despedir, gasta, gastoFijo, horas, indemniza, necesaria, sueldoDe } from './empresa.ts'
import { completa, mercado } from './fichajes.ts'
import { cubre, gentes, jefe, normaPor } from './departamentos.ts'
import { acierto, apunta } from './mando.ts'
import { CONTRATO, mudar, solvente } from './acciones.ts'
import { gestionado } from './mesa.ts'
import { colchon, pautaDe, refHoy, tratosDe } from './libros.ts'
import { cabida, manos, manosPide, tiendas } from './local.ts'
import { CON_NOMBRE, cuantos, engorda, enGrupos, gente, porLlegar } from './gente.ts'
import { faltaIndustria } from './industria.ts'
/** contrata: busca sola a quien falta · asciende · bonus: nada, normal o generoso · echa: prescinde de quien no llega · oficina: se muda cuando no cabe · ritmo: con cuánta prisa crece */
export interface Pers { contrata: boolean; asciende: boolean; bonus: 0 | 1 | 2; echa: boolean; oficina: boolean; ritmo: 0 | 1 | 2 }
export interface Revision { d: number; n: number; x: string; j: string }
export const persDe = (e: Empresa): Pers => ({ contrata: true, asciende: true, bonus: 1, echa: true, oficina: true, ritmo: 1, ...e.pers })
export const ponPers = (e: Empresa, p: Partial<Pers>) => { e.pers = { ...persDe(e), ...p } }
export const RITMOS = [{ n: 'Con calma', x: 'Solo con mucho dinero guardado' }, { n: 'Normal', x: 'Cuando el negocio lo paga' }, { n: 'Deprisa', x: 'Contrata antes de necesitarlo' }]
export const BONUS = [{ n: 'Sin bonus', x: 'Solo el sueldo' }, { n: 'Normal', x: 'Un 8 % del beneficio, según resultados' }, { n: 'Generoso', x: 'Un 16 % del beneficio. Los buenos se quedan' }]
const ben3 = (e: Empresa) => { const u = e.meses.slice(-3); return u.length ? suma(u, m => m.neto - (m.ln ?? 0)) / u.length : 0 }
const alMes = (s: number, pu: string) => s / 12 * (1 + SS_EMPRESA[PUESTOS[pu]?.ss ?? 'oficina'])
/** Lo que quedaría cada mes con la gente y el local de hoy. Donde se cobra a golpes (fondos, despachos, pisos) un mes bueno no cuenta como costumbre. */
export function margenHoy(S: Estado, e: Empresa) { const n = ['fondo', 'servicios', 'inmo'].includes(e.modelo) ? 12 : 3, u = e.meses.slice(-n); return u.length ? suma(u, m => m.ventas - m.directos - m.marketing) / Math.max(n * .7, u.length) - gastoFijo(S, e) : 0 }
/** ¿Se puede pagar un gasto fijo más? Mira la caja, los meses que aguanta y lo que gana. */
export function puedePagar(S: Estado, e: Empresa, c: number, r = persDe(e).ritmo) { const f = gastoFijo(S, e), R = [7, 4.5, 2.5][r], libre = e.caja - Math.max(0, e.ivaRep - e.ivaSop) - Math.max(0, e.fisc.is); return libre > (f + c) * R && (Math.min(ben3(e), margenHoy(S, e)) > c * [1, .6, .25][r] || libre > (f + c) * [26, 15, 9][r]) }
export interface Falta { puesto: string; n: number; cat?: number; x: string }
/** Qué puestos faltan hoy, de lo más urgente a lo menos. */
export function faltan(S: Estado, e: Empresa): Falta[] {
  const L: Falta[] = [], x = negocio(e.neg)?.x ?? {}, o = e.op, n = (p: string) => cuantos(e, p), N = gente(e), mas = (puesto: string, k: number, t: string, cat?: number) => { k = Math.floor(k); if (k > 0 && PUESTOS[puesto]) L.push({ puesto, n: k, x: t, ...(cat !== undefined ? { cat } : {}) }) }
  if (e.modelo === 'local') { const T = tiendas(S, e).length, sent = manosPide(e) - manos(S, e), c = cabida(S, e); if (T > 1) mas('encargado', T - 1 - n('encargado'), 'Cada local necesita a alguien al frente'); if (sent > .35 || (o.colas ?? 0) > .25 && c.gente < c.aforo) { const p = x.puesto2 && n(x.puesto2) < n(x.puesto) * .45 + .3 ? x.puesto2 : x.puesto; mas(p, Math.max(1, sent), 'No dan abasto en las horas fuertes') } }
  else if (e.modelo === 'servicios') { const pend = suma(o.proy ?? [], (q: any) => q.hrs * q.sorp - q.hec), fz = Math.max(18, 20 + n(x.puesto) * x.util), sem = pend / fz; if (sem > 5.5) mas(x.puesto, Math.max(1, n(x.puesto) * Math.min(.35, (sem - 5) / 12)), `Hay trabajo para ${Math.round(sem)} semanas y los clientes esperan`); if (sem < 3.2 && n(x.puesto) > 4 && n('comercial') < n(x.puesto) / 7) mas('comercial', Math.max(1, n(x.puesto) / 7 - n('comercial')), 'Falta quien traiga encargos') }
  else if (e.modelo === 'saas') { const mrr = o.clientes * o.precio, d = n('programador'), q = o.fase === 'desarrollo' ? 2 : 1 + mrr / 9500 / S.macro.sueldos; if (d < q) mas('programador', Math.max(1, Math.min(q - d, 1 + d * .3)), 'La lista de cosas por hacer crece más deprisa que el equipo'); if (o.fase !== 'desarrollo') { if (x.ventas && mrr > 5000 && n('comercial') < mrr / 11500) mas('comercial', Math.max(1, mrr / 11500 - n('comercial')), 'Hay más interesados que gente para atenderlos'); const s = necesaria(S, e) - horas(S, e) / 38 - N; if (s > .7) mas(n('soporte') <= n('marketing') ? 'soporte' : 'marketing', Math.max(1, s), 'Se contesta tarde y se nota') } }
  else if (e.modelo === 'producto') { if (!o.tresPL && o.ped30 > 220 && n('almacen') < o.ped30 / 700) mas('almacen', Math.max(1, o.ped30 / 700 - n('almacen')), `${Math.round(o.ped30)} pedidos al mes no caben en dos manos`); const s = necesaria(S, e) - horas(S, e) / 38 - N; if (s > .7) mas(['soporte', 'marketing', 'comercial', 'disenador'].sort((a, b) => n(a) / ({ soporte: 1.4, marketing: 1.2, comercial: .8, disenador: .5 } as any)[a] - n(b) / ({ soporte: 1.4, marketing: 1.2, comercial: .8, disenador: .5 } as any)[b])[0], Math.max(1, s), 'Hay más trabajo que gente') }
  else if (e.modelo === 'fondo') {
    const C = dineroCasa(S, e), A = gestionado(e), an = n('analista'), q = C < 1.2e5 ? 0 : 1 + (C / 3e6) ** .62, alto = (k: number) => e.plantilla.filter(p => p.puesto === 'analista' && catDe(p) >= k).length
    if (an < q) { const cat = !alto(4) && C > 4e6 ? 4 : alto(6) < Math.floor(C / 4e8) && C > 4e8 ? 6 : alto(5) < Math.floor(C / 9e7) ? 5 : alto(3) < q * .4 ? 3 : prob(S, .5) ? 2 : 1; mas('analista', cat > 3 ? 1 : Math.max(1, (q - an) * .4), cat > 3 ? 'Hay dinero sin nadie que sepa mandarlo' : 'Hay más dinero que gente para invertirlo', cat) }
    if (A > 2e6 && !n('compliance')) mas('compliance', 1, 'La CNMV lo exige con ese dinero de clientes', 2); if (e.estado === 'activa') { const v = Math.min(60, 1 + (A / 2.5e7) ** .6); if (n('comercial') < v && (an > 0 || A > 0)) mas('comercial', Math.max(1, (v - n('comercial')) * .4), 'Falta quien hable con los inversores', 2) }
  } else if (e.modelo === 'industria') L.push(...faltaIndustria(S, e))
  if (N > 5) for (const d of depsDe(e)) { if (d.id === 'direccion' || d.id === 'estudios' && N < 35 && e.modelo !== 'fondo' || ['operaciones', 'producto', 'inversion'].includes(d.id) && (L.length || e.modelo === 'industria')) continue; const pu = d.pu.filter(p => p !== 'director' && p !== 'encargado'); if (!pu.length) continue; const c = cubre(e, d); if (c < .8 && !L.some(l => pu.includes(l.puesto))) { const p = pu.sort((a, b) => n(a) - n(b))[0]; mas(p, Math.max(1, n(p) * (1 - c) * .6), d.id === 'estudios' ? 'Nadie mira qué viene después' : `${d.n} se queda corto para ${N} personas`, !gentes(e, d).some(p => catDe(p) > 3) && N > 14 ? 4 : undefined) } }
  return L
}
/** Todo el dinero que se invierte desde la casa, propio y de otros. */
export const dineroCasa = (S: Estado, e: Empresa) => Math.max(0, e.caja - colchon(S, e)) * pautaDe(e).parte + gestionado(e) + suma(e.libros ?? [], l => l.de === 'casa' ? l.v : 0)
/** Entra alguien concreto, con el escalón que se busca. */
export function ficha(S: Estado, e: Empresa, f: Falta): Empleado {
  const c = candidatos(S, e, f.puesto).sort((a, b) => b.cv * 1.1 - b.sueldo / 9e4 - a.cv * 1.1 + a.sueldo / 9e4)[0], E = escala(f.puesto); if (f.cat !== undefined && f.cat < E.length) { const a = E[f.cat].anos + 1; c.cat = f.cat; c.sueldo = Math.round(mercado(S, e, f.puesto, a, 'grado', f.cat) * (.86 + .16 * c.cv) / 100) * 100 }
  const p = contratar(S, e, c, gente(e) > 12); if (f.cat !== undefined) p.anos = E[Math.min(f.cat, E.length - 1)].anos + 1 + (p.id % 4); completa(S, e); return p
}
/** Cada lunes: si falta alguien y se puede pagar, se contrata. */
export function semanaPersonas(S: Estado, e: Empresa) {
  if (!opera(e) || e.modelo === 'participada') return; const P = persDe(e); if (P.oficina) buscaSitio(S, e); if (!P.contrata) return
  const N = gente(e), L = faltan(S, e).map(f => ({ ...f, n: f.n - porLlegar(e, f.puesto) })).filter(f => f.n > 0), quien = quienContrata(e), u6 = e.meses.slice(-6), v6 = suma(u6, m => m.ventas), /* crecer sin ganar nada con ello no lo aprueba ningún jefe */ prisa = N > 25 && v6 > 0 && !['saas', 'fondo'].includes(e.modelo) ? lim(suma(u6, m => m.neto) / v6 / .05, 0, 1) : 1; let k = 0; if (prisa < .1 && prob(S, .8)) return
  for (const f of L) { if (S.dia - (e.usos?.['nog' + f.puesto] ?? -999) < 150) continue; if (k >= (N > 60 ? 4 : N > 12 ? 2 : 1)) break; const s = sueldoDe(e, f.puesto) * S.macro.sueldos * vale({ puesto: f.puesto, cat: f.cat }), c = alMes(s, f.puesto), sitio = e.modelo === 'local' ? 1e9 : Math.floor(cap(e) * 1.12) - gente(e) - 1; const planta = e.modelo === 'industria' && IND[e.neg].gente[f.puesto] !== undefined; let m = planta ? Math.min(f.n, 400) : Math.min(f.n, sitio, Math.max(1, Math.ceil(N * (N > 30 ? [.012, .024, .045] : [.03, .06, .11])[P.ritmo] * prisa))); while (m > 0 && !(planta ? e.caja > c * m * 2.5 + gastoFijo(S, e) : puedePagar(S, e, c * m))) m = m > 3 ? Math.floor(m * .6) : m - 1; if (m <= 0) continue; k++
    const uno = e.plantilla.length < CON_NOMBRE || (f.cat ?? 0) > 3, t = PUESTOS[f.puesto].n
    huella(S, { k: 'equipo', key: 'g' + f.puesto }, e, () => { if (planta && m > 3) { if (f.cat) { ficha(S, e, { ...f, n: 1 }); m-- } engorda(e, f.puesto, m, Math.round(sueldoDe(e, f.puesto) * S.macro.sueldos / 100) * 100, lim(normal(S, .98, .05), .8, 1.2)); gasta(S, e, m * 700 * S.macro.precios, 'personal'); apunta(S, e, 'rrhh', quien, `Contrata a ${m} personas`, `${t}. ${f.x}.`) }
    else if (uno) { const l: string[] = []; for (let i = 0; i < Math.min(m, 3); i++) l.push(ficha(S, e, f).n); apunta(S, e, 'rrhh', quien, l.length > 1 ? `Contrata a ${l.length} personas` : `Contrata a ${l[0]}`, `${t}. ${f.x}.`) }
    else { engorda(e, f.puesto, m, Math.round(s / 100) * 100, lim(normal(S, .97, .06), .75, 1.2)); if (m > 1) gasta(S, e, m * 900 * S.macro.precios, 'personal'); apunta(S, e, 'rrhh', quien, `Contrata a ${m} ${m > 1 ? 'personas' : 'persona'}`, `${t}. ${f.x}.`) } }) }
  // y si sobra gente y se pierde dinero, el equipo grande se reduce
  if (e.plazas?.length) return
  if (P.echa && N > 10 && ben3(e) < 0 && e.meses.length > 4 && !L.length && e.caja < gastoFijo(S, e) * 5 && prob(S, .3)) recorta(S, e, .06)
  else if (P.echa && N > 2 && N <= 10 && e.meses.length > 4 && e.caja < gastoFijo(S, e) * 3.5 && margenHoy(S, e) < 0 && ben3(e) < 0 && prob(S, .3)) recorta(S, e, .1, 'No entra bastante para pagar a todos.')
}
export const quienContrata = (e: Empresa) => { const p = e.plantilla.filter(p => p.puesto === 'rrhh').sort((a, b) => catDe(b) - catDe(a))[0] ?? e.plantilla.find(p => p.puesto === 'director'); return p?.n ?? 'El equipo' }
/** De quién no se puede prescindir: quien hace lo que se vende va el último, y de lo que hay repetido se va antes. */
const HACE: Record<string, string[]> = { fondo: ['analista'], saas: ['programador'], industria: [], producto: ['almacen'], servicios: [], local: [], inmo: [] }
const vital = (e: Empresa, p: Empleado) => { const x = negocio(e.neg)?.x ?? {}, hace = [...(HACE[e.modelo] ?? []), x.puesto, x.puesto2].includes(p.puesto); return (hace ? 2 : 0) + (cuantos(e, p.puesto) < 2 ? 1 : 0) }
/** Se va una parte de la gente, con su indemnización. */
export const recorta = (S: Estado, e: Empresa, f: number, x = 'Sobraba gente para el trabajo que hay.') => { if (!(S.dia - (e.usos?.norecorta ?? -999) < 150)) huella(S, { k: 'equipo', key: 'recorta' }, e, () => recorta1(S, e, f, x)) }
function recorta1(S: Estado, e: Empresa, f: number, x: string) {
  let q = Math.max(1, Math.round(gente(e) * f)), c = 0, n = 0; for (const g of [...e.grupos ?? []].sort((a, b) => b.n - a.n)) { const k = Math.min(q, Math.ceil(g.n * f * 1.2)); g.n -= k; q -= k; n += k; c += g.sueldo * .11 * k; g.animo = lim(g.animo - 9, 0, 100); if (q <= 0) break } if (e.grupos) e.grupos = e.grupos.filter(g => g.n > 0)
  for (const p of [...e.plantilla].filter(p => !p.socio && p.puesto !== 'director' && catDe(p) < 4).sort((a, b) => vital(e, a) - vital(e, b) || acierto(a) - acierto(b)).slice(0, Math.min(q, 3))) { c += indemniza(S, p); e.plantilla = e.plantilla.filter(x => x !== p); n++ } if (!n) return
  gasta(S, e, c, 'personal', 0); for (const p of e.plantilla) p.animo = lim(p.animo - 6, 0, 100); apunta(S, e, 'rrhh', quienContrata(e), `Prescinde de ${n} ${n > 1 ? 'personas' : 'persona'}`, x, c, true)
}
/* ---------- sitio para todos ---------- */
export const costeOtra = (S: Estado, e: Empresa, l: string) => { const L = LOCALES.find(x => x.id === l)!; return CONTRATO[l].obra * S.macro.precios + L.m2 * distrito(e.distrito).oficina * S.macro.alquiler * 1.18 * 4 }
/** Otra oficina además de la que ya hay. */
export function otraOficina(S: Estado, e: Empresa, l: string, d = e.distrito): string | true { const c = costeOtra(S, e, l); if (e.caja < c * 1.21) return `Hacen falta ${eur(c * 1.21)} para la obra y la fianza.`; gasta(S, e, c, 'local'); const y = (e.otras ??= []).find(o => o.l === l && o.d === d); if (y) y.n++; else e.otras.push({ l, d, n: 1 }); nota(S, 'tuyo', `${e.n} abre otra oficina`, `${LOCALES.find(x => x.id === l)!.n} en ${distrito(d).n}.`); return true }
export function dejaOficina(S: Estado, e: Empresa, i: number): string | true { const o = e.otras?.[i]; if (!o) return 'Ya no está.'; if (gente(e) + 1 > cap(e) - LOCALES.find(l => l.id === o.l)!.cap) return 'No cabríais en lo que queda.'; o.n--; if (o.n < 1) e.otras = e.otras!.filter(x => x !== o); return true }
const buscaSitio = (S: Estado, e: Empresa) => { if (!(S.dia - (e.usos?.nositio ?? -999) < 150)) huella(S, { k: 'equipo', key: 'sitio' }, e, () => buscaSitio1(S, e)) }
function buscaSitio1(S: Estado, e: Empresa) {
  if (e.modelo === 'local' || e.mudanza) return; const n = gente(e) + 1 + porLlegar(e), c = cap(e); if (n < c * .94 || n < 2 && !(persDe(e).contrata && faltan(S, e).some(f => puedePagar(S, e, alMes(sueldoDe(e, f.puesto) * S.macro.sueldos, f.puesto) + 400)))) return
  const i = LOCALES.findIndex(l => l.id === e.local), k = normaPor(e, 'cupo'); for (const l of LOCALES.slice(i + 1)) { if (l.cap * k < n * 1.2) continue; if (!solvente(S, e, l.id) || !puedePagar(S, e, l.m2 * distrito(e.distrito).oficina * S.macro.alquiler * 1.18)) break; if (mudar(S, e, l.id) === true) { apunta(S, e, 'rrhh', quienContrata(e), `Busca una oficina más grande`, `${l.n}: caben ${l.cap}.`); S.aviso.push({ t: `${e.n} se muda: ${l.n.toLowerCase()}`, d: S.dia }) } return }
  if (n > 200) { const l = [...LOCALES].reverse().find(l => l.cap >= 200 && l.cap <= Math.max(300, n * 1.1)); if (l && e.caja > costeOtra(S, e, l.id) * 1.21 + gastoFijo(S, e) * 3 && otraOficina(S, e, l.id) === true) apunta(S, e, 'rrhh', quienContrata(e), 'Abre otra oficina', `${l.n}: caben ${l.cap} más.`) }
}
/* ---------- revisiones, ascensos y bonus ---------- */
/** La nota de alguien este trimestre, de 0 a 100, y por qué. Un buen jefe se equivoca menos al ponerla. */
function califica(S: Estado, e: Empresa, p: Empleado, ojoJefe: number): { n: number; x: string } {
  const ruido = normal(S, 0, 10 - 5 * Math.min(1.2, ojoJefe)), L = (e.libros ?? []).filter(l => l.q === p.id && S.dia - l.ini > 60)
  if (L.length) { const l = L.sort((a, b) => b.v - a.v)[0], h = l.h, ant = (s: number) => h[Math.max(0, h.length - 1 - s)], r = (s: number) => { const a = ant(s); return a ? l.vl / a[1] / (refHoy(S) / l.ref * 100 / a[2]) - 1 : 0 }, tot = l.vl / 100 / (refHoy(S) / l.ref) - 1, an = Math.max(.5, (S.dia - l.ini) / 365), t = tratosDe(e, p.id), tr = t.e > 0 ? lim((t.v / t.e - 1) * 40, -14, 18) : 0; const n = 54 + lim(r(13) * 170, -16, 16) + lim(r(52) * 120, -18, 20) + lim(tot / an * 90, -16, 16) + tr + (p.prod - 1) * 8 + ruido * .5, d = Math.round(r(52) * 100); return { n: lim(n, 0, 100), x: d > 1 ? `Gana al mercado por ${d} puntos en el último año` : d < -1 ? `Va ${-d} puntos por detrás del mercado` : 'Va como el mercado' } }
  const n = lim(56 + (p.prod - 1) * 62 + (p.animo - 62) * .35 + (e.satis - 60) * .08 + ruido, 0, 100); return { n, x: p.prod > 1.25 ? 'Saca más trabajo que nadie' : p.animo < 42 ? 'Trabaja sin ganas' : p.prod > 1.02 ? 'Cumple siempre y ayuda al resto' : p.prod > .82 ? 'Hace su trabajo' : 'No llega a lo que se le pide' }
}
/** Hasta dónde puede subir ya, sin esperar los años de siempre si lo está haciendo muy bien. */
export function ascensoYa(S: Estado, e: Empresa, p: Empleado) { const E = escala(p.puesto), c = catDe(p); if (p.beca || p.puesto === 'director' || p.puesto === 'encargado' || c >= E.length - 1) return null; const x = E[c + 1], son = e.plantilla.filter(q => q.puesto === p.puesto && catDe(q) > c).length, n = cuantos(e, p.puesto); if ((p.anos ?? 3) < x.anos * .6 || S.dia - (p.asc ?? p.desde) < 180 || c + 1 > 5 && son >= 1 + Math.floor(n / 7) || c + 1 === 4 && son >= 1 + Math.floor(n / 5)) return null; return { cat: c + 1, sueldo: Math.round(Math.max(p.sueldo * 1.08, mercado(S, e, p.puesto, p.anos ?? 3, 'grado', c + 1)) / 100) * 100 } }
/** Cada trimestre, quien manda revisa a los suyos. */
export function trimestrePersonas(S: Estado, e: Empresa) {
  if (!opera(e) || !e.plantilla.length || e.modelo === 'participada') return; const P = persDe(e), dir = e.plantilla.find(p => p.puesto === 'director')
  for (const d of depsDe(e)) { const J = jefe(e, d); for (const p of gentes(e, d)) {
    if (p.beca || p.socio || S.dia - p.desde < 60) continue; const j = J && J !== p ? J : dir && dir !== p ? dir : null, q = califica(S, e, p, j ? acierto(j) : .6 + S.j.hab.gestion / 120), R = (p.rev ??= []); R.unshift({ d: S.dia, n: Math.round(q.n), x: q.x, j: j?.n ?? 'Tú' }); if (R.length > 8) R.length = 8
    const de = j?.n ?? quienContrata(e), m2 = R.length > 1 ? (R[0].n + R[1].n) / 2 : R[0].n - 6
    p.animo = lim(p.animo + (q.n - 58) * .07, 0, 100)
    if (P.asciende && m2 >= 71 && R[0].n >= 68 && !(S.dia - (e.usos?.['nos' + p.id] ?? -999) < 330)) { const x = ascensoYa(S, e, p); if (x && puedePagar(S, e, alMes(x.sueldo - p.sueldo, p.puesto), 2)) { huella(S, { k: 'equipo', key: 's' + p.id }, e, () => { const verde = (p.anos ?? 3) < escala(p.puesto)[x.cat].anos; p.cat = x.cat; p.sueldo = x.sueldo; p.asc = S.dia; p.prom = undefined; p.animo = lim(p.animo + 16, 0, 100); if (verde) p.prod = lim(p.prod * .96, .28, 1.8); apunta(S, e, 'rrhh', de, `Asciende a ${p.n}`, `Ahora es ${cargo(p).toLowerCase()}, por ${eur(p.sueldo)} al año. ${q.x}.`) }); if (x.cat > 3) S.aviso.push({ t: `${p.n} asciende en ${e.n}`, d: S.dia }); continue } }
    if (P.asciende && q.n >= 52) { const justo = sueldoDe(e, p.puesto) * vale(p) * S.macro.sueldos * (p.media ? .5 : 1) * (.72 + .3 * p.prod); if (p.sueldo < justo * .95) { const s = Math.round(Math.min(justo, p.sueldo * 1.12) / 100) * 100; if (puedePagar(S, e, alMes(s - p.sueldo, p.puesto), 2)) { p.sueldo = s; p.animo = lim(p.animo + 6, 0, 100) } } }
    if (q.n < 38) { p.avi = (p.avi ?? 0) + 1; if (P.echa && p.avi > 1 && !(S.dia - (e.usos?.['noe' + p.id] ?? -999) < 330) && p.puesto !== 'director' && catDe(p) < 6) { const c = indemniza(S, p); if (e.caja > c * 3) huella(S, { k: 'equipo', key: 'e' + p.id }, e, () => { apunta(S, e, 'rrhh', de, `Prescinde de ${p.n}`, `Dos trimestres seguidos por debajo. ${q.x}.`, c, true); despedir(S, e, p.id, true) }) } } else if (q.n > 52) p.avi = 0
  } }
}
/** En enero se reparte el bonus: del beneficio de la empresa y, a quien invierte, de lo que ha hecho ganar. */
export const bonusAnual = (S: Estado, e: Empresa) => huella(S, { k: 'equipo' }, e, () => bonusAnual1(S, e))
function bonusAnual1(S: Estado, e: Empresa) {
  const P = persDe(e); if (!opera(e) || !P.bonus || !e.plantilla.length || e.modelo === 'participada' || e.meses.length < 9) return
  const b = suma(e.meses.slice(-12), m => m.neto), k = [0, .08, .16][P.bonus], libre = Math.max(0, e.caja - colchon(S, e) * .7), W = e.plantilla.filter(p => !p.beca && S.dia - p.desde > 90).map(p => ({ p, w: p.sueldo * Math.max(0, ((p.rev?.[0]?.n ?? 55) - 40) / 40) })), G = suma(e.grupos ?? [], g => g.n * g.sueldo * .4), tw = suma(W, x => x.w) + G, bolsa = Math.min(Math.max(0, b) * k, libre * .35, (suma(W, x => x.p.sueldo) + G * 2.5) * [0, .35, .8][P.bonus]); let tot = 0
  for (const { p, w } of W) { let v = tw > 0 ? bolsa * w / tw : 0; const l = (e.libros ?? []).filter(l => l.q === p.id); for (const q of l) { const g = q.gan - (q.gan0 ?? 0); q.gan0 = q.gan; if (g > 0 && q.vl / 100 > refHoy(S) / q.ref) v += Math.min(g * [0, .05, .1][P.bonus], p.sueldo * 4, libre * .2) } v = Math.round(v / 50) * 50; if (v < 100) { p.bon = undefined; if ((p.rev?.[0]?.n ?? 0) > 66 && P.bonus) p.animo = lim(p.animo - 5, 0, 100); continue } p.bon = { d: S.dia, e: v }; p.animo = lim(p.animo + Math.min(16, 3 + v / p.sueldo * 60), 0, 100); tot += v }
  const tg = tw > 0 ? bolsa * G / tw : 0; if (tg > 0) { tot += tg; for (const g of e.grupos!) g.animo = lim(g.animo + 5, 0, 100) }
  if (tot > 0) { gasta(S, e, tot * 1.05, 'personal', 0); const mejor = W.filter(x => x.p.bon).sort((a, b) => b.p.bon!.e - a.p.bon!.e)[0]; apunta(S, e, 'rrhh', quienContrata(e), `Reparte ${eur(tot)} en bonus`, mejor ? `El mayor, ${eur(mejor.p.bon!.e)}, para ${mejor.p.n}.` : 'Entre todo el equipo.', tot); nota(S, 'tuyo', `${e.n} reparte ${eur(tot)} en bonus`, mejor ? `El mayor, para ${mejor.p.n}.` : undefined) }
}
/** Cada enero todos cumplen un año más. A los 67, o un poco antes, toca jubilarse. */
export function cumplenAnos(S: Estado, e: Empresa) {
  if (!opera(e) || e.modelo === 'participada') return
  for (const p of [...e.plantilla]) { if (p.edad === undefined) continue; p.edad++; if (p.anos !== undefined) p.anos++; if (p.socio || p.edad < 64 || !(p.edad >= 67 || prob(S, .22))) continue
    e.plantilla = e.plantilla.filter(x => x !== p); const dir = p.puesto === 'director'; if (dir) e.delega = e.plantilla.some(x => x.puesto === 'director'); const a = Math.max(1, Math.round((S.dia - p.desde) / 365))
    nota(S, 'tuyo', `${p.n} se jubila`, `${a} ${a === 1 ? 'año' : 'años'} en ${e.n}. ${dir ? 'Hay que buscar quien dirija.' : 'Le habéis hecho una comida de despedida.'}`); if (dir || catDe(p) > 3) S.aviso.push({ t: `${p.n} se jubila`, x: dir ? 'Dirigía la empresa. Toca buscar a alguien.' : `Deja libre su puesto: ${cargo(p).toLowerCase()}.`, d: S.dia, e: e.id }) }
}
/** Los equipos grandes también cambian: gente que se va, sueldos que suben y ánimo. */
export function mesGrupos(S: Estado, e: Empresa, extra: number, fiel: number) {
  if (!e.grupos?.length) return; const pr = gente(e) + 1 > cap(e)
  for (const g of e.grupos) { const mer = sueldoDe(e, g.puesto) * S.macro.sueldos; if (g.sueldo < mer) g.sueldo += (mer - g.sueldo) * .06; g.animo += (lim(63 + (g.sueldo / mer - 1) * 90 + (pr ? -14 : 4) + extra + (e.caja < 0 ? -22 : 0), 5, 96) - g.animo) * .15; g.prod = lim(g.prod + (1.02 - g.prod) * .02, .4, 1.5); const va = g.n * (g.animo < 45 ? .05 : g.animo < 60 ? .02 : .009) * fiel; g.n = Math.max(0, g.n - Math.floor(va) - (prob(S, va % 1) ? 1 : 0)) } e.grupos = e.grupos.filter(g => g.n > 0)
}
export { enGrupos }
