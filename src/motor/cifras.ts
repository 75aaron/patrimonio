// El precio y lo que se gasta en publicidad los decides tú. Tu gente mira los números, te recomienda una cifra y reparte bien ese dinero entre canales y campañas.
import type { Empresa, Estado } from './tipos.ts'
import { activas, eur, lim, suma } from './base.ts'
import { negocio } from '../datos/negocios.ts'
import { canales } from '../datos/planes.ts'
import { depsDe } from '../datos/departamentos.ts'
import { compite, costeBajo, costeMensual } from './empresa.ts'
import { mods, refPrecio } from './plan.ts'
import { cabida, carta, redondo, refPlato, tiendas } from './local.ts'
import { cuantos } from './gente.ts'
import { faseDe, ind, opi } from './industria.ts'
import { jefe } from './departamentos.ts'
import { acierto } from './mando.ts'
export type Cifra = 'precio' | 'ads'
/** hoy y pon: en euros, o en veces el precio habitual si es una carta entera o una tarifa. */
export interface Consejo { k: Cifra; hoy: number; pon: number; x: string; quien: string }
/** ¿Has dejado que esto lo cambie tu gente? Si no has dicho nada, lo decides tú. */
export const cede = (S: Estado, e: Empresa, k: Cifra): boolean => e.cede?.[k] ?? S.auto?.cifras ?? false
export const ponCede = (e: Empresa, k: Cifra, si: boolean) => { (e.cede ??= {})[k] = si }
/** Lo has puesto tú a mano: a partir de aquí nadie lo toca. */
export const mio = (e: Empresa, k: Cifra) => { ponCede(e, k, false); (e.usos ??= {})['mio' + k] = 0; delete e.usos['no' + k] }
const TOCA: Record<Cifra, string[]> = { precio: ['precio', 'precios', 'tarifa'], ads: ['ads'] }
/** Deja hacer a la dirección, pero lo que decides tú se queda como estaba. */
export function protege(S: Estado, e: Empresa, f: () => void) {
  const K = (['precio', 'ads'] as Cifra[]).filter(k => !cede(S, e, k)).flatMap(k => TOCA[k]), a = K.map(k => [k, JSON.stringify(e.op[k])] as const), ads = !cede(S, e, 'ads'), marca = e.areas?.marca; f()
  for (const [k, t] of a) if (t !== undefined) e.op[k] = JSON.parse(t); else delete e.op[k]; if (ads && e.areas) { if (marca === undefined) delete e.areas.marca; else e.areas.marca = marca }
}
/* ---------- lo que recomiendan ---------- */
/** Quién lo recomienda: quien lleva negocio o marketing, quien dirige o, si no hay nadie, tu gestoría. */
export function quienMira(e: Empresa, k: Cifra): { n: string; ac: number } {
  const D = depsDe(e); for (const id of [k === 'ads' ? 'marketing' : 'negocio', 'direccion', k === 'ads' ? 'negocio' : 'finanzas']) { const d = D.find(d => d.id === id), p = d && jefe(e, d); if (p) return { n: p.n, ac: acierto(p) } }
  const p = [...e.plantilla].filter(p => !p.beca).sort((a, b) => acierto(b) - acierto(a))[0]; return p ? { n: p.n, ac: acierto(p) * .85 } : { n: 'Tu gestoría', ac: .7 }
}
const red = (v: number) => v < 15 ? Math.round(v * 20) / 20 : v < 60 ? Math.round(v * 2) / 2 : Math.round(v)
const mitad = (e: Empresa) => { const o = e.op, u = e.meses.slice(-3); return { o, n: negocio(e.neg), ventas: u.length ? suma(u, m => m.ventas - (m.lv ?? 0)) / u.length : 0, C: Math.max(0, e.caja) } }
/** Lo que queda de una unidad a ese precio, antes de anunciarla. */
export function margenDe(S: Estado, e: Empresa, p: number): number {
  const o = e.op, x = negocio(e.neg)?.x ?? {}; if (e.modelo === 'saas') return p * x.margen; if (e.modelo !== 'producto') return p
  return p / (1 + x.iva) - (o.bajo && o.stock < 2 ? costeBajo(S, e) : o.coste || x.coste.portugal * mods(e).coste) - x.envio * S.macro.precios / x.uds
}
/** El precio que más dejaría sin salirse de lo que se paga por algo así. */
function mejorPrecio(S: Estado, e: Empresa, cal: number): number {
  const ref = refPrecio(S, e); let m = -1e9, q = ref; for (let r = .7; r <= 1.45; r += .025) { const v = compite(S, e, r, cal) * margenDe(S, e, ref * r); if (v > m) { m = v; q = ref * r } } return ref * lim(.45 + .55 * q / ref, .8, 1.3)
}
export function recomienda(S: Estado, e: Empresa, k: Cifra): Consejo | null {
  if (e.estado !== 'activa' || ['participada', 'fondo', 'inmo'].includes(e.modelo)) return null; const { o, n, ventas, C } = mitad(e); if (!n) return null; const x = n.x, quien = quienMira(e, k).n
  const da = (hoy: number, pon: number, x: string): Consejo => ({ k, hoy, pon, x, quien })
  if (k === 'precio') {
    if (e.modelo === 'producto' || e.modelo === 'saas') {
      if (e.plan?.cobro === 'anuncios') return null; const cal = e.modelo === 'saas' ? o.calidad || 50 : o.bajo && o.stock < 2 ? 50 : o.calidad || 60, p = red(mejorPrecio(S, e, cal)), uds = e.modelo === 'saas' ? o.clientes : o.ped30 * x.uds, a = Math.max(.02, compite(S, e, o.precio / refPrecio(S, e), cal)), gana = uds * (compite(S, e, p / refPrecio(S, e), cal) / a * margenDe(S, e, p) - margenDe(S, e, o.precio)), ref = refPrecio(S, e)
      return da(o.precio, p, gana > 20 ? `Dejaría unos ${eur(gana)} más al mes.` : margenDe(S, e, o.precio) < 0 ? 'Con el precio de ahora pierdes dinero en cada venta.' : p > ref * 1.08 && p > o.precio * 1.03 ? `El resto cobra unos ${eur(ref, ref < 60 ? 2 : 0)}, pero con lo que ofrecéis se puede pedir más.` : o.precio < ref * .92 ? `El resto cobra unos ${eur(ref, ref < 60 ? 2 : 0)}.` : o.precio > ref * 1.08 ? 'Estáis por encima de lo que cobra el resto y se nota en las ventas.' : 'Es lo que mejor cuadra con lo que cobra el resto.')
    }
    if (e.modelo === 'servicios') { const sem = suma(o.proy ?? [], (p: any) => p.hrs - p.hec) / Math.max(18, 20 + cuantos(e, x.puesto) * x.util); return da(o.tarifa, +lim(.92 + o.fama / 190 + (sem > 7 ? .1 : sem < 2 ? -.07 : 0), .75, 1.6).toFixed(2), sem > 7 ? `Hay trabajo para ${Math.round(sem)} semanas: se puede pedir más.` : sem < 2 ? 'Falta trabajo. Un poco más barato entrarían más encargos.' : `Es lo que se paga a alguien con una fama de ${Math.round(o.fama)}.`) }
    if (e.modelo === 'local') { const L = carta(e), hoy = suma(L, p => (o.precios[p.id] ?? 0) / Math.max(.01, refPlato(S, e, p))) / L.length, { aforo, gente } = cabida(S, e), llena = o.colas > .3 && gente > aforo; return da(+hoy.toFixed(3), +(1 + lim((e.satis - 58) / 300, -.06, .09) + (llena ? .05 : 0)).toFixed(3), llena ? 'Hay cola casi cada día: aguanta algo más de precio.' : e.satis > 66 ? 'La gente sale contenta y volvería igual.' : e.satis < 50 ? 'La gente no sale contenta. Mejor no apretar.' : 'Es lo que cobran los de alrededor.') }
    if (e.modelo === 'industria') { if (faseDe(e)) return null; const X = ind(e), q = opi(e); return da(q.precio, +lim(mods(e).ref * (1 + ((q.occ - X.occ) * .4 + (e.marca - 30) / 480) * (1 - X.va)), .5, 2.6).toFixed(2), q.occ > X.occ * 1.05 ? 'Vais casi llenos: se puede cobrar más.' : q.occ < X.occ * .85 ? 'Queda mucho hueco por llenar.' : 'Es lo que aguanta el mercado ahora.') }
    return null
  }
  const hoy = o.ads ?? 0, A = (v: number) => { const q = Math.max(0, v), p = q < 40 ? 1 : q < 200 ? 5 : q < 2000 ? 25 : 100; return Math.round(q / p) * p }, meses = C / Math.max(300, costeMensual(e) + 400), rica = meses > 18 ? Math.max(0, C - (costeMensual(e) + 400) * 18) : 0
  if (e.modelo === 'producto') {
    if (o.stock < 5 && !o.bajo) return da(hoy, 0, 'Sin existencias, anunciarse es tirar el dinero.'); const dd = Math.max(o.ped30 * x.uds / 30, .25), m = margenDe(S, e, o.precio) * x.uds, cac = x.cpc * S.macro.ads / Math.max(.004, x.cvr * .85), sano = m * (1 + x.repite * 7) / cac; let v = lim(Math.max(6, dd / x.uds * m * .42) * lim(sano, .3, 1.5), 0, C / 85); if (rica > 3e4 && sano > 1.05 && o.stock > 40) v = Math.max(v, lim(rica / 900, 0, 60 + dd / x.uds * m * 1.1))
    return da(hoy, A(v), sano > 1.05 ? `Traer a alguien cuesta unos ${eur(cac)} y deja ${eur(m * (1 + x.repite * 7))}.` : `Traer a alguien cuesta unos ${eur(cac)} y solo deja ${eur(Math.max(0, m * (1 + x.repite * 7)))}: poco y bien elegido.`)
  }
  if (e.modelo === 'saas') { if (o.fase !== 'lanzado') return da(hoy, 0, 'Hasta que no esté lanzado no hay nada que anunciar.'); const mrr = o.clientes * o.precio, ltv = o.precio * x.margen / x.churn, cac = x.cpl * S.macro.ads / (x.conv * .85); return da(hoy, A(lim(Math.max(8, mrr * .22 / 30) * lim(ltv / cac / 2.2, .2, 1.8) * (e.ultRonda ? 1.7 : 1), 0, C / 170)), `Cada cliente deja unos ${eur(ltv)} y cuesta ${eur(cac)} traerlo.`) }
  if (e.modelo === 'servicios') { const sem = suma(o.proy ?? [], (p: any) => p.hrs - p.hec) / Math.max(18, 20 + cuantos(e, x.puesto) * x.util); return da(hoy, sem < 4 ? A(lim(C / 900, 0, 60)) : 0, sem < 4 ? 'Quedan pocos encargos en la agenda.' : `Con trabajo para ${Math.round(sem)} semanas no hace falta anunciarse.`) }
  if (e.modelo === 'local') return da(hoy, o.colas > .3 ? 0 : A(lim(ventas * .035 / 30, rica > 3e4 ? Math.min(45 * tiendas(S, e).length, rica / 1500) : 5, C / 110)), o.colas > .3 ? 'Ya no cabe más gente: no hace falta anunciarse.' : 'Es lo normal para un sitio como este.')
  if (e.modelo === 'industria') { if (faseDe(e)) return da(hoy, 0, 'Todavía no hay nada que vender.'); const X = ind(e), q = opi(e); return da(hoy, A(lim(Math.max(q.vend * .03, X.v * (e.marca < 35 ? .07 : .02)) / 30, 0, C / 200)), e.marca < 35 ? 'Aún os conoce poca gente.' : 'Con vuestro nombre basta un recordatorio.') }
  return null
}
/** Solo lo que merece la pena cambiar. fino: lo que se avisa en la esquina. */
export function pendiente(S: Estado, e: Empresa, k: Cifra, fino = false): Consejo | null {
  if (cede(S, e, k) || S.dia - (e.usos?.['no' + k] ?? -999) < 90) return null; const c = recomienda(S, e, k); if (!c) return null; const d = Math.abs(c.pon - c.hoy); return k === 'precio' ? d / Math.max(.01, c.hoy) > (fino ? .07 : .04) ? c : null : d > Math.max(fino ? 12 : 4, c.hoy * (fino ? .4 : .2)) ? c : null
}
/** Como se lee: «34,50 €», «un 6 % más», «120 € al día». */
export function enTexto(S: Estado, e: Empresa, k: Cifra, v: number, hoy?: number): string {
  if (k === 'ads') return v ? `${eur(v)} al día` : 'nada'; if (e.modelo === 'producto' || e.modelo === 'saas') return eur(v, v < 60 ? 2 : 0); if (e.modelo === 'servicios') { const x = negocio(e.neg).x; return `${eur(v * x.hora * mods(e).hora * S.macro.precios, 1)} la hora` }
  if (hoy) { const q = Math.round((v / hoy - 1) * 100); return q ? `un ${Math.abs(q)}\u00a0% ${q > 0 ? 'más' : 'menos'}` : 'lo mismo' } return `${Math.round(v * 100)}\u00a0% de lo habitual`
}
export const frase = (S: Estado, e: Empresa, c: Consejo): string => c.k === 'ads' ? c.pon ? `gastar ${enTexto(S, e, 'ads', c.pon)} en publicidad` : 'parar la publicidad' : e.modelo === 'local' || e.modelo === 'industria' ? `cobrar ${enTexto(S, e, 'precio', c.pon, c.hoy)}` : `cobrar ${enTexto(S, e, 'precio', c.pon)}`
/** Le haces caso. */
export function hazCaso(S: Estado, e: Empresa, k: Cifra): string | true {
  const c = recomienda(S, e, k); if (!c) return 'Ahora mismo no hay nada que cambiar.'; const o = e.op
  if (k === 'ads') o.ads = c.pon; else if (e.modelo === 'servicios') o.tarifa = c.pon; else if (e.modelo === 'local') for (const p of carta(e)) o.precios[p.id] = redondo(refPlato(S, e, p) * c.pon); else o.precio = c.pon; mio(e, k); return true
}
export const descarta = (S: Estado, e: Empresa, k: Cifra): true => { (e.usos ??= {})['no' + k] = S.dia; return true }
/** Todo lo que tu gente te recomienda ahora mismo, en todas tus empresas. */
export const recomendadas = (S: Estado) => activas(S).flatMap(e => (['precio', 'ads'] as Cifra[]).map(k => ({ e, c: pendiente(S, e, k) })).filter((q): q is { e: Empresa; c: Consejo } => !!q.c))
/* ---------- repartir bien el dinero ---------- */
/** ¿Reparten ellos la publicidad entre canales? Con alguien en el equipo, sí, si no dices otra cosa. */
export const reparten = (e: Empresa) => e.reparte ?? e.plantilla.length > 0
const semilla = (s: string) => { let h = 7; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h >>> 0) / 4294967296 }
/** Pone cada euro donde más gente trae, sin tocar el total. Quien sabe poco se equivoca más. */
export function reparteCanales(e: Empresa) {
  const n = negocio(e.neg), tot = e.op.ads ?? 0; if (!n || tot < 1) return; const L = canales(n); const sat = (e.op.sat ?? 120) * .72, ac = quienMira(e, 'ads').ac, fallo = L.map(c => 1 + (semilla(e.id + c.id) - .5) * lim(1.1 - ac, .05, .8)), pone = L.map(() => 0), N = 30, d = tot / N, trae = (c: typeof L[0], a: number) => a / c.cf * (c.af[e.plan?.pub ?? ''] ?? 1) * (1 + a / sat) ** -.62 * (.88 + c.marca * .12)
  for (let i = 0; i < N; i++) { let m = -1, q = 0; L.forEach((c, j) => { const g = (trae(c, pone[j] + d) - trae(c, pone[j])) * fallo[j]; if (g > m) { m = g; q = j } }); pone[q] += d } e.mix = Object.fromEntries(L.map((c, i) => [c.id, pone[i]]))
}
/** Cambia el total sin tocar el reparto. */
export const ponAds = (e: Empresa, v: number) => { e.op.ads = Math.max(0, v); if (reparten(e)) reparteCanales(e) }
/** Una campaña que monta el equipo sale del dinero que ya has puesto, no de más. */
export const paraCampanas = (S: Estado, e: Empresa) => cede(S, e, 'ads') ? Infinity : Math.max(0, (e.op.ads ?? 0) * 30 - (e.op.camp ?? 0))
export const cargaCampana = (S: Estado, e: Empresa, neto: number) => { if (neto > 0 && !cede(S, e, 'ads')) e.op.camp = (e.op.camp ?? 0) + neto }
/** Cada lunes: reparten la publicidad y, si ven que algo no cuadra, te lo dicen. */
export function semanaCifras(S: Estado) {
  const L: { e: Empresa; c: Consejo }[] = []; for (const e of activas(S)) { if (!negocio(e.neg)) continue; if (reparten(e)) reparteCanales(e); if (!e.plantilla.length || S.dia - e.abre < 25) continue
    for (const k of ['precio', 'ads'] as Cifra[]) { const c = pendiente(S, e, k, true); if (c && S.dia - (e.usos?.['di' + k] ?? -999) > 75) { (e.usos ??= {})['di' + k] = S.dia; L.push({ e, c }) } } }
  if (L.length === 1) { const { e, c } = L[0], f = frase(S, e, c); S.aviso.push({ t: `${c.quien.split(' ')[0]} recomienda ${f}`, x: `${e.n}. ${c.x}`, k: 'cifra', d: S.dia, e: e.id, n: c.k }) } else if (L.length) S.aviso.push({ t: `Tu gente te recomienda ${L.length} cambios`, x: 'De precio y de publicidad. Tú decides.', k: 'cifra', d: S.dia })
}
/** Respuestas que cambian el precio: si lo decides tú, no las puede dar nadie más. */
const PRECIO: Record<string, number> = { gigante: 1, energiaCara: 1 }
export const vetadas = (S: Estado, ev: string, e?: Empresa): number[] => e && PRECIO[ev] !== undefined && !cede(S, e, 'precio') ? [PRECIO[ev]] : []
