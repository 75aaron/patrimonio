// Lo que se espera que pase. Hay una verdad de fondo (hacia dónde empuja hoy el mundo) y cada persona o departamento la ve con más o menos claridad.
import { entraMomento, mejorMomento } from './momento.ts'
import type { Empresa, Estado } from './tipos.ts'
import type { Sector } from '../datos/negocios.ts'
import { NEGOCIOS, negocio } from '../datos/negocios.ts'
import { eur, lim, nota, redondo, suma } from './base.ts'
import { EFCRISIS, AUGES, GUERRAS, NOMBRE, type Golpe } from '../datos/hechos.ts'
import { CRISIS } from './macro.ts'
import { VALORES, comprar, enEur, idx } from './bolsa.ts'
import { ley } from '../datos/politica.ts'
import { demandaPol, pol } from './politica.ts'
import { acierto, apunta } from './mando.ts'
import { mesPronos, type Apuesta, type Hecha } from './pronos.ts'
const DR: Record<string, [number, number]> = { expansion: [.07, .06], desaceleracion: [-.03, .05], recesion: [-.03, .11], recuperacion: [.16, .08] } // primer año · los siguientes
const SUBE = .052
const az = (...n: number[]) => { let h = 2166136261; for (const x of n) h = Math.imul(h ^ (x | 0), 16777619), h ^= h >>> 15; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296 }
const nor = (a: number, b: number, c: number) => Math.sqrt(-2 * Math.log(1 - az(a, b, c, 5) * .99999)) * Math.cos(6.2832 * az(a, b, c, 6))
export const cod = (s: string) => { let h = 7; for (const c of s) h = h * 31 + c.charCodeAt(0) | 0; return h }
/** Todo lo que puede golpear al mercado y ya se huele: crisis en camino, tecnologías a punto de pincharse, treguas y leyes por votar. */
export function seHuele(S: Estado): { p: number; l: Golpe[]; t: string; k: string; d: number }[] {
  const o: { p: number; l: Golpe[]; t: string; k: string; d: number }[] = []
  for (const c of S.macro.crisis) if (!c.activa) o.push({ p: .9, l: EFCRISIS[c.id] ?? [], t: CRISIS[c.id].n, k: 'crisis:' + c.id, d: c.aviso * 30 })
  for (const h of S.mundo.hechos) { const q = h.fin - S.dia; if (h.k === 'auge') { const a = AUGES[h.d], t = 't:' + a.tema; if (h.f === 'auge') o.push(q < 200 ? { p: .7, l: [[t, h.d === 'ia' ? -.32 : -.42, .75], ...(a.gana ?? []).map(([k, x, p]): Golpe => [k, -x * .5, p])], t: `${a.n}: la fiebre puede acabarse`, k: 'auge:' + h.d, d: q } : { p: .8, l: [[t, .12, .5]], t: `${a.n}: la fiebre sigue`, k: 'auge:' + h.d, d: q }); else if (h.f === 'avance') o.push({ p: .58, l: [[t, .2, .5]], t: `${a.n}: podría dispararse`, k: 'auge:' + h.d, d: q }) } else if (h.k === 'guerra' && h.f === 'guerra' && q < 160) o.push({ p: .8, l: GUERRAS[h.d].golpes.map(([k, a]): Golpe => [k, -a * .3, .5]), t: 'Se habla de una tregua', k: 'guerra:' + h.d, d: q }) }
  for (const t of S.pol?.tram ?? []) o.push({ p: lim(t.p + t.tuyo, 0, 1), l: ley(t.id).ef.golpes ?? [], t: ley(t.id).n, k: 'ley:' + t.id, d: t.vota - S.dia })
  return o
}
/** Cuánto hay de verdad en lo que cree alguien de un precio: casi nada en quien empieza, la mitad en los mejores. */
export const tino = (z: number) => lim(.16 * z ** 2, .015, .52)
/** Lo barato (+) o caro (−) que ve un valor alguien con ese ojo. Tarda unos meses en cambiar de idea. */
export const cree = (S: Estado, i: number, sal: number, z: number, cada = 91) => { const r = tino(z); return .22 * (r * lim(S.bolsa.q[i] - S.bolsa.x[i], -.9, .9) / .4 + Math.sqrt(1 - r * r) * nor(sal, i, Math.floor((S.dia + sal * 13) / cada))) }
/** Hacia dónde empuja hoy el mundo a un sector de la bolsa (o a la bolsa entera, con 'fondo'), en logaritmo, de aquí a unos días. */
export function verdad(S: Estado, s: string, dias: number): number {
  const B = S.bolsa, h = dias / 365, [a, b] = DR[S.macro.fase]; let v = Math.min(1, h) * a + Math.max(0, h - 1) * b - (B.z.G - SUBE * S.dia / 365) * (1 - Math.exp(-.17 * h))
  if (s !== 'fondo' && B.s[s] !== undefined) v += -.8 * B.s[s] * (1 - Math.exp(-.25 * h)); for (const q of seHuele(S)) if (q.d < dias) for (const [k, x, p = .3] of q.l) if (k === 's:' + s || k === 'z:*') v += x * q.p * (.4 + .6 * p) * (k[0] === 's' ? .8 : 1); return v
}
/** Lo mismo, visto por alguien con un acierto dado. `sal` hace que cada persona se equivoque a su manera y tarde en cambiar de idea. */
export const miraSector = (S: Estado, s: string, dias: number, ac: number, sal: number) => { const k = lim(ac / 1.5, .15, 1); return verdad(S, s, dias) * (.35 + .65 * k) + nor(sal, cod(s), Math.floor((S.dia + sal * 7) / 45)) * .11 * (1.15 - k) }
/* ---------- las previsiones que se publican ---------- */
export interface Previ { k: string; n: string; v: number; e: number; u: '%' | 'pts' | '€'; x: string; hoy?: number }
/** Previsión a un plazo. q de 0 a 1,6: con cuánto acierto se mira (0,45 = lo que dice la prensa). */
export function previsiones(S: Estado, q: number, dias: number, sal = 0): Previ[] {
  const M = S.macro, h = dias / 365, hu = seHuele(S).filter(x => x.d < dias), k = lim(q / 1.5, .15, 1), ru = (n: string, s: number) => nor(sal, cod(n), Math.floor(S.dia / 45)) * s * (1.2 - k) * Math.sqrt(h), cr = (id: string) => hu.some(x => x.k === 'crisis:' + id && (k > .5 || x.d < 60)) ? 1 : 0, P: Previ[] = [], f = M.fase, amp = Math.sqrt(h) * (1.25 - k * .45)
  const razon = (s: string) => { const c = hu.filter(x => x.l.some(g => g[0] === s || g[0] === 'z:*') && (k > .55 || !x.k.startsWith('crisis'))).sort((a, b) => a.d - b.d)[0]; return c ? c.t : '' }
  const mundo = miraSector(S, 'fondo', dias, q, sal); P.push({ k: 'bolsa', n: 'Bolsa mundial', v: mundo, e: .15 * amp, u: '%', x: razon('z:*') || (f === 'recesion' ? 'La recesión todavía no está del todo en los precios' : f === 'recuperacion' ? 'Las empresas vuelven a ganar dinero' : S.bolsa.z.G - SUBE * S.dia / 365 > .12 ? 'Está cara para lo que ganan las empresas' : f === 'desaceleracion' ? 'La economía pierde fuerza' : 'Los beneficios siguen creciendo') })
  P.push({ k: 'ibex', n: 'Bolsa española', v: mundo * .95 + ru('ibex', .05) + suma(hu, x => suma(x.l, g => g[0] === 'z:ES' ? g[1] * x.p * .6 : 0)), e: .17 * amp, u: '%', x: razon('z:ES') || 'Va detrás de Europa' })
  const viv = ({ expansion: .038, desaceleracion: .012, recesion: -.055, recuperacion: .02 }[f] - Math.max(0, M.euribor - 3.6) * .012 + suma(S.pol?.vigor ?? [], v => ley(v.id).ef.viv ?? 0)) * h - cr('vivienda') * .13 - cr('banca') * .05 - cr('tipos') * .03 + ru('viv', .04); P.push({ k: 'vivienda', n: 'Precio de la vivienda', v: viv, e: .05 * amp, u: '%', x: cr('vivienda') ? 'Los pisos tardan cada vez más en venderse' : M.euribor > 3.8 ? 'Las hipotecas están caras' : f === 'recesion' ? 'Con paro alto se venden menos pisos' : 'Hay más gente buscando que pisos en venta' })
  const ipO = 2.1 + (f === 'recesion' ? -1.2 : 0) + cr('energia') * 3 + cr('logistica') + cr('tipos') * 1.2, ip = M.ipc + (ipO - M.ipc) * (1 - Math.exp(-1.1 * h)) + ru('ipc', .7), eu = lim(1.15 + .72 * ip + cr('tipos') * 1.6 - (f === 'recesion' ? 1.3 : 0), .05, 8), eb = M.euribor + (eu - M.euribor) * (1 - Math.exp(-1.45 * h))
  P.push({ k: 'euribor', n: 'Euríbor', v: eb, hoy: M.euribor, e: .7 * amp, u: 'pts', x: eb > M.euribor + .15 ? 'Los precios suben más de lo que quiere el BCE' : eb < M.euribor - .15 ? 'Con los precios más tranquilos, el BCE puede aflojar' : 'Nada empuja a moverlo' }, { k: 'ipc', n: 'Inflación', v: ip, hoy: M.ipc, e: .8 * amp, u: 'pts', x: cr('energia') ? 'La energía empieza a encarecerlo todo' : cr('logistica') ? 'Los fletes suben' : ip < M.ipc ? 'Las materias primas aflojan' : 'Los sueldos tiran de los precios' })
  P.push({ k: 'consumo', n: 'Ganas de gastar', v: ({ expansion: .02, desaceleracion: -.05, recesion: .02, recuperacion: .12 }[f]) * Math.min(1, h) - cr('banca') * .1 - cr('pandemia') * .15 - cr('energia') * .07 + ru('cons', .05), e: .07 * amp, u: '%', x: f === 'recesion' ? 'La gente guarda por si acaso' : f === 'recuperacion' ? 'Vuelve el empleo y vuelve el gasto' : M.paro > 12 ? 'El paro frena las compras' : 'Hay trabajo y se nota en las tiendas' })
  P.push({ k: 'brent', n: 'Petróleo', v: -(S.bolsa.br - .018 * S.dia / 365 - S.mundo.ciclo * 1.1) * (1 - Math.exp(-.55 * h)) + cr('energia') * .3 + ru('br', .12), e: .28 * amp, u: '%', x: razon('m:brent') || (S.bolsa.br > .2 ? 'A este precio, todos bombean más' : 'La demanda aguanta') })
  return P
}
export const SECTORES_BOLSA = ['tecnologia', 'banca', 'energia', 'consumo', 'industria', 'salud', 'turismo', 'construccion', 'inmobiliario', 'defensa', 'automovil', 'lujo', 'telecom', 'seguros']
const NS: Record<string, string> = { tecnologia: 'Tecnología', banca: 'Bancos', energia: 'Energía', consumo: 'Consumo', industria: 'Industria', salud: 'Salud', turismo: 'Turismo', construccion: 'Construcción', inmobiliario: 'Inmobiliarias', defensa: 'Defensa', automovil: 'Coches', lujo: 'Lujo', telecom: 'Telecos', seguros: 'Seguros' }
export const nomSector = (s: string) => NS[s] ?? NOMBRE['s:' + s] ?? s
/** Los sectores de la bolsa, de más a menos prometedor frente al resto del mercado. */
export const ranking = (S: Estado, q: number, dias: number, sal = 0) => { const m = miraSector(S, 'fondo', dias, q, sal); return SECTORES_BOLSA.map(s => { const v = miraSector(S, s, dias, q, sal), c = seHuele(S).filter(x => x.d < dias && x.l.some(g => g[0] === 's:' + s)).sort((a, b) => Math.abs(b.p) - Math.abs(a.p))[0]; return { s, n: nomSector(s), v, dif: v - m, x: c?.t ?? (S.bolsa.s[s] < -.12 ? 'Se ha quedado muy barato' : S.bolsa.s[s] > .15 ? 'Ha subido mucho más que el resto' : v > m ? 'Mejor momento que la media' : 'Sin nada que lo empuje') } }).sort((a, b) => b.v - a.v) }
/** Demanda esperada de cada sector de la calle dentro de un año (1 = normal). */
export const demandaEsperada = (S: Estado, s: Sector, q: number, sal = 0) => { const f = S.macro.fase, c = f === 'expansion' ? 1 : f === 'recuperacion' ? 1.01 : f === 'desaceleracion' ? .9 : .86, k = lim(q / 1.5, .15, 1); return c * demandaPol(S, s) * (1 + nor(sal, cod('d' + s), Math.floor(S.dia / 60)) * .05 * (1.2 - k)) }
/* ---------- el departamento de estudios ---------- */
export interface Rec { id: string; k: 'valor' | 'sector' | 'riesgo' | 'inmueble' | 'negocio' | 'deuda' | 'pais' | 'momento' | 'stock' | 'ley' | 'caja'; t: string; x: string; c: number; dat: any; d: number; fin: number; hecho?: boolean }
/** l: recomendaciones de este mes · pas: las que se comprobarán más adelante · ok/n: cuántas acertó */
export interface Estudio { d: number; l: Rec[]; pas: { t: string; p: number; r: number; sube: boolean; fin: number }[]; ok: number; n: number; ult?: { t: string; ok: boolean; x: string }[]; ap?: Apuesta[]; he?: Hecha[] }
export const economistas = (e: Empresa) => e.plantilla.filter(p => p.puesto === 'economista')
/** Con cuánto acierto mira el futuro esta empresa: 0,45 es leer el periódico. */
export const vista = (e: Empresa) => { const E = economistas(e), a = e.modelo === 'fondo' ? e.plantilla.filter(p => p.puesto === 'analista') : e.plantilla.filter(p => p.puesto === 'financiero' || p.puesto === 'director'); const top = E.length ? Math.max(...E.map(acierto)) : 0, m = a.length ? Math.max(...a.map(acierto)) : 0; return lim(Math.max(.45, top * .95 + Math.min(.25, (E.length - 1) * .06), m * .62), .45, 1.6) }
export const confianzaDe = (q: number) => q > 1.15 ? 'alta' : q > .8 ? 'media' : 'baja'
/** Cada mes: comprueba lo que dijo y escribe el informe nuevo. */
export function mesEstudios(S: Estado, e: Empresa) {
  const q = vista(e), T: Estudio = (e.estudio ??= { d: -99, l: [], pas: [], ok: 0, n: 0 }), m = enEur(S, idx.IWDA)
  for (const p of T.pas) if (p.fin <= S.dia && idx[p.t] !== undefined) { const r = enEur(S, idx[p.t]) / p.p - m / p.r, ok = p.sube ? r > 0 : r < 0; T.n++; if (ok) T.ok++; (T.ult ??= []).unshift({ t: p.t, ok, x: `${r >= 0 ? '+' : '−'}${Math.abs(Math.round(r * 100))} % frente al mercado` }); if (T.ult.length > 8) T.ult.length = 8 } T.pas = T.pas.filter(p => p.fin > S.dia)
  mesPronos(S, e)
  if (q <= .46 && !e.plantilla.length) { T.l = []; T.d = S.dia; return }
  const sal = cod(e.id) + (economistas(e)[0]?.id ?? 0), L: Rec[] = [], R = (k: Rec['k'], t: string, x: string, c: number, dat: any = {}, dias = 45) => L.push({ id: 'r' + ++S.cont, k, t, x, c: +lim(c, .2, .95).toFixed(2), dat, d: S.dia, fin: S.dia + dias })
  const pv = Object.fromEntries(previsiones(S, q, 365, sal).map(p => [p.k, p])) as Record<string, Previ>, rk = ranking(S, q, 270, sal), k = lim(q / 1.5, .2, 1)
  // valores: lo que cree barato, con su margen de error
  const cand = VALORES.map((v, i) => ({ v, i })).filter(x => !x.v.etf).map(x => ({ ...x, o: cree(S, x.i, sal, q) + (rk.find(r => r.s === x.v.s)?.dif ?? 0) * .8 })).sort((a, b) => b.o - a.o), nv = e.modelo === 'fondo' ? 3 : 1
  for (const c of cand.slice(0, nv)) if (c.o > .1) { R('valor', `Comprar ${c.v.n}`, `Creemos que vale un ${Math.round((Math.exp(c.o) - 1) * 100)} % más de lo que cuesta. ${nomSector(c.v.s)}: ${(rk.find(r => r.s === c.v.s)?.x ?? 'sin sobresaltos a la vista').toLowerCase()}.`, .4 + k * .35 + c.o * .3, { t: c.v.t }); T.pas.push({ t: c.v.t, p: enEur(S, c.i), r: m, sube: true, fin: S.dia + 180 }) }
  if (pv.bolsa.v < -.05) R('riesgo', 'Bajar el riesgo', `Esperamos que la bolsa caiga cerca de un ${Math.round(-pv.bolsa.v * 100)} % en un año. ${pv.bolsa.x}.`, .35 + k * .4, { r: 0 }); else if (pv.bolsa.v > .11) R('riesgo', 'Invertir más ahora', `Vemos la bolsa un ${Math.round(pv.bolsa.v * 100)} % más arriba dentro de un año. ${pv.bolsa.x}.`, .35 + k * .4, { r: 2 })
  const mo = mejorMomento(S, q, sal, Math.max(0, e.caja)); if (mo && e.forma === 'sl') R('momento', mo.o.t, `${mo.o.dat.por} Esperamos ganar cerca de un ${Math.round(mo.r * 100)} % al año.`, .35 + k * .4 - mo.e * .4, { o: mo.o.id }, Math.min(45, mo.o.vence - S.dia))
  const s0 = rk[0]; if (s0.dif > .04) R('sector', `Apostar por ${s0.n.toLowerCase()}`, `${s0.x}. Podría hacerlo un ${Math.round(s0.dif * 100)} % mejor que el resto.`, .3 + k * .35, { s: s0.s, t: cand.find(c => c.v.s === s0.s)?.v.t })
  if (pv.vivienda.v > .035) R('inmueble', 'Comprar inmuebles', `Esperamos que suban un ${Math.round(pv.vivienda.v * 100)} % en un año. ${pv.vivienda.x}.`, .4 + k * .35, { c: 1 }); else if (pv.vivienda.v < -.04) R('inmueble', S.inmuebles.length ? 'Vender algún inmueble ahora' : 'Esperar para comprar inmuebles', `Podrían bajar un ${Math.round(-pv.vivienda.v * 100)} %. ${pv.vivienda.x}.`, .4 + k * .35, { c: -1 })
  if (pv.euribor.v > S.macro.euribor + .35) R('deuda', 'Pedir ya el crédito que necesitéis', `Creemos que el euríbor pasará del ${S.macro.euribor.toFixed(1).replace('.', ',')} al ${pv.euribor.v.toFixed(1).replace('.', ',')} %.`, .4 + k * .4); else if (pv.euribor.v < S.macro.euribor - .5) R('deuda', 'Esperar para pedir créditos', `El dinero debería salir más barato dentro de un año: euríbor al ${pv.euribor.v.toFixed(1).replace('.', ',')} %.`, .4 + k * .4)
  if (e.modelo === 'producto' && seHuele(S).some(x => x.k === 'crisis:logistica') && k > .5) R('stock', 'Adelantar los pedidos', 'Los barcos se acumulan en los puertos de Asia. Quien tenga género dentro de tres meses venderá más.', .5 + k * .35)
  const N = NEGOCIOS.filter(n => n.id !== e.neg && S.mercados[n.id]).map(n => ({ n, v: demandaEsperada(S, n.sector, q, sal) * S.mercados[n.id].tend * (1 + (suma(S.mercados[n.id].rivales, r => r.activo ? 0 : 1)) * .04) })).sort((a, b) => b.v - a.v)[0]; if (N && N.v > 1.04) R('negocio', `Entrar en ${N.n.n.toLowerCase()}`, `${S.mercados[N.n.id].tend > 1.05 ? S.mercados[N.n.id].tendN + '. ' : ''}La demanda del sector estará por encima de lo normal.`, .3 + k * .3, { n: N.n.id })
  const ly = pol(S).tram.map(t => ({ t, l: ley(t.id) })).find(x => x.l.ef.sector?.[negocio(e.neg)?.sector] || x.l.ef.is || x.l.ef.ss); if (ly) R('ley', `Prepararse para «${ly.l.n[0].toLowerCase()}${ly.l.n.slice(1)}»`, `Le damos un ${Math.round(lim(ly.t.p + nor(sal, 3, ly.t.d) * .2 * (1 - k), .05, .95) * 100)} % de probabilidades. ${ly.l.x}`, .5 + k * .3, { l: ly.l.id }, 170)
  T.l = L.sort((a, b) => b.c - a.c).slice(0, e.modelo === 'fondo' || economistas(e).length ? 7 : 3); T.d = S.dia; const E = economistas(e)[0]; if (E && L.length) apunta(S, e, 'estudios', E.n, 'Publica el informe del mes', T.l.slice(0, 2).map(r => r.t).join('. ') + '.')
}
/** Seguir una recomendación que se puede hacer con un botón. */
export function sigue(S: Estado, e: Empresa, id: string): { mal: boolean; t: string } {
  const r = e.estudio?.l.find(r => r.id === id); if (!r || r.hecho) return { mal: true, t: 'Ese informe ya es viejo.' }
  if ((r.k === 'valor' || r.k === 'sector') && r.dat.t) { const c = e.modelo === 'fondo' ? e.id + ':p' : e.id, v = redondo(Math.max(0, e.caja) * .1); if (v < 300 || !comprar(S, c, r.dat.t, v)) return { mal: true, t: 'No hay dinero suficiente en la caja.' }; r.hecho = true; nota(S, 'tuyo', `${e.n} compra ${VALORES[idx[r.dat.t]].n}`, `${eur(v)}, siguiendo el informe.`); return { mal: false, t: `Comprados ${eur(v)} de ${VALORES[idx[r.dat.t]].n}.` } }
  if (r.k === 'momento') { const o = S.ops.find(o => o.id === r.dat.o); if (!o) return { mal: true, t: 'Ya no está disponible.' }; const v = redondo(lim(Math.max(0, e.caja) * .1, o.dat.min, o.dat.max)), x = entraMomento(S, o, v, e.modelo === 'fondo' ? e.id + ':p' : e.id); if (x !== true) return { mal: true, t: x }; r.hecho = true; return { mal: false, t: `${e.n} invierte ${eur(v)}.` } }
  return { mal: true, t: 'Esto lo tienes que decidir tú.' }
}

