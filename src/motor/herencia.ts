// Dejarlo todo en otras manos: quién puede seguir, qué paga a Hacienda, qué les toca a sus hermanos y cómo empieza su vida.
import type { Estado, Jugador } from './tipos.ts'
import type { Caracter } from '../datos/empresarios.ts'
import { elige, empresaDe, entero, eur, lim, nota, opera, suma } from './base.ts'
import { BONIF, CARACTERES, NOM, OFICIO, SUCESIONES, tramos } from '../datos/familia.ts'
import { CARAS, MAYORES } from '../datos/caras.ts'
import { type Antes, type Familia, type Hijo, type Pareja, anosDe, apellido, edad, fam, muere, nombre1, paga } from './familia.ts'
import { caracter } from './relaciones.ts'
import { desglose, patrimonio } from './valor.ts'
type Res = string | true
export type Lazo = 'hijo' | 'nieto' | 'pareja' | 'hermano' | 'sobrino'
export interface Heredero { k: Lazo; id: number; n: string; sexo: 0 | 1; cara: string; nac: number; hab: Jugador['hab']; car: Caracter; como: string; h?: Hijo; p?: Pareja }
const LAZO: Record<Lazo, [string, string]> = { hijo: ['Tu hijo', 'Tu hija'], nieto: ['Tu nieto', 'Tu nieta'], pareja: ['Tu pareja', 'Tu pareja'], hermano: ['Tu hermano', 'Tu hermana'], sobrino: ['Tu sobrino', 'Tu sobrina'] }
export const lazo = (h: Heredero) => LAZO[h.k][h.sexo]
export const MAYORIA = 18
const deHijo = (h: Hijo, k: Lazo): Heredero => ({ k, id: h.id, n: h.n, sexo: h.sexo, cara: h.cara, nac: h.nac, hab: h.hab, car: CARACTERES[h.car].c, como: CARACTERES[h.car].x, h })
/** Quién puede seguir tu vida. Si nadie de casa puede, siempre queda alguien de la familia. */
export function herederos(S: Estado): Heredero[] {
  const f = fam(S), L: Heredero[] = f.hi.filter(h => anosDe(S, h.nac) >= MAYORIA).map(h => deHijo(h, 'hijo')); for (const h of f.hi) for (const g of h.hi ?? []) if (anosDe(S, g.nac) >= MAYORIA) L.push(deHijo(g, 'nieto'))
  const p = f.pa; if (p && p.fase > 0 && anosDe(S, p.nac) < 82) L.push({ k: 'pareja', id: p.id, n: p.n, sexo: p.sexo, cara: p.cara, nac: p.nac, hab: { ventas: 20, tecnica: 14, obra: 8, finanzas: 16, gestion: 22, ...OFICIO[p.of].hab }, car: p.c, como: `${OFICIO[p.of].n}. Conoce tus negocios de oírte hablar en la cena.`, p })
  if (!L.length || !L.some(x => x.k !== 'pareja') && !f.hi.length) { // la familia de siempre: sale igual cada vez que se mira
    const z = { rng: (S.semilla ^ (f.gen * 7919)) | 0 }, a = edad(S), k: Lazo = a > 58 ? 'sobrino' : 'hermano', sexo: 0 | 1 = z.rng & 1 ? 1 : 0, ed = k === 'hermano' ? Math.max(20, a - entero(z, 2, 7)) : entero(z, 24, 36), of = entero(z, 0, OFICIO.length - 1), c = elige(z, Object.values(CARACTERES)), ap = apellido(S), l = CARAS[sexo].filter(c => c !== S.j.aspecto.cara && !MAYORES.includes(c))
    L.push({ k, id: -1, n: `${elige(z, NOM[sexo].filter(n => n !== nombre1(S.j.n)))} ${ap}`, sexo, cara: elige(z, l), nac: S.dia - Math.round(ed * 365.25) - 90, hab: { ventas: 18, tecnica: 14, obra: 10, finanzas: 14, gestion: 18, ...OFICIO[of].hab }, car: c.c, como: `${OFICIO[of].n}. ${c.x}` })
  }
  return L
}
export interface Cuenta2 { empresas: number; casa: number; resto: number; neto: number; suyo: number; hermanos: number; parte: number; otros: string[]; red: number; base: number; cuota: number; bonif: number; paga: number; pareja: number }
/** Las cuentas de la herencia, como las haría un notario: legítima, reducciones, tarifa y bonificación. */
export function cuentas(S: Estado, x: Heredero): Cuenta2 {
  const f = fam(S), d = desglose(S), todo = Math.max(0, patrimonio(S)), p = f.pa, gan = p?.fase === 2 && p.reg === 'gan' && x.k !== 'pareja' ? Math.max(0, todo - (p.pat0 ?? 0)) * .5 * .35 : 0, neto = Math.max(0, todo - gan)
  const hijos = f.hi.filter(h => h.id !== x.id && !(x.k === 'nieto' && h.hi?.some(g => g.id === x.id))), n = f.hi.length || 1, parte = !hijos.length || x.k === 'pareja' && !f.test && hijos.every(h => anosDe(S, h.nac) < MAYORIA) ? 0 : f.test !== undefined ? .25 * hijos.length / n : x.k === 'pareja' ? .5 : hijos.length / n
  const em = Math.max(0, d.empresas) * (1 - parte), casa = S.inmuebles.find(i => i.id === S.j.hogarPropio && S.j.hogar === 'propio'), vc = casa ? Math.min(casa.compra, Math.max(0, d.inmuebles)) : 0, suyo = neto * (1 - parte), ed = anosDe(S, x.nac)
  const personal = x.k === 'hijo' || x.k === 'pareja' ? 1e5 + (ed < 21 ? 12000 * (21 - ed) : 0) : x.k === 'nieto' ? 5e4 : 8000, red = Math.min(suyo, personal + em * .95 + Math.min(5e5, vc * .95) * (x.k === 'sobrino' ? 0 : 1)), base = Math.max(0, suyo - red), cuota = tramos(SUCESIONES, base) * (x.k === 'hermano' || x.k === 'sobrino' ? 1.588 : 1), bo = x.k === 'pareja' ? .99 : x.k === 'hijo' || x.k === 'nieto' ? tramos(BONIF, base) / Math.max(1, base) * (em > 1 ? .5 : 1) : 0
  return { empresas: em, casa: vc, resto: suyo - em, neto, suyo, hermanos: neto * parte, parte, otros: hijos.map(h => h.n), red, base, cuota, bonif: bo, paga: Math.round(cuota * (1 - bo)), pareja: gan }
}
/** Ir al notario. De un hijo a otro cambia mucho: con testamento, quien heredas sigue con casi todo. */
export function testamento(S: Estado, id: number | null): Res { const f = fam(S), c = 65 * S.macro.precios; if (id === null) { f.test = undefined; return true } if (S.j.efectivo < c) return `El notario cuesta ${eur(c)}.`; S.j.efectivo -= c; f.test = id; nota(S, 'tuyo', 'Firmas testamento ante notario', 'Una hora, tres firmas y un café.'); return true }
export const relevoNo = (S: Estado) => edad(S) < 60 ? 'Podrás a partir de los 60' : !fam(S).hi.some(h => anosDe(S, h.nac) >= MAYORIA || h.hi?.some(g => anosDe(S, g.nac) >= MAYORIA)) ? 'No hay hijos mayores de edad' : null
/** Retirarte y dejarle el sitio a un hijo mientras puedes ver cómo lo hace. */
export function relevo(S: Estado): Res { const no = relevoNo(S); if (no) return no + '.'; const f = fam(S); if (f.fin) return 'Ya está en marcha.'; muere(S, 'Te retiras'); f.fin!.relevo = true; return true }
export const noRelevo = (S: Estado): true => { const f = fam(S); if (f.fin?.relevo) f.fin = undefined; return true }
/** La vida que se cierra, en cuatro números. */
export const balance = (S: Estado) => { const f = fam(S); return { anos: edad(S), pat: Math.round(patrimonio(S)), emp: S.empresas.length, gente: suma(S.empresas.filter(opera), e => e.plantilla.length + suma(e.grupos ?? [], (g: any) => g.n ?? 0)), hijos: f.hi.length, nietos: suma(f.hi, h => h.hi?.length ?? 0) } }
/** A partir de aquí eres otra persona. */
export function hereda(S: Estado, id: number, reparte: 'pagar' | 'socios' = 'socios'): Res {
  const f = fam(S), x = herederos(S).find(h => h.id === id); if (!x) return 'No puede ser.'; const fin = f.fin ?? { d: S.dia, causa: '' }, vivo = !!fin.relevo, c = cuentas(S, x), b = balance(S), j = S.j, antes = j.n, sx = (j.aspecto.sexo === 1 ? 1 : 0) as 0 | 1, caraA = j.aspecto.cara ?? CARAS[sx][0], a: Antes = { n: j.n, sexo: sx, cara: caraA, nac: f.nac, fin: S.dia, pat: b.pat, emp: b.emp, gente: b.gente, hijos: b.hijos, causa: fin.causa, ...(vivo ? { vive: true } : {}) }, gen = f.gen + (x.k === 'hijo' || x.k === 'sobrino' ? 1 : x.k === 'nieto' ? 2 : 0)
  // los hermanos: o se quedan como socios de las empresas, o se les paga su parte
  const otros = x.k === 'pareja' ? f.hi : f.hi.filter(h => h.id !== x.id && !(x.k === 'nieto' && h.hi?.some(g => g.id === x.id)))
  if (c.parte > 0 && otros.length) { let debe = Math.max(0, c.hermanos - Math.max(0, desglose(S).empresas) * c.parte)
    if (reparte === 'socios') for (const e of S.empresas) { if (e.matriz || e.pct <= .001) continue; const q = e.pct * c.parte; e.pct -= q; for (const h of otros) { const y = e.socios.find(s => s.n === h.n); if (y) y.pct += q / otros.length; else e.socios.push({ n: h.n, pct: q / otros.length }) } } else debe = c.hermanos
    if (debe > 100) paga(S, debe, `Lo que les toca a ${otros.map(h => nombre1(h.n)).join(' y ')}`, 180, .015) }
  if (c.pareja > 100 && f.pa) paga(S, c.pareja, `La mitad de ${nombre1(f.pa.n)}`, 180, .015)
  if (c.paga > 50) paga(S, vivo ? c.paga * .6 : c.paga, vivo ? 'Impuesto de donaciones aplazado' : 'Impuesto de sucesiones aplazado', 60, .0325)
  // si trabajaba en una de tus empresas, deja su puesto para llevarlas todas
  if (x.h?.tr?.e) { const e = empresaDe(S, x.h.tr.e); if (e) e.plantilla = e.plantilla.filter(p => p.id !== x.h!.tr!.p) }
  const sigue = x.h?.tr?.k === 'casa', L = f.arbol; L.push(a); if (f.pa && x.k !== 'pareja') L.push({ n: f.pa.n, sexo: f.pa.sexo, cara: f.pa.cara, nac: f.pa.nac, fin: S.dia, vive: true, pat: 0, emp: 0, gente: 0, hijos: b.hijos, causa: '' })
  const hi: Hijo[] = x.k === 'pareja' ? f.hi : x.k === 'hermano' || x.k === 'sobrino' ? f.hi.map(h => ({ ...h, ado: true })) : x.h?.hi ?? []
  const N: Familia = { nac: x.nac, gusta: 'todos', abre: true, hi, citas: [], salud: lim(97 - Math.max(0, anosDe(S, x.nac) - 30) * .7, 30, 96), mal: 0, gen, arbol: L.slice(-14), ...(x.h?.pa ? { pa: x.h.pa } : {}), ...(x.k === 'hijo' ? { hermanos: otros.map(h => h.n) } : f.hermanos && x.k !== 'pareja' ? {} : {}) }
  S.fam = N; S.car = { ...x.car }; S.modo = undefined
  j.n = x.n; j.hab = { ventas: 0, tecnica: 0, obra: 0, finanzas: 0, gestion: 0 }; for (const k in j.hab) j.hab[k as keyof typeof j.hab] = Math.round(lim(x.hab[k as keyof typeof j.hab], 3, 95) * 10) / 10
  j.fis = undefined; j.gim = false; j.aspecto = { piel: 1, pelo: 0, tono: 1, cuerpo: 0, sexo: x.sexo, cara: x.cara, edad: anosDe(S, x.nac) }; j.energia = 74; j.baja = 0; j.empleo = null; j.paro = 0; j.buscando = 0; j.fuera = undefined; j.recuerdos = []; j.animo = vivo ? 68 : 38; j.cercanos = vivo ? 74 : 60; j.prestigio = lim(j.prestigio * (sigue ? .72 : .58), 6, 90); j.red = lim(j.red * (sigue ? .7 : .5) + 6, 5, 90); j.credito = lim(j.credito * .5 + 32, 20, 80); j.insolvente = 0
  for (const k in j.horas) j.horas[k] = Math.min(j.horas[k], 20); for (const k in S.rel ?? {}) { S.rel![k].a *= .55; S.rel![k].fav = 0 } for (const k of Object.keys(S.vistos)) if (/^(ct|hj|en|on|curso|cenas|pension|trat|pideHijo)/.test(k)) delete S.vistos[k]
  S.decisiones = S.decisiones.filter(d => d.dat?.e); for (const e of S.empresas.filter(opera)) for (const p of e.plantilla) p.animo = lim(p.animo - (vivo ? 3 : sigue ? 5 : 10), 5, 100)
  S.prestamos.forEach(p => { if (p.aval) p.aval = true }); caracter(S)
  nota(S, vivo ? 'tuyo' : 'mal', vivo ? `${antes} deja paso a ${x.n}` : `Muere ${antes}`, `${vivo ? 'Se retira' : `Tenía ${b.anos} años`} y deja ${eur(b.pat)}${b.emp ? ` y ${b.emp} ${b.emp === 1 ? 'empresa' : 'empresas'}` : ''}. ${x.n} sigue con todo.`)
  S.aviso.push({ t: `Ahora eres ${nombre1(x.n)}`, x: `${anosDe(S, x.nac)} años. ${x.como}`, d: S.dia, k: 'fam' }); return true
}
