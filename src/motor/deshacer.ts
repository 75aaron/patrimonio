// Volver atrás: cada decisión que otros toman por ti deja apuntado qué había antes. Al deshacerla, solo cambia lo que ella cambió; lo que ha pasado después sigue igual.
import type { Empresa, Estado } from './tipos.ts'
import type { Parte } from './mando.ts'
import type { Hecho2 } from './servicio.ts'
import { empresaDe, eur, fecha, lim, sinBucles, suma, viva } from './base.ts'
import { OBLIGA } from '../datos/avisos.ts'
import { VALORES, enEur, idx } from './bolsa.ts'
/** Un cambio y dónde está. n: suma o resta · s: un valor por otro · mas: algo que se añadió a una lista · men: algo que se quitó de ella */
export interface Cambio { r: string[]; n?: number; s?: 1; a?: any; b?: any; mas?: any; men?: any }
/** por: por qué se decidió así · n: quién lo decidió · k: una pregunta contestada, algo del equipo, de la dirección o de tu casa · o: respuesta elegida · key: para que no vuelva a hacer lo mismo · no: por qué no tiene vuelta atrás · des: día en que se deshizo */
export interface Huella { id: number; d: number; n: string; t: string; x?: string; por?: string; e?: string; dep?: string; c?: number; mal?: boolean; k: 'ev' | 'equipo' | 'dir' | 'casa'; ev?: string; o?: number; dat?: any; rng?: number; key?: string; grave?: boolean; p?: Cambio[]; no?: string; des?: number }
/** VUELVE: días que se puede cambiar una respuesta por otra; después, la oportunidad ha pasado. */
export const VUELVE = 180, CAMBIA = 'Esto no se puede borrar: algo había que contestar. Puedes cambiar la respuesta.', PLAZO = 365, MAX = 140, NADA = 'No cambió nada, así que no hay nada que deshacer.'
/* ---------- la foto de antes ---------- */
const RAIZ = ['j', 'prestamos', 'inmuebles', 'promos', 'startups', 'momentos', 'carteras', 'inv', 'rel', 'ahorro', 'proy2', 'casas', 'bienes', 'fam', 'car', 'sigue', 'meta', 'logros', 'planes'] as const
/** Lo que no se toca al volver atrás: apuntes, historia y esperas para repetir algo. */
const FUERA = new Set(['parte', 'prop', 'meses', 'clima', 'usos', 'plazas', 'rojo', 'estudio', 'quieto', 'ideas', 'casa.parte'])
type Foto = { r: Map<string, string>; e: Map<string, Map<string, string>>; m: Map<string, string> }
const txt = (v: any) => JSON.stringify(v) ?? ''
function foto(S: Estado, L: Empresa[]): Foto {
  const r = new Map<string, string>(), e: Foto['e'] = new Map(), m = new Map<string, string>(); for (const k of RAIZ) r.set(k, txt((S as any)[k]))
  for (const q of L) { const w = new Map<string, string>(); for (const k in q) if (!FUERA.has(k)) w.set(k, txt((q as any)[k])); e.set(q.id, w); if (S.mercados[q.neg]) m.set(q.neg, txt(S.mercados[q.neg].rivales)) }
  return { r, e, m }
}
/* ---------- qué ha cambiado ---------- */
/** Fechas y marcas: se cambian por lo que había, no se suman. */
const FECHA = new Set(['d', 'fin', 'asc', 'curso', 'ult', 'desde', 'ini', 'boda', 'cheq', 'vence', 'cat', 'prom', 'cole', 'fase', 'altaDia', 'abre', 'edad', 'dia', 'avi', 'nivel', 'niv', 'foco', 'v0', 'nac'])
const LLAVE: Record<string, (x: any) => string> = { libros: x => x.q + x.de, grupos: x => x.puesto, socios: x => x.n, rivales: x => x.n, paises: x => x.p, otras: x => x.l + x.d }
const obj = (v: any) => v !== null && typeof v === 'object', plano = (v: any) => obj(v) && !Array.isArray(v)
const llave = (n: string, x: any): string => plano(x) ? LLAVE[n]?.(x) ?? (x.id !== undefined ? String(x.id) : txt(x)) : txt(x)
function resta(a: any, b: any, r: string[], o: Cambio[]) {
  if (a === b) return; const n = r[r.length - 1]
  if (typeof a === 'number' && typeof b === 'number') { if (FECHA.has(n)) o.push({ r, s: 1, a, b }); else if (Math.abs(b - a) > 1e-9 * Math.max(1, Math.abs(a))) o.push({ r, n: b - a }); return }
  if (Array.isArray(a) && Array.isArray(b)) {
    const A = new Map(a.map(x => [llave(n, x), x])), B = new Map(b.map(x => [llave(n, x), x])), rep = A.size < a.length || B.size < b.length
    if (rep) { const q = a.map(txt), w: any[] = []; for (const x of b) { const i = q.indexOf(txt(x)); if (i < 0) w.push(x); else q.splice(i, 1) } for (const x of w) o.push({ r, mas: x }); for (const t of q) o.push({ r, men: JSON.parse(t) }); return }
    for (const [k, x] of B) if (!A.has(k)) o.push({ r, mas: x }); else resta(A.get(k), x, [...r, '#' + k], o); for (const [k, x] of A) if (!B.has(k)) o.push({ r, men: x }); return
  }
  if (plano(a) && plano(b)) { for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) if (!(n === 'casa' && (k === 'parte' || k === 'busca'))) resta(a[k], b[k], [...r, k], o); return }
  if (txt(a) !== txt(b)) o.push({ r, s: 1, ...(a === undefined ? {} : { a }), ...(b === undefined ? {} : { b }) })
}
function compara(S: Estado, F: Foto): Cambio[] {
  const o: Cambio[] = [], ve = (t0: string, v: any, r: string[]) => { const t1 = txt(v); if (t0 !== t1) resta(t0 ? JSON.parse(t0) : undefined, t1 ? JSON.parse(t1) : undefined, r, o) }
  for (const [k, t] of F.r) ve(t, (S as any)[k], [k])
  for (const [id, w] of F.e) { const e = S.empresas.find(q => q.id === id); if (!e) continue; for (const k of new Set([...w.keys(), ...Object.keys(e)])) if (!FUERA.has(k)) ve(w.get(k) ?? '', (e as any)[k], ['empresas', '#' + id, k]); const t = F.m.get(e.neg); if (t) ve(t, S.mercados[e.neg].rivales, ['mercados', e.neg, 'rivales']) }
  return o
}
/* ---------- apuntarlo ---------- */
let abierta: { id: number; l: (Parte | Hecho2)[] } | null = null
/** Lo que se apunta mientras alguien decide se queda enganchado a su huella. */
export const engancha = (p: Parte | Hecho2) => { if (abierta) { p.h = abierta.id; abierta.l.push(p) } }
/** Hace algo y apunta cómo volver atrás. Sin nada que contar ni que deshacer, no deja rastro. */
export function huella<T>(S: Estado, m: Partial<Huella> & { k: Huella['k'] }, e: Empresa | null, f: () => T): T {
  if (abierta) return f()
  const F = foto(S, e ? [e] : S.empresas.filter(viva)), rng = S.rng, A = abierta = { id: ++S.cont, l: [] as (Parte | Hecho2)[] }; let r: T; try { r = f() } finally { abierta = null }
  const p = compara(S, F), q = A.l[0] as Parte | undefined; if (!p.length && m.k !== 'ev' || !q && !m.t) { for (const x of A.l) delete x.h; return r }
  const n = A.l.length, junta = n > 1 && !m.t
  const h: Huella = { id: A.id, d: S.dia, n: q?.n ?? 'Tú', t: junta ? `${q!.t} y ${n - 1} ${n > 2 ? 'cosas' : 'cosa'} más` : q?.t ?? '', ...(e ? { e: e.id } : {}), ...(q?.dep ? { dep: q.dep } : {}), ...(q?.c ? { c: q.c } : {}), ...(q?.mal ? { mal: true } : {}), ...(m.k === 'ev' ? { rng } : {}), ...m, p }
  h.x ??= junta ? A.l.map(x => `${x.t}${x.x ? `: ${x.x[0].toLowerCase()}${x.x.slice(1).replace(/\.$/, '')}` : ''}`).join('. ') + '.' : q?.x; if (h.no || txt(p).length > 60000) { delete h.p; h.no ??= 'Mueve demasiadas cosas a la vez para poder volver atrás.' }
  const L = (S.huellas ??= []); L.unshift(h); if (m.k === 'casa') { let n = 0; S.huellas = L.filter(q => q.k !== 'casa' || ++n <= 30) } if (L.length > MAX) L.length = MAX; for (const x of L) if (x.p && S.dia - x.d > PLAZO) delete x.p
  return r
}
/* ---------- volver atrás ---------- */
const DINERO = new Set(['caja', 'efectivo']), CIEN = new Set(['marca', 'satis', 'animo', 'energia', 'cercanos', 'red', 'prestigio', 'credito', 'fama', 'calidad', 'interior', 'am', 'salud', 'a']), BLANDO = new Set(['marca', 'satis', 'animo', 'energia', 'cercanos', 'fama', 'am', 'a', 'calidad', 'red', 'prestigio'])
/** Lo que, si ya no está, quiere decir que la decisión se ha cumplido del todo. */
const CLAVE: Record<string, string> = { plantilla: 'Esa persona ya no trabaja aquí.', proys: 'El proyecto ya está terminado.', proy: 'El encargo ya está entregado.', pedidos: 'El pedido ya ha llegado.' }
const mismoAno = (S: Estado, d: number) => fecha(S.dia).getUTCFullYear() === fecha(d).getUTCFullYear(), mismoMes = (S: Estado, d: number) => mismoAno(S, d) && fecha(S.dia).getUTCMonth() === fecha(d).getUTCMonth()
/** Sigue el camino hasta quien contiene lo que cambió. */
function llega(S: Estado, r: string[], hasta = r.length): any { let v: any = S; for (let i = 0; i < hasta; i++) { const k = r[i]; if (v === undefined || v === null) return undefined; v = k[0] === '#' && Array.isArray(v) ? v.find(x => llave(r[i - 1], x) === k.slice(1)) : v[k] } return v }
const vale = (S: Estado, h: Huella, c: Cambio) => !(c.r.includes('mes') && c.r[0] === 'empresas' && !mismoMes(S, h.d)) && !(c.r.includes('fisc') && !mismoAno(S, h.d))
const quedan = (S: Estado, c: Cambio) => { const L = llega(S, c.r), n = c.r[c.r.length - 1]; return Array.isArray(L) ? L.find(x => llave(n, x) === llave(n, c.mas)) : undefined }
const pagos = (c: Cambio) => { const n = c.r[c.r.length - 1]; return n === 'porCobrar' ? 1 : n === 'porPagar' ? -1 : 0 }
/** Acciones compradas o vendidas: se deshacen al precio de hoy, no al de aquel día. */
function bolsa(S: Estado, h: Huella): { c: string; v: number }[] { const o: { c: string; v: number }[] = []; for (const c of h.p ?? []) if (c.r[0] === 'carteras') { const t = c.r[2] ?? '', i = idx[t], q = c.mas ?? (c.s ? c.b && !c.a ? c.b : undefined : undefined), dn = c.n !== undefined && c.r[3] === 'n' ? c.n : q?.n, dc = c.n !== undefined && c.r[3] === 'n' ? (h.p!.find(x => x.r[0] === 'carteras' && x.r[1] === c.r[1] && x.r[2] === t && x.r[3] === 'coste')?.n ?? 0) : q?.coste; if (i !== undefined && dn && dc) o.push({ c: c.r[1], v: dn * enEur(S, i) - dc }) } return o }
/** Lo que no se recupera: un pedido que ya está en el almacén o salir antes de tiempo de una inversión privada. */
function merma(S: Estado, c: Cambio): number { const n = c.r[c.r.length - 1], q = n === 'pedidos' || n === 'pos' ? quedan(S, c) : undefined; return n === 'pedidos' && !q ? c.mas.u * c.mas.c * 1.21 : n === 'pos' && q && c.mas.e ? Math.max(0, c.mas.e - q.v) + Math.min(c.mas.e, q.v) * .05 : 0 }
/** Lo que entra (+) o sale (−) de cada cuenta al volver atrás. */
export function vuelve(S: Estado, h: Huella): { caja: number; tuyo: number } {
  let caja = 0, tuyo = 0; for (const c of h.p ?? []) { const n = c.r[c.r.length - 1]; if (c.mas) caja -= merma(S, c); if (c.n !== undefined && DINERO.has(n)) { if (c.r[0] === 'j') tuyo -= c.n; else if (c.r[0] === 'empresas' && c.r.length === 3) caja -= c.n } const k = pagos(c); if (k && c.mas && !quedan(S, c)) caja -= k * c.mas.e }
  for (const b of bolsa(S, h)) if (b.c === 'personal') tuyo += b.v; else caja += b.v; return { caja, tuyo }
}
/** ¿Sigue ahí lo que cambió? */
function sirve(S: Estado, h: Huella, c: Cambio): boolean { if (!vale(S, h, c)) return false; if (c.mas !== undefined) return !!quedan(S, c) || !!pagos(c); if (c.men !== undefined) return c.r[c.r.length - 1] !== 'tratos'; const v = llega(S, c.r); return c.n !== undefined ? typeof v === 'number' : obj(c.b) ? obj(v) : v === c.b }
/** Por qué no se puede deshacer; vacío si se puede. cambio: es para dar otra respuesta, no para borrarla. */
export function pegaVuelta(S: Estado, h: Huella, cambio = false): string {
  if (h.des !== undefined) return 'Ya está deshecho.'; if (h.no) return h.no; if (!h.p) return 'Ha pasado demasiado tiempo.'; if (S.dia - h.d > PLAZO) return 'Ha pasado más de un año.'
  const e = h.e ? empresaDe(S, h.e) : undefined; if (h.e && (!e || !viva(e))) return 'Esa empresa ya no es tuya.'; if (!cambio && h.ev && OBLIGA.has(h.ev)) return S.dia - h.d > VUELVE ? 'Ha pasado demasiado tiempo para cambiar la respuesta.' : CAMBIA
  const C = h.p.filter(c => c.mas && CLAVE[c.r[c.r.length - 1]]); if (C.length && C.every(c => !quedan(S, c))) return CLAVE[C[0].r[C[0].r.length - 1]]; if (h.p.some(c => c.s && c.r[2] === 'mudanza' && c.b) && !e?.mudanza) return 'Ya os habéis mudado.'
  const F = h.p.find(c => c.mas && c.r[c.r.length - 1] === 'fondos'); if (F && quedan(S, F)?.fase !== 'captando') return 'Ese fondo ya tiene inversores.'; if (!h.p.some(c => sirve(S, h, c))) return NADA
  const { caja, tuyo } = vuelve(S, h); if (e && caja < -1 && e.caja + caja < 0) return `Hay que devolver ${eur(-caja)} y en la caja hay ${eur(e.caja)}.`; if (tuyo < -1 && S.j.efectivo + tuyo < 0) return `Hay que devolver ${eur(-tuyo)} y tienes ${eur(S.j.efectivo)}.`; return ''
}
function aplica(S: Estado, h: Huella) {
  const viejo = Math.max(0, 1 - (S.dia - h.d) / 240), extra = vuelve(S, { ...h, p: h.p!.filter(c => c.mas || c.r[0] === 'carteras') })
  for (const c of h.p!) {
    if (!vale(S, h, c)) continue; const n = c.r[c.r.length - 1]; if (n === 'tratos' && c.men) continue
    if (c.mas !== undefined || c.men !== undefined) {
      const P = llega(S, c.r, c.r.length - 1), k0 = llave(n, c.mas ?? c.men); if (!P) continue; let L: any[] = P[n]; if (!Array.isArray(L)) { if (c.men === undefined) continue; L = P[n] = [] }
      const i = L.findIndex(x => llave(n, x) === k0); if (c.mas !== undefined) { if (i < 0) continue; if (n === 'grupos' && L[i].n > c.mas.n + .5) L[i].n -= c.mas.n; else P[n] = L.filter((_, j) => j !== i) } else if (i < 0) L.push(structuredClone(c.men)); else if (n === 'cosas') L.push(structuredClone(c.men)); continue
    }
    const P = llega(S, c.r, c.r.length - 1); if (P === undefined || P === null || n[0] === '#') continue
    if (c.n !== undefined) { if (typeof P[n] !== 'number') continue; let v = P[n] - c.n * (BLANDO.has(n) ? viejo : 1); if (CIEN.has(n)) v = lim(v, n === 'a' || n === 'fama' ? -100 : 0, 100); else if (P[n] >= 0 && ['clientes', 'stock', 'n', 'web', 'ped30', 'coste', 'pend'].includes(n)) v = Math.max(0, v); if (n === 'prod') v = lim(v, .28, 1.8); if (n === 'pct') v = lim(v, 0, 1); P[n] = v; continue }
    const v = P[n]; if (obj(c.b) ? !obj(v) : v !== c.b) continue; if (c.a === undefined) delete P[n]; else P[n] = structuredClone(c.a)
  }
  const e = h.e ? empresaDe(S, h.e) : undefined; S.j.efectivo += extra.tuyo; if (e) e.caja += extra.caja
  const toca = new Set(h.p!.filter(c => c.r[2] === 'plantilla').map(c => c.r[1].slice(1))); for (const q of S.empresas) { if (q.grupos) q.grupos = q.grupos.filter(g => g.n >= .5); if (toca.has(q.id) && q.modelo !== 'participada') q.delega = q.plantilla.some(p => p.puesto === 'director') }
}
/** Deshace una decisión. Devuelve por qué no se puede, o verdadero. */
export function deshaz(S: Estado, id: number, cambio = false): string | true {
  const h = S.huellas?.find(q => q.id === id); if (!h) return 'Ya no se puede.'; const no = pegaVuelta(S, h, cambio); if (no) return no; const e = h.e ? empresaDe(S, h.e) : undefined
  aplica(S, h); sinBucles(S); h.des = S.dia
  if (e) { const U = (e.usos ??= {}); if (h.key) U['no' + h.key] = S.dia
    // la dirección no vuelve a tocar en medio año lo que le has corregido
    if (h.k === 'dir') for (const c of h.p!) if (c.r[2] === 'op' && FIJABLE.has(c.r[3])) (e.quieto ??= {})[c.r[3]] = S.dia + 180; for (const c of h.p!) if (c.mas && c.r[2] === 'plantilla') U['nog' + c.mas.puesto] = S.dia }
  else if (h.key) S.vistos['no' + h.key] = S.dia; delete h.p; return true
}
/** Lo que una directora o un director no puede volver a cambiar mientras dure la corrección. */
export const FIJABLE = new Set(['precio', 'precios', 'ads', 'tarifa', 'nivel', 'foco', 'tresPL'])
export function respeta(S: Estado, e: Empresa, f: () => void) { const q = e.quieto; if (!q) return f(); const a: [string, string][] = []; for (const k in q) if (q[k] > S.dia) a.push([k, txt(e.op[k])]); else delete q[k]; f(); for (const [k, t] of a) if (t) e.op[k] = JSON.parse(t) }
/* ---------- contarlo antes de hacerlo ---------- */
/** Qué pasará si se deshace, en frases cortas. */
export function cuentaVuelta(S: Estado, h: Huella): string[] {
  const o: string[] = [], { caja, tuyo } = vuelve(S, h), P = h.p ?? [], nom = (l: Cambio[], k: 'mas' | 'men') => l.map(c => c[k].n as string)
  if (Math.abs(caja) > 1) o.push(caja > 0 ? `Vuelven ${eur(caja)} a la caja` : `Salen ${eur(-caja)} de la caja`); if (Math.abs(tuyo) > 1) o.push(tuyo > 0 ? `Vuelven ${eur(tuyo)} a tu cuenta` : `Salen ${eur(-tuyo)} de tu cuenta`)
  const en = (n: string) => P.filter(c => c.r[c.r.length - 1] === n && (c.mas || c.men)), g = en('plantilla'), ent = nom(g.filter(c => c.mas), 'mas'), sal = nom(g.filter(c => c.men), 'men'), y = (l: string[]) => l.length < 3 ? l.join(' y ') : `${l.length} personas`
  if (ent.length) o.push(`${y(ent)} ${ent.length > 1 ? 'dejan' : 'deja'} la empresa`); if (sal.length) o.push(`${y(sal)} ${sal.length > 1 ? 'vuelven' : 'vuelve'}`); const gr = suma(P.filter(c => c.r.includes('grupos')), c => c.mas ? c.mas.n : c.r[c.r.length - 1] === 'n' ? c.n ?? 0 : 0); if (gr >= 1) o.push(`${Math.round(gr)} personas dejan la empresa`); else if (gr <= -1) o.push(`Vuelven ${Math.round(-gr)} personas`)
  for (const c of P) { const n = c.r[c.r.length - 1], op = c.r[2] === 'op' && c.r.length === 4, e = c.r[0] === 'empresas' ? empresaDe(S, c.r[1].slice(1)) : undefined
    if (op && n === 'precio' && c.n && e) o.push(`El precio vuelve a ${eur(e.op.precio - c.n, e.op.precio < 100 ? 2 : 0)}`); if (op && n === 'ads' && c.n && Math.abs(c.n) > 2 && e) o.push(`Los anuncios vuelven a ${eur(Math.max(0, e.op.ads - c.n))} al día`); if (op && n === 'tarifa' && c.n) o.push('Las tarifas vuelven a lo de antes')
    if (n === 'sueldo' && c.n && c.r[2] === 'plantilla') { const p = llega(S, c.r, c.r.length - 1); if (p && o.length < 6) o.push(`${p.n} vuelve a cobrar ${eur(p.sueldo - c.n)}`) } if (n === 'mudanza' && c.b) o.push('Os quedáis en la oficina de ahora'); if (c.r[2] === 'pol' && c.s) o.push('Vuelve la norma de antes'); if (n === 'proys' && c.mas) o.push('El proyecto se para'); if (n === 'proy' && c.mas) o.push(`Se devuelve el encargo de ${c.mas.c}`); if (n === 'pedidos' && c.mas) o.push(`Se anula el pedido de ${Math.round(c.mas.u)} unidades`)
    if (c.r[0] === 'carteras' && c.r[2] && (c.r[3] === 'n' || c.s) && idx[c.r[2]] !== undefined) { const m = c.n ?? c.b?.n ?? 0; o.push(`${m > 0 ? 'Se venden' : 'Se vuelven a comprar'} las acciones de ${VALORES[idx[c.r[2]]].n}`) } }
  return [...new Set(o)].slice(0, 6)
}
