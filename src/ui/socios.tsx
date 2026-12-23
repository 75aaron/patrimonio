// Buscar socio: quién es, qué aporta, qué pide y cuánto le ofreces.
import { useState } from 'preact/hooks'
import type { Estado } from '../motor/tipos.ts'
import { eur, pct } from '../motor/base.ts'
import { PUESTOS } from '../datos/negocios.ts'
import { acepta, buscaSocios, negocia, type Propuesta } from '../motor/socios.ts'
import { J, pinta, tostada } from './juego.ts'
import { B, Barra, Vacio } from './piezas.tsx'
import { Cara } from './iconos.tsx'
export const aporta = (p: Propuesta) => p.tipo === 'dinero' ? `Pone ${eur(p.pone)}` : `${PUESTOS[p.puesto]?.n ?? 'Ayuda'}, ${p.horas} horas a la semana sin sueldo`
export function Socios({ S, neg, falta = 0, tuyo = 0, tipo, on }: { S: Estado; neg: string; falta?: number; tuyo?: number; tipo?: 'dinero' | 'trabajo'; on: (p: Propuesta, q: number) => void }) {
  const [a, sa] = useState(''), [q, sq] = useState(0), l = buscaSocios(S, neg, falta, tuyo).filter(p => !tipo || p.tipo === tipo)
  if (!l.length) return <Vacio>{tipo === 'dinero' ? `Nadie que conozcas pondría ${eur(falta)}. Con más contactos y mejor reputación aparecerá gente, o puedes reunir una parte antes.` : 'Ahora mismo no conoces a nadie que encaje. En dos semanas habrá caras nuevas.'}</Vacio>
  const ofrece = (p: Propuesta) => { if (negocia(J.S!, p, q / 100)) { tostada(`${p.n} acepta.`); sa(''); on(p, q / 100) } else tostada(`${p.n} dice que no.`, 'mal'); pinta() }
  return <div class="lista">{l.map(p => { const ab = a === p.n, k = acepta(S, p, q / 100); return <div class="col g10" key={p.n}><div class="fila"><span class="fila ini cre"><Cara id={p.cara} n={p.n} t={54} /><span><b>{p.n}</b><span class="bl peq">{aporta(p)}</span><small class="bl">{p.quien}. {p.frase}</small></span></span><span class="der nw"><b class="bl">Pide el {pct(p.pide, 0)}</b>{!ab && <B peq on={() => { sa(p.n); sq(Math.round(p.pide * 100)) }}>Negociar</B>}</span></div>
    {ab && <><Barra t="Le ofreces" v={q} min={Math.max(1, Math.round(p.pide * 45))} max={Math.round(p.pide * 100)} paso={1} f={v => `${v} %`} set={sq} x={k > .97 ? 'Es lo que pide.' : k > .7 ? 'Es fácil que acepte.' : k > .4 ? 'Puede decir que no.' : 'Casi seguro que se marcha ofendido.'} /><div class="fila ini g10"><B peq pri on={() => ofrece(p)}>Ofrecer el {q} %</B><B peq on={() => sa('')}>Dejarlo</B></div></>}</div> })}</div>
}
