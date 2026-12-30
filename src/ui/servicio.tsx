// Quien trabaja para ti: tu asistente, la casa, quien te cuida y quien cuida tu dinero.
import { Vuelta } from './decidido.tsx'
import { useState } from 'preact/hooks'
import type { Estado } from '../motor/tipos.ts'
import { activas, eur, fechaTxt } from '../motor/base.ts'
import { FIJOS, GRUPOS_S, OFICIOS, RECADOS, oficio, type Fijo, type Oficio, type Papel, type Recado } from '../datos/servicio.ts'
import { activos, aspirantes, cabeFijos, cabeRecados, cambiaFijo, costeServicio, cuestaMes, emplea, encarga, faltaRecado, gente, mano, pega, prescinde, tiene } from '../motor/servicio.ts'
import { confort } from '../motor/jugador.ts'
import { interes } from '../motor/ahorro.ts'
import { TIPOS, tipoInm } from '../datos/inmuebles.ts'
import { DISTRITOS } from '../datos/barcelona.ts'
import { esMujer } from '../datos/caras.ts'
import { empresario } from '../datos/empresarios.ts'
import { conocidos } from '../motor/relaciones.ts'
import { compra } from '../motor/llevar.ts'
import { J, haz, pest } from './juego.ts'
import { B, Barra, Cifra, Confirma, Importe, Medidor, Seg, n1 } from './piezas.tsx'
import { Cara, I } from './iconos.tsx'
const uno = (g: { n: string }) => g.n.split(' ')[0], queEs = (r: Papel, n: string) => { const o = oficio(r); return esMujer(uno({ n })) && o.nf ? o.nf : o.n }
const vale = (k: number) => k > 1.15 ? 'De lo mejor que hay' : k > .95 ? 'Con mucha experiencia' : k > .78 ? 'Cumple bien' : 'Le queda por aprender', paga = (g: { sueldo: number; mes: number }) => g.sueldo ? `${eur(g.sueldo)} al año` : `${eur(g.mes)} al mes`
/* ---------- buscar a alguien ---------- */
function Elige({ S, r, cierra }: { S: Estado; r: Papel; cierra: () => void }) {
  const b = S.j.casa?.busca, l = b?.r === r ? b.l : []
  if (!l.length) return <B solo peq on={() => busca(r)}>Volver a buscar</B>
  return <div class="col g10"><div class="lista">{l.map(g => <div class="fila"><span class="fila ini cre"><Cara id={g.cara} n={g.n} t={54} /><span class="cre"><b>{g.n}</b><small class="bl">{vale(g.k)}. {g.x}</small><small class="bl">{paga(g)}{g.sueldo ? `, ${eur(cuestaMes(g))} al mes con seguros` : ''}</small></span></span><B peq pri on={() => { if (haz(S => emplea(S, g), `${uno(g)} empieza hoy.`)) cierra() }}>Contratar</B></div>)}</div><B solo peq on={cierra}>Ahora no</B></div>
}
const busca = (r: Papel) => haz(S => { aspirantes(S, r) })
function Puesto({ S, o }: { S: Estado; o: Oficio }) {
  const [a, sa] = useState(false), g = tiene(S, o.id), no = pega(S, o)
  if (g) return <div class="fila"><span class="fila ini cre"><Cara id={g.cara} n={g.n} t={46} /><span class="cre"><b>{g.n}</b><small class="bl">{queEs(o.id, g.n)}. {o.hace}</small></span></span><span class="col der" style={{ alignItems: 'flex-end' }}><b class="nw">{eur(cuestaMes(g))} al mes</b><Confirma peq si="Sí, prescindir" on={() => haz(S => prescinde(S, g.id))}>Prescindir</Confirma></span></div>
  return <div class="col g10"><div class="fila"><span class="fila ini cre"><span class="icp"><I n={o.ic} /></span><span class="cre"><b>{o.n}</b><small class="bl">{o.hace}</small><small class="bl">Unos {o.sueldo ? `${eur(o.sueldo * S.macro.sueldos)} al año` : `${eur(o.mes! * S.macro.precios)} al mes`}</small></span></span>{no ? <span class="t2 peq der" style={{ maxWidth: '132px' }}>{no}</span> : !a && <B peq on={() => { busca(o.id); sa(true) }}>Buscar</B>}</div>{a && !no && <Elige S={S} r={o.id} cierra={() => sa(false)} />}</div>
}
/* ---------- recados ---------- */
function Pide({ S, r }: { S: Estado; r: Recado }) {
  const [a, sa] = useState(false), [tipo, st] = useState('piso'), [d, sd] = useState(''), [max, sm] = useState(0), [k, sk] = useState(''), no = faltaRecado(S, r), quien = mano(S)!, ya = S.j.casa?.rec.find(x => x.r === r.id), da = (dat?: any) => { if (haz(S => encarga(S, r.id, dat), `${uno(quien)} se pone con ello.`)) sa(false) }, Lista = ({ l, t }: { l: [string, string][]; t: string }) => <label class="fila"><span>{t}</span><select class="campo" value={k || l[0]?.[0]} onChange={e => sk((e.currentTarget as HTMLSelectElement).value)}>{l.map(([i, n]) => <option value={i}>{n}</option>)}</select></label>
  const op: [string, string][] = r.con === 'cosa' ? S.j.cosas.map(c => [c.id, `${compra(c.id)?.n ?? c.id}, ${eur(c.v)}`]) : r.con === 'persona' ? conocidos(S).map(x => [x.id, empresario(x.id).n]) : r.con === 'empresa' ? activas(S).filter(e => !e.delega).map(e => [e.id, e.n]) : [], T = tipoInm(tipo), tope = max || (T.ud ? 40000 : 300000)
  return <div class="col g10"><div class="fila"><span class="fila ini cre"><span class="icp"><I n={r.ic} /></span><span class="cre"><b>{r.n}</b><small class="bl">{r.x}</small></span></span>{ya ? <span class="et v">Hacia el {fechaTxt(ya.fin, true)}</span> : no ? <span class="t2 peq der" style={{ maxWidth: '124px' }}>{no}</span> : !a && <B peq on={() => r.con ? sa(true) : da()}>{r.e ? eur(r.e * S.macro.precios) : 'Pedir'}</B>}</div>
    {a && !no && <div class="col g10 dentro">{r.con === 'inmueble' ? <><label class="fila"><span>Qué</span><select class="campo" value={tipo} onChange={e => { st((e.currentTarget as HTMLSelectElement).value); sm(0) }}>{TIPOS.filter(t => S.etapa >= t.min).map(t => <option value={t.id}>{t.n}</option>)}</select></label><label class="fila"><span>Dónde</span><select class="campo" value={d} onChange={e => sd((e.currentTarget as HTMLSelectElement).value)}><option value="">Donde haya algo bueno</option>{DISTRITOS.map(x => <option value={x.id}>{x.n}</option>)}</select></label><Barra t="Como mucho" v={tope} min={T.ud ? 8000 : 60000} max={T.ud ? 90000 : 4000000} paso={T.ud ? 1000 : 10000} set={sm} /></> : <Lista l={op} t={r.con === 'cosa' ? 'Qué vendes' : r.con === 'persona' ? 'Para quién' : 'Qué empresa'} />}
      <div class="fila ini g10"><B peq pri on={() => da(r.con === 'inmueble' ? { tipo, d: d || undefined, max: tope } : k || op[0]?.[0])}>Encargárselo{r.e ? ` por ${eur(r.e * S.macro.precios)}` : ''}</B><B peq on={() => sa(false)}>Cancelar</B></div></div>}</div>
}
/* ---------- encargos fijos ---------- */
function Siempre({ S, f }: { S: Estado; f: Fijo }) {
  const a = S.j.casa?.fijo[f.id], on = !!a?.on, rinde = S.ahorro?.find(h => h.t === 'cuenta')
  return <div class="col g10"><button class="fila" role="switch" aria-checked={on} onClick={() => haz(S => cambiaFijo(S, f.id))}><span class="fila ini cre"><span class={`icp ${on ? 'a' : ''}`}><I n={f.ic} /></span><span class="cre"><b>{f.n}</b><small class="bl">{f.x}</small></span></span><span class={`sw ${on ? 'on' : ''}`}><i /></span></button>
    {on && f.tope && <div class="dentro col g10"><Importe t={f.tope[0]} v={a?.tope ?? f.tope[1][1]} rapidos={f.tope[1]} set={v => haz(S => cambiaFijo(S, f.id, v), f.id === 'caja' ? `Tendrás siempre ${eur(v)} a mano.` : undefined)} />{f.id === 'caja' && <p class="t2 peq">Ahora tienes {eur(S.j.efectivo)} a mano y {eur(rinde?.v ?? 0)} dando intereses al {n1(interes(S, 'cuenta'))} %.{S.j.efectivo < (a?.tope ?? 0) * .98 && !(rinde && rinde.v > 1) ? ' En cuanto entre dinero, llegará a la cantidad que has puesto.' : ''}</p>}</div>}</div>
}
/* ---------- la pantalla ---------- */
export function Servicio({ S }: { S: Estado }) {
  const m = mano(S), C = S.j.casa, G = gente(S), [q, sq] = useState<Papel | null>(null), t = J.pestana.srv ?? 'pide', otros = OFICIOS.filter(o => o.g !== 'asiste')
  const cambia = <div class="col" style={{ gap: '8px' }}>{OFICIOS.filter(o => o.g === 'asiste' && o.id !== m?.r).map(o => { const no = pega(S, o); return <button class={`op fila ini ${q === o.id ? 'on' : ''}`} disabled={!!no} onClick={() => { busca(o.id); sq(q === o.id ? null : o.id) }}><I n={o.ic} t={24} /><span class="cre"><b>{o.n}</b><span class="t2">{o.x} {o.hace}</span><span class="t2">{no ?? `Unos ${o.sueldo ? `${eur(o.sueldo * S.macro.sueldos)} al año` : `${eur(o.mes! * S.macro.precios)} al mes`}`}</span></span></button> })}{q && q !== m?.r && <Elige S={S} r={q} cierra={() => sq(null)} />}</div>
  const casa = <>{(['casa', 'cuida', 'dinero'] as const).map(g => <section><h2>{GRUPOS_S[g]}</h2><div class="lista">{otros.filter(o => o.g === g).map(o => <Puesto key={o.id} S={S} o={o} />)}</div></section>)}</>
  if (!m) return <><section class="col g10"><h2>Alguien que te quite trabajo</h2><p>Contesta por ti, te busca pisos, persigue facturas, reserva mesa y se acuerda de los cumpleaños. Tú decides qué le dejas hacer.</p>{cambia}</section>{G.length > 0 && <div class="cifras"><Cifra t="Tu gente te cuesta" v={eur(costeServicio(S))} x="al mes" /></div>}{casa}</>
  const o = oficio(m.r), act = activos(S).length, cab = cabeFijos(S), hechos = C!.parte
  return <><section class="quien"><Cara id={m.cara} n={m.n} t={84} /><span class="cre"><b class="gran2 bl">{m.n}</b><span class="bl t2">{queEs(m.r, m.n)} desde el {fechaTxt(m.d)}. {vale(m.k)}.</span><span class="bl t2">{eur(cuestaMes(m))} al mes</span></span></section>
    <Seg lleno l={[['pide', 'Pedir'], ['solo', 'A diario'], ['hizo', 'Hecho'], ['mas', 'Más gente']]} a={t} on={k => pest('srv', k)} />
    {t === 'pide' ? <section><p class="t2 peq">{C!.rec.length ? `Ahora lleva ${C!.rec.length} de ${cabeRecados(S)}.` : cabeRecados(S) === 1 ? 'Un recado cada vez.' : `Puede llevar ${cabeRecados(S)} a la vez.`}</p><div class="lista">{RECADOS.map(r => <Pide key={r.id} S={S} r={r} />)}</div></section>
      : t === 'solo' ? <section><p class="t2 peq">{cab > 50 ? 'Puede con todo lo que le des.' : `Da para ${cab}. Ahora lleva ${act}.`}</p><div class="lista">{FIJOS.map(f => <Siempre key={f.id} S={S} f={f} />)}</div></section>
      : t === 'hizo' ? <section>{hechos.length ? <div class="lista">{hechos.slice(0, 20).map(h => <div class="fila arr"><span class="cre"><b class={h.mal ? 'nal' : ''}>{h.t}</b>{h.x && <small class="bl">{h.x}</small>}<Vuelta S={S} id={h.h} /></span><span class="t2 peq nw">{fechaTxt(h.d, true)}</span></div>)}</div> : <p class="t2">Acaba de empezar. Aquí verás todo lo que haga por ti.</p>}</section>
      : <><section class="col g10"><Medidor t="Comodidad en casa" v={Math.min(100, confort(S) / 22 * 100)} /><p class="t2 peq">Toda tu gente cuesta {eur(costeServicio(S))} al mes.</p></section>{casa}<section class="col g10"><h2>Cambiar de asistente</h2>{cambia}<Confirma si={`Sí, prescindir de ${uno(m)}`} on={() => haz(S => prescinde(S, m.id))}>Seguir sin nadie</Confirma></section></>}</>
}
