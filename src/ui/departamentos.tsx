// Los departamentos de cada empresa: quién hay, cómo se trabaja, qué se les puede pedir y qué proyectos llevan.
import { useState } from 'preact/hooks'
import type { Empresa, Estado, Reto } from '../motor/tipos.ts'
import { eur, fechaTxt, pct } from '../motor/base.ts'
import { depsDe, nivelDep, normasDe, type Dep, type Norma } from '../datos/departamentos.ts'
import { RETOS, cubre, cuestaTarea, depProy, esperaNorma, fijaReto, gentes, hazTarea, hueco, jefe, maxProyectos, mideReto, opcion, pegaTarea, ponNorma, tareasDe } from '../motor/departamentos.ts'
import { cargo } from '../datos/carrera.ts'
import { proyectosDe } from '../motor/plan.ts'
import { Contratar } from './contratar.tsx'
import { Proyectos } from './plan.tsx'
import { J, haz, pest, tostada } from './juego.ts'
import { MANDOS, mandoDe } from '../motor/mando.ts'
import { Decidido, Propuestas, Quien } from './mando.tsx'
import { Organigrama, PideAqui } from './plazas.tsx'
import { B, Medidor, Seg, n0 } from './piezas.tsx'
import { Cara, I } from './iconos.tsx'
export const QUEHACE: Record<string, string> = { programador: 'Construye y mejora el producto.', marketing: 'Hace crecer la marca y trae clientes.', comercial: 'Consigue clientes y cuida a los grandes.', soporte: 'Atiende a quien compra y evita que se vaya.', almacen: 'Prepara unos 60 pedidos al día.', oficial: 'Hace las obras.', sala: 'Atiende a quien entra.', cocina: 'Prepara lo que sale a la mesa.', estetica: 'Atiende a cada cliente con cita.', sanitario: 'Pasa consulta. Sin titulados no puedes abrir.', recepcion: 'Recibe, cobra y organiza la agenda.', monitor: 'Da las clases y conoce a los clientes.', profesor: 'Da las clases.', tienda: 'Vende, repone y cobra.', limpieza: 'Hace el trabajo de cada contrato.', encargado: 'Lleva un local cuando tú no estás.', asesor: 'Atiende la cartera de clientes.', arquitecto: 'Dibuja, calcula y firma.', instalador: 'Sube al tejado y lo deja funcionando.', creativo: 'Graba y monta.', compliance: 'Vigila los límites y responde ante la CNMV. Los inversores grandes lo exigen.', director: 'Lleva la empresa por ti. Acierta según lo bien que elijas.', analista: 'Estudia cada inversión y saca adelante los encargos. Cuanto más alto el puesto, mejor ve los problemas.', financiero: 'Baja los gastos, cobra antes y consigue mejores préstamos.', rrhh: 'Atrae a mejores candidatos y consigue que la gente no se vaya.', abogado: 'Evita pleitos y multas, y negocia los contratos.', disenador: 'Mejora el producto y se vende con menos esfuerzo.', gestor: 'Acelera obras, visitas y alquileres.' }
/* ---------- lista ---------- */
export function Departamentos({ S, e }: { S: Estado; e: Empresa }) {
  const L = depsDe(e), d = L.find(d => d.id === J.pestana['d' + e.id]); if (d) return <Detalle key={d.id} S={S} e={e} d={d} />
  return <>{!!e.prop?.length && <section class="liso"><h2>Te proponen</h2><Propuestas l={e.prop.map(o => ({ e, o }))} /></section>}<Organigrama S={S} e={e} />
    {!!e.parte?.length && <section><h2>Lo que ha decidido tu equipo</h2><Decidido l={e.parte.slice(0, 5)} /></section>}<Objetivo S={S} e={e} />
    {!!e.imp?.length && <section><h2>Lo que se nota ahora</h2><div class="lista">{[...e.imp].sort((a, b) => a.fin - b.fin).map(i => <div class="fila"><span>{i.n}</span><span class="t2 peq nw">{i.fin - S.dia > 3000 ? 'para siempre' : `hasta el ${fechaTxt(i.fin, i.fin - S.dia < 300)}`}</span></div>)}</div></section>}</>
}
const QR: Record<Reto['q'], string> = { ventas: 'Vender más', beneficio: 'Ganar más', clientes: 'Más clientes' }
function Objetivo({ S, e }: { S: Estado; e: Empresa }) {
  const [q, sq] = useState<Reto['q']>('ventas'), r = e.reto, F = (q: Reto['q']) => q === 'clientes' && e.modelo !== 'fondo' ? (v: number) => `${n0(v)} clientes` : (v: number) => q === 'clientes' ? eur(v) : `${eur(v)} al mes`, ini = mideReto(e, q), no = e.meses.length < 3 ? 'Primero hacen falta tres meses de cuentas.' : ini <= 0 ? q === 'beneficio' ? 'Primero hay que dejar de perder dinero.' : 'Todavía no hay nada que medir.' : ''
  if (r) { const v = mideReto(e, r.q); return <section class="col g10"><h2>Objetivo del trimestre</h2><p><b class="neg">{QR[r.q]}:</b> llegar a {F(r.q)(r.v)} antes del {fechaTxt(r.fin, true)}.</p><Medidor t="Ahora" v={v} max={r.v} txt={pct(Math.max(0, v / r.v), 0)} /></section> }
  return <section class="col g10"><h2>Objetivo del trimestre</h2><Seg lleno l={(['ventas', 'beneficio', ...(e.op.clientes !== undefined ? ['clientes'] : [])] as Reto['q'][]).map(k => [k, k === 'clientes' && e.modelo === 'fondo' ? 'Más dinero de otros' : QR[k]])} a={q} on={k => sq(k as Reto['q'])} />{no ? <p class="t2 peq">{no}</p> : <><div class="rej rej3">{RETOS.map((x, i) => <button class="op" onClick={() => haz(S => fijaReto(S, e, q, i), 'Todos saben a dónde vais.')}><b>{x.n}</b><span class="t2">{x.x}</span><span class="t2">{F(q)(ini * (1 + x.k))}</span></button>)}</div><p class="t2 peq">Con una meta se vende algo más. Si se cumple, lo celebran; si es imposible, se queman.</p></>}</section>
}
/* ---------- un departamento ---------- */
function Detalle({ S, e, d }: { S: Estado; e: Empresa; d: Dep }) {
  const g = gentes(e, d), j = jefe(e, d), [c, sc] = useState(false), N = normasDe(e, d.id), T = tareasDe(e, d.id), P = proyectosDe(e).filter(p => depProy(e, p) === d.id), enMarcha = e.proys?.length ?? 0
  return <><section class="col g10"><button class="enl peq ini" style={{ alignSelf: 'flex-start', marginTop: 0 }} onClick={() => pest('d' + e.id, '')}>Todos los departamentos</button><div class="fila ini"><span class="icp"><I n={d.ic} /></span><span class="cre"><b class="gran2 bl">{d.n}</b><span class="t2">{d.x}</span></span></div>
    {g.length ? <div class="lista">{g.map(p => <button class="fila" onClick={() => pest('e' + e.id, 'equipo')}><span class="fila ini"><Cara id={p.cara} n={p.n} t={42} ed={p.edad} /><span><b>{p.n}</b><small class="bl">{cargo(p)}{p === j && d.id !== 'direccion' ? ', al frente' : ''}</small></span></span><span class={`peq ${p.animo < 45 ? 'nal' : 't2'}`}>{p.animo > 74 ? 'A gusto' : p.animo > 58 ? 'Bien' : p.animo > 45 ? 'Regular' : 'Quiere irse'}</span></button>)}</div> : <p>{d.sin}</p>}
    <B solo on={() => sc(!c)}>{c ? 'Dejar los currículums' : 'Elegir yo entre currículums'}</B></section>
    {!c && <PideAqui S={S} e={e} d={d} />}
    {c && <Contratar S={S} e={e} pu={d.pu} que={QUEHACE} />}
    {!!e.prop?.some(o => o.dep === d.id) && <section class="liso"><h2>Te propone</h2><Propuestas l={e.prop.filter(o => o.dep === d.id).map(o => ({ e, o }))} /></section>}<Quien S={S} e={e} d={d} />
    {!!e.parte?.some(p => p.dep === d.id) && <section><h2>Lo que ha decidido</h2><Decidido l={e.parte.filter(p => p.dep === d.id).slice(0, 4)} /></section>}
    {T.length > 0 && <section><h2>Qué podéis hacer ahora</h2><div class="lista">{T.map(t => { const no = pegaTarea(S, e, t), k = cuestaTarea(S, e, t) * (t.nom ? 1 : 1.21); return <div class="fila"><span class="cre"><b>{t.n}</b><small class="bl">{t.x}{t.p && t.p < .75 ? ' No siempre sale bien.' : ''}</small></span>{no ? <span class="t2 peq der" style={{ maxWidth: '128px' }}>{no}</span> : <B peq on={() => haz(S => { const r = hazTarea(S, e, t.id); if (r.mal) return r.t; tostada(r.t) })}>{k ? eur(k) : 'Hacerlo'}</B>}</div> })}</div></section>}
    {N.length > 0 && <section><h2>Cómo se trabaja aquí</h2><div class="lista">{N.map(n => <Regla key={n.id} S={S} e={e} n={n} />)}</div></section>}
    {P.length > 0 && <Proyectos S={S} e={e} l={P} t={`Proyectos${enMarcha ? ` (${enMarcha} de ${maxProyectos(e)} en marcha)` : ''}`} />}</>
}
function Regla({ S, e, n }: { S: Estado; e: Empresa; n: Norma }) {
  const [a, sa] = useState(false), o = opcion(e, n.id), f = esperaNorma(S, e, n.id)
  return <div class="col g10"><div class="fila"><span class="cre"><small class="bl">{n.t}</small><b>{o.n}</b><small class="bl">{o.x}</small></span>{f ? <span class="t2 peq der" style={{ maxWidth: '120px' }}>Podréis cambiarlo en {f} días</span> : <B peq on={() => sa(!a)}>{a ? 'Cerrar' : 'Cambiar'}</B>}</div>
    {a && !f && <div class="rej">{n.o.map(x => <button class={`op ${x.id === o.id ? 'on' : ''}`} onClick={() => { if (x.id === o.id || haz(S => ponNorma(S, e, n.id, x.id), `${x.n}.`)) sa(false) }}><b>{x.n}</b><span class="t2">{x.x}</span>{coste(x, e) && <span class="t2">{coste(x, e)}</span>}</button>)}</div>}</div>
}
const coste = (x: Norma['o'][number], e: Empresa) => { const n = e.plantilla.filter(p => !p.beca).length, L = [x.pers && `${eur(x.pers * Math.max(1, n))} al mes${n ? '' : ' por persona'}`, x.nom && `un ${pct(x.nom, 0)} más de sueldos`, x.pv && `un ${pct(x.pv, 1)} de las ventas`, x.fijo && `${eur(x.fijo)} al mes`].filter(Boolean); return L.length ? `Cuesta ${L.join(' y ')}.` : '' }
