// Salir a conocer gente: eliges un plan, hablas con quien quieras y, si os caéis bien, se queda en tu vida.
import type { Estado } from './tipos.ts'
import { activas, elige, entero, entre, eur, fecha, lim, nota, prob } from './base.ts'
import { EMPRESARIOS, EXTRA, PUERTA, empresario, type Caracter, type Eje, type Empresario } from '../datos/empresarios.ts'
import { APE, CARACTERES, NOM, OFICIO } from '../datos/familia.ts'
import { FRASES, HOLA, NOM_MAYOR, NO_VA, OPINA, PISTA, QUIEN, SALIDAS, SALUDO, TEMA, type Salida } from '../datos/salir.ts'
import { CARAS, MAYORES } from '../datos/caras.ts'
import { negocio } from '../datos/negocios.ts'
import { imagenPersonal, reputacion } from './imagen.ts'
import { gancho } from './fisico.ts'
import { caracter, define, quimica } from './relaciones.ts'
import { edad, fam, nombre1 } from './familia.ts'
import { nuevoProyecto } from './empresa.ts'
type Res = string | true
/** ped: la edad que tiene hoy · pis: lo que se le nota · lig: sin pareja y con ganas de conocer a alguien · fin: cómo acabó la conversación */
export interface Asistente { p: Empresario; ped: number; sexo: 0 | 1; pis: string; lig: boolean; fin?: { t: string; k: 'bien' | 'nada' | 'mal'; id?: string } }
/** Lo que se dice: q: 0 su voz, 1 la tuya, 2 lo que pasa */
export interface Charla { i: number; paso: number; s: number; t: { q: 0 | 1 | 2; x: string }[]; tem: string[]; eje: Eje }
export interface Noche { id: string; d: number; g: Asistente[]; r: number; a?: Charla }
export const RATOS = 3
/** Los contactos que has hecho por tu cuenta viajan en la partida: aquí se dan de alta para el resto del juego. */
let dueno: unknown = null
export function sincroniza(S: Estado) { if (dueno === (S.contactos ?? S)) return; dueno = S.contactos ?? S; EXTRA.clear(); for (const x of S.contactos ?? []) EXTRA.set(x.id, x) }
const hoyEdad = (S: Estado, e: number) => e + Math.floor(S.dia / 365.25)
export const cuestaSalir = (S: Estado, p: Salida) => p.e * S.macro.precios
export function noSale(S: Estado, p: Salida): string | undefined {
  const w = p.cada - (S.dia - (S.vistos['sal' + p.id] ?? -999)), m = fecha(S.dia).getUTCMonth(); if (S.noche) return 'Ya estás en otro sitio'; if (S.j.baja > 0) return 'Estás de baja'; if (S.j.fuera) return 'Estás de viaje'
  if (p.mes && !p.mes.includes(m)) return `Solo en ${p.mes.map(x => ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'][x]).join(' y ')}`; if (reputacion(S) < p.rep) return `Con ${p.rep} de reputación te dejan entrar`; if (w > 0) return `Otra vez en ${w} ${w === 1 ? 'día' : 'días'}`; if (S.j.energia < p.en + 4) return 'No te quedan fuerzas'
}
function alguien(S: Estado, p: Salida, ya: Asistente[]): Asistente {
  const caras = [S.j.aspecto.cara ?? '', fam(S).pa?.cara ?? '', ...ya.map(a => a.p.cara)], f = fam(S), lig = prob(S, p.lig) && !f.pa
  const fijos = EMPRESARIOS.filter(x => !S.rel?.[x.id] && x.nivel >= p.niv[0] && x.nivel <= p.niv[1] && reputacion(S) >= PUERTA[x.nivel] && !caras.includes(x.cara) && x.edad >= p.ed[0] && x.edad <= p.ed[1]); if (fijos.length && prob(S, .22 * p.neg + .04)) { const x = elige(S, fijos); return { p: x, ped: Math.min(76, hoyEdad(S, x.edad)), sexo: /Female/.test(x.cara) ? 1 : 0, pis: elige(S, PISTA[x.gusta[0]]), lig: false } }
  /* Cada persona de una edad distinta: se reparte el margen del plan para que no salgan todas iguales. */
  const [a, b] = p.ed, tr = (b - a) / 4, k0 = ya.length % 4; let ped = Math.max(21, Math.round(a + tr * k0 + entre(S, 0, tr))); if (lig && prob(S, .5)) ped = Math.round(lim(edad(S) + entre(S, -7, 8), Math.max(21, a), b))
  const sexo: 0 | 1 = lig ? f.gusta === 'm' ? 1 : f.gusta === 'h' ? 0 : prob(S, .5) ? 1 : 0 : prob(S, .5) ? 1 : 0, may = ped > 50, l = CARAS[sexo].filter(c => !caras.includes(c) && (may || ped > 44 || !MAYORES.includes(c))), viejas = l.filter(c => MAYORES.includes(c)), cara = elige(S, may && viejas.length && prob(S, .5) ? viejas : l)
  const nv = entero(S, p.niv[0], p.niv[1]), q = QUIEN.filter(x => x.v === nv && ped >= x.ed[0] && ped <= x.ed[1] && !ya.some(y => y.p.que === x.q)), q2 = q.length ? q : QUIEN.filter(x => ped >= x.ed[0] && ped <= x.ed[1]), o = elige(S, q2.length ? q2 : QUIEN), ap = elige(S, APE), noms = (ped > 52 ? NOM_MAYOR : NOM)[sexo], base = elige(S, Object.values(CARACTERES)).c, C = (e: Eje) => Math.round(lim(base[e] * 1.25 + entre(S, -28, 28), -80, 80))
  const gl = p.g.filter(g => ya.filter(y => y.p.gusta[0] === g).length < 2), g1 = elige(S, gl.length ? gl : p.g), g2 = elige(S, Object.keys(TEMA).filter(g => g !== g1)), x: Empresario = { id: 'k' + ++S.cont, n: `${elige(S, noms)} ${ap}`, cara, ropa: elige(S, p.ropa), edad: ped - Math.floor(S.dia / 365.25), emp: o.e.replace('{A}', ap), que: o.q, sector: o.s, d: elige(S, ['gr', 'sm', 'ei', 'cv', 'sg', 'nb']), nivel: o.v, c: { riesgo: C('riesgo'), trato: C('trato'), palabra: C('palabra'), fama: C('fama') }, frase: elige(S, FRASES), gusta: [g1, g2], aporta: o.a }
  return { p: x, ped, sexo, pis: elige(S, PISTA[g1].filter(t => !ya.some(y => y.pis === t)).concat(PISTA[g1].every(t => ya.some(y => y.pis === t)) ? PISTA[g1] : [])), lig }
}
export function sal(S: Estado, id: string): Res {
  const p = SALIDAS.find(x => x.id === id), no = p ? noSale(S, p) : 'No existe'; if (!p || no) return no + '.'; const c = cuestaSalir(S, p); if (S.j.efectivo < c) return `Cuesta ${eur(c)} y tienes ${eur(S.j.efectivo)}.`
  S.j.efectivo -= c; S.vistos['sal' + id] = S.dia; const g: Asistente[] = []; for (let i = 0; i < 4; i++) g.push(alguien(S, p, g)); g.sort((a, b) => a.ped - b.ped); S.noche = { id, d: S.dia, g, r: RATOS }
  S.j.energia = lim(S.j.energia - p.en, 0, 100); S.j.animo = lim((S.j.animo ?? 62) + (p.k === 'negocio' ? 1.5 : 4), 0, 100); S.j.red = lim(S.j.red + (.5 + p.niv[1] * .3) * (1 - S.j.red / 100), 0, 100); if (id === 'aliments') { define(S, { palabra: 2 }); S.j.prestigio = lim(S.j.prestigio + .4, 0, 100) } return true
}
/* ---------- hablar ---------- */
const fuerte = (c: Caracter) => (Object.keys(c) as Eje[]).sort((a, b) => Math.abs(c[b]) - Math.abs(c[a]))[0]
export function habla(S: Estado, i: number): Res {
  const N = S.noche, a = N?.g[i]; if (!N || !a || a.fin) return 'Ya no está.'; if (N.a) return 'Acaba antes esta conversación.'; if (N.r < 1) return 'Se ha hecho tarde.'; N.r--
  const x = a.p, k = SALIDAS.find(q => q.id === N.id)!.k, otros = Object.keys(TEMA).filter(g => !x.gusta.includes(g)), tem = [x.gusta[0]]; while (tem.length < 4) { const g = elige(S, otros); if (!tem.includes(g)) tem.push(g) } tem.sort((p, q) => (p.charCodeAt(1) * 7 + i) % 11 - (q.charCodeAt(1) * 7 + i) % 11)
  N.a = { i, paso: 0, s: quimica(S, x) * 7 + gancho(S) * 9 + (imagenPersonal(S) - 40) / 14 - Math.max(0, PUERTA[x.nivel] - reputacion(S)) / 6 + (a.lig ? 1 : 0), t: [{ q: 0, x: elige(S, HOLA[k]) }], tem, eje: fuerte(x.c) }; return true
}
export const humor = (s: number) => s < -5 ? 'Busca una excusa para irse' : s < 3 ? 'Te escucha con educación' : s < 11 ? 'Está a gusto' : s < 20 ? 'Se ríe contigo' : 'No quiere que te vayas'
export interface Opcion { id: string; t: string; x?: string }
export function opciones(S: Estado): Opcion[] {
  const N = S.noche!, A = N.a!, a = N.g[A.i], f = fam(S); if (A.paso === 0) return SALUDO.map(o => ({ id: o.id, t: o.t })); if (A.paso === 1) return A.tem.map(g => ({ id: g, t: TEMA[g].t }))
  if (A.paso === 2) return [{ id: 'si', t: 'Darle la razón' }, { id: 'no', t: 'Llevarle la contraria, con educación' }, { id: 'caso', t: activas(S).length ? 'Contar algo que te pasó en tu empresa' : 'Contar algo que te pasó a ti' }]
  const o: Opcion[] = [{ id: 'tel', t: 'Pedirle el teléfono' }]; if (A.s > 10) o.push({ id: 'cafe', t: 'Quedar esta misma semana', x: 'Empezáis con más confianza' }); if (A.s > 15 && activas(S).some(e => !e.hold)) o.push({ id: 'negocio', t: 'Proponerle hacer algo juntos', x: 'Si sale mal, se enfría' }); if (a.lig && !f.pa && edad(S) >= 18 && A.s > 5) o.push({ id: 'cita', t: 'Invitarle a cenar, solo los dos'.replace('Invitarle', a.sexo ? 'Invitarla' : 'Invitarlo') }); o.push({ id: 'adios', t: 'Despedirte sin pedir nada' }); return o
}
const dice = (A: Charla, q: 0 | 1 | 2, x: string) => { A.t.push({ q, x }) }
/** Guarda a alguien en tu agenda para siempre. */
export function guarda(S: Estado, x: Empresario, a: number) {
  S.rel ??= {}; if (!EMPRESARIOS.some(e => e.id === x.id)) { S.contactos = [...(S.contactos ?? []).filter(c => c.id !== x.id), x]; const fijo = (id: string) => S.empresas.some(e => e.hold?.cons.some(c => c.id === id)) || (S.j.tratos ?? []).some(t => t.x === id) || !!S.rel![id]?.deb; if (S.contactos.length > 90) { const v = S.contactos.filter(c => c.id !== x.id && !fijo(c.id)).sort((p, q) => (S.rel![p.id]?.a ?? -200) - (S.rel![q.id]?.a ?? -200))[0]; if (v) { S.contactos = S.contactos.filter(c => c !== v); delete S.rel[v.id] } } }
  S.rel[x.id] = { a: Math.round(lim(a, -20, 60)), ult: S.dia, fav: 0, desde: S.dia }; sincroniza(S)
}
function acaba(S: Estado, t: string, k: 'bien' | 'nada' | 'mal', id?: string) { const N = S.noche!; N.g[N.a!.i].fin = { t, k, id }; N.a!.paso = 4 }
export function responde(S: Estado, id: string): Res {
  const N = S.noche, A = N?.a; if (!N || !A) return 'La conversación ha terminado.'; const a = N.g[A.i], x = a.p, c = x.c, yo = caracter(S), op = opciones(S).find(o => o.id === id); if (!op) return 'Ya no puedes decir eso.'; dice(A, 1, op.t)
  if (A.paso === 0) { const o = SALUDO.find(q => q.id === id)!, v = id === 'pregunta' ? 4 + c.trato / 25 : id === 'cuenta' ? (x.nivel > 0 ? 3 : 0) + (x.aporta === 'dinero' ? 4 : 0) + c.fama / 30 + Math.min(3, activas(S).length) : id === 'broma' ? 1 + (c.trato + c.riesgo) / 14 : -c.trato / 9 + x.nivel; A.s += lim(v + entre(S, -1.5, 1.5), -8, 9); dice(A, 0, v > 1 ? o.bien : o.mal); define(S, Object.fromEntries(Object.entries(o.c).map(([e, n]) => [e, n! * .6]))); A.paso = 1; return true }
  if (A.paso === 1) { const bien = x.gusta.includes(id); A.s += bien ? 6.5 : -3.5; dice(A, 0, bien ? TEMA[id].bien : elige(S, NO_VA)); dice(A, 0, OPINA[A.eje][c[A.eje] >= 0 ? 0 : 1]); A.paso = 2; return true }
  if (A.paso === 2) { const m = Math.sign(c[A.eje]) || 1, mio = yo[A.eje] * m; if (id === 'si') { const cree = mio > -25; A.s += cree ? 4.5 : 0; dice(A, 0, cree ? '«Ya somos dos.»' : '«¿Seguro? No me pega contigo.»'); define(S, { [A.eje]: m * .8, ...(cree ? {} : { palabra: -1 }) }) } else if (id === 'no') { const v = c.palabra > 15 ? 4 : c.trato < -15 ? 3 : -5; A.s += v; dice(A, 0, v > 0 ? '«Me gusta que me discutan. Casi nadie se atreve.»' : '«Bueno, cada uno lo suyo.»'); define(S, { [A.eje]: -m * .8 }) } else { const v = (activas(S).length ? 4 : 1.5) + (c.trato > 10 ? 1.5 : 0) + entre(S, -1.5, 1.5); A.s += v; dice(A, 0, v > 2 ? '«Eso no me lo habían contado así.»' : '«Ya, ya.»') } A.paso = 3; return true }
  const F = fam(S), dado = (min: number) => A.s > min + entre(S, -3.5, 3.5)
  if (id === 'adios') { dice(A, 2, A.s > 8 ? 'Te busca antes de irse para decirte adiós.' : 'Un apretón de manos y ya.'); S.j.red = lim(S.j.red + .4, 0, 100); if (A.s > 8 && x.nivel) S.j.prestigio = lim(S.j.prestigio + .15, 0, 100); acaba(S, 'Os despedís', 'nada'); return true }
  if (id === 'cita') { if (dado(13)) { dice(A, 0, elige(S, ['«Pensaba que no lo ibas a decir.»', '«El jueves. Elige tú el sitio.»', '«Vale. Pero pago yo el postre.»'])); const of = entero(S, 0, OFICIO.length - 1); F.citas.push({ id: ++S.cont, n: x.n, sexo: a.sexo, nac: S.dia - Math.round(a.ped * 365.25) - entero(S, 0, 300), cara: x.cara, of, gu: x.gusta.find(g => ['cultura', 'futbol', 'comer', 'musica', 'viajes', 'deporte', 'montana', 'mar', 'arte', 'coches'].includes(g)) ?? 'comer', c, a: Math.round(lim(10 + A.s * .8, 8, 34)), d: S.dia, ult: S.dia, donde: DONDE[N.id] ?? 'una noche que saliste' }); if (F.citas.length > 5) F.citas.sort((p, q) => p.a - q.a).shift(); S.j.animo = lim((S.j.animo ?? 62) + 5, 0, 100); acaba(S, 'Habéis quedado a cenar', 'bien', 'cita') } else { dice(A, 0, '«Me lo he pasado muy bien. Dejémoslo así.»'); S.j.animo = lim((S.j.animo ?? 62) - 1.5, 0, 100); acaba(S, 'Mejor como estáis', 'nada') } return true }
  if (id === 'negocio') { const E = activas(S).filter(e => !e.hold), e = elige(S, E); if (dado(20)) { guarda(S, x, 16 + A.s * .8); if (e.modelo === 'servicios') { const v = Math.round(negocio(e.neg).x.valor * (1 + x.nivel * 1.1) * entre(S, .7, 1.2) / 500) * 500; nuevoProyecto(S, e, v, x.emp); dice(A, 0, `«Mándame un presupuesto el lunes.» ${e.n} tiene un encargo de ${eur(v)}.`); nota(S, 'bien', `${x.n} encarga un trabajo a ${e.n}`, `${eur(v)}. Os conocisteis hace unas horas.`) } else { e.marca = lim(e.marca + 3 + x.nivel * 2, 0, 100); e.ola ??= { h: 'rec' + x.id, f: 1.08, e: 0 }; dice(A, 0, `«Déjame que lo mueva entre mi gente.» ${e.n} suena más.`); nota(S, 'bien', `${x.n} recomienda ${e.n}`, 'Durante unas semanas llega más gente.') } acaba(S, `Hace algo con ${e.n}`, 'bien', x.id) } else { dice(A, 0, '«Así que era eso.» Se le cambia la cara.'); acaba(S, 'Ha pensado que solo querías vender', 'mal') } return true }
  if (dado((id === 'cafe' ? 14 : 5) + x.nivel)) { guarda(S, x, 7 + Math.max(0, A.s) * .85 + (id === 'cafe' ? 9 : 0)); dice(A, 0, id === 'cafe' ? '«El miércoles a las nueve. Yo invito.»' : elige(S, ['«Apunta. Y llama, que luego nadie llama.»', '«Te lo escribo aquí. Es el bueno.»', '«Escríbeme tú, así tengo el tuyo.»'])); if (N.id !== 'cena' && x.nivel < 2) S.j.cercanos = lim((S.j.cercanos ?? 60) + 1.2, 0, 100); nota(S, 'tuyo', `Conoces a ${x.n}`, `${x.emp}. ${x.que}.`); acaba(S, id === 'cafe' ? 'Habéis quedado esta semana' : 'Tienes su teléfono', 'bien', x.id) } else { dice(A, 0, id === 'cafe' ? '«Esta semana, imposible. Ya nos veremos.»' : '«Búscame en internet, que salgo.»'); acaba(S, 'No te ha dado su teléfono', 'nada') } return true
}
export const DONDE: Record<string, string> = { terraza: 'en una terraza del Born', vermut: 'en un vermut de domingo', casa: 'en casa de un amigo', idiomas: 'en un intercambio de idiomas', copas: 'en la Barceloneta', gracia: 'en las fiestas de Gràcia', afterwork: 'en el Pier01', galeria: 'en una galería', lectura: 'en un club de lectura', sonar: 'en el Sónar', sala: 'en el gimnasio', padel: 'jugando al pádel', atico: 'en un ático de Diagonal', aliments: 'en el Banc dels Aliments', cena: 'en una cena de trabajo' }
/** Cierra la conversación y vuelve a la sala. */
export function sigueLaNoche(S: Estado): Res { if (S.noche) S.noche.a = undefined; return true }
export function aCasa(S: Estado): Res { S.noche = undefined; return true }
/** Nadie se queda de fiesta dos días. */
export function diaSalir(S: Estado) { sincroniza(S); if (S.noche && S.dia - S.noche.d > 1) S.noche = undefined }
export const resumen = (N: Noche) => { const b = N.g.filter(a => a.fin?.k === 'bien'); return b.length ? `Te llevas ${b.length === 1 ? 'un contacto nuevo' : `${b.length} contactos nuevos`}: ${b.map(a => nombre1(a.p.n)).join(', ')}.` : N.r === RATOS ? 'No has hablado con nadie todavía.' : 'Hoy no te llevas ningún teléfono.' }
void empresario
