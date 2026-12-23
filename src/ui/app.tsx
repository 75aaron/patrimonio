import { useEffect, useMemo, useRef } from 'preact/hooks'
import type { Empresa, Estado } from '../motor/tipos.ts'
import { eur, fecha, fechaTxt, viva } from '../motor/base.ts'
import { DISTRITOS, distrito } from '../datos/barcelona.ts'
import { HOGARES } from '../datos/marcas.ts'
import { negocio } from '../datos/negocios.ts'
import { ETAPAS, patrimonio } from '../motor/valor.ts'
import { esMujer } from '../motor/empresa.ts'
import { EVENTOS, decide } from '../motor/eventos.ts'
import { Mundo } from '../mundo/mundo.ts'
import { J, guarda, haz, listaPartidas, parado, pest, pinta, reloj, usaJuego, va, velocidad, type Panel } from './juego.ts'
import { B } from './piezas.tsx'
import { Empresas, ahorroMes, minimo } from './empresas.tsx'
import { Banco, Inmuebles, Inversiones, Patrimonio } from './dinero.tsx'
import { Vida } from './vida.tsx'
import { Menu, Noticias } from './noticias.tsx'
import { Inicio, Nueva } from './inicio.tsx'
const azar = (t: string) => { let h = 7; for (const c of t) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return ((h >>> 0) % 1000) / 1000 }
export const lugar = (e: Empresa): [number, number] => { const c = distrito(e.distrito).c; return [c[0] + (azar(e.id + e.n) - .5) * 620, c[1] + (azar(e.n + e.id + 'y') - .5) * 620] }
/* ---------- qué enseña el escenario 3D ---------- */
let ultimo = ''
function escena(S: Estado | null, m: Mundo) {
  const w = innerWidth <= 1180 ? 540 : 620, ab = J.fase === 'nueva' ? 694 : J.fase === 'juego' && J.nav.p !== 'ciudad' ? w + 14 : 0; m.margenM = ab
  if (J.fase === 'nueva') { m.entra({ tipo: 'persona', aspecto: J.nueva.aspecto, ropa: J.nueva.ropa, etapa: 0 }); return }
  if (!S || J.fase !== 'juego') { m.sale(); ultimo = ''; return }
  const { p, id } = J.nav, e = p === 'empresas' ? S.empresas.find(x => x.id === id && viva(x)) : undefined, t = e ? J.pestana['e' + e.id] : p === 'vida' ? J.pestana.vida ?? 'tu' : ''
  if (e && (t === 'oficina' || t === 'equipo')) { const [x, y] = lugar(e), h = { casa: 31, coworking: 33, estudio: 36, planta: 48, sede: 74 }[e.local] ?? 34; m.entra({ tipo: 'oficina', local: e.local, decor: { ...e.decor }, aspecto: S.j.aspecto, ropa: S.j.ropa, gente: e.plantilla.length, chicas: e.plantilla.map(p => esMujer(p.n)), color: e.color, nombre: e.n, etapa: S.etapa, vista: m.ventana(x, y, h, 1 + azar(e.id) * 2) }); return }
  if (p === 'vida' && (t === 'tu' || t === 'ropa')) { m.entra({ tipo: 'persona', aspecto: S.j.aspecto, ropa: S.j.ropa, etapa: S.etapa }); return }
  if (p === 'vida' && (t === 'casa' || t === 'compras')) { const i = S.inmuebles.find(i => i.id === S.j.hogarPropio && S.j.hogar === 'propio'), h = HOGARES.find(h => h.id === S.j.hogar), c = i ? i.sol : distrito(h?.d ?? 'sm').c, tipo = i ? i.m2 > 200 ? 'pedralbes' : i.m2 > 110 ? 'eixample' : i.m2 > 55 ? 'piso' : 'estudio' : S.j.hogar; m.entra({ tipo: 'casa', hogar: tipo, aspecto: S.j.aspecto, ropa: S.j.ropa, arte: S.j.cosas.map(c => c.id).filter(c => ['lamina', 'miro', 'barcelo'].includes(c)), etapa: S.etapa, vista: m.ventana(c[0], c[1], tipo === 'diagonal' ? 70 : 33, 1.4) }); return }
  m.sale(); const k = p + (id ?? ''); if (k === ultimo) return; ultimo = k
  if (e) { const [x, y] = lugar(e); m.vuela({ x, z: -y, d: 620, pol: 1.02 }) } else if (p === 'inmuebles' && id) { const s = S.ops.find(o => o.id === id)?.dat.sol ?? S.inmuebles.find(i => i.id === id)?.sol; if (s) m.vuela({ x: s[0], z: -s[1], d: 460, pol: 1.05 }) } else if (p === 'inmuebles') m.vuela({ x: 0, z: -500, d: 5200, pol: .72 })
}
/* ---------- nombres y carteles sobre la ciudad ---------- */
interface Marca { id: string; x: number; y: number; h: number; c: string; t: string; x2?: string; on?: () => void; pr: number; lejos?: boolean }
function marcas(S: Estado): Marca[] {
  const o: Marca[] = DISTRITOS.map(d => ({ id: 'd' + d.id, x: d.c[0], y: d.c[1], h: 90, c: 'bar', t: d.n, pr: 1, lejos: true }))
  for (const e of S.empresas) if (viva(e)) { const [x, y] = lugar(e); o.push({ id: e.id, x, y, h: 55, c: 'mio', t: e.n, on: () => va({ p: 'empresas', id: e.id }), pr: 9 }) }
  for (const i of S.inmuebles) o.push({ id: i.id, x: i.sol[0], y: i.sol[1], h: 45, c: 'mio', t: i.dir, on: () => va({ p: 'inmuebles', id: i.id }), pr: 8 })
  if (J.nav.p === 'inmuebles' || J.nav.p === 'ciudad') for (const q of S.ops) if (q.dat.sol && (J.nav.id === q.id || J.nav.p === 'ciudad' || q.tipo === (J.pestana.inmo ?? 'piso'))) o.push({ id: q.id, x: q.dat.sol[0], y: q.dat.sol[1], h: 40, c: '', t: eur(q.dat.pide), x2: q.tipo === 'solar' ? `solar, ${q.dat.viv} viviendas` : q.tipo === 'subasta' ? `subasta, ${q.dat.m2} m²` : `${q.dat.m2} m²`, on: () => va({ p: 'inmuebles', id: q.id }), pr: J.nav.id === q.id ? 10 : 4 })
  return o
}
function Pines({ S, m }: { S: Estado; m: Mundo }) {
  const el = useRef(new Map<string, HTMLElement>()), l = marcas(S), k = l.map(x => x.id).join(), pr = useRef<Marca[]>(l); pr.current = l
  useEffect(() => { m.pines = l; m.sucio = true }, [k])
  useEffect(() => { m.alPintar = ps => { const M = new Map(pr.current.map(q => [q.id, q])), puestos: [number, number, number, number][] = [[-999, -99, 9999, 74], [-99, 0, 190, 86 + 41 * 9], [innerWidth - Math.max(1, m.margenM), 0, 9999, 9999], [-99, innerHeight - 60, 470, 9999]], ord = ps.map(p => ({ p, q: M.get(p.id) })).filter(a => a.q).sort((a, b) => b.q!.pr - a.q!.pr), vistos = new Set<string>()
    for (const { p, q } of ord) { const n = el.current.get(p.id); if (!n) continue; let ve = p.ve && (q!.lejos ? p.d > 1300 : p.d < 7000); if (ve) { const w = +(n.dataset.w ??= String(n.offsetWidth || 90)), h = 38, x = p.x - w / 2, y = p.y - h; ve = !puestos.some(r => x < r[2] + 5 && x + w > r[0] - 5 && y < r[3] + 4 && y + h > r[1] - 4); if (ve) { puestos.push([x, y, x + w, y + h]); n.style.transform = `translate3d(${Math.round(x)}px,${Math.round(y)}px,0)`; vistos.add(p.id) } } }
    for (const [i, n] of el.current) { const s = vistos.has(i) ? 'visible' : 'hidden'; if (n.style.visibility !== s) n.style.visibility = s } }; m.sucio = true; return () => { m.alPintar = () => { } } }, [m])
  return <div class="pines">{l.map(x => { const r = (n: HTMLElement | null) => { if (n) el.current.set(x.id, n); else el.current.delete(x.id) }; return x.on ? <button key={x.id} ref={r} class={`pin ${x.c}`} style={{ visibility: 'hidden' }} onClick={x.on}>{x.t}{x.x2 && <small style={{ display: 'block' }}>{x.x2}</small>}</button> : <span key={x.id} ref={r} class={`pin ${x.c}`} style={{ visibility: 'hidden' }}>{x.t}</span> })}</div>
}
/* ---------- barra, navegación, meta ---------- */
const DIAS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado']
const IC = [<svg viewBox="0 0 16 16"><path d="M3 2h4v12H3zM9 2h4v12H9z" /></svg>, <svg viewBox="0 0 16 16"><path d="M4 2l9 6-9 6z" /></svg>, <svg viewBox="0 0 16 16"><path d="M1 2l7 6-7 6zM8 2l7 6-7 6z" /></svg>, <svg viewBox="0 0 16 16"><path d="M0 3l5 5-5 5zM5.5 3l5 5-5 5zM11 3l5 5-5 5z" /></svg>]
function Barra({ S }: { S: Estado }) {
  const p = patrimonio(S), sig = ETAPAS[S.etapa + 1], des = Math.max(0, ETAPAS[S.etapa].desde), k = sig ? Math.max(0, Math.min(1, (p - des) / (sig.desde - des))) : 1
  return <div class="sup"><button class="ch etapa" onClick={() => va({ p: J.nav.p === 'patrimonio' ? 'ciudad' : 'patrimonio' })}><span><small>{ETAPAS[S.etapa].n}</small><b>{eur(p)}</b></span><span><small>{sig ? `${sig.n} a los ${eur(sig.desde)}` : 'Última etapa'}</small><span class="prog" style={{ display: 'block' }}><i style={{ width: k * 100 + '%' }} /></span></span></button>
    <button class="ch dato" onClick={() => va({ p: 'banco' })}><span><small>En tu cuenta</small><b class={S.j.efectivo < 0 ? 'nal' : ''}>{eur(S.j.efectivo)}</b></span></button><button class="ch dato" onClick={() => { J.pestana.vida = 'tu'; va({ p: 'vida' }) }}><span><small>{S.j.baja ? 'De baja' : 'Energía'}</small><b class={S.j.energia < 30 ? 'nal' : ''}>{Math.round(S.j.energia)}</b></span></button><div class="ch hueco" />
    <div class="ch"><span class="fecha">{fechaTxt(S.dia)}<small>{DIAS[fecha(S.dia).getUTCDay()]}{!J.vel && ', en pausa'}</small></span><span class="vel">{IC.map((s, i) => <button class={J.vel === i ? 'on' : ''} aria-label={['Pausa', 'Velocidad normal', 'Rápido', 'Muy rápido'][i]} aria-pressed={J.vel === i} onClick={() => velocidad(i)}>{s}</button>)}</span></div></div>
}
const NAV: [Panel, string][] = [['ciudad', 'Ciudad'], ['empresas', 'Empresas'], ['inmuebles', 'Inmuebles'], ['inversiones', 'Inversiones'], ['banco', 'Banco'], ['vida', 'Vida'], ['noticias', 'Noticias'], ['menu', 'Partida']]
function Navega({ S }: { S: Estado }) {
  const n: Partial<Record<Panel, number>> = { empresas: S.empresas.filter(viva).length, inmuebles: S.ops.filter(o => o.dat.sol).length, inversiones: S.ops.filter(o => !o.dat.sol).length }
  return <nav class="nav ch">{S.decisiones.length > 0 && <button onClick={() => { J.dec = S.decisiones[0].id; pinta() }}>Por decidir<span class="al">{S.decisiones.length}</span></button>}{NAV.map(([k, t]) => <button class={J.nav.p === k ? 'on' : ''} aria-current={J.nav.p === k} onClick={() => va({ p: k })}>{t}{n[k] ? <span>{n[k]}</span> : null}</button>)}</nav>
}
function Meta({ S }: { S: Estado }) { if (!S.meta) return null; const n = negocio(S.meta), c = minimo(n), h = Math.max(0, S.j.efectivo), a = ahorroMes(S), f = c - h
  return <button class="meta ch" onClick={() => va({ p: 'empresas', id: 'n:' + n.id })}><b>{f > 0 ? `Meta: ${n.n.toLowerCase()}` : `Ya puedes abrir: ${n.n.toLowerCase()}`}</b><span class="prog" style={{ display: 'block' }}><i style={{ width: Math.min(100, h / c * 100) + '%' }} /></span><p>{f > 0 ? <>{eur(h)} de {eur(c)}. {a > 50 ? `Ahorrando ${eur(a)} al mes, ${f / a > 60 ? 'más de cinco años' : `${Math.ceil(f / a)} ${Math.ceil(f / a) === 1 ? 'mes' : 'meses'}`}.` : 'Con esta vida no ahorras nada: recorta casa y gastos en Vida, o busca otro sueldo.'}</> : 'Pulsa para ponerle nombre y fundarla.'}</p></button> }
