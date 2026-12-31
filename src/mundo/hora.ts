// La hora y el tiempo que hace: el sol sale y se pone como en Barcelona según el mes, y puede estar despejado, nublado o lloviendo.
import type { Ambiente } from './ambiente.ts'
import { NOCHE } from './ambiente.ts'
export type Tiempo = 'sol' | 'nubes' | 'lluvia'
type Tono = Pick<Ambiente, 'sol' | 'solI' | 'cielo' | 'horizonte' | 'suelo' | 'hemi' | 'niebla' | 'expo' | 'sat' | 'calor' | 'noche'>
/** El color de la luz según lo alto que está el sol. */
const T0 = (sol: string, solI: number, cielo: string, horizonte: string, suelo: string, hemi: number, niebla: number, expo: number, sat: number, calor: number, noche: number): Tono => ({ sol, solI, cielo, horizonte, suelo, hemi, niebla, expo, sat, calor, noche })
const TONOS: [number, Tono][] = [
  [-12, T0('#93a8dc', .3, NOCHE.cielo, NOCHE.horizonte, NOCHE.suelo, NOCHE.hemi, NOCHE.niebla, NOCHE.expo, NOCHE.sat, NOCHE.calor, 1)],
  [-5, T0('#d98a8a', .5, '#1d2f60', '#a9695f', '#3a3648', .72, 1.05, 1.2, 1, .1, .82)],
  [1, T0('#ff9348', 2.7, '#45649c', '#f3a873', '#7a5c50', .86, .95, 1.1, 1.12, .3, .34)],
  [8, T0('#ffab5c', 4.7, '#4f7fbf', '#f8cc98', '#8f7056', .92, .82, 1.03, 1.14, .3, .07)],
  [18, T0('#ffd19a', 5, '#4384cb', '#efdcbf', '#93836c', 1, .7, 1.02, 1.12, .16, 0)],
  [38, T0('#ffeed4', 4.8, '#3a83d3', '#d9e6ec', '#918874', 1.1, .62, 1.02, 1.1, .06, 0)],
  [70, T0('#fffaf0', 4.8, '#3580d6', '#cfe3f0', '#8f897a', 1.15, .6, 1.02, 1.1, 0, 0)],
]
/** Cuánto hay de nubes: cobertura, contraste y espesor. */
const NUB: Record<Tiempo, [number, number, number]> = { sol: [.38, .38, .012], nubes: [.80, .5, .0135], lluvia: [.93, .55, .0165] }
const cc = (h: string) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), hx = (c: number[]) => '#' + c.map(v => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('')
const mez = (a: string, b: string, k: number) => { const x = cc(a), y = cc(b); return hx(x.map((v, i) => v + (y[i] - v) * k)) }
const lim = (v: number, a: number, b: number) => v < a ? a : v > b ? b : v
/** Altura y rumbo del sol en Barcelona (41,4° norte). `mes` de 0 a 11, `h` de 0 a 24 con la hora de aquí. */
export function solEn(mes: number, h: number): [el: number, az: number] {
  const ver = mes > 2 && mes < 10 ? 2 : 1, la = 41.4 * Math.PI / 180, de = 23.44 * Math.PI / 180 * Math.sin((mes * 30.4 + 15 - 80) / 365 * Math.PI * 2), H = (h - ver + 2.15 / 15 - 12) * Math.PI / 12
  const s = Math.sin(la) * Math.sin(de) + Math.cos(la) * Math.cos(de) * Math.cos(H), el = Math.asin(s), az = Math.atan2(Math.sin(H), Math.cos(H) * Math.sin(la) - Math.tan(de) * Math.cos(la)) + Math.PI; return [el * 180 / Math.PI, az * 180 / Math.PI]
}
/** La luz que hay a una hora, con un tiempo. */
export function luzDe(mes: number, h: number, t: Tiempo): Ambiente {
  const [el, az] = solEn(mes, h); let i = 0; while (i < TONOS.length - 2 && el > TONOS[i + 1][0]) i++; const [a, A] = TONOS[i], [b, B] = TONOS[i + 1], k = lim((el - a) / (b - a), 0, 1), q = k * k * (3 - 2 * k), o: any = {}
  for (const c in A) { const u = (A as any)[c], v = (B as any)[c]; o[c] = typeof u === 'number' ? u + (v - u) * q : mez(u, v, q) }
  /* con el sol ya puesto, la claridad que queda viene de poniente */
  const f = lim((2 - el) / 8, 0, 1); o.el = Math.max(el, 4 + 9 * f); o.az = az + (NOCHE.az - az) * (h < 12 ? 0 : f)
  if (t === 'nubes') { o.solI *= .5; o.hemi *= 1.12; o.cielo = mez(o.cielo, mez('#1a2233', '#8d9aa6', 1 - o.noche), .5); o.horizonte = mez(o.horizonte, mez('#2a2d38', '#c4c9cb', 1 - o.noche), .5); o.sat *= .97; o.niebla *= 1.15 }
  if (t === 'lluvia') { o.solI *= .13; o.hemi *= 1.06; o.cielo = mez(o.cielo, mez('#161c29', '#66727e', 1 - o.noche), .84); o.horizonte = mez(o.horizonte, mez('#2c2f3a', '#98a2a8', 1 - o.noche), .82); o.sat *= .95; o.niebla *= 2; o.expo *= 1.1; o.noche = Math.max(o.noche, .16) }
  o.nub = NUB[t]; return o as Ambiente
}
export const horaTxt = (h: number) => { const m = Math.floor((h % 24) * 12) * 5; return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}` }
/** Dónde se encharca la calle: lo usan igual el asfalto, que se pone liso y oscuro, y los reflejos, que solo salen ahí. */
export const CHARCO = `float chH(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float chN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(chH(i),chH(i+vec2(1.,0.)),f.x),mix(chH(i+vec2(0.,1.)),chH(i+1.),f.x),f.y);}
float charco(vec2 p,float m){float n=chN(p*.21)*.55+chN(p*.63+7.3)*.3+chN(p*2.3+3.1)*.15;return smoothstep(.70-.24*m,.79-.22*m,n)*smoothstep(.15,.6,m);}`
