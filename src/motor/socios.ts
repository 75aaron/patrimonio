// Socios: quien pone el dinero que te falta, o quien trabaja contigo sin cobrar a cambio de una parte.
import type { Empresa, Estado } from './tipos.ts'
import { eur, lim, nota, prob } from './base.ts'
import { NOMBRES } from './empresa.ts'
import { caraNombre } from '../datos/caras.ts'
import { negocio } from '../datos/negocios.ts'
import { valorEmpresa } from './valor.ts'
export interface Propuesta { n: string; tipo: 'dinero' | 'trabajo'; puesto: string; pone: number; horas: number; prod: number; pide: number; quien: string; frase: string; cara: string }
/** Azar propio y estable: la misma quincena enseña a las mismas personas y mirar no cambia la partida. */
const dado = (s: number) => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
const hash = (t: string) => { let h = 2166136261; for (const c of t) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h }
const QUIEN = { dinero: ['Familia', 'Amistad con ahorros', 'Antigua jefa o jefe', 'Inversor particular', 'Empresa del sector'], trabajo: ['De tu clase', 'Trabajasteis en la misma empresa', 'De un encuentro en Barcelona Activa', 'Amistad de toda la vida', 'Viene de una startup que cerró'] }
const FRASE: Record<string, string[]> = {
  programador: ['Programa bien y no le gusta vender.', 'Ha lanzado dos apps por su cuenta.', 'Aprende rápido, le falta experiencia.'],
  marketing: ['Sabe hacer vídeos que la gente mira.', 'Llevaba los anuncios de otra marca.', 'Mucha idea y poca constancia.'],
  comercial: ['Conoce a media ciudad.', 'Vende sin parecer que vende.', 'Quiere un proyecto propio.'],
  oficial: ['Lleva quince años en obra.', 'Tiene herramienta y clientes propios.', 'Trabaja rápido y bien.'],
  dinero: ['No quiere trabajar en el negocio, solo ver las cuentas.', 'Pide opinar en las decisiones grandes.', 'Tiene paciencia si le explicas las cosas.', 'Ya ha perdido dinero en otro negocio y pregunta mucho.'],
}
/** Lo máximo que alguien pondría contigo: depende de a quién conoces y de lo que has demostrado. */
export const maxSocio = (S: Estado) => 9000 * Math.exp(S.j.red / 38 + Math.max(0, S.j.prestigio - 14) / 22) * S.macro.precios
export function buscaSocios(S: Estado, negId: string, falta = 0, tuyo = 0): Propuesta[] {
  const n = negocio(negId), r = dado(hash(`${S.semilla}|${negId}|${Math.floor(S.dia / 14)}`)), out: Omit<Propuesta, 'cara'>[] = [], de = <T,>(l: T[]) => l[Math.floor(r() * l.length)], usados = new Set<string>()
  const nom = () => { let q = de(NOMBRES); while (usados.has(q)) q = de(NOMBRES); usados.add(q); return q }
  if (n.cero) { const p = n.modelo === 'saas' ? ['programador', 'comercial', 'marketing'] : n.modelo === 'servicios' ? [n.x.puesto, 'comercial', n.x.puesto] : ['marketing', 'comercial', 'marketing']
    for (const puesto of p) { const horas = de([12, 18, 25, 38]), prod = lim(.84 + S.j.red / 260 + (r() + r() - 1) * .42, .4, 1.5), pide = lim((.5 - S.j.red / 420 - S.j.prestigio / 330) * (.62 + .28 * prod + horas / 170), .12, .5); out.push({ n: nom(), tipo: 'trabajo', puesto, pone: 0, horas, prod, pide: Math.round(pide * 100) / 100, quien: de(QUIEN.trabajo), frase: de(FRASE[puesto] ?? FRASE.comercial) }) } }
  if (falta > 0) { const max = maxSocio(S); for (let i = 0; i < 3; i++) { const pone = Math.ceil(falta * (1 + i * .12) / 100) * 100; if (pone > max * (.75 + r() * .5)) continue; const obra = 9000 + S.j.hab[n.hab] * 190 + Math.max(0, S.j.prestigio - 14) * 700, pide = lim(pone / (pone + tuyo + obra) * (.92 + r() * .3), .08, .8); out.push({ n: nom(), tipo: 'dinero', puesto: '', pone, horas: 0, prod: 0, pide: Math.round(pide * 100) / 100, quien: de(QUIEN.dinero), frase: de(FRASE.dinero) }) } }
  const caras: string[] = []; return out.map(p => { const cara = caraNombre(p.n, [S.j.aspecto.cara, ...caras]); caras.push(cara); return { ...p, cara } }).filter(p => S.dia - (S.vistos['no' + p.n] ?? -99) > 60)
}
/** Qué tal se tomará una contraoferta (0 a 1). */
export const acepta = (S: Estado, p: Propuesta, q: number) => lim(1.02 - (p.pide - q) / (p.pide * .5) * (1.25 - S.j.hab.ventas / 200), 0, 1)
export function negocia(S: Estado, p: Propuesta, q: number) { if (q >= p.pide || prob(S, acepta(S, p, q))) return true; S.vistos['no' + p.n] = S.dia; nota(S, 'tuyo', `${p.n} no acepta`, `Le ofrecías el ${Math.round(q * 100)} % y pedía el ${Math.round(p.pide * 100)} %.`); return false }
/** Entra alguien a trabajar a cambio de una parte. Firmáis cuatro años de permanencia: si se va antes, devuelve lo que no se ha ganado. */
export function entraSocio(S: Estado, e: Empresa, p: Propuesta, q: number) {
  for (const s of e.socios) s.pct *= 1 - q; for (const m of e.plantilla) if (m.socio) m.socio *= 1 - q; e.pct *= 1 - q; e.socios.push({ n: p.n, pct: q })
  if (p.tipo === 'trabajo') e.plantilla.push({ id: ++S.cont, n: p.n, puesto: p.puesto, sueldo: 0, prod: p.prod * p.horas / 38, animo: 82, desde: S.dia, sabido: false, socio: q, cara: p.cara }); else e.caja += p.pone
  nota(S, 'tuyo', `${p.n} entra en ${e.n} con el ${Math.round(q * 100)} %`, p.tipo === 'dinero' ? `Pone ${eur(p.pone)}.` : `Trabajará unas ${p.horas} horas a la semana sin sueldo.`)
}
/** Cada mes: ¿sigue mereciendo la pena para quien trabaja gratis? */
export function mesSocio(S: Estado, e: Empresa, p: Empresa['plantilla'][number]) {
  const u = e.meses.slice(-4), ben = u.length ? u.reduce((a, m) => a + m.neto, 0) / u.length : 0, meses = (S.dia - p.desde) / 30.4
  p.animo += (lim(70 + lim(ben / 90, -14, 24) - Math.max(0, meses - 8) * (ben < 400 ? 2.4 : 0) + (e.pct < .55 ? 4 : 0), 5, 96) - p.animo) * .22
  if (!prob(S, p.animo < 40 ? .13 : p.animo < 55 ? .035 : .004)) return
  const q = p.socio!, gana = q * lim(meses / 48, 0, 1) * (meses < 12 ? 0 : 1), s = e.socios.find(s => s.n === p.n); e.pct += q - gana; if (s) { s.pct = gana; if (!gana) e.socios = e.socios.filter(x => x !== s) }
  e.plantilla = e.plantilla.filter(x => x !== p); nota(S, 'mal', `${p.n} deja ${e.n}`, gana ? `Se queda con el ${Math.round(gana * 100)} % que ya se había ganado.` : 'No había cumplido el primer año: recuperas toda su parte.'); S.aviso.push({ t: `Tu socio en ${e.n} se va`, d: S.dia })
}
export const precioParte = (S: Estado, e: Empresa, q: number) => Math.max(600, Math.round(valorEmpresa(S, e) * q * 1.1 / 50) * 50)
export function comprarParte(S: Estado, e: Empresa, n: string): string | true {
  const s = e.socios.find(s => s.n === n); if (!s) return 'Ya no es parte de la empresa.'; const c = precioParte(S, e, s.pct); if (S.j.efectivo < c) return `Faltan ${eur(c - S.j.efectivo)} en tu cuenta.`
  S.j.efectivo -= c; e.pct += s.pct; e.socios = e.socios.filter(x => x !== s); e.plantilla = e.plantilla.filter(p => !(p.socio && p.n === n)); nota(S, 'tuyo', `Compras la parte de ${n} en ${e.n}`, `Le pagas ${eur(c)}.`); return true
}

