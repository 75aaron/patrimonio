// El cuadro de mando de una empresa: cómo va, cuánto vale, en qué se gasta y qué se puede hacer ahora.
import { useState } from 'preact/hooks'
import type { ComponentChildren as Hijos } from 'preact'
import type { Empresa, Estado } from '../motor/tipos.ts'
import { eur, fechaTxt, opera, pct, suma } from '../motor/base.ts'
import { negocio } from '../datos/negocios.ts'
import { gente } from '../motor/gente.ts'
import { valorEmpresa } from '../motor/valor.ts'
import { cuota } from '../motor/rivales.ts'
import { gastoFijo } from '../motor/empresa.ts'
import { gestionado } from '../motor/mesa.ts'
import { enLibros } from '../motor/libros.ts'
import { J, pest } from './juego.ts'
import { B, Barras, Cifra, Curva, Seg, Vacio, mas, n0 } from './piezas.tsx'
import { Cara, I } from './iconos.tsx'
import { Decidido } from './mando.tsx'
export const Kpi = ({ children }: { children: Hijos }) => <div class="cifras kpi">{children}</div>
const mes = (d: number) => `${fechaTxt(d - 1, true).split(' ')[1]} ${fechaTxt(d - 1).slice(-4)}`
const TONO = ['var(--serie)', 'color-mix(in srgb,var(--serie) 60%,var(--ink))', 'color-mix(in srgb,var(--serie) 55%,var(--tj))', 'color-mix(in srgb,var(--ink2) 78%,var(--tj))', 'color-mix(in srgb,var(--serie) 28%,var(--tj))', 'color-mix(in srgb,var(--ink2) 38%,var(--tj))']
/** Un reparto en una barra, con su leyenda. */
export function Reparto({ l, f = eur }: { l: [string, number][]; f?: (v: number) => string }) { const L = l.filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]), g = L.length > 6 ? [...L.slice(0, 5), ['Otros', suma(L.slice(5), x => x[1])] as [string, number]] : L, t = suma(g, x => x[1]) || 1; return <><div class="rep">{g.map(([n, v], i) => <i title={`${n}: ${f(v)}`} style={{ width: v / t * 100 + '%', background: TONO[i] }} />)}</div><div class="leyenda">{g.map(([n, v], i) => <span><i style={{ background: TONO[i] }} />{n} <b>{pct(v / t, 0)}</b></span>)}</div></> }
export function Cuadro({ S, e, arriba }: { S: Estado; e: Empresa; arriba?: Hijos }) {
  const [q, sq] = useState<'ventas' | 'neto'>('ventas'), [r, sr] = useState('24'), M = e.meses, a = M.slice(-12), b = M.slice(-24, -12), V = suma(a, m => m.ventas), V0 = suma(b, m => m.ventas), N = suma(a, m => m.neto), v = Math.max(0, valorEmpresa(S, e)), f = gastoFijo(S, e), ult = M.slice(-3), pierde = ult.length ? -suma(ult, m => m.neto) / ult.length : 0, g = gente(e), part = e.modelo === 'participada', c = negocio(e.neg) && S.mercados[e.neg] ? cuota(S, e.neg) : 0, d = M.slice(-+r), dir = e.plantilla.find(p => p.puesto === 'director'), casa = enLibros(S, e, 'casa')
  const s = (f: (m: Empresa['meses'][0]) => number) => { const l = M.slice(-12).map(f); return l.some(v => v) ? l : undefined }, ir = (k: string, s?: () => void) => () => { s?.(); pest('e' + e.id, k) }
  const DIA: Record<string, [string, string, string]> = { fondo: ['inversiones', 'Invertir', 'Con el dinero de la casa'], saas: ['movil', 'Ventas', 'Precio y anuncios'], producto: ['caja', 'Ventas', 'Precio y pedidos'], servicios: ['maletin', 'Encargos', 'Trabajos y tarifas'], local: ['cesta', 'El negocio', 'Precios, carta y horas'], inmo: ['casa', 'Inmuebles', 'Comprar y vender'], industria: ['grua', 'La operación', 'Precio y proyectos'] }, q0 = DIA[e.modelo]
  const A: [string, string, string, () => void][] = [...(q0 ? [[...q0, ir('dia', e.modelo === 'fondo' ? () => { J.pestana['m' + e.id] = 'res' } : undefined)] as [string, string, string, () => void]] : []), ['equipo', 'Equipo', g ? `${n0(g)} personas` : 'Contrata a alguien', ir('equipo')], ['cohete', 'Lanzar algo nuevo', e.lin?.some(l => l.est !== 'cerrada') ? `${e.lin.filter(l => l.est !== 'cerrada').length} en marcha` : 'Productos, líneas y áreas', ir('nuevo')], ['chispa', 'I+D', e.idi?.mes ? `${eur(e.idi.mes)} al mes` : 'Investigar para mejorar', ir('idi')], ['sube', 'Hacerse grande', 'Países, rivales y bolsa', ir('crecer')], ['busca', 'Previsiones', e.estudio?.l.length ? `${e.estudio.l.length} ${e.estudio.l.length === 1 ? 'recomendación' : 'recomendaciones'}` : 'Qué viene y qué conviene', ir('estudios')]]
  if (e.modelo !== 'fondo' && e.forma === 'sl' && !part) A.push(['inversiones', 'Invertir la caja', casa > 0 ? `${eur(casa)} en marcha` : 'Que la mueva el equipo', ir('libros')])
  if (!part) A.push(['oficina', e.modelo === 'local' ? 'Locales' : 'Sedes', e.otras?.length ? `${1 + suma(e.otras, o => o.n)} oficinas` : 'Mudarse o abrir otra', ir('oficina')]); if (A.length < 9 && A.length % 3) A.push(['cuentas', 'Cuentas', 'Repartir o vender', ir('cuentas')])
  return <><Kpi>
    <Cifra ic="diamante" t="Vale hoy" v={eur(v)} x={e.pct < .999 ? `tu parte: ${eur(v * e.pct)}` : 'todo tuyo'} />
    <Cifra ic="caja" t="En caja" v={eur(e.caja)} k={e.caja < 0 ? 'nal' : undefined} x={pierde > 50 && e.caja > 0 ? `para ${e.caja / pierde > 60 ? '5 años o más' : `${n0(Math.max(1, e.caja / pierde))} ${e.caja / pierde < 1.5 ? 'mes' : 'meses'}`}` : f > 1 ? `gastos fijos: ${eur(f)} al mes` : undefined} />
    <Cifra ic="sube" d={part ? undefined : s(m => m.ventas)} t={a.length < 12 && a.length ? `Ventas, ${a.length} ${a.length === 1 ? 'mes' : 'meses'}` : 'Ventas en un año'} v={part ? eur(e.op.ventas) : eur(V)} x={V0 > 0 ? <span class={V >= V0 ? 'ok' : 'nal'}>{V > V0 * 4 ? `▲ ${n0(V / V0)} veces más` : `${V >= V0 ? '▲' : '▼'} ${pct(Math.abs(V / V0 - 1), 0)} en un año`}</span> : undefined} />
    <Cifra ic="moneda" d={part ? undefined : s(m => m.neto)} t="Beneficio" v={mas(part ? e.op.ventas * e.op.margen : N)} k={(part ? e.op.margen : N) >= 0 ? 'ok' : 'nal'} x={part ? pct(e.op.margen, 1) + ' de margen' : V > 0 ? N / V < -2 ? 'vendes muy poco' : `${pct(N / V, 1)} de margen` : undefined} />
    <Cifra ic="equipo" t="Personas" v={n0(part ? e.op.emp ?? g : g + 1)} x={dir ? `dirige ${dir.n.split(' ')[0]}` : e.delega ? 'la lleva dirección' : 'la llevas tú'} />
    {e.modelo === 'fondo' ? <Cifra ic="hucha" t="De clientes" v={eur(gestionado(e))} /> : <Cifra ic="diana" t="Mercado" v={c > 0 ? pct(c, c < .1 ? 1 : 0) : 'Aún nada'} x="tu parte aquí" />}
    <Cifra ic="megafono" t="Marca" v={`${n0(e.marca)} de 100`} x={e.marca < 15 ? 'casi nadie os conoce' : e.marca < 40 ? 'os empiezan a conocer' : e.marca < 70 ? 'conocida' : 'muy conocida'} />
    <Cifra ic="corazon" t="Contentos" v={`${n0(e.satis)} de 100`} k={e.satis < 45 ? 'nal' : undefined} x={e.satis < 45 ? 'se quejan' : e.satis < 65 ? 'cumplís' : 'os recomiendan'} /></Kpi>
    {arriba}
    <section class="col g10"><div class="fila w"><Seg l={[['ventas', 'Ventas'], ['neto', 'Resultado']]} a={q} on={k => sq(k as 'ventas')} /><Seg l={[['12', '1 año'], ['24', '2 años'], ['60', '5 años']]} a={r} on={sr} /></div>{d.length > 2 ? q === 'ventas' ? <Curva n="Ventas" d={d.map(m => [m.d, m.ventas])} et={mes} alto={190} /> : <Barras alto={190} d={d.map(m => m.neto)} et={i => mes(d[i].d)} tip={i => <>{mes(d[i].d)}<div>Resultado <b>{mas(d[i].neto)}</b></div></>} /> : <Vacio>{opera(e) ? 'La gráfica empieza con el tercer mes de cuentas.' : 'La gráfica empieza cuando abráis.'}</Vacio>}</section>
    <div class="accesos">{A.map(([ic, t, x, on]) => <button class="op" onClick={on}><I n={ic} t={23} /><span><b>{t}</b><small>{x}</small></span></button>)}</div>
    {a.length > 0 && !part && <section class="col g10"><h2>En qué se va el dinero</h2><Reparto l={[['Personal', suma(a, m => m.personal)], ['Producir', suma(a, m => m.directos)], ['Publicidad', suma(a, m => m.marketing)], ['Local', suma(a, m => m.local)], ['Otros gastos', suma(a, m => m.otros)], ['Intereses', suma(a, m => m.intereses)]]} /></section>}
    {!!e.parte?.length && <section><h2>Lo que ha decidido el equipo</h2><Decidido l={e.parte.slice(0, 4)} />{e.parte.length > 4 && <div style={{ marginTop: '11px' }}><B peq on={ir('dep')}>Ver los departamentos</B></div>}</section>}
    {dir && <section class="fila"><span class="fila ini cre"><Cara id={dir.cara} n={dir.n} t={50} ed={dir.edad} /><span class="cre"><b class="neg">{dir.n}</b><small class="bl">Dirige la empresa. {e.delega ? 'Decide precios, compras y equipo cada semana.' : 'Le puedes dejar las decisiones de cada semana en Departamentos.'}</small></span></span><B peq on={() => { J.pestana['d' + e.id] = 'direccion'; pest('e' + e.id, 'dep') }}>Dirección</B></section>}</>
}
