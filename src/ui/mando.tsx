// Lo que tus responsables te proponen, lo que han decidido solos y hasta dónde les dejas llegar.
import type { Empresa, Estado } from '../motor/tipos.ts'
import { eur, fechaTxt } from '../motor/base.ts'
import { depsDe, type Dep } from '../datos/departamentos.ts'
import { MANDOS, aprueba, criterio, mandoDe, ponAlFrente, ponMando, rechaza, type Parte, type Propuesta } from '../motor/mando.ts'
import { gentes, jefe } from '../motor/departamentos.ts'
import { caraNombre } from '../datos/caras.ts'
import { J, haz, tostada } from './juego.ts'
import { Vuelta } from './decidido.tsx'
import { B, Barra } from './piezas.tsx'
import { Cara, I } from './iconos.tsx'
const IC_K: Record<string, string> = { tarea: 'chispa', proyecto: 'cohete', sube: 'sube', forma: 'birrete', echa: 'aviso', norma: 'papel' }
export const depN = (e: Empresa, id: string) => depsDe(e).find(d => d.id === id)?.n ?? 'Dirección'
const cuesta = (o: Propuesta) => [o.c > 1 ? eur(o.c) : '', (o.mes ?? 0) > 1 ? `${eur(o.mes!)} al mes` : ''].filter(Boolean).join(' y ')
/** Las propuestas que esperan tu sí o tu no. */
export function Propuestas({ l }: { l: { e: Empresa; o: Propuesta }[] }) {
  return <div class="col g10">{l.map(({ e, o }) => { const p = e.plantilla.find(p => p.id === o.q), otro = ['sube', 'echa', 'forma'].includes(o.k) ? e.plantilla.find(q => q.id === o.dat) : undefined, cara = o.k === 'gente' ? o.dat.cara ?? caraNombre(o.dat.n) : otro?.cara, k = cuesta(o)
    return <div class="tj prop" key={o.id}><div class="fila arr"><span class="fila ini arr cre">{cara ? <Cara id={cara} n={otro?.n ?? o.dat.n} t={50} /> : <span class="icp"><I n={IC_K[o.k] ?? 'chispa'} /></span>}<span class="cre"><b>{o.t}</b><small class="bl">{o.x}</small></span></span>{k && <b class="nw der">{k}</b>}</div>
      <div class="fila"><small class="cre">{o.n}, {depN(e, o.dep).toLowerCase()} de {e.n}</small><span class="fila g6"><B peq on={() => haz(S => { rechaza(S, e, o.id) }, p ? `${p.n.split(' ')[0]} lo entiende.` : undefined)}>Ahora no</B><B peq pri on={() => haz(S => { const r = aprueba(S, e, o.id); if (r.mal) return r.t; tostada(`Adelante. ${r.t}`) })}>Adelante</B></span></div></div> })}</div>
}
/** Lo que se ha decidido sin ti. */
export const Decidido = ({ l }: { l: (Parte & { e?: Empresa })[] }) => <div class="lista">{l.map(p => <div class="fila arr"><span class="cre"><b class={p.mal ? 'nal' : ''}>{p.t}</b><small class="bl">{p.n}{p.e ? `, ${p.e.n}` : ''}. {p.x}</small><Vuelta S={J.S!} id={p.h} /></span><span class="der nw t2 peq">{p.c ? <b class="bl">{eur(p.c)}</b> : null}{fechaTxt(p.d, true)}</span></div>)}</div>
/** Quién manda en el departamento y hasta dónde puede decidir. */
export function Quien({ S, e, d }: { S: Estado; e: Empresa; d: Dep }) {
  const g = gentes(e, d).filter(p => !p.beca), j = jefe(e, d), m = mandoDe(e, d.id), puesto = e.frente?.[d.id] !== undefined; if (!g.length) return null
  if (!j) return <section class="col g10"><h2>Poner a alguien al frente</h2><p class="t2 peq">Quien dirige propone ideas, contrata y resuelve problemas. Cobrará un 8 % más.</p><div class="lista">{g.slice(0, 6).map(p => <div class="fila"><span class="fila ini cre"><Cara id={p.cara} n={p.n} t={42} /><span><b>{p.n}</b><small class="bl">{criterio(p)}</small></span></span><B peq on={() => haz(S => ponAlFrente(S, e, d.id, p.id), `${p.n.split(' ')[0]} se pone al frente.`)}>Ponerle al frente</B></div>)}</div></section>
  const V = Math.max(1000, (e.meses.slice(-1)[0]?.ventas ?? 0) * .4, m.tope)
  return <section class="col g10"><h2>Cuánto decide {j.n.split(' ')[0]}</h2><p class="t2 peq">{criterio(j)}. {m.n === 0 ? 'Te trae cada idea antes de hacer nada.' : 'Lo que decida lo verás aquí y en «Hoy».'}</p><div class="rej rej3 uno">{MANDOS.map((x, i) => <button class={`op ${m.n === i ? 'on' : ''}`} aria-pressed={m.n === i} onClick={() => haz(() => { ponMando(e, d.id, { n: i as 0 | 1 | 2 }) })}><b>{x.t}</b><span class="t2">{x.x}</span></button>)}</div>
    {m.n === 1 && <Barra t="Sin preguntarte, hasta" v={m.tope} min={100} max={Math.ceil(V / 1000) * 1000} paso={100} set={v => haz(() => { ponMando(e, d.id, { tope: v }) })} />}{puesto && <button class="enl peq ini" style={{ alignSelf: 'flex-start' }} onClick={() => haz(S => ponAlFrente(S, e, d.id, null), 'Vuelve a su puesto de antes.')}>Quitarle del mando</button>}</section>
}
