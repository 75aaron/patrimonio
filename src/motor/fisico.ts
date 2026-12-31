// Tu cuerpo y tu cara: lo que entrenas, lo que comes y cuánto te cuidas. Cambia despacio y se ve en el personaje.
import type { Estado } from './tipos.ts'
import { eur, lim, nota } from './base.ts'
type Res = true | string
import { edad } from './familia.ts'
import { horasTotal } from './jugador.ts'
export interface Fisico { /** Fuerza y buena cara, de 0 a 100. */ f: number; g: number; en: number; di: number; cu: string[]; tr: { id: string; d: number }[]; h: { d: number; f: number; g: number }[]; ni?: number }
export const ENTRENO = [
  { n: 'Nada', x: 'De la silla al sofá.', f: 20, mes: 0, en: 0, sa: 0, h: 0 },
  { n: 'Por tu cuenta', x: 'Correr y flexiones, dos días por semana.', f: 45, mes: 0, en: 3, sa: 4, h: 2 },
  { n: 'Gimnasio', x: 'Pesas tres días por semana.', f: 66, mes: 52, en: 7, sa: 7, h: 4 },
  { n: 'Con entrenador', x: 'Cuatro días, con un plan hecho para ti.', f: 84, mes: 372, en: 8, sa: 9, h: 6 },
  { n: 'A tope', x: 'Seis días, con fisio y todo medido.', f: 97, mes: 940, en: 5, sa: 8, h: 10 },
] as const
export const DIETA = [
  { n: 'Lo que pille', x: 'Bocadillos y cenas a las once.', f: -9, g: -7, mes: 0, en: -3, sa: -4 },
  { n: 'Normal', x: 'Ni bien ni mal.', f: 0, g: 0, mes: 0, en: 0, sa: 0 },
  { n: 'Cuidada', x: 'Mercado, cocina de casa y poca copa.', f: 5, g: 6, mes: 90, en: 2, sa: 4 },
  { n: 'Con nutricionista', x: 'Cada comida pensada para lo que entrenas.', f: 10, g: 10, mes: 340, en: 4, sa: 6 },
] as const
/** Costumbres que se pagan cada mes. */
export const CUIDADOS: { id: string; n: string; x: string; mes: number; g: number }[] = [
  { id: 'sueno', n: 'Dormir ocho horas', x: 'Gratis, y lo que más se nota. No sirve si trabajas más de 55 horas.', mes: 0, g: 8 },
  { id: 'piel', n: 'Cuidarte la piel', x: 'Crema con protección, mañana y noche.', mes: 35, g: 9 },
  { id: 'pelo', n: 'Peluquería cada tres semanas', x: 'El corte siempre recién hecho.', mes: 48, g: 8 },
  { id: 'dientes', n: 'Dentista y blanqueamiento', x: 'Una sonrisa que no tapas con la mano.', mes: 42, g: 5 },
  { id: 'facial', n: 'Tratamiento facial', x: 'Una hora al mes en una buena clínica.', mes: 125, g: 7 },
  { id: 'estilo', n: 'Estilista', x: 'Elige por ti lo que te favorece.', mes: 460, g: 9 },
]
/** Cosas que se hacen una vez. dura: días que aguantan */
export const TRATOS: { id: string; n: string; x: string; e: number; g: number; dura: number }[] = [
  { id: 'cambio', n: 'Cambio de imagen', x: 'Un día entero de corte, color y asesor.', e: 290, g: 6, dura: 365 },
  { id: 'laser', n: 'Láser para la piel', x: 'Tres sesiones contra manchas y marcas.', e: 960, g: 7, dura: 900 },
  { id: 'orto', n: 'Ortodoncia invisible', x: 'Un año de férulas y dientes rectos para siempre.', e: 3400, g: 8, dura: 1e6 },
]
export const fisico = (S: Estado): Fisico => (S.j.fis ??= { f: S.j.gim ? 52 : 35, g: 42, en: S.j.gim ? 2 : 0, di: 1, cu: [], tr: [], h: [] })
const P = (S: Estado, v: number) => v * S.macro.precios, duerme = (S: Estado, F: Fisico) => F.cu.includes('sueno') && horasTotal(S) <= 55, entrenaCasa = (S: Estado) => (S.j.casa?.g ?? []).some(g => g.r === 'entreno')
/** Hacia dónde va tu cuerpo si sigues así. */
export const metaFuerza = (S: Estado) => { const F = fisico(S), a = edad(S); return S.j.baja > 0 ? Math.min(F.f, 30) : lim(ENTRENO[F.en].f + (F.en ? DIETA[F.di].f : Math.min(0, DIETA[F.di].f)) + (entrenaCasa(S) ? 7 : 0) - Math.max(0, a - 42) * .65 - (S.j.energia < 30 ? 9 : 0), 6, 100) }
export const metaCara = (S: Estado) => { const F = fisico(S), a = edad(S); let v = 31 + DIETA[F.di].g + (F.f - 35) * .13 + (S.j.energia < 30 ? -9 : S.j.energia > 70 ? 4 : 0) + ((S.j.animo ?? 62) - 60) * .08 - Math.max(0, a - 40) * .4; for (const c of CUIDADOS) if (F.cu.includes(c.id) && (c.id !== 'sueno' || duerme(S, F))) v += c.g; for (const t of F.tr) { const x = TRATOS.find(q => q.id === t.id); if (x && S.dia - t.d < x.dura) v += x.g } return lim(v, 5, 100) }
const RF = .0046, RB = .0026, RG = .013, paso = (v: number, m: number, sube: number, baja: number) => v + (m - v) * (m > v ? sube : baja)
/** Cómo estarías dentro de un tiempo con lo que haces hoy. */
export function preve(S: Estado, dias: number) { const F = fisico(S), a = metaFuerza(S), f = a + (F.f - a) * Math.exp(-dias * (a > F.f ? RF : RB)), b = lim(metaCara(S) + (f - F.f) * .13, 5, 100); return { f, g: b + (F.g - b) * Math.exp(-dias * RG) } }
export const costeFisico = (S: Estado) => { const F = fisico(S); let v = ENTRENO[F.en].mes + DIETA[F.di].mes; for (const c of CUIDADOS) if (F.cu.includes(c.id)) v += c.mes; return v }
export const energiaFisico = (S: Estado) => { const F = fisico(S); return ENTRENO[F.en].en + DIETA[F.di].en + (duerme(S, F) ? 4 : 0) + (F.f - 35) * .04 }
export const saludFisico = (S: Estado) => { const F = fisico(S); return ENTRENO[F.en].sa + DIETA[F.di].sa + (duerme(S, F) ? 3 : 0) }
/** Lo que suma tu presencia a la imagen, a gustar y a caer bien de entrada. */
export const presencia = (S: Estado) => { const F = fisico(S); return (F.g - 42) * .13 + (F.f - 35) * .055 }, gancho = (S: Estado) => { const F = fisico(S); return (F.g - 42) / 230 + (F.f - 35) / 520 }
/** Lo que ve quien pinta el personaje: a saltos, para no rehacerlo cada día. */
export function refleja(S: Estado) { const F = fisico(S), a = S.j.aspecto; a.fuerza = F.f < 18 ? 10 : lim(Math.round((F.f - 34) / 12.5), 0, 5) * 12.5 + 34; a.guapo = lim(Math.round((F.g - 20) / 14), 0, 5) * 14 + 20 }
const LOGRO = ['', '', 'Se te empieza a notar el gimnasio', 'La gente te pregunta qué haces', 'Has tenido que cambiar de talla de camisa', 'Estás en la mejor forma de tu vida']
export function diaFisico(S: Estado) {
  const F = fisico(S), a = metaFuerza(S), n0 = S.j.aspecto.fuerza; F.f = paso(F.f, a, RF, RB); F.g = paso(F.g, metaCara(S), RG, RG * .7); refleja(S)
  const n = Math.round((S.j.aspecto.fuerza! - 34) / 12.5); if (n0 !== undefined && n > (F.ni ?? 1) && LOGRO[n]) { F.ni = n; nota(S, 'tuyo', LOGRO[n]); S.aviso.push({ t: LOGRO[n], d: S.dia, k: 'fam' }) }
  if (S.dia % 30 === 0) { F.h.push({ d: S.dia, f: Math.round(F.f), g: Math.round(F.g) }); if (F.h.length > 48) F.h.shift() }
}
export function ponEntreno(S: Estado, n: number): Res { const F = fisico(S); F.en = lim(n, 0, ENTRENO.length - 1); S.j.gim = F.en > 1; return true }
export function ponDieta(S: Estado, n: number): Res { fisico(S).di = lim(n, 0, DIETA.length - 1); return true }
export function ponCuidado(S: Estado, id: string): Res { const F = fisico(S); if (!CUIDADOS.some(c => c.id === id)) return 'No existe.'; F.cu = F.cu.includes(id) ? F.cu.filter(c => c !== id) : [...F.cu, id]; return true }
export const tratoVale = (S: Estado, id: string) => { const t = fisico(S).tr.find(q => q.id === id), x = TRATOS.find(q => q.id === id)!; return !!t && S.dia - t.d < x.dura }
export function trato(S: Estado, id: string): Res { const x = TRATOS.find(q => q.id === id), F = fisico(S); if (!x) return 'No existe.'; if (tratoVale(S, id)) return 'Todavía te dura.'; const c = P(S, x.e); if (S.j.efectivo < c) return `Cuesta ${eur(c)} y tienes ${eur(S.j.efectivo)}.`; S.j.efectivo -= c; F.tr = [...F.tr.filter(t => t.id !== id), { id, d: S.dia }]; F.g = lim(F.g + x.g * .45, 0, 100); refleja(S); return true }
