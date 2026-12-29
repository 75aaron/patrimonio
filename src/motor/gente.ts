// Cuánta gente hay de verdad: las personas con nombre y los equipos grandes que dirigen.
import type { Empresa } from './tipos.ts'
import { suma } from './base.ts'
/** Un equipo entero del mismo oficio. Sueldo, rendimiento y ánimo son la media de quienes lo forman. */
export interface Grupo { puesto: string; n: number; sueldo: number; prod: number; animo: number }
/** Con cuántas personas con nombre se empieza a contratar por equipos. */
export const CON_NOMBRE = 46
export const enGrupos = (e: Empresa) => e.grupos?.length ? suma(e.grupos, g => g.n) : 0
export const gente = (e: Empresa) => e.plantilla.length + enGrupos(e)
export const cuantos = (e: Empresa, puesto: string) => { let n = 0; for (const p of e.plantilla) if (p.puesto === puesto) n++; if (e.grupos) for (const g of e.grupos) if (g.puesto === puesto) n += g.n; return n }
/** Plazas pedidas que aún no se han cubierto. */
export const porLlegar = (e: Empresa, puesto?: string) => { let n = 0; for (const p of e.plazas ?? []) if (!puesto || p.puesto === puesto) n += p.n - p.ok; return n }
/** Sueldos brutos de un año entero. */
export const nomina = (e: Empresa) => suma(e.plantilla, p => p.sueldo) + (e.grupos?.length ? suma(e.grupos, g => g.n * g.sueldo) : 0)
/** Trabajo que sacan los equipos grandes de un oficio. */
export const rindeGrupo = (e: Empresa, puesto?: string) => { let s = 0; if (e.grupos) for (const g of e.grupos) if (!puesto || g.puesto === puesto) s += g.n * g.prod * (.6 + g.animo / 175); return s }
/** Entra gente a un equipo: se mezcla con la que había. */
export function engorda(e: Empresa, puesto: string, n: number, sueldo: number, prod: number, animo = 70) { const g = (e.grupos ??= []).find(g => g.puesto === puesto); if (!g) { e.grupos.push({ puesto, n, sueldo, prod, animo }); return } const t = g.n + n; g.sueldo = (g.sueldo * g.n + sueldo * n) / t; g.prod = (g.prod * g.n + prod * n) / t; g.animo = (g.animo * g.n + animo * n) / t; g.n = t }
