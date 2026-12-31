// Tu físico: el cuerpo que entrenas y la cara que cuidas, con el personaje al lado cambiando.
import type { Estado } from '../motor/tipos.ts'
import { eur, fechaTxt } from '../motor/base.ts'
import { CUIDADOS, DIETA, ENTRENO, TRATOS, costeFisico, energiaFisico, fisico, metaCara, metaFuerza, ponCuidado, ponDieta, ponEntreno, presencia, preve, trato, tratoVale } from '../motor/fisico.ts'
import { J, haz, pest, pinta } from './juego.ts'
import { B, Interruptor, Linea, Seg, n0 } from './piezas.tsx'
import { I } from './iconos.tsx'
const FF: [number, string][] = [[88, 'Un armario'], [74, 'Muy fuerte'], [58, 'En forma'], [44, 'Se empieza a notar'], [18, 'Normal'], [0, 'Te falta el aire en las escaleras']], GG: [number, string][] = [[86, 'La gente se gira'], [70, 'Muy buena presencia'], [54, 'Buena cara'], [36, 'Normal'], [0, 'Cara de no dormir']]
const dice = (l: [number, string][], v: number) => l.find(x => v >= x[0])![1]
const Aro = ({ t, v, m, x, ic }: { t: string; v: number; m: number; x: string; ic: string }) => <div class="anillo"><svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="34" class="f" /><circle cx="40" cy="40" r="34" class="m" pathLength={100} stroke-dasharray={`${m} 100`} /><circle cx="40" cy="40" r="34" class="v" pathLength={100} stroke-dasharray={`${v} 100`} /></svg><i><I n={ic} t={18} /><b>{n0(v)}</b></i><span><b>{t}</b><small>{x}</small></span></div>
const Elige = ({ l, a, on, S }: { l: readonly { n: string; x: string; mes: number }[]; a: number; on: (i: number) => void; S: Estado }) => <div class="lista">{l.map((q, i) => <button class={`fila elige ${i === a ? 'on' : ''}`} aria-pressed={i === a} onClick={() => on(i)}><i class="pto" /><span class="cre"><b>{q.n}</b><small class="bl">{q.x}</small></span><small class="nw">{q.mes ? `${eur(q.mes * S.macro.precios)} al mes` : 'Gratis'}</small></button>)}</div>
const CUANDO: [string, string][] = [['0', 'Hoy'], ['182', '6 meses'], ['365', '1 año'], ['730', '2 años']]
export function Fisico({ S }: { S: Estado }) {
  const F = fisico(S), d = J.pestana.veo ?? '0', v = preve(S, +d), a = metaFuerza(S), b = metaCara(S), im = presencia(S), en = energiaFisico(S), h = [...F.h, { d: S.dia, f: F.f, g: F.g }]
  return <><section class="col g12"><div class="anillos"><Aro t="Fuerza" ic="pesas" v={v.f} m={Math.max(a, v.f)} x={dice(FF, v.f)} /><Aro t="Atractivo" ic="chispa" v={v.g} m={Math.max(b, v.g)} x={dice(GG, v.g)} /></div>
      <div class="col g6"><b>Verte dentro de un tiempo, si sigues así</b><Seg lleno l={CUANDO} a={d} on={k => pest('veo', k)} /></div><Seg lleno l={[['0', 'Ropa de deporte'], ['1', 'Tu ropa'], ['2', 'La cara de cerca']]} a={J.pestana.veoropa ?? '0'} on={k => pest('veoropa', k)} /></section>
    <section><h2>Cuánto entrenas</h2><Elige S={S} l={ENTRENO} a={F.en} on={i => haz(S => ponEntreno(S, i))} /></section>
    <section><h2>Cómo comes</h2><Elige S={S} l={DIETA} a={F.di} on={i => haz(S => ponDieta(S, i))} /></section>
    <section class="col g10"><h2>Cómo te cuidas</h2>{CUIDADOS.map(c => <Interruptor v={F.cu.includes(c.id)} on={() => haz(S => ponCuidado(S, c.id))} t={c.mes ? `${c.n}, ${eur(c.mes * S.macro.precios)} al mes` : c.n} x={c.x} />)}</section>
    <section><h2>De una vez</h2><div class="lista">{TRATOS.map(t => { const ya = tratoVale(S, t.id), c = t.e * S.macro.precios; return <div class="fila"><span class="cre"><b>{t.n}</b><small class="bl">{t.x}</small></span>{ya ? <small class="ok nw">Hecho</small> : <B peq no={S.j.efectivo < c} on={() => { if (haz(S => trato(S, t.id), `${t.n}: se nota.`)) pinta() }}>{eur(c)}</B>}</div> })}</div></section>
    <section class="col g10"><h2>Para qué sirve</h2><div class="lista"><div class="fila"><span>Tu energía</span><b class={en >= 0 ? 'ok' : 'nal'}>{en >= 0 ? '+' : '−'}{n0(Math.abs(en))}</b></div><div class="fila"><span>La imagen que das</span><b class={im >= 0 ? 'ok' : 'nal'}>{im >= 0 ? '+' : '−'}{n0(Math.abs(im))}</b></div><div class="fila"><span>Caer bien al conocer a alguien</span><b>{F.g >= 70 ? 'Mucho más fácil' : F.g >= 54 ? 'Más fácil' : F.g >= 36 ? 'Normal' : 'Más difícil'}</b></div><div class="fila"><span>Te cuesta</span><b>{eur(costeFisico(S) * S.macro.precios)} al mes</b></div></div></section>
    {h.length > 3 && <section class="col g10"><h2>Cómo has cambiado</h2><Linea s={[{ n: 'Fuerza', d: h.map(x => x.f) }, { n: 'Atractivo', d: h.map(x => x.g), gris: true }]} et={i => fechaTxt(h[i].d, true)} f={v => n0(v)} alto={150} /></section>}</>
}
/** Cómo se ve al personaje en esta pantalla: con el tiempo que has elegido adelantado. */
export function veoFisico(S: Estado) { const v = preve(S, +(J.pestana.veo ?? 0)); return { aspecto: { ...S.j.aspecto, fuerza: v.f < 18 ? 10 : Math.min(5, Math.max(0, Math.round((v.f - 34) / 12.5))) * 12.5 + 34, guapo: Math.min(5, Math.max(0, Math.round((v.g - 20) / 14))) * 14 + 20 }, ropa: (J.pestana.veoropa ?? '0') !== '0' ? S.j.diario ?? S.j.ropa : 'correr', mira: J.pestana.veoropa === '2' ? 'cara' as const : undefined } }
