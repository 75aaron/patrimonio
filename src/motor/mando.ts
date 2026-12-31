// Quien dirige un departamento también decide: contrata, encarga trabajos, lanza proyectos, asciende y resuelve problemas. Tú pones hasta dónde.
import { cargaCampana, paraCampanas } from './cifras.ts'
import { cuantos, gente, nomina } from './gente.ts'
import { persDe } from './personas.ts'
import type { Decision, Empleado, Empresa, Estado } from './tipos.ts'
import { empresaDe, elige, entre, eur, lim, nota, opera, prob, redondo, suma } from './base.ts'
import { depsDe, normasDe, type Dep, type Opcion2 } from '../datos/departamentos.ts'
import type { Tarea } from '../datos/tareas.ts'
import { cargo, rinde } from '../datos/carrera.ts'
import { PUESTOS, negocio } from '../datos/negocios.ts'
import type { Mod } from '../datos/planes.ts'
import { cap, candidatos, contratar, despedir, horas, indemniza, necesaria, gastoFijo, type Candidato } from './empresa.ts'
import { completa, formar, promociona, siguiente, COSTE_CURSO } from './fichajes.ts'
import { cubre, cuestaTarea, depProy, esperaNorma, gentes, hazTarea, jefe, maxProyectos, opcion, pegaTarea, ponNorma, tareasDe } from './departamentos.ts'
import { falta, lanzaProyecto, proyectosDe } from './plan.ts'
import { manos, manosPide } from './local.ts'
import { EVENTOS } from './eventos.ts'
import { engancha, huella } from './deshacer.ts'
import { fam } from './familia.ts'
type Res = string | true
export interface Mando { n: 0 | 1 | 2; tope: number }
export type QueProp = 'gente' | 'tarea' | 'proyecto' | 'sube' | 'forma' | 'echa' | 'norma'
/** c: lo que cuesta hoy · mes: lo que cuesta cada mes · q: quién lo propone */
export interface Propuesta { id: string; dep: string; k: QueProp; t: string; x: string; c: number; mes?: number; dat: any; d: number; fin: number; q: number; n: string; key: string }
/** h: su huella, para poder deshacerlo */
export interface Parte { d: number; dep: string; n: string; t: string; x?: string; c?: number; mal?: boolean; h?: number }
export const MANDOS = [{ t: 'Me pregunta', x: 'Te propone cada cosa y decides tú.' }, { t: 'Decide lo pequeño', x: 'Hasta el gasto que le marques. Lo demás te lo pregunta.' }, { t: 'Decide todo', x: 'Contrata, gasta y cambia normas. Te lo cuenta después.' }]
const ventasMes = (e: Empresa) => { const u = e.meses.slice(-3); return u.length ? suma(u, m => m.ventas - (m.lv ?? 0)) / u.length : 0 }, benMes = (e: Empresa) => { const u = e.meses.slice(-3); return u.length ? suma(u, m => m.neto - (m.ln ?? 0)) / u.length : 0 }
export const topeNormal = (e: Empresa) => Math.max(300, redondo(ventasMes(e) * .08))
export const mandoDe = (e: Empresa, dep: string): Mando => e.mando?.[dep] ?? { n: !e.pide ? 2 : e.delega ? 1 : 0, tope: topeNormal(e) }
export function ponMando(e: Empresa, dep: string, m: Partial<Mando>): void { const a = mandoDe(e, dep), d = depsDe(e).find(d => d.id === dep), p = d && jefe(e, d); if (p && m.n !== undefined && m.n > a.n) p.animo = lim(p.animo + 5 * (m.n - a.n), 0, 100); if (p && m.n !== undefined && m.n < a.n) p.animo = lim(p.animo - 6 * (a.n - m.n), 0, 100); (e.mando ??= {})[dep] = { ...a, ...m } }
/** Cómo de bien decide alguien: su oficio, su escalón y sus ganas. */
export const acierto = (p: Empleado) => lim(p.prod * rinde(p) * (.6 + p.animo / 175), .3, 1.8)
export const criterio = (p: Empleado) => { const a = acierto(p); return a > 1.25 ? 'Decide muy bien' : a > .98 ? 'Decide con criterio' : a > .74 ? 'Acierta más veces que falla' : 'Todavía se equivoca mucho' }
/** Poner a alguien al frente de su departamento aunque no tenga el cargo. */
export function ponAlFrente(S: Estado, e: Empresa, dep: string, id: number | null): Res {
  const F = e.frente ??= {}; if (id === null) { const p = e.plantilla.find(p => p.id === F[dep]); if (p) p.animo = lim(p.animo - 12, 0, 100); delete F[dep]; return true }
  const p = e.plantilla.find(p => p.id === id); if (!p) return 'Ya no está.'; F[dep] = id; p.sueldo = Math.round(p.sueldo * 1.08 / 100) * 100; p.animo = lim(p.animo + 10, 0, 100); nota(S, 'tuyo', `${p.n} se pone al frente en ${e.n}`, `${depsDe(e).find(d => d.id === dep)?.n}. Cobra ya ${eur(p.sueldo)} al año.`); return true
}
/* ---------- qué se le ocurre a cada responsable ---------- */
const vM = (m?: Mod) => { if (!m) return 0; const q = m as Record<string, number>, k = (n: string, p: number) => q[n] === undefined ? 0 : (q[n] - 1) * p; return k('dem', 60) + k('conv', 34) + k('rep', 24) + k('ref', 50) + k('hora', 50) + k('vel', 14) + (q.cal ?? 0) * .7 - k('coste', 70) - k('cobro', 9) - k('riv', 16) }
const vT = (t: Tarea) => { const f = t.f; return (vM(f.m) * (f.dias ?? 60) / 90 + (f.marca ?? 0) * .7 + (f.satis ?? 0) * .6 + (f.animo ?? 0) * .7 + (f.red ?? 0) * .8 + (f.pres ?? 0) + (f.fama ?? 0) * .7 + (f.calidad ?? 0) * .8 + (f.interior ?? 0) * .3 + (f.cli ?? 0) * 60 + (f.prod ?? 0) * 70 + (f.tratos ?? 0) * 3 + (f.inversores ?? 0) * .5 + (f.atrae ?? 0) * 5 + (f.ayuda ?? 0) * 5 + (f.esp === 'cobrar' ? 5 : f.esp === 'evaluar' ? 4 : f.esp ? 2 : 0)) * (t.p ?? 1) }
/** Lo que da una norma menos lo que cuesta, en puntos. */
const vN = (e: Empresa, o: Opcion2) => { const v = Math.max(1500, ventasMes(e)), nom = nomina(e) / 12; return (o.animo ?? 0) * 1.1 + (o.marca ?? 0) * 6 + (o.satis ?? 0) * .35 + (o.prod ?? 0) * 60 + (o.atrae ?? 0) * 7 + (1 - (o.fiel ?? 1)) * 16 + vM(o.m) - ((o.pers ?? 0) * gente(e) + (o.nom ?? 0) * nom + (o.pv ?? 0) * v + (o.fijo ?? 0)) / v * 95 }
const coste = (s: number) => s / 12 * 1.32
/** Qué puesto hace falta en un departamento, si hace falta alguno y se puede pagar. */
export function hueco1(S: Estado, e: Empresa, d: Dep): { puesto: string; x: string } | null {
  if (e.modelo !== 'local' && gente(e) + 1 >= cap(e) || e.modelo === 'participada' || e.modelo === 'industria' || persDe(e).contrata) return null; const pu = d.pu.filter(p => p !== 'director' && p !== 'encargado'); if (!pu.length) return null
  const n = (p: string) => cuantos(e, p), x = negocio(e.neg)?.x ?? {}, o = e.op, sueldo = (p: string) => coste(PUESTOS[p]?.sueldo ?? 24000), libre = e.caja - gastoFijo(S, e) * 2.5, ben = benMes(e), puede = (p: string) => libre > sueldo(p) * 5 && (ben > sueldo(p) * .55 || libre > sueldo(p) * 13)
  let p: string | undefined, t = ''
  if (e.modelo === 'local' && d.id === 'operaciones') { if (manos(S, e) < manosPide(e) * 1.02) { p = x.puesto2 && n(x.puesto2) < n(x.puesto) * .45 + .3 ? x.puesto2 : x.puesto; t = 'No damos abasto en las horas fuertes.' } }
  else if (e.modelo === 'servicios' && d.id === 'operaciones') { const pend = suma(o.proy ?? [], (q: any) => q.hrs - q.hec), sem = pend / Math.max(18, 20 + n(x.puesto) * x.util); if (sem > 5) { p = x.puesto; t = `Tenemos trabajo para ${Math.round(sem)} semanas y los clientes esperan.` } }
  else if (e.modelo === 'saas' && d.id === 'producto') { if (o.fase === 'desarrollo' || n('programador') < 1 + o.clientes * o.precio / 9500) { p = 'programador'; t = 'La lista de cosas por hacer crece más deprisa que nosotros.' } }
  else if (e.modelo === 'producto' && d.id === 'operaciones') { if ((o.ped30 ?? 0) > 220 && !o.tresPL && n('almacen') < o.ped30 / 700) { p = 'almacen'; t = `${Math.round(o.ped30)} pedidos al mes ya no caben en dos manos.` } }
  if (!p && (d.id === 'clientes' || d.id === 'operaciones' && e.modelo === 'producto') && e.modelo !== 'servicios') { const nec = necesaria(S, e) - horas(S, e) / 38 - gente(e); if (nec > .7) { p = pu[0]; t = 'Contestamos tarde y se nota en las reseñas.' } }
  if (!p && !['operaciones', 'producto'].includes(d.id) && cubre(e, d) < .7 && e.plantilla.length > 5) { p = pu.sort((a, b) => n(a) - n(b))[0]; t = 'Hacemos el trabajo de más gente de la que somos.' }
  return p && puede(p) ? { puesto: p, x: t } : null
}
const escoge = (S: Estado, e: Empresa, puesto: string, ac: number): Candidato => candidatos(S, e, puesto).map(c => ({ c, v: c.prod * lim(ac - .3, .1, 1) + c.cv * .6 + entre(S, -.4, .4) / ac - c.sueldo / 90000 })).sort((a, b) => b.v - a.v)[0].c
type Idea = Omit<Propuesta, 'id' | 'd' | 'fin' | 'q' | 'n'>
const rechazado = (S: Estado, e: Empresa, key: string) => S.dia - (e.usos?.['no' + key] ?? -999) < 150
/** Todo lo que podría proponer ahora mismo, con lo que le apetece cada cosa. */
export function piensa(S: Estado, e: Empresa, d: Dep, p: Empleado): Idea | null {
  const ac = acierto(p), L: [number, () => Idea][] = [], G = gentes(e, d), aire = e.caja - gastoFijo(S, e) * 1.6, va = (key: string, w: number, f: () => Idea) => { if (w > 0 && !rechazado(S, e, key) && !e.prop?.some(q => q.key === key)) L.push([w * entre(S, .6, 1.4), f]) }
  if (aire > 0 || G.length) {
    const deps = d.id === 'rrhh' || d.id === 'direccion' ? depsDe(e).filter(q => q.id !== 'direccion') : [d]
    for (const q of deps) { const h = hueco1(S, e, q); if (h && !(e.ofertas ?? []).some((o: any) => o.puesto === h.puesto) && !(e.entran?.length)) va('g' + h.puesto, q === d ? 9 : 6, () => { const c = escoge(S, e, h.puesto, ac); return { dep: q.id, k: 'gente', t: `Contratar a ${c.n}`, x: `${PUESTOS[h.puesto].n}. ${h.x} ${c.frase}`, c: 0, mes: coste(c.sueldo), dat: { ...c, puesto: h.puesto }, key: 'g' + h.puesto } }) }
    for (const t of tareasDe(e, d.id)) { if (t.f.energia || pegaTarea(S, e, t)) continue; const c = cuestaTarea(S, e, t) * 1.21; if (c > aire * .22 + 60) continue; const w = vT(t) * 1.1 - c / Math.max(900, ventasMes(e)) * 7; va('t' + t.id, w * (S.dia - (e.usos?.[t.id] ?? -999) < t.cada * 1.7 ? .5 : 1), () => ({ dep: d.id, k: 'tarea', t: t.n, x: t.x, c, dat: t.id, key: 't' + t.id })) }
    if ((e.proys?.length ?? 0) < maxProyectos(e)) for (const y of proyectosDe(e)) { if (depProy(e, y) !== d.id || e.hechos?.includes(y.id) || e.proys?.some(z => z.id === y.id) || falta(S, e, y)) continue; const c = y.e * S.macro.precios * 1.21; if (c > aire * .4) continue; va('p' + y.id, 6 + vM(y.m) * .5 - c / Math.max(900, ventasMes(e)) * 2, () => ({ dep: d.id, k: 'proyecto', t: y.n, x: `${y.x} Unos ${y.dias} días.`, c, dat: y.id, key: 'p' + y.id })) }
  }
  for (const q of G) { if (q === p || q.socio || q.beca) continue
    const s = siguiente(S, e, q); if (s && !s.no && !s.pronto && q.prod > .92 && aire > 0) va('s' + q.id, q.prom ? 8 : 2.5, () => ({ dep: d.id, k: 'sube', t: `Ascender a ${q.n}`, x: `Sería ${s.n.toLowerCase()} por ${eur(s.sueldo)} al año.${q.prom ? ' Lo ha pedido.' : ''}`, c: 0, mes: coste(s.sueldo - q.sueldo), dat: q.id, key: 's' + q.id }))
    if (q.prod < .64 && S.dia - q.desde > 100 && !rechazado(S, e, 'e' + q.id)) va('e' + q.id, ac > .9 ? 5 : 2, () => ({ dep: d.id, k: 'echa', t: `Prescindir de ${q.n}`, x: `${cargo(q)}. Lleva ${Math.round((S.dia - q.desde) / 30)} meses y no saca el trabajo.`, c: indemniza(S, q), dat: q.id, key: 'e' + q.id }))
    if (S.dia - (q.curso ?? -999) > 420 && (q.pot ?? .4) > .55 && q.prod < 1.35 && aire > 3000) va('f' + q.id, 2.2 + (q.pot ?? 0), () => ({ dep: d.id, k: 'forma', t: `Un curso para ${q.n}`, x: 'Aprende rápido y se nota al volver.', c: COSTE_CURSO * S.macro.precios * 1.21, dat: q.id, key: 'f' + q.id })) }
  if (e.plantilla.length > 2) for (const n of normasDe(e, d.id)) { if (esperaNorma(S, e, n.id)) continue; const a = opcion(e, n.id), va0 = vN(e, a), b = n.o.filter(o => o.id !== a.id).map(o => [vN(e, o), o] as const).sort((x, y) => y[0] - x[0])[0]; if (b && b[0] > va0 + 2.5) va('n' + n.id, 1.4 + (b[0] - va0) * .25, () => ({ dep: d.id, k: 'norma', t: `${n.t}: ${b[1].n[0].toLowerCase()}${b[1].n.slice(1)}`, x: b[1].x, c: 0, dat: [n.id, b[1].id], key: 'n' + n.id })) }
  if (!L.length) return null; L.sort((a, b) => b[0] - a[0]); return L[ac < .75 && L.length > 2 && prob(S, .4) ? Math.min(2, L.length - 1) : 0][1]()
}
/* ---------- hacerlo ---------- */
function ejecuta(S: Estado, e: Empresa, o: Idea): { mal?: boolean; t: string } {
  if (o.k === 'gente') { const p = contratar(S, e, o.dat); completa(S, e); return { t: `${cargo(p)}, ${eur(p.sueldo)} al año.` } }
  if (o.k === 'tarea') return hazTarea(S, e, o.dat)
  const r: Res = o.k === 'proyecto' ? lanzaProyecto(S, e, o.dat) : o.k === 'sube' ? promociona(S, e, o.dat) : o.k === 'forma' ? formar(S, e, o.dat) : o.k === 'norma' ? ponNorma(S, e, o.dat[0], o.dat[1]) : (e.plantilla.some(p => p.id === o.dat) ? (despedir(S, e, o.dat), true) : 'Ya no trabaja aquí.')
  return r === true ? { t: o.x } : { mal: true, t: r }
}
export function apunta(S: Estado, e: Empresa, dep: string, n: string, t: string, x?: string, c?: number, mal?: boolean) { const p: Parte = { d: S.dia, dep, n, t, ...(x ? { x } : {}), ...(c ? { c: Math.round(c) } : {}), ...(mal ? { mal } : {}) }; (e.parte ??= []).unshift(p); engancha(p); if (e.parte.length > 40) e.parte.length = 40 }
/** Lo hace quien lo ha pensado, y queda apuntado cómo volver atrás. */
const hace = (S: Estado, e: Empresa, o: Idea, p: Empleado) => huella(S, { k: 'equipo', key: o.key }, e, () => { const r = ejecuta(S, e, o); if (!r.mal && o.dep === 'marketing') cargaCampana(S, e, o.c / 1.21); if (!(r.mal && o.k !== 'tarea')) apunta(S, e, o.dep, p.n, o.t, r.t, o.c, r.mal); p.animo = lim(p.animo + .8, 0, 100) })
const manda = (e: Empresa, dep: string) => { const d = depsDe(e).find(d => d.id === dep); return d && jefe(e, d) }
/** Le dices que sí a una propuesta. */
export function aprueba(S: Estado, e: Empresa, id: string): { mal?: boolean; t: string } {
  const o = e.prop?.find(p => p.id === id); if (!o) return { mal: true, t: 'Ya no está sobre la mesa.' }; if (o.c && e.caja < o.c) return { mal: true, t: `Cuesta ${eur(o.c)} y en la caja hay ${eur(e.caja)}.` }
  return huella(S, { k: 'equipo', key: o.key }, e, () => { const r = ejecuta(S, e, o); e.prop = e.prop!.filter(p => p !== o); const p = e.plantilla.find(p => p.id === o.q); if (p) p.animo = lim(p.animo + 3, 0, 100); apunta(S, e, o.dep, o.n, o.t, `Con tu visto bueno. ${r.t}`, o.c, r.mal); return r })
}
export function rechaza(S: Estado, e: Empresa, id: string): void { const o = e.prop?.find(p => p.id === id); if (!o) return; e.prop = e.prop!.filter(p => p !== o); (e.usos ??= {})['no' + o.key] = S.dia; const p = e.plantilla.find(p => p.id === o.q); if (p) p.animo = lim(p.animo - (p.ras?.includes('orgulloso') ? 5 : 2), 0, 100) }
const propone = (S: Estado, e: Empresa, o: Idea, p: Empleado) => { (e.prop ??= []).push({ ...o, id: 'x' + ++S.cont, d: S.dia, fin: S.dia + 30, q: p.id, n: p.n }) }
/** Cada lunes: quien dirige piensa, decide si puede o te lo pregunta. */
export function semanaMando(S: Estado, e: Empresa) {
  if (!opera(e) || e.modelo === 'participada' || !e.plantilla.length) return
  if (e.prop?.length) { const pasan = e.prop.filter(o => o.fin <= S.dia || !e.plantilla.some(p => p.id === o.q) || ['sube', 'echa', 'forma'].includes(o.k) && !e.plantilla.some(p => p.id === o.dat)); for (const o of pasan) { const p = e.plantilla.find(p => p.id === o.q); if (p && o.fin <= S.dia) p.animo = lim(p.animo - 1.5, 0, 100) } if (pasan.length) e.prop = e.prop.filter(o => !pasan.includes(o))
    /* si ya no hace falta preguntarte, lo que esperaba se hace */ if (!e.pide) for (const o of [...e.prop]) { if (mandoDe(e, o.dep).n < 2) continue; e.prop = e.prop.filter(q => q !== o); if (o.dep === 'marketing' && o.c / 1.21 > paraCampanas(S, e)) continue; const p = e.plantilla.find(p => p.id === o.q); if (p && e.caja > o.c * 1.5 + (o.mes ?? 0) * 3) hace(S, e, o, p) } }
  const D = depsDe(e); let hay = false
  for (const d of D) { const p = jefe(e, d); if (!p) continue; hay = true; const ac = acierto(p), m = mandoDe(e, d.id); if (d.id === 'direccion' && e.delega && !e.mando?.direccion || !prob(S, .16 + ac * .16)) continue; if (m.n === 0 && (e.prop?.length ?? 0) > 3) continue
    const o = piensa(S, e, d, p); if (!o) continue; const gordo = o.k === 'echa' || o.k === 'norma'
    /* una campaña cabe en la publicidad que has puesto o te la proponen */ const cara = o.dep === 'marketing' && (o.k === 'tarea' || o.k === 'proyecto') && o.c / 1.21 > paraCampanas(S, e); if (cara) { if ((e.prop?.length ?? 0) < 4) propone(S, e, o, p); continue }
    if (m.n === 2 || m.n === 1 && !gordo && o.c <= m.tope && (o.mes ?? 0) <= m.tope) hace(S, e, o, p); else propone(S, e, o, p) }
  /* sin nadie al mando, quien tiene ganas también propone */
  if (!hay && e.plantilla.length > 1 && !(e.prop?.length) && prob(S, .07)) { const p = elige(S, e.plantilla.filter(p => !p.beca)) ?? null, d = p && D.find(d => d.pu.includes(p.puesto)); if (p && d) { const o = piensa(S, e, d, p); if (o && o.k !== 'echa') { if (e.pide) propone(S, e, o, p); else if (o.c <= e.caja * .08 && (o.mes ?? 0) * 8 <= e.caja) hace(S, e, o, p) } } }
}
/* ---------- resolver problemas ---------- */
export const DE: Record<string, string> = { pruebaFloja: 'negocio', lineaPierde: 'negocio', fichaje: 'rrhh', defecto: 'operaciones', granTienda: 'negocio', influencer: 'marketing', proveedor: 'operaciones', granEncargo: 'negocio', pleito: 'legal', accidente: 'rrhh', brecha: 'legal', feria: 'negocio', inspeccion: 'legal', sisa: 'finanzas', sinfactura: 'finanzas', exclusiva: 'negocio', juicio: 'legal', viral: 'marketing', cartel: 'negocio', teletrabajo: 'rrhh', datos: 'legal', casero: 'finanzas', choque: 'rrhh', sueldos: 'rrhh', quemado: 'rrhh', ideaDentro: 'direccion', toxico: 'clientes', hacienda: 'finanzas', convenio: 'rrhh', olaModa: 'marketing', olaAuge: 'negocio', energiaCara: 'finanzas', barcoParado: 'operaciones', encargoPublico: 'negocio', subvencion: 'finanzas', huelga: 'rrhh', robo: 'operaciones', resena: 'marketing', clienteGrande: 'negocio', oficinaRota: 'operaciones', plagio: 'legal', patrocinio: 'marketing', becarios: 'rrhh', software: 'finanzas', retraso: 'operaciones' }
/** Quién podría resolver esa decisión sin ti. */
export function resuelve(S: Estado, d: Decision): { e: Empresa; p: Empleado; dep: Dep; n: number } | null {
  const e = d.dat?.e && empresaDe(S, d.dat.e); if (!e || !DE[d.ev]) return null; const D = depsDe(e); for (const id of [DE[d.ev], 'direccion']) { const q = D.find(x => x.id === id), p = q && jefe(e, q); if (p) return { e, p, dep: q!, n: mandoDe(e, q!.id).n } } return null
}
const balance = (S: Estado, eid?: string) => { const j = S.j; let v = j.efectivo + j.prestigio * 260 + j.red * 200 + (j.animo ?? 60) * 130 + (j.cercanos ?? 60) * 130 + j.energia * 60 + suma(Object.values(S.rel ?? {}), r => r.a) * 25; if (S.fam) { const f = fam(S); v += (f.pa?.am ?? 0) * 170 + suma(f.hi, h => h.am * 90 + suma(Object.values(h.hab), q => q) * 45) + f.salud * 260 - f.mal * 9000 } const e = eid ? empresaDe(S, eid) : undefined
  if (e) { const k = Math.max(1200, ventasMes(e)), n = e.plantilla.length; v += e.caja + suma(e.porCobrar, c => c.e) * .8 - suma(e.porPagar, c => c.e) + k * (e.marca * .05 + e.satis * .06 + (n ? suma(e.plantilla, p => p.animo) / n : 60) * .045 + (e.op.fama ?? 0) * .07 + (e.op.calidad ?? 0) * .05) + suma(e.imp ?? [], i => vM(i.m) * .01 * k * Math.max(0, i.fin - S.dia) / 30) + (e.op.clientes ?? 0) * (e.op.precio ?? 20) * 3 + suma(e.op.proy ?? [], (p: any) => (p.v ?? 0) * .25) + suma(e.plantilla, p => p.sueldo * (acierto(p) - .62) * .5) } return v }
