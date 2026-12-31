// Salir: elegir plan, ver quién hay y hablar con quien quieras. La persona aparece en 3D a tu lado.
import type { Estado } from '../motor/tipos.ts'
import { eur, fecha } from '../motor/base.ts'
import { CLASES, SALIDAS, type Salida } from '../datos/salir.ts'
import { type Asistente, RATOS, aCasa, cuestaSalir, habla, humor, noSale, opciones, responde, resumen, sal, sigueLaNoche } from '../motor/salir.ts'
import { tienes } from '../motor/servicio.ts'
import { RUTA } from '../ruta.ts'
import { J, haz, pest, pinta } from './juego.ts'
import { B } from './piezas.tsx'
import { Cara, I } from './iconos.tsx'
const foto = (p: Salida) => `${RUTA}foto/${p.foto}.webp`, NIV = ['De barrio', 'Con empresa', 'Conocidos en la ciudad', 'Con fortuna']
const quien = (p: Salida) => `De ${p.ed[0]} a ${p.ed[1]} años. ${p.niv[0] === p.niv[1] ? NIV[p.niv[0]] : `${NIV[p.niv[0]]} o ${NIV[p.niv[1]].charAt(0).toLowerCase() + NIV[p.niv[1]].slice(1)}`}`
const TRAE = (p: Salida) => [p.neg >= .7 && 'Negocios', p.lig >= .4 && 'Citas', p.neg < .4 && 'Amistades', p.niv[1] === 3 && 'Gente importante'].filter(Boolean) as string[]
const nombre = (n: string) => n.split(' ')[0]
/** El aspecto de quien tienes delante: siempre el mismo para la misma persona. */
export function pinta3D(a: Asistente) { let h = 7; for (const c of a.p.id + a.p.n) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; return { aspecto: { piel: 1, pelo: 0, tono: 1, cuerpo: 1, sexo: a.sexo, cara: a.p.cara, edad: a.ped, guapo: a.lig ? 76 + h % 24 : 48 + h % 50, fuerza: a.ped > 58 ? 34 : 24 + (h >>> 8) % 56 }, ropa: a.p.ropa } }
export const hablandoCon = () => { const N = J.S?.noche; return N?.a ? { a: N.g[N.a.i], foto: foto(SALIDAS.find(p => p.id === N.id)!) } : null }
export function Salir({ S }: { S: Estado }) {
  const N = S.noche; if (N) return N.a ? <Charlando S={S} /> : <Sala S={S} />; const c = J.pestana.clase ?? 'todo', m = fecha(S.dia).getUTCMonth(), L = SALIDAS.filter(p => c === 'todo' || p.k === c).map(p => ({ p, no: noSale(S, p) })).sort((a, b) => +!!a.no - +!!b.no || +!!b.p.mes?.includes(m) - +!!a.p.mes?.includes(m) || a.p.e - b.p.e)
  return <><div class="chips">{CLASES.map(([k, n]) => <button class={c === k ? 'on' : ''} onClick={() => pest('clase', k)}>{n}</button>)}</div>
    <div class="planes-s">{L.map(({ p, no }) => { const e = cuestaSalir(S, p), pobre = tienes(S) < e; return <div class={`tj plan-s ${no ? 'cerrado' : ''}`} key={p.id}><span class="im"><img src={foto(p)} alt="" loading="lazy" draggable={false} />{p.mes && <i class="temp">{no ? 'De temporada' : 'Ahora'}</i>}<span class="tr">{TRAE(p).map(t => <i>{t}</i>)}</span></span><span class="tx"><b>{p.n}</b><small>{p.x}</small><small class="q">{quien(p)}</small><span class="fila">{no ? <small>{no}</small> : pobre ? <small>Te faltan {eur(e - tienes(S))}</small> : <B peq pri on={() => { J.vel = 0; if (haz(S => sal(S, p.id))) arriba() }}>{e ? `Ir por ${eur(e)}` : 'Ir, es gratis'}</B>}</span></span></div> })}</div></>
}
const arriba = () => { pinta(); for (const t of [30, 160]) setTimeout(() => document.querySelector('.con-panel .cuerpo')?.scrollTo(0, 0), t) }
function Sala({ S }: { S: Estado }) {
  const N = S.noche!, p = SALIDAS.find(x => x.id === N.id)!, hay = N.r > 0 && N.g.some(a => !a.fin)
  return <><section class="sala"><span class="im"><img src={foto(p)} alt="" draggable={false} /></span><div class="fila"><span class="cre"><h2>{p.n}</h2><p class="t2">{hay ? `Te da tiempo a hablar con ${N.r === RATOS ? 'tres personas' : N.r === 1 ? 'una persona más' : 'dos personas más'}.` : resumen(N)}</p></span><B pri={!hay} on={() => { haz(S => aCasa(S), hay ? 'Vuelves a casa.' : resumen(N)); pinta() }}>Irte a casa</B></div></section>
    <div class="invitados">{N.g.map((a, i) => <div class={`tj inv ${a.fin ? 'hecho ' + a.fin.k : ''}`} key={a.p.id}><Cara id={a.p.cara} n={a.p.n} t={88} ed={a.ped} g={a.lig ? 90 : 0} /><span class="cre"><b class="gr">{nombre(a.p.n)}, {a.ped}</b><small class="bl">{a.p.emp}. {a.p.que}.</small><small class="bl pis">{a.pis}</small>{a.fin ? <small class={`bl fin ${a.fin.k}`}>{a.fin.t}</small> : N.r > 0 ? <B peq pri on={() => { J.vel = 0; if (haz(S => habla(S, i))) arriba() }}>Hablar con {nombre(a.p.n)}</B> : <small class="bl">Ya se ha ido.</small>}</span>{a.lig && !a.fin && <i class="cor" title="Sin pareja"><I n="corazon" t={16} /></i>}</div>)}</div></>
}
function Charlando({ S }: { S: Estado }) {
  const N = S.noche!, A = N.a!, a = N.g[A.i], O = A.paso < 4 ? opciones(S) : [], v = Math.max(4, Math.min(100, (A.s + 12) / 36 * 100)), P = ['', '¿De qué le hablas?', '¿Qué le contestas?', '¿Cómo lo dejáis?'][A.paso]
  return <section class="platica"><div class="fila ini"><Cara id={a.p.cara} n={a.p.n} t={72} ed={a.ped} g={a.lig ? 90 : 0} /><span class="cre"><b class="gran2 bl">{a.p.n}</b><small class="bl">{a.ped} años. {a.p.emp}. {a.p.que}.</small><small class="bl pis">{a.pis}</small></span></div>
    <div class="humor"><div class={`barra ${A.s < -5 ? 'm' : ''}`}><i style={{ width: v + '%' }} /></div><small>{humor(A.s)}</small></div>
    <div class="dichos">{A.t.map((t, i) => <p class={['el', 'yo', 'pasa'][t.q]} key={i}>{t.x}</p>)}</div>
    {O.length ? <div class="col g8">{P && <b>{P}</b>}{O.map(o => <button class="b dec" onClick={() => { haz(S => responde(S, o.id)); baja() }}><span class="cre">{o.t}{o.x && <small class="bl">{o.x}</small>}</span></button>)}</div> : <div class="col g10"><p class={`fin ${a.fin?.k}`}>{a.fin?.t}</p><B pri on={() => { haz(S => sigueLaNoche(S)); arriba() }}>{N.r > 0 && N.g.some(q => !q.fin) ? 'Seguir por la sala' : 'Ver cómo ha ido'}</B>{a.fin?.k === 'bien' && a.fin.id && <B on={() => { haz(S => sigueLaNoche(S)); if (a.fin!.id === 'cita') pest('vida', 'familia'); else { J.pestana.gente = 'mios'; pest('quien', a.fin!.id!) } }}>{a.fin.id === 'cita' ? 'Ir a tus citas' : `Ver la ficha de ${nombre(a.p.n)}`}</B>}</div>}</section>
}
const baja = () => setTimeout(() => { const c = document.querySelector('.con-panel .cuerpo'); c?.scrollTo({ top: c.scrollHeight, behavior: 'smooth' }) }, 40)
