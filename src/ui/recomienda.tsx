// Lo que tu gente te recomienda sobre el precio y la publicidad. Tú tienes la última palabra.
import type { Empresa, Estado } from '../motor/tipos.ts'
import { cede, descarta, enTexto, frase, hazCaso, pendiente, ponCede, recomendadas, recomienda, type Cifra, type Consejo } from '../motor/cifras.ts'
import { J, cierraAviso, haz, va } from './juego.ts'
import { B, Interruptor } from './piezas.tsx'
import { I, Logo } from './iconos.tsx'
const may = (s: string) => s[0].toUpperCase() + s.slice(1)
const pon = (e: Empresa, k: Cifra) => haz(S => hazCaso(S, e, k), k === 'precio' ? 'Precio cambiado.' : 'Publicidad cambiada.')
/** Debajo del precio o de la publicidad: la cifra que pondrían ellos, con un botón para hacerles caso. */
export function Recomienda({ S, e, k }: { S: Estado; e: Empresa; k: Cifra }) {
  const c = recomienda(S, e, k), p = c && pendiente(S, e, k), ce = cede(S, e, k); if (!c) return null
  return <div class="col g10">{!ce && (p ? <div class="reco"><span class="icp ch36"><I n="chispa" t={19} /></span><span class="cre"><b class="bl">{c.quien.split(' ')[0] === 'Tu' ? c.quien : c.quien.split(' ')[0]} recomienda {frase(S, e, c)}</b><small class="bl">{c.x}</small></span><span class="fila ini g6"><B peq pri on={() => pon(e, k)}>Ponerlo</B><B peq on={() => haz(S => descarta(S, e, k))}>No</B></span></div> : <p class="t2 peq">{k === 'precio' ? 'Tu gente ve bien este precio.' : 'Tu gente ve bien lo que gastas.'} {c.x}</p>)}
    {e.plantilla.length > 0 && <Interruptor v={ce} t={k === 'precio' ? 'Que el precio lo decida el equipo' : 'Que el gasto lo decida el equipo'} x={ce ? 'Lo cambian ellos cada semana, sin preguntarte.' : 'Ahora lo decides tú. Ellos solo recomiendan.'} on={() => haz(() => ponCede(e, k, !ce))} />}</div>
}
/** Todas las recomendaciones de todas tus empresas. */
export function Recomendaciones({ S }: { S: Estado }) {
  const L = recomendadas(S); if (!L.length) return null
  return <section class="col g10"><div class="fila"><h2 style={{ margin: 0 }}>Tu gente te recomienda</h2>{L.length > 1 && <B peq on={() => haz(S => { for (const { e, c } of L) hazCaso(S, e, c.k) }, `${L.length} cambios hechos.`)}>Poner los {L.length}</B>}</div><div class="lista">{L.map(({ e, c }: { e: Empresa; c: Consejo }) => <div class="fila w"><button class="fila ini cre" onClick={() => { J.pestana['e' + e.id] = 'dia'; va({ p: 'empresas', id: e.id }) }}><Logo n={e.n} c={e.color} t={38} /><span class="cre"><b class="bl">{may(frase(S, e, c))}</b><small class="bl">{e.n}. {c.k === 'ads' ? `Ahora, ${enTexto(S, e, 'ads', c.hoy)}. ` : e.modelo === 'local' || e.modelo === 'industria' ? '' : `Ahora, ${enTexto(S, e, 'precio', c.hoy)}. `}{c.x}</small></span></button><span class="fila ini g6"><B peq pri on={() => pon(e, c.k)}>Ponerlo</B><B peq on={() => haz(S => descarta(S, e, c.k))}>No</B></span></div>)}</div></section>
}
/** Los botones del aviso de la esquina. */
export function PieCifra({ S, a }: { S: Estado; a: { id: number; e?: string; dat?: any } }) {
  const e = S.empresas.find(e => e.id === a.e), k = a.dat as Cifra | undefined, ver = () => { cierraAviso(a.id); if (e) { J.pestana['e' + e.id] = 'dia'; va({ p: 'empresas', id: e.id }) } else { J.pestana.emp = 'mias'; va({ p: 'empresas' }) } }
  return <span class="fila ini pies">{e && k && <button class="enl peq" onClick={() => { cierraAviso(a.id); pon(e, k) }}>Ponerlo</button>}<button class="enl peq" onClick={ver}>Ver</button>{e && k && <button class="enl peq" onClick={() => { cierraAviso(a.id); haz(S => descarta(S, e, k)) }}>No</button>}</span>
}
