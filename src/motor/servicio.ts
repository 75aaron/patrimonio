// Quien trabaja para ti: la asistenta que se ocupa de tus cosas, la gente de casa y quien cuida tu dinero.
import type { Estado } from './tipos.ts'
import { activas, elige, empresaDe, entero, entre, eur, lim, nota, normal, prob, suma } from './base.ts'
import { FIJOS, OFICIOS, RECADOS, oficio, type Oficio, type Papel, type Recado } from '../datos/servicio.ts'
import { GENTE_F, GENTE_M } from '../datos/estudios.ts'
import { caraNombre } from '../datos/caras.ts'
import { EMPRESARIOS, empresario } from '../datos/empresarios.ts'
import { patrimonio, valorPiso } from './valor.ts'
import { conoce, conocidos, suma_a } from './relaciones.ts'
import { EVENTOS } from './eventos.ts'
import { aprueba } from './mando.ts'
import { engancha, huella } from './deshacer.ts'
import { eligen, importante, responde } from './reglas.ts'
import { cuesta, falta as faltaPlan, haz as hazPlan } from './ocio.ts'
import { OCIO } from '../datos/ocio.ts'
import { pon, saca } from './ahorro.ts'
import { cajaDe } from './bolsa.ts'
import type { Cuenta } from './tipos.ts'
import { consejo } from './consejo.ts'
import { generaInmueble } from './inmo.ts'
import { tipoInm } from '../datos/inmuebles.ts'
import { distrito } from '../datos/barcelona.ts'
import { compra, enUso } from './llevar.ts'
import { publica } from './fichajes.ts'
import { HOGARES } from '../datos/marcas.ts'
type Res = string | true
/** k: cómo de bien trabaja (0,5 a 1,5) · fijo: lo que hace cada semana, con su límite */
export interface Sirve { id: number; r: Papel; n: string; cara: string; sueldo: number; mes: number; k: number; animo: number; d: number; x: string }
export interface Encargo { id: number; r: string; d: number; fin: number; dat?: any }
export interface Hecho2 { d: number; t: string; x?: string; mal?: boolean; h?: number }
const RASGO = ['No se le escapa una fecha.', 'Viene de un hotel de cinco estrellas.', 'Habla cuatro idiomas y calla en todos.', 'Ocho años con la misma familia.', 'Empezó hace poco y aprende rápido.', 'Pregunta dos veces y hace las cosas una.', 'Trabajó para un futbolista.', 'Muy puntual. Algo seca.', 'Resuelve antes de contarte el problema.', 'La recomienda tu gestoría.']
export const gente = (S: Estado): Sirve[] => S.j.casa?.g ?? []
export const tiene = (S: Estado, r: Papel) => gente(S).find(g => g.r === r)
/** Quien se ocupa de tus asuntos, si hay alguien. */
export const mano = (S: Estado) => tiene(S, 'gabinete') ?? tiene(S, 'asistente') ?? tiene(S, 'horas')
const hogarM2 = (S: Estado) => { const i = S.j.hogar === 'propio' && S.inmuebles.find(i => i.id === S.j.hogarPropio); return i ? i.m2 : HOGARES.find(h => h.id === S.j.hogar)?.m2 ?? 60 }
export const m2Casa = hogarM2
const jardin = (S: Estado) => { const i = S.j.hogar === 'propio' && S.inmuebles.find(i => i.id === S.j.hogarPropio); return i ? i.tipo === 'casa' : S.j.hogar === 'pedralbes' }
/** Por qué todavía no tiene sentido contratar a alguien así. */
export function pega(S: Estado, o: Oficio): string | null {
  const p = o.pide; if (o.g === 'casa' && ['padres', 'habitacion'].includes(S.j.hogar)) return 'Cuando tengas casa propia'; if (tiene(S, o.id)) return 'Ya trabaja para ti'
  if (p?.m2 && hogarM2(S) < p.m2) return `En una casa de más de ${p.m2} m²`; if (p?.jardin && !jardin(S)) return 'Cuando tengas jardín'; if (p?.coche && !enUso(S, 'coche')) return 'Necesita un coche'; if (p?.tengo && patrimonio(S) < p.tengo) return `Con un patrimonio de ${eur(p.tengo)}`; return null
}
export const cuestaMes = (g: Sirve) => g.sueldo ? g.sueldo / 12 * 1.33 : g.mes
export const costeServicio = (S: Estado) => suma(gente(S), cuestaMes)
/** Tres personas para cada puesto. Cambian cada quince días. */
export function aspirantes(S: Estado, r: Papel): Sirve[] {
  const C = S.j.casa ??= { g: [], fijo: {}, rec: [], parte: [] }, w = C.busca; if (w && w.r === r && S.dia - w.d < 15) return w.l
  const o = oficio(r), l: Sirve[] = []; for (let i = 0; i < 3; i++) { const f = prob(S, .6), [a, b] = elige(S, f ? GENTE_F : GENTE_M), n = `${a} ${elige(S, b)}`, k = lim(normal(S, [.82, 1, 1.2][i], .11), .5, 1.5), p = .72 + k * .28 + entre(S, -.04, .05), K = S.macro.sueldos; if (l.some(x => x.n === n)) { i--; continue } l.push({ id: ++S.cont, r, n, cara: caraNombre(n, [S.j.aspecto.cara, ...l.map(x => x.cara), ...C.g.map(x => x.cara)]), sueldo: o.sueldo ? Math.round(o.sueldo * p * K / 100) * 100 : 0, mes: o.mes ? Math.round(o.mes * p * S.macro.precios / 5) * 5 : 0, k, animo: 78, d: S.dia, x: elige(S, RASGO.filter(q => !l.some(y => y.x === q))) }) }
  C.busca = { r, d: S.dia, l }; return l
}
export function emplea(S: Estado, g: Sirve): Res {
  const o = oficio(g.r), no = pega(S, o); if (no) return no + '.'; const m = cuestaMes(g); if (S.j.efectivo < m * 2) return `Ten al menos ${eur(m * 2)} a mano: son dos meses.`; const C = S.j.casa!; if (o.g === 'asiste') for (const x of C.g.filter(x => oficio(x.r).g === 'asiste')) prescinde(S, x.id)
  C.g.push({ ...g, d: S.dia, animo: 80 }); C.busca = undefined; if (o.g === 'asiste' && !Object.keys(C.fijo).length) for (const f of ['suyos', 'agenda'].slice(0, o.cabe)) C.fijo[f] = { on: true, tope: FIJOS.find(x => x.id === f)!.tope?.[1][0] }; recorta(S); nota(S, 'tuyo', `${g.n} empieza a trabajar para ti`, o.hace); return true
}
export function prescinde(S: Estado, id: number): Res { const C = S.j.casa, g = C?.g.find(x => x.id === id); if (!C || !g) return 'Ya no trabaja para ti.'; const v = g.sueldo ? g.sueldo / 365 * 20 * Math.max(.3, (S.dia - g.d) / 365) : 0; S.j.efectivo -= v; C.g = C.g.filter(x => x !== g); if (!mano(S)) { C.rec = [] } recorta(S); nota(S, 'tuyo', `${g.n} deja de trabajar para ti`, v > 1 ? `Indemnización de ${eur(v)}.` : undefined); return true }
/* ---------- lo que hace cada semana ---------- */
export const cabeFijos = (S: Estado) => { const m = mano(S); return m ? oficio(m.r).cabe ?? 0 : 0 }
export const activos = (S: Estado) => FIJOS.filter(f => S.j.casa?.fijo[f.id]?.on)
export const hace = (S: Estado, f: string) => !!mano(S) && !!S.j.casa?.fijo[f]?.on
const recorta = (S: Estado) => { const l = activos(S), n = cabeFijos(S); if (n) for (const f of l.slice(n)) S.j.casa!.fijo[f.id].on = false }
export function cambiaFijo(S: Estado, id: string, tope?: number): Res { const C = S.j.casa; if (!C || !mano(S)) return 'No tienes a nadie que lo haga.'; const f = FIJOS.find(f => f.id === id)!, a = C.fijo[id]; if (tope !== undefined) { C.fijo[id] = { on: true, tope: Math.max(0, Math.round(tope)) }; if (id === 'caja') cuadra(S, true); return true } if (a?.on) { a.on = false; return true } if (activos(S).length >= cabeFijos(S)) return `${mano(S)!.n.split(' ')[0]} no da para más de ${cabeFijos(S)}. Quita otro antes.`; C.fijo[id] = { on: true, tope: a?.tope ?? f.tope?.[1][1] }; if (id === 'caja') cuadra(S, true); return true }
/** Lo que la asistencia tiene dando intereses por ti: vuelve al momento si compras algo que cuesta más de lo que llevas a mano. */
const aparte = (S: Estado) => S.j.casa?.fijo.caja?.on && mano(S) ? S.ahorro?.find(h => h.t === 'cuenta') : undefined
export const tienes = (S: Estado) => S.j.efectivo + (aparte(S)?.v ?? 0)
export const saldo = (S: Estado, c: Cuenta) => c === 'personal' ? tienes(S) : cajaDe(S, c)
/** Hace algo con todo tu dinero delante y luego vuelve a apartar lo que sobre. Si no sale, todo queda como estaba. */
export function conTodo<T>(S: Estado, f: (S: Estado) => T, falla: (r: T) => boolean): T | undefined {
  const h = aparte(S); if (!h || h.v < 1) return undefined; const v = h.v; S.j.efectivo += v; h.v = 0; h.e = 0; const r = f(S), pone = falla(r) ? v : lim(S.j.efectivo - (S.j.casa!.fijo.caja.tope ?? 5000), 0, v); S.j.efectivo -= pone; h.v += pone; h.e += pone; if (h.v < 1) S.ahorro = S.ahorro!.filter(x => x !== h); if (!falla(r) && v - pone > 400) cuenta(S, `Trae ${eur(v - pone)} a tu cuenta`, 'Te hacía falta para pagar.'); return r
}
/** Deja en tu cuenta justo lo que has pedido: lo que sobra se va a dar intereses y lo que falta vuelve. */
export function cuadra(S: Estado, sobra: boolean) {
  const F = S.j.casa?.fijo.caja; if (!F?.on || !mano(S)) return; const M = F.tope ?? 5000, h = S.ahorro?.find(h => h.t === 'cuenta'), dif = S.j.efectivo - M, ruido = Math.max(400, M * .08)
  if (sobra && dif > Math.max(50, M * .03)) { const v = Math.floor(dif / 10) * 10; if (pon(S, 'cuenta', v) === true && v > ruido) cuenta(S, `Pone ${eur(v)} a dar intereses`, `Te deja ${eur(S.j.efectivo)} a mano.`) }
  else if (dif < -1 && h && h.v > 1) { const v = Math.min(h.v, -dif); if (saca(S, h.id, v) === true && v > ruido) cuenta(S, `Trae ${eur(v)} a tu cuenta`, S.j.efectivo >= M - 2 ? `Vuelves a tener ${eur(S.j.efectivo)} a mano.` : 'Es todo lo que quedaba dando intereses.') }
}
export function cuenta(S: Estado, t: string, x?: string, mal?: boolean) { const C = S.j.casa!, p: Hecho2 = { d: S.dia, t, ...(x ? { x } : {}), ...(mal ? { mal } : {}) }; C.parte.unshift(p); engancha(p); if (C.parte.length > 40) C.parte.length = 40 }
/* ---------- recados ---------- */
export const cabeRecados = (S: Estado) => { const m = mano(S); return m ? oficio(m.r).sueltos ?? 0 : 0 }
export function faltaRecado(S: Estado, r: Recado): string | null { if (!mano(S)) return 'Necesitas a alguien que te ayude'; if (S.j.casa!.rec.some(x => x.r === r.id)) return 'Está en ello'; if (S.j.casa!.rec.length >= cabeRecados(S)) return 'Ahora está con otra cosa'; const w = r.cada - (S.dia - (S.vistos['rc' + r.id] ?? -999)); if (w > 0) return `Otra vez en ${w} días`; if (r.con === 'cosa' && !S.j.cosas.length) return 'No tienes nada que vender'; if (r.con === 'persona' && !conocidos(S).length) return 'Todavía no conoces a nadie'; if (r.con === 'empresa' && !activas(S).some(e => !e.delega)) return 'No hay ninguna sin dirección'; if (r.id === 'cena' && ['padres', 'habitacion'].includes(S.j.hogar)) return 'En tu casa no cabe nadie más'; const c = (r.e ?? 0) * S.macro.precios; return S.j.efectivo < c ? `Cuesta ${eur(c)}` : null }
export function encarga(S: Estado, id: string, dat?: any): Res { const r = RECADOS.find(r => r.id === id)!, no = faltaRecado(S, r); if (no) return no + '.'; const m = mano(S)!; if (r.e) S.j.efectivo -= r.e * S.macro.precios; S.vistos['rc' + id] = S.dia; S.j.casa!.rec.push({ id: ++S.cont, r: id, d: S.dia, fin: S.dia + Math.max(1, Math.round(entero(S, r.dias[0], r.dias[1]) / (.5 + m.k * .5))), dat }); return true }
function acaba(S: Estado, q: Encargo) {
  const m = mano(S); if (!m) return; const k = m.k, r = RECADOS.find(x => x.id === q.r)!, A = (t: string, x: string, mal = false) => { cuenta(S, t, x, mal); S.aviso.push({ t: `${m.n.split(' ')[0]}: ${t[0].toLowerCase()}${t.slice(1)}`, d: S.dia }) }
  switch (q.r) {
    case 'inmueble': { let best = null as ReturnType<typeof generaInmueble> | null; for (let i = 0; i < 30; i++) { const o = generaInmueble(S, q.dat?.tipo ?? 'piso', q.dat?.d); if (q.dat?.max && o.dat.pide > q.dat.max) continue; const v = o.dat.pide / valorPiso(S, { ...o.dat, distrito: o.distrito! }); if (!best || v < best.dat.pide / valorPiso(S, { ...best.dat, distrito: best.distrito! })) best = o; if (i > 5 + k * 6) break }
      if (!best) return A('No hay nada por ese precio', `Ha llamado a veinte agencias. Sube el presupuesto o cambia de barrio.`, true); const v0 = best.dat.pide; best.dat.pide = Math.round(v0 * (1 - .02 - k * entre(S, .01, .035)) / 500) * 500; best.dat.regateado = true; best.dat.mano = true; best.txt = `Lo ha encontrado ${m.n} y ya ha rebajado ${eur(v0 - best.dat.pide)}.`; best.vence = S.dia + 25; S.ops.push(best); return A('Te ha encontrado un inmueble', `${tipoInm(best.dat.tipo).n} en ${best.t}, ${distrito(best.distrito!).n}: ${eur(best.dat.pide)}. Te lo guardan 25 días.`) }
    case 'reunion': { const a = Object.keys(S.rel ?? {}).length, l = EMPRESARIOS.filter(x => !S.rel?.[x.id]); if (!l.length) return A('Ya conoces a todo el mundo', 'No queda nadie a quien llamar.'); if (prob(S, .5 + k * .3)) { conoce(S); if (Object.keys(S.rel ?? {}).length > a) { const n = Object.keys(S.rel!).pop()!; suma_a(S, n, 6); return A(`Tienes una reunión con ${empresario(n).n}`, 'Una hora, sin prisa. Os habéis caído bien.') } } S.j.red = lim(S.j.red + 1, 0, 100); return A('No hay hueco para esa reunión', 'Le han dado largas en tres despachos. Volverá a probar.', true) }
    case 'vender': { const i = S.j.cosas.findIndex(c => c.id === q.dat); if (i < 0) return A('No había nada que vender', 'Ya no lo tienes.', true); const c = S.j.cosas[i], v = Math.round(c.v * (.94 + k * entre(S, .02, .09))); S.j.efectivo += v; S.j.cosas.splice(i, 1); return A(`Ha vendido ${compra(c.id)?.n ?? 'lo que le pediste'}`, `${eur(v)}, ya en tu cuenta. En una tienda habrían sido ${eur(c.v * .92)}.`) }
    case 'regalo': { suma_a(S, q.dat, 6 + k * 6); return A(`A ${empresario(q.dat).n} le ha encantado`, 'Te ha escrito para darte las gracias.') }
    case 'cena': { S.j.cercanos = lim((S.j.cercanos ?? 60) + 5, 0, 100); S.j.animo = lim((S.j.animo ?? 62) + 5, 0, 100); S.j.red = lim(S.j.red + 2 + k * 2, 0, 100); for (const x of conocidos(S).sort(() => entre(S, -1, 1)).slice(0, 3)) suma_a(S, x.id, 4 + k * 2); return A('La cena sale redonda', 'Los últimos se van a las dos. Alguien pregunta quién lo ha organizado.') }
    case 'banco': { S.vistos.gestora = S.dia; S.vistos.gestoraK = Math.max(S.vistos.gestoraK ?? 0, .5 + k * .5); return A('Los bancos afinan más', `Tres entidades compiten por ti. Durante tres meses pedir un préstamo sale más barato.`) }
    case 'director': { const e = empresaDe(S, q.dat); if (!e || e.estado !== 'activa') return A('Ya no hace falta nadie', 'La empresa no está en marcha.', true); e.ofertas = (e.ofertas ?? []).filter((o: any) => o.puesto !== 'director'); const c0 = e.caja; e.caja = Math.max(e.caja, 9e9); const r2 = publica(S, e, { puesto: 'director', canal: 'red', nivel: 'grado', anos: 8, sueldo: 62000 }); e.caja = c0; if (r2 !== true) { S.j.red = Math.max(S.j.red, 12.5); publica(S, e, { puesto: 'director', canal: 'red', nivel: 'grado', anos: 8, sueldo: 62000 }) } const o = (e.ofertas ?? []).find((o: any) => o.puesto === 'director'); if (o) { o.quedan = 3; o.hasta = S.dia + 5 } return A(`Tiene tres nombres para dirigir ${e.n}`, 'Llegan estos días. Los verás en Equipo.') }
    case 'informe': { const l = activas(S).map(e => { const c = consejo(S, e); return `${e.n}: ${c ? c.x : 'sin nada urgente.'}` }); const vac = S.inmuebles.filter(i => i.de === 'personal' && i.uso === 'vacio' && !i.anuncio).length; if (vac) l.push(`Tienes ${vac === 1 ? 'un inmueble parado' : `${vac} inmuebles parados`}: anúncialos.`); if ((S.j.animo ?? 62) < 45) l.push('Y tú necesitas un descanso.'); return A('Informe de lo tuyo', l.join(' ') || 'Todo en orden. No es habitual.') }
    case 'recibos': { S.vistos.recibos = S.dia; return A('Gastas un poco menos', `Ha cambiado la luz, dos seguros y cinco suscripciones que no usabas. Un ${Math.round(5 + k * 5)} % menos durante un año.`) }
    case 'escapada': { S.j.animo = lim((S.j.animo ?? 62) + 9 + k * 3, 0, 100); S.j.energia = lim(S.j.energia + 9, 0, 100); return A(elige(S, ['Dos días en una casa de payés sin cobertura', 'Un hotel pequeño frente al mar de Begur', 'Una cabaña con sauna en la Cerdanya']), 'Has dormido diez horas. Dos veces.') }
  } void r
}
/* ---------- el paso del tiempo ---------- */
export function diaServicio(S: Estado) {
  const C = S.j.casa; if (!C) return; const m = mano(S)
  if (C.rec.length) { const l = C.rec.filter(q => q.fin <= S.dia); if (l.length) { C.rec = C.rec.filter(q => q.fin > S.dia); for (const q of l) acaba(S, q) } }
  if (!m) return; const k = m.k, F = C.fijo, n1 = m.n.split(' ')[0]
  if (F.agenda?.on || F.plazo?.on) for (const d of [...S.decisiones]) { const v = EVENTOS[d.ev], q = d.vence - S.dia; if (F.plazo?.on && q === 5 && !d.dat?.pro && !v.grave) { d.vence += 14; d.dat = { ...d.dat, pro: 1 }; cuenta(S, 'Ha conseguido dos semanas más', v.tit(S, d.dat)) } else if (F.agenda?.on && d.vence - S.dia === 3 && !v.grave && !importante(S, d) && S.auto?.r[d.ev]?.o !== 'pregunta') { const i = eligen(S, d); if (i >= 0) responde(S, d, i, m.n) } }
  cuadra(S, S.dia % 7 === 2); if (S.dia % 7 !== 2) return
  /* una vez por semana */
  if (F.ocio?.on && !S.j.fuera && !S.j.baja && (S.j.animo ?? 62) < 74) { const lleva = S.vistos.srvOcioM === Math.floor(S.dia / 30) ? S.vistos.srvOcio ?? 0 : 0, tope = (F.ocio.tope ?? 300) * S.macro.precios - lleva, l = OCIO.filter(p => p.dias < 4 && !faltaPlan(S, p) && cuesta(S, p) <= Math.min(tope, S.j.efectivo * .3)).sort((a, b) => b.animo / (1 + (S.vistos['on' + b.id] ?? 0) * .25) - a.animo / (1 + (S.vistos['on' + a.id] ?? 0) * .25)); const p = l[0]; if (p) { const c = cuesta(S, p); if (!(S.dia - (S.vistos['nov' + p.id] ?? -999) < 200)) huella(S, { k: 'casa', key: 'v' + p.id, n: m.n }, null, () => { if (hazPlan(S, p.id) === true) { S.vistos.srvOcioM = Math.floor(S.dia / 30); S.vistos.srvOcio = lleva + c; cuenta(S, `Te ha reservado: ${p.n[0].toLowerCase()}${p.n.slice(1)}`, c ? `${eur(c)}. ${p.x}` : p.x) } }) } }
  if (F.suyos?.on && (S.j.cercanos ?? 60) < 82 && S.dia % 14 < 7) { const c = Math.min((F.suyos.tope ?? 60) / 2, S.j.efectivo * .05); if (c > 8) { S.j.efectivo -= c; S.j.cercanos = lim((S.j.cercanos ?? 60) + 2.2 + Math.log10(c) * k, 0, 100); if (prob(S, .3)) cuenta(S, elige(S, ['Flores para tu madre', 'Ha reservado mesa para el domingo con los tuyos', 'Se ha acordado de un cumpleaños que tú no', 'Un regalo para tu sobrina']), `${eur(c)}.`) } }
  if (F.gente?.on) { const l = conocidos(S).filter(x => S.dia - S.rel![x.id].ult > 45 && S.rel![x.id].a > 0); for (const x of l.slice(0, 2)) suma_a(S, x.id, 1.6 + k * 1.6) }
  if (F.cobros?.on) for (const e of activas(S)) for (const c of e.porCobrar) if (c.q !== 'Ayuda pública' && c.v > S.dia + 3) c.v -= prob(S, k * .7) ? 3 : 1
  if (F.gangas?.on) for (const o of S.ops) if ((o.tipo === 'piso') && !o.dat.mano) { const v = valorPiso(S, { ...o.dat, distrito: o.distrito! }), r = o.dat.pide / v; if (r < .955 && prob(S, .25 + k * .4)) { o.dat.mano = true; if (!o.dat.regateado) { o.dat.regateado = true; o.dat.pide = Math.round(o.dat.pide * (1 - .012 - k * .018) / 500) * 500 } cuenta(S, `Mira ${o.t}`, `${tipoInm(o.dat.tipo).n} en ${distrito(o.distrito!).n} por ${eur(o.dat.pide)}: un ${Math.round((1 - o.dat.pide / v) * 100)} % por debajo de lo que vale.`); S.aviso.push({ t: `${n1} ha visto una ganga en ${distrito(o.distrito!).n}`, d: S.dia }) } }
  if (F.equipo?.on) for (const e of activas(S)) for (const o of [...e.prop ?? []]) if (o.k !== 'echa' && o.c <= (F.equipo.tope ?? 2000) && (o.mes ?? 0) <= (F.equipo.tope ?? 2000) && S.dia - o.d > 4 && e.caja > o.c * 3) { const r = aprueba(S, e, o.id); if (!r.mal) cuenta(S, `Da el visto bueno en ${e.n}`, `${o.t}. ${r.t}`) }
}
export function mesServicio(S: Estado) {
  const C = S.j.casa; if (!C?.g.length) return
  for (const g of [...C.g]) { const c = cuestaMes(g); if (S.j.efectivo < c * .3 && S.j.efectivo < 500) { g.animo -= 26; if (g.animo < 22) { C.g = C.g.filter(x => x !== g); nota(S, 'mal', `${g.n} se va`, 'Dos meses sin cobrar son demasiados.'); recorta(S); continue } } S.j.efectivo -= c; g.animo = lim(g.animo + .8, 0, 95) }
  if (tiene(S, 'patrimonio')) for (const i of S.inmuebles) if (i.de === 'personal' && i.uso !== 'obra') i.estado = Math.min(1.12, i.estado + .0009)
}
/** Comodidad, energía e imagen que da toda la gente que trabaja para ti. */
export const comodidad = (S: Estado) => Math.min(7, suma(gente(S), g => (oficio(g.r).conf ?? 0) * (.55 + g.k * .45))), vigor = (S: Estado) => Math.min(16, suma(gente(S), g => (oficio(g.r).en ?? 0) * (.55 + g.k * .45)) + (hace(S, 'descanso') ? 5 : 0)), porte = (S: Estado) => suma(gente(S), g => (oficio(g.r).img ?? 0) * g.k)
export const rebajaGastos = (S: Estado) => (S.dia - (S.vistos.recibos ?? -999) < 365 ? .92 : 1) * (hace(S, 'papeles') ? .97 : 1)
void OFICIOS
