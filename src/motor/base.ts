import type { Estado, Empresa, Noticia } from './tipos.ts'
// Azar reproducible: la misma semilla da la misma partida.
export const r = (S: { rng: number }) => { S.rng = (S.rng + 0x6D2B79F5) | 0; let t = Math.imul(S.rng ^ (S.rng >>> 15), 1 | S.rng); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
export const entre = (S: { rng: number }, a: number, b: number) => a + (b - a) * r(S)
export const entero = (S: { rng: number }, a: number, b: number) => Math.floor(entre(S, a, b + 1))
export const prob = (S: { rng: number }, p: number) => r(S) < p
export const normal = (S: { rng: number }, m = 0, d = 1) => m + d * Math.sqrt(-2 * Math.log(1 - r(S))) * Math.cos(6.283185307 * r(S))
export const cola = (S: { rng: number }) => { const z = normal(S); const w = (normal(S) ** 2 + normal(S) ** 2 + normal(S) ** 2 + normal(S) ** 2 + normal(S) ** 2) / 5; return z / Math.sqrt(w) * .775 }
export const poisson = (S: { rng: number }, l: number) => { if (l <= 0) return 0; if (l > 40) return Math.max(0, Math.round(normal(S, l, Math.sqrt(l)))); const L = Math.exp(-l); let k = 0, p = 1; do { k++; p *= r(S) } while (p > L); return k - 1 }
export const elige = <T,>(S: { rng: number }, a: readonly T[]): T => a[Math.floor(r(S) * a.length)]
export const lim = (v: number, a: number, b: number) => v < a ? a : v > b ? b : v
export const id = (S: Estado, p: string) => p + (++S.cont)
const DIA = 86400000, INICIO = Date.UTC(2027, 0, 4)
export const fecha = (d: number) => new Date(INICIO + d * DIA)
export const MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']
export const mesLargo = (m: number) => MES[m]
export const fechaTxt = (d: number, corto = false) => { const f = fecha(d); return corto ? `${f.getUTCDate()} ${MES[f.getUTCMonth()].slice(0, 3)}` : `${f.getUTCDate()} de ${MES[f.getUTCMonth()]} de ${f.getUTCFullYear()}` }
export const eur = (v: number, dec = 0) => { const a = Math.abs(v); const s = v < 0 ? '−' : ''
  if (dec === 0 && a >= 1e6) return s + (a / 1e6).toLocaleString('es-ES', { maximumFractionDigits: a >= 1e8 ? 0 : a >= 1e7 ? 1 : 2, useGrouping: 'always' as any }) + ' M€'
  return s + a.toLocaleString('es-ES', { minimumFractionDigits: dec, maximumFractionDigits: dec, useGrouping: 'always' as any }) + ' €' }
export const pct = (v: number, d = 1) => (v * 100).toLocaleString('es-ES', { minimumFractionDigits: d, maximumFractionDigits: d }).replace('-', '−') + ' %'
export const nota = (S: Estado, k: Noticia['k'], t: string, x?: string, o?: { h?: string; v?: string[] }) => { const n: Noticia = { d: S.dia, t, x, k }; if (o?.h) n.h = o.h; if (o?.v?.length) n.v = o.v; S.noticias.unshift(n); if (S.noticias.length > 260) S.noticias.length = 260 }
/** `e12` es la cuenta de la empresa (en una gestora, el dinero de sus clientes) y `e12:p`, el capital propio de la gestora. */
export const propia = (c: string) => c.endsWith(':p')
export const empresaDe = (S: Estado, i: string) => { const k = propia(i) ? i.slice(0, -2) : i; return S.empresas.find(e => e.id === k) }
/** ¿Está «a» por encima de «e» en el grupo? */
export const cuelga = (S: Estado, e: Empresa, a: Empresa): boolean => { const v = new Set<string>(); let q: Empresa | undefined = e; while (q?.matriz && !v.has(q.id)) { v.add(q.id); if (q.matriz === a.id) return true; q = S.empresas.find(x => x.id === q!.matriz) } return false }
/** Arregla un grupo enredado: la empresa que cierra el círculo vuelve a ser tuya directamente. */
export function sinBucles(S: Estado) { for (const e of S.empresas) if (e.matriz && (e.matriz === e.id || !S.empresas.some(q => q.id === e.matriz) || cuelga(S, e, e))) delete e.matriz }
export const viva = (e: Empresa) => e.estado === 'activa' || e.estado === 'tramite'
export const activas = (S: Estado) => S.empresas.filter(e => e.estado === 'activa')
/** Una gestora trabaja desde el primer día con su propio dinero, aunque la CNMV aún no le deje llevar el de otros. */
export const opera = (e: Empresa) => e.estado === 'activa' || e.estado === 'tramite' && e.modelo === 'fondo'
export const suma = <T,>(a: T[], f: (x: T) => number) => { let s = 0; for (const x of a) s += f(x); return s }
export const cuotaPrestamo = (p: number, tin: number, m: number) => { const i = tin / 12; return i ? p * i / (1 - (1 + i) ** -m) : p / m }
/** Dos cifras y ceros: 26.222 se queda en 26.000. */
export const redondo = (v: number) => { if (v < 100) return Math.round(v); const p = 10 ** (Math.floor(Math.log10(v)) - 1); return Math.round(v / p) * p }
