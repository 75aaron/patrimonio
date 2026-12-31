// Tu vida entera: cumplir años, encontrar a alguien, tener hijos, verlos crecer y, un día, dejarles lo que has hecho.
import { gancho, saludFisico } from './fisico.ts'
import type { Empleado, Estado, Jugador } from './tipos.ts'
import { elige, empresaDe, entero, entre, eur, lim, normal, nota, opera, prob, suma } from './base.ts'
import { caracter } from './relaciones.ts'
import type { Caracter } from '../datos/empresarios.ts'
import { APE, BODAS, CARACTERES, CARRERAS, CITAS, COLES, DONDE, EDAD0, GUSTOS, NOM, OFICIO, OSCURAS, type PlanCita } from '../datos/familia.ts'
import { CARAS, MAYORES } from '../datos/caras.ts'
import { PUESTOS } from '../datos/negocios.ts'
import { depsDe } from '../datos/departamentos.ts'
import { completa } from './fichajes.ts'
import { horasTotal, gastoHogar } from './jugador.ts'
import { patrimonio } from './valor.ts'
import { lanza } from './eventos.ts'
type Res = string | true
type Hab = keyof Jugador['hab']
/** Alguien a quien has conocido. a: lo que hay entre vosotros (0 a 100) · c: cómo es · gu: lo que le gusta */
export interface Posible { id: number; n: string; sexo: 0 | 1; nac: number; cara: string; of: number; gu: string; c: Caracter; a: number; d: number; ult: number; donde: string }
/** fase: 0 saliendo, 1 viviendo juntos, 2 casados · am: cómo estáis · reg: separación de bienes o a medias · pat0: lo que tenías al casarte */
export interface Pareja extends Posible { desde: number; fase: 0 | 1 | 2; am: number; boda?: number; reg?: 'sep' | 'gan'; pat0?: number; ex?: boolean }
/** cole: 0 pública, 1 concertada, 2 internacional · est: carrera elegida · tr: a qué se dedica · fam: su propia pareja e hijos */
export interface Hijo { id: number; n: string; sexo: 0 | 1; nac: number; cara: string; am: number; hab: Jugador['hab']; car: string; cole: 0 | 1 | 2; ado?: boolean; est?: string; tr?: { k: 'casa' | 'fuera' | 'propio' | 'nada'; e?: string; p?: number; d: number; x?: string }; pa?: Pareja; hi?: Hijo[]; fuera?: boolean }
/** Alguien de tu familia que ya no está, o que te dejó el sitio. */
export interface Antes { n: string; sexo: 0 | 1; cara: string; nac: number; fin: number; vive?: boolean; pat: number; emp: number; gente: number; hijos: number; causa: string }
export interface Fin { d: number; causa: string; relevo?: boolean }
export interface Familia { nac: number; gusta: 'todos' | 'm' | 'h'; /** De qué edades; si no se dice, de la tuya. */ eda?: [number, number]; abre: boolean; pa?: Pareja; hi: Hijo[]; citas: Posible[]; emb?: { fin: number; ado?: boolean; dos?: boolean }; quiere?: 'emb' | 'trat' | 'ado'; salud: number; mal: number; gen: number; arbol: Antes[]; test?: number; fin?: Fin; hermanos?: string[]; cheq?: number; cumple?: number }
const DA = 365.25
/** La edad también se nota en tu cara. */
export const notaEdad = (S: Estado) => { S.j.aspecto.edad = Math.floor((S.dia - S.fam!.nac) / DA) }
export const fam = (S: Estado): Familia => (S.fam ??= { nac: -Math.round((EDAD0[S.j.origen] ?? 27) * DA + 20 + (Math.abs(+S.semilla || 0) % 330)), gusta: 'todos', abre: true, hi: [], citas: [], salud: 80, mal: 0, gen: 1, arbol: [] })
export const anosDe = (S: Estado, nac: number) => Math.floor((S.dia - nac) / DA)
export const edad = (S: Estado) => anosDe(S, fam(S).nac)
/** Si tu nombre va sin apellido, tus hijos llevan uno que siempre es el mismo en tu partida. */
export const apellido = (S: Estado) => S.j.n.trim().split(/\s+/).slice(1).join(' ') || APE[(S.semilla >>> 0) % APE.length]
export const nombre1 = (n: string) => n.trim().split(/\s+/)[0]
export const letra = (s: number, m: string, f: string) => s === 1 ? f : m
/** Todos los que viven o cuentan contigo ahora mismo. */
export const menores = (S: Estado) => fam(S).hi.filter(h => anosDe(S, h.nac) < 18)
/* ---------- caras y nombres ---------- */
const cara = (S: Estado, sexo: 0 | 1, ed: number, de?: string[], no: string[] = []) => { const osc = de ? de.filter(c => OSCURAS.includes(c)).length / de.length : prob(S, .16) ? 1 : 0, quiere = osc > .75 || osc > 0 && osc <= .75 && prob(S, .5), t = CARAS[sexo].filter(c => !no.includes(c) && (ed > 50 || !MAYORES.includes(c))), l = t.filter(c => OSCURAS.includes(c) === quiere); return elige(S, l.length ? l : t.length ? t : CARAS[sexo]) }
const ocupadas = (S: Estado) => { const f = fam(S); return [S.j.aspecto.cara ?? '', f.pa?.cara ?? '', ...f.hi.map(h => h.cara), ...f.citas.map(c => c.cara)] }
const nombra = (S: Estado, sexo: 0 | 1, ap: string) => { const f = fam(S), ya = [S.j.n, f.pa?.n ?? '', ...f.hi.map(h => h.n), ...f.arbol.map(a => a.n)].map(nombre1), l = NOM[sexo].filter(n => !ya.includes(n)); return `${elige(S, l.length ? l : NOM[sexo])} ${ap}` }
/* ---------- conocer a alguien ---------- */
/** De −1 a 1: lo que encajáis de entrada. */
export function chispa(S: Estado, p: Pick<Posible, 'c' | 'nac' | 'gu'>) { const c = caracter(S), d = Math.abs(c.riesgo - p.c.riesgo) + Math.abs(c.trato - p.c.trato) + Math.abs(c.palabra - p.c.palabra) * 1.2 + Math.abs(c.fama - p.c.fama), g = Math.abs(p.nac - fam(S).nac) / DA; return lim(.95 - d / 190 - Math.max(0, g - 6) * (fam(S).eda ? .008 : .045) + gancho(S), -1, 1) }
function alguien(S: Estado, donde?: string): Posible { const f = fam(S), sexo: 0 | 1 = f.gusta === 'm' ? 1 : f.gusta === 'h' ? 0 : prob(S, .5) ? 1 : 0, ed = f.eda ? entero(S, Math.max(21, f.eda[0]), Math.max(21, f.eda[1])) : Math.max(21, Math.round(edad(S) + normal(S, -.5, 4.2))), k = Object.values(CARACTERES), b = elige(S, k).c; return { id: ++S.cont, n: nombra(S, sexo, elige(S, APE)), sexo, nac: S.dia - Math.round(ed * DA) - entero(S, 0, 300), cara: cara(S, sexo, ed, undefined, ocupadas(S)), of: entero(S, 0, OFICIO.length - 1), gu: elige(S, GUSTOS), c: { riesgo: b.riesgo + entre(S, -15, 15), trato: b.trato + entre(S, -15, 15), palabra: b.palabra + entre(S, -15, 15), fama: b.fama + entre(S, -15, 15) }, a: Math.round(entre(S, 6, 16)), d: S.dia, ult: S.dia, donde: donde ?? elige(S, DONDE) } }
export function presenta(S: Estado, donde?: string) { const f = fam(S), p = alguien(S, donde); f.citas.push(p); if (f.citas.length > 4) f.citas.sort((a, b) => a.a - b.a).shift(); S.aviso.push({ t: `Conoces a ${nombre1(p.n)}`, x: `${p.donde[0].toUpperCase() + p.donde.slice(1)}. ${OFICIO[p.of].n}, ${anosDe(S, p.nac)} años.`, d: S.dia, k: 'fam' }); return p }
export const esperaCita = (S: Estado, p: PlanCita) => p.cada - (S.dia - (S.vistos['ct' + p.id] ?? -999))
export const preciaCita = (S: Estado, p: PlanCita) => p.e * S.macro.precios * (p.id === 'regalo' ? 1 + S.etapa * 1.6 : p.id === 'viaje' || p.id === 'finde' || p.id === 'cena' ? 1 + S.etapa * .55 : 1)
const libre = (S: Estado): string | null => S.j.baja > 0 ? 'Estás de baja.' : S.j.fuera ? 'Ahora estás fuera.' : null
function disfruta(S: Estado, p: PlanCita, q: number, gu: string) { S.vistos['ct' + p.id] = S.dia; S.j.efectivo -= preciaCita(S, p); S.j.energia = lim(S.j.energia + (p.dias ? 6 : 1), 0, 100); S.j.animo = lim((S.j.animo ?? 62) + p.v * .35, 0, 100); return p.v * (.55 + q * .75) + (p.g.includes(gu) ? 5 : 0) + entre(S, -2, 3) }
/** Quedar con alguien que has conocido, o con tu pareja. */
export function cita(S: Estado, id: number, plan: string): Res {
  const f = fam(S), p = CITAS.find(c => c.id === plan)!, x = f.pa?.id === id ? f.pa : f.citas.find(c => c.id === id), w = esperaCita(S, p), c = preciaCita(S, p), no = libre(S); if (!x) return 'Ya no está.'; if (no) return no; if (w > 0) return `Hace poco de la última vez. Prueba en ${w} ${w === 1 ? 'día' : 'días'}.`; if (S.j.efectivo < c) return `Cuesta ${eur(c)} y tienes ${eur(S.j.efectivo)}.`
  const v = disfruta(S, p, chispa(S, x), x.gu); x.ult = S.dia; if (x === f.pa) { f.pa.am = lim(f.pa.am + v * (1 - f.pa.am / 150), 0, 100); for (const h of f.hi) if (p.id !== 'regalo') h.am = lim(h.am + .6, 0, 100) } else x.a = lim(x.a + v * (1 - Math.max(0, x.a) / 170), 0, 100)
  nota(S, 'tuyo', `${p.n} con ${nombre1(x.n)}`, v > 11 ? 'No queréis que se acabe.' : v > 6 ? 'Os reís mucho.' : v > 2 ? 'Bien, sin más.' : 'Silencios largos.'); return true
}
export const SALIR = 46
export function pideSalir(S: Estado, id: number): Res { const f = fam(S), x = f.citas.find(c => c.id === id); if (!x) return 'Ya no está.'; if (f.pa) return `Ya estás con ${nombre1(f.pa.n)}.`; if (x.a < SALIR) return `Todavía es pronto. Quedad alguna vez más.`; if (!prob(S, lim(.35 + x.a / 110 + chispa(S, x) * .2, .1, .97))) { x.a -= 16; S.aviso.push({ t: `${nombre1(x.n)} prefiere ir más despacio`, x: 'Dale tiempo y vuelve a intentarlo.', d: S.dia, k: 'fam' }); return true } f.pa = { ...x, desde: S.dia, fase: 0, am: x.a + 14 }; f.citas = []; f.gusta = x.sexo === 1 ? f.gusta === 'h' ? 'todos' : f.gusta : f.gusta === 'm' ? 'todos' : f.gusta; S.j.animo = lim((S.j.animo ?? 62) + 12, 0, 100); nota(S, 'bien', `Empiezas a salir con ${x.n}`); return true }
export function olvidaA(S: Estado, id: number): true { const f = fam(S); f.citas = f.citas.filter(c => c.id !== id); return true }
/* ---------- la pareja ---------- */
export const meses = (S: Estado, d: number) => Math.floor((S.dia - d) / 30.44)
export const comoEstais = (am: number) => am > 82 ? 'Mejor que nunca' : am > 62 ? 'Muy bien' : am > 45 ? 'Bien' : am > 30 ? 'Con roces' : 'Al borde'
export function pasoPareja(S: Estado): { k: 'vivir' | 'boda' | null; no?: string } { const p = fam(S).pa; if (!p) return { k: null }; if (p.fase === 0) return { k: 'vivir', no: ['padres', 'habitacion'].includes(S.j.hogar) ? 'En tu casa no cabéis los dos' : meses(S, p.desde) < 6 ? `Lleváis ${meses(S, p.desde)} meses. Esperad un poco` : p.am < 54 ? 'No es el mejor momento' : undefined }; if (p.fase === 1) return { k: 'boda', no: meses(S, p.desde) < 14 ? 'Lleváis poco tiempo' : p.am < 64 ? 'No es el mejor momento' : undefined }; return { k: null } }
export function vivirJuntos(S: Estado): Res { const q = pasoPareja(S), p = fam(S).pa!; if (q.k !== 'vivir') return 'Ahora no.'; if (q.no) return q.no + '.'; p.fase = 1; p.am = lim(p.am + 6, 0, 100); nota(S, 'bien', `${nombre1(p.n)} se viene a vivir contigo`, `Pone ${eur(aporta(S))} al mes para la casa.`); return true }
export function casarse(S: Estado, id: string, reg: 'sep' | 'gan'): Res { const q = pasoPareja(S), p = fam(S).pa!, b = BODAS.find(b => b.id === id)!, c = b.e * S.macro.precios; if (q.k !== 'boda') return 'Ahora no.'; if (q.no) return q.no + '.'; if (S.j.efectivo < c) return `Cuesta ${eur(c)} y tienes ${eur(S.j.efectivo)}.`; S.j.efectivo -= c * (1 - b.dev); p.fase = 2; p.boda = S.dia; p.reg = reg; p.pat0 = Math.round(patrimonio(S)); p.am = lim(p.am + b.v, 0, 100); S.j.prestigio = lim(S.j.prestigio + (b.pres ?? 0), 0, 100); S.j.animo = lim((S.j.animo ?? 62) + 18, 0, 100); S.j.cercanos = lim((S.j.cercanos ?? 60) + 14, 0, 100); nota(S, 'bien', `Te casas con ${p.n}`, `${b.n}.${b.dev ? ` Los regalos pagan ${eur(c * b.dev)}.` : ''}`); return true }
/** Lo que pone tu pareja cada mes en casa. */
export const aporta = (S: Estado) => { const p = S.fam?.pa; return p && p.fase > 0 ? Math.min(OFICIO[p.of].neto * S.macro.sueldos * .55, gastoHogar(S) * .5 + gastoHijos(S) * .5) : 0 }
/** Separarse: quién se queda qué depende del régimen; los hijos siempre se pagan. */
export const cuestaSeparar = (S: Estado) => { const p = fam(S).pa; if (!p || p.fase < 2) return 0; const sube = Math.max(0, patrimonio(S) - (p.pat0 ?? 0)); return Math.round(p.reg === 'gan' ? sube * .5 : Math.min(sube * .06, 4e6) + (menores(S).length ? 9000 : 3500)) }
export function dejarlo(S: Estado): Res {
  const f = fam(S), p = f.pa; if (!p) return 'No tienes pareja.'; const c = cuestaSeparar(S), n = menores(S).length; f.pa = undefined; f.quiere = undefined
  if (c > 0) paga(S, c, `Lo que le debes a ${nombre1(p.n)}`, 72); S.j.animo = lim((S.j.animo ?? 62) - (p.fase === 2 ? 30 : 16), 0, 100); for (const h of f.hi) h.am = lim(h.am - (anosDe(S, h.nac) < 20 ? 9 : 4), 0, 100); if (n) S.vistos.pension = S.dia
  nota(S, 'mal', p.fase === 2 ? `Te divorcias de ${p.n}` : `Lo dejáis ${nombre1(p.n)} y tú`, c > 0 ? `${p.reg === 'gan' ? 'La mitad de lo ganado desde la boda' : 'Compensación y abogados'}: ${eur(c)}.` : undefined); return true
}
/** Paga con lo que haya en la cuenta y, si no llega, deja una deuda a plazos. */
export function paga(S: Estado, v: number, n: string, m = 60, tin = .025) { const ya = Math.min(v, Math.max(0, S.j.efectivo * .85)); S.j.efectivo -= ya; const q = v - ya; if (q > 500) { const i = tin / 12; S.prestamos.push({ id: 'p' + ++S.cont, a: 'personal', n, pend: q, ini: q, tin, cuota: q * i / (1 - (1 + i) ** -m), meses: m, aval: false, impagos: 0 }) } else S.j.efectivo -= q; return ya }
/* ---------- hijos ---------- */
export function vias(S: Estado): { k: 'emb' | 'trat' | 'ado'; n: string; x: string; no?: string }[] {
  const f = fam(S), p = f.pa, yo = S.j.aspecto.sexo === 1, ed = edad(S), cons = p && p.fase > 0, mujeres = [yo ? ed : 0, p?.sexo === 1 ? anosDe(S, p.nac) : 0].filter(Boolean), joven = mujeres.length ? Math.min(...mujeres) : 99, mixta = !!p && (p.sexo === 1) !== yo, ya = f.emb ? 'Ya viene uno en camino' : f.hi.length > 5 ? 'Ya sois familia numerosa' : undefined, L: ReturnType<typeof vias> = []
  if (mixta) L.push({ k: 'emb', n: 'Buscar un embarazo', x: joven > 38 ? 'A esta edad cuesta más.' : 'Suele tardar unos meses.', no: ya ?? (!cons ? 'Primero, vivid juntos' : joven > 45 ? 'Ya no es posible' : p!.am < 50 ? 'No es el mejor momento' : undefined) })
  if (mujeres.length) L.push({ k: 'trat', n: 'Tratamiento de fertilidad', x: `${eur(6800 * S.macro.precios)} cada intento.`, no: ya ?? (joven > 49 ? 'Ya no es posible' : p && p.fase === 0 ? 'Primero, vivid juntos' : p && p.am < 50 ? 'No es el mejor momento' : undefined) })
  L.push({ k: 'ado', n: 'Adoptar', x: `Entre año y medio y tres años de espera. ${eur(11500 * S.macro.precios)} en trámites.`, no: ya ?? (ed > 52 ? 'Pasas de la edad que piden' : ed < 25 ? 'Piden tener 25 años' : p && p.fase === 0 ? 'Primero, vivid juntos' : ['padres', 'habitacion'].includes(S.j.hogar) ? 'Piden una casa estable' : undefined) }); return L
}
export function quiereHijo(S: Estado, k: 'emb' | 'trat' | 'ado' | null): Res {
  const f = fam(S); if (!k) { f.quiere = undefined; return true } const v = vias(S).find(v => v.k === k); if (!v) return 'Así no puede ser.'; if (v.no) return v.no + '.'
  if (k === 'ado') { const c = 11500 * S.macro.precios; if (S.j.efectivo < c) return `Cuesta ${eur(c)} y tienes ${eur(S.j.efectivo)}.`; S.j.efectivo -= c; f.emb = { fin: S.dia + entero(S, 540, 1100), ado: true }; nota(S, 'tuyo', 'Empezáis los papeles de la adopción', 'Entrevistas, informes y mucha paciencia.'); return true }
  if (k === 'trat') { const c = 6800 * S.macro.precios; if (S.dia - (S.vistos.trat ?? -99) < 75) return 'Hay que esperar dos meses y medio entre un intento y otro.'; if (S.j.efectivo < c) return `Cuesta ${eur(c)} y tienes ${eur(S.j.efectivo)}.`; S.j.efectivo -= c; S.vistos.trat = S.dia; if (prob(S, .37 * fertil(S))) embarazo(S); else { S.j.animo = lim((S.j.animo ?? 62) - 6, 0, 100); S.aviso.push({ t: 'Esta vez no ha podido ser', x: 'Podéis volver a intentarlo en dos meses y medio.', d: S.dia, k: 'fam' }) } return true }
  f.quiere = 'emb'; return true
}
const fertil = (S: Estado) => { const f = fam(S), m = [S.j.aspecto.sexo === 1 ? edad(S) : 0, f.pa?.sexo === 1 ? anosDe(S, f.pa.nac) : 0].filter(Boolean), e = m.length ? Math.min(...m) : 99; return e < 31 ? 1.15 : e < 36 ? 1 : e < 39 ? .7 : e < 42 ? .4 : e < 45 ? .14 : .03 }
function embarazo(S: Estado) { const f = fam(S); f.quiere = undefined; f.emb = { fin: S.dia + entero(S, 215, 245), dos: prob(S, .025) }; const yo = S.j.aspecto.sexo === 1 && !(f.pa?.sexo === 1 && prob(S, .5)); S.j.animo = lim((S.j.animo ?? 62) + 14, 0, 100); nota(S, 'bien', yo ? 'Estás embarazada' : 'Vais a tener un bebé', f.emb.dos ? 'Y en la ecografía se ven dos.' : 'Nacerá dentro de unos ocho meses.'); S.aviso.push({ t: yo ? 'Estás embarazada' : 'Vais a tener un bebé', x: f.emb.dos ? 'Vienen dos.' : 'Nacerá dentro de unos ocho meses.', d: S.dia, k: 'fam' }) }
const HAB0 = (): Jugador['hab'] => ({ ventas: 4, tecnica: 4, obra: 3, finanzas: 3, gestion: 4 })
export function nace(S: Estado, o: { ado?: boolean; ed?: number } = {}): Hijo {
  const f = fam(S), sexo: 0 | 1 = prob(S, .5) ? 1 : 0, ap = apellido(S), padres = o.ado ? undefined : [S.j.aspecto.cara ?? '', f.pa?.cara ?? S.j.aspecto.cara ?? ''], h: Hijo = { id: ++S.cont, n: nombra(S, sexo, ap), sexo, nac: S.dia - Math.round((o.ed ?? 0) * DA), cara: cara(S, sexo, 25, padres, ocupadas(S)), am: 64, hab: HAB0(), car: elige(S, Object.keys(CARACTERES)), cole: 0, ...(o.ado ? { ado: true } : {}) }; f.hi.push(h); return h
}
export const cambiaNombre = (S: Estado, id: number, n: string): Res => { const h = fam(S).hi.find(h => h.id === id), q = n.trim().replace(/\s+/g, ' ').slice(0, 24); if (!h) return 'No está.'; if (q.length < 2) return 'Escribe un nombre.'; h.n = q.includes(' ') ? q : `${q} ${apellido(S)}`; const e = h.tr?.e ? empresaDe(S, h.tr.e) : undefined, p = e?.plantilla.find(p => p.id === h.tr!.p); if (p) p.n = h.n; return true }
export const etapaHijo = (S: Estado, h: Hijo) => { const a = anosDe(S, h.nac); return a < 1 ? 'Bebé' : a < 3 ? `${a} ${a === 1 ? 'año' : 'años'}, en casa` : a < 6 ? 'Infantil' : a < 12 ? 'Primaria' : a < 16 ? 'Instituto' : a < 18 ? 'Bachillerato' : !h.est && !h.tr ? 'Sin decidir' : h.est && !h.tr ? `Estudia ${CARRERAS.find(c => c.id === h.est)?.n.toLowerCase().replace('una universidad', 'en una universidad')}` : h.tr?.k === 'casa' ? `Trabaja en ${S.empresas.find(e => e.id === h.tr!.e)?.n ?? 'tu empresa'}` : h.tr?.k === 'propio' ? h.tr.x ?? 'Tiene su propio negocio' : h.tr?.k === 'fuera' ? h.tr.x ?? 'Trabaja por su cuenta' : 'Buscando su sitio' }
/** Lo que cuesta un hijo al mes. */
export function costeHijo(S: Estado, h: Hijo) { const a = anosDe(S, h.nac), P = S.macro.precios, vida = [.8, 1, 1.35, 1.9, 2.8][S.j.nivel] ?? 1; if (h.tr || h.fuera && !h.est) return 0; const c = CARRERAS.find(c => c.id === h.est); if (a >= 18) return ((c?.mes ?? 0) + 330 * vida) * P; return ((a < 1 ? 310 : a < 3 ? 420 : COLES[h.cole].mes + 260) + (a > 11 ? 90 : 0)) * vida ** .6 * P }
export const gastoHijos = (S: Estado) => S.fam ? suma(S.fam.hi, h => costeHijo(S, h)) : 0
/** Lo que cambia tu gasto del mes por tener familia. */
export const gastoFamilia = (S: Estado) => S.fam ? gastoHijos(S) - aporta(S) + (S.fam.pa && S.fam.pa.fase > 0 ? 210 * S.macro.precios : 0) + (!S.fam.pa && S.vistos.pension && menores(S).length ? menores(S).length * 180 * S.macro.precios : 0) : 0
/** Pasar el día con un hijo. */
export function conHijo(S: Estado, id: number): Res { const h = fam(S).hi.find(h => h.id === id), no = libre(S); if (!h) return 'No está.'; if (no) return no; const w = 7 - (S.dia - (S.vistos['hj' + id] ?? -99)); if (w > 0) return `Ya habéis tenido vuestro día. Vuelve en ${w} ${w === 1 ? 'día' : 'días'}.`; const a = anosDe(S, h.nac), c = (a < 6 ? 12 : a < 14 ? 38 : 64) * S.macro.precios; if (S.j.efectivo < c) return `Cuesta ${eur(c)}.`; S.vistos['hj' + id] = S.dia; S.j.efectivo -= c; h.am = lim(h.am + 5.5 * (1 - h.am / 145), 0, 100); S.j.animo = lim((S.j.animo ?? 62) + 3, 0, 100); const k = elige(S, CARACTERES[h.car].hab); if (a > 4 && h.hab[k] < 46) h.hab[k] += .22; nota(S, 'tuyo', a < 6 ? `Una mañana en el parque con ${nombre1(h.n)}` : a < 14 ? `Tarde de cine y chocolate con ${nombre1(h.n)}` : a < 20 ? `${nombre1(h.n)} te deja llevarle a cenar` : `Comida larga con ${nombre1(h.n)}`); return true }
/** Enseñarle el oficio: desde los 14, un día contigo en la empresa. */
export function ensena(S: Estado, id: number): Res { const h = fam(S).hi.find(h => h.id === id); if (!h) return 'No está.'; const a = anosDe(S, h.nac); if (a < 14) return 'Todavía es pequeño para eso.'; if (!S.empresas.some(opera)) return 'No tienes ninguna empresa que enseñarle.'; const w = 30 - (S.dia - (S.vistos['en' + id] ?? -99)); if (w > 0) return `Volved a hacerlo en ${w} días.`; S.vistos['en' + id] = S.dia; h.hab.gestion = lim(h.hab.gestion + 1.6, 0, 100); h.hab.ventas = lim(h.hab.ventas + .8, 0, 100); h.hab.finanzas = lim(h.hab.finanzas + .8, 0, 100); h.am = lim(h.am + (h.car === 'artista' ? -1 : 2), 0, 100); nota(S, 'tuyo', `${nombre1(h.n)} pasa el día contigo en la empresa`, h.car === 'artista' ? 'Se aburre con educación.' : 'Hace más preguntas que la junta entera.'); return true }
/** Entra a trabajar en una de tus empresas, desde abajo. */
export function colocaHijo(S: Estado, id: number, eid: string): Res {
  const h = fam(S).hi.find(h => h.id === id), e = empresaDe(S, eid); if (!h || !e || !opera(e)) return 'No puede ser.'; if (h.tr?.k === 'casa') return 'Ya trabaja contigo.'
  const c = CARRERAS.find(c => c.id === h.est), hay = depsDe(e).flatMap(d => d.pu).filter(p => PUESTOS[p]), pu = c?.pu.find(p => hay.includes(p)) ?? hay.find(p => ['comercial', 'marketing', 'soporte', 'sala', 'tienda'].includes(p)) ?? hay[0]; if (!pu) return 'Ahí no hay sitio para nadie.'
  const mejor = Math.max(...Object.values(h.hab)), p: Empleado = { id: ++S.cont, n: h.n, puesto: pu, sueldo: Math.round(PUESTOS[pu].sueldo * S.macro.sueldos * .92 / 100) * 100, prod: lim(.55 + mejor / 95, .5, 1.4), animo: lim(50 + h.am * .4, 30, 95), desde: S.dia, sabido: true, cara: h.cara, cat: 1, edad: anosDe(S, h.nac), pot: lim(.9 + mejor / 160, .9, 1.5) }
  e.plantilla.push(p); completa(S, e); h.tr = { k: 'casa', e: e.id, p: p.id, d: S.dia }; for (const q of e.plantilla) if (q !== p) q.animo = lim(q.animo - 2, 0, 100); nota(S, 'bien', `${h.n} entra en ${e.n}`, 'Empieza desde abajo, como todo el mundo. Todos saben quién es.'); return true
}
/* ---------- la salud ---------- */
export const saludObjetivo = (S: Estado) => { const a = edad(S), j = S.j; return lim(97 - Math.max(0, a - 30) * .72 - Math.max(0, a - 65) * .5 - (j.energia < 30 ? 16 : j.energia < 55 ? 6 : 0) - Math.max(0, horasTotal(S) - 48) * .45 + saludFisico(S) + ((j.casa?.g ?? []).some(g => g.r === 'cocina') ? 3 : 0) + ((j.casa?.g ?? []).some(g => g.r === 'entreno') ? 5 : 0) + ((j.animo ?? 62) - 60) * .12 - fam(S).mal * 9, 3, 100) }
/** Probabilidad de morir en un año. Antes de los 55 casi nadie se va sin avisar. */
export const riesgoMuerte = (S: Estado) => { const f = fam(S), a = edad(S); return Math.min(.7, 2.1e-5 * Math.exp(.1 * a) * lim(2.5 - f.salud / 48, .45, 2.6) * (1 + f.mal * .9) * (a < 55 && f.mal < 2 ? .05 : 1) * (S.dia - (f.cheq ?? -999) < 400 ? .78 : 1)) }
/** Los años que, tal y como vas, cabe esperar que vivas. */
export function esperanza(S: Estado) { const a = edad(S), k = riesgoMuerte(S) / Math.exp(.1 * a) / 2.1e-5; let v = 1, x = a; while (v > .5 && x < 105) { v *= 1 - Math.min(.7, 2.1e-5 * Math.exp(.1 * x) * Math.max(k, a < 55 ? .5 : 0)); x++ } return x }
export function chequeo(S: Estado): Res { const f = fam(S), c = 490 * S.macro.precios; if (S.dia - (f.cheq ?? -999) < 330) return 'Te miraron hace poco.'; if (S.j.efectivo < c) return `Cuesta ${eur(c)} y tienes ${eur(S.j.efectivo)}.`; S.j.efectivo -= c; f.cheq = S.dia; if (f.mal > 0 && prob(S, .45)) { f.mal--; nota(S, 'bien', 'El tratamiento funciona', 'Las pruebas salen mejor que la última vez.') } else nota(S, 'tuyo', 'Revisión médica completa', f.salud > 65 ? 'Todo en orden. Vuelve en un año.' : 'Nada grave, pero te piden que duermas y te muevas más.'); return true }
/* ---------- el paso del tiempo ---------- */
const crece = (h: Hijo, k: number) => { const q = CARACTERES[h.car].hab; for (const x of Object.keys(h.hab) as Hab[]) h.hab[x] = lim(h.hab[x] + k * (q.includes(x) ? 1.5 : .55) * (1 - h.hab[x] / 105), 0, 100) }
export function diaFamilia(S: Estado) {
  const f = S.fam; if (!f || f.fin) return
  if (f.emb && S.dia >= f.emb.fin) { const { ado, dos } = f.emb; f.emb = undefined; const h = nace(S, ado ? { ado, ed: entero(S, 0, 3) } : {}), g = dos ? nace(S) : null; S.j.animo = lim((S.j.animo ?? 62) + 16, 0, 100); S.j.cercanos = lim((S.j.cercanos ?? 60) + 10, 0, 100); if (f.pa) f.pa.am = lim(f.pa.am + 6, 0, 100); nota(S, 'bien', ado ? `${nombre1(h.n)} llega a casa` : g ? `Nacen ${nombre1(h.n)} y ${nombre1(g.n)}` : `Nace ${h.n}`, ado ? `Tiene ${anosDe(S, h.nac)} años y no suelta tu mano.` : 'Hospital de Sant Pau. Todo ha ido bien.'); lanza(S, 'nacimiento', { h: h.id, n: g ? `${nombre1(h.n)} y ${nombre1(g.n)}` : nombre1(h.n), ado }) }
  // cumpleaños: el tuyo y los suyos
  const cum = (nac: number) => anosDe(S, nac) > Math.floor((S.dia - 1 - nac) / DA)
  if (cum(f.nac)) { notaEdad(S); const a = edad(S), red = a % 10 === 0; S.aviso.push({ t: `Cumples ${a} años`, x: red ? a >= 60 ? 'Miras atrás y hay mucho camino.' : 'Una cifra redonda. Y una tarta con demasiadas velas.' : undefined, d: S.dia, k: 'fam' }); if (red) nota(S, 'tuyo', `Cumples ${a} años`) }
  for (const h of f.hi) if (cum(h.nac)) cumpleHijo(S, h, anosDe(S, h.nac))
}
function cumpleHijo(S: Estado, h: Hijo, a: number) {
  const f = fam(S), n = nombre1(h.n), am = .62 + h.am / 165; if (a > 3 && a < 18) crece(h, 1.55 * COLES[h.cole].k * am); else if (a >= 18 && a < 60) crece(h, (h.tr?.k === 'casa' ? 1.9 : h.tr?.k === 'propio' ? 2 : h.tr ? 1.7 : h.est ? 1 : .4) * (a > 42 ? .55 : 1))
  if (a === 3) lanza(S, 'cole', { h: h.id, n }); else if (a === 14) { S.aviso.push({ t: `${n} cumple 14 años`, x: 'Ya puede pasar un día contigo en la empresa.', d: S.dia, k: 'fam' }); if (prob(S, .6)) lanza(S, 'notas', { h: h.id, n }) } else if (a === 18) lanza(S, 'estudios', { h: h.id, n })
  const c = CARRERAS.find(c => c.id === h.est); if (c && !h.tr && a >= 18 + c.anos) { for (const k in c.hab) h.hab[k as Hab] = lim(h.hab[k as Hab] + c.hab[k as Hab]! * am, 0, 100); if (c.id === 'fuera') h.fuera = true; nota(S, 'bien', `${h.n} termina ${c.n}`); lanza(S, 'primerEmpleo', { h: h.id, n }) }
  if (a > 24 && h.tr && !h.fuera && prob(S, .3)) h.fuera = true
  if (a > 25 && !h.pa && prob(S, .16)) { const sexo: 0 | 1 = prob(S, .92) ? h.sexo ? 0 : 1 : h.sexo, ed = a + entero(S, -3, 3); h.pa = { id: ++S.cont, n: nombra(S, sexo, elige(S, APE)), sexo, nac: S.dia - Math.round(ed * DA), cara: cara(S, sexo, ed, undefined, ocupadas(S)), of: entero(S, 0, OFICIO.length - 1), gu: elige(S, GUSTOS), c: { ...elige(S, Object.values(CARACTERES)).c }, a: 70, d: S.dia, ult: S.dia, donde: elige(S, DONDE), desde: S.dia, fase: 1, am: 72 }; if (h.tr?.k === 'casa' || h.am > 45) lanza(S, 'bodaHijo', { h: h.id, n, p: nombre1(h.pa.n) }); else { h.pa.fase = 2; h.pa.boda = S.dia; h.pa.reg = 'sep' } }
  else if (h.pa && a > 27 && a < 44 && (h.hi?.length ?? 0) < 3 && prob(S, (h.hi?.length ?? 0) ? .16 : .24)) { const sx: 0 | 1 = prob(S, .5) ? 1 : 0, ap = h.n.split(' ').slice(1).join(' '), g: Hijo = { id: ++S.cont, n: `${elige(S, NOM[sx])} ${ap}`, sexo: sx, nac: S.dia, cara: cara(S, sx, 25, [h.cara, h.pa.cara]), am: 66, hab: HAB0(), car: elige(S, Object.keys(CARACTERES)), cole: S.etapa > 2 ? 2 : S.etapa > 1 ? 1 : 0 }; (h.hi ??= []).push(g); const v = S.j.aspecto.sexo === 1 ? 'abuela' : 'abuelo'; S.aviso.push({ t: suma(f.hi, x => x.hi?.length ?? 0) === 1 ? `Eres ${v}` : `Nace ${nombre1(g.n)}`, x: `${n} y ${nombre1(h.pa.n)} han tenido ${letra(sx, 'un niño', 'una niña')}: ${nombre1(g.n)}.`, d: S.dia, k: 'fam' }); nota(S, 'bien', `Nace ${g.n}`, `Eres ${v}.`); S.j.animo = lim((S.j.animo ?? 62) + 9, 0, 100) }
  for (const g of h.hi ?? []) { const b = anosDe(S, g.nac); if (b > 3) crece(g, b < 18 ? 1.6 * COLES[g.cole].k : 2) }
}
export function mesFamilia(S: Estado) {
  const f = fam(S), j = S.j, a = edad(S); if (f.fin) return
  // la gente aparece cuando sales, tienes ánimo y no vives en la oficina
  if (!f.pa && f.abre && a < 78) { for (const c of [...f.citas]) if (S.dia - c.ult > 75) { f.citas = f.citas.filter(x => x !== c); if (c.a > 25) nota(S, 'tuyo', `${nombre1(c.n)} ha dejado de contestar`) } if (f.citas.length < 3 && prob(S, .2 + (j.animo ?? 62) / 420 + (j.red ?? 0) / 700 - Math.max(0, horasTotal(S) - 45) * .004)) presenta(S) }
  const p = f.pa; if (p) {
    const q = chispa(S, p), sin = S.dia - p.ult, obj = 58 + q * 20 - lim((sin - 24) * .32, 0, 30) - Math.max(0, horasTotal(S) - 46) * .5 + (j.fuera ? -4 : 0) + (p.fase > 0 ? 4 : 0) + Math.min(6, S.etapa * 1.5) + (S.j.casa?.fijo?.suyos?.on ? 7 : 0); p.am = lim(p.am + (obj - p.am) * .1 + entre(S, -1.4, 1.4), 0, 100); j.animo = lim((j.animo ?? 62) + (p.am - 50) * .03, 0, 100)
    if (p.am < 24 && prob(S, .35)) lanza(S, 'crisisPareja', { n: nombre1(p.n) }); else if (p.boda && meses(S, p.boda) % 12 === 0 && meses(S, p.boda) > 0) lanza(S, 'aniversario', { n: nombre1(p.n), a: Math.round(meses(S, p.boda) / 12) }); else if (p.fase > 0 && f.hi.length < 2 && !f.emb && !f.quiere && p.am > 66 && vias(S).some(v => v.k === 'emb' && !v.no) && meses(S, p.desde) > 20 && S.dia - (S.vistos.pideHijo ?? -9999) > 900 && prob(S, .09)) { S.vistos.pideHijo = S.dia; lanza(S, 'pideHijo', { n: nombre1(p.n), otro: f.hi.length > 0 }) }
    if (f.quiere === 'emb') { if (p.am < 34 || vias(S).find(v => v.k === 'emb')?.no) f.quiere = undefined; else if (prob(S, .15 * fertil(S))) embarazo(S) }
    if (anosDe(S, p.nac) > 60 && prob(S, 2.1e-5 * Math.exp(.1 * anosDe(S, p.nac)) / 12)) { nota(S, 'mal', `Muere ${p.n}`, `Tenía ${anosDe(S, p.nac)} años.`); S.aviso.push({ t: `Muere ${p.n}`, x: `Tenía ${anosDe(S, p.nac)} años. Habéis estado juntos ${Math.floor((S.dia - p.desde) / DA)}.`, d: S.dia, k: 'fam' }); j.animo = 8; f.pa = undefined; f.abre = false }
  }
  // los hijos: tiempo contigo, sueldo propio y algún lío
  for (const h of f.hi) { const b = anosDe(S, h.nac); h.am = lim(h.am + (52 + Math.min(20, (S.j.cercanos ?? 60) * .2) - Math.max(0, horasTotal(S) - 45) * .4 - h.am) * .03, 0, 100); if (h.tr?.k === 'casa') { const e = empresaDe(S, h.tr.e!), pe = e?.plantilla.find(p => p.id === h.tr!.p); if (!e || !opera(e) || !pe) h.tr = { k: 'fuera', d: S.dia, x: 'Trabaja en otra empresa' } } if (b > 5 && b < 17 && horasTotal(S) > 20 && prob(S, .012)) lanza(S, 'funcion', { h: h.id, n: nombre1(h.n) }); if (h.tr?.k === 'fuera' && b > 25 && b < 45 && h.am > 40 && (h.car === 'ambicioso' || h.car === 'curioso' || h.car === 'sociable') && prob(S, .006)) lanza(S, 'ideaHijo', { h: h.id, n: nombre1(h.n), v: Math.round(lim(patrimonio(S) * .02, 12000, 600000) / 1000) * 1000 }) }
  const peques = f.hi.filter(h => anosDe(S, h.nac) < 3).length; if (peques) j.energia = lim(j.energia - peques * 1.6, 0, 100)
  f.salud = lim(f.salud + (saludObjetivo(S) - f.salud) * .05, 0, 100)
  if (a > 42 && f.mal < 3 && prob(S, (a > 70 ? .011 : a > 55 ? .006 : .003) * lim(1.9 - f.salud / 60, .5, 2))) { f.mal++; lanza(S, 'medico', { g: f.mal }) }
  if (prob(S, riesgoMuerte(S) / 12)) muere(S)
  for (const m of f.arbol) if (m.vive && prob(S, 2.1e-5 * Math.exp(.1 * anosDe(S, m.nac)) / 12)) { m.vive = false; m.fin = S.dia; m.causa = 'Muere en su casa'; nota(S, 'mal', `Muere ${m.n}`, `Tenía ${anosDe(S, m.nac)} años. ${m.emp ? `Parte de lo que tienes lo empezó ${letra(m.sexo, 'él', 'ella')}.` : 'La echarás de menos en cada comida.'.replace('La', letra(m.sexo, 'Le', 'La'))}`); S.aviso.push({ t: `Muere ${m.n}`, x: `Tenía ${anosDe(S, m.nac)} años.`, d: S.dia, k: 'fam' }); j.animo = lim((j.animo ?? 62) - 28, 0, 100) }
}
export function muere(S: Estado, causa?: string) { const f = fam(S), a = edad(S); if (f.fin) return; f.fin = { d: S.dia, causa: causa ?? (f.mal > 1 ? 'Tras una larga enfermedad' : a > 82 ? 'Mientras dormía' : elige(S, ['De un infarto', 'De un ictus', 'Tras unos días en el hospital'])) } }
