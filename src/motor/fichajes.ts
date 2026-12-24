// Contratar como en la vida real: se publica una oferta, llegan currículums, se entrevista, se pregunta por ellos y se negocia.
import type { Empleado, Empresa, Estado } from './tipos.ts'
import { opera, elige, entero, entre, eur, lim, normal, nota, prob, suma } from './base.ts'
import { PUESTOS } from '../datos/negocios.ts'
import { SMI } from '../datos/fiscal.ts'
import { ANTES, CANALES_GENTE, ESTUDIOS, GENTE_F, GENTE_M, RASGOS, rasgo, type Nivel } from '../datos/estudios.ts'
import { MAYORES, caraNombre } from '../datos/caras.ts'
import { imagenEmpresa, reputacion } from './imagen.ts'
import { contratar, gasta, sueldoDe, type Candidato } from './empresa.ts'
import { cargo, catDe, escala } from '../datos/carrera.ts'
import { cuidado, norma } from './departamentos.ts'
export interface Aspirante extends Candidato { id: number; edad: number; estudio: string; centro: string; nivel: Nivel; anos: number; antes: [string, number][]; idiomas: string[]; ras: string[]; visto: number; refs?: string; min: number; libre: boolean; beca?: boolean; media?: boolean; fin: number; tanteos: number; pot: number; de: string }
export interface Oferta { id: number; puesto: string; canal: string; nivel: Nivel; anos: number; sueldo: number; d: number; hasta: number; quedan: number; media?: boolean; cat?: number; l: Aspirante[] }
type Res = string | true
const ORD: Nivel[] = ['sin', 'fp', 'grado', 'top'], red = (v: number) => Math.round(v / 100) * 100
export const PRUEBA = 60
/** Sueldo que pediría alguien normal con esos años y estudios. */
export const mercado = (S: Estado, e: Empresa, puesto: string, anos = 4, nivel: Nivel = 'grado', cat?: number) => cat !== undefined ? red(Math.max(cat ? SMI : SMI * .62, sueldoDe(e, puesto) * S.macro.sueldos * escala(puesto)[cat].sue * (.96 + Math.min(8, Math.max(0, anos - escala(puesto)[cat].anos)) * .012 + [0, .01, .03, .1][ORD.indexOf(nivel)]))) : red(Math.max(SMI, sueldoDe(e, puesto) * S.macro.sueldos * (.8 + Math.min(18, anos) * .024 + [0, .02, .05, .17][ORD.indexOf(nivel)])))
export const oferta = (e: Empresa, puesto: string) => (e.ofertas as Oferta[] | undefined)?.find(o => o.puesto === puesto)
/** De 0 a 1: cuánta gente atrae lo que ofreces. */
export const atractivo = (S: Estado, e: Empresa, o: { puesto: string; anos: number; nivel: Nivel; sueldo: number; canal: string; cat?: number }) => { const m = o.canal === 'uni' && o.anos < 1 ? SMI * .6 : mercado(S, e, o.puesto, o.anos, o.nivel, o.cat), im = imagenEmpresa(S, e); return lim((o.sueldo / m) ** 3.2 * (.55 + im / 130 + reputacion(S) / 300) * [1, .92, .8, .5][ORD.indexOf(o.nivel)] * (1 - Math.min(15, o.anos) * .035) * (1 + norma(e, 'atrae') + cuidado(e).atrae + suma(e.imp ?? [], i => i.n.startsWith('Abrir las puertas') ? .22 : 0)), 0, 1.4) }
export function publica(S: Estado, e: Empresa, o: { puesto: string; canal: string; nivel: Nivel; anos: number; sueldo: number; media?: boolean; cat?: number }): Res {
  const c = CANALES_GENTE.find(x => x.id === o.canal)!, v = c.e * S.macro.precios; if (oferta(e, o.puesto)) return 'Ya tienes una oferta abierta para ese puesto.'; if (e.caja < v * 1.21) return `Publicar cuesta ${eur(v * 1.21)} y la caja no llega.`; if (c.red && S.j.red < 12) return 'Todavía conoces a muy poca gente. Sal más.'
  if (v) gasta(S, e, v, 'otros'); const n = c.red ? 1 + (S.j.red > 45 ? 1 : 0) : Math.round(c.n0 * atractivo(S, e, o) * entre(S, .7, 1.3)); (e.ofertas ??= []).push({ id: ++S.cont, ...o, d: S.dia, hasta: S.dia + entero(S, c.dias[1] - 3, c.dias[1] + 3), quedan: n, l: [] }); return true
}
function crea(S: Estado, e: Empresa, o: Oferta): Aspirante {
  const c = CANALES_GENTE.find(x => x.id === o.canal)!, im = imagenEmpresa(S, e), beca = !!c.becas && o.anos < 1, f = prob(S, o.puesto === 'oficial' || o.puesto === 'instalador' ? .12 : o.puesto === 'estetica' || o.puesto === 'profesor' ? .82 : .5), L = f ? GENTE_F : GENTE_M, ya = [...e.plantilla, ...(e.ofertas as Oferta[]).flatMap(x => x.l)]
  let n = ''; for (let k = 0; k < 12 && (!n || ya.some(p => p.n === n)); k++) { const [a, b] = elige(S, L); n = `${a} ${elige(S, b)}` }
  const E = ESTUDIOS[o.puesto] ?? ESTUDIOS.soporte, min = ORD.indexOf(o.nivel), l = E.filter(x => ORD.indexOf(x.v) >= min), est = elige(S, c.becas ? (l.filter(x => x.v !== 'sin').length ? l.filter(x => x.v !== 'sin') : E) : l.length ? l : E), anos = beca ? 0 : Math.max(o.anos, Math.round(o.anos + Math.abs(normal(S, 0, c.becas ? 1 : 4)))), edad = Math.min(62, (est.v === 'sin' ? 18 : est.v === 'fp' ? 20 : 23) + anos + entero(S, 0, est.v === 'sin' ? 9 : 4))
  // los años y los estudios ayudan, pero no lo dicen todo
  const base = (o.cat !== undefined ? .8 : .62 + Math.min(12, anos) ** .6 * .078) + est.k * .16 + c.cv * .7 + im / 700 + reputacion(S) / 1200, ras: string[] = []; while (ras.length < 2) { const r = elige(S, RASGOS); if (!ras.includes(r.id) && !(ras.length && !rasgo(ras[0]).bien && !r.bien && prob(S, .7))) ras.push(r.id) } const prod = lim(normal(S, base, .17) + suma(ras, r => rasgo(r).prod), .28, 1.75)
  const cv = lim(.5 + est.k * .45 + Math.min(12, anos) * .035 + normal(S, 0, .06) + c.cv * .4, .3, 1.7), pide = beca ? red(SMI * .62) : red(Math.max(SMI, mercado(S, e, o.puesto, anos, est.v, o.cat) * (.9 + .12 * cv + c.cv * .35 + entre(S, -.06, .1)) * (e.local === 'casa' ? 1.05 : 1))) * 1
  const antes: [string, number][] = []; let q = anos; const A = ANTES[o.puesto] ?? ANTES.soporte; while (q > 0 && antes.length < 3) { const a = antes.length === 2 ? q : Math.min(q, entero(S, 1, Math.max(1, Math.ceil(anos * .6)))), s = elige(S, A); if (antes.some(x => x[0] === s)) { if (prob(S, .3)) break; continue } antes.push([s, a]); q -= a }
  const idi = ['Castellano', ...(ES_CAT(n) || prob(S, .45) ? ['catalán'] : []), ...(prob(S, .25 + est.k * .6) ? [est.k > .7 || prob(S, .3) ? 'inglés fluido' : 'inglés'] : []), ...(prob(S, .13) ? [elige(S, ['francés', 'alemán', 'italiano', 'chino', 'árabe', 'portugués'])] : [])]
  return { id: ++S.cont, n, cara: caraNombre(n, [S.j.aspecto.cara, ...ya.map(p => p.cara)], edad), puesto: o.puesto, prod: o.media ? prod * .52 : prod, cv, sueldo: o.media ? red(pide * .5) : pide, min: Math.round(pide * entre(S, .88, .99) * (o.media ? .5 : 1)), frase: '', edad, estudio: est.t, centro: est.c, nivel: est.v, anos, antes, idiomas: idi, ras, visto: c.red ? 1 : 0, libre: beca || prob(S, .42) && o.canal !== 'caza', beca, media: o.media, fin: S.dia + entero(S, 12, 34), tanteos: 0, cat: beca ? 0 : o.cat, pot: lim(normal(S, .35 + est.k * .5 + (ras.includes('curioso') ? .5 : 0), .2), 0, 1.4), de: o.canal }
}
const ES_CAT = (n: string) => /(Puig|Vila|Serra|Ferrer|Roca|Soler|Vidal|Bosch|Casals|Riera|Pujol|Camps|Font|Sala|Prat|Pons|Badia|Grau|Rovira|Batlle|Domènech)$/.test(n)
/** Los currículums llegan poco a poco y los buenos no esperan. */
export function diaFichajes(S: Estado) {
  for (const e of S.empresas.filter(opera)) {
    for (const o of (e.ofertas ?? []) as Oferta[]) {
      if (o.quedan > 0 && prob(S, lim(o.quedan / Math.max(1, o.hasta - S.dia) * 1.25, .05, .95))) { o.l.push(crea(S, e, o)); o.quedan--; if (o.l.length === 1) S.aviso.push({ t: `${o.l[0].n} quiere trabajar en ${e.n}`, d: S.dia }) }
      const se = o.l.filter(c => c.fin <= S.dia); if (se.length) o.l = o.l.filter(c => c.fin > S.dia)
    }
    if (e.ofertas?.length) e.ofertas = (e.ofertas as Oferta[]).filter(o => S.dia < o.hasta || o.l.length)
    for (const x of [...(e.entran ?? []) as { d: number; c: Aspirante; s: number }[]]) if (x.d <= S.dia) { e.entran = e.entran!.filter(y => y !== x); incorpora(S, e, x.c, x.s) }
  }
}
function incorpora(S: Estado, e: Empresa, c: Aspirante, sueldo: number) { const p = contratar(S, e, { ...c, sueldo }) as Empleado; Object.assign(p, { ...(c.cat !== undefined ? { cat: c.cat } : {}), asc: S.dia, ras: c.ras, vis: c.visto, estudio: c.estudio, centro: c.centro, anos: c.anos, edad: c.edad, beca: c.beca, media: c.media, pot: c.pot }); if (sueldo > c.sueldo * 1.04) p.animo += 8; if (c.beca) p.beca = true }
/** Una hora con cada uno. Cuanto mejor diriges, más ves. */
export function entrevista(S: Estado, e: Empresa, c: Aspirante): Res { if (c.visto > 1) return 'Ya le has entrevistado.'; if (S.j.baja > 0) return 'Estás de baja.'; S.j.energia = lim(S.j.energia - .8, 0, 100); S.j.hab.gestion = lim(S.j.hab.gestion + .15, 0, 100); c.visto = 2; const er = normal(S, 0, .2 - S.j.hab.gestion / 900); const v = (c.media ? c.prod / .52 : c.prod) + er; c.frase = v > 1.25 ? 'De lo mejor que has entrevistado en tiempo.' : v > 1.05 ? 'Sabe de lo que habla y pone ejemplos.' : v > .85 ? 'Correcto. Haría bien el trabajo.' : v > .68 ? 'Responde con frases hechas.' : 'No ha sabido explicar lo que hacía.'; return true }
/** Llamar a su antiguo jefe: dicen la verdad casi siempre. */
export function referencias(S: Estado, c: Aspirante): Res { if (!c.antes.length) return 'No ha trabajado antes: no hay a quién llamar.'; const v = c.media ? c.prod / .52 : c.prod, m = c.ras.find(r => !rasgo(r).bien); c.refs = prob(S, .12) ? 'Su antiguo jefe no quiere hablar.' : `En ${c.antes[0][0]} dicen que ${v > 1.2 ? 'era de los mejores' : v > 1 ? 'trabajaba muy bien' : v > .82 ? 'cumplía' : 'costaba sacarle el trabajo'}${m && prob(S, .75) ? ` y que ${{ conflictivo: 'discutía con todos', impuntual: 'llegaba tarde', disperso: 'dejaba cosas a medias', orgulloso: 'no aceptaba correcciones', saltarin: 'se fue al año', timido: 'con los clientes sufría' }[m]}` : ''}.`; return true }
/** Le haces una oferta. Puede aceptar, pedir más o irse. */
export function ofrece(S: Estado, e: Empresa, c: Aspirante, sueldo: number): Res {
  const ch = CANALES_GENTE.find(x => x.id === c.de)!, com = ch.comision ? sueldo * ch.comision : 0; if (com && e.caja < com * 1.21) return `El cazatalentos cobra ${eur(com * 1.21)} y la caja no llega.`
  const min = c.min * (1.03 - imagenEmpresa(S, e) / 1500); if (sueldo < min) { c.tanteos++; if (sueldo < min * .86 || c.tanteos > 2) { quita(e, c); return `${c.n} se lo piensa y dice que no.` } c.sueldo = red(Math.max(min * 1.01, (c.sueldo + min) / 2)); return `Es poco para ${c.n}. Por ${eur(c.sueldo)} aceptaría.` }
  if (com) gasta(S, e, com, 'personal'); quita(e, c); if (c.libre) incorpora(S, e, c, sueldo); else { (e.entran ??= []).push({ d: S.dia + entero(S, 14, 32), c, s: sueldo }); nota(S, 'tuyo', `${c.n} dice que sí a ${e.n}`, 'Tiene que avisar en su trabajo. Tardará unas semanas.') } return true
}
const quita = (e: Empresa, c: Aspirante) => { for (const o of (e.ofertas ?? []) as Oferta[]) o.l = o.l.filter(x => x.id !== c.id) }
export const descarta = quita
export const cierraOferta = (e: Empresa, id: number) => { e.ofertas = ((e.ofertas ?? []) as Oferta[]).filter(o => o.id !== id) }
/** Formar a alguien cuesta dinero y se nota según lo que pueda dar de sí. */
export const COSTE_CURSO = 900
export function formar(S: Estado, e: Empresa, id: number): Res { const p = e.plantilla.find(x => x.id === id); if (!p) return 'Ya no está.'; const c = COSTE_CURSO * S.macro.precios; if (e.caja < c * 1.21) return `El curso cuesta ${eur(c * 1.21)} y la caja no llega.`; if (S.dia - (p.curso ?? -999) < 180) return 'Hizo un curso hace poco. Deja que lo aplique.'; gasta(S, e, c, 'personal'); p.curso = S.dia; p.prod = lim(p.prod + .035 + (p.pot ?? .5) * .06, .3, 1.8); p.animo = lim(p.animo + 7, 0, 100); return true }
export function ascender(S: Estado, e: Empresa, id: number, a: string): Res { const p = e.plantilla.find(x => x.id === id); if (!p) return 'Ya no está.'; const s = red(Math.max(p.sueldo * 1.12, mercado(S, e, a, p.anos ?? 3) * .92)); p.puesto = a; p.cat = undefined; p.asc = S.dia; p.prom = undefined; p.sueldo = s; p.beca = undefined; p.animo = lim(p.animo + 14, 0, 100); p.prod = lim(p.prod * (p.ras?.includes('lider') ? 1.05 : .9), .3, 1.7); if (a === 'director') e.delega = true; nota(S, 'tuyo', `${p.n} asciende en ${e.n}`, `${PUESTOS[a].n}, ${eur(s)} al año.`); return true }
/** El siguiente escalón de su carrera, y por qué todavía no. */
export function siguiente(S: Estado, e: Empresa, p: Empleado): { cat: number; n: string; sueldo: number; no?: string; pronto?: string } | null {
  const E = escala(p.puesto), c = catDe(p); if (p.beca || p.puesto === 'director' || p.puesto === 'encargado' || c >= E.length - 1) return null; const x = E[c + 1], a = p.anos ?? 3, s = red(Math.max(p.sueldo * 1.08, mercado(S, e, p.puesto, a, 'grado', c + 1) * (p.media ? .5 : 1)))
  return { cat: c + 1, n: cargo({ ...p, cat: c + 1 }), sueldo: s, no: S.dia - (p.asc ?? p.desde) < 300 ? `Lleva poco en su puesto. En ${300 - (S.dia - (p.asc ?? p.desde))} días.` : a < x.anos * .7 ? `Le faltan ${Math.ceil(x.anos * .7 - a)} años de oficio.` : undefined, pronto: a < x.anos ? 'Va un poco justo de experiencia: rendirá menos al principio.' : undefined }
}
export function promociona(S: Estado, e: Empresa, id: number): Res { const p = e.plantilla.find(x => x.id === id), x = p && siguiente(S, e, p); if (!p || !x) return 'Ya está en lo más alto.'; if (x.no) return x.no; const verde = (p.anos ?? 3) < escala(p.puesto)[x.cat].anos; p.cat = x.cat; p.sueldo = x.sueldo; p.asc = S.dia; p.prom = undefined; p.animo = lim(p.animo + 18, 0, 100); if (verde) p.prod = lim(p.prod * .92, .28, 1.8); for (const q of e.plantilla) if (q !== p && q.puesto === p.puesto && catDe(q) < x.cat && (q.anos ?? 0) > (p.anos ?? 0) + 2) q.animo = lim(q.animo - 8, 0, 100); nota(S, 'tuyo', `${p.n} asciende en ${e.n}`, `${x.n}, ${eur(x.sueldo)} al año.`); return true }
/** Convertir unas prácticas en contrato. */
export function hazFijo(S: Estado, e: Empresa, id: number): Res { const p = e.plantilla.find(x => x.id === id); if (!p) return 'Ya no está.'; p.beca = undefined; p.cat = 1; p.asc = S.dia; p.sueldo = mercado(S, e, p.puesto, 1, 'grado', 1); p.animo = lim(p.animo + 16, 0, 100); return true }
/** Quien entró sin currículum (partidas de antes o fichajes de la dirección) también estudió en algún sitio y tiene su carácter. */
export function completa(S: Estado, e: Empresa) {
  for (const p of e.plantilla) if (!p.estudio) {
    let h = 2166136261; for (const c of p.n + p.puesto) h = Math.imul(h ^ c.charCodeAt(0), 16777619); const az = (n: number) => { h = Math.imul(h ^ (h >>> 13), 1540483477) >>> 0; return h % n }, E = ESTUDIOS[p.puesto] ?? ESTUDIOS.soporte, x = E[Math.min(E.length - 1, p.prod > 1.1 ? az(E.length) : az(Math.max(1, E.length - 1)))], ras: string[] = []
    while (ras.length < 2) { const r = RASGOS[az(RASGOS.length)]; if (!ras.includes(r.id) && !(ras.length && !rasgo(ras[0]).bien && !r.bien)) ras.push(r.id); else h++ }
    p.anos ??= 1 + az(13); Object.assign(p, { estudio: x.t, centro: x.c, edad: p.edad ?? Math.max((x.v === 'sin' ? 19 : 23) + Math.round(p.anos!) + az(4), MAYORES.includes(p.cara ?? caraNombre(p.n)) ? 47 + az(12) : 0), ras: p.ras ?? ras, vis: p.vis ?? (S.dia - p.desde > 85 ? 2 : p.sabido ? 1 : 0), pot: p.pot ?? .25 + x.k * .5 })
  }
}
/** Cada mes: el carácter pesa en el ambiente, en los clientes y en quién se queda; con el tiempo se aprende. */
export function mesFichajes(S: Estado, e: Empresa) {
  completa(S, e)
  const t = e.plantilla, L = Math.max(1, t.length); for (const p of t) { p.anos = (p.anos ?? 3) + 1 / 12; const a = lim(p.pot ?? .4, 0, 1.4); p.prod = lim(p.prod + (a * .011 + (p.ras?.includes('curioso') ? .006 : 0)) * Math.max(0, 1.45 - p.prod), .28, 1.8); if ((p.vis ?? 2) < 2 && S.dia - p.desde > 85) p.vis = 2 }
  const amb = suma(t, p => suma(p.ras ?? [], r => rasgo(r)?.animo ?? 0)) / L, cli = suma(t, p => suma(p.ras ?? [], r => rasgo(r)?.satis ?? 0)) / L; for (const p of t) p.animo = lim(p.animo + amb * .55, 0, 100); e.satis = lim(e.satis + cli * 1.6, 0, 100)
  for (const p of t) if (!p.socio && !p.beca && !p.prom && (p.sabido || p.asc) && p.prod > .95) { const x = siguiente(S, e, p); if (x && !x.no && (p.anos ?? 0) >= escala(p.puesto)[x.cat].anos && S.dia - (p.asc ?? p.desde) > 560 && prob(S, .16)) { p.prom = S.dia; S.aviso.push({ t: `${p.n} cree que merece un ascenso`, d: S.dia }); nota(S, 'tuyo', `${p.n} pide un ascenso en ${e.n}`, `Quiere ser ${x.n.toLowerCase()}. Mientras no llegue, rendirá con menos ganas.`) } }
  for (const p of [...t]) if (p.beca && S.dia - p.desde > 330) { e.plantilla = e.plantilla.filter(x => x !== p); nota(S, 'tuyo', `${p.n} acaba las prácticas en ${e.n}`, 'Podías haberle hecho un contrato.') }
}
/** Lo probable que es que alguien se vaya, según cómo es. */
export const inquieto = (p: Empleado) => (p.ras ?? []).reduce((a, r) => a * (rasgo(r)?.fiel ?? 1), 1)
