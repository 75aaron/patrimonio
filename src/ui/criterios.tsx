// Los criterios con los que otros invierten tu dinero: los de la casa o los de una sola persona.
import { useState } from 'preact/hooks'
import type { Empleado, Empresa, Estado } from '../motor/tipos.ts'
import { eur, lim, pct } from '../motor/base.ts'
import { ATAJOS, PLAZOS, TAMS, ZONAS, critCasa, critDe, cuentaCrit, cumplen, hay, ponCrit, type Criterios } from '../motor/criterios.ts'
import { ESTILOS, RIESGOS, pautaDe, type Estilo } from '../motor/libros.ts'
import { SECTORES_BOLSA, nomSector } from '../motor/prevision.ts'
import { pronos } from '../motor/pronos.ts'
import { VALORES, idx } from '../motor/bolsa.ts'
import { haz, va } from './juego.ts'
import { B, Barra, Interruptor, Seg, n0, n1 } from './piezas.tsx'
import { I, Placa } from './iconos.tsx'
export function CriteriosDe({ S, e, p }: { S: Estado; e: Empresa; p?: Empleado }) {
  const C = p ? critDe(e, p) : critCasa(e), pon = (c: Partial<Criterios>) => haz(() => ponCrit(e, () => pautaDe(e), c, p)), si = cumplen(S, C), P = pronos(S, e, 365).filter(x => si.includes(x.i)).slice(0, 4), tg = (l: string[], x: string) => l.includes(x) ? l.filter(y => y !== x) : [...l, x], acc = pautaDe(e).clases.includes('acciones')
  const igual = (c: Partial<Criterios>) => Object.entries(c).every(([k, v]) => JSON.stringify((C as any)[k]) === JSON.stringify(v)), at = ATAJOS.find(a => igual(a.c))
  return <div class="col g12 crit">
    {!acc && <p class="aviso2">Con la pauta de ahora no compran acciones. Actívalas en «En qué pueden invertir» para que estos criterios sirvan.</p>}
    <div class="col g6"><h3>Empieza por un objetivo</h3><div class="chips">{ATAJOS.map(a => <button class={at === a ? 'on' : ''} aria-pressed={at === a} onClick={() => pon(a.c)}>{a.n}</button>)}</div><p class="t2 peq">{at ? at.x : 'O marca tú lo que quieras aquí debajo.'}</p></div>
    {p && <><Barra t="Dinero que lleva" v={C.cap ?? 0} min={0} max={Math.max(1e5, Math.round((e.caja + (e.libros ?? []).filter(l => l.de === 'casa').reduce((a, l) => a + l.v, 0)) / 1000) * 1000)} f={v => v ? eur(v) : 'lo que le toque'} set={v => pon({ cap: v || undefined })} x="Si lo dejas a cero, la casa reparte según su puesto y sus resultados." /><div class="col g6"><h3>Riesgo</h3><Seg lleno l={[['', 'El de la casa'], ...RIESGOS.map((r, i) => [String(i), r.n] as [string, string])]} a={C.ri === undefined ? '' : String(C.ri)} on={k => pon({ ri: k === '' ? undefined : +k as 0 })} /></div></>}
    <label class="fila w"><span><b class="med">Cómo eligen</b><small class="bl">{C.est ? ESTILOS[C.est].x : 'Cada uno con su forma de ver las cosas'}</small></span><select class="campo corto" value={C.est} onChange={ev => pon({ est: (ev.currentTarget as HTMLSelectElement).value as Estilo | '' })}><option value="">A su manera</option>{Object.entries(ESTILOS).map(([k, x]) => <option value={k}>{x.n}</option>)}</select></label>
    <div class="col g6"><h3>Sectores</h3><Seg lleno l={[['0', 'Todos'], ['1', 'Solo estos'], ['2', 'Todos menos estos']]} a={String(C.sm)} on={k => pon({ sm: +k as 0 })} />{C.sm > 0 && <div class="chips">{SECTORES_BOLSA.map(s => { const on = C.sec.includes(s); return <button class={on ? C.sm === 2 ? 'fuera' : 'on' : ''} aria-pressed={on} onClick={() => pon({ sec: tg(C.sec, s) })}>{nomSector(s)}</button> })}</div>}</div>
    <div class="col g6"><h3>De dónde</h3><div class="chips"><button class={C.zon.length ? '' : 'on'} aria-pressed={!C.zon.length} onClick={() => pon({ zon: [] })}>Todo el mundo</button>{ZONAS.map(z => { const on = C.zon.includes(z.id); return <button class={on ? 'on' : ''} aria-pressed={on} onClick={() => pon({ zon: tg(C.zon, z.id) })}>{z.n}</button> })}</div></div>
    <div class="col g6"><h3>Tamaño</h3><Seg lleno l={TAMS} a={String(C.tam)} on={k => pon({ tam: +k as 0 })} />{C.tam > 0 && <p class="t2 peq">{C.tam === 1 ? 'De más de 10.000 millones.' : 'De más de 100.000 millones.'}</p>}</div>
    <Interruptor t="Solo empresas que ganan dinero" v={C.gan} on={() => pon({ gan: !C.gan })} />
    <Barra t="Precio máximo, en años de beneficios (PER)" v={C.per || 61} min={5} max={61} paso={1} f={v => v > 60 ? 'sin límite' : n0(v)} set={v => pon({ per: v > 60 ? 0 : v })} /><Barra t="Dividendo mínimo" v={C.div * 1000} min={0} max={70} paso={5} f={v => v ? `${n1(v / 10)} % al año` : 'da igual'} set={v => pon({ div: v / 1000 })} />
    <Barra t="Vender cuando algo gane" v={C.rec ? lim(C.rec * 100, 10, 210) : 210} min={10} max={210} paso={10} f={v => v > 200 ? 'nunca por ganar' : `${n0(v)} %`} set={v => pon({ rec: v > 200 ? 0 : v / 100 })} />
    <div class="col g6"><h3>Esperar al menos</h3><Seg lleno l={PLAZOS.map(([m, n]) => [String(m), n])} a={String(C.pl)} on={k => pon({ pl: +k })} /><p class="t2 peq">Antes solo venden si pierde más de lo que permites.</p></div>
    <Interruptor t="Seguir las previsiones del equipo" x="Pesan más que la opinión de cada uno." v={C.prev} on={() => pon({ prev: !C.prev })} />
    {(['si', 'no'] as const).map(k => C[k].length > 0 && <div class="col g6"><h3>{k === 'si' ? 'Quieres que tengan' : 'No quieres que tengan'}</h3><div class="chips">{C[k].map(t => <button title="Quitar de la lista" aria-label={`Quitar ${VALORES[idx[t]]?.n ?? t}`} onClick={() => pon({ [k]: C[k].filter(x => x !== t) })}>{VALORES[idx[t]]?.n ?? t}<I n="equis" t={13} /></button>)}</div></div>)}
    <div class="ch sal"><b>{si.length ? `${si.length} de ${hay()} empresas cumplen hoy` : 'Ninguna empresa cumple todo esto'}</b>{P.length ? <div class="fila ini w g10">{P.map(x => <button class="fila ini mini2" onClick={() => va({ p: 'inversiones', id: 'v:' + x.t })}><Placa t={x.t} k={26} /><span class="peq">{VALORES[x.i].n}</span></button>)}</div> : <p class="peq">Afloja algún criterio o el dinero se quedará sin invertir.</p>}</div></div>
}
/** Los criterios de la casa, plegados en una frase. */
export function Mandato({ S, e }: { S: Estado; e: Empresa }) {
  const [a, sa] = useState(false), C = critCasa(e)
  return <section class="col g12"><div class="fila arr"><span class="cre"><h2 style={{ marginBottom: '4px' }}>Tus criterios</h2><p class="t2 peq">{cuentaCrit(C, nomSector)}</p></span><B peq pri={!a} on={() => sa(!a)}>{a ? 'Cerrar' : 'Cambiar'}</B></div>{a && <CriteriosDe S={S} e={e} />}</section>
}
export const pcs = (v: number, d = 0) => `${v >= 0 ? '+' : '−'}${pct(Math.abs(v), d).replace('−', '')}`
