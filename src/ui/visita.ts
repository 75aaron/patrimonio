// De la partida a la visita: qué plano te toca, quién hay dentro, qué tienes en las vitrinas y qué se ve por la ventana.
import type { Empresa, Estado } from '../motor/tipos.ts'
import type { Visita } from '../mundo/pie/paseo.ts'
import { eur, lim, viva } from '../motor/base.ts'
import { cabida, carta, tiendas } from '../motor/local.ts'
import { negocio } from '../datos/negocios.ts'
import { distrito } from '../datos/barcelona.ts'
import { COMPRAS, HOGARES, LOCALES } from '../datos/marcas.ts'
import { CASAS } from '../datos/ocio.ts'
import { caraNombre, ropaNombre } from '../datos/caras.ts'
import { REALES } from '../datos/ocio.ts'
import { oro } from '../motor/ahorro.ts'
export interface Destino { q: 'oficina' | 'casa' | 'fuera' | 'garaje' | 'local'; id?: string; e?: string }
const H31 = (t: string) => { let h = 7; for (const c of t) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return ((h >>> 0) % 1000) / 1000 }
const ACERO = '#b9bdc2', ORO = '#d2a64a', ROSA = '#c98b6b', METAL: Record<string, string> = { casio: '#2b2d30', tissot: ACERO, speed: ACERO, sub: ACERO, royal: ACERO, nautilus: ACERO }, GEMA = ['#dfe6ef', '#3d7a5a', '#7f1f2e', '#2b4a86', ORO, ROSA]
const tiene = (S: Estado, cat: string) => S.j.cosas.map(c => COMPRAS.find(q => q.id === c.id)!).filter(d => d?.cat === cat)
export const coches = (S: Estado) => tiene(S, 'coche').filter(c => !['bici', 'dogma'].includes(c.id))
/** Lo tuyo que está a la vista: relojes, joyas, oro, efectivo, ropa y cuadros. */
const tuyo = (S: Estado) => { const v = (t: string) => (S.ahorro ?? []).filter(h => h.t === t).reduce((a, h) => a + h.v, 0); return { nombre: S.j.n, nivel: S.etapa, plantilla: 0, coches: coches(S).map(c => ({ id: c.id, n: c.n, color: c.color })).sort((a, b) => +(b.id in REALES) - +(a.id in REALES)), relojes: tiene(S, 'reloj').map(r => METAL[r.id] ?? (/oro|gold/i.test(r.n + r.frase) ? ORO : r.color ?? ACERO)), joyas: tiene(S, 'joya').map((r, i) => r.color ?? GEMA[i % GEMA.length]), lingotes: Math.min(24, Math.ceil(v('lingote') / Math.max(2000, oro(S) * 20 || 2000) / 4)), fajos: Math.min(20, Math.ceil(v('efectivo') / 4000)), arte: tiene(S, 'arte').map(a => a.id), prendas: S.j.armario.length } }
const HOGAR: Record<string, [string, string?]> = { padres: ['cuarto'], habitacion: ['cuarto', 'habitacion'], estudio: ['estudio'], piso: ['eixample', 'vigas'], eixample: ['eixample'], diagonal: ['moderno'], pedralbes: ['villa'] }
const FUERA: Record<string, { p: string; pal?: string; foto?: string; giro?: number; h?: number }> = { cadaques: { p: 'moderno', foto: 'simons_town_harbour', giro: .08 }, baqueira: { p: 'eixample', pal: 'vigas', foto: 'stierberg_sunrise' }, emporda: { p: 'villa', pal: 'masia', foto: 'hilly_terrain_01' }, menorca: { p: 'villa', pal: 'mar', foto: 'secluded_beach' }, madrid: { p: 'eixample', h: 27 }, lisboa: { p: 'moderno', foto: 'spiaggia_di_mondello', giro: -.43 }, paris: { p: 'eixample', pal: 'vigas', h: 25 }, londres: { p: 'eixample', h: 24 }, dubai: { p: 'moderno', foto: 'lakeside', giro: .22 }, nuevayork: { p: 'loft', pal: 'loft', h: 46 }, ibiza: { p: 'villa', pal: 'mar', foto: 'spiaggia_di_mondello', giro: -.44 }, como: { p: 'villa', foto: 'pizzo_pernice', giro: 0.337 } }
export const LOCAL: Record<string, string> = { coworking: 'coworking', estudio: 'oficina', planta: 'planta', sede: 'sede' }
/** Si tiene sitio propio por el que pasear. */
export const paseable = (e: Empresa) => viva(e) && (e.modelo === 'local' ? !!NEG[e.neg] : !!LOCAL[e.local])
/** Qué local le toca a cada negocio, y cómo viste quien atiende. */
const NEG: Record<string, [string, string?]> = { cafeteria: ['bar', 'negra'], restaurante: ['bar', 'camisa'], burger: ['bar', 'negra'], panaderia: ['bar', 'negra'], cocteleria: ['bar', 'chaleco'], heladeria: ['bar', 'basico'], peluqueria: ['salon', 'negra'], estetica: ['clinica', 'medico'], dental: ['clinica', 'medico'], fisio: ['clinica', 'medico'], veterinaria: ['clinica', 'medico'], gimnasio: ['gym', 'correr'], academia: ['aula'], guarderia: ['aula'], ropabarrio: ['ropa'], colmado: ['colmado', 'negra'], lavanderia: ['lavanderia', 'basico'] }
export const fotoLocal = (e: Empresa) => 'locales/' + (e.modelo === 'local' ? NEG[e.neg]?.[0] ?? 'bar' : e.local)
/** La calle que se ve desde el escaparate, según lo buena que sea. */
const CALLE: Record<string, { foto: string; cara: number; noche: string; caraN: number }> = { tranquila: { foto: 'palermo_sidewalk', cara: .02, noche: 'cobblestone_street_night', caraN: .67 }, barrio: { foto: 'palermo_sidewalk', cara: .36, noche: 'cobblestone_street_night', caraN: .67 }, comercial: { foto: 'piazza_bologni', cara: .68, noche: 'hansaplatz', caraN: .48 }, prime: { foto: 'palermo_square', cara: .52, noche: 'hansaplatz', caraN: .48 } }
export const rotulos = (e: Empresa): [string, string][] => carta(e).map(p => { const v = e.op.precios[p.id] as number; return [p.n, eur(v, v < 100 ? 2 : 0)] })
/** Dónde cae cada empresa en el mapa. */
export const lugar = (e: Empresa): [number, number] => { const c = distrito(e.distrito).c; return [c[0] + (H31(e.id + e.n) - .5) * 620, c[1] + (H31(e.n + e.id + 'y') - .5) * 620] }
const ALTO: Record<string, number> = { coworking: 31, estudio: 34, planta: 48, sede: 74 }
export function visita(S: Estado, d: Destino): Visita | null {
  const yo = { aspecto: { ...S.j.aspecto }, ropa: S.j.ropa }, noche = S.etapa === 4, T = tuyo(S)
  if (d.q === 'oficina') { const e = S.empresas.find(x => x.id === d.id); if (!e || !paseable(e)) return null
    if (e.modelo === 'local') { const [plano, uni] = NEG[e.neg], x = negocio(e.neg).x, a = Math.max(1, cabida(S, e).aforo), n = x.cuota ? e.op.clientes : e.op.vis, lleno = tiendas(S, e).length && n > .5 ? lim((n / a) ** .7 * 1.15, .12, 1) : 0; return { plano, titulo: e.n, clave: e.id, yo, noche, gente: e.plantilla.map(p => ({ cara: p.cara ?? caraNombre(p.n), ropa: /cocin|chef/.test(p.puesto) ? 'chef' : uni ?? ropaNombre(p.n, p.puesto, Math.floor(S.dia / 7)), nombre: p.n })), datos: { ...T, nombre: e.n, neg: e.neg, carta: rotulos(e), lleno, plantilla: e.plantilla.length, coches: [], relojes: [], joyas: [], lingotes: 0, fajos: 0 }, vista: CALLE[e.op.tiendas[0]?.calle] ?? CALLE.barrio } }
    const [x, y] = lugar(e), h = ALTO[e.local] ?? 34; return { plano: LOCAL[e.local], titulo: e.n, clave: e.id, yo, noche, gente: e.plantilla.map(p => ({ cara: p.cara ?? caraNombre(p.n), ropa: ropaNombre(p.n, p.puesto, Math.floor(S.dia / 7)), nombre: p.n })), datos: { ...T, nombre: e.n, decor: { ...e.decor }, plantilla: e.plantilla.length, coches: [] }, vista: { ciudad: [x, y, h, 1 + H31(e.id) * 2] } } }
  if (d.q === 'local') { const e = S.empresas.find(x => x.id === d.e), p = LOCAL[d.id ?? '']; if (!e || !p) return null; const [x, y] = lugar(e); return { plano: p, titulo: `Visita: ${LOCALES.find(l => l.id === d.id)!.n.toLowerCase()}`, clave: 'v' + d.id, yo, noche, gente: [], datos: { ...T, nombre: e.n, coches: [], relojes: [], joyas: [], lingotes: 0, fajos: 0 }, vista: { ciudad: [x, y, ALTO[d.id!], 1.4] } } }
  if (d.q === 'garaje') return { plano: 'garaje', titulo: 'Tu garaje', clave: 'garaje', yo, noche, gente: [], datos: T, vista: { foto: 'rolling_hills' } }
  if (d.q === 'fuera') { const c = CASAS.find(x => x.id === d.id), f = c && FUERA[c.id]; if (!c || !f) return null; const mia = S.casas?.some(x => x.id === c.id); return { plano: f.p, titulo: `${c.n}, ${c.l}`, clave: c.id, yo, noche, gente: [], datos: { ...T, ...(mia ? {} : { relojes: [], joyas: [], lingotes: 0, fajos: 0, prendas: 9 }), paleta: f.pal }, vista: f.foto ? { foto: f.foto, giro: f.giro } : { ciudad: [-160 + H31(c.id) * 500, 260 - H31(c.n) * 500, f.h ?? 27, 2.2] } } }
  const i = S.inmuebles.find(i => i.id === S.j.hogarPropio && S.j.hogar === 'propio'), h = HOGARES.find(h => h.id === (d.id ?? S.j.hogar)), id = d.id && d.id !== 'propio' ? d.id : i ? i.m2 > 200 ? 'pedralbes' : i.m2 > 110 ? 'eixample' : i.m2 > 55 ? 'piso' : 'estudio' : S.j.hogar, [plano, paleta] = HOGAR[id] ?? HOGAR.estudio, c = !d.id && i ? i.sol : distrito(h?.d ?? 'sm').c, mia = !d.id || d.id === S.j.hogar
  return { plano, titulo: !d.id && i ? i.dir : h?.n ?? 'Tu casa', clave: 'casa' + id, yo, noche, gente: [], datos: { ...T, ...(mia ? {} : { relojes: [], joyas: [], lingotes: 0, fajos: 0, prendas: 9 }), paleta }, vista: { ciudad: [c[0], c[1], plano === 'moderno' ? 72 : plano === 'villa' ? 38 : 30, id === 'pedralbes' ? 2.4 : 1.4] } }
}
