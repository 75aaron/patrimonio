// Tu mesa: lo que espera respuesta, lo que otros han decidido por ti y lo que viene.
import type { Empresa, Estado } from '../motor/tipos.ts'
import { pol, teToca } from '../motor/politica.ts'
import { ley } from '../datos/politica.ts'
import { espera, momentos, riesgoTxt, valorMomento } from '../motor/momento.ts'
import { filas } from '../motor/libros.ts'
import { pais } from '../datos/paises.ts'
import { activas, eur, fecha, fechaTxt, suma, viva } from '../motor/base.ts'
import { EVENTOS } from '../motor/eventos.ts'
import { consejo } from '../motor/consejo.ts'
import { mano } from '../motor/servicio.ts'
import { gastoMensual } from '../motor/jugador.ts'
import { cuotas, ingresoPersonal } from '../motor/banco.ts'
import { rentaBienes } from '../motor/bienes.ts'
import { RECADOS } from '../datos/servicio.ts'
import type { Parte, Propuesta } from '../motor/mando.ts'
import { useState } from 'preact/hooks'
import { ponMando } from '../motor/mando.ts'
import { J, haz, pest, pinta, va } from './juego.ts'
import { F } from './forma.ts'
import { Automaticas } from './avisos.tsx'
import { B, Cab, Cifra, Confirma, Tabs, mas } from './piezas.tsx'
import { Cara, I, Logo } from './iconos.tsx'
import { Propuestas } from './mando.tsx'
import { Huellas, Panel } from './decidido.tsx'
export const propuestas = (S: Estado): { e: Empresa; o: Propuesta }[] => S.empresas.filter(viva).flatMap(e => (e.prop ?? []).map(o => ({ e, o }))).sort((a, b) => a.o.fin - b.o.fin)
export const pendientes = (S: Estado) => S.decisiones.length + propuestas(S).length
/** Lo que tiene fecha: impuestos, obras, aperturas y recados. */
function viene(S: Estado): { d: number; t: string; x?: string; mal?: boolean; on?: () => void }[] {
  const L: ReturnType<typeof viene> = []; for (const h of S.j.deudaHacienda) L.push({ d: h.v, t: h.e > 0 ? `Pagas ${eur(h.e)} a Hacienda` : `Hacienda te devuelve ${eur(-h.e)}`, mal: h.e > 0 })
  for (const e of S.empresas.filter(viva)) { if (e.estado === 'tramite') L.push({ d: Math.max(e.abre, e.op.permiso ?? 0), t: `Abre ${e.n}`, on: () => va({ p: 'empresas', id: e.id }) }); for (const p of e.op.pedidos ?? []) L.push({ d: p.v, t: `Llegan ${Math.round(p.u)} unidades`, x: e.n }); if (e.reto) L.push({ d: e.reto.fin, t: 'Termina el objetivo del trimestre', x: e.n }); const c = [...e.porCobrar].sort((a, b) => b.e - a.e)[0]; if (c && c.e > 500 && c.v > S.dia) L.push({ d: c.v, t: `Cobráis ${eur(c.e)}`, x: e.n }) }
  for (const i of S.inmuebles) if (i.obra) L.push({ d: i.obra.fin, t: `Termina la obra de ${i.dir}`, on: () => va({ p: 'inmuebles', id: i.id }) }); const m = mano(S); for (const r of S.j.casa?.rec ?? []) L.push({ d: r.fin, t: `${m?.n.split(' ')[0] ?? 'Tu asistente'} termina: ${RECADOS.find(x => x.id === r.r)!.n.toLowerCase()}` })
  const not = (k: string) => () => { J.pestana.not = k; va({ p: 'noticias' }) }, inv = () => { J.pestana.inv = 'momento'; va({ p: 'inversiones' }) }, P = pol(S)
  for (const t of P.tram) { const l = ley(t.id); if (teToca(S, l).length) L.push({ d: t.vota, t: `Se vota: ${l.n}`, x: teToca(S, l)[0].t, on: not('pol') }) } for (const a of ['es', 'bcn', 'eeuu'] as const) if (P[a].prox - S.dia < 120) L.push({ d: P[a].prox, t: { es: 'Elecciones generales', bcn: 'Elecciones en Barcelona', eeuu: 'Elecciones en Estados Unidos' }[a], on: not('pol') })
  for (const m of momentos(S)) if (m.fin - S.dia < 120) L.push({ d: m.fin, t: `Cobras: ${m.n}`, x: eur(valorMomento(S, m)), on: inv }); for (const e of S.empresas.filter(viva)) { if (e.modelo === 'industria' && e.op.f) L.push({ d: e.op.f.fin, t: `Resultado de las pruebas de ${e.n}`, on: () => { J.pestana['e' + e.id] = 'dia'; va({ p: 'empresas', id: e.id }) } }); for (const q of e.paises ?? []) if (q.d > S.dia) L.push({ d: q.d, t: `${e.n} empieza en ${pais(q.p).n}` }) }
  return L.filter(x => x.d >= S.dia).sort((a, b) => a.d - b.d).slice(0, 7)
}
export function Hoy({ S }: { S: Estado }) {
  const t = J.pestana.hoy ?? 'hoy'
  const [todas, st] = useState(false), P = propuestas(S), D = [...S.decisiones].sort((a, b) => a.vence - b.vence), n = D.length + P.length, m = mano(S), V = viene(S), rb = rentaBienes(S), entra = ingresoPersonal(S) + Math.max(0, rb), sale = gastoMensual(S) + cuotas(S, 'personal') + Math.max(0, -rb)
  const parte = (S.huellas ?? []).filter(h => S.dia - h.d < 31 && h.n !== 'Tú')
  const mira = activas(S).filter(e => !e.delega).map(e => ({ e, c: consejo(S, e) })).filter(q => q.c).sort((a, b) => +!!b.c!.mal - +!!a.c!.mal).slice(0, 4), quieto = S.inmuebles.filter(i => i.de === 'personal' && i.uso === 'vacio' && !i.anuncio), h = fecha(S.dia).getUTCMonth()
  const ops = S.ops.filter(o => o.tipo === 'momento').map(o => ({ o, x: espera(S, o.dat as any, .6) })).filter(q => q.x.r > .045).sort((a, b) => b.x.r / b.x.e - a.x.r / a.x.e).slice(0, 2)
  const eq = S.empresas.filter(viva).filter(e => e.libros?.length).map(e => { const F = filas(S, e); return { e, v: suma(F, f => f.v), n: new Set(F.map(f => f.p.id)).size, g: suma(F, f => f.l.gan + f.v - f.l.caja - suma(Object.values(f.l.pos), p => p.c)) } }).filter(q => q.v > 0).sort((a, b) => b.v - a.v).slice(0, 3)
  const irA = (e: Empresa, t?: string) => { const [p, s] = (t ?? 'res').split(':'); J.pestana['e' + e.id] = p; if (s) J.pestana['m' + e.id] = s; va({ p: 'empresas', id: e.id }) }
  return <><Cab ic="agenda" ban="cab/hoy" t="Hoy" x={`${fechaTxt(S.dia)[0].toUpperCase()}${fechaTxt(S.dia).slice(1)}. ${n ? `${n === 1 ? 'Una cosa espera' : `${n} cosas esperan`} tu respuesta.` : h === 7 ? 'Media ciudad está de vacaciones y nada te reclama.' : 'Nada espera tu respuesta.'}`} /><Tabs l={[['hoy', 'Hoy'], ['dec', 'Decidido'], ['auto', 'Quién decide']]} a={t} on={k => pest('hoy', k)} /><div class="cuerpo">{t === 'auto' ? <Automaticas S={S} /> : t === 'dec' ? <Panel S={S} /> : <>
    {D.length > 0 && <section><h2>Tienes que decidir</h2><div class="lista">{D.map(d => { const E = EVENTOS[d.ev], q = d.vence - S.dia, e = S.empresas.find(e => e.id === d.dat?.e); return <button class="fila" onClick={() => { J.dec = d.id; J.luego.delete(d.id); if (F.f === 'alto') va({ p: 'ciudad' }); else pinta() }}><span class="fila ini cre">{e ? <Logo n={e.n} c={e.color} t={42} /> : <span class="icp a"><I n="decidir" /></span>}<span class="cre"><b>{E.tit(S, d.dat)}</b><small class="bl">{e ? e.n : 'Para ti'}</small></span></span><span class={`et ${q <= 3 ? 'r' : ''}`}>{q <= 1 ? 'Último día' : `${q} días`}</span></button> })}</div></section>}
    {P.length > 0 && <section class="liso col g10"><h2 style={{ margin: 0 }}>Tu equipo te propone</h2><Propuestas l={todas ? P : P.slice(0, 3)} />{P.length > 3 && <div class="fila ini g10 w"><B peq on={() => st(!todas)}>{todas ? 'Ver menos' : `Ver las otras ${P.length - 3}`}</B><Confirma peq si="Sí, que decidan sin preguntarme" on={() => haz(S => { for (const e of S.empresas.filter(viva)) if (e.prop?.length) { for (const d of new Set(e.prop.map(o => o.dep))) ponMando(e, d, { n: 2 }); e.prop = [] } }, 'Desde hoy deciden ellos y te lo cuentan.')}>Que lo decidan los jefes</Confirma></div>}</section>}
    {ops.length > 0 && <section><h2>Buen momento para</h2><div class="lista">{ops.map(({ o, x }) => <button class="fila" onClick={() => { J.pestana.inv = 'momento'; va({ p: 'inversiones' }) }}><span class="fila ini cre"><span class="icp a"><I n={o.dat.ic} /></span><span class="cre"><b>{o.t}</b><small class="bl">{o.dat.por}</small></span></span><span class="der nw"><b class="bl ok">+{Math.round(x.r * 100)} %</b><small>al año, riesgo {riesgoTxt(x.e).toLowerCase()}</small></span></button>)}</div></section>}
    {eq.length > 0 && <section><h2>Cómo invierte tu gente</h2><div class="lista">{eq.map(({ e, v, g, n }) => <button class="fila" onClick={() => { if (e.modelo === 'fondo') { J.pestana['m' + e.id] = 'equipo'; J.pestana['e' + e.id] = 'dia' } else J.pestana['e' + e.id] = 'libros'; va({ p: 'empresas', id: e.id }) }}><span class="fila ini cre"><Logo n={e.n} c={e.color} t={42} /><span class="cre"><b>{e.n}</b><small class="bl">{n === 1 ? 'Una persona lleva' : `${n} personas llevan`} {eur(v)}</small></span></span><span class={`der nw ${g >= 0 ? 'ok' : 'nal'}`}><b>{mas(g)}</b></span></button>)}</div></section>}
    <section><h2>Tu mes</h2><div class="cifras"><Cifra ic="arriba" t="Entra" v={eur(entra)} /><Cifra ic="abajo" t="Sale" v={eur(sale)} /><Cifra ic="hucha" t="Queda" v={mas(entra - sale)} k={entra >= sale ? 'ok' : 'nal'} /></div></section>
    {(mira.length > 0 || quieto.length > 0) && <section><h2>Dónde mirar</h2><div class="lista">{mira.map(({ e, c }) => <button class="fila" onClick={() => irA(e, c!.t)}><span class="fila ini cre"><Logo n={e.n} c={e.color} t={42} /><span class="cre"><b class={c!.mal ? 'nal' : ''}>{e.n}</b><small class="bl">{c!.x}</small></span></span><I n="sigue" t={18} /></button>)}{quieto.slice(0, 2).map(i => <button class="fila" onClick={() => va({ p: 'inmuebles', id: i.id })}><span class="fila ini cre"><span class="icp"><I n="inmuebles" /></span><span class="cre"><b>{i.dir}</b><small class="bl">Está vacío y sin anunciar.</small></span></span><I n="sigue" t={18} /></button>)}</div></section>}
    {parte.length > 0 && <section><h2>Han decidido por ti</h2><Huellas S={S} l={parte.slice(0, 6)} />{parte.length > 6 && <div style={{ marginTop: '11px' }}><B peq on={() => pest('hoy', 'dec')}>Ver las {parte.length} del último mes</B></div>}</section>}
    {V.length > 0 && <section><h2>Lo que viene</h2><div class="lista">{V.map(x => { const c = <><span class="cre"><b>{x.t}</b>{x.x && <small class="bl">{x.x}</small>}</span><span class={`peq nw ${x.mal ? 'nal' : 't2'}`}>{x.d - S.dia < 2 ? 'ya mismo' : fechaTxt(x.d, true)}</span></>; return x.on ? <button class="fila" onClick={x.on}>{c}</button> : <div class="fila">{c}</div> })}</div></section>}
    <section class="fila"><span class="fila ini cre">{m ? <Cara id={m.cara} n={m.n} t={50} /> : <span class="icp"><I n="agenda" /></span>}<span class="cre"><b>{m ? m.n : 'Nadie te ayuda con lo tuyo'}</b><small class="bl">{m ? S.j.casa!.rec.length ? 'Está con un recado.' : 'Libre para lo que necesites.' : 'Por unos 290 € al mes, alguien contesta, busca y organiza por ti.'}</small></span></span><B peq on={() => { J.pestana.vida = 'ayuda'; va({ p: 'vida' }) }}>{m ? 'Pedirle algo' : 'Verlo'}</B></section></>}
  </div></>
}
