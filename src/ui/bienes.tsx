// Bienes que dan dinero: máquinas, licencias, tierra, vehículos y negocios que van solos.
import { tienes } from '../motor/servicio.ts'
import type { Estado } from '../motor/tipos.ts'
import { eur } from '../motor/base.ts'
import { BIENES, GRUPOS_B, bien, type TipoBien } from '../datos/bienes.ts'
import { compraBien, cuantos, gastosBien, horasBienes, misBienes, precioBien, rentaBienes, saleBien, valorBienes, vendeBien, type Bien } from '../motor/bienes.ts'
import { J, haz, pest } from './juego.ts'
import { Cifra, Confirma, mas, n1 } from './piezas.tsx'
import { I } from './iconos.tsx'
const horas = (h: number) => h < .5 ? 'casi no te quita tiempo' : `${n1(h, h % 1 ? 1 : 0)} h a la semana`
function Mio({ S, b }: { S: Estado; b: Bien }) { const t = bien(b.id); return <div class="fila arr"><span class="fila ini arr cre"><span class="icp a"><I n={t.ic} /></span><span class="cre"><b>{t.n}{b.n > 1 ? ` (${b.n})` : ''}</b><small class="bl">{b.ult ? <>El mes pasado, <span class={b.ult >= 0 ? 'ok' : 'nal'}>{mas(b.ult)}</span>. En total, {mas(b.tot)}.</> : 'Todavía no ha pasado un mes entero.'}</small></span></span><span class="col der" style={{ alignItems: 'flex-end' }}><b class="nw">{eur(b.v)}</b><Confirma peq si={`Sí, por ${eur(saleBien(S, b))}`} on={() => haz(S => vendeBien(S, b.id), 'Vendido.')}>Vender{b.n > 1 ? ' una parte' : ''}</Confirma></span></div> }
function Nuevo({ S, t }: { S: Estado; t: TipoBien }) {
  const p = precioBien(S, t), c = p * (1 + gastosBien), n = cuantos(S, t.id), falta = c - tienes(S), m = t.mes * S.macro.precios
  return <div class="fila arr"><span class="fila ini arr cre"><span class="icp"><I n={t.ic} /></span><span class="cre"><b>{t.n}</b><small class="bl">{t.l}. {t.x}</small><small class="bl"><span class={m >= 0 ? 'ok' : 'nal'}>{m >= 0 ? `Deja unos ${eur(m)} al mes` : `Cuesta unos ${eur(-m)} al mes`}</span>, {horas(t.h)}</small></span></span><span class="col der" style={{ alignItems: 'flex-end' }}><b class="nw">{eur(p)}</b>{n >= t.max ? <span class="t2 peq">Ya es tuyo</span> : falta > 0 ? <span class="t2 peq nw">Te faltan {eur(falta)}</span> : <Confirma peq si={`Sí, ${eur(c)} con gastos`} on={() => haz(S => compraBien(S, t.id), `${t.n}: tuyo.`)}>{n ? 'Otra más' : 'Comprar'}</Confirma>}</span></div>
}
export function Bienes({ S }: { S: Estado }) {
  const l = misBienes(S), g = J.pestana.gb ?? '', G = Object.keys(GRUPOS_B) as (keyof typeof GRUPOS_B)[]
  return <>{l.length > 0 ? <><div class="cifras"><Cifra t="Valen" v={eur(valorBienes(S))} /><Cifra t="Suelen dejar" v={mas(rentaBienes(S))} k={rentaBienes(S) >= 0 ? 'ok' : 'nal'} x="al mes" /><Cifra t="Te quitan" v={`${n1(horasBienes(S), 1)} h`} x="a la semana" /></div><section><h2>Los tuyos</h2><div class="lista">{l.map(b => <Mio key={b.id} S={S} b={b} />)}</div></section></> : <p class="t2">Cosas que trabajan mientras tú haces otra cosa. Unas dan poco y seguro; otras, mucho o nada. Todas se rompen algún día.</p>}
    <div class="chips"><button class={!g ? 'on' : ''} onClick={() => pest('gb', '')}>Todo</button>{G.map(k => <button class={g === k ? 'on' : ''} onClick={() => pest('gb', k)}>{GRUPOS_B[k]}</button>)}</div>
    {G.filter(k => !g || g === k).map(k => <section><h2>{GRUPOS_B[k]}</h2><div class="lista">{BIENES.filter(b => b.g === k).sort((a, b) => a.e - b.e).map(t => <Nuevo key={t.id} S={S} t={t} />)}</div></section>)}</>
}
