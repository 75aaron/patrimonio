// Los departamentos en marcha: quién hay, qué normas siguen, qué se les puede pedir y qué se nota de todo ello.
import { modsIdi } from './nuevo.ts'
import { enGrupos, gente, nomina } from './gente.ts'
import type { Empleado, Empresa, Estado, Reto } from './tipos.ts'
import { eur, fecha, lim, nota, prob, suma, redondo } from './base.ts'
import { DEP_PROY, NORMAS, PROYECTOS_MAS, depsDe, normasDe, type Dep, type Opcion2 } from '../datos/departamentos.ts'
import { TAREAS, type Efecto, type Tarea } from '../datos/tareas.ts'
import { catDe, escalon, rinde } from '../datos/carrera.ts'
import type { Mod, Proyecto } from '../datos/planes.ts'
import { gasta } from './empresa.ts'
import { cuidaInversores, nuevosTratos } from './mesa.ts'
type Res = string | true
/* ---------- normas ---------- */
export const opcion = (e: Empresa, id: string): Opcion2 => { const n = NORMAS.find(n => n.id === id)!; return n.o.find(o => o.id === e.pol?.[id]) ?? n.o[0] }
const TODAS = Object.fromEntries(NORMAS.map(n => [n.id, Object.fromEntries(n.o.map(o => [o.id, o]))])) as Record<string, Record<string, Opcion2>>
/** Suma un efecto de todas las normas fijadas. */
export const norma = (e: Empresa, k: 'animo' | 'pers' | 'nom' | 'pv' | 'fijo' | 'prod' | 'atrae' | 'marca' | 'satis') => { let s = 0; if (e.pol) for (const id in e.pol) s += TODAS[id]?.[e.pol[id]]?.[k] ?? 0; return s }
export const normaPor = (e: Empresa, k: 'cupo' | 'fiel') => { let s = 1; if (e.pol) for (const id in e.pol) s *= TODAS[id]?.[e.pol[id]]?.[k] ?? 1; return s }
export const elegida = (e: Empresa, id: string) => e.pol?.[id]
export const esperaNorma = (S: Estado, e: Empresa, id: string) => Math.max(0, 60 - (S.dia - (e.usos?.['n' + id] ?? -999)))
export function ponNorma(S: Estado, e: Empresa, id: string, o: string): Res {
  const n = NORMAS.find(n => n.id === id)!; if (opcion(e, id).id === o) return true; const f = esperaNorma(S, e, id); if (f) return `Acabáis de cambiarlo. Dadle ${f} días más.`
  const antes = opcion(e, id); (e.pol ??= {})[id] = o; (e.usos ??= {})['n' + id] = S.dia; const d = opcion(e, id), da = (d.animo ?? 0) - (antes.animo ?? 0); if (da) for (const p of e.plantilla) p.animo = lim(p.animo + da * .6, 0, 100)
  nota(S, 'tuyo', `${e.n}: ${n.t[0].toLowerCase()}${n.t.slice(1)}`, `${d.n}. ${d.x}`); return true
}
/** Lo que cuestan al mes las normas, sobre la nómina y las ventas de hoy. */
export const cuestaNormas = (e: Empresa, nomina: number, ventas: number) => ({ gente: norma(e, 'pers') * (e.plantilla.filter(p => !p.beca).length + enGrupos(e)) + norma(e, 'nom') * nomina, otros: norma(e, 'pv') * Math.max(0, ventas) + norma(e, 'fijo') })
/* ---------- personas ---------- */
export const gentes = (e: Empresa, d: Dep) => e.plantilla.filter(p => d.pu.includes(p.puesto))
/** Quien manda en el departamento: el cargo más alto que pueda dirigir. */
export const jefe = (e: Empresa, d: Dep): Empleado | undefined => (e.frente?.[d.id] !== undefined ? gentes(e, d).find(p => p.id === e.frente![d.id]) : undefined) ?? gentes(e, d).filter(p => p.puesto === 'director' || p.puesto === 'encargado' || escalon(p).manda).sort((a, b) => catDe(b) - catDe(a) || b.prod - a.prod)[0]
const rendir = (p: Empleado) => p.prod * rinde(p) * (.6 + p.animo / 175)
/** Cuánta gente pide cada departamento según el tamaño. */
export function pide(e: Empresa, d: string, g = gente(e) + 1) { const n = d === 'direccion' || g < 80 ? g : 80 + (g - 80) * (e.modelo === 'industria' || e.modelo === 'local' ? .16 : .5); return d === 'direccion' ? 1 : d === 'estudios' ? Math.max(.7, n / 60) : d === 'finanzas' ? Math.max(.6, n / 21) : d === 'rrhh' ? Math.max(.6, n / 27) : d === 'legal' ? Math.max(.6, n / 42) : d === 'marketing' ? Math.max(.7, n / 13) : d === 'negocio' ? Math.max(.7, n / 9) : d === 'clientes' ? Math.max(.7, n / 9) : d === 'riesgos' ? Math.max(.7, n / 14 + (e.op.aum ?? 0) / 7e7) : d === 'tecnologia' ? Math.max(.8, n / 14) : Math.max(1, n * .42) }
const cub = (e: Empresa, pu: string[], d: string) => { let s = 0; for (const p of e.plantilla) if (pu.includes(p.puesto)) s += rendir(p); if (e.grupos) for (const g of e.grupos) if (pu.includes(g.puesto)) s += g.n * g.prod * (.6 + g.animo / 175); return s ? s / pide(e, d) : 0 }
export const cubre = (e: Empresa, d: Dep) => cub(e, d.pu, d.id)
/** A partir de una docena de personas, lo que antes se arreglaba hablando necesita a alguien que se ocupe. */
export const hueco = (e: Empresa) => lim((gente(e) - 11) / 26, 0, 1)
export function modDeps(e: Empresa): Mod | null {
  if (!e.plantilla.length) return null; const c = (p: string, d: string) => Math.min(1, cub(e, [p], d)), fin = c('financiero', 'finanzas'), hu = hueco(e), leg = c('abogado', 'legal'), dis = e.modelo === 'saas' || e.modelo === 'producto' ? c('disenador', 'legal') : 0, ges = e.modelo === 'inmo' ? c('gestor', 'marketing') : 0, mk = e.modelo === 'inmo' || e.modelo === 'participada' || e.modelo === 'fondo' ? c('marketing', 'marketing') : 0, ven = e.modelo === 'inmo' || e.modelo === 'participada' ? c('comercial', 'negocio') : 0
  if (!fin && !hu && !leg && !dis && !ges && !mk && !ven) return null
  return { coste: (1 - .022 * fin + .024 * hu * (1 - fin)) * (1 - .035 * ges) * (1 - .004 * leg), cobro: 1 - .2 * fin, cal: 6 * dis, conv: 1 + .05 * dis, dem: 1 + .07 * mk + .06 * ven, vel: 1 + .22 * ges + .16 * mk + .16 * ven, riv: 1 - .02 * leg }
}
/** Todo lo que multiplica por encima del plan: normas, departamentos y empujones de unas semanas. */
export function extras(e: Empresa): Mod[] { const o: Mod[] = []; if (e.pol) for (const id in e.pol) { const m = TODAS[id]?.[e.pol[id]]?.m; if (m) o.push(m) } if (e.imp) for (const i of e.imp) o.push(i.m); if (e.idi) o.push(...modsIdi(e)); if (e.grupoDe) o.push(...e.grupoDe.l); const d = modDeps(e); if (d) o.push(d); return o }
/** Lo que se nota recursos humanos: gente más a gusto y que se va menos. */
export const cuidado = (e: Empresa) => { const r = Math.min(1, cub(e, ['rrhh'], 'rrhh')), hu = hueco(e); return { animo: 5 * r - 6 * hu * (1 - r) + (e.grupoDe?.animo ?? 0), fiel: 1 - .28 * r, atrae: .16 * r } }
export const protegida = (S: Estado, e: Empresa) => opcion(e, 'seguro').id === 'mucho' || S.dia - (e.usos?.contratos ?? -999) < 365 || e.plantilla.some(p => p.puesto === 'abogado')
/* ---------- proyectos ---------- */
export const masProyectos = (e: Empresa): Proyecto[] => PROYECTOS_MAS[e.modelo] ?? []
/** El departamento que lleva cada proyecto. */
export const depProy = (e: Empresa, p: Proyecto) => { const d = (p as Proyecto & { dep?: string }).dep ?? DEP_PROY[p.id] ?? 'direccion'; return depsDe(e).some(x => x.id === d) ? d : 'direccion' }
/** Con mandos intermedios se pueden llevar más cosas a la vez. */
export const maxProyectos = (e: Empresa) => 2 + Math.min(2, Math.floor(depsDe(e).filter(d => d.id !== 'direccion' && jefe(e, d)).length / 2)) + (e.plantilla.some(p => p.puesto === 'director') ? 1 : 0)
/* ---------- tareas ---------- */
export const tareasDe = (e: Empresa, dep: string) => TAREAS.filter(t => t.dep === dep && (!t.solo || t.solo.includes(e.modelo)) && !t.no?.includes(e.modelo))
const ventasMes = (e: Empresa) => { const u = e.meses.slice(-3); return u.length ? suma(u, m => m.ventas - (m.lv ?? 0)) / u.length : 0 }
export const cuestaTarea = (S: Estado, e: Empresa, t: Tarea) => ((t.e ?? 0) + (t.pp ?? 0) * (gente(e) + 1)) * S.macro.precios + (t.nom ?? 0) * nomina(e) + (t.pv ?? 0) * ventasMes(e)
/** Por qué no se puede ahora, o nada si se puede. */
export function pegaTarea(S: Estado, e: Empresa, t: Tarea): string | null {
  const f = t.cada - (S.dia - (e.usos?.[t.id] ?? -9999)), c = cuestaTarea(S, e, t); if (f > 0) return `Otra vez en ${f} días`; if (t.pl && gente(e) < t.pl) return t.pl === 1 ? 'Cuando haya equipo' : `Con ${t.pl} personas`
  if (t.ventas && ventasMes(e) < redondo(t.ventas * S.macro.precios)) return `Con ${eur(redondo(t.ventas * S.macro.precios))} de ventas al mes`; if (t.nom && !e.plantilla.some(p => p.sueldo > 0)) return 'Con alguien en nómina'; if (e.op?.fase === 'desarrollo' && (t.dep === 'marketing' || t.dep === 'negocio') && t.id !== 'cien') return 'Cuando esté lanzada'
  if ((t.f.esp === 'cobrar' || t.f.esp === 'adelantar') && !e.porCobrar.length) return 'Nadie os debe nada'; if (t.f.esp === 'evaluar' && e.plantilla.every(p => p.sabido && (p.vis ?? 2) > 1) && !t.f.prod) return 'Ya los conocéis bien'
  return c && e.caja + (e.bolsillo ? Math.max(0, S.j.efectivo) : 0) < c * 1.21 ? `Cuesta ${eur(c * 1.21)}` : null
}
export function aplica(S: Estado, e: Empresa, n: string, f: Efecto): string {
  const o = e.op, L = (v: number, d: number) => lim(v + d, 0, 100); let x = ''
  if (f.m || f.atrae) (e.imp ??= []).push({ n, m: f.m ?? {}, fin: S.dia + (f.dias ?? 60) }); if (f.marca) e.marca = lim(e.marca + f.marca * (1 - e.marca / 130), 1, 100); if (f.satis) e.satis = L(e.satis, f.satis); if (f.red) S.j.red = L(S.j.red, f.red * (1 - S.j.red / 110)); if (f.pres) S.j.prestigio = L(S.j.prestigio, f.pres); if (f.energia) S.j.energia = L(S.j.energia, f.energia)
  for (const p of e.plantilla) { if (f.animo) p.animo = L(p.animo, f.animo * (f.animo > 0 ? 1.25 - p.animo / 130 : 1)); if (f.prod) p.prod = lim(p.prod + f.prod, .28, 1.8) }
  if (f.fama && o.fama !== undefined) o.fama = L(o.fama, f.fama); if (f.calidad && o.calidad !== undefined) o.calidad = lim(o.calidad + f.calidad * (1 - o.calidad / 115), 5, 100); if (f.interior && o.interior !== undefined) o.interior = L(o.interior, f.interior); if (f.cli && o.clientes) o.clientes *= 1 + f.cli
  if (f.ayuda) { const v = Math.round(lim(2500 + ventasMes(e) * .35, 2500, 90000) / 100) * 100; e.porCobrar.push({ e: v, v: S.dia + 95, q: 'Ayuda pública' }); e.mes.ventas += v; x = ` Son ${eur(v)} y llegan en unos tres meses.` }
  if (f.tratos) nuevosTratos(S, e, f.tratos); if (f.inversores) cuidaInversores(S, e, f.inversores)
  if (f.esp === 'cobrar') { let v = 0; for (const c of e.porCobrar) if (prob(S, .55) && c.q !== 'Ayuda pública') { v += c.e; c.v = Math.min(c.v, S.dia + 5) } x = v ? ` ${eur(v)} en camino.` : ' De momento, solo promesas.' }
  if (f.esp === 'adelantar') { const l = e.porCobrar.filter(c => c.q !== 'Ayuda pública'), v = suma(l, c => c.e); e.porCobrar = e.porCobrar.filter(c => !l.includes(c)); e.caja += v * .965; e.mes.intereses += v * .035; x = ` ${eur(v * .965)} hoy, ${eur(v * .035)} para el banco.` }
  if (f.esp === 'evaluar' || f.esp === 'conocer') { for (const p of e.plantilla) { p.vis = 2; if (f.esp === 'evaluar') p.sabido = true } if (f.esp === 'evaluar') { const l = [...e.plantilla].filter(p => !p.socio).sort((a, b) => b.prod - a.prod); if (l.length > 1) x = ` Quien más rinde: ${l[0].n}. Quien menos: ${l[l.length - 1].n}.` } else { const m = [...e.plantilla].sort((a, b) => a.animo - b.animo)[0]; if (m && m.animo < 60) x = ' Hay al menos una persona pensando en irse.' } }
  return x
}
export function hazTarea(S: Estado, e: Empresa, id: string): { mal: boolean; t: string } {
  const t = TAREAS.find(t => t.id === id)!, no = pegaTarea(S, e, t); if (no) return { mal: true, t: no + '.' }; const c = cuestaTarea(S, e, t); if (c) gasta(S, e, c, t.dep === 'marketing' ? 'marketing' : t.dep === 'rrhh' ? 'personal' : 'otros', t.nom ? 0 : .21); (e.usos ??= {})[id] = S.dia
  const bien = !t.p || prob(S, lim(t.p + (jefe(e, depsDe(e).find(d => d.id === t.dep)!) ? .12 : 0) + (S.j.hab.gestion - 30) / 500, .1, .95)), x = bien ? t.ok + aplica(S, e, t.n, t.f) : (t.ko ?? '') + (t.mal ? aplica(S, e, t.n, t.mal) : ''); nota(S, bien ? 'tuyo' : 'mal', `${e.n}: ${t.n[0].toLowerCase()}${t.n.slice(1)}`, x); return { mal: !bien, t: x }
}
/* ---------- objetivo del trimestre ---------- */
export const RETOS = [{ n: 'Prudente', k: .05, sube: .02, x: 'Un 5 % más' }, { n: 'Exigente', k: .15, sube: .05, x: 'Un 15 % más' }, { n: 'Ambicioso', k: .35, sube: .09, x: 'Un 35 % más' }]
export const mideReto = (e: Empresa, q: Reto['q']) => q === 'clientes' ? (e.modelo === 'fondo' ? e.op.aum : e.op.clientes) ?? 0 : (() => { const u = e.meses.slice(-3); return u.length ? suma(u, m => q === 'ventas' ? m.ventas : m.neto) / u.length : 0 })()
export function fijaReto(S: Estado, e: Empresa, q: Reto['q'], n: number): Res {
  if (e.reto) return 'Ya hay un objetivo en marcha.'; if (e.meses.length < 3) return 'Haced al menos tres meses de cuentas antes.'; const ini = mideReto(e, q); if (ini <= 0) return q === 'beneficio' ? 'Primero hay que dejar de perder dinero.' : 'Todavía no hay nada que medir.'
  e.reto = { q, niv: n, ini, v: ini * (1 + RETOS[n].k), d: S.dia, fin: S.dia + 91 }; (e.imp ??= []).push({ n: 'Objetivo del trimestre', m: { dem: 1 + RETOS[n].sube * .55 }, fin: S.dia + 91 }); for (const p of e.plantilla) p.animo = lim(p.animo - [0, 2, 5][n], 0, 100); return true
}
/* ---------- cada mes ---------- */
export function diaDeps(S: Estado, e: Empresa) {
  if (e.imp?.length && e.imp.some(i => i.fin <= S.dia)) e.imp = e.imp.filter(i => i.fin > S.dia)
  const r = e.reto; if (r && S.dia >= r.fin && fecha(S.dia).getUTCDate() === 2) { e.reto = undefined; const v = mideReto(e, r.q), ok = v >= r.v, k = r.niv; for (const p of e.plantilla) p.animo = lim(p.animo + (ok ? [5, 9, 15][k] : [-2, -4, -7][k]), 0, 100); if (ok) S.j.prestigio = lim(S.j.prestigio + [.4, 1.2, 3][k], 0, 100); nota(S, ok ? 'bien' : 'mal', ok ? `${e.n} cumple el objetivo del trimestre` : `${e.n} no llega al objetivo`, `Se buscaban ${eur(r.v)} y han sido ${eur(v)}.${r.q === 'clientes' && e.modelo !== 'fondo' ? '' : ''}`.replace(/ €/g, r.q === 'clientes' && e.modelo !== 'fondo' ? ' clientes' : ' €')); S.aviso.push({ t: ok ? `Objetivo cumplido en ${e.n}` : `${e.n} no llega a su objetivo`, d: S.dia }) }
}
/** Normas que cuestan, sueldos de enero e intereses del dinero parado. Se llama antes de cerrar las cuentas del mes. */
export function mesDeps(S: Estado, e: Empresa, nomina: number, factor: number) {
  if (e.pol) { const c = cuestaNormas(e, nomina, e.mes.ventas); if (c.gente > 0) gasta(S, e, c.gente * factor, 'personal', 0); if (c.otros > 0) gasta(S, e, c.otros * factor, 'otros'); e.marca = lim(e.marca + norma(e, 'marca'), 1, 100); e.satis = lim(e.satis + norma(e, 'satis') * .14, 0, 100)
    const d = opcion(e, 'dinero').id, libre = e.caja - Math.max(1500, nomina * 2 + e.mes.otros); if (d !== 'cuenta' && libre > 1000) { const i = libre * Math.max(0, S.mundo.bce ?? S.macro.euribor) / 100 * (d === 'letras' ? .93 : .5) / 12; e.caja += i; e.mes.intereses -= i }
    if (fecha(S.dia).getUTCMonth() === 0) { const r = opcion(e, 'revision').id, ipc = lim(S.macro.ipc / 100, 0, .09); if (r !== 'pide') for (const p of e.plantilla) if (!p.beca && !p.socio && S.dia - p.desde > 150) { const k = r === 'ipc' ? ipc : p.prod * rinde(p) > 1.12 ? ipc + .035 : p.prod > .84 ? ipc : 0; p.sueldo = Math.round(p.sueldo * (1 + k) / 100) * 100; if (r === 'merito') p.animo = lim(p.animo + (p.prod > 1.12 ? 8 : p.prod > .84 ? 1 : -6), 0, 100) } } }
}
export { normasDe }
