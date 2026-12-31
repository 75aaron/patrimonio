// Tus cosas: lo que conduces, lo que llevas puesto, lo que tienes en casa y lo que podrías comprarte.
import { tienes } from '../motor/servicio.ts'
import { useState } from 'preact/hooks'
import type { Estado } from '../motor/tipos.ts'
import { eur, pct } from '../motor/base.ts'
import { COMPRAS, type CatCompra, type Compra } from '../datos/marcas.ts'
import { DONDE, JOYAS, RELOJES } from '../datos/joyas.ts'
import { auto } from '../datos/autos.ts'
import { compra, enUso, llevaPuesto, ponte, repara, averiado } from '../motor/llevar.ts'
import { comprarCosa, confort, venderCosa } from '../motor/jugador.ts'
import { RUTA } from '../ruta.ts'
import { F } from './forma.ts'
import { J, haz, pest, pinta } from './juego.ts'
import { B, Confirma, Interruptor, Medidor } from './piezas.tsx'
import { I, IC_CAT } from './iconos.tsx'
import { conduce } from './volante.tsx'
export const CAT: Record<CatCompra, string> = { coche: 'Coches y motos', reloj: 'Relojes', joya: 'Joyas', bolso: 'Bolsos y complementos', hogar: 'Para casa', diseno: 'Muebles de autor', arte: 'Arte', capricho: 'Antojos', barco: 'Barcos', aire: 'Por el aire' }
/** Lo que tiene modelo en 3D tiene también foto. */
const foto = (id: string) => auto(id) || RELOJES[id] || JOYAS[id] ? `${RUTA}foto/cosas/${id}.webp` : null
const encima = (c: Compra) => c.cat === 'reloj' || c.cat === 'joya'
/** Miras algo de cerca en tu personaje, sea tuyo o no. */
const mira = (id: string | null) => { J.prueba = id; if (id && F.f === 'alto') J.hoja = 'media'; pinta() }
const precio = (S: Estado, c: Compra) => c.e * S.macro.precios
const luego = (S: Estado, c: Compra) => [c.mes ? `${eur(c.mes * S.macro.precios)} al mes` : '', c.dep > .03 ? `pierde un ${pct(c.dep, 0)} al año` : c.dep < 0 ? 'suele ganar valor' : c.dep < .015 ? 'conserva su valor' : ''].filter(Boolean).join(', ').replace(/^./, l => l.toUpperCase())
/** El concesionario solo deja las llaves a quien podría comprarlo. */
export const puedeProbar = (S: Estado, c: Compra) => tienes(S) >= precio(S, c) * .35
const Pieza = ({ c }: { c: Compra }) => <span class="icp gr" style={c.color ? { background: `linear-gradient(150deg,color-mix(in srgb,${c.color} 62%,#fff),${c.color} 60%)`, color: '#fff' } : undefined}><I n={IC_CAT[c.cat]} t={26} /></span>
/* ---------- lo que ya tienes ---------- */
function Mia({ S, c, i }: { S: Estado; c: Compra; i: number }) {
  const x = S.j.cosas[i], f = foto(c.id), usa = llevaPuesto(S, c.id), co = c.cat === 'coche', pone = encima(c) || c.cat === 'bolso', ver = encima(c) && !J.paseo, golpe = (x.golpe ?? 0) * .8
  const datos = <small>{co && x.km ? `${x.km.toLocaleString('es-ES', { maximumFractionDigits: 0 })} km. ` : ''}Vale {eur(x.v)}, te costó {eur(x.e)}</small>
  const vende = <Confirma peq si={`Sí, por ${eur(x.v * .92)}`} on={() => haz(S => venderCosa(S, i), 'Vendido.')}>Vender</Confirma>
  const usar = pone ? <B peq pri={!usa} on={() => { if (haz(S => ponte(S, c.id)) && encima(c)) mira(usa ? null : c.id) }}>{usa ? 'Quitártelo' : 'Ponértelo'}</B> : null
  if (!f) return <div class="fila"><span class="fila ini cre"><Pieza c={c} /><span class="cre"><b>{c.n}</b><small class="bl">{datos}</small></span></span><span class="fila g6">{usar}{vende}</span></div>
  return <div class={`tj ficha cosa ${J.prueba === c.id ? 'mirada' : ''}`}>{ver ? <button class="im" aria-label={`Ver de cerca: ${c.n}`} onClick={() => mira(J.prueba === c.id ? null : c.id)}><img src={f} alt="" loading="lazy" draggable={false} />{usa && <span class="et b0">Lo llevas</span>}</button> : <span class="im"><img src={f} alt="" loading="lazy" draggable={false} />{usa && <span class="et b0">{co ? 'El que usas' : 'Lo llevas'}</span>}</span>}
    <span class="tx"><b>{c.n}</b>{datos}{golpe > 1 && <small class="nal">{x.roto ? (averiado(S, c.id) ? 'No arranca: ' : 'Lleva ') + x.roto : 'Tiene un golpe'}</small>}<span class="acc">{co ? <B peq pri no={S.j.baja > 0 || averiado(S, c.id)} on={() => conduce(c.id)}><I n="volante" t={16} />Conducir</B> : usar}{golpe > 1 && <B peq on={() => haz(S => repara(S, c.id), 'Como nuevo.')}>Arreglarlo por {eur(golpe)}</B>}{co && !usa && <B peq on={() => haz(S => ponte(S, c.id), 'Desde hoy vas con este.')}>Usarlo a diario</B>}{vende}</span></span></div>
}
/* ---------- lo que está en venta ---------- */
function EnVenta({ S, c }: { S: Estado; c: Compra }) {
  const f = foto(c.id), p = precio(S, c), falta = p - tienes(S), co = c.cat === 'coche', ver = encima(c) && !J.paseo
  const compraYa = falta > 0 ? <span class="t2 peq">Te faltan {eur(falta)}</span> : <Confirma peq si={`Sí, pagar ${eur(p)}`} on={() => { if (haz(S => comprarCosa(S, c.id), `${c.n}: tuyo.`) && encima(c)) mira(c.id) }}>Comprar</Confirma>
  if (!f) return <div class="fila arr"><span class="fila ini cre"><Pieza c={c} /><span class="cre"><b>{c.n}</b><small class="bl">{c.frase}</small><small class="bl">{luego(S, c)}</small></span></span><span class="col der nw" style={{ alignItems: 'flex-end' }}><b>{eur(p)}</b>{compraYa}</span></div>
  return <div class={`tj ficha cosa ${J.prueba === c.id ? 'mirada' : ''}`}>{ver ? <button class="im" aria-label={`Probarte: ${c.n}`} onClick={() => mira(J.prueba === c.id ? null : c.id)}><img src={f} alt="" loading="lazy" draggable={false} /></button> : <span class="im"><img src={f} alt="" loading="lazy" draggable={false} /></span>}
    <span class="tx"><b>{c.n}</b><small>{c.frase}</small><small>{luego(S, c)}</small><span class="fila pre"><b class="nw">{eur(p)}</b></span><span class="acc">{compraYa}{ver && <B peq on={() => mira(J.prueba === c.id ? null : c.id)}>{J.prueba === c.id ? 'Quitártelo' : 'Probártelo'}</B>}{co && !S.j.baja && auto(c.id) && puedeProbar(S, c) && <B peq on={() => conduce(c.id)}>Probarlo</B>}</span></span></div>
}
/** Arriba del todo, lo que te estás probando. */
function Probador({ S }: { S: Estado }) {
  const c = J.prueba ? compra(J.prueba) : undefined; if (!c || J.paseo) return null; const ya = S.j.cosas.some(q => q.id === c.id), p = precio(S, c), falta = p - tienes(S)
  return <div class="probador"><span class="cre"><b>{c.n}</b><small class="bl">{c.cat === 'joya' ? DONDE[JOYAS[c.id].en] : 'En tu muñeca'}{ya ? '' : `, ${eur(p)}`}</small></span>{!ya && falta <= 0 && <B pri peq on={() => haz(S => comprarCosa(S, c.id), `${c.n}: tuyo.`)}>Comprar</B>}{ya && !llevaPuesto(S, c.id) && <B pri peq on={() => haz(S => ponte(S, c.id))}>Ponértelo</B>}<B peq on={() => mira(null)}>Alejar</B></div>
}
/** Escaparate de una categoría, con lo que ya tienes de ella. */
export function Tienda({ S, c }: { S: Estado; c: string }) {
  const [solo, ss] = useState(false), mias = S.j.cosas.map((x, i) => ({ i, d: compra(x.id)! })).filter(q => q.d?.cat === c), l = COMPRAS.filter(x => x.cat === c && !x.viejo && !mias.some(m => m.d.id === x.id)).sort((a, b) => a.e - b.e), v = l.filter(x => !solo || precio(S, x) <= tienes(S)), conFoto = l.some(x => foto(x.id)), caja = conFoto ? 'rej' : 'lista', casa = c === 'hogar' || c === 'diseno'
  return <><Probador S={S} />{casa && <section class="col g10"><Medidor t="Comodidad en casa" v={Math.min(100, confort(S) / 22 * 100)} /><p class="t2 peq">Descansas mejor y aguantas semanas más largas. Lo grande no cabe en cualquier piso.</p></section>}
    {mias.length > 0 && <section class={conFoto ? 'liso' : ''}><h2>Lo tuyo</h2><div class={caja}>{mias.map(({ i, d }) => <Mia key={i + d.id} S={S} c={d} i={i} />)}</div></section>}
    <section class={conFoto ? 'liso' : ''}><div class="fila"><h2>En venta</h2></div>{l.length > 12 && <div style={{ marginBottom: '12px' }}><Interruptor t="Solo lo que puedes pagar hoy" v={solo} on={() => ss(!solo)} /></div>}{v.length ? <div class={caja}>{v.map(x => <EnVenta key={x.id} S={S} c={x} />)}</div> : <p class="t2">Con {eur(S.j.efectivo)} todavía no te llega para nada de esto.</p>}</section>
    {!casa && <p class="t2 peq">Lo que se ve de ti abre puertas. Si gastas por encima de lo que tienes, los bancos lo notan.</p>}</>
}
export const Compras = ({ S }: { S: Estado }) => { const c = J.pestana.cat ?? 'coche', n = (k: string) => new Set(S.j.cosas.filter(x => compra(x.id)?.cat === k).map(x => x.id)).size; return <><div class="chips">{(Object.keys(CAT) as CatCompra[]).map(k => <button class={k === c ? 'on' : ''} onClick={() => pest('cat', k)}>{CAT[k]}{n(k) ? ` (${n(k)})` : ''}</button>)}</div><Tienda key={c} S={S} c={c} /></> }
/** Si ahora toca verte a ti en vez de tu casa o la ciudad. */
export const teVes = () => !!J.prueba || J.nav.p === 'vida' && J.pestana.vida === 'gente' && !!J.S?.noche?.a || J.nav.p === 'vida' && (J.pestana.vida === 'ropa' || J.pestana.vida === 'fisico' || J.pestana.vida === 'compras' && ['reloj', 'joya'].includes(J.pestana.cat ?? 'coche'))
export { enUso }
