// Estado de la partida en pantalla, reloj y guardado.
import { useEffect, useState } from 'preact/hooks'
import type { Estado } from '../motor/tipos.ts'
import type { Mundo } from '../mundo/mundo.ts'
import type { Candidato } from '../motor/empresa.ts'
import { VERSION, avanzar, ponAlDia } from '../motor/motor.ts'
import { patrimonio } from '../motor/valor.ts'
import { llegas } from '../motor/sitios.ts'
export type Panel = 'ciudad' | 'sitios' | 'empresas' | 'inmuebles' | 'inversiones' | 'banco' | 'vida' | 'noticias' | 'patrimonio' | 'menu'
export interface Nav { p: Panel; id?: string; t?: string; c?: string }
export interface Guardada { id: string; n: string; dia: number; etapa: number; v: number; t: number }
export const J = {
  S: null as Estado | null, m: null as Mundo | null, fase: 'carga' as 'carga' | 'inicio' | 'nueva' | 'juego', av: 0, avT: '',
  vel: 0, ant: 1, nav: { p: 'ciudad' } as Nav, pestana: {} as Record<string, string>, tostadas: [] as { id: number; t: string; k?: string }[], dec: null as string | null, vistas: new Set<string>(), res: null as null | { t: string; x: string }, subida: null as number | null,
  cand: {} as Record<string, { d: number; l: Candidato[] }>, dentro: null as string | null, viaje: null as string | null, partidas: [] as Guardada[], error: '', nueva: null as any,
}
let pintar = () => { }, pend = false
export const pinta = () => { if (pend) return; pend = true; requestAnimationFrame(() => { pend = false; pintar() }); setTimeout(() => { if (pend) { pend = false; pintar() } }, 60) }
export function usaJuego() { const [, f] = useState(0); useEffect(() => { pintar = () => f(n => n + 1); return () => { pintar = () => { } } }, []); return J }
/* ---------- guardar: carpeta del Mac dentro de la app, almacenamiento del navegador fuera ---------- */
const mac = (window as any).webkit?.messageHandlers?.partidas
const lee = async (k: string): Promise<string | null> => mac ? await mac.postMessage({ op: 'lee', k }) : localStorage.getItem('patrimonio.' + k)
const escribe = async (k: string, v: string) => { if (mac) await mac.postMessage({ op: 'escribe', k, v }); else localStorage.setItem('patrimonio.' + k, v) }
const borra = async (k: string) => { if (mac) await mac.postMessage({ op: 'borra', k }); else localStorage.removeItem('patrimonio.' + k) }
export async function listaPartidas() { try { J.partidas = JSON.parse(await lee('indice') ?? '[]').sort((a: Guardada, b: Guardada) => b.t - a.t) } catch { J.partidas = [] } pinta() }
let guardando = Promise.resolve(), tg: any
export function guarda() {
  const S = J.S; if (!S || J.fase !== 'juego') return guardando; clearTimeout(tg); tg = 0; const idp = 'p' + S.semilla, txt = JSON.stringify(S), g: Guardada = { id: idp, n: S.j.n, dia: S.dia, etapa: S.etapa, v: Math.round(patrimonio(S)), t: Date.now() }
  J.partidas = [g, ...J.partidas.filter(p => p.id !== idp)]; const ind = JSON.stringify(J.partidas)
  guardando = guardando.then(async () => { await escribe(idp, txt); await escribe('indice', ind) }).catch(e => { console.error(e); tostada('No se ha podido guardar la partida.', 'mal') }); return guardando
}
const guardaPronto = () => { tg ||= setTimeout(guarda, 1500) }
export async function abrePartida(id: string) { try { const S = JSON.parse(await lee(id) ?? 'null') as Estado | null; if (!S || S.v !== VERSION) throw 0; empieza(ponAlDia(S)) } catch { tostada('Esa partida no se puede abrir.', 'mal') } }
export async function borraPartida(id: string) { await borra(id); J.partidas = J.partidas.filter(p => p.id !== id); await escribe('indice', JSON.stringify(J.partidas)); if (J.S && 'p' + J.S.semilla === id) sal(false); pinta() }
export function empieza(S: Estado) { J.S = S; J.fase = 'juego'; J.vel = 0; J.ant = 1; J.nav = { p: 'ciudad' }; J.pestana = {}; J.dec = null; J.res = null; J.subida = null; J.cand = {}; J.dentro = J.viaje = null; J.vistas = new Set(S.decisiones.map(d => d.id)); S.aviso = []; J.m?.etapa(S.etapa); pinta() }
export function sal(guardar = true) { if (guardar) guarda(); J.S = null; J.fase = 'inicio'; J.vel = 0; J.nav = { p: 'ciudad' }; J.m?.etapa(0); J.m?.sale(); pinta() }
/* ---------- avisos ---------- */
let nt = 0
export function tostada(t: string, k?: string) { const id = ++nt; J.tostadas = [...J.tostadas.slice(-2), { id, t, k }]; setTimeout(() => { J.tostadas = J.tostadas.filter(x => x.id !== id); pinta() }, 4200); pinta() }
/** Ejecuta una acción del jugador. Si devuelve un texto es el motivo por el que no se puede. */
export function haz(f: (S: Estado) => any, bien?: string) { const S = J.S; if (!S) return false; const r = f(S); const mal = r === false || typeof r === 'string' && r !== ''; if (mal) tostada(typeof r === 'string' ? r : 'Ahora mismo no se puede.', 'mal'); else if (bien) tostada(bien); guardaPronto(); pinta(); return !mal }
export const va = (n: Nav) => { if (n.p !== 'sitios' || n.id !== J.dentro) J.dentro = null; J.viaje = null; J.nav = n; pinta() }
/** Vas a un sitio: la cámara vuela por la ciudad y al llegar entras. */
export function ir(id: string) { const S = J.S; if (!S || J.viaje) return; llegas(S, id); J.dentro = null; J.nav = { p: 'sitios', id }; J.viaje = id; pinta(); setTimeout(() => { if (J.viaje !== id) return; J.viaje = null; J.dentro = id; guardaPronto(); pinta() }, 1450) }
export const pest = (k: string, v: string) => { J.pestana[k] = v; pinta() }
export const velocidad = (v: number) => { if (v) J.ant = v; J.vel = v; if (!v) guardaPronto(); pinta() }
/* ---------- reloj ---------- */
const MS = [0, 1900, 650, 170]
export const parado = () => !!(J.dec || J.res || J.subida !== null || J.S?.mundo.portada)
function dia() {
  // Se avanza sobre una copia: si algo falla a medias, el día no cuenta y la partida se queda como estaba.
  let S = J.S!; const antes = structuredClone(S)
  try { avanzar(S) } catch (e) {
    console.error(e)
    try { S = ponAlDia(structuredClone(antes)); avanzar(S); J.S = S } catch (e) { console.error(e); J.S = antes; J.vel = 0; tostada('Algo ha fallado al avanzar el día. Tu partida sigue como estaba.', 'mal'); return }
  }
  for (const a of S.aviso) if (a.t === 'etapa') J.subida = S.etapa; else tostada(a.t); S.aviso = []
  const d = S.decisiones.find(d => !J.vistas.has(d.id)); if (d) { J.vistas.add(d.id); J.dec = d.id } if (J.dec && !S.decisiones.some(d => d.id === J.dec)) J.dec = null
  if (S.dia % 28 === 0) guarda(); if (J.nav.id && J.nav.p === 'inmuebles' && !S.ops.some(o => o.id === J.nav.id) && !S.inmuebles.some(o => o.id === J.nav.id)) J.nav = { p: 'inmuebles' }
  pinta()
}
export function reloj() {
  const paso = () => { const v = J.fase === 'juego' && !document.hidden && !parado() ? J.vel : 0; if (v) dia(); if (J.m) J.m.corre = v > 0 || J.fase !== 'juego'; setTimeout(paso, v ? MS[v] : 160) }; paso()
  addEventListener('keydown', e => { if (J.fase !== 'juego' || (e.target as HTMLElement)?.closest?.('input,select,textarea') || e.metaKey || e.ctrlKey) return
    if (e.code === 'Space') { e.preventDefault(); if (!parado()) velocidad(J.vel ? 0 : J.ant) } else if (/^[123]$/.test(e.key)) velocidad(+e.key); else if (e.key === 'Escape' && !parado()) va(J.dentro ? { p: 'sitios' } : { p: 'ciudad' }) })
  document.addEventListener('visibilitychange', () => { if (document.hidden) guarda() }); addEventListener('pagehide', guarda); (window as any).guardaYa = guarda; Object.assign(window, { va, ir, pest, pinta })
}
