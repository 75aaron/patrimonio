// Tus bienes: lo que entra cada mes, lo que se estropea y el tiempo que te quitan.
import type { Estado } from './tipos.ts'
import { eur, fecha, lim, normal, nota, prob, suma, entre } from './base.ts'
import { BIENES, bien, type TipoBien } from '../datos/bienes.ts'
import { tiene } from './servicio.ts'
type Res = string | true
/** n: cuántos · e: lo que pagaste · v: lo que valen · ult: mes pasado · tot: desde que son tuyos */
export interface Bien { id: string; n: number; e: number; v: number; d: number; ult: number; tot: number }
export const misBienes = (S: Estado) => S.bienes ?? [], cuantos = (S: Estado, id: string) => misBienes(S).find(b => b.id === id)?.n ?? 0
/** Los inmuebles suben con la vivienda; lo demás, con los precios. */
export const precioBien = (S: Estado, b: TipoBien) => { const v = b.e * (b.g === 'tierra' && b.id !== 'placas' ? S.macro.vivienda : S.macro.precios), p = v < 1e4 ? 100 : v < 1e5 ? 500 : v < 1e6 ? 5000 : 5e4; return Math.round(v / p) * p }
/** Horas a la semana que te piden. Con alguien que lleve tu patrimonio, casi ninguna. */
export const horasBienes = (S: Estado) => suma(misBienes(S), b => { const t = bien(b.id); return t.h * (t.max > 3 ? Math.sqrt(b.n) : b.n) }) * (tiene(S, 'patrimonio') ? .12 : 1)
export const gastosBien = .045
export function compraBien(S: Estado, id: string): Res {
  const t = bien(id), p = precioBien(S, t), c = p * (1 + gastosBien), y = misBienes(S).find(b => b.id === id); if ((y?.n ?? 0) >= t.max) return t.max === 1 ? 'Ya es tuyo.' : `Con ${t.max} ya no das abasto.`; if (S.j.efectivo < c) return `Te faltan ${eur(c - S.j.efectivo)}.`; S.j.efectivo -= c
  if (y) { y.n++; y.e += p; y.v += p } else (S.bienes ??= []).push({ id, n: 1, e: p, v: p, d: S.dia, ult: 0, tot: 0 }); if (t.pres) S.j.prestigio = lim(S.j.prestigio + t.pres, 0, 100); nota(S, 'tuyo', y ? `Otra compra: ${t.n.toLowerCase()}` : `${t.n}: ya es cosa tuya`, t.x); return true
}
export const saleBien = (S: Estado, b: Bien) => b.v / b.n * bien(b.id).liq
export function vendeBien(S: Estado, id: string): Res { const b = misBienes(S).find(b => b.id === id); if (!b) return 'No es tuyo.'; const t = bien(id), v = saleBien(S, b), e = b.e / b.n; S.j.efectivo += v; S.j.fisc.ahorro += v - e; b.v -= b.v / b.n; b.e -= e; b.n--; if (!b.n) S.bienes = S.bienes!.filter(x => x !== b); nota(S, 'tuyo', `Vendes: ${t.n.toLowerCase()}`, `Recuperas ${eur(v)}.`); return true }
export function mesBienes(S: Estado) {
  const M = (fecha(S.dia).getUTCMonth() + 11) % 12, G = tiene(S, 'patrimonio'), K = S.macro.precios, ani = 1 + (S.macro.pib - 1.2) / 30
  for (const b of [...misBienes(S)]) { const t = bien(b.id), est = t.est?.[M] ?? 1, vive = !t.vida || S.dia - b.d < t.vida * 30.4; let g = vive ? (t.mes * est * (t.mes > 0 ? ani : 1) * b.n + t.sd * normal(S) * Math.sqrt(b.n) * (est > .3 ? 1 : .2)) * K * (G && t.mes > 0 ? 1.06 + (G.k - 1) * .1 : 1) : 0
    if (t.ave && prob(S, Math.min(.5, t.ave[0] * b.n * (G ? .55 : 1)))) { const c = t.ave[1] * K * entre(S, .7, 1.5); g -= c; if (c > 500 || prob(S, .3)) nota(S, 'mal', t.ave[2], `Arreglarlo cuesta ${eur(c)}.`) }
    if (t.suerte && prob(S, t.suerte[0] * b.n)) { const c = t.suerte[1] * K * entre(S, .5, 2); g += c; nota(S, 'bien', t.suerte[2], `Ingresas ${eur(c)}.`); S.aviso.push({ t: t.suerte[2], d: S.dia }) }
    b.ult = g; b.tot += g; S.j.efectivo += g; S.j.fisc.actividad += g * .85; b.v *= Math.exp(t.sube / 12 + (t.g === 'tierra' ? .006 : .009) * normal(S)); if (t.animo) S.j.animo = lim((S.j.animo ?? 62) + t.animo * .25, 0, 100)
    if (!vive) { S.bienes = S.bienes!.filter(x => x !== b); nota(S, 'tuyo', `${t.n}: se acabó`, `En total te ha dejado ${eur(b.tot)}.`) } }
}
export const valorBienes = (S: Estado) => suma(misBienes(S), b => b.v * .97)
export const rentaBienes = (S: Estado) => suma(misBienes(S), b => bien(b.id).mes * b.n) * S.macro.precios
export { BIENES }
