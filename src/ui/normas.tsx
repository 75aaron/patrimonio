// Cómo se trata a la gente: contratar, revisar, ascender y repartir bonus sin que tengas que estar encima.
import { useState } from 'preact/hooks'
import type { Empresa, Estado } from '../motor/tipos.ts'
import { eur } from '../motor/base.ts'
import { PUESTOS } from '../datos/negocios.ts'
import { DISTRITOS, distrito } from '../datos/barcelona.ts'
import { LOCALES } from '../datos/marcas.ts'
import { cargo } from '../datos/carrera.ts'
import { BONUS, RITMOS, costeOtra, dejaOficina, faltan, otraOficina, persDe, ponPers } from '../motor/personas.ts'
import { cap } from '../motor/empresa.ts'
import { gente } from '../motor/gente.ts'
import { RUTA } from '../ruta.ts'
import { haz } from './juego.ts'
import { Cifra, Confirma, Interruptor, Seg, n0 } from './piezas.tsx'
import { Cara, I } from './iconos.tsx'
import { Kpi } from './resumen.tsx'
type Q = { S: Estado; e: Empresa }
const nota = (n: number) => n >= 75 ? 'Excelente' : n >= 60 ? 'Bien' : n >= 45 ? 'Justo' : 'Mal'
export function Normas({ S, e }: Q) {
  const P = persDe(e), F = faltan(S, e), R = e.plantilla.filter(p => p.rev?.length).sort((a, b) => b.rev![0].n - a.rev![0].n), [n, sn] = useState(8), pon = (p: Parameters<typeof ponPers>[1]) => haz(() => ponPers(e, p)), bon = e.plantilla.filter(p => p.bon && S.dia - p.bon.d < 366), asc = e.plantilla.filter(p => p.asc && S.dia - p.asc < 366).length
  return <><Kpi><Cifra t="Personas" v={n0(gente(e) + 1)} x={`caben ${n0(cap(e))}`} /><Cifra t="Faltan" v={n0(F.reduce((s, f) => s + f.n, 0))} x={F.length ? PUESTOS[F[0].puesto].n : 'nadie por ahora'} /><Cifra t="Ascensos este año" v={n0(asc)} /><Cifra t="Último bonus" v={eur(bon.reduce((s, p) => s + p.bon!.e, 0))} x={bon.length ? `a ${bon.length} personas` : undefined} /></Kpi>
    <section class="col g10"><h2>Lo que hacen sin preguntarte</h2><Interruptor t="Contratar a quien haga falta" x="Buscan, entrevistan y contratan cuando el negocio puede pagarlo." v={P.contrata} on={() => pon({ contrata: !P.contrata })} />{P.contrata && <><Seg lleno l={RITMOS.map((r, i) => [String(i), r.n])} a={String(P.ritmo)} on={k => pon({ ritmo: +k as 0 })} /><p class="t2 peq">{RITMOS[P.ritmo].x}.</p></>}
      <Interruptor t="Ascender a quien mejor lo hace" x="Con dos buenas revisiones seguidas y sitio por encima, suben de puesto y de sueldo." v={P.asciende} on={() => pon({ asciende: !P.asciende })} /><Interruptor t="Prescindir de quien no llega" x="Después de dos avisos. Se paga la indemnización." v={P.echa} on={() => pon({ echa: !P.echa })} /><Interruptor t="Buscar oficina más grande cuando no quepan" x="Se mudan o abren otra sin parar de trabajar." v={P.oficina} on={() => pon({ oficina: !P.oficina })} /></section>
    <section class="col g10"><h2>Bonus de enero</h2><Seg lleno l={BONUS.map((r, i) => [String(i), r.n])} a={String(P.bonus)} on={k => pon({ bonus: +k as 0 })} /><p class="t2 peq">{BONUS[P.bonus].x}.{P.bonus ? ' Quien invierte cobra además una parte de lo que haya ganado por encima del mercado.' : ''}</p></section>
    {F.length > 0 && <section><h2>A quién necesitan</h2><div class="lista">{F.slice(0, 6).map(f => <div class="fila"><span class="cre"><b>{PUESTOS[f.puesto].n}</b><small class="bl">{f.x}</small></span><span class="et">{f.n > 1 ? n0(f.n) : 'Uno'}</span></div>)}</div></section>}
    <section><h2>Revisiones del trimestre</h2>{R.length ? <div class="lista">{R.slice(0, n).map(p => { const r = p.rev![0], a = p.rev![1]; return <div class="fila"><span class="fila ini cre"><Cara id={p.cara} n={p.n} t={42} /><span class="cre"><b>{p.n}</b><small class="bl">{cargo(p)}. {r.x}, según {r.j === 'Tú' ? 'tú' : r.j}.</small></span></span><span class="der nw"><b class={`bl ${r.n >= 60 ? 'ok' : r.n < 45 ? 'nal' : ''}`}>{nota(r.n)}</b><small>{r.n} de 100{a ? `, antes ${a.n}` : ''}</small></span></div> })}</div> : <p class="t2">Cada trimestre, quien manda en cada departamento valora a su gente. La primera revisión llega a los dos meses de entrar.</p>}{R.length > n && <button class="enl" onClick={() => sn(n + 30)}>Ver a todos</button>}</section>
    {!!e.grupos?.length && <section><h2>Equipos grandes</h2><div class="lista">{[...e.grupos].sort((a, b) => b.n - a.n).map(g => <div class="fila"><span class="cre"><b>{PUESTOS[g.puesto].n}</b><small class="bl">{eur(g.sueldo)} al año de media. {g.animo > 70 ? 'Están a gusto' : g.animo > 52 ? 'Están bien' : 'Hay malestar'}.</small></span><b class="nw">{n0(g.n)} personas</b></div>)}</div></section>}</>
}
/** Las demás oficinas de la empresa: cada una suma sitio. */
export function Sedes({ S, e }: Q) {
  const [d, sd] = useState(e.distrito), L = LOCALES.filter(l => !['casa', 'coworking'].includes(l.id)), O = e.otras ?? []
  return <section class="col g10"><h2>Más oficinas</h2><p class="t2 peq">Podéis tener tantas como queráis. Entre todas caben {n0(cap(e))} personas y sois {n0(gente(e) + 1)}.</p>{O.length > 0 && <div class="lista">{O.map((o, i) => { const l = LOCALES.find(l => l.id === o.l)!; return <div class="fila"><span class="fila ini cre"><span class="icp"><I n="oficina" /></span><span class="cre"><b>{o.n > 1 ? `${o.n} veces ${l.n.toLowerCase()}` : l.n}</b><small class="bl">{distrito(o.d).n}, para {n0(l.cap * o.n)} personas</small></span></span><Confirma peq si="Sí, dejarla" on={() => haz(S => dejaOficina(S, e, i), 'Oficina cerrada.')}>Dejar</Confirma></div> })}</div>}
    <label class="fila"><span>Abrir otra en</span><select class="campo" value={d} onChange={ev => sd((ev.currentTarget as HTMLSelectElement).value)}>{DISTRITOS.map(x => <option value={x.id}>{x.n}</option>)}</select></label>
    <div class="lista">{L.map(l => { const c = costeOtra(S, e, l.id) * 1.21; return <div class="fila"><span class="fila ini cre"><img src={`${RUTA}foto/locales/${l.id}.webp`} alt="" loading="lazy" draggable={false} style={{ width: '74px', height: '48px', objectFit: 'cover' }} /><span class="cre"><b>{l.n}</b><small class="bl">Para {n0(l.cap)} personas</small></span></span><Confirma peq si={`Pagar ${eur(c)}`} on={() => haz(S => otraOficina(S, e, l.id, d), 'Oficina nueva.')}>Abrir por {eur(c)}</Confirma></div> })}</div></section>
}

