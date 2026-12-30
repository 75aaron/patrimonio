// Lo que se ha decidido sin ti: quién lo hizo, qué ha pasado y cómo volver atrás o cambiarlo.
import { useEffect, useRef, useState } from 'preact/hooks'
import type { Estado } from '../motor/tipos.ts'
import { empresaDe, eur, fechaTxt } from '../motor/base.ts'
import { EVENTOS } from '../motor/eventos.ts'
import { autoDe, cambia, esSerio, otras, ponRegla, type Regla } from '../motor/reglas.ts'
import { CAMBIA, cuentaVuelta, deshaz, pegaVuelta, type Huella } from '../motor/deshacer.ts'
import { AVISO, GRUPOS_A } from '../datos/avisos.ts'
import { J, avisa, haz, va } from './juego.ts'
import { B, Vacio } from './piezas.tsx'
import { I, Logo } from './iconos.tsx'
const min = (s: string) => s ? s[0].toLowerCase() + s.slice(1) : s, /* los nombres propios se quedan con su mayúscula */ minF = (x: string) => /^(Vuelven?|Salen|El|Los|Las|Os|Se|Todo) /.test(x) ? min(x) : x, frase = (l: string[]) => l.map((x, i) => i ? minF(x) : x).join(', ')
export const huellaDe = (S: Estado, id?: number) => id === undefined ? undefined : S.huellas?.find(h => h.id === id)
/** Abre la lista de decisiones por una en concreto. */
export const abre = (id?: number) => { J.pestana.hoy = 'dec'; J.pestana.dec = 'todo'; if (id) J.pestana.hu = String(id); va({ p: 'hoy' }) }
/** Vuelve atrás y cuenta en la esquina qué ha pasado. */
export const vuelve = (id: number) => haz(S => { const h = huellaDe(S, id); if (!h) return 'Ya no se puede deshacer.'; const c = cuentaVuelta(S, h), r = deshaz(S, id); if (r !== true) return r; avisa({ k: 'res', t: `Deshecho: ${min(h.t)}`, x: c.length ? `${frase(c)}.` : 'Todo vuelve a como estaba.', e: h.e, ms: 6000 }); return true })
/** Qué se contesta la próxima vez que pase algo así. */
export function Fija({ S, k }: { S: Estado; k: string }) {
  const A = autoDe(S), R = A.r[k], E = EVENTOS[k], pide = A.modo === 0 || A.modo === 1 && esSerio(k)
  return <select class={`campo ${R ? 'fija' : ''}`} aria-label={AVISO[k]?.n} value={R ? String(R.o) : ''} onChange={e => { const v = (e.currentTarget as HTMLSelectElement).value; haz(S => ponRegla(S, k, v === '' ? null : v === 'mejor' || v === 'pregunta' ? v : +v as Regla['o'])) }}><option value="">Lo normal: {pide ? 'te preguntan' : 'decide tu gente'}</option><option value="pregunta">Preguntarme siempre</option><option value="mejor">Que decida mi gente</option>{E.op.map((o, i) => <option value={i}>Siempre: {min(o.t)}</option>)}</select>
}
/** Botón pequeño para volver atrás desde cualquier lista. Antes de hacerlo dice qué pasará. */
export function Vuelta({ S, id }: { S: Estado; id?: number }) {
  const [a, s] = useState(false), h = huellaDe(S, id); if (!h) return null; if (h.des !== undefined) return <span class="et vta">Deshecho</span>; const no = pegaVuelta(S, h); if (no === CAMBIA) return <button class="enl peq bl" onClick={() => abre(h.id)}>Cambiar</button>; if (no) return null
  if (!a) return <button class="enl peq bl" onClick={() => s(true)}>Deshacer</button>; const c = cuentaVuelta(S, h)
  return <span class="col g6 vta1"><small>{c.length ? `${frase(c)}.` : 'Vuelve a como estaba.'}</small><span class="fila ini g6"><B peq pri on={() => { s(false); vuelve(h.id) }}>Sí, deshacer</B><B peq on={() => s(false)}>Dejarlo</B></span></span>
}
const IC = { equipo: 'equipo', dir: 'maletin', casa: 'agenda', ev: 'decidir' }
function Una({ S, h, a, on }: { S: Estado; h: Huella; a: boolean; on: () => void }) {
  const e = h.e ? empresaDe(S, h.e) : undefined, E = h.ev ? EVENTOS[h.ev] : undefined, o = E?.op[h.o ?? 0]?.t, g = h.ev ? AVISO[h.ev]?.g : undefined, d = h.des !== undefined, quien = h.n === 'Tú' ? 'Tú' : h.n
  const no = a ? pegaVuelta(S, h) : '', c = a && !no ? cuentaVuelta(S, h) : [], O = a && !h.no ? otras(S, h) : []
  const r = useRef<HTMLDivElement>(null); useEffect(() => { if (a) r.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }) }, [a])
  return <div class="hu" ref={r}><button class="fila" aria-expanded={a} onClick={on}><span class="fila ini cre">{e ? <Logo n={e.n} c={e.color} t={42} /> : <span class="icp"><I n={g ? GRUPOS_A[g].ic : IC[h.k]} /></span>}<span class="cre"><b class={d ? 'tacha' : h.mal ? 'nal' : ''}>{h.t}</b><small class="bl">{quien}: {o ? min(o) : min(h.x ?? '')}</small></span></span><span class="der nw t2 peq">{d ? <span class="et">Deshecho</span> : h.c ? <b class="bl">{eur(h.c)}</b> : null}<span class="bl">{fechaTxt(h.d, true)}</span></span></button>
    {a && <div class="col g10 hu1">{h.x && <p>{h.x}{h.por ? ` ${h.por}` : ''}</p>}
      {!d && (no ? <p class="t2 peq">{no}</p> : <div class="fila"><span class="cre peq">{c.length ? `Si lo deshaces: ${minF(frase(c))}.` : 'Si lo deshaces, vuelve a como estaba.'}</span><B peq pri on={() => vuelve(h.id)}>Deshacer</B></div>)}
      {!d && O.length > 0 && <><b class="peq">{no ? 'Cambiar la respuesta por' : 'O cambiar la respuesta por'}</b><div class="col g6">{O.map(o => <button class="op" disabled={!!o.no} onClick={() => haz(S => { const r = cambia(S, h.id, o.i); if (r !== true) return r; const q = S.huellas![0]; avisa({ k: 'res', t: o.t, x: q.x, e: q.e, dat: [q.id], ms: 8000 }); return true })}><b>{o.t}</b>{(o.no || o.x) && <span class="t2">{o.no || o.x}</span>}</button>)}</div></>}
      {h.ev && AVISO[h.ev] && <label class="fila regla"><span class="cre peq"><b class="neg">La próxima vez que pase esto</b></span><Fija S={S} k={h.ev} /></label>}</div>}</div>
}
export function Huellas({ S, l }: { S: Estado; l: Huella[] }) { const [a, s] = useState<number | null>(() => { const v = +(J.pestana.hu ?? 0); delete J.pestana.hu; return v || null }); return <div class="lista">{l.map(h => <Una key={h.id} S={S} h={h} a={a === h.id} on={() => s(a === h.id ? null : h.id)} />)}</div> }
const DE: [string, string, (h: Huella) => boolean][] = [['todo', 'Todo', () => true], ['ev', 'Respuestas', h => h.k === 'ev' && h.n !== 'Tú'], ['equipo', 'Personal', h => h.k === 'equipo'], ['dir', 'Dirección', h => h.k === 'dir'], ['casa', 'Tu asistente', h => h.k === 'casa'], ['tu', 'Lo tuyo', h => h.n === 'Tú']]
/** Todo lo decidido, con filtro. */
export function Panel({ S }: { S: Estado }) {
  const H = S.huellas ?? [], [n, sn] = useState(() => { const i = H.findIndex(h => h.id === +(J.pestana.hu ?? 0)); return i > 20 ? i + 5 : 25 }), F = DE.filter(([k, , f]) => k === 'todo' || H.some(f)), t = F.find(f => f[0] === J.pestana.dec) ?? F[0], [em, se] = useState(''), E = [...new Set(H.map(h => h.e).filter(Boolean) as string[])].map(id => empresaDe(S, id)).filter(e => e !== undefined), L = H.filter(h => t[2](h) && (!em || h.e === em)), [, r] = useState(0)
  if (!H.length) return <Vacio>Cuando tu gente decida algo, lo verás aquí. Podrás deshacerlo o cambiarlo.</Vacio>
  return <><section class="col g10"><p class="t2 peq">Toca una decisión para ver qué pasó, deshacerla o cambiarla. Lo que se deshace no se repite en unos meses.</p>{F.length > 2 && <div class="chips">{F.map(([k, x]) => <button class={t[0] === k ? 'on' : ''} aria-pressed={t[0] === k} onClick={() => { J.pestana.dec = k; sn(25); r(v => v + 1) }}>{x}</button>)}</div>}{E.length > 1 && <select class="campo" aria-label="Empresa" value={em} onChange={e => { se((e.currentTarget as HTMLSelectElement).value); sn(25) }}><option value="">Todas las empresas</option>{E.map(e => <option value={e!.id}>{e!.n}</option>)}</select>}</section>
    <section>{L.length ? <Huellas S={S} l={L.slice(0, n)} /> : <Vacio>Nada por aquí.</Vacio>}{L.length > n && <div style={{ marginTop: '11px' }}><B peq on={() => sn(n + 25)}>Ver más</B></div>}</section></>
}
