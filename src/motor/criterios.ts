// Los criterios que pones para que otros inviertan tu dinero: en qué empresas sí, en cuáles no, cuándo se recogen ganancias y cuánto se espera.
import type { Empleado, Empresa, Estado } from './tipos.ts'
import { VALORES, idx } from './bolsa.ts'
import { ratios } from './indicadores.ts'
import type { Clase, Estilo } from './libros.ts'
/** sm: 0 todos los sectores, 1 solo los de la lista, 2 todos menos esos · zon: países donde sí (vacío, todos) · per: lo máximo que se paga · div: dividendo mínimo · tam: 0 todas, 1 grandes, 2 gigantes · gan: solo las que ganan dinero · rec: vender cuando gane tanto (0, nunca) · pl: meses mínimos que se espera · si/no: valores elegidos y prohibidos · cap: dinero fijo para esa persona · ri: riesgo propio */
export interface Criterios { est: Estilo | ''; sm: 0 | 1 | 2; sec: string[]; zon: string[]; per: number; div: number; tam: 0 | 1 | 2; gan: boolean; rec: number; pl: number; si: string[]; no: string[]; prev: boolean; cap?: number; ri?: 0 | 1 | 2 }
export const CR0: Criterios = { est: '', sm: 0, sec: [], zon: [], per: 0, div: 0, tam: 0, gan: false, rec: 0, pl: 0, si: [], no: [], prev: false }
export const ZONAS = [{ id: 'ES', n: 'España' }, { id: 'EU', n: 'Resto de Europa' }, { id: 'US', n: 'Estados Unidos' }]
/** Los de la casa, o los suyos si le has dado unos propios. */
export const critCasa = (e: Empresa): Criterios => e.pauta?.crit ?? CR0
export const critDe = (e: Empresa, p: Empleado): Criterios => p.crit ?? critCasa(e)
export const ponCrit = (e: Empresa, base: () => NonNullable<Empresa['pauta']>, c: Partial<Criterios>, p?: Empleado) => { if (p) p.crit = { ...critDe(e, p), ...c }; else e.pauta = { ...base(), crit: { ...critCasa(e), ...c } } }
export const sinNada = (C: Criterios) => !C.est && !C.sm && !C.zon.length && !C.per && !C.div && !C.tam && !C.gan && !C.rec && !C.pl && !C.si.length && !C.no.length && !C.prev && C.cap === undefined && C.ri === undefined
/** Atajos: un objetivo claro que rellena los criterios. */
export const ATAJOS: { id: string; n: string; x: string; c: Partial<Criterios> }[] = [
  { id: 'gangas', n: 'Comprar barato', x: 'Empresas que ganan dinero y cuestan poco para lo que ganan. Paciencia.', c: { est: 'valor', sm: 0, sec: [], per: 16, div: 0, tam: 0, gan: true, rec: .6, pl: 12 } },
  { id: 'rentas', n: 'Cobrar dividendos', x: 'Empresas grandes que reparten dinero cada año.', c: { est: 'valor', sm: 2, sec: ['tecnologia'], per: 25, div: .03, tam: 1, gan: true, rec: 0, pl: 24 } },
  { id: 'crecer', n: 'Crecer deprisa', x: 'Lo que ya sube, sobre todo tecnología, salud y defensa. Más sustos.', c: { est: 'tendencia', sm: 1, sec: ['tecnologia', 'salud', 'defensa'], per: 0, div: 0, tam: 0, gan: false, rec: 0, pl: 0 } },
  { id: 'gigantes', n: 'Solo gigantes', x: 'Empresas de más de 100.000 millones que ganan dinero.', c: { est: '', sm: 0, sec: [], per: 0, div: 0, tam: 2, gan: true, rec: 0, pl: 12 } },
  { id: 'casa', n: 'Lo de aquí', x: 'Empresas españolas que conoces y puedes visitar.', c: { est: '', sm: 0, sec: [], zon: ['ES'], per: 0, div: 0, tam: 0, gan: true, rec: 0, pl: 6 } }]
