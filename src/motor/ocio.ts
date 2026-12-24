// Vivir. Lo que haces cuando no trabajas sube el ánimo, cuida a los tuyos y te cruza con gente; no hacer nada también se paga.
import { esCoche } from '../datos/autos.ts'
import { seViste } from './acciones.ts'
import type { Estado } from './tipos.ts'
import { activas, eur, fecha, lim, nota, prob, MES } from './base.ts'
import { OCIO, CASAS, type Plan2 } from '../datos/ocio.ts'
import { COMPRAS } from '../datos/marcas.ts'
import { reputacion } from './imagen.ts'
import { conoce, conocidos, define, suma_a } from './relaciones.ts'
import { confort, horasTotal } from './jugador.ts'
type Res = string | true
export const animo = (S: Estado) => S.j.animo ?? 62, cercanos = (S: Estado) => S.j.cercanos ?? 60
const cat = (S: Estado, c: string) => S.j.cosas.filter(x => COMPRAS.find(q => q.id === x.id)?.cat === c)
/** Lo que falta para poder hacerlo, o vacío. */
export function falta(S: Estado, p: Plan2): string {
  const m = fecha(S.dia).getUTCMonth(), w = p.cada - (S.dia - (S.vistos['oc' + p.id] ?? -99999)), j = S.j
  if (p.pide === 'barco' && !cat(S, 'barco').length) return 'Necesitas un barco'; if (p.pide === 'coche' && !cat(S, 'coche').some(c => esCoche(c.id))) return 'Necesitas un coche'; if (p.pide === 'avion' && !cat(S, 'aire').length) return 'Necesitas un avión'; if (p.pide === 'segunda' && !S.casas?.length) return 'Necesitas una casa fuera'; if (p.pide === 'coleccion' && cat(S, 'reloj').length + cat(S, 'arte').length + cat(S, 'joya').length < 3) return 'Necesitas al menos tres relojes, joyas o cuadros'
  if (p.pide === 'casa' && ['padres', 'habitacion'].includes(j.hogar)) return 'En tu casa no cabe nadie más'
  if (p.rep && reputacion(S) < p.rep) return `Todavía no te invitan: reputación ${p.rep}`
  if (p.mes && !p.mes.includes(m)) return `Es en ${nMes(p.mes)}`; if (w > 0) return w > 9000 ? 'Ya lo has hecho' : w > 60 ? `Hace poco. Vuelve en ${Math.round(w / 30)} meses` : `Vuelve en ${w} ${w === 1 ? 'día' : 'días'}`
  if (j.baja > 0) return 'Estás de baja'; if (j.fuera) return 'Estás fuera'; if (j.empleo && p.dias > 14) return 'Con un empleo no puedes faltar tanto'; return ''
}
const nMes = (l: number[]) => { const N = MES, a = l[0], b = l[l.length - 1]; return l.length === 1 ? N[a] : l.length === 2 && l[0] === l[1] ? N[a] : `${N[a]} a ${N[b]}` }
export const cuesta = (S: Estado, p: Plan2) => p.e * S.macro.precios
export function haz(S: Estado, id: string, con?: string): Res {
  const p = OCIO.find(o => o.id === id)!, f = falta(S, p); if (f) return f + '.'; const c = cuesta(S, p); if (S.j.efectivo < c) return `Cuesta ${eur(c)} y tienes ${eur(S.j.efectivo)}.`
  const j = S.j, rep = S.vistos['on' + id] ?? 0, k = 1 / (1 + rep * .06); j.efectivo -= c; S.vistos['oc' + id] = S.dia; S.vistos['on' + id] = rep + 1; j.animo = lim(animo(S) + p.animo * k * (1 - Math.max(0, animo(S) - 60) / 90), 0, 100); if (p.amigos) j.cercanos = lim(cercanos(S) + p.amigos * (1 - cercanos(S) / 160), 0, 100); j.energia = lim(j.energia + (p.en ?? 1.5), 0, 100); if (p.red) j.red = lim(j.red + p.red * (1 - j.red / 110), 0, 100); if (p.pres) j.prestigio = lim(j.prestigio + p.pres, 0, 100); if (p.hab) j.hab[p.hab] = lim(j.hab[p.hab] + 4 * (1 - j.hab[p.hab] / 100), 0, 100)
  if (p.pres) define(S, { fama: 2 }); if (p.dias > 5) define(S, { riesgo: 1 })
  if (con && S.rel?.[con]) { const g = conocidos(S).find(x => x.id === con)!.gusta.includes(p.gusto ?? ''); suma_a(S, con, (p.dias ? 12 : 7) + Math.min(9, Math.log10(p.e + 10) * 2) + (g ? 8 : 0)) } else if ((p.red ?? 0) > 2 && prob(S, .4)) conoce(S)
  if (p.dias < 1) seViste(S, p.cat === 'deporte' ? 'deporte' : p.cat === 'lujo' || ['liceu', 'palau', 'disfrutar', 'razz'].includes(id) ? 'noche' : 'finde')
  if (p.pide === 'segunda' && S.casas?.length) S.casas[0].noches = 7
  if (p.dias >= 2) { j.fuera = { id, fin: S.dia + p.dias }; S.aviso.push({ t: `${p.n}: ${p.dias} días fuera`, d: S.dia }) }
  (j.recuerdos ??= []).unshift({ id, d: S.dia }); if (j.recuerdos.length > 60) j.recuerdos.pop(); nota(S, 'tuyo', p.n, p.x); return true
}
export const vuelve = (S: Estado) => { S.j.fuera = undefined; S.j.animo = lim(animo(S) - 4, 0, 100) }
/** Hacia dónde tiende tu ánimo sin hacer nada especial. */
export const animoObjetivo = (S: Estado) => lim(50 + confort(S) * 2.2 + (cercanos(S) - 50) * .22 - Math.max(0, horasTotal(S) - 42) * .55 + (S.j.energia - 60) * .12 - (S.j.efectivo < 0 ? 12 : 0), 5, 82)
export function diaOcio(S: Estado) { const j = S.j; j.animo = animo(S) + (animoObjetivo(S) - animo(S)) * .013; j.cercanos = lim(cercanos(S) - .055 * cercanos(S) / 60 - Math.max(0, horasTotal(S) - 50) * .0025, 0, 100)
  if (j.fuera && S.dia >= j.fuera.fin) { const p = OCIO.find(o => o.id === j.fuera!.id); j.fuera = undefined; if (p) { S.aviso.push({ t: `Vuelves de ${p.cat === 'viaje' ? p.n : 'tu viaje'}`, d: S.dia }); nota(S, 'tuyo', 'De vuelta', activas(S).length ? 'Ciento cuarenta correos sin leer. Ninguno era tan urgente.' : 'La maleta tardará una semana en deshacerse.') } }
  if (animo(S) < 20 && prob(S, .006)) { nota(S, 'mal', 'No tienes ganas de nada', 'Trabajas más despacio y se nota. Haz algo que no sea trabajar.'); S.aviso.push({ t: 'Estás sin ánimo: tómate un respiro', d: S.dia }) } }
/** Trabajar con ganas rinde más. */
export const ganas = (S: Estado) => lim(.8 + animo(S) / 310, .8, 1.12)
export const casaDe = (id: string) => CASAS.find(c => c.id === id)!
export const siguiente = (S: Estado) => OCIO.filter(p => !falta(S, p) && cuesta(S, p) <= S.j.efectivo * .25).sort((a, b) => b.animo / (1 + (S.vistos['on' + b.id] ?? 0)) - a.animo / (1 + (S.vistos['on' + a.id] ?? 0)))[0]
