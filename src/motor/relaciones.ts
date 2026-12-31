// Con quién te llevas y por qué. Tu forma de ser se construye con lo que decides, y cada empresario la valora a su manera.
import { sincroniza } from './salir.ts'
import { gancho } from './fisico.ts'
import type { Estado } from './tipos.ts'
import { activas, elige, entre, entero, eur, lim, nota, prob, suma } from './base.ts'
import { EJES, EMPRESARIOS, MODOS, PUERTA, empresario, type Caracter, type Eje, type Empresario } from '../datos/empresarios.ts'
import { imagenPersonal, reputacion } from './imagen.ts'
import { negocio } from '../datos/negocios.ts'
import { nuevoProyecto } from './empresa.ts'
import { lanza } from './eventos.ts'
type Res = string | true
/** a: lo que te aprecia (-100 a 100) · ult: último día que os visteis · fav: favores que te debe (o le debes, si es negativo) · deb: dinero que te ha dejado */
export interface Relacion { a: number; ult: number; fav: number; deb?: number; desde: number; socio?: { n: string; q: number; v: number; d: number } }
export const caracter = (S: Estado): Caracter => (S.car ??= { riesgo: 0, trato: 0, palabra: 10, fama: 0 })
/** Lo que decides te define: mueve un poco cada eje. */
export function define(S: Estado, c: Partial<Caracter>) { const k = caracter(S); for (const e in c) k[e as Eje] = lim(k[e as Eje] + c[e as Eje]! * (1 - Math.abs(k[e as Eje]) / 160), -100, 100); for (const id in S.rel ?? {}) { const x = empresario(id)?.c, r = S.rel![id]; if (x) for (const e in c) r.a = lim(r.a + Math.sign(c[e as Eje]!) * x[e as Eje] / 100 * Math.abs(c[e as Eje]!) * .22, -100, 100) } }
export const elegido = (S: Estado, id: string) => { S.car = { ...MODOS.find(m => m.id === id)!.c }; S.modo = id }
/** De -1 a 1: lo que encajáis de entrada. */
export function quimica(S: Estado, x: Empresario) { const c = caracter(S), E = Object.keys(EJES) as Eje[]; return lim(1 - suma(E, e => Math.abs(c[e] - x.c[e]) * (e === 'palabra' ? 1.5 : 1)) / 4.5 / 52, -1, 1) }
export const conocidos = (S: Estado) => Object.keys(S.rel ?? {}).map(empresario).filter(Boolean)
export const recibe = (S: Estado, x: Empresario) => reputacion(S) >= PUERTA[x.nivel]
export function conoce(S: Estado, id?: string): Empresario | null {
  const R = (S.rel ??= {}), l = id ? [empresario(id)] : EMPRESARIOS.filter(x => !R[x.id] && recibe(S, x)); if (!l.length) return null
  const x = id ? l[0] : elige(S, l.slice(0, 5)); if (R[x.id]) return null; R[x.id] = { a: Math.round(quimica(S, x) * 16 + imagenPersonal(S) / 14 + gancho(S) * 9 + entre(S, -5, 7)), ult: S.dia, fav: 0, desde: S.dia }; nota(S, 'tuyo', `Conoces a ${x.n}`, `${x.emp}. ${x.que}.`); S.aviso.push({ t: `Has conocido a ${x.n}`, d: S.dia }); return x
}
export const afecto = (a: number) => a > 70 ? 'Amigos' : a > 42 ? 'Confianza' : a > 18 ? 'Buena relación' : a > -12 ? 'Conocidos' : a > -40 ? 'Os evitáis' : 'Va a por ti'
/** Por mucho que quedéis, quien no encaja contigo no será íntimo tuyo. */
export const techo = (S: Estado, id: string) => lim(66 + quimica(S, empresario(id)) * 62, 20, 100)
/** Tiempo para la gente: seis ratos al mes dan para lo que dan. */
export const huecos = (S: Estado) => 6 - (S.dia - (S.vistos.quedaMes ?? -99) < 30 ? S.vistos.quedaN ?? 0 : 0)
export function suma_a(S: Estado, id: string, v: number) { const r = S.rel?.[id]; if (r) { r.a = v > 0 ? Math.max(r.a, Math.min(techo(S, id), r.a + v * (1 - Math.max(0, r.a) / 145))) : lim(r.a + v, -100, 100); r.ult = S.dia } }
/* ---------- lo que puedes hacer con cada uno ---------- */
export const PLANES_GENTE = [{ id: 'cafe', n: 'Tomar un café', e: 9, v: 4, cada: 14, ic: 'cafe' }, { id: 'comer', n: 'Invitar a comer', e: 120, v: 8, cada: 30, ic: 'cubiertos' }, { id: 'cenar', n: 'Cena en un gran restaurante', e: 480, v: 13, cada: 60, ic: 'copa' }] as const
export function queda(S: Estado, id: string, plan: string): Res {
  const x = empresario(id), r = S.rel![id], p = PLANES_GENTE.find(q => q.id === plan)!, k = `q${plan}${id}`, c = p.e * S.macro.precios, w = p.cada - (S.dia - (S.vistos[k] ?? -999)); if (S.j.baja > 0 || S.j.fuera) return 'Ahora no estás para reuniones.'; if (w > 0) return `Os visteis hace poco. Prueba en ${w} días.`; if (r.a < -40) return `${x.n} no te coge el teléfono.`; if (S.j.efectivo < c) return `Cuesta ${eur(c)} y tienes ${eur(S.j.efectivo)}.`
  if (huecos(S) <= 0) return 'Este mes no te queda un hueco para nadie más.'; if (S.dia - (S.vistos.quedaMes ?? -99) >= 30) { S.vistos.quedaMes = S.dia; S.vistos.quedaN = 0 } S.vistos.quedaN = (S.vistos.quedaN ?? 0) + 1
  S.j.efectivo -= c; S.vistos[k] = S.dia; S.j.energia = lim(S.j.energia - 1.5, 0, 100); const q = quimica(S, x), v = p.v * (.55 + q * .75) + (x.gusta.includes('comer') && plan !== 'cafe' ? 3 : 0) + entre(S, -1.5, 2.5); suma_a(S, id, v); S.j.red = lim(S.j.red + (.4 + x.nivel * .35) * (1 - S.j.red / 100), 0, 100)
  nota(S, 'tuyo', `${p.n} con ${x.n}`, v > 9 ? 'Se alarga hasta que cierran.' : v > 4 ? 'Habláis de todo menos de negocios. Sirve.' : v > 0 ? 'Correcto. Ni frío ni calor.' : 'No os entendéis.'); return true
}
/** Lo que alguien puede hacer por ti cuando te tiene confianza. */
export interface Favor { id: string; n: string; x: string; min: number; no?: string }
export function favores(S: Estado, id: string): Favor[] {
  const x = empresario(id), r = S.rel![id], w = 120 - (S.dia - (S.vistos['fav' + id] ?? -999)), base = w > 0 ? `Acabas de pedirle algo. Espera ${w} días` : undefined, o: Favor[] = [{ id: 'consejo', n: 'Pedir consejo', x: 'Te dice lo que ve en tus cuentas y lo que se oye por ahí.', min: 5, no: base }, { id: 'presenta', n: 'Que te presente a alguien', x: 'Otra persona de su mundo.', min: 22, no: base ?? (EMPRESARIOS.some(y => !S.rel![y.id] && y.nivel <= x.nivel + 1) ? undefined : 'Ya conoces a todo su mundo') }]
  if (x.aporta === 'clientes' || x.aporta === 'prensa') o.push({ id: x.aporta, n: x.aporta === 'clientes' ? 'Que te mande clientes' : 'Que hable de ti', x: x.aporta === 'clientes' ? 'Un encargo o más ventas en la empresa que elijas mejor.' : 'Más marca en tus empresas y más reputación.', min: 35, no: base ?? (activas(S).length ? undefined : 'No tienes empresa') })
  if (x.aporta === 'personal') o.push({ id: 'personal', n: 'Que te recomiende a alguien', x: 'Una persona muy buena que busca cambiar.', min: 30, no: base ?? (activas(S).length ? undefined : 'No tienes empresa') })
  if (x.aporta === 'pisos') o.push({ id: 'pisos', n: 'Que te avise de un piso', x: 'Antes de que salga al mercado y más barato.', min: 32, no: base })
  o.push({ id: 'dinero', n: `Pedirle prestados ${eur(prestamoMax(S, id))}`, x: 'A un año y al 5 %. Si no pagas, se acaba la relación.', min: 55, no: r.deb ? 'Todavía le debes dinero' : base }); return o
}
export const prestamoMax = (S: Estado, id: string) => Math.round([6e3, 25e3, 120e3, 600e3][empresario(id).nivel] * lim((S.rel![id].a - 30) / 60, .2, 1.1) / 1000) * 1000
export function pide(S: Estado, id: string, f: string): Res {
  const x = empresario(id), r = S.rel![id], q = favores(S, id).find(y => y.id === f)!; if (q.no) return q.no + '.'; S.vistos['fav' + id] = S.dia; if (r.a < q.min) { suma_a(S, id, -5); return 'Aún no hay tanta confianza. Le ha parecido pronto para pedir.' } r.fav--; suma_a(S, id, -3); const E = activas(S).filter(e => !e.hold), e = E.length ? elige(S, E) : null
  if (f === 'consejo') { S.j.hab.gestion = lim(S.j.hab.gestion + 2.5, 0, 100); const cr = S.macro.crisis.find(c => !c.activa && c.aviso > S.dia - 200); nota(S, 'tuyo', `${x.n} te da un consejo`, cr && prob(S, .7) ? 'En su círculo se habla de una crisis cerca. Él ya está guardando caja.'.replace('Él', x.n.split(' ')[0]) : e && e.caja < 5000 ? `«Con ${eur(e.caja)} en ${e.n} no se duerme tranquilo. Cobra antes y paga después.»` : elige(S, ['«Sube precios un cinco por ciento. Nadie se irá y lo notarás en la cuenta.»', '«Contrata a alguien mejor que tú en lo que peor haces.»', '«No abras nada nuevo hasta que lo primero funcione sin ti.»'])); return true }
  if (f === 'presenta') { const l = EMPRESARIOS.filter(y => !S.rel![y.id] && y.nivel <= x.nivel + 1), y = elige(S, l); conoce(S, y.id); suma_a(S, y.id, 7); return true }
  if (f === 'clientes' && e) { if (e.modelo === 'servicios') { const v = Math.round(negocio(e.neg).x.valor * (1.4 + x.nivel * 1.3) * entre(S, .8, 1.3) / 500) * 500; nuevoProyecto(S, e, v, x.emp); nota(S, 'bien', `${x.n} te trae un encargo`, `${eur(v)} para ${e.n}.`) } else { e.marca = lim(e.marca + 6 + x.nivel * 3, 0, 100); e.ola ??= { h: 'rec' + id, f: 1.12, e: 0 }; nota(S, 'bien', `${x.n} recomienda ${e.n}`, 'Durante unas semanas llega más gente.') } return true }
  if (f === 'prensa') { for (const y of E) y.marca = lim(y.marca + 7, 0, 100); S.j.prestigio = lim(S.j.prestigio + 2.5, 0, 100); define(S, { fama: 5 }); nota(S, 'bien', `${x.n} habla de ti`, 'Mensajes todo el día.'); return true }
  if (f === 'personal' && e) { S.vistos.recomienda = S.dia; e.satis = lim(e.satis + 2, 0, 100); S.j.red = lim(S.j.red + 4, 0, 100); nota(S, 'bien', `${x.n} te recomienda a alguien`, `Publica una oferta en ${e.n} preguntando a tus contactos: esa persona contestará.`); return true }
  if (f === 'pisos') { const o = S.ops.filter(o => o.tipo === 'piso'); if (!o.length) return 'Ahora no sabe de ninguno.'; const p = elige(S, o); p.dat.pide = Math.round(p.dat.pide * .88 / 1000) * 1000; p.vence = S.dia + 25; nota(S, 'mercado', `${x.n} te avisa de un piso`, `${p.t}: te lo dejan en ${eur(p.dat.pide)}, un 12 % menos.`); return true }
  if (f === 'dinero') { const v = prestamoMax(S, id); r.deb = Math.round(v * 1.05); S.j.efectivo += v; S.vistos['deb' + id] = S.dia; nota(S, 'tuyo', `${x.n} te deja ${eur(v)}`, `Se los devuelves dentro de un año: ${eur(r.deb)}.`); return true } return 'No puede ser.'
}
export function devuelve(S: Estado, id: string): Res { const r = S.rel![id]; if (!r.deb) return true; if (S.j.efectivo < r.deb) return `Le debes ${eur(r.deb)} y tienes ${eur(S.j.efectivo)}.`; S.j.efectivo -= r.deb; r.deb = undefined; suma_a(S, id, 9); define(S, { palabra: 3 }); return true }
export const totalDebido = (S: Estado) => suma(Object.values(S.rel ?? {}), r => r.deb ?? 0)
/** Cada mes: el trato se enfría, quien te aprecia ayuda y quien no, estorba. */
export function mesRelaciones(S: Estado) {
  if (!S.rel) return; const j = S.j; sincroniza(S)
  if (prob(S, .1 + j.red / 260)) conoce(S)
  for (const id in S.rel) { const r = S.rel[id], x = empresario(id), sin = S.dia - r.ult; if (!x) { delete S.rel[id]; continue } if (sin > 60) r.a += (quimica(S, x) * 8 - r.a) * .035
    if (r.deb && S.dia - (S.vistos['deb' + id] ?? S.dia) > 365) { suma_a(S, id, -30); j.prestigio = lim(j.prestigio - 4, 0, 100); define(S, { palabra: -8 }); S.vistos['deb' + id] = S.dia - 200; nota(S, 'mal', `${x.n} te reclama ${eur(r.deb)}`, 'Se está enterando media ciudad.') }
    if (r.a < -40 && prob(S, .06)) { j.prestigio = lim(j.prestigio - 1.6 - x.nivel * .5, 0, 100); nota(S, 'mal', `${x.n} habla mal de ti`, elige(S, ['En una comida con gente de tu sector.', 'En un foro de empresarios.', 'A un banco con el que trabajas.'])) }
    if (r.a > 45 && prob(S, .035)) { j.red = lim(j.red + 2, 0, 100); j.prestigio = lim(j.prestigio + .8, 0, 100) }
    if (r.a > 24 && !S.decisiones.length && prob(S, .05 + r.a / 1400)) lanza(S, elige(S, ['relNegocio', 'relFavor', 'relPlan']), { x: id, v: [4e3, 15e3, 60e3, 25e4][x.nivel] * entero(S, 8, 14) / 10 }) }
}
