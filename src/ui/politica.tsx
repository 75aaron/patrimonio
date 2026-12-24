// Quién gobierna, qué dicen las encuestas, qué leyes vienen y cómo te tocan.
import { useState } from 'preact/hooks'
import type { Estado } from '../motor/tipos.ts'
import { activas, eur, fechaTxt, pct } from '../motor/base.ts'
import { AMBITOS, BLOQUES, VIAS, ley, type Ley } from '../datos/politica.ts'
import { costeVia, gobierna, influye, pol, teToca, type EnMarcha } from '../motor/politica.ts'
import { haz, tostada } from './juego.ts'
import { B, Seg, Vacio, n0 } from './piezas.tsx'
import { I } from './iconos.tsx'
const anos = (d: number) => d < 45 ? `${Math.max(1, d)} días` : d < 700 ? `${Math.round(d / 30.4)} meses` : `${Math.round(d / 365)} años`, SED = { es: 'columnas', bcn: 'ciudad', eeuu: 'mundo' } as const
export const Toca = ({ S, l }: { S: Estado; l: Ley }) => { const t = teToca(S, l); return t.length ? <div class="rasgos">{t.map(x => <span class={x.bien ? 'si' : 'no'}>{x.t}</span>)}</div> : <p class="t2 peq">A lo que tienes hoy no le afecta.</p> }
export function Politica({ S }: { S: Estado }) {
  const P = pol(S), [a, sa] = useState<'es' | 'bcn' | 'eeuu'>('es'), G = P[a], g = gobierna(S, a), B0 = [...BLOQUES[a]].sort((x, y) => (G.enc[y.id] ?? 0) - (G.enc[x.id] ?? 0)), q = G.prox - S.dia, T = [...P.tram].sort((x, y) => x.vota - y.vota), V = [...P.vigor].sort((x, y) => y.d - x.d)
  return <><section class="col g10"><div class="fila w"><h2 style={{ margin: 0 }}>Quién gobierna</h2><Seg l={[['es', 'España'], ['bcn', 'Barcelona'], ['eeuu', 'Estados Unidos']]} a={a} on={k => sa(k as 'es')} /></div><div class="fila ini"><span class="icp" style={{ background: g.c, color: '#fff' }}><I n={SED[a]} /></span><span class="cre"><b class="gran2 bl">{g.n}</b><small class="bl">{g.x}</small></span></div>
    <div><p class="peq" style={{ marginBottom: '7px' }}>{q < 1 ? 'Hoy se vota.' : `Elecciones en ${anos(q)}, el ${fechaTxt(G.prox)}.`} Así van las encuestas:</p><div class="votos">{B0.map(b => <i style={{ width: (G.enc[b.id] ?? 0) + '%', background: b.c }} title={`${b.n}: ${pct((G.enc[b.id] ?? 0) / 100, 0)}`} />)}</div><div class="leyenda" style={{ marginTop: '9px' }}>{B0.map(b => <span><i style={{ background: b.c }} />{b.n} <b>{pct((G.enc[b.id] ?? 0) / 100, 0)}</b></span>)}</div></div>
    <p class="t2 peq">Los partidos son inventados. Ninguno es mejor para todo: cada uno ayuda a unos negocios y complica otros.</p></section>
    <section class="liso col g10"><h2>Leyes que se están discutiendo</h2>{T.length ? T.map(t => <Tramite key={t.id} S={S} t={t} />) : <Vacio>Ahora mismo no se discute nada que te afecte.</Vacio>}</section>
    {V.length > 0 && <section><h2>En vigor</h2><div class="lista">{V.slice(0, 8).map(v => { const l = ley(v.id); return <div class="col g6"><div class="fila arr"><span class="cre"><b>{l.n}</b><small class="bl">{l.x}</small></span><span class="t2 peq nw der">{AMBITOS[l.amb].n}<span class="bl">{v.fin ? `hasta ${fechaTxt(v.fin).slice(-4)}` : `desde ${fechaTxt(v.d).slice(-4)}`}</span></span></div><Toca S={S} l={l} /></div> })}</div></section>}
    {P.hist.length > 0 && <section><h2>Lo último</h2><div class="lista">{P.hist.slice(0, 8).map(h => <div class="fila"><span class="cre">{h.t}</span><span class="t2 peq nw">{fechaTxt(h.d, true)}</span></div>)}</div></section>}</>
}
function Tramite({ S, t }: { S: Estado; t: EnMarcha }) {
  const l = ley(t.id), [a, sa] = useState<1 | -1 | 0>(0), E = activas(S).filter(e => e.forma === 'sl'), [de, sd] = useState('personal'), e = E.find(e => e.id === de), q = t.vota - S.dia, k = Math.max(.02, Math.min(.98, t.p + t.tuyo))
  return <article class="tj cv"><header class="fila arr"><span class="cre"><b class="g">{l.n}</b><small class="bl">{AMBITOS[l.amb].n}. Se vota en {anos(q)}, el {fechaTxt(t.vota, true)}.</small></span><span class="der nw"><b class="gran2 bl">{pct(k, 0)}</b><small>de que salga</small></span></header><p>{l.x}</p><div class="voto"><i style={{ width: k * 100 + '%' }} /></div><Toca S={S} l={l} />
    {Math.abs(t.tuyo) > .004 && <p class="peq">Lo que has hecho la ha movido {n0(Math.abs(t.tuyo) * 100) === '0' ? 'menos de un punto' : `unos ${n0(Math.abs(t.tuyo) * 100)} puntos`} {t.tuyo > 0 ? 'a favor' : 'en contra'}.</p>}
    {a ? <div class="col g10">{E.length > 0 && <label class="fila"><span>Lo paga</span><select class="campo" value={de} onChange={ev => sd((ev.currentTarget as HTMLSelectElement).value)}><option value="personal">Tu cuenta: {eur(S.j.efectivo)}</option>{E.map(e => <option value={e.id}>{e.n}: {eur(e.caja)}</option>)}</select></label>}<div class="lista">{VIAS.map(v => { const ya = t.vias.includes(v.id), no = S.j.red < v.red; return <div class="fila"><span class="cre"><b>{v.n}</b><small class="bl">{no ? `Hacen falta más contactos: tienes ${n0(S.j.red)} de ${v.red}.` : v.x}</small></span>{ya ? <span class="et">Hecho</span> : <B peq no={no} on={() => haz(S => { const r = influye(S, t.id, v.id, a, e); if (r.mal) return r.t; tostada(r.t) })}>{eur(costeVia(S, v.id) * 1.21)}</B>}</div> })}</div><B solo peq on={() => sa(0)}>Dejarlo</B></div>
      : <div class="fila ini g6 w"><B peq on={() => sa(1)}>Apoyarla</B><B peq on={() => sa(-1)}>Oponerse</B><span class="t2 peq">Todo dentro de la ley y a la vista.</span></div>}</article>
}