export const PLAZOS: [number, string][] = [[0, 'Lo que haga falta'], [6, '6 meses'], [12, '1 año'], [36, '3 años']]
export const TAMS: [string, string][] = [['0', 'Todas'], ['1', 'Grandes'], ['2', 'Gigantes']]
const CORTE = [0, 1e10, 1e11]
/** Lo que no cambia de un día para otro: si esto falla, además de no comprar, se vende. */
export function permite(i: number, C: Criterios) { const v = VALORES[i]; if (C.no.includes(v.t)) return false; if (C.si.includes(v.t) || v.etf || !v.cap) return true; if (C.sm === 1 && C.sec.length && !C.sec.includes(v.s) || C.sm === 2 && C.sec.includes(v.s)) return false; return !C.zon.length || C.zon.includes(v.z) || C.zon.includes('EU') && v.z !== 'US' && v.z !== 'ES' }
/** Si hoy se puede comprar. `hol`: holgura para no vender algo solo porque roza el límite. */
export function pasa(S: Estado, i: number, C: Criterios, hol = 1) {
  const v = VALORES[i]; if (!permite(i, C)) return false; if (C.si.includes(v.t) || v.etf || !v.cap) return true; if (!C.per && !C.div && !C.tam && !C.gan) return true
  const R = ratios(S, i); if (C.gan && (R.per === null || R.per <= 0)) return false; if (C.per && (R.per === null || R.per > C.per * hol)) return false; if (C.div && R.div < C.div / hol) return false; return v.cap * S.bolsa.p[i] / v.p >= CORTE[C.tam] / hol
}
/** Cuántas empresas cumplen hoy y cuáles. */
export const cumplen = (S: Estado, C: Criterios) => VALORES.map((_, i) => i).filter(i => VALORES[i].cap && !VALORES[i].etf && pasa(S, i, C))
export const hay = () => VALORES.filter(v => v.cap && !v.etf).length
/** Los criterios contados en una frase. */
export function cuentaCrit(C: Criterios, ns: (s: string) => string): string {
  const L: string[] = []; if (C.sm && C.sec.length) L.push(`${C.sm === 1 ? 'solo' : 'nada de'} ${C.sec.slice(0, 3).map(s => ns(s).toLowerCase()).join(', ')}${C.sec.length > 3 ? ` y ${C.sec.length - 3} sectores más` : ''}`); if (C.zon.length) L.push(C.zon.map(z => ZONAS.find(x => x.id === z)?.n).join(' y ')); if (C.tam) L.push(C.tam === 1 ? 'empresas grandes' : 'solo gigantes'); if (C.gan) L.push('que ganen dinero'); if (C.per) L.push(`PER de ${C.per} como mucho`); if (C.div) L.push(`dividendo desde el ${(C.div * 100).toFixed(1).replace('.', ',').replace(',0', '')} %`)
  if (C.rec) L.push(`venden al ganar un ${Math.round(C.rec * 100)} %`); if (C.pl) L.push(C.pl < 12 ? `esperan ${C.pl} meses` : `esperan ${C.pl === 12 ? 'un año' : C.pl / 12 + ' años'}`); if (C.prev) L.push('siguen las previsiones'); if (C.si.length) L.push(`${C.si.length} ${C.si.length === 1 ? 'valor elegido' : 'valores elegidos'} por ti`); if (C.no.length) L.push(`${C.no.length} ${C.no.length === 1 ? 'prohibido' : 'prohibidos'}`)
  const s = L.join(', '); return s ? s[0].toUpperCase() + s.slice(1) + '.' : 'Sin más reglas que la pauta.'
}
/** Poner o quitar un valor de la lista de elegidos o de prohibidos de la casa. */
export function marca(e: Empresa, base: () => NonNullable<Empresa['pauta']>, t: string, k: 'si' | 'no') { const C = critCasa(e), tiene = C[k].includes(t); ponCrit(e, base, { si: C.si.filter(x => x !== t), no: C.no.filter(x => x !== t), [k]: tiene ? C[k].filter(x => x !== t) : [...C[k].filter(x => x !== t), t] }); return !tiene }
export const esAccion = (t: string) => { const v = VALORES[idx[t]]; return !!v?.cap && !v.etf }
export type { Clase }
