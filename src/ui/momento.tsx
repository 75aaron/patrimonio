// Las inversiones que tienen sentido ahora, con el porqué de cada una.
import { useState } from 'preact/hooks'
import type { Estado, Oportunidad } from '../motor/tipos.ts'
import { empresaDe, eur, fechaTxt, lim, pct, suma } from '../motor/base.ts'
import { adelanta, cobraMomento, entraMomento, espera, momentos, riesgoTxt, valorMomento, type Momento } from '../motor/momento.ts'
import { vista } from '../motor/prevision.ts'
import { cajaDe } from '../motor/bolsa.ts'
import { Cuentas, cuenta } from './dinero.tsx'
import { haz } from './juego.ts'
import { B, Barra, Cifra, Confirma, Vacio, mas, n0 } from './piezas.tsx'
import { I } from './iconos.tsx'
const solo = (e: any) => e.forma === 'sl' && (e.modelo !== 'participada' || !!e.hold), plazo = (d: number) => d < 700 ? `${Math.round(d / 30.4)} meses` : `${(d / 365).toFixed(1).replace('.', ',').replace(',0', '')} años`
export function Momentos({ S }: { S: Estado }) {
  const c = cuenta(S, solo), l = S.ops.filter(o => o.tipo === 'momento').sort((a, b) => a.vence - b.vence), M = momentos(S), pu = suma(M, m => m.v0), v = suma(M, m => valorMomento(S, m)), mejor = Math.max(.45, ...S.empresas.map(e => e.estudio?.l.length ? vista(e) : 0))
  return <>{M.length > 0 && <><div class="cifras"><Cifra t="Has puesto" v={eur(pu)} /><Cifra t="Vale hoy" v={eur(v)} /><Cifra t="Vas" v={mas(v - pu)} k={v >= pu ? 'ok' : 'nal'} /></div><section><h2>En marcha</h2><div class="lista">{M.map(m => <Mio key={m.id} S={S} m={m} />)}</div></section></>}
    <section class="col g10"><Cuentas S={S} solo={solo} t="Invertir desde" /><p class="t2 peq">Aparecen según lo que se prevé y las leyes que vienen, y se cierran en unas semanas. {mejor > .46 ? 'El cálculo es de tu departamento de estudios.' : 'El cálculo sale de lo que dice la prensa. Con un economista en tu empresa será más fino.'}</p></section>
    {l.length ? l.map(o => <Una key={o.id} S={S} o={o} c={c} q={mejor} />) : <Vacio>Ahora no hay nada que merezca la pena. Suele salir algo cada pocas semanas.</Vacio>}</>
}
function Una({ S, o, c, q }: { S: Estado; o: Oportunidad; c: string; q: number }) {
  const d = o.dat, hay = Math.max(0, cajaDe(S, c)), max = Math.min(d.max, hay), [v0, sv] = useState(0), [a, sa] = useState(false), v = lim(v0 || Math.min(max, Math.max(d.min, hay * .1)), d.min, Math.max(d.min, max)), e = espera(S, d as any, q), queda = o.vence - S.dia
  return <article class="tj cv oport"><header class="fila ini arr"><span class="icp a"><I n={d.ic} /></span><span class="cre"><b class="g">{o.t}</b><small class="bl">{o.txt}</small></span><span class="et">{d.sec}</span></header><p class="por">{d.por}</p>
    <div class="cifras">{d.g !== undefined ? <><Cifra t="Si sale bien" v={`+${n0(d.g * 100)} %`} k="ok" /><Cifra t="Si sale mal" v={`−${n0(-d.q * 100)} %`} k="nal" /></> : <Cifra t="Se espera" v={`${e.r >= 0 ? '+' : '−'}${n0(Math.abs(e.r) * 100)} %`} k={e.r >= 0 ? 'ok' : 'nal'} x="al año" />}<Cifra t="Riesgo" v={riesgoTxt(e.e)} x={d.g !== undefined ? 'todo o nada' : `puede variar un ${n0(e.e * 100)} %`} /><Cifra t="Dura" v={plazo(d.dias)} /><Cifra t="Aceptan" v={eur(d.max)} x={`desde ${eur(d.min)}`} /></div>
    {a && (max < d.min ? <p>En esa cuenta hay {eur(hay)} y la entrada es de {eur(d.min)}.</p> : <><Barra t="Inviertes" v={v} min={d.min} max={max} set={sv} x={d.renta > .01 ? `Paga cerca de un ${pct(d.renta, 1)} al año, más o menos lo que cambie de precio.` : undefined} /><B pri solo on={() => { if (haz(S => entraMomento(S, o, v, c), 'Hecho.')) sa(false) }}>Invertir {eur(v)}</B></>)}
    <div class="fila ini g10 w">{!a && <B peq pri on={() => sa(true)}>Invertir</B>}{a && <B peq on={() => sa(false)}>Ahora no</B>}<span class="t2 peq">{queda < 2 ? 'Se cierra hoy' : `Quedan ${queda} días`}</span></div></article>
}
function Mio({ S, m }: { S: Estado; m: Momento }) {
  const [a, sa] = useState(false), v = valorMomento(S, m), g = v - m.v0, k = lim((S.dia - m.d) / (m.fin - m.d), 0, 1)
  return <div class="col g10"><button class="fila" aria-expanded={a} onClick={() => sa(!a)}><span class="cre"><b>{m.n}</b><small class="bl">{m.de === 'personal' ? 'Tuya' : empresaDe(S, m.de)?.n}. Se cobra el {fechaTxt(m.fin)}</small><span class="barra bl" style={{ marginTop: '6px', maxWidth: '260px' }}><i style={{ width: k * 100 + '%' }} /></span></span><span class="der nw"><b class="bl">{eur(v)}</b><small class={m.g !== undefined ? '' : g >= 0 ? 'ok' : 'nal'}>{m.g !== undefined ? 'todo o nada' : mas(g)}</small></span></button>{a && <><p class="t2">{m.x} Pusiste {eur(m.v0)} el {fechaTxt(m.d)}.</p><Confirma peq si={`Sí, por ${eur(adelanta(S, m))}`} on={() => haz(S => cobraMomento(S, m, true))}>Vender ahora por {eur(adelanta(S, m))}</Confirma></>}</div>
}