const enCuentas = (S: Estado) => S.j.efectivo + suma(S.empresas, e => e.caja)
/** Prueba cada respuesta en una copia del mundo y se queda con la que mejor sale, según su criterio. no: las que no puede dar · max: lo más que puede gastar · est: 0 mira el peor caso, 1 lo normal, 2 el mejor. Con límites, −1 si ninguna vale. */
export function mejorOpcion(S: Estado, d: Decision, ac: number, q: { no?: number[]; max?: number; est?: number } = {}): number {
  /* los precios, las noticias y la historia no cambian al contestar: no hace falta copiarlos */
  const ev = EVENTOS[d.ev], { bolsa, noticias, huellas, hist, ...R } = S, base = JSON.stringify(R), V: { i: number; v: number; c: number }[] = []; void noticias; void huellas
  ev.op.forEach((o, i) => { if (q.no?.includes(i) || o.no?.(S, d.dat)) return; const L: number[] = []; let c = 0; for (let k = 0; k < 2; k++) { const C: Estado = { ...JSON.parse(base), bolsa, hist, noticias: [], huellas: [] }, x = C.decisiones.find(q => q.id === d.id)?.dat ?? d.dat; C.rng = (C.rng + 7919 * (k + 1) * (i + 3)) | 0; const a = balance(C, d.dat?.e), m = enCuentas(C); let v = 0; try { o.haz(C, x) } catch { v = -1e9 } L.push(v + balance(C, d.dat?.e) - a); c = Math.max(c, m - enCuentas(C)) } V.push({ i, c, v: q.est === 0 ? Math.min(...L) : q.est === 2 ? Math.max(...L) : (L[0] + L[1]) / 2 }) })
  const W = q.max === undefined ? V : V.filter(x => x.c <= q.max! + 1); if (!W.length) return q.max === undefined && !q.no ? ev.calla : -1; W.sort((a, b) => b.v - a.v); return W[W.length > 1 && prob(S, lim(.42 - ac * .28, .03, .4)) ? 1 : 0].i
}
/* ---------- lo que hace quien dirige toda la empresa ---------- */
export const fotoDe = (e: Empresa) => ({ g: e.plantilla.map(p => [p.id, p.n] as const), precio: e.op?.precio, ads: e.op?.ads, tarifa: e.op?.tarifa, local: e.mudanza?.local ?? e.local, tiendas: e.op?.tiendas?.length, ped: e.op?.pedidos?.length, ronda: !!e.op?.ronda })
export function cuentaDireccion(S: Estado, e: Empresa, a: ReturnType<typeof fotoDe>, p: Empleado) {
  const b = fotoDe(e), A = (t: string, x?: string) => apunta(S, e, 'direccion', p.n, t, x); for (const q of e.plantilla) if (!a.g.some(x => x[0] === q.id)) A(`Contrata a ${q.n}`, `${cargo(q)}, ${eur(q.sueldo)} al año.`); for (const [i, n] of a.g) if (!e.plantilla.some(q => q.id === i)) A(`Prescinde de ${n}`)
  if (a.precio && b.precio && Math.abs(b.precio / a.precio - 1) > .045) A(`${b.precio > a.precio ? 'Sube' : 'Baja'} el precio`, `De ${eur(a.precio, a.precio < 100 ? 2 : 0)} a ${eur(b.precio, b.precio < 100 ? 2 : 0)}.`); if (a.tarifa && b.tarifa && Math.abs(b.tarifa / a.tarifa - 1) > .06) A(b.tarifa > a.tarifa ? 'Sube las tarifas' : 'Baja las tarifas')
  if (a.ads !== undefined && Math.abs((b.ads ?? 0) - a.ads) > Math.max(12, a.ads * .5)) A(b.ads > a.ads ? 'Invierte más en anuncios' : 'Recorta anuncios', `${eur(b.ads)} al día.`); if (a.local !== b.local) A('Cambia la oficina'); if ((b.tiendas ?? 0) > (a.tiendas ?? 0)) A('Abre otra tienda'); if ((b.ped ?? 0) > (a.ped ?? 0)) { const u = e.op.pedidos[e.op.pedidos.length - 1]; A(`Encarga ${u.u} unidades`) } if (b.ronda && !a.ronda) A('Sale a buscar inversores')
}
