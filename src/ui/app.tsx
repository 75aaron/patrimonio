import { Red } from './red.tsx'
import { Esquina } from './avisos.tsx'
import { gobierna, pol } from '../motor/politica.ts'
import { useEffect, useRef } from 'preact/hooks'
import type { Empresa, Estado } from '../motor/tipos.ts'
import { eur, fecha, fechaTxt, lim, viva } from '../motor/base.ts'
import { DISTRITOS, distrito } from '../datos/barcelona.ts'
import { HOGARES } from '../datos/marcas.ts'
import { negocio } from '../datos/negocios.ts'
import { ETAPAS, patrimonio } from '../motor/valor.ts'
import { avance } from '../motor/etapas.ts'
import { caraNombre, ropaNombre } from '../datos/caras.ts'
import { EVENTOS, decide } from '../motor/eventos.ts'
import { Mundo } from '../mundo/mundo.ts'
import { J, guarda, haz, horaHoy, listaPartidas, mac, parado, pest, pinta, reloj, usaJuego, va, velocidad, type Panel } from './juego.ts'
import { Aro, B, n0, n1 } from './piezas.tsx'
import { F, mideForma, tapado } from './forma.ts'
import { Cara, I, Logo } from './iconos.tsx'
import { Sitios } from './sitios.tsx'
import { SITIOS, sitio } from '../datos/sitios.ts'
import { donde } from '../motor/sitios.ts'
import { reputacion } from '../motor/imagen.ts'
import { Empresas, ahorroMes, minimo } from './empresas.tsx'
import { Banco, Inmuebles, Patrimonio } from './dinero.tsx'
import { Inversiones } from './bolsa.tsx'
import { Vida, caraDeA } from './vida.tsx'
import { veoFisico } from './fisico.tsx'
import { hablandoCon, pinta3D } from './salir.tsx'
import { Choque, Llega, Menu, Noticias, PonCodigo } from './noticias.tsx'
import { Adios } from './familia.tsx'
import { edad } from '../motor/familia.ts'
import { arrancaNube } from './nube.ts'
import { actualiza, conecta, sigue } from './web.ts'
import { Inicio, Nueva } from './inicio.tsx'
import { Pantalla, pasea } from './paseo.tsx'
import { AlVolante, conduce } from './volante.tsx'
import { lugar } from './visita.ts'
import { teVes } from './cosas.tsx'
import { Hoy, pendientes } from './hoy.tsx'
import { acierto, apunta, mejorOpcion, resuelve } from '../motor/mando.ts'
import { cuenta, mano, tienes } from '../motor/servicio.ts'
import { compra, loQueLlevas } from '../motor/llevar.ts'
import { JOYAS } from '../datos/joyas.ts'
import { tipoInm } from '../datos/inmuebles.ts'
import { Detras, detras, ponDetras } from './tras.tsx'
const azar = (t: string) => { let h = 7; for (const c of t) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return ((h >>> 0) % 1000) / 1000 }
/* ---------- qué enseña el escenario 3D ---------- */
let ultimo = ''
/** Le dice a la cámara qué trozo de pantalla queda libre. */
function encaja(m: Mundo) { const t = tapado(J.fase, J.nav.p !== 'ciudad'), v = m.tapa; if (t.i === v.i && t.a === v.a && t.d === v.d && t.b === v.b) return; m.tapa = t; document.documentElement.style.setProperty('--tb', t.b + 'px'); m.margenM = t.d; m.menu = t.i; m.arriba = t.a; m.abajo = t.b; m.sucio = true }
function escena(S: Estado | null, m: Mundo) {
  if (J.paseo || J.coche) return
  encaja(m)
  if (J.fase === 'nueva') { m.entra({ aspecto: J.nueva.aspecto, ropa: J.nueva.ropa, etapa: 0 }); return }
  if (!S || J.fase !== 'juego') { m.sale(); ultimo = ''; return }
  const hc = J.nav.p === 'vida' && J.pestana.vida === 'gente' ? hablandoCon() : null; if (hc) { m.entra({ aspecto: S.j.aspecto, ropa: S.j.looks?.noche ?? S.j.diario ?? S.j.ropa, etapa: S.etapa, lleva: loQueLlevas(S), con: { ...pinta3D(hc.a), foto: hc.foto } }); ultimo = ''; return }
  if (teVes()) { const q = J.prueba ? compra(J.prueba) : undefined; const vf = J.nav.p === 'vida' && J.pestana.vida === 'fisico' && !q ? veoFisico(S) : undefined; m.entra({ aspecto: vf?.aspecto ?? S.j.aspecto, ropa: vf?.ropa ?? J.probar ?? S.j.diario ?? S.j.ropa, etapa: S.etapa, lleva: loQueLlevas(S, J.prueba), mira: vf ? vf.mira : q?.cat === 'reloj' ? 'reloj' : q ? JOYAS[q.id]?.en : undefined }); ultimo = ''; return }
  if (ponDetras(S, m)) { ultimo = ''; return }
  const { p, id } = J.nav, e = p === 'empresas' ? S.empresas.find(x => x.id === id && viva(x)) : undefined, t = J.pestana.vida ?? 'tu'
  if (p === 'vida' && t === 'tu') { m.entra({ aspecto: S.j.aspecto, ropa: S.j.ropa, etapa: S.etapa, lleva: loQueLlevas(S) }); return }
  m.sale(); const k = p + (id ?? ''); if (k === ultimo) return; ultimo = k
  if (p === 'sitios' && id) { const q = sitio(id); if (q) m.vuela({ x: q.xy[0], z: -q.xy[1], d: 430, pol: 1.08 }) } else if (p === 'sitios') m.vuela({ x: -500, z: -500, d: 5200, pol: .5, az: 0 }); else if (e) { const [x, y] = lugar(e); m.vuela({ x, z: -y, d: 620, pol: 1.02 }) } else if (p === 'inmuebles' && id) { const s = S.ops.find(o => o.id === id)?.dat.sol ?? S.inmuebles.find(i => i.id === id)?.sol; if (s) m.vuela({ x: s[0], z: -s[1], d: 460, pol: 1.05 }) } else if (p === 'inmuebles') m.vuela({ x: 0, z: -500, d: 5200, pol: .72 })
}
/* ---------- nombres y carteles sobre la ciudad ---------- */
interface Marca { id: string; x: number; y: number; h: number; c: string; t: string; x2?: string; ic?: string; logo?: string; on?: () => void; pr: number; lejos?: boolean }
function marcas(S: Estado): Marca[] {
  const o: Marca[] = DISTRITOS.map(d => ({ id: 'd' + d.id, x: d.c[0], y: d.c[1], h: 90, c: 'bar', t: d.n, pr: 1, lejos: true }))
  for (const e of S.empresas) if (viva(e)) { const [x, y] = lugar(e); o.push({ id: e.id, x, y, h: 55, c: 'mio', t: e.n, logo: e.color, on: () => va({ p: 'empresas', id: e.id }), pr: 9 }) }
  { const [x, y] = donde(S); o.push({ id: 'casa', x, y, h: 40, c: 'casa', t: '', x2: 'Tu casa', ic: 'casa', on: () => { J.pestana.vida = 'casa'; va({ p: 'vida' }) }, pr: 8.5 }) }
  if (J.nav.p === 'ciudad' || J.nav.p === 'sitios') for (const q of SITIOS) o.push({ id: 's' + q.id, x: q.xy[0], y: q.xy[1], h: 40, c: 'lugar' + (J.nav.id === q.id ? ' on' : ''), t: q.n, ic: q.ic, on: () => va({ p: 'sitios', id: q.id }), pr: J.nav.id === q.id ? 12 : 6 })
  for (const i of S.inmuebles) o.push({ id: i.id, x: i.sol[0], y: i.sol[1], h: 45, c: 'mio', t: i.dir, ic: 'inmuebles', on: () => va({ p: 'inmuebles', id: i.id }), pr: 8 })
  if (J.nav.p === 'inmuebles' || J.nav.p === 'ciudad') for (const q of S.ops) if (q.dat.sol && (J.nav.id === q.id || J.nav.p === 'ciudad' || q.tipo === (J.pestana.inmo ?? 'piso') && (!J.pestana.tipoInm || q.tipo === 'solar' || (q.dat.tipo ?? 'piso') === J.pestana.tipoInm))) o.push({ id: q.id, x: q.dat.sol[0], y: q.dat.sol[1], h: 40, c: 'venta', t: eur(q.dat.pide), x2: q.tipo === 'solar' ? `solar, ${q.dat.viv} viviendas` : q.tipo === 'subasta' ? `subasta, ${q.dat.m2} m²` : `${q.dat.tipo && q.dat.tipo !== 'piso' ? tipoInm(q.dat.tipo).n + ', ' : ''}${q.dat.m2} m²`, on: () => va({ p: 'inmuebles', id: q.id }), pr: J.nav.id === q.id ? 10 : 4 })
  return o
}
function Pines({ S, m }: { S: Estado; m: Mundo }) {
  const el = useRef(new Map<string, HTMLElement>()), l = marcas(S), k = l.map(x => x.id).join(), pr = useRef<Marca[]>(l); pr.current = l
  useEffect(() => { m.pines = l; m.sucio = true }, [k])
  useEffect(() => { m.alPintar = ps => { const M = new Map(pr.current.map(q => [q.id, q])), T = m.tapa, W = innerWidth, H = innerHeight, puestos: [number, number, number, number][] = F.f === 'alto' ? [[-999, -99, 9999, T.a + 2], [-999, H - T.b - 2, 9999, 9999]] : F.f === 'bajo' ? [[-999, -99, 9999, 58], [-99, 0, T.i + 2, 9999], [W - Math.max(1, T.d), 0, 9999, 9999], [T.i, H - 78, T.d ? T.i : T.i + 320, 9999]] : [[-999, -99, 9999, 84], [-99, 0, 112, 92 + 60 * 11], [W - Math.max(1, T.d), 0, 9999, 9999], [110, H - 112, 436, 9999]], ord = ps.map(p => ({ p, q: M.get(p.id) })).filter(a => a.q).sort((a, b) => b.q!.pr - a.q!.pr), vistos = new Set<string>()
    // en Sitios, lo que queda fuera de la vista se asoma por el borde del mapa
    const X0 = F.f === 'alto' ? 8 : T.i + 10, X1 = W - Math.max(1, T.d) - (F.f === 'alto' ? 7 : 12), Y0 = F.f === 'alto' ? T.a + 6 : F.f ? 62 : 94, Y1 = H - (F.f === 'alto' ? T.b + 8 : F.f ? 14 : 34), cx = (X0 + X1) / 2, cy = (Y0 + Y1) / 2, borde = J.nav.p === 'sitios' && !J.nav.id && X1 - X0 > 200
    const asoma = (n: HTMLElement, id: string, px: number, py: number) => { const w = 34, h = 34, mx = (X1 - X0) / 2 - w / 2, my = (Y1 - Y0) / 2 - h / 2, dx = px - cx, dy = py - cy, k = Math.min(mx / Math.max(1e-3, Math.abs(dx)), my / Math.max(1e-3, Math.abs(dy))), lado = Math.abs(dx) * my > Math.abs(dy) * mx
      for (let i = 0; i < 24; i++) { const o = (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 40, x = cx + (lado ? Math.sign(dx) * mx : lim(dx * k + o, -mx, mx)) - w / 2, y = cy + (lado ? lim(dy * k + o, -my, my) : Math.sign(dy) * my) - h / 2
        if (puestos.some(r => r[2] - r[0] < 400 && x < r[2] + 5 && x + w > r[0] - 5 && y < r[3] + 5 && y + h > r[1] - 5)) continue
        puestos.push([x, y, x + w, y + h]); const d = x > cx; n.style.transform = `translate3d(${Math.round(d ? x + w : x)}px,${Math.round(y)}px,0)` + (d ? ' translateX(-100%)' : ''); vistos.add(id); n.classList.add('borde'); return } }
    const fuera: typeof ord = []
    for (const { p, q } of ord) { const n = el.current.get(p.id); if (!n) continue; if (n.classList.contains('borde')) n.classList.remove('borde'); if (borde && q!.c.startsWith('lugar') && (!p.ve || p.x < X0 + 17 || p.x > X1 - 17 || p.y < Y0 + 38 || p.y > Y1)) { fuera.push({ p, q }); continue } let ve = p.ve && (q!.lejos ? p.d > 1300 : p.d < 7000); if (ve) { const w = +(n.dataset.w ??= String(n.offsetWidth || 90)), h = 38, x = p.x - w / 2, y = p.y - h; ve = !puestos.some(r => x < r[2] + 5 && x + w > r[0] - 5 && y < r[3] + 4 && y + h > r[1] - 4); if (ve) { puestos.push([x, y, x + w, y + h]); n.style.transform = `translate3d(${Math.round(x)}px,${Math.round(y)}px,0)`; vistos.add(p.id) } } }
    for (const { p } of fuera) asoma(el.current.get(p.id)!, p.id, p.x, p.y)
    for (const [i, n] of el.current) { const s = vistos.has(i) ? 'visible' : 'hidden'; if (n.style.visibility !== s) n.style.visibility = s } }; m.sucio = true; return () => { m.alPintar = () => { } } }, [m])
  return <div class="pines">{l.map(x => { const r = (n: HTMLElement | null) => { if (n) el.current.set(x.id, n); else el.current.delete(x.id) }, tx = <span class="tx">{x.t}{x.x2 && x.t && <small>{x.x2}</small>}</span>; return x.on ? <button key={x.id} ref={r} class={`pin ${x.c}`} aria-label={x.t || x.x2} style={{ visibility: 'hidden' }} onClick={x.on}>{x.logo && <Logo n={x.t} c={x.logo} t={26} />}{x.ic && <I n={x.ic} t={18} />}{x.t && tx}</button> : <span key={x.id} ref={r} class={`pin ${x.c}`} style={{ visibility: 'hidden' }}>{x.t}</span> })}</div>
}
/* ---------- barra, navegación, meta ---------- */
/** En el móvil no caben once botones: los cuatro de cada día a la vista y el resto en «Más». */
const corto = () => !!F.f && !F.ancha || F.f === 'bajo'
const HoyB = ({ S, t = 21 }: { S: Estado; t?: number }) => { const n = pendientes(S), on = J.nav.p === 'hoy' && !J.mas; return <button class={S.decisiones.length ? 'al' : `hoy ${on ? 'on' : ''}`} aria-current={on} onClick={() => va({ p: on ? 'ciudad' : 'hoy' })}><I n="agenda" t={t} /><span>Hoy</span>{n > 0 && <em>{n}</em>}</button> }
const DIAS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado']
/** Pausa, despacio, normal, rápido y muy rápido, en el orden en que se ven. */
const VELOZ: [number, string][] = [[0, 'Pausa'], [4, 'Despacio'], [1, 'Velocidad normal'], [2, 'Rápido'], [3, 'Muy rápido']]
const IC = [<svg viewBox="0 0 16 16"><path d="M3 2h4v12H3zM9 2h4v12H9z" /></svg>, <svg viewBox="0 0 16 16"><path d="M4 2l9 6-9 6z" /></svg>, <svg viewBox="0 0 16 16"><path d="M1 2l7 6-7 6zM8 2l7 6-7 6z" /></svg>, <svg viewBox="0 0 16 16"><path d="M0 3l5 5-5 5zM5.5 3l5 5-5 5zM11 3l5 5-5 5z" /></svg>, <svg viewBox="0 0 16 16"><path d="M2 2h2.6v12H2zM6.6 2l8 6-8 6z" /></svg>]
const CICLO = { expansion: ['Crece', 'sube'], desaceleracion: ['Se enfría', 'baja'], recesion: ['Recesión', 'baja'], recuperacion: ['Se recupera', 'sube'] } as const
/** La economía de un vistazo: el ciclo, los tipos y quién manda. */
function Pulso({ S }: { S: Estado }) { const c = CICLO[S.macro.fase], ir = (k: string) => () => { J.pestana.not = k; va({ p: 'noticias' }) }, q = pol(S).tram.length; return <div class="ch pulso"><button class="dato" onClick={ir('eco')}><small>Economía</small><b>{c[0]}</b></button><button class="dato" onClick={ir('fut')}><small>Euríbor</small><b>{n1(S.macro.euribor)} %</b></button><button class="dato" onClick={ir('pol')}><small>{q ? `${q} ${q === 1 ? 'ley' : 'leyes'} en trámite` : 'Gobierno'}</small><b>{gobierna(S, 'es').n}</b></button></div> }
/** Cuánto ha cambiado tu patrimonio en unas cuatro semanas. */
function Va({ S, p }: { S: Estado; p: number }) { const a = S.hist[S.hist.length - 5]?.v, k = a && a > 500 ? p / a - 1 : 0; return Math.abs(k) < .0005 ? null : <em class={k > 0 ? 'ok' : 'nal'} title="En las últimas cuatro semanas">{k > 0 ? '▲' : '▼'} {n1(Math.min(9.99, Math.abs(k)) * 100)} %</em> }
function Barra({ S }: { S: Estado }) {
  const p = patrimonio(S), sig = ETAPAS[S.etapa + 1], k = avance(S), vida = () => { J.pestana.vida = 'tu'; va({ p: 'vida' }) }
  return <div class="sup sombra"><button class="ch yo" onClick={vida}><Cara id={caraDeA(S.j.aspecto)} n={S.j.n} t={F.f ? 40 : 46} ed={edad(S)} g={S.j.fis?.g} /><span class="nom"><b>{S.j.n}</b><small>{ETAPAS[S.etapa].n}</small></span></button>
    <div class="ch cuentas"><button class="dato" title={sig ? `${sig.n} a los ${eur(sig.desde)}` : 'Última etapa'} onClick={() => va({ p: J.nav.p === 'patrimonio' ? 'ciudad' : 'patrimonio' })}><small>Patrimonio<Va S={S} p={p} /></small><b>{eur(p)}</b><span class="prog"><i style={{ width: k * 100 + '%' }} /></span></button><i class="raya" /><button class="dato" onClick={() => va({ p: 'banco' })}><small>En tu cuenta</small><b class={S.j.efectivo < 0 ? 'nal' : ''}>{eur(S.j.efectivo)}</b></button></div>
    <button class="ch opc" onClick={vida}><Aro v={S.j.energia} t={S.j.baja ? 'De baja' : 'Energía'} mal={S.j.energia < 30} /><Aro v={reputacion(S)} t="Reputación" /></button><Pulso S={S} /><div class="hueco" />
    <div class="ch tiempo"><span class="fecha">{fechaTxt(S.dia, !!F.f)}{F.f && ' ' + fecha(S.dia).getUTCFullYear()}<small>{DIAS[fecha(S.dia).getUTCDay()]}{!J.vel ? F.f ? ', pausa' : ', en pausa' : J.vel === 4 && <>, <span id="hora">{horaHoy()}</span></>}</small></span>{corto() && <HoyB S={S} t={19} />}<span class="vel">{VELOZ.map(([i, t]) => <button class={J.vel === i ? 'on' : ''} aria-label={t} title={t} aria-pressed={J.vel === i} onClick={() => velocidad(i)}>{IC[i]}</button>)}</span></div></div>
}
const PIE: Panel[] = ['ciudad', 'empresas', 'inversiones', 'noticias']
const NAV: [Panel, string][] = [['ciudad', 'Ciudad'], ['sitios', 'Sitios'], ['empresas', 'Empresas'], ['inversiones', 'Inversiones'], ['inmuebles', 'Inmuebles'], ['banco', 'Banco'], ['vida', 'Vida'], ['noticias', 'Noticias'], ['menu', 'Partida']]
function Navega({ S }: { S: Estado }) {
  const n: Partial<Record<Panel, number>> = { empresas: S.empresas.filter(viva).length, inmuebles: S.ops.filter(o => o.dat.sol).length, inversiones: S.ops.filter(o => ['startup', 'empresa', 'momento'].includes(o.tipo)).length }
  const c = corto(), uno = ([k, t]: [Panel, string]) => <button class={!J.mas && J.nav.p === k ? 'on' : ''} aria-current={J.nav.p === k} onClick={() => va({ p: F.f && J.nav.p === k && !J.nav.id ? 'ciudad' : k })}><I n={k === 'menu' ? 'partida' : k === 'patrimonio' ? 'cuentas' : k} t={21} /><span>{t}</span>{n[k] ? <em>{n[k]}</em> : null}</button>
  if (!c) return <div class="nav sombra"><nav class="ch"><HoyB S={S} />{NAV.map(uno)}</nav></div>
  const pie = NAV.filter(([k]) => PIE.includes(k)), mas: [Panel, string][] = [...NAV.filter(([k]) => !PIE.includes(k) && k !== 'menu'), ['patrimonio', 'Patrimonio'], ['menu', 'Partida']], en = mas.some(([k]) => k === J.nav.p)
  return <>{J.mas && <div class="tapa" onClick={() => { J.mas = false; pinta() }} />}<div class="nav sombra">{J.mas && <div class="mas sombra"><div class="ch">{mas.map(uno)}</div></div>}<nav class="ch">{pie.map(uno)}<button class={J.mas || en ? 'on' : ''} aria-expanded={J.mas} onClick={() => { J.mas = !J.mas; pinta() }}><I n="menu" t={21} /><span>Más</span>{!J.mas && n.inmuebles ? <em>{n.inmuebles}</em> : null}</button></nav></div></>
}
function Meta({ S }: { S: Estado }) {
  if (!S.meta) return S.empresas.some(viva) ? null : <div class="meta"><button class="ch" onClick={() => { J.pestana.emp = 'abrir'; va({ p: 'empresas' }) }}><I n="chispa" t={26} /><span class="cre"><b>Empieza tu primer negocio</b><p>Hay más de veinte que se montan con 0 €.</p></span></button></div>
  const n = negocio(S.meta), c = minimo(n), h = Math.max(0, tienes(S)), a = ahorroMes(S), f = c - h
  return <div class="meta"><button class="ch" onClick={() => va({ p: 'empresas', id: 'n:' + n.id })}><I n="diana" t={26} /><span class="cre"><b>{f > 0 ? `Meta: ${n.n.toLowerCase()}` : `Ya puedes abrir: ${n.n.toLowerCase()}`}</b><span class="prog"><i style={{ width: (c ? Math.min(100, h / c * 100) : 100) + '%' }} /></span><p>{f > 0 ? <>{eur(h)} de {eur(c)}. {a > 50 ? `Ahorrando ${eur(a)} al mes, ${f / a > 60 ? 'más de cinco años' : `${Math.ceil(f / a)} ${Math.ceil(f / a) === 1 ? 'mes' : 'meses'}`}.` : 'Con esta vida no ahorras nada cada mes.'}</> : 'Pulsa para ponerle nombre.'}</p></span></button></div> }
/* ---------- panel: a la derecha, o una hoja que sube desde abajo en el móvil ---------- */
/** En el panel ampliado, dos columnas sin huecos: cada pieza ocupa las filas de 2 px que mide. */
function encaja2(M: HTMLElement) {
  const mide = (x: Element) => { const e = x as HTMLElement, n = Math.ceil((e.offsetHeight + 14) / 2), v = 'span ' + n; if (e.style.gridRowEnd !== v) e.style.gridRowEnd = v }
  const o = new ResizeObserver(l => l.forEach(x => mide(x.target))), ve = () => { o.disconnect(); for (const e of M.querySelector('.cuerpo')?.children ?? []) { mide(e); o.observe(e) } }, m = new MutationObserver(ve)
  ve(); m.observe(M, { childList: true, subtree: true }); return () => { o.disconnect(); m.disconnect(); for (const e of M.querySelector('.cuerpo')?.children ?? []) (e as HTMLElement).style.gridRowEnd = '' }
}
function Hoja({ children }: { children: any }) {
  const r = useRef<HTMLDivElement>(null), gran = J.ancho && !F.f && innerWidth > 1180 && !J.paseo
  useEffect(() => gran ? encaja2(r.current!) : undefined, [gran])
  useEffect(() => { const m = J.m; if (!m) return; const o = new ResizeObserver(() => encaja(m)); o.observe(r.current!); return () => { o.disconnect(); requestAnimationFrame(() => J.paseo || encaja(m)) } }, [])
  const coge = (e: PointerEvent) => {
    const el = r.current!, q = e.target as Element, asa = !!q.closest('.asa'); if (F.f !== 'alto' || !asa && (!q.closest('.cab') || q.closest('button,input,select,a'))) return
    const h0 = el.offsetHeight, y0 = e.clientY, sup = document.querySelector<HTMLElement>('.sup')!, tope = el.offsetTop + h0 - sup.offsetTop - sup.offsetHeight - 8; let h = h0, y = y0, t = e.timeStamp, v = 0; el.style.transition = 'none'
    const mueve = (x: PointerEvent) => { if (x.pointerId !== e.pointerId) return; const dt = Math.max(1, x.timeStamp - t); v = v * .6 + (y - x.clientY) / dt * .4; y = x.clientY; t = x.timeStamp; h = lim(h0 + y0 - y, 60, tope); el.style.height = h + 'px' }
    const fin = (x: PointerEvent) => { if (x.pointerId !== e.pointerId) return; removeEventListener('pointermove', mueve); removeEventListener('pointerup', fin); removeEventListener('pointercancel', fin); el.style.transition = ''
      const g = h + (x.timeStamp - t < 90 ? v * 160 : 0), P: [typeof J.hoja, number][] = [['baja', Math.min(250, tope)], ['media', Math.min(tope, Math.max(tope * .66, 430))], ['entera', tope]]
      if (Math.abs(y0 - y) < 6) { if (asa) J.hoja = J.hoja === 'entera' ? 'media' : 'entera' } else if (g < 150) { va({ p: 'ciudad' }); return } else J.hoja = P.sort((a, b) => Math.abs(a[1] - g) - Math.abs(b[1] - g))[0][0]
      requestAnimationFrame(() => { el.style.height = '' }); pinta() }
    addEventListener('pointermove', mueve); addEventListener('pointerup', fin); addEventListener('pointercancel', fin)
  }
  return <div class={`marco sombra ${gran ? 'ancho' : ''}`} ref={r} data-h={J.hoja} onPointerDown={coge}>{F.f === 'alto' && <button class="asa" aria-label={J.hoja === 'entera' ? 'Encoger el panel' : 'Agrandar el panel'} onClick={e => { if (!e.detail) { J.hoja = J.hoja === 'entera' ? 'media' : 'entera'; pinta() } }}><i /></button>}{children}</div>
}
/* ---------- todo junto ---------- */
const PAN: Partial<Record<Panel, any>> = { sitios: Sitios, empresas: Empresas, inmuebles: Inmuebles, inversiones: Inversiones, banco: Banco, vida: Vida, noticias: Noticias, patrimonio: Patrimonio, menu: Menu, hoy: Hoy }
mideForma()
export function App() {
  usaJuego(); useEffect(() => { const f = () => { mideForma(); pinta() }; addEventListener('resize', f); return () => removeEventListener('resize', f) }, []); const cv = useRef<HTMLCanvasElement>(null), S = J.S, m = J.m
  useEffect(() => { let M: Mundo; try { M = new Mundo(cv.current!, 0, F.tactil) } catch (e) { J.error = 'Este equipo no puede mostrar la ciudad en 3D.'; pinta(); return } J.m = M; M.calidad = J.calidad; M.alPie = pinta; (window as any).m = M; (window as any).J = J; (window as any).pasea = pasea; (window as any).conduce = conduce
    M.carga((k, t) => { J.av = k; J.avT = t; pinta() }).then(async () => { M.ajusta(J.calidad); M.vuela({ x: -150, z: 300, d: 1250, az: .62, pol: 1.3 }); await listaPartidas(); await arrancaNube(); J.fase = 'inicio'; reloj(); conecta(); sigue(); setInterval(() => { if (J.fase === 'inicio' && !document.hidden) { M.m.az += .0011; M.sucio = true } }, 33); pinta() }).catch(e => { console.error(e); J.error = mac ? 'No se ha podido cargar la ciudad. Cierra la app y vuelve a abrirla.' : 'No se ha podido cargar la ciudad. Mira tu conexión y recarga la página.'; pinta() }) }, [])
  const et = S?.etapa ?? 0; useEffect(() => { document.documentElement.dataset.e = String(et); m?.etapa(et) }, [et, m]); useEffect(() => { if (m && J.fase !== 'carga') escena(S, m) })
  const P = S && J.fase === 'juego' ? PAN[J.nav.p] : null, not = S?.noticias[0]
  return <><div class="mundo"><canvas ref={cv} />{S && m && J.fase === 'juego' && !J.paseo && !J.coche && <Detras S={S} m={m} />}</div>{J.viaje && <div class="fundido" key={'f' + J.viaje} />}
    {J.fase === 'carga' && <div class="carga"><h1>Patrimonio</h1>{J.error ? <p>{J.error}</p> : <><span class="prog"><i style={{ width: J.av * 100 + '%' }} /></span><p>{J.avT || 'Abriendo la ciudad'}</p></>}</div>}
    {J.fase === 'inicio' && <Inicio />}{J.fase === 'nueva' && <Nueva />}
    {S && m && J.fase === 'juego' && J.paseo && <><Pantalla S={S} m={m} />{P && J.paseo.av >= 1 && <div class="cap con-panel"><Hoja key={J.nav.p}><aside class="panel ch"><Red k={J.nav.p + (J.nav.id ?? '') + JSON.stringify(J.pestana)}><P S={S} key={J.nav.id ?? ''} /></Red></aside></Hoja></div>}</>}
    {S && m && J.fase === 'juego' && J.coche && <AlVolante S={S} m={m} />}
    {S && m && J.fase === 'juego' && !J.paseo && !J.coche && <><Pines S={S} m={m} /><div class={`cap ${P ? 'con-panel' : ''} ${J.ancho ? 'con-ancho' : ''}`}><Barra S={S} /><Navega S={S} />{not && !P && <div class="tira sombra" style={S.meta || !S.empresas.some(viva) || J.avisos.length || S.decisiones.some(d => !J.luego.has(d.id)) ? undefined : { left: '118px' }}><button class="ch" onClick={() => va({ p: 'noticias' })}><I n="noticias" t={18} /><span><b class="neg">{not.t}</b>{not.x && <em>. {not.x}</em>}</span></button></div>}{P && <Hoja key={J.nav.p}><aside class="panel ch"><Red k={J.nav.p + (J.nav.id ?? '') + JSON.stringify(J.pestana)}><P S={S} key={J.nav.id ?? ''} /></Red></aside></Hoja>}</div></>}
    {(J.fase === 'inicio' || J.fase === 'juego' && !J.paseo && !J.coche && !(S && (detras(S) || teVes() || J.nav.p === 'vida' && (J.pestana.vida ?? 'tu') === 'tu')) && !(P && F.f === 'alto' && J.hoja === 'entera')) && <div class={`cap ${P ? 'con-panel' : ''} ${J.fase}`} style={{ pointerEvents: 'none' }}><span class="cred">© Colaboradores de OpenStreetMap</span></div>}
    {S && J.fase === 'juego' ? (J.paseo || J.coche ? (J.paseo ?? J.coche)!.av >= 1 && <div class="cap" style={{ zIndex: 12 }}><Esquina S={S} dentro /></div> : <div class={`cap ${P ? 'con-panel' : ''}`} style={{ zIndex: 12 }}><Esquina S={S}>{!P || !F.f ? <Meta S={S} /> : null}</Esquina></div>) : J.avisos.length > 0 && <div class="cap" style={{ zIndex: 30 }}><div class="esq" role="status">{J.avisos.map(a => <div key={a.id} class="av ch suelto"><span class={a.k === 'mal' ? 'nal' : ''}>{a.t}</span></div>)}</div></div>}
    {J.version && <button class="nueva ch" onClick={actualiza}><I n="orden" t={18} /><span>Hay una versión nueva</span><b>Actualizar</b></button>}{J.llega ? <Llega /> : J.choque ? <Choque /> : J.codigo ? <PonCodigo /> : J.fase === 'juego' && J.S?.fam?.fin && !J.paseo && !J.coche && <Adios S={J.S} key={J.S.fam.nac} />}</>
}
