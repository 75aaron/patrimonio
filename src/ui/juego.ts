// Estado de la partida en pantalla, reloj y guardado.
import { conTodo, cuadra } from '../motor/servicio.ts'
import { useEffect, useState } from 'preact/hooks'
import type { Estado } from '../motor/tipos.ts'
import type { Mundo } from '../mundo/mundo.ts'
import type { Candidato } from '../motor/empresa.ts'
import { F } from './forma.ts'
import { VERSION, avanzar, ponAlDia } from '../motor/motor.ts'
import { patrimonio } from '../motor/valor.ts'
import { fechaTxt } from '../motor/base.ts'
import { donde, llegas } from '../motor/sitios.ts'
export type Panel = 'ciudad' | 'sitios' | 'empresas' | 'inmuebles' | 'inversiones' | 'banco' | 'vida' | 'noticias' | 'patrimonio' | 'menu' | 'hoy'
export interface Nav { p: Panel; id?: string; t?: string; c?: string }
export interface Guardada { id: string; n: string; dia: number; etapa: number; v: number; t: number }
export const J = {
  S: null as Estado | null, m: null as Mundo | null, fase: 'carga' as 'carga' | 'inicio' | 'nueva' | 'juego', av: 0, avT: '',
  vel: 0, ant: 1, nav: { p: 'ciudad' } as Nav, pestana: {} as Record<string, string>, /** Lo que sale en la esquina. */ avisos: [] as Av[], /** La decisión desplegada. */ dec: null as string | null, vistas: new Set<string>(), /** Decisiones que has dejado para luego. */ luego: new Set<string>(), /** Velocidad que llevaba el reloj cuando se paró solo a esperarte. */ freno: 0,
  cand: {} as Record<string, { d: number; l: Candidato[] }>, dentro: null as string | null, ancho: (() => { try { return !!localStorage.getItem('ancho') } catch { return false } })(), hoja: 'media' as 'baja' | 'media' | 'entera', mas: false, viaje: null as string | null, partidas: [] as Guardada[], error: '', llega: null as null | { S: Estado; ya: Guardada }, choque: null as null | { id: string; aqui: Guardada; alli: Guardada; txt: string; rev: number }, codigo: false, espera: false, version: false, nueva: null as any,
  /** Lo que te estás probando sin haberlo comprado. */ probar: null as null | string, /** El reloj o la joya que miras de cerca, tuya o no. */ prueba: null as null | string,
  /** Paseo en primera persona: dónde estás, cuánto falta por cargar y a qué panel vuelves. */ paseo: null as null | { q: string; id?: string; t: string; av: number; antes: Nav }, charla: null as null | { k: 'persona' | 'juntas'; n: number },
  /** Al volante: con qué, a dónde, cuánto falta por cargar y a qué panel vuelves. */ coche: null as null | { id: string; av: number; r: { k: 'sitio' | 'casa' | 'empresa' | 'piso'; id: string } | null; antes: Nav; vuelta: number }, sonido: true, /** Segundos que dura un día cuando va despacio. */ lento: (() => { try { return Math.max(4, +(localStorage.getItem('lento') ?? 0) || 12) } catch { return 12 } })(), /** Calidad de la imagen elegida en este aparato: 0 automática. */ calidad: (() => { try { return +(localStorage.getItem('calidad') ?? 0) as 0 | 1 | 2 | 3 } catch { return 0 } })(),
}
/** Un aviso de la esquina. ms: cuánto dura en pantalla (0, hasta que lo cierras). */
export interface Av { id: number; k: 'info' | 'ok' | 'mal' | 'auto' | 'res' | 'hora' | 'etapa' | 'fam' | 'cifra' | 'idea'; t: string; x?: string; e?: string; ic?: string; on?: () => void; ms: number; dat?: any }
let pintar = () => { }, pend = false
export const pinta = () => { if (pend) return; pend = true; requestAnimationFrame(() => { pend = false; pintar() }); setTimeout(() => { if (pend) { pend = false; pintar() } }, 60) }
export function usaJuego() { const [, f] = useState(0); useEffect(() => { pintar = () => f(n => n + 1); return () => { pintar = () => { } } }, []); return J }
/* ---------- guardar: carpeta del Mac dentro de la app, almacenamiento del navegador fuera ---------- */
export const mac = (window as any).webkit?.messageHandlers?.partidas
export const lee = async (k: string): Promise<string | null> => mac ? await mac.postMessage({ op: 'lee', k }) : localStorage.getItem('patrimonio.' + k) ?? await grande('get', k)
export const escribe = async (k: string, v: string) => { if (mac) await mac.postMessage({ op: 'escribe', k, v }); else try { localStorage.setItem('patrimonio.' + k, v); if (hayGrande) await grande('delete', k) } catch { await grande('put', k, v); localStorage.removeItem('patrimonio.' + k) } }
/** Cuando una partida ya no cabe en el almacén pequeño del navegador (Safari da 5 MB), pasa a este, que no tiene ese tope. */
let hayGrande = false
function grande(op: 'get' | 'put' | 'delete', k: string, v?: string): Promise<any> {
  return new Promise((bien, mal) => { let q: IDBOpenDBRequest; try { q = indexedDB.open('patrimonio', 1) } catch (e) { op === 'put' ? mal(e) : bien(null); return } q.onupgradeneeded = () => q.result.createObjectStore('partidas'); q.onerror = () => op === 'put' ? mal(q.error) : bien(null)
    q.onsuccess = () => { const t = q.result.transaction('partidas', op === 'get' ? 'readonly' : 'readwrite'), s = t.objectStore('partidas'), r = op === 'get' ? s.get(k) : op === 'put' ? s.put(v, k) : s.delete(k); t.oncomplete = () => { q.result.close(); if (op === 'put') hayGrande = true; bien(op === 'get' ? r.result ?? null : null) }; t.onerror = t.onabort = () => { q.result.close(); op === 'put' ? mal(t.error) : bien(null) } } })
}
/** Aquí se engancha la sincronización entre aparatos (nube.ts). */
export const enlace = { guardada: () => { }, antes: async () => { }, abierta: async (_id: string, _txt: string) => { }, borrada: async (_id: string) => { } }
export const borra = async (k: string) => { if (mac) await mac.postMessage({ op: 'borra', k }); else { localStorage.removeItem('patrimonio.' + k); await grande('delete', k) } }
export async function listaPartidas() { try { J.partidas = JSON.parse(await lee('indice') ?? '[]').sort((a: Guardada, b: Guardada) => b.t - a.t) } catch { J.partidas = [] } pinta() }
/** Lo que vales, para la lista de partidas. Si no se puede calcular, se guarda igual. */
const vale = (S: Estado) => { try { return Math.round(patrimonio(S)) || 0 } catch (e) { console.error(e); return J.partidas.find(p => p.id === 'p' + S.semilla)?.v ?? 0 } }
let guardando = Promise.resolve(), tg: any, pedido = false, ultima = Date.now()
export function guarda(avisa: unknown = true) {
  const S = J.S; if (!S || J.fase !== 'juego') return guardando; clearTimeout(tg); tg = 0; ultima = Date.now(); const idp = 'p' + S.semilla, txt = JSON.stringify(S), g: Guardada = { id: idp, n: S.j.n, dia: S.dia, etapa: S.etapa, v: vale(S), t: Date.now() }
  J.partidas = [g, ...J.partidas.filter(p => p.id !== idp)]; const ind = JSON.stringify(J.partidas)
  if (!pedido && !mac) { pedido = true; navigator.storage?.persist?.().catch(() => { }) }
  guardando = guardando.then(async () => { await escribe(idp, txt); await escribe('indice', ind); if (avisa) enlace.guardada() }).catch(e => { console.error(e); tostada('No se ha podido guardar la partida.', 'mal') }); return guardando
}
const guardaPronto = () => { tg ||= setTimeout(guarda, 1500) }
let abriendo = false
export async function abrePartida(id: string) {
  if (abriendo) return; abriendo = true; if (J.S && J.fase === 'juego') await guarda(); const a = setTimeout(() => tostada('Mirando si has jugado en otro aparato.'), 500)
  try { await enlace.antes(); clearTimeout(a); const txt = await lee(id), S = JSON.parse(txt ?? 'null') as Estado | null; if (!S || S.v !== VERSION) throw 0; empieza(ponAlDia(S)); enlace.abierta(id, txt!) } catch { tostada('Esa partida no se puede abrir.', 'mal') } finally { clearTimeout(a); abriendo = false }
}
export async function borraPartida(id: string) { await borra(id); J.partidas = J.partidas.filter(p => p.id !== id); await escribe('indice', JSON.stringify(J.partidas)); if (J.S && 'p' + J.S.semilla === id) sal(false); pinta(); await enlace.borrada(id) }
export function empieza(S: Estado) { J.S = S; J.fase = 'juego'; J.vel = 0; J.ant = 1; J.nav = { p: 'ciudad' }; J.pestana = {}; J.dec = null; J.avisos = []; J.luego = new Set(); J.freno = 0; J.cand = {}; J.dentro = J.viaje = null; if (J.paseo) J.m?.dejaPasear(); if (J.coche) J.m?.deja(); J.paseo = J.coche = J.charla = J.probar = J.prueba = null; J.vistas = new Set(S.decisiones.map(d => d.id)); S.aviso = []; S.mundo.portada = undefined; J.m?.etapa(S.etapa); if (F.f === 'alto') { const [x, y] = donde(S); J.m?.vuela({ x, z: -y, d: 2300, pol: .98 }) } pinta() }
export function sal(guardar = true) { if (guardar) guarda(); if (J.paseo) J.m?.dejaPasear(); if (J.coche) J.m?.deja(); J.paseo = J.coche = J.charla = null; J.S = null; J.fase = 'inicio'; J.vel = 0; J.nav = { p: 'ciudad' }; J.m?.etapa(0); J.m?.sale(); pinta() }
/* ---------- llevar la partida de un aparato a otro ---------- */
/** Saca la partida abierta en un archivo: en el móvil con el menú de compartir, en el Mac eligiendo dónde. */
export async function llevate() {
  const S = J.S; if (!S) return; guarda(); const txt = JSON.stringify({ juego: 'patrimonio', S }), n = `Patrimonio - ${S.j.n.replace(/[^\p{L}\p{N} ]/gu, '')} - ${fechaTxt(S.dia)}.json`
  try {
    if (mac) { if (await mac.postMessage({ op: 'saca', k: 'partida', v: txt, n })) tostada('Partida guardada en un archivo.'); return }
    const f = new File([txt], n, { type: 'application/json' }); if (F.tactil && navigator.canShare?.({ files: [f] })) { await navigator.share({ files: [f] }); return }
    const u = URL.createObjectURL(f), a = document.createElement('a'); a.href = u; a.download = n; a.click(); setTimeout(() => URL.revokeObjectURL(u), 9000); tostada('La tienes en Descargas.')
  } catch (e) { if ((e as Error)?.name !== 'AbortError') { console.error(e); tostada('No se ha podido sacar la partida.', 'mal') } }
}
/** Abre una partida traída en un archivo, después de comprobar que está entera y que el día avanza. */
export async function trae(f: File | undefined) {
  if (!f) return; try {
    if (f.size > 2e7) throw 0; const o = JSON.parse(await f.text()), S = (o?.S ?? o) as Estado; if (S?.v !== VERSION || !/^[\w-]{1,40}$/.test(String(S.semilla)) || typeof S.j?.n !== 'string' || !Array.isArray(S.bolsa?.p)) throw 0
    ponAlDia(S); const p = structuredClone(S); avanzar(p); if (!Number.isFinite(patrimonio(p))) throw 0
    const ya = J.partidas.find(p => p.id === 'p' + S.semilla); if (ya && ya.dia !== S.dia) { J.llega = { S, ya }; pinta() } else instala(S)
  } catch (e) { console.warn(e); tostada('Ese archivo no es una partida de Patrimonio.', 'mal') }
}
export function instala(S: Estado) { J.llega = null; empieza(S); guarda(); tostada(`Aquí sigue ${S.j.n}, el ${fechaTxt(S.dia)}.`) }
/* ---------- avisos ---------- */
let nt = 0
export const cierraAviso = (id: number) => { J.avisos = J.avisos.filter(x => x.id !== id); pinta() }
/** Saca un aviso en la esquina. Los iguales se juntan y los más viejos dejan sitio. */
export function avisa(a: Omit<Av, 'id'>) { const id = ++nt, L = J.avisos.filter(x => x.t !== a.t || x.x !== a.x), sobra = L.filter(x => x.k !== 'hora' && x.k !== 'etapa'); if (sobra.length > 3) L.splice(L.indexOf(sobra[0]), 1); J.avisos = [...L, { ...a, id }]; if (a.ms) setTimeout(() => cierraAviso(id), a.ms); pinta() }
export function tostada(t: string, k?: string) { avisa({ k: k === 'mal' ? 'mal' : 'ok', t, ms: k === 'mal' ? 6000 : 4200 }) }
/** Pasa a la esquina lo que el motor ha dejado apuntado. */
function saca(S: Estado) {
  /* lo que ha decidido tu gente va junto en un solo aviso, aunque pase en días seguidos */
  const L = S.aviso.filter(a => a.k === 'auto'); if (L.length) { S.aviso = S.aviso.filter(a => a.k !== 'auto'); const v = J.avisos.find(a => a.k === 'auto'), T = [...(v?.dat ?? []), ...L]; if (v) J.avisos = J.avisos.filter(a => a !== v); avisa({ k: 'auto', t: T.length > 1 ? `Tu gente ha decidido ${T.length} cosas` : L[0].t, x: T.length > 1 ? T.slice(-3).map(a => a.t).join(' · ') : L[0].x, e: T.length > 1 ? undefined : L[0].e, dat: T, ms: 9000 }) }
  for (const a of S.aviso) if (a.t === 'etapa') avisa({ k: 'etapa', t: 'etapa', dat: S.etapa, ms: 16000 }); else avisa({ k: (a.k as Av['k']) ?? 'info', t: a.t, x: a.x, e: a.e, ...(a.k === 'cifra' ? { dat: a.n } : {}), ms: a.k === 'fam' ? 12000 : a.k === 'cifra' || a.k === 'idea' ? 14000 : 5200 }); S.aviso = []; if (S.mundo.portada) { avisa({ k: 'hora', t: S.mundo.portada.t, dat: S.mundo.portada, ms: 18000 }); S.mundo.portada = undefined }
}
/** Si el reloj se había parado solo a esperar tu respuesta, sigue. */
export function sigueReloj() { if (J.freno && !J.vel) { J.vel = J.freno; J.freno = 0 } }
/** Ejecuta una acción del jugador. Si devuelve un texto es el motivo por el que no se puede. */
export function haz(f: (S: Estado) => any, bien?: string) { const S = J.S; if (!S) return false; const falla = (r: any) => r === false || typeof r === 'string' && r !== ''; let r = f(S); if (falla(r)) r = conTodo(S, f, falla) ?? r; const mal = falla(r); if (!mal) cuadra(S, false); if (mal) tostada(typeof r === 'string' ? r : 'Ahora mismo no se puede.', 'mal'); else if (bien) tostada(bien); if (S.aviso.length) saca(S); guardaPronto(); pinta(); return !mal }
export const va = (n: Nav) => { if (n.p !== 'sitios' || n.id !== J.dentro) J.dentro = null; J.viaje = null; J.nav = n; J.probar = J.prueba = null; J.mas = false; if (n.p === 'ciudad') J.hoja = 'media'; pinta() }
/** Vas a un sitio: la cámara vuela por la ciudad y al llegar entras. */
export function ir(id: string) { const S = J.S; if (!S || J.viaje) return; llegas(S, id); J.dentro = null; J.nav = { p: 'sitios', id }; J.viaje = id; pinta(); setTimeout(() => { if (J.viaje !== id) return; J.viaje = null; J.dentro = id; guardaPronto(); pinta() }, 1450) }
export const pest = (k: string, v: string) => { J.pestana[k] = v; J.probar = J.prueba = null; pinta() }
export const velocidad = (v: number) => { if (v) J.ant = v; J.vel = v; J.freno = 0; if (!v) guardaPronto(); pinta() }
/* ---------- reloj ---------- */
/** 1 normal, 2 rápido, 3 muy rápido, 4 despacio. */
const MS = (v: number) => v === 4 ? J.lento * 1000 : [0, 1900, 650, 170][v]
/** Qué parte del día ha pasado ya. */
let parte = 0
/** La hora de hoy, para cuando el día va despacio. */
export const horaHoy = () => { const m = Math.floor(parte * 288) * 5; return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}` }
export const parado = () => !!(J.choque || J.llega || J.codigo || J.espera || J.charla || J.paseo && J.paseo.av < 1 || J.coche || J.S?.fam?.fin)
function dia() {
  // Se avanza sobre una copia: si algo falla a medias, el día no cuenta y la partida se queda como estaba.
  let S = J.S!; const antes = structuredClone(S)
  try { avanzar(S) } catch (e) {
    console.error(e)
    // segundo intento, pieza a pieza: lo que falle se salta y el día pasa igualmente
    try { S = ponAlDia(structuredClone(antes)); avanzar(S, true); patrimonio(S); J.S = S } catch (e) { console.error(e); J.S = antes; J.vel = 0; tostada('Algo ha fallado al avanzar el día. Tu partida sigue como estaba.', 'mal'); return }
  }
  saca(S); if (J.dec && !S.decisiones.some(d => d.id === J.dec)) { J.dec = null; J.freno = 0 }
  const para = S.auto?.para ?? 1, frena = (id: string) => { J.freno = J.vel || J.freno; J.vel = 0; J.luego.delete(id); if (!J.paseo) J.dec = id }
  for (const d of S.decisiones) if (!J.vistas.has(d.id)) { J.vistas.add(d.id); if (!J.dec && !J.paseo && F.f !== 'alto') J.dec = d.id; if (para === 2) frena(d.id) }
  const u = para ? S.decisiones.find(d => d.vence - S.dia <= 1 && !J.vistas.has('u' + d.id)) : undefined; if (u) { J.vistas.add('u' + u.id); frena(u.id) }
  if (S.dia % 28 === 0 || Date.now() - ultima > 45e3) guarda(); if (J.nav.id && J.nav.p === 'inmuebles' && !S.ops.some(o => o.id === J.nav.id) && !S.inmuebles.some(o => o.id === J.nav.id)) J.nav = { p: 'inmuebles' }
  pinta()
}
export function reloj() {
  let t = performance.now(), hora = ''; const paso = () => { const v = J.fase === 'juego' && !document.hidden && !parado() ? J.vel : 0, a = performance.now(); if (v) { parte += Math.min(a - t, 400) / MS(v); if (parte >= 1) { parte = 0; try { dia() } catch (e) { console.error(e) } } if (v === 4) { const h = horaHoy(); if (h !== hora) { hora = h; const n = document.getElementById('hora'); if (n) n.textContent = h } } } if (J.m) J.m.corre = v > 0 || J.fase !== 'juego'; t = performance.now(); setTimeout(paso, v ? Math.min(100, MS(v) / 4) : 160) }; paso()
  addEventListener('keydown', e => { if (J.fase !== 'juego' || (e.target as HTMLElement)?.closest?.('input,select,textarea') || e.metaKey || e.ctrlKey || J.coche) return
    if (e.code === 'Space') { e.preventDefault(); if (!parado()) velocidad(J.vel ? 0 : J.ant) } else if (/^[1234]$/.test(e.key)) velocidad([4, 1, 2, 3][+e.key - 1]); else if (e.key === 'Escape' && !J.paseo && !J.coche && !parado()) va(J.dentro ? { p: 'sitios' } : { p: 'ciudad' }) })
  document.addEventListener('visibilitychange', () => { if (document.hidden) guarda() }); addEventListener('pagehide', guarda); (window as any).guardaYa = guarda; Object.assign(window, { va, ir, pest, pinta, avisa, tostada })
}
