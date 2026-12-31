// Los negocios enormes: pruebas que duran años, aviones o fábricas que se compran o se alquilan, y el precio.
import { useState } from 'preact/hooks'
import type { Empresa, Estado } from '../motor/tipos.ts'
import { eur, fechaTxt, lim, pct, suma } from '../motor/base.ts'
import { mods } from '../motor/plan.ts'
import { altaUnidad, alquilerUnidad, compraUnidades, costeFase, creditoUnidades, cubierta, empiezaFase, faseDe, ind, objetivo, opi, precioUnidad, rentaUnidad, suerte, unidades, valorPruebas, valorUnidad, vendeProyecto, vendeUnidades } from '../motor/industria.ts'
import { haz } from './juego.ts'
import { B, Barra, Cifra, Confirma, Interruptor, Medidor, Seg, mas, n0 } from './piezas.tsx'
import { Canales } from './plan.tsx'
import { mio } from '../motor/cifras.ts'
import { Recomienda } from './recomienda.tsx'
import { Kpi } from './resumen.tsx'
import { Ronda } from './crecer.tsx'
type Q = { S: Estado; e: Empresa }
const May = (t: string) => t[0].toUpperCase() + t.slice(1), meses = (d: number) => { const m = Math.max(1, Math.round(d / 30)); return m > 23 ? `${Math.round(m / 12)} años` : `${m} ${m === 1 ? 'mes' : 'meses'}` }
export function Industria({ S, e }: Q) {
  const x = ind(e), o = opi(e), f = faseDe(e), U = unidades(e), r = rentaUnidad(S, e), cu = cubierta(e), pd = suma(o.ped, p => p.n), fem = x.u[2] === 'f'
  return <>{!f && <Kpi><Cifra t={May(x.u[1])} v={n0(U)} x={o.l && o.u ? `${n0(o.l)} de alquiler` : pd ? `${n0(pd)} en camino` : o.l ? 'de alquiler' : 'vuestros'.replace('os', fem ? 'as' : 'os')} /><Cifra t={x.med} v={pct(o.occ, 0)} k={U && o.occ < x.occ * .7 ? 'nal' : undefined} x={`lo normal es ${pct(x.occ, 0)}`} /><Cifra t={`Cada ${x.u[0]} deja`} v={U ? mas(r) : '—'} k={r >= 0 ? 'ok' : 'nal'} x="al mes" /><Cifra t="Gente que hace falta" v={pct(cu, 0)} k={cu < .85 ? 'nal' : undefined} x={cu < .85 ? 'no podéis usarlo todo' : 'cubierta'} /></Kpi>}
    {o.para > 0 && <div class="aviso m">Estáis parados {Math.round(o.para)} días más.</div>}
    {x.fases && <Pruebas S={S} e={e} />}
    {!f && <><section class="col g10"><h2>Vender</h2><Barra t={x.precio} v={Math.round(o.precio * 100)} min={50} max={260} paso={1} f={v => v === 100 ? 'el de siempre' : `un ${n0(Math.abs(v - 100))} % ${v > 100 ? 'más caro' : 'más barato'}`} set={v => haz(() => { o.precio = v / 100; mio(e, 'precio') })} x={`Con todo como está hoy, ${x.med.toLowerCase()} iría hacia el ${pct(objetivo(S, e), 0)}.${Math.abs(mods(e).ref - 1) > .04 ? ` Quien vende a tu público cobra un ${n0(Math.abs(mods(e).ref - 1) * 100)} % ${mods(e).ref > 1 ? 'más' : 'menos'} que la media.` : ''}`} /><Recomienda S={S} e={e} k="precio" /><Canales S={S} e={e} max={Math.max(400, e.caja / 200)} /><Medidor t="Clientes contentos" v={e.satis} mal={e.satis < 45} /><Medidor t="Marca" v={e.marca} /></section><Unidades S={S} e={e} /></>}
    {!!o.ult?.length && <section><h2>Lo que ha pasado</h2><div class="lista">{o.ult.slice(0, 8).map(u => <div class="fila arr"><span class="cre"><b class={u.bien === false ? 'nal' : u.bien ? 'ok' : ''}>{u.t}</b><small class="bl">{u.x}</small></span><span class="t2 peq nw">{fechaTxt(u.d, true)}</span></div>)}</div></section>}
    <Ronda S={S} e={e} /></>
}
function Pruebas({ S, e }: Q) {
  const x = ind(e), o = opi(e), F = x.fases!, f = faseDe(e), v = valorPruebas(S, e)
  return <section class="col g10"><h2>{f ? `Lo que falta para tener ${x.u[2] === 'f' ? 'la primera' : 'el primer'} ${x.u[0]}` : 'Las pruebas, terminadas'}</h2><ol class="etapasp">{F.map((q, i) => <li class={i < o.i ? 'ya' : i === o.i ? 'en' : 'luego'}><span class="n">{i < o.i ? '✓' : i + 1}</span><span><b>{q.n}</b><small class="bl">{q.x}</small>{i === o.i && o.f && <span class="barra bl" style={{ marginTop: '8px' }}><i style={{ width: lim((S.dia - o.f.ini) / (o.f.fin - o.f.ini) * 100, 2, 100) + '%' }} /></span>}{i === o.i && !o.f && o.fallos > 0 && <small class="bl nal">{q.mal}</small>}</span><span class="der peq nw">{i < o.i ? <span class="ok neg">Hecho</span> : <><b class="bl">{eur(i === o.i ? costeFase(S, e) : q.e * S.macro.precios)}</b><small>{i === o.i && o.f ? `acaba el ${fechaTxt(o.f.fin, true)}` : meses(q.dias)}</small></>}</span></li>)}</ol>
    {f && !o.f && <><p>Con el equipo que tenéis, hay un <b class="neg">{pct(suerte(e), 0)}</b> de posibilidades de que salga bien{o.fallos ? ` a la ${['segunda', 'tercera', 'cuarta'][o.fallos - 1] ?? 'próxima'}` : ''}. Con más ingenieros y científicos, y mejores, sube.</p><B pri solo on={() => haz(S => empiezaFase(S, e), 'En marcha.')}>Empezar por {eur(costeFase(S, e))}</B></>}
    {f && v > 0 && <div class="fila"><span class="cre"><b>Vendérselo a un grande</b><small class="bl">Pagarían unos {eur(v)} por lo conseguido, y volveríais a empezar.</small></span><Confirma peq si={`Sí, vender por unos ${eur(v)}`} on={() => haz(S => vendeProyecto(S, e), 'Proyecto vendido.')}>Vender</Confirma></div>}</section>
}
function Unidades({ S, e }: Q) {
  const x = ind(e), o = opi(e), [n0_, sn] = useState(1), [c, sc] = useState<'caja' | 'banco' | 'alq'>(x.alq ? 'alq' : 'caja'), U = unidades(e), tope = x.tope ? Math.max(0, x.tope - U - suma(o.ped, p => p.n)) : 1e9, cr = creditoUnidades(S, e, 1), por = c === 'alq' ? altaUnidad(S, e) : c === 'banco' ? precioUnidad(S, e, 1) - cr : precioUnidad(S, e, 1), max = Math.max(1, Math.min(tope, Math.floor(Math.max(0, e.caja) / Math.max(1, por) * 1.2) || 1)), n = Math.min(n0_, max), un = n === 1 ? x.u[0] : x.u[1]
  const tot = c === 'alq' ? altaUnidad(S, e) * n : precioUnidad(S, e, n) * n, pres = c === 'banco' ? creditoUnidades(S, e, n) : 0, falta = tot - pres > e.caja, V = Math.max(1, Math.round(U / 10)), pon = (al: boolean) => haz(S => vendeUnidades(S, e, al ? Math.min(V, o.l) : Math.min(V, o.u), al), al ? 'Devueltos.' : 'Vendidos.')
  return <section class="col g10"><h2>Crecer en {x.u[1]}</h2>{tope < 1 ? <p class="t2">No caben más: con {x.tope} ya está completo.</p> : <><Seg lleno l={[...(x.alq ? [['alq', 'Alquilar'] as [string, string]] : []), ['caja', 'Comprar'], ['banco', 'Comprar con el banco']]} a={c} on={k => sc(k as 'caja')} /><Barra t={`Cuántos ${x.u[1]}`.replace('Cuántos', x.u[2] === 'f' ? 'Cuántas' : 'Cuántos')} v={n} min={1} max={max} paso={1} f={v => n0(v)} set={sn} x={`Llegan en unos ${meses(x.plazo * (c === 'alq' ? .45 : 1))}. ${Object.keys(x.gente).length ? `Cada ${x.u[0]} necesita a ${n0(suma(Object.values(x.gente), v => v))} personas.` : ''}`} />
      <div class="cifras"><Cifra t={c === 'alq' ? 'Fianza y puesta en marcha' : 'Cuesta'} v={eur(tot)} x={c !== 'alq' && n > 3 ? 'con rebaja por cantidad' : undefined} />{c === 'alq' ? <Cifra t="Alquiler al mes" v={eur(alquilerUnidad(S, e) * n)} /> : c === 'banco' ? <Cifra t="Pone el banco" v={eur(pres)} x={`al ${(S.macro.euribor + 2.6).toFixed(1).replace('.', ',')} %, en nueve años`} /> : null}<Cifra t="Sale de la caja" v={eur(tot - pres)} k={falta ? 'nal' : undefined} /></div>
      <B pri solo no={falta} on={() => haz(S => compraUnidades(S, e, n, c === 'alq', c === 'banco'), 'Encargo hecho.')}>{falta ? 'No llega la caja' : `${c === 'alq' ? 'Alquilar' : 'Comprar'} ${n0(n)} ${un}`}</B></>}
    {o.ped.length > 0 && <div class="lista">{o.ped.map(p => <div class="fila"><span>{n0(p.n)} {p.n === 1 ? x.u[0] : x.u[1]}{p.al ? ' de alquiler' : ''}</span><span class="t2 peq nw">hacia el {fechaTxt(p.d, true)}</span></div>)}</div>}
    <Interruptor t="Que la dirección compre y venda sola" x="Crece cuando vais llenos y suelta lo que sobra." v={o.auto} on={() => haz(() => { o.auto = !o.auto })} />
    {(o.u > 0 || o.l > 0) && <div class="fila ini g10 w">{o.u > 0 && <Confirma peq si={`Sí, por unos ${eur(valorUnidad(S, e) * Math.min(V, o.u))}`} on={() => pon(false)}>Vender {n0(Math.min(V, o.u))}</Confirma>}{o.l > 0 && <Confirma peq si={`Sí, pagando ${eur(alquilerUnidad(S, e) * 4 * Math.min(V, o.l))}`} on={() => pon(true)}>Devolver {n0(Math.min(V, o.l))} de alquiler</Confirma>}</div>}</section>
}