/* ---------- tarjetas ---------- */
function Decide({ S }: { S: Estado }) {
  const d = S.decisiones.find(d => d.id === J.dec); if (!d) { J.dec = null; return null } const E = EVENTOS[d.ev], x = d.dat, q = d.vence - S.dia
  return <div class="velo"><div class="carta ch" role="dialog" aria-modal="true"><h1>{E.tit(S, x)}</h1><p>{E.txt(S, x)}</p><div class="col">{E.op.map((o, i) => { const no = o.no?.(S, x), t = o.d?.(S, x); return <button class="op" disabled={!!no} onClick={() => { const tit = o.t, r = decide(S, d, i); J.dec = null; J.res = r ? { t: tit, x: r } : null; guarda(); pinta() }}><b>{o.t}</b>{(no || t) && <span class="t2">{no || t}</span>}</button> })}</div><div class="fila" style={{ marginTop: '16px' }}><span class="t2 peq">Tienes {q} {q === 1 ? 'día' : 'días'}. Si no respondes: {E.op[E.calla].t[0].toLowerCase() + E.op[E.calla].t.slice(1)}.</span><B peq on={() => { J.dec = null; pinta() }}>Pensarlo</B></div></div></div>
}
const LUJO = ['', 'Cal blanca, persianas verdes y tu primer colchón de verdad.', 'Cristal, naves reformadas y gente que te devuelve las llamadas.', 'Travertino, latón y una mesa siempre a tu nombre.', 'Mármol, silencio y muy poca gente a este lado de la verja.']
const Sube = ({ S }: { S: Estado }) => <div class="velo"><div class="carta ch etnueva" role="dialog"><p style={{ margin: '0 auto 4px' }}>Nueva etapa</p><h1>{ETAPAS[J.subida!].n}</h1><p>{LUJO[J.subida!]} Tu patrimonio pasa de {eur(ETAPAS[J.subida!].desde)}.</p><B pri on={() => { J.subida = null; pinta() }}>Seguir</B></div></div>
/* ---------- todo junto ---------- */
const PAN: Partial<Record<Panel, any>> = { empresas: Empresas, inmuebles: Inmuebles, inversiones: Inversiones, banco: Banco, vida: Vida, noticias: Noticias, patrimonio: Patrimonio, menu: Menu }
export function App() {
  usaJuego(); const cv = useRef<HTMLCanvasElement>(null), S = J.S, m = J.m
  useEffect(() => { let M: Mundo; try { M = new Mundo(cv.current!, 0) } catch (e) { J.error = 'Este equipo no puede mostrar la ciudad en 3D.'; pinta(); return } J.m = M; (window as any).m = M; (window as any).J = J
    M.carga((k, t) => { J.av = k; J.avT = t; pinta() }).then(async () => { M.vuela({ x: -150, z: 300, d: 1250, az: .62, pol: 1.3 }); await listaPartidas(); J.fase = 'inicio'; reloj(); setInterval(() => { if (J.fase === 'inicio' && !document.hidden) { M.m.az += .0011; M.sucio = true } }, 33); pinta() }).catch(e => { console.error(e); J.error = 'No se ha podido cargar la ciudad. Cierra la app y vuelve a abrirla.'; pinta() }) }, [])
  const et = S?.etapa ?? 0; useEffect(() => { document.documentElement.dataset.e = String(et); m?.etapa(et) }, [et, m]); useEffect(() => { if (m && J.fase !== 'carga') escena(S, m) })
  const P = S && J.fase === 'juego' ? PAN[J.nav.p] : null, n0 = S?.noticias[0]
  return <><div class="mundo"><canvas ref={cv} /></div>
    {J.fase === 'carga' && <div class="carga"><h1>Patrimonio</h1>{J.error ? <p>{J.error}</p> : <><span class="prog"><i style={{ width: J.av * 100 + '%' }} /></span><p>{J.avT || 'Abriendo la ciudad'}</p></>}</div>}
    {J.fase === 'inicio' && <Inicio />}{J.fase === 'nueva' && <Nueva />}
    {S && m && J.fase === 'juego' && <><Pines S={S} m={m} /><div class={`cap ${P ? 'con-panel' : ''}`}><Barra S={S} /><Navega S={S} /><Meta S={S} />{n0 && J.nav.p !== 'noticias' && <button class="tira ch" style={S.meta ? undefined : { left: '14px' }} onClick={() => va({ p: 'noticias' })}><span><b style={{ fontWeight: 620 }}>{n0.t}</b>{n0.x && <em>. {n0.x}</em>}</span></button>}{P && <aside class="panel ch" key={J.nav.p + (J.nav.id ?? '')}><P S={S} /></aside>}</div></>}
    {(J.fase === 'inicio' || J.fase === 'juego') && <div class={`cap ${P ? 'con-panel' : ''}`} style={{ pointerEvents: 'none' }}><span class="cred">© Colaboradores de OpenStreetMap</span></div>}
    {J.tostadas.length > 0 && <div class={`cap ${P ? 'con-panel' : ''}`} style={{ zIndex: 30 }}><div class="tostadas" role="status">{J.tostadas.map(t => <div key={t.id} class="tostada ch"><span class={t.k === 'mal' ? 'nal' : ''}>{t.t}</span></div>)}</div></div>}
    {S && J.fase === 'juego' && (J.subida !== null ? <Sube S={S} /> : J.res ? <div class="velo"><div class="carta ch" role="dialog"><h1>{J.res.t}</h1><p>{J.res.x}</p><B pri on={() => { J.res = null; pinta() }}>Seguir</B></div></div> : J.dec ? <Decide S={S} /> : null)}</>
}
