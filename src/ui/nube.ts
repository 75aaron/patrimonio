// Las mismas partidas en todos los aparatos. Cada uno guarda las suyas como siempre y, con un código común, las compara con las del servidor.
// Una partida solo se cambia por la de fuera si aquí no se ha tocado desde la última vez. Si se ha jugado en los dos sitios, se pregunta.
import { VERSION, avanzar, ponAlDia } from '../motor/motor.ts'
import type { Estado } from '../motor/tipos.ts'
import { patrimonio } from '../motor/valor.ts'
import { fechaTxt } from '../motor/base.ts'
import { J, borra, empieza, enlace, escribe, guarda, lee, listaPartidas, pinta, tostada, type Guardada } from './juego.ts'
const SERVIDOR: string = import.meta.env.VITE_NUBE ?? 'https://patrimonio-partidas.pendiente.workers.dev'
/** Mientras el servidor no exista, no se enseña ni se intenta nada de esto. */
export const HAY = !SERVIDOR.includes('pendiente')
interface Remota extends Guardada { rev: number; borrada: number }
/** Lo último que este aparato sabe de cada partida: número de versión del servidor, huella del contenido y cuándo se miró. */
interface Notas { codigo: string; b: Record<string, { rev: number; h: string; t: number }>; fuera: Record<string, number> }
export const N = { codigo: '', estado: '' as '' | 'bien' | 'sube' | 'sin' | 'mal' | 'llena' | 'vieja', cuando: 0 }
let E: Notas = { codigo: '', b: {}, fuera: {} }
const apunta = () => escribe('nube', JSON.stringify(E)), espera = (ms: number) => new Promise<void>(r => setTimeout(r, ms))
export const huella = (t: string) => { let a = 0xdeadbeef, b = 0x41c6ce57; for (let i = 0; i < t.length; i++) { const c = t.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677) } a = Math.imul(a ^ a >>> 16, 2246822507) ^ Math.imul(b ^ b >>> 13, 3266489909); b = Math.imul(b ^ b >>> 16, 2246822507) ^ Math.imul(a ^ a >>> 13, 3266489909); return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36) + '.' + t.length }
const mete = async (t: string) => { if (!('CompressionStream' in window)) return 'j' + t; const b = new Uint8Array(await new Response(new Blob([t]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer()); let s = ''; for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode(...b.subarray(i, i + 32768)); return 'g' + btoa(s) }
const saca = async (x: string) => x[0] === 'j' ? x.slice(1) : new Response(new Blob([Uint8Array.from(atob(x.slice(1)), c => c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip'))).text()
class Fallo extends Error { s: number; constructor(s: number) { super('servidor ' + s); this.s = s } }
const pide = (m: string, r: string, h: Record<string, string> = {}, body?: string, codigo = E.codigo) => fetch(SERVIDOR + r, { method: m, body, cache: 'no-store', headers: { ...(codigo && { authorization: 'Bearer ' + codigo }), ...h }, signal: AbortSignal.timeout(20e3) })
const abierta = () => J.S && J.fase === 'juego' ? 'p' + J.S.semilla : ''
const ficha = (S: Estado, id: string, t: number): Guardada => ({ id, n: S.j.n, dia: S.dia, etapa: S.etapa, v: Math.round(patrimonio(S)), t })
async function pon(g: Guardada, txt: string) { await escribe(g.id, txt); J.partidas = [g, ...J.partidas.filter(p => p.id !== g.id)].sort((a, b) => b.t - a.t); await escribe('indice', JSON.stringify(J.partidas)) }
/** Comprueba que lo que llega es una partida entera, de esta versión del juego y que el día avanza. */
function abre(txt: string, id: string) { const S = JSON.parse(txt) as Estado; if (S.v > VERSION) { N.estado = 'vieja'; return null } if (S.v !== VERSION || 'p' + S.semilla !== id) throw new Error('partida extraña'); ponAlDia(S); const p = structuredClone(S); avanzar(p); if (!Number.isFinite(patrimonio(p))) throw new Error('partida rota'); return S }
/** Copia una partida del servidor. Si es la que está abierta, se sigue desde ahí. `h` es lo que había aquí al decidirlo. */
async function baja(id: string, t: number, h?: string) {
  const q = await pide('GET', '/partidas/' + id); if (q.status === 404) return; if (!q.ok) throw new Fallo(q.status)
  const rev = Number(q.headers.get('x-rev')), txt = await saca(await q.text()), S = abre(txt, id); if (!S) return
  if (abierta() === id) {
    if (h !== undefined && huella(JSON.stringify(J.S)) !== h) { otra = true; return }
    const nav = J.nav; empieza(S); J.nav = nav.id ? { p: nav.p } : nav; tostada(`Seguimos donde lo dejaste en el otro aparato: ${fechaTxt(S.dia)}.`); const x = JSON.stringify(S); await pon(ficha(S, id, t), x); E.b[id] = { rev, h: huella(x), t }
  } else { await pon(ficha(S, id, t), txt); E.b[id] = { rev, h: huella(txt), t } }
  await apunta()
}
async function sube(g: Guardada, txt: string, base: number) {
  const q = await pide('PUT', '/partidas/' + g.id, { 'x-base': String(base), 'x-meta': encodeURIComponent(JSON.stringify({ n: g.n.slice(0, 60), dia: g.dia, etapa: g.etapa, v: g.v, t: g.t })) }, await mete(txt))
  if (q.ok) { E.b[g.id] = { rev: (await q.json()).rev, h: huella(txt), t: g.t }; await apunta() } else if (q.status === 409) otra = true; else if (q.status === 507 || q.status === 413) N.estado = 'llena'; else throw new Fallo(q.status)
}
async function repasa() {
  const q = await pide('GET', '/partidas'); if (!q.ok) throw new Fallo(q.status); const R = await q.json() as Remota[], nota = JSON.parse(await lee('nube') ?? 'null') as Notas | null; if (nota?.codigo === E.codigo) E = nota
  if (abierta()) await guarda(false); else await listaPartidas(); const ab = abierta()
  for (const id of new Set([...(ab ? [ab] : []), ...J.partidas.map(p => p.id), ...R.map(r => r.id), ...Object.keys(E.fuera)])) {
    const l = J.partidas.find(p => p.id === id), r = R.find(r => r.id === id), b = E.b[id]
    if (!l) {
      if (id in E.fuera) { const base = E.fuera[id]; if (r && !r.borrada) { const q = await pide('DELETE', '/partidas/' + id, { 'x-base': String(base) }); if (!q.ok && q.status !== 409 && q.status !== 404) throw new Fallo(q.status); if (q.status === 409) await baja(id, r.t) } delete E.fuera[id]; await apunta() }
      else if (r && !r.borrada) await baja(id, r.t); else delete E.b[id]
      continue
    }
    const t = l.t, mira = !b || b.t !== t || id === ab, txt = mira ? await lee(id) ?? '' : '', h = mira ? huella(txt) : b.h, tocada = !b || h !== b.h; if (mira && !txt) continue; if (b && !tocada) b.t = t
    if (r?.borrada) { if (b && !tocada && id !== ab) { await borra(id); J.partidas = J.partidas.filter(p => p.id !== id); await escribe('indice', JSON.stringify(J.partidas)); delete E.b[id]; await apunta() } else await sube(l, txt || await lee(id) || '', r.rev) }
    else if (!r) await sube(l, txt || await lee(id) || '', 0)
    else if (b && r.rev === b.rev) { if (tocada) await sube(l, txt, b.rev) }
    else if (b && !tocada) await baja(id, r.t, h)
    else if (!J.choque) {
      const q = await pide('GET', '/partidas/' + id); if (!q.ok) { otra = true; continue } const rev = Number(q.headers.get('x-rev')), suya = await saca(await q.text())
      if (huella(suya) === h) { E.b[id] = { rev, h, t }; await apunta() } else if (abre(suya, id)) J.choque = { id, aqui: l, alli: r, txt: suya, rev }
    }
  }
  await apunta()
}
let viva: Promise<void> | null = null, otra = false, vueltas = 0
/** Compara todo con el servidor. Nunca hay dos repasos a la vez, ni siquiera en dos pestañas. */
export function sincroniza(): Promise<void> {
  if (!E.codigo || J.choque) return Promise.resolve(); if (viva) { otra = true; return viva }
  const f = async () => { N.estado = 'sube'; pinta(); try { await repasa(); if (N.estado === 'sube') N.estado = 'bien'; N.cuando = Date.now() } catch (e) { const s = (e as Fallo).s; N.estado = s === 401 ? 'mal' : 'sin'; if (!s && !(e instanceof TypeError) && (e as Error).name !== 'TimeoutError') console.error(e) } pinta() }
  viva = (navigator.locks ? navigator.locks.request('patrimonio-nube', f) as Promise<void> : f()).finally(() => { viva = null; if (otra && N.estado !== 'sin' && vueltas < 4) { otra = false; vueltas++; return sincroniza() } otra = false; vueltas = 0 }); return viva
}
/* ---------- cuándo se sincroniza ---------- */
let tp: any = 0
const pronto = () => { if (E.codigo && !tp) tp = setTimeout(() => { tp = 0; sincroniza() }, Math.max(2500, 30e3 - (Date.now() - N.cuando))) }
enlace.guardada = () => { if (document.hidden) { clearTimeout(tp); tp = 0; sincroniza() } else pronto() }
enlace.antes = async () => { if (E.codigo && Date.now() - N.cuando > 8000) await Promise.race([sincroniza(), espera(3000)]) }
enlace.abierta = async (id, txt) => { const b = E.b[id]; if (b && b.h === huella(txt) && J.S) { b.h = huella(JSON.stringify(J.S)); await apunta() } }
enlace.borrada = async id => { if (!E.codigo) return; if (E.b[id]) E.fuera[id] = E.b[id].rev; delete E.b[id]; await apunta(); sincroniza() }
const vuelve = async () => { if (!E.codigo || document.hidden || Date.now() - N.cuando < 5000) return; J.espera = true; await Promise.race([sincroniza(), espera(3000)]); J.espera = false }
export async function arrancaNube() {
  Object.assign(window, { N }); if (!HAY) return
  try { const x = JSON.parse(await lee('nube') ?? 'null'); if (x?.codigo) { E = x; N.codigo = x.codigo } } catch { /* sin notas: como si no estuviera conectado */ }
  document.addEventListener('visibilitychange', vuelve); addEventListener('focus', () => { if (Date.now() - N.cuando > 20e3) vuelve() }); addEventListener('online', () => sincroniza())
  setInterval(() => { if (E.codigo && !document.hidden && Date.now() - N.cuando > 55e3) sincroniza() }, 20e3); sincroniza()
}
/* ---------- conectar y desconectar ---------- */
const LETRAS = /^[0-9A-HJKMNP-TV-Z]{12}$/
export const limpia = (t: string) => t.toUpperCase().replace(/O/g, '0').replace(/[IL]/g, '1').replace(/[^0-9A-Z]/g, '')
export const bonito = (c: string) => c.replace(/(.{4})(?=.)/g, '$1-')
async function une(codigo: string) { E = { codigo, b: {}, fuera: {} }; N.codigo = codigo; await apunta(); await sincroniza(); pinta() }
export async function activa() { try { const q = await pide('POST', '/casa', {}, undefined, ''); if (!q.ok) throw new Fallo(q.status); await une((await q.json()).codigo); tostada('Listo. Usa este código en tus otros aparatos.') } catch { tostada('No se ha podido conectar. Prueba dentro de un rato.', 'mal') } }
/** Devuelve el motivo si el código no vale. */
export async function conCodigo(t: string): Promise<string> {
  const c = limpia(t); if (!LETRAS.test(c)) return 'El código tiene 12 letras y números.'
  try { const q = await pide('GET', '/partidas', {}, undefined, c); if (q.status === 401) return 'Ese código no existe. Revisa si falta alguna letra.'; if (q.status === 429) return 'Demasiados intentos. Espera un minuto.'; if (!q.ok) throw 0 } catch { return 'No hay conexión. Prueba otra vez.' }
  await une(c); tostada('Aparato conectado. Tus partidas ya están aquí.'); return ''
}
export async function suelta() { E = { codigo: '', b: {}, fuera: {} }; N.codigo = ''; N.estado = ''; await borra('nube'); pinta() }
/** Se ha jugado la misma partida en dos sitios: se sigue con una y la otra se queda en la lista como copia. */
export async function elige(aqui: boolean) {
  const c = J.choque; if (!c) return; const ab = abierta() === c.id; if (ab) await guarda(false); const mia = await lee(c.id) ?? '', otraP = JSON.parse(aqui ? c.txt : mia) as Estado
  otraP.semilla = Math.floor(Math.random() * 2 ** 31); otraP.j.n = otraP.j.n.slice(0, 40) + ' (copia)'; await pon(ficha(otraP, 'p' + otraP.semilla, Date.now() - 1000), JSON.stringify(otraP))
  if (aqui) E.b[c.id] = { rev: c.rev, h: '', t: 0 }
  else { const S = ponAlDia(JSON.parse(c.txt) as Estado), x = JSON.stringify(S), t = Date.now(); if (ab) empieza(S); await pon(ficha(S, c.id, t), x); E.b[c.id] = { rev: c.rev, h: huella(x), t } }
  J.choque = null; await apunta(); pinta(); sincroniza()
}
