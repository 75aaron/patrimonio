// Subir de etapa: no basta con tener dinero un día. Hay que sostener varias cosas a la vez y después dar el paso.
import { gente as gentes } from './gente.ts'
import type { Estado } from './tipos.ts'
import { activas, eur, nota, suma } from './base.ts'
import { ETAPAS, desglose, patrimonio } from './valor.ts'
import { ingresoPersonal } from './banco.ts'
import { gastoMensual } from './jugador.ts'
export interface Req { t: string; v: string; k: number }
const anual = (S: Estado) => suma(activas(S).filter(e => !e.hold), e => suma(e.meses.slice(-12), m => m.ventas)), gente = (S: Estado) => suma(activas(S), e => gentes(e))
const invertido = (S: Estado) => { const d = desglose(S); return Math.max(0, d.bolsa + d.inmuebles + d.startups + d.deudas) }
const N = (v: number) => Math.round(v).toLocaleString('es-ES', { useGrouping: 'always' as any })
/** Meses seguidos que hay que cumplirlo todo. */
export const AGUANTE = [0, 3, 6, 9, 12]
const META = [null, { p: 80e3, inv: 55e3 }, { p: 550e3, v: 400e3, g: 5, pr: 25, inv: 450e3 }, { p: 5e6, v: 4e6, g: 25, pr: 45, inv: 3.8e6 }, { p: 40e6, v: 20e6, g: 80, pr: 65, inv: 32e6 }] as const
/** Lo que falta para la etapa `n`, con cuánto llevas de cada cosa (0 a 1). */
export function requisitos(S: Estado, n = S.etapa + 1): Req[] {
  const M = META[n] as any; if (!M) return []
  const p = patrimonio(S), inv = invertido(S), r: Req[] = [{ t: `Un patrimonio de ${eur(M.p)}`, v: eur(p), k: p / M.p }]
  if (n === 1) { const lib = ingresoPersonal(S) - gastoMensual(S), ben = Math.max(0, ...activas(S).map(e => e.meses.length < 6 ? e.meses.length / 6 * .8 : e.meses.slice(-6).filter(m => m.neto > 0).length / 6)); r.push({ t: 'Ingresar cada mes 400 € más de lo que gastas', v: eur(lib), k: lib / 400 }, { t: `Una empresa con seis meses de beneficio, o ${eur(M.inv)} invertidos`, v: ben >= inv / M.inv ? `${Math.round(ben * 6)} de 6 meses` : eur(inv), k: Math.max(ben, inv / M.inv) }, { t: 'No deber nada a Hacienda fuera de plazo ni estar en ficheros de morosos', v: S.j.insolvente ? 'Estás en ficheros' : 'Al día', k: S.j.insolvente ? 0 : 1 }); return r }
  const v = anual(S), g = gente(S), por = inv / M.inv, o = `, o ${eur(M.inv)} en bolsa e inmuebles sin deuda`
  r.push({ t: `Empresas que venden ${eur(M.v)} al año${o}`, v: por > v / M.v ? eur(inv) : eur(v), k: Math.max(v / M.v, por) }, { t: `${M.g} personas en plantilla${o}`, v: por > g / M.g ? eur(inv) : N(g), k: Math.max(g / M.g, por) }, { t: `Que se te conozca por lo que has hecho: ${M.pr} de 100`, v: N(S.j.prestigio), k: S.j.prestigio / M.pr })
  if (n === 3) { const a = activas(S), d = a.some(e => e.delega && e.plantilla.some(x => x.puesto === 'director')); r.push({ t: 'Dos empresas en marcha o una que dirija otra persona', v: d ? 'La dirige otra persona' : `${a.length} en marcha`, k: d || a.length > 1 || por >= 1 ? 1 : .5 }) }
  return r
}
export const cumple = (S: Estado) => { const r = requisitos(S); return r.length > 0 && r.every(x => x.k >= 1) }
export const puedeSubir = (S: Estado) => S.etapa < 4 && (S.racha ?? 0) >= AGUANTE[S.etapa + 1]
/** De 0 a 1: lo cerca que está la siguiente etapa, contando los meses que faltan por aguantar. */
export const avance = (S: Estado) => { const r = requisitos(S); if (!r.length) return 1; return suma(r, x => Math.max(0, Math.min(1, x.k))) / r.length * .75 + Math.min(1, (S.racha ?? 0) / AGUANTE[S.etapa + 1]) * .25 }
export function subeEtapa(S: Estado) { if (!puedeSubir(S)) return 'Todavía no cumples todo.'; S.etapa++; S.racha = 0; S.aviso.push({ t: 'etapa', d: S.dia }); nota(S, 'bien', `Nueva etapa: ${ETAPAS[S.etapa].n}`, ETAPAS[S.etapa].t); return true as const }
/** Las etapas ya alcanzadas no se pierden por cambiar las reglas: solo si se hunde lo que tenías. */
const CAE = [0, 33e3, 220e3, 1.65e6, 13.75e6]
export function mesEtapas(S: Estado) {
  const antes = puedeSubir(S); if (S.etapa < 4) S.racha = cumple(S) ? (S.racha ?? 0) + 1 : Math.max(0, (S.racha ?? 0) - 1)
  if (!antes && puedeSubir(S)) { S.aviso.push({ t: `Ya puedes pasar a ${ETAPAS[S.etapa + 1].n}`, d: S.dia }); nota(S, 'bien', `Ya puedes pasar a ${ETAPAS[S.etapa + 1].n}`, 'Has aguantado lo que hacía falta. Tú decides cuándo dar el paso.') }
  if (S.etapa > 0 && patrimonio(S) < CAE[S.etapa]) { S.etapa--; S.racha = 0; nota(S, 'mal', `Vuelves a ${ETAPAS[S.etapa].n}`, 'Has perdido buena parte de lo que tenías.') }
}
