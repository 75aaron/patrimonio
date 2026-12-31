// Pedir gente por departamentos: cuántas personas, de qué nivel y con qué sueldo. La empresa las va encontrando.
import { useState } from 'preact/hooks'
import type { Empresa, Estado } from '../motor/tipos.ts'
import { eur, fechaTxt, suma } from '../motor/base.ts'
import { gastoFijo } from '../motor/empresa.ts'
import { depsDe, nivelDep, type Dep } from '../datos/departamentos.ts'
import { PUESTOS } from '../datos/negocios.ts'
import { base, escala } from '../datos/carrera.ts'
import { cubre, gentes, hueco, jefe } from '../motor/departamentos.ts'
import { faltan } from '../motor/personas.ts'
import { cuantos, porLlegar } from '../motor/gente.ts'
import { MANDOS, mandoDe } from '../motor/mando.ts'
import { PAGAS, abrePlazas, ajustaPlaza, buscaPlaza, huecoPlazas, mesPlaza, pideGente, reparteGente, semanasPlaza, sueldoPlaza, topePlaza, type Pedido } from '../motor/plazas.ts'
import { haz, pest } from './juego.ts'
import { B, Cuantas, Seg, n0 } from './piezas.tsx'
import { Cara, I } from './iconos.tsx'
type Q = { S: Estado; e: Empresa }
type P1 = Omit<Pedido, 'dep'>
/** El puesto que más falta hace en ese departamento. */
const pide1 = (S: Estado, e: Empresa, d: Dep): P1 => { const f = faltan(S, e).find(f => d.pu.includes(f.puesto)), pu = f?.puesto ?? [...d.pu].sort((a, b) => cuantos(e, b) - cuantos(e, a))[0]; return { puesto: pu, n: 0, s: 1, ...(escala(pu).length > 1 ? { cat: Math.max(1, f?.cat ?? base(pu)) } : {}) } }
const uno = (s: string) => s[0].toLowerCase() + s.slice(1)
/** Puesto, nivel y sueldo de las plazas de un departamento. */
function Afina({ S, e, d, p, set }: Q & { d: Dep; p: P1; set: (p: P1) => void }) {
  const E = escala(p.puesto), s = p.s ?? 1
  return <div class="col g10 afina">{d.pu.length > 1 && <div class="chips">{d.pu.map(q => <button class={q === p.puesto ? 'on' : ''} onClick={() => set({ ...p, puesto: q, cat: escala(q).length > 1 ? Math.min(p.cat ?? 2, escala(q).length - 1) : undefined, n: Math.min(p.n, topePlaza(e, q)) })}>{PUESTOS[q].n}</button>)}</div>}
    {E.length > 1 && <label class="fila"><span>Nivel</span><select class="campo corto" value={p.cat} onChange={ev => set({ ...p, cat: +(ev.currentTarget as HTMLSelectElement).value })}>{E.map((x, i) => i ? <option value={i}>{x.n}</option> : null)}</select></label>}
    <div class="fila w"><span>{eur(sueldoPlaza(S, e, p.puesto, p.cat, s))}<small> al año cada persona</small></span><Seg l={PAGAS.map((x, i) => [String(i), x.n])} a={String(s)} on={k => set({ ...p, s: +k as 0 })} /></div></div>
}
/** Resumen de lo que se va a pedir, siempre a la vista mientras eliges. */
function Total({ S, e, L, hecho }: Q & { L: Pedido[]; hecho: () => void }) {
  const n = suma(L, p => p.n); if (!n) return null
  const m = suma(L, p => mesPlaza(S, e, p.puesto, p.cat, p.s) * p.n), b = suma(L, p => buscaPlaza(S, p.puesto, p.cat) * p.n), h = huecoPlazas(e), me = Math.max(0, e.caja - b) / Math.max(1, gastoFijo(S, e) + m)
  return <section class="col g10 fijo"><div class="fila"><span class="cre"><b class="gran2 bl">{n === 1 ? 'Una plaza nueva' : `${n0(n)} plazas nuevas`}</b><small class="bl">{eur(m)} más al mes, y {eur(b)} de búsqueda. {me > 36 ? 'La caja lo aguanta de sobra.' : `Sin vender nada más, la caja aguanta ${me < 1 ? 'menos de un mes' : `${Math.floor(me)} ${me < 2 ? 'mes' : 'meses'}`}.`}</small></span><B pri on={() => { if (haz(S => abrePlazas(S, e, L), n === 1 ? 'Plaza abierta. Ya están buscando.' : `${n0(n)} plazas abiertas. Ya están buscando.`)) hecho() }}>Abrir plazas</B></div>
    {n > h && <div class="aviso fila"><span>{h ? `Solo quedan ${n0(h)} sitios en la oficina.` : 'No cabe nadie más en la oficina.'} Entrarán cuando tengáis más espacio.</span><B peq on={() => pest('e' + e.id, 'oficina')}>Ver oficinas</B></div>}</section>
}
/** Un número y nada más: recursos humanos decide a qué departamento va cada persona. */
export function EnGeneral({ S, e }: Q) {
  const [n, sn] = useState(0), [s, ss] = useState<0 | 1 | 2>(1), [ver, sv] = useState(false); if (e.modelo === 'participada' || e.estado !== 'activa') return null
  const L = n ? reparteGente(S, e, n, s) : [], D = depsDe(e), t = suma(L, p => p.n), m = suma(L, p => mesPlaza(S, e, p.puesto, p.cat, p.s) * p.n), b = suma(L, p => buscaPlaza(S, p.puesto, p.cat) * p.n), h = huecoPlazas(e), me = Math.max(0, e.caja - b) / Math.max(1, gastoFijo(S, e) + m), w = L.length ? Math.max(...L.map(p => semanasPlaza(e, { ...p, id: '', ok: 0, d: 0, s }))) : 0, G = D.map(d => ({ d, n: suma(L, p => p.dep === d.id ? p.n : 0) })).filter(x => x.n).sort((a, b) => b.n - a.n), M = Math.max(1, ...G.map(x => x.n)), jefa = e.plantilla.find(p => p.puesto === 'rrhh')
  return <section class="col g10"><div class="fila"><span class="cre"><b class="neg bl">Contratar gente</b><small class="bl">Di cuántas personas quieres. {jefa ? `${jefa.n.split(' ')[0]}, de recursos humanos,` : 'Recursos humanos'} las reparte y las contrata.</small></span><Cuantas t="Personas nuevas" v={n} max={20000} set={sn} /></div>
    <div class="rapidos">{[5, 10, 25, 50, 100, 500].map(q => <button type="button" class={q === n ? 'on' : ''} onClick={() => sn(q)}>+{q}</button>)}</div>
    {t > 0 && <><div class="fila w"><span class="t2 peq">Sueldos</span><Seg l={PAGAS.map((x, i) => [String(i), x.n])} a={String(s)} on={k => ss(+k as 0)} /></div>
      <div class="col g6">{G.map(({ d, n }) => <div class="medidor"><span class="fila ini g6"><I n={d.ic} t={17} />{d.n}</span><div class="barra"><i style={{ width: n / M * 100 + '%' }} /></div><b>{n0(n)}</b></div>)}</div>
      <button class="enl" onClick={() => sv(!ver)}>{ver ? 'Ver menos' : 'Ver los puestos'}</button>{ver && <div class="lista">{L.map(p => { const E = escala(p.puesto); return <div class="fila"><span>{p.cat !== undefined && E[p.cat] ? E[p.cat].n : PUESTOS[p.puesto].n}<small class="bl">{eur(sueldoPlaza(S, e, p.puesto, p.cat, p.s))} al año</small></span><b>{n0(p.n)}</b></div> })}</div>}
      {t > h && <div class="aviso">{h ? `Ahora caben ${n0(h)} más.` : 'Ahora no cabe nadie más.'} Buscarán una oficina más grande y el resto irá entrando después.</div>}
      <div class="fila w"><small class="t2 cre">{eur(m)} más al mes, y {eur(b)} de búsqueda. {w >= 60 ? 'Tardarán más de un año.' : `Tardarán unas ${w} semanas.`} {me > 36 ? 'La caja lo aguanta de sobra.' : `Sin vender más, la caja aguanta ${me < 1 ? 'menos de un mes' : `${Math.floor(me)} ${me < 2 ? 'mes' : 'meses'}`}.`}</small><B pri on={() => { if (haz(S => pideGente(S, e, n, s), `${jefa ? jefa.n.split(' ')[0] : 'Recursos humanos'} ya está buscando a ${n0(t)}.`)) sn(0) }}>Contratar a {n0(t)}</B></div></>}</section>
}
/** Las búsquedas en marcha. */
export function Abiertas({ e, dep }: { e: Empresa; dep?: string }) {
  const L = (e.plazas ?? []).filter(p => !dep || p.dep === dep); if (!L.length) return null
  return <section><h2>Plazas abiertas</h2><div class="lista">{L.map(p => { const w = semanasPlaza(e, p), E = escala(p.puesto); return <div class="col g6"><div class="fila"><span class="cre"><b>{p.cat !== undefined && E[p.cat] ? E[p.cat].n : PUESTOS[p.puesto].n}</b><small class={`bl ${p.no && !(p.no === 'sitio' && e.mudanza) ? 'nal' : ''}`}>{p.no === 'sitio' ? e.mudanza ? `Entrarán en la oficina nueva, el ${fechaTxt(e.mudanza.dia, true)}` : 'Parado: no cabe nadie más' : p.no === 'dinero' ? 'Parado: no hay dinero para pagarles' : `${n0(p.ok)} de ${n0(p.n)} cubiertas, ${w >= 60 ? 'más de un año' : w === 1 ? 'una semana más' : `unas ${w} semanas más`}`}</small></span><Cuantas t={`Plazas de ${PUESTOS[p.puesto].n}`} v={p.n} min={p.ok} max={5000} set={n => haz(() => ajustaPlaza(e, p.id, n))} /></div><div class="barra"><i style={{ width: p.ok / p.n * 100 + '%' }} /></div></div> })}</div><p class="t2 peq" style={{ marginTop: '9px' }}>Bájalas hasta lo que ya está cubierto para dejar de buscar.</p></section>
}
/** Todos los departamentos con su contador de plazas nuevas. */
export function Organigrama({ S, e }: Q) {
  const D = depsDe(e), [v, sv] = useState<Record<string, P1>>({}), L: Pedido[] = D.filter(d => v[d.id]?.n).map(d => ({ dep: d.id, ...v[d.id] })), no = e.modelo === 'participada'
  return <><EnGeneral S={S} e={e} /><Abiertas e={e} /><section><h2>Departamentos</h2><p class="t2 peq">Si prefieres elegir tú, con + y − dices cuántas personas nuevas quieres en cada uno.</p><div class="lista">{D.map(d => { const g = gentes(e, d), j = jefe(e, d), f = cubre(e, d), falta = g.length ? f < .75 : hueco(e) > 0 && (d.id === 'finanzas' || d.id === 'rrhh'), N = d.pu.reduce((s, p) => s + cuantos(e, p), 0), ll = d.pu.reduce((s, p) => s + porLlegar(e, p), 0), p = v[d.id] ?? pide1(S, e, d), M = Math.max(...d.pu.map(q => topePlaza(e, q)))
    return <div class="col g10"><div class="fila"><button class="fila ini cre abre" onClick={() => pest('d' + e.id, d.id)}>{j ? <Cara id={j.cara} n={j.n} t={42} ed={j.edad} /> : <span class={`icp ic-${d.id}`}><I n={d.ic} /></span>}<span class="cre"><b>{d.n}{N > 0 && <span class="cta">{n0(N)}</span>}{ll > 0 && <span class="cta mas">+{n0(ll)}</span>}</b><small class="bl">{j ? `${j.n}. ${MANDOS[mandoDe(e, d.id).n].t}` : g.length ? 'Sin nadie al frente' : d.sin}</small>{d.id !== 'direccion' && (g.length || falta) ? <small class={`bl ${falta ? 'nal' : 'ok'}`}>{falta && !g.length ? 'Hace falta alguien' : nivelDep(f)}</small> : null}</span></button>{!no && M > 0 && <Cuantas t={`Plazas nuevas en ${d.n}`} v={p.n} max={topePlaza(e, p.puesto)} set={n => sv({ ...v, [d.id]: { ...p, n } })} />}</div>
      {p.n > 0 && <Afina S={S} e={e} d={d} p={p} set={p => sv({ ...v, [d.id]: p })} />}</div> })}</div>{e.plantilla.length < 5 && <p class="t2 peq" style={{ marginTop: '9px' }}>Aunque no haya nadie en un departamento, puedes decidir cómo se trabaja y pedir cosas. Con gente salen mejor.</p>}</section><Total S={S} e={e} L={L} hecho={() => sv({})} /></>
}
/** Lo mismo, dentro de un departamento. */
export function PideAqui({ S, e, d }: Q & { d: Dep }) {
  const [p, sp] = useState<P1>(() => ({ ...pide1(S, e, d), n: 0 })), M = topePlaza(e, p.puesto); if (e.modelo === 'participada' || Math.max(...d.pu.map(q => topePlaza(e, q))) < 1) return null
  return <><Abiertas e={e} dep={d.id} /><section class="col g10"><div class="fila"><span class="cre"><b class="neg bl">Plazas nuevas</b><small class="bl">Dices cuántas y recursos humanos las cubre, sin que mires currículums.</small></span><Cuantas t={`Plazas nuevas en ${d.n}`} v={p.n} max={M} set={n => sp({ ...p, n })} /></div>{p.n > 0 && <Afina S={S} e={e} d={d} p={p} set={sp} />}</section><Total S={S} e={e} L={p.n ? [{ dep: d.id, ...p }] : []} hecho={() => sp({ ...p, n: 0 })} /></>
}
