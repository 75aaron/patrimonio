// La política: encuestas, elecciones, leyes que se tramitan y lo que cada una cambia para tus empresas y tus inversiones.
import { gente } from './gente.ts'
import type { Empresa, Estado } from './tipos.ts'
import type { Sector } from '../datos/negocios.ts'
import { activas, elige, entero, entre, eur, fecha, fechaTxt, lim, normal, nota, prob, suma } from './base.ts'
import { BLOQUES, LEYES, VIAS, ley, type Ambito, type Ley } from '../datos/politica.ts'
import type { Golpe } from '../datos/hechos.ts'
import { diaDe, golpea, portada } from './exterior.ts'
import { gasta } from './empresa.ts'
type Amb3 = 'bcn' | 'es' | 'eeuu'
/** q: quién gobierna · desde · prox: día de las elecciones · enc: intención de voto · apoyo: parte de la cámara que le apoya */
export interface Gob { q: string; desde: number; prox: number; enc: Record<string, number>; apoyo: number }
/** vota: día de la votación · p: probabilidad de que salga · tuyo: lo que has movido tú · vias: lo que ya has usado */
export interface EnMarcha { id: string; d: number; vota: number; p: number; tuyo: number; vias: string[] }
export interface Politica { bcn: Gob; es: Gob; eeuu: Gob; tram: EnMarcha[]; vigor: { id: string; d: number; fin?: number }[]; hist: { t: string; d: number; ok: boolean; l?: string }[]; ult: number }
const gg = (n: string) => /^(Los|Las) /.test(n) ? 'ganan' : 'gana'
const domingo = (a: number, m: number, d: number) => { let x = diaDe(a, m, d); while (fecha(x).getUTCDay() !== 0) x++; return x }
const reparto = (S: { rng: number }, a: Amb3, gob: string) => { const L = BLOQUES[a], w = L.map(b => entre(S, .7, 1.3) * (b.id === gob ? 1.45 : 1) * ({ centro: .7, verde: .5, patria: .55 } as Record<string, number>)[b.id] || entre(S, .7, 1.3) * (b.id === gob ? 1.45 : 1)), t = suma(w, x => x); return Object.fromEntries(L.map((b, i) => [b.id, +(w[i] / t * 100).toFixed(1)])) }
const sig = (S: { dia?: number }, a: Amb3) => { const hoy = S.dia ?? 0; for (let y = 2027; ; y++) { const d = a === 'bcn' ? (y - 2027) % 4 ? -1 : domingo(y, 4, 21) : a === 'es' ? (y - 2027) % 4 ? -1 : domingo(y, 10, 6) : (y - 2028) % 4 ? -1 : diaDe(y, 10, 7); if (d > hoy + 20) return d } }
export function politicaInicial(S: { rng: number; dia?: number }): Politica { const g = (a: Amb3, q: string): Gob => ({ q, desde: (S.dia ?? 0) - 700, prox: sig(S, a), enc: reparto(S, a, q), apoyo: a === 'eeuu' ? .52 : +entre(S, .43, .53).toFixed(2) }); return { bcn: g('bcn', elige(S, ['barrios', 'ciudad'])), es: g('es', elige(S, ['social', 'libre'])), eeuu: g('eeuu', elige(S, ['cierra', 'abre'])), tram: [], vigor: [], hist: [], ult: S.dia ?? 0 } }
export const pol = (S: Estado): Politica => (S.pol ??= politicaInicial(S))
export const bloque = (a: Amb3, id: string) => BLOQUES[a].find(b => b.id === id)!
export const gobierna = (S: Estado, a: Amb3) => bloque(a, pol(S)[a].q)
/* ---------- lo que cambian las leyes en vigor ---------- */
const junta = (S: Estado, k: 'is' | 'ss' | 'viv' | 'alq' | 'ahorro' | 'obra') => S.pol?.vigor.length ? suma(S.pol.vigor, v => ley(v.id)?.ef[k] ?? 0) : 0
export const tipoIS = (S: Estado) => junta(S, 'is')
export const cargaSS = (S: Estado) => junta(S, 'ss')
export const tasaAhorro = (S: Estado) => junta(S, 'ahorro')
export const demandaPol = (S: Estado, s: Sector) => { let k = 1; if (S.pol) for (const v of S.pol.vigor) k *= ley(v.id)?.ef.sector?.[s] ?? 1; return k }
export const hayAyuda = (S: Estado, s: Sector) => !!S.pol?.vigor.some(v => ley(v.id)?.ef.ayuda?.includes(s))
/** Lo cerca que está el gobierno de una ley: quién la quiere, cuántos apoyos tiene y si se acercan elecciones. */
function chance(S: Estado, l: Ley) {
  const P = pol(S); if (l.amb === 'ue') return entre(S, .45, .8); const g = P[l.amb], fav = l.de.includes(g.q) ? .22 : l.con.includes(g.q) ? -.35 : 0, socios = suma(l.de.filter(b => b !== g.q), b => g.enc[b] ?? 0) / 100, contra = suma(l.con.filter(b => b !== g.q), b => g.enc[b] ?? 0) / 100
  return lim(.36 + fav + (g.apoyo - .48) * 1.6 + socios * .5 - contra * .45 - (g.prox - S.dia < 120 ? .12 : 0), .05, .95)
}
const parte = (l: Golpe[] | undefined, k: number): Golpe[] => (l ?? []).map(([a, v, q]) => [a, v * k, q])
function propone(S: Estado) {
  const P = pol(S), ya = new Set([...P.tram.map(t => t.id), ...P.vigor.map(v => v.id)]), rec = new Set(P.hist.filter(h => S.dia - h.d < 900 && h.l).map(h => h.l)), L = LEYES.filter(l => !ya.has(l.id) && !rec.has(l.id) && (l.amb === 'ue' || !l.con.includes(P[l.amb].q) && (l.de.includes(P[l.amb].q) || l.de.length > 0)) && !(l.id === 'isbaja' && ya.has('is15')) && !(l.id === 'arancel' && ya.has('acuerdo')) && !(l.id === 'cotizabaja' && ya.has('cotiza')))
  if (!L.length) return; const w = L.map(l => l.amb === 'ue' ? .7 : l.de.includes(P[l.amb].q) ? 2 : .35); let x = entre(S, 0, suma(w, v => v)); const i = w.findIndex(v => (x -= v) <= 0), l = L[i < 0 ? 0 : i], p = +chance(S, l).toFixed(2), vota = S.dia + entero(S, 45, 170)
  P.tram.push({ id: l.id, d: S.dia, vota, p, tuyo: 0, vias: [] }); golpea(S, parte(l.ef.golpes, p * .4)); nota(S, 'politica', `${l.amb === 'ue' ? 'Bruselas propone' : l.amb === 'eeuu' ? 'Washington prepara' : l.amb === 'bcn' ? 'El ayuntamiento propone' : 'Se debate en el Congreso'}: ${l.n[0].toLowerCase()}${l.n.slice(1)}`, `${l.x} Se vota ${fechaTxt(vota)}.`)
}
function entraLey(S: Estado, l: Ley, p: number) { const P = pol(S); P.vigor.push({ id: l.id, d: S.dia, ...(l.dura ? { fin: S.dia + entero(S, ...l.dura) } : {}) }); if (l.ef.smi) { for (const e of S.empresas) for (const q of e.plantilla) if (q.sueldo < 24000 * S.macro.sueldos) q.sueldo = Math.round(q.sueldo * (1 + (l.ef.smi - 1) * .8) / 100) * 100 } golpea(S, parte(l.ef.golpes, 1 - p * .4)) }
function vota(S: Estado, t: EnMarcha) {
  const P = pol(S), l = ley(t.id), p = lim(t.p + t.tuyo, .02, .98), ok = prob(S, p); P.tram = P.tram.filter(x => x !== t); P.hist.unshift({ t: l.n, d: S.dia, ok, l: l.id }); if (P.hist.length > 30) P.hist.length = 30
  if (ok) { if (l.id === 'is15') P.vigor = P.vigor.filter(v => v.id !== 'isbaja'); if (l.id === 'isbaja') P.vigor = P.vigor.filter(v => v.id !== 'is15'); if (l.id === 'acuerdo') P.vigor = P.vigor.filter(v => v.id !== 'arancel'); entraLey(S, l, t.p); const g = l.ef.golpes ?? []; nota(S, 'politica', `Aprobado: ${l.n[0].toLowerCase()}${l.n.slice(1)}`, `Lo notará para bien: ${l.bien[0].toLowerCase()}${l.bien.slice(1)}. Para mal: ${l.mal[0].toLowerCase()}${l.mal.slice(1)}.`); if (g.some(x => Math.abs(x[1]) > .045)) portada(S, `Aprobado: ${l.n[0].toLowerCase()}${l.n.slice(1)}`, l.x, g, false) }
  else { golpea(S, parte(l.ef.golpes, -t.p * .4)); nota(S, 'politica', `No sale adelante: ${l.n[0].toLowerCase()}${l.n.slice(1)}`, 'Faltaron votos.') }
  if (t.vias.length) { S.aviso.push({ t: ok ? `Se aprueba: ${l.n}` : `Se cae: ${l.n}`, d: S.dia }); if (ok === t.tuyo > 0) S.j.prestigio = lim(S.j.prestigio + 1, 0, 100) }
}
/** Encuestas: se mueven solas, y a quien gobierna le pesan el paro y los precios. */
function encuesta(S: Estado, a: Amb3) { const P = pol(S), g = P[a], M = S.macro, mal = a === 'eeuu' ? (M.fase === 'recesion' ? .8 : -.1) : (M.paro - 11) * .06 + (M.ipc - 3) * .1 + (M.fase === 'recesion' ? .55 : 0) - (M.pib - 1.6) * .1; for (const b of BLOQUES[a]) g.enc[b.id] = Math.max(2, g.enc[b.id] + normal(S, 0, .9) - (b.id === g.q ? mal * b.eco * .5 : 0)); const t = suma(Object.values(g.enc), x => x); for (const k in g.enc) g.enc[k] = +(g.enc[k] / t * 100).toFixed(1); if (a === 'es') g.apoyo = +lim(g.apoyo + normal(S, -.001, .008), .36, .62).toFixed(3) }
function elecciones(S: Estado, a: Amb3) {
  const P = pol(S), g = P[a], antes = g.q; for (const k in g.enc) g.enc[k] = Math.max(1.5, g.enc[k] + normal(S, 0, 1.9)); const t = suma(Object.values(g.enc), x => x); for (const k in g.enc) g.enc[k] = +(g.enc[k] / t * 100).toFixed(1)
  const L = Object.entries(g.enc).sort((x, y) => y[1] - x[1]), gana = a !== 'eeuu' && L.length > 2 && L[0][1] < 30 && prob(S, .3) ? L[1][0] : L[0][0], v = g.enc[gana] / 100; g.q = gana; g.desde = S.dia; g.apoyo = a === 'eeuu' ? .53 : +lim(v * 1.16 + entre(S, .1, .2), .4, .6).toFixed(2); g.prox = sig(S, a)
  const b = bloque(a, gana), don = a === 'es' ? 'las generales' : a === 'bcn' ? 'las municipales' : 'las elecciones de Estados Unidos'; P.hist.unshift({ t: `${b.n} ${gg(b.n)} ${don}`, d: S.dia, ok: true })
  const G: Golpe[] = a === 'es' ? gana === 'libre' ? [['z:ES', .03, .4], ['prima', -.04]] : gana === 'social' ? [['z:ES', -.02, .3], ['s:inmobiliario', -.03, .3]] : gana === 'verde' ? [['s:energia', .03, .4], ['t:limpia', .06, .4]] : gana === 'patria' ? [['s:defensa', .05, .4], ['prima', .12]] : [['z:ES', .012, .3], ['prima', -.08]] : a === 'eeuu' ? gana === 'cierra' ? [['z:US', .025, .4], ['z:EU', -.02, .4], ['s:defensa', .04, .5]] : [['z:EU', .02, .4], ['t:limpia', .06, .5]] : []
  if (G.length) golpea(S, G); nota(S, 'politica', `${b.n} ${gg(b.n)} ${don}`, `${v * 100 < 40 && a !== 'eeuu' ? 'Tendrá que pactar cada ley. ' : ''}${b.x}`); if (a !== 'bcn') portada(S, `${b.n} ${gg(b.n)} ${don}`, b.x, G, false); S.aviso.push({ t: `Elecciones: ${gg(b.n)} ${b.n}`, d: S.dia })
  if (antes !== gana) { for (const x of [...P.tram]) if (ley(x.id).amb === a && ley(x.id).con.includes(gana)) { P.tram = P.tram.filter(q => q !== x); golpea(S, parte(ley(x.id).ef.golpes, -x.p * .4)) } for (const x of P.vigor) if (ley(x.id).con.includes(gana) && prob(S, .35)) { x.fin = S.dia + entero(S, 120, 400); nota(S, 'politica', `El nuevo gobierno quiere retirar: ${ley(x.id).n[0].toLowerCase()}${ley(x.id).n.slice(1)}`) } }
}
export function diaPolitica(S: Estado) {
  const P = pol(S); for (const a of ['bcn', 'es', 'eeuu'] as const) { const q = P[a].prox - S.dia; if (q === 30) nota(S, 'politica', a === 'eeuu' ? 'Estados Unidos vota en un mes' : a === 'es' ? 'Elecciones generales dentro de un mes' : 'Barcelona vota en un mes', `Las encuestas dan ganador a ${BLOQUES[a].find(b => b.id === Object.entries(P[a].enc).sort((x, y) => y[1] - x[1])[0][0])!.n}.`); if (q <= 0) elecciones(S, a) }
  for (const t of [...P.tram]) if (t.vota <= S.dia) vota(S, t)
  for (const v of [...P.vigor]) if (v.fin !== undefined && v.fin <= S.dia) { P.vigor = P.vigor.filter(x => x !== v); nota(S, 'politica', `Deja de aplicarse: ${ley(v.id).n[0].toLowerCase()}${ley(v.id).n.slice(1)}`) }
}
/** Se llama después de calcular la economía del mes: las leyes mandan sobre la demanda, los pisos y los alquileres. */
export function mesPolitica(S: Estado) {
  const P = pol(S), M = S.macro; for (const a of ['bcn', 'es', 'eeuu'] as const) encuesta(S, a); for (const k in M.demanda) M.demanda[k as Sector] *= demandaPol(S, k as Sector); const vi = junta(S, 'viv'), al = junta(S, 'alq'), ob = junta(S, 'obra'); if (vi) M.vivienda *= 1 + lim(vi, -.03, .03) / 12; if (al) M.alquiler *= 1 + lim(al, -.03, .03) / 12; if (ob) M.obra *= 1 + ob * .25
  for (const t of P.tram) t.p = +lim(t.p + normal(S, 0, .035), .04, .96).toFixed(2); if (P.tram.length < 4 && prob(S, .34)) propone(S)
  // un gobierno sin apoyos puede caer antes de tiempo
  if (P.es.apoyo < .42 && P.es.prox - S.dia > 420 && prob(S, .045)) { P.es.prox = S.dia + 60; nota(S, 'politica', 'El presidente convoca elecciones anticipadas', 'No tenía votos para sacar los presupuestos. Se vota en dos meses.'); golpea(S, [['z:ES', -.02, .1], ['prima', .1, .1]]); S.aviso.push({ t: 'Elecciones anticipadas en España', d: S.dia }) }
}
/* ---------- hacerse oír ---------- */
export const costeVia = (S: Estado, v: string) => VIAS.find(x => x.id === v)!.e * S.macro.precios
export function influye(S: Estado, id: string, via: string, sentido: 1 | -1, e?: Empresa): { mal: boolean; t: string } {
  const t = pol(S).tram.find(t => t.id === id), v = VIAS.find(x => x.id === via)!; if (!t) return { mal: true, t: 'Ya se ha votado.' }; if (t.vias.includes(via)) return { mal: true, t: 'Eso ya lo has hecho.' }; if (S.j.red < v.red) return { mal: true, t: `Hacen falta más contactos: tienes ${Math.round(S.j.red)} y piden ${v.red}.` }
  const c = costeVia(S, via); if (e ? e.caja < c * 1.21 : S.j.efectivo < c * 1.21) return { mal: true, t: `Cuesta ${eur(c * 1.21)}.` }; if (e) gasta(S, e, c, 'otros'); else S.j.efectivo -= c * 1.21
  const leg = e && activas(S).some(q => q === e && q.plantilla.some(p => p.puesto === 'abogado')) ? 1.25 : 1; t.vias.push(via); const k = ley(id).amb === 'es' || ley(id).amb === 'bcn' ? 1 : .35, d = v.p * entre(S, .5, 1.4) * leg * k * (ley(id).amb === 'bcn' ? 1.4 : 1); t.tuyo += sentido * d; S.j.red = lim(S.j.red + .8, 0, 100); S.j.prestigio = lim(S.j.prestigio + v.pres, 0, 100)
  if (via === 'campana' && prob(S, .25)) { t.tuyo -= sentido * d * 1.6; return { mal: true, t: 'La campaña cae mal. Se habla más de quién la paga que de la ley.' } } return { mal: false, t: d > .06 ? 'Se ha notado. Varios diputados citan tus argumentos.' : 'Te han escuchado. Algo ayuda.' }
}
/** A quién le toca una ley: cada empresa y cuánto, en palabras. */
export function teToca(S: Estado, l: Ley): { t: string; bien: boolean }[] {
  const o: { t: string; bien: boolean }[] = [], E = l.ef; for (const e of activas(S)) { const s = E.sector?.[sectorDe(e)]; if (s) o.push({ t: `${e.n}: ${s > 1 ? 'más' : 'menos'} clientes, un ${Math.abs(Math.round((s - 1) * 100))} %`, bien: s > 1 }) }
  if (E.is && S.empresas.some(e => e.forma === 'sl')) o.push({ t: E.is > 0 ? 'Tus empresas pagarán más por sus beneficios' : 'Tus empresas pagarán menos por sus beneficios', bien: E.is < 0 }); const n = suma(activas(S), e => gente(e)); if (E.ss && n) o.push({ t: E.ss > 0 ? 'Cada nómina te costará más' : 'Cada nómina te costará menos', bien: E.ss < 0 }); if ((E.viv || E.alq) && S.inmuebles.length) o.push({ t: (E.viv ?? 0) + (E.alq ?? 0) < 0 ? 'Tus inmuebles valdrán o rentarán menos' : 'Tus inmuebles valdrán más', bien: (E.viv ?? 0) + (E.alq ?? 0) > 0 }); if (E.ahorro) o.push({ t: E.ahorro > 0 ? 'Pagarás más por lo que ganes invirtiendo' : 'Pagarás menos por lo que ganes invirtiendo', bien: E.ahorro < 0 })
  return o
}
import { negocio } from '../datos/negocios.ts'
const sectorDe = (e: Empresa): Sector => negocio(e.neg)?.sector ?? (e.op?.sector as Sector) ?? 'profesional'
export { sectorDe, LEYES, type Ambito }
