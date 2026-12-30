// Todo lo que salta en pantalla sale en una esquina y no para la partida: avisos, noticias y decisiones con sus respuestas.
import { useState } from 'preact/hooks'
import type { Decision, Estado } from '../motor/tipos.ts'
import { eur, pct } from '../motor/base.ts'
import { EVENTOS } from '../motor/eventos.ts'
import { CAMBIA, pegaVuelta } from '../motor/deshacer.ts'
import { AVISAN, MANERAS, MODOS, TOPES, autoDe, eligen, importante, ponModo, ponRegla, quienResponde, responde, type Regla } from '../motor/reglas.ts'
import { AVISO, GRUPOS_A, type Grupo } from '../datos/avisos.ts'
import { ETAPAS } from '../motor/valor.ts'
import { J, avisa, cierraAviso, guarda, haz, pinta, sigueReloj, va, type Av } from './juego.ts'
import { B, Interruptor, Seg } from './piezas.tsx'
import { Fija, abre, huellaDe, vuelve } from './decidido.tsx'
import { I, Logo } from './iconos.tsx'
import { F } from './forma.ts'
import { dePortada } from './actualidad.tsx'
const min = (s: string) => s ? s[0].toLowerCase() + s.slice(1) : s
const Emblema = ({ S, e, ic, k }: { S: Estado; e?: string; ic: string; k?: string }) => { const q = e && S.empresas.find(x => x.id === e); return q ? <Logo n={q.n} c={q.color} t={36} /> : <span class={`icp ch36 ${k ?? ''}`}><I n={ic} t={19} /></span> }
/* ---------- una decisión ---------- */
function Pregunta({ S, d, abierta }: { S: Estado; d: Decision; abierta: boolean }) {
  const [siempre, ss] = useState(false), E = EVENTOS[d.ev], x = d.dat, q = Math.max(0, d.vence - S.dia), tot = Math.max(1, d.vence - d.dia), e = S.empresas.find(e => e.id === x?.e), g = AVISO[d.ev]?.g, Q = quienResponde(S, d), tit = E.tit(S, x)
  const contesta = (i: number, o: Regla['o'], quien: string) => { const t = E.op[i].t; if (siempre) ponRegla(S, d.ev, o); const { x: r, h } = responde(S, d, i, quien); J.dec = null; avisa({ k: 'res', dat: h && [h.id], t: quien === 'Tú' ? t : `${quien.split(' ')[0]}: ${min(t)}`, x: `${r || 'Hecho.'}${siempre ? ' Desde ahora se contesta solo.' : ''}`, e: x?.e, ms: 8000 }); sigueReloj(); guarda(); pinta() }
  if (!abierta) return <button class={`av ch pre ${q <= 3 ? 'urge' : ''}`} onClick={() => { J.dec = d.id; pinta() }}><span class="fila ini arr"><Emblema S={S} e={x?.e} ic={g ? GRUPOS_A[g].ic : 'decidir'} k="a" /><span class="cre"><b class="bl">{tit}</b><small class="bl">{q <= 1 ? 'Último día para contestar' : `${q} días para contestar`}</small></span><I n="baja2" t={16} /></span><i class="pla"><i style={{ width: q / tot * 100 + '%' }} /></i></button>
  return <div class={`av ch pre abierta ${q <= 3 ? 'urge' : ''}`} role="dialog" aria-label={tit}><div class="fila ini arr"><Emblema S={S} e={x?.e} ic={g ? GRUPOS_A[g].ic : 'decidir'} k="a" /><span class="cre"><b class="bl tit">{tit}</b><small class="bl">{e ? `${e.n}. ` : ''}{importante(S, d) ? 'Es importante. ' : ''}{q <= 1 ? 'Último día' : `Quedan ${q} días`}</small></span><button class="cerrar" aria-label="Dejarlo para luego" onClick={() => { J.dec = null; J.luego.add(d.id); sigueReloj(); pinta() }}><I n="cierra" t={16} /></button></div>
    <p>{E.txt(S, x)}</p>{x?.auto && <p class="nal peq">{x.auto === 'tope' ? 'Es demasiado dinero para decidirlo sin preguntarte.' : 'Tu respuesta automática hoy no se puede aplicar.'}</p>}
    <div class="col g6">{E.op.map((o, i) => { const no = o.no?.(S, x), t = o.d?.(S, x); return <button class="op" disabled={!!no} onClick={() => contesta(i, i, 'Tú')}><b>{o.t}</b>{(no || t) && <span class="t2">{no || t}</span>}</button> })}</div>
    <Interruptor t="Responder siempre así" v={siempre} on={() => ss(!siempre)} /><div class="fila"><small>Si no contestas: {min(E.op[E.calla].t)}.</small>{Q && <B peq on={() => { const i = eligen(S, d, true); contesta(i < 0 ? E.calla : i, 'mejor', Q.n) }}>Que decida {Q.n.split(' ')[0]}</B>}</div><i class="pla"><i style={{ width: q / tot * 100 + '%' }} /></i></div>
}
/* ---------- los demás avisos ---------- */
const LUJO = ['', 'Cal blanca, persianas verdes y tu primer colchón de verdad.', 'Cristal, naves reformadas y gente que te devuelve las llamadas.', 'Travertino, latón y una mesa siempre a tu nombre.', 'Mármol, silencio y muy poca gente a este lado de la verja.']
const IC: Record<Av['k'], string> = { info: 'ok', ok: 'ok', mal: 'aviso', auto: 'agenda', res: 'ok', hora: 'noticias', etapa: 'estrella', fam: 'corazon' }
function Suelto({ S, a }: { S: Estado; a: Av }) {
  const X = <button class="cerrar" aria-label="Cerrar" onClick={() => cierraAviso(a.id)}><I n="cierra" t={14} /></button>
  if (a.k === 'hora') { const p = a.dat, o = dePortada(S, p); return <div class="av ch hora1"><div class="fila ini arr"><span class="icp ch36 r"><I n="noticias" t={19} /></span><span class="cre"><small class="bl nal neg">Última hora</small><b class="bl tit">{p.t}</b></span>{X}</div><p>{p.x}</p>{([['ok', p.sube, 'Suben'], ['nal', p.baja, 'Bajan']] as const).map(([k, l, t]) => l.length > 0 && <p class="peq"><b class={k}>{t}:</b> {(l as string[]).join(', ')}</p>)}{o.f !== 0 && <p class="peq neg">Tu cartera podría {o.f > 0 ? 'subir' : 'bajar'} un {pct(Math.abs(o.f), 0)} en unas semanas.</p>}{o.mias.length > 0 && <p class="peq neg">{o.mias.join(' y ')} lo {o.mias.length > 1 ? 'notarán' : 'notará'} en sus ventas.</p>}<div class="fila"><B peq on={() => { cierraAviso(a.id); va({ p: 'noticias', id: p.h ? 'h:' + p.h : 'c:' + p.c }) }}>A quién afecta</B></div><i class="pla" key={a.id}><i class="corre" style={{ animationDuration: a.ms + 'ms' }} /></i></div> }
  if (a.k === 'etapa') return <div class="av ch etapa1"><div class="fila ini arr"><span class="icp ch36 a"><I n="estrella" t={19} /></span><span class="cre"><small class="bl">Nueva etapa</small><b class="bl tit">{ETAPAS[a.dat].n}</b></span>{X}</div><p>{LUJO[a.dat]} Lo has aguantado mes tras mes, no un día de suerte.</p></div>
  const ir = (id?: number) => { cierraAviso(a.id); abre(id) }, uno = a.k === 'auto' ? a.dat?.length === 1 ? a.dat[0] : null : a.dat ? { h: a.dat[0] } : null, h = huellaDe(S, uno?.h), pg = h && pegaVuelta(S, h), puede = pg === '', otra = pg === CAMBIA && a.k !== 'auto'
  return <div class={`av ch suelto ${a.k}`}><div class="fila ini arr"><Emblema S={S} e={a.e} ic={a.ic ?? IC[a.k]} k={a.k === 'mal' ? 'r' : a.k === 'auto' ? '' : 'v'} /><button class="cre" disabled={!a.on} onClick={() => { cierraAviso(a.id); a.on?.() }}>{a.k === 'auto' && uno && <small class="bl">{uno.n === 'Tú' ? 'Tu respuesta fijada' : uno.n === 'Tu criterio' ? 'Resuelto sin molestarte' : `Lo ha decidido ${uno.n}`}</small>}<b class="bl">{a.t}</b>{a.x && <small class="bl">{a.x}</small>}</button>{X}</div>{(a.k === 'auto' || puede || otra) && <span class="fila ini pies">{puede && <button class="enl peq" onClick={() => { cierraAviso(a.id); vuelve(h!.id) }}>Deshacer</button>}{(a.k === 'auto' || otra) && <button class="enl peq" onClick={() => ir(h?.id)}>{otra ? 'Cambiar' : uno ? 'Ver o cambiar' : 'Verlo todo'}</button>}</span>}</div>
}
/** La columna de la esquina. */
export function Esquina({ S, dentro, children }: { S: Estado; dentro?: boolean; children?: any }) {
  const D = S.decisiones.filter(d => EVENTOS[d.ev] && (!J.luego.has(d.id) || d.id === J.dec)).sort((a, b) => (a.id === J.dec ? -1 : 0) - (b.id === J.dec ? -1 : 0) || a.vence - b.vence), max = F.f ? 1 : J.dec ? 2 : 3, ve = D.slice(0, max), mas = D.length - ve.length, A = F.f ? J.avisos.slice(-2) : J.avisos.slice(-4)
  if (!D.length && !A.length && !children) return null
  return <div class={`esq ${dentro ? 'dentro' : ''}`} role="status">{A.map(a => <Suelto key={'a' + a.id} S={S} a={a} />)}{mas > 0 && <button class="av ch mas1" onClick={() => { J.pestana.hoy = 'hoy'; va({ p: 'hoy' }) }}><span>{mas === 1 ? 'Otra cosa espera respuesta' : `Otras ${mas} cosas esperan respuesta`}</span></button>}{[...ve].reverse().map(d => <Pregunta key={d.id} S={S} d={d} abierta={d.id === J.dec} />)}{children}</div>
}
/* ---------- quién decide: el panel ---------- */
export function Automaticas({ S }: { S: Estado }) {
  const A = autoDe(S), [g, sg] = useState<Grupo | null>(null), ev = (k: Grupo) => Object.keys(AVISO).filter(e => AVISO[e].g === k && EVENTOS[e]), fijas = Object.keys(A.r).length
  return <><section class="col g10"><h2>Qué te preguntan</h2><Seg lleno l={MODOS.map((m, i) => [String(i), m.n])} a={String(A.modo)} on={k => haz(S => ponModo(S, +k as 0))} /><p class="t2 peq">{MODOS[A.modo].x}.</p></section>
    {A.modo > 0 && <section class="col g10"><h2>Con qué criterio</h2><Seg lleno l={MANERAS.map((m, i) => [String(i), m.n])} a={String(A.est)} on={k => haz(() => { A.est = +k as 0 })} /><p class="t2 peq">{MANERAS[A.est].x}.</p>
      <div class="fila"><span class="cre"><b class="neg bl">Gastar sin preguntarte</b><small class="bl">{A.tope ? 'Si una respuesta cuesta más, te espera.' : 'Una parte de lo que haya en la caja, nunca todo.'}</small></span><select class="campo corto" value={TOPES.find(t => t >= A.tope) ?? 1e12} onChange={e => haz(() => { A.tope = +(e.currentTarget as HTMLSelectElement).value })}>{TOPES.map(t => <option value={t}>{!t ? 'Según la caja' : t > 1e11 ? 'Sin límite' : `Hasta ${eur(t)}`}</option>)}</select></div></section>}
    <section class="col g10"><h2>Qué te cuentan</h2><div class="fila"><span class="cre"><b class="neg bl">Avisos de lo decidido</b><small class="bl">{AVISAN[A.avisa].x}.</small></span><Seg l={AVISAN.map((m, i) => [String(i), m.n])} a={String(A.avisa)} on={k => haz(() => { A.avisa = +k as 0 })} /></div>
      <div class="fila"><span class="cre"><b class="neg bl">Cuando algo espera respuesta</b><small class="bl">{['El reloj sigue. Si se acaba el plazo, se contesta lo de siempre.', 'El reloj sigue y se para el último día.', 'El reloj se para en cuanto llega.'][A.para]}</small></span><Seg l={[['0', 'Seguir'], ['1', 'Último día'], ['2', 'Parar']]} a={String(A.para)} on={k => haz(() => { A.para = +k as 0 })} /></div></section>
    <section class="col g10"><h2>Tus excepciones</h2><p class="t2 peq">{fijas ? `Tienes ${fijas === 1 ? 'una puesta' : `${fijas} puestas`}. ` : ''}Elige un tema y di qué se hace cada vez que pase.</p><div class="chips">{(Object.keys(GRUPOS_A) as Grupo[]).map(k => { const n = ev(k).filter(e => A.r[e]).length; return <button class={g === k ? 'on' : ''} aria-expanded={g === k} onClick={() => sg(g === k ? null : k)}>{GRUPOS_A[k].n}{n ? ` (${n})` : ''}</button> })}</div>
      {g && <div class="lista">{ev(g).map(k => { const R = A.r[k]; return <label class="fila regla"><span class="cre"><b>{AVISO[k].n}</b>{R && R.n > 0 && <small class="bl">Usada {R.n === 1 ? 'una vez' : `${R.n} veces`}</small>}</span><Fija S={S} k={k} /></label> })}</div>}</section></>
}
