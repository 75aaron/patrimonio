import { tienes } from '../motor/servicio.ts'
import { useState } from 'preact/hooks'
import { Entra, pasea } from './paseo.tsx'
import { coches } from './visita.ts'
import { RUTA } from '../ruta.ts'
import type { Estado } from '../motor/tipos.ts'
import { eur } from '../motor/base.ts'
import { HOGARES, NIVEL_VIDA, ROPA, nRopa } from '../datos/marcas.ts'
import { netoMensual } from '../datos/fiscal.ts'
import { imagenPersonal, ostentacion, reputacion } from '../motor/imagen.ts'
import { patrimonio } from '../motor/valor.ts'
import { energiaObjetivo, gastoMensual, horasTotal } from '../motor/jugador.ts'
import { costeCasa, visto, buscarEmpleo, contactos, curso, dejarEmpleo, espera, vestir, vivirEn, type Look } from '../motor/acciones.ts'
import { pinta, J, haz, pest, va } from './juego.ts'
import { B, Cab, Cifra, Confirma, Interruptor, Medidor, Seg, Tabs, n0 } from './piezas.tsx'
import { CARAS, Cara, I } from './iconos.tsx'
import { caraDe } from '../datos/caras.ts'
import { Compras, Tienda } from './cosas.tsx'
import { Servicio } from './servicio.tsx'
import { Caracter, Disfrutar, Fuera, Gente } from './disfruta.tsx'
import { animo } from '../motor/ocio.ts'
import { Familia } from './familia.tsx'
import { edad } from '../motor/familia.ts'
import { Fisico } from './fisico.tsx'
import { fisico } from '../motor/fisico.ts'
type Asp = Estado['j']['aspecto']
export const caraDeA = (a: Asp) => caraDe(a)
export const Aspecto = ({ a, set }: { a: Asp; set: (o: Partial<Asp>) => void }) => { const x = a.sexo ?? 0, c = caraDeA(a)
  return <div class="col g10"><Seg lleno l={[['0', 'Chico'], ['1', 'Chica']]} a={String(x)} on={k => { if (+k !== x) set({ sexo: +k, cara: CARAS[+k][0] }) }} /><div class="caras" role="radiogroup" aria-label="Cara">{CARAS[x].map((id, i) => <button role="radio" aria-checked={id === c} aria-label={`Cara ${i + 1}`} class={id === c ? 'on' : ''} onClick={() => set({ cara: id })}><Cara id={id} t={96} /></button>)}</div></div> }
/** Conjuntos con foto. */
export const Ropero = ({ a, l, on, pie, puesto }: { a: Asp; l: typeof ROPA; on: (id: string) => void; pie: (r: (typeof ROPA)[number]) => any; puesto: string }) => <div class="rej rej3">{l.map(r => <button class={`tj ficha ropa ${puesto === r.id ? 'on' : ''}`} aria-pressed={puesto === r.id} onClick={() => on(r.id)}><span class="im"><img src={`${RUTA}foto/ropa/${r.id}-${a.sexo === 1 ? 'f' : 'm'}.webp`} alt="" loading="lazy" draggable={false} /></span><span class="tx"><b>{nRopa(r, a)}</b>{pie(r)}</span></button>)}</div>
const ENC = { creativo: 'marcas y publicidad', tecnico: 'tecnología', obra: 'obra', ejecutivo: 'bancos e inversores' } as const
export function Vida({ S }: { S: Estado }) {
  const t = J.pestana.vida ?? 'tu'
  return <><Cab ban={'hogares/' + (S.j.hogar === 'propio' ? 'estudio' : S.j.hogar)} t={S.j.n} pre={<Cara id={caraDeA(S.j.aspecto)} n={S.j.n} t={54} ed={edad(S)} g={S.j.fis?.g} />} x={`${edad(S)} años. Reputación ${n0(reputacion(S))} de 100`} /><Tabs l={[['tu', 'Tú'], ['fisico', 'Físico'], ['familia', 'Familia'], ['ayuda', 'Asistente'], ['ropa', 'Lo que llevas'], ['compras', 'Tus cosas'], ['casa', 'Casa'], ['ocio', 'Disfrutar'], ['gente', 'Gente'], ['empleo', 'Empleo']]} a={t} on={k => pest('vida', k)} /><div class="cuerpo" key={t}>{t === 'tu' ? <Tu S={S} /> : t === 'fisico' ? <Fisico S={S} /> : t === 'familia' ? <Familia S={S} /> : t === 'ocio' ? <Disfrutar S={S} /> : t === 'gente' ? <Gente S={S} /> : t === 'ayuda' ? <Servicio S={S} /> : t === 'ropa' ? <Puesto S={S} /> : t === 'casa' ? <Casa S={S} /> : t === 'compras' ? <Compras S={S} /> : <Empleo S={S} />}</div></>
}
function Tu({ S }: { S: Estado }) {
  const j = S.j, os = ostentacion(S, patrimonio(S)), en = energiaObjetivo(S), H: [string, keyof typeof j.hab][] = [['Ventas', 'ventas'], ['Tecnología', 'tecnica'], ['Obra', 'obra'], ['Finanzas', 'finanzas'], ['Gestión', 'gestion']]
  return <><Fuera S={S} />{j.baja > 0 && <div class="aviso m">De baja por agotamiento: quedan {j.baja} días.</div>}{os > .15 && <div class="aviso">Vives muy por encima de lo que tienes. Los bancos te cobran más caro y tu reputación baja.</div>}
    <section class="col g10"><h2>Cómo estás</h2><Medidor t="Energía" v={j.energia} mal={j.energia < 30} /><Medidor t="Ánimo" v={animo(S)} mal={animo(S) < 30} /><Medidor t="Fuerza" v={fisico(S).f} /><Medidor t="Atractivo" v={fisico(S).g} /><p class="t2 peq">Trabajas {n0(horasTotal(S))} horas a la semana. A este ritmo tu energía tiende a {n0(en)}{en < 35 ? ': vas camino de una baja' : ''}.</p><div class="fila ini w g6"><B on={() => pest('vida', 'fisico')}>Entrenar y cuidarte</B><B on={() => { J.pestana.gente = 'salir'; J.pestana.quien = ''; pest('vida', 'gente') }}>Salir a conocer gente</B></div></section>
    <Caracter S={S} /><section class="col g10"><h2>Cómo te ven</h2><Medidor t="Reputación" v={reputacion(S)} /><Medidor t="Hechos" v={j.prestigio} /><Medidor t="Imagen" v={imagenPersonal(S)} /><Medidor t="Contactos" v={j.red} /><p class="t2 peq">La reputación es sobre todo lo que has conseguido. Después cuentan tu imagen (ropa, casa, coche, reloj) y a quién conoces.</p></section>
    <section class="col g10"><h2>Lo que sabes hacer</h2>{H.map(([t, k]) => <Medidor t={t} v={j.hab[k]} />)}<p class="t2 peq">Se aprende trabajando en ello.</p></section>
    <section><h2>Tu cara</h2><Aspecto a={j.aspecto} set={o => haz(S => { S.j.aspecto = { ...S.j.aspecto, ...o } })} /></section></>
}
const LOOKS: [Look, string, string][] = [['diario', 'Entre semana', 'maleta'], ['finde', 'Fin de semana', 'sol'], ['noche', 'De noche', 'copa'], ['deporte', 'Deporte', 'raqueta']], OCAS: [string, string][] = [['todo', 'Todo'], ['trabajo', 'Trabajo'], ['calle', 'Calle'], ['noche', 'Noche'], ['deporte', 'Deporte'], ['mio', 'Lo tuyo']]
/** De los pies a la muñeca: ropa, relojes, joyas y complementos. */
function Puesto({ S }: { S: Estado }) { const q = J.pestana.puesto ?? 'ropa'; return <><Seg lleno l={[['ropa', 'Ropa'], ['reloj', 'Relojes'], ['joya', 'Joyas'], ['bolso', 'Complementos']]} a={q} on={k => pest('puesto', k)} />{q === 'ropa' ? <Estilo S={S} /> : <Tienda key={q} S={S} c={q} />}</> }
/** El armario: qué te pones en cada ocasión, y probarte lo que quieras antes de comprarlo. */
export function Estilo({ S }: { S: Estado }) {
  const j = S.j, a = j.aspecto, [para, sp] = useState<Look>('diario'), [t, st] = useState('todo'), de = (k: Look) => k === 'diario' ? j.diario ?? j.ropa : j.looks?.[k] ?? j.diario ?? j.ropa, ve = J.probar ?? de(para), r = ROPA.find(x => x.id === ve) ?? ROPA[0], mio = j.armario.includes(r.id), c = r.e * S.macro.precios, no = !mio && tienes(S) < c, l = ROPA.filter(x => t === 'todo' || (t === 'mio' ? j.armario.includes(x.id) : x.t === t)).sort((x, y) => x.e - y.e), foto = (id: string) => `${RUTA}foto/ropa/${id}-${a.sexo === 1 ? 'f' : 'm'}.webp`, bien = (Object.keys(ENC) as (keyof typeof ENC)[]).filter(k => (r.va[k] ?? 0) >= .85).map(k => ENC[k]), prueba = (id: string | null) => { J.probar = id; pinta() }
  return <><div class="looks">{LOOKS.map(([k, n, ic]) => <button class={`tj ${para === k ? 'on' : ''}`} aria-pressed={para === k} onClick={() => { sp(k); prueba(de(k)) }}><img src={foto(de(k))} alt="" draggable={false} /><span><I n={ic} t={16} />{n}</span></button>)}</div>
    <div class="probador"><span class="cre"><b>{nRopa(r, a)}</b><small class="bl">{r.marca}. Imagen {r.img} de 100. {bien.length ? `Encaja con ${bien.length > 3 ? 'todo' : bien.join(' y ')}.` : 'Para ti, no para una reunión.'}</small></span>{de(para) === r.id && mio && (para === 'diario' || (j.looks as any)?.[para]) ? <span class="t2 nw">La llevas</span> : <B pri peq no={no && `Te faltan ${eur(c - tienes(S))}`} on={() => { if (haz(S => vestir(S, r.id, para), mio ? 'Cambiado.' : 'Ya está en tu armario.')) prueba(null) }}>{mio ? 'Ponértela' : `Comprar por ${eur(c)}`}</B>}</div>
    <div class="chips">{OCAS.map(([k, n]) => <button class={t === k ? 'on' : ''} onClick={() => st(k)}>{n}</button>)}</div>
    <Ropero a={a} puesto={r.id} l={l} on={prueba} pie={r => <small class="nw">{j.armario.includes(r.id) ? 'Tuya' : eur(r.e * S.macro.precios)}</small>} /><p class="t2 peq">La ropa cambia lo que piensan de ti antes de que hables. Lo que impresiona en un banco puede restar en una obra.</p></>
}
function Casa({ S }: { S: Estado }) { const j = S.j, prop = S.inmuebles.find(i => i.id === j.hogarPropio), coche = coches(S).length
  return <>{!J.paseo && <Entra d={{ q: 'casa' }} t="Entrar en casa" x="Tu ropa, tus cosas y lo que se ve por la ventana." img={'hogares/' + (j.hogar === 'propio' ? 'estudio' : j.hogar)} />}{!J.paseo && coche > 0 && <Entra d={{ q: 'garaje' }} t="Bajar al garaje" x={coche === 1 ? 'Tu coche te espera.' : `Tus ${coche} coches, uno al lado de otro.`} img="hogares/garaje" />}<div class="cifras"><Cifra t="Vivir te cuesta" v={`${eur(gastoMensual(S))}`} x="al mes, sin contar cuotas" /></div>
    <section class="col g10"><h2>Nivel de vida</h2>{NIVEL_VIDA.map(n => <button class={`op fila ${j.nivel === n.id ? 'on' : ''}`} onClick={() => haz(S => { S.j.nivel = n.id })}><span><b>{n.n}</b><span class="t2">{n.frase}</span></span><b class="nw">{eur(n.mes * S.macro.precios)} al mes</b></button>)}</section>
    <section class="liso"><h2>Dónde vives</h2>{prop && <div class="tj fila" style={{ padding: '12px 16px', marginBottom: '9px' }}><span class="fila ini"><span class="icp"><I n="casa" /></span><span><b>{prop.dir}</b><small class="bl">Tu piso en propiedad</small></span></span>{j.hogar === 'propio' ? <span class="t2">Vives aquí</span> : <B peq on={() => haz(S => vivirEn(S, 'propio'))}>Volver</B>}</div>}
      <div class="rej">{HOGARES.map(h => { const c = costeCasa(S, h.id), aq = j.hogar === h.id, p = visto(S, h.id); return <div class="tj ficha"><span class="im"><img src={`${RUTA}foto/hogares/${h.id}.webp`} alt="" loading="lazy" draggable={false} />{aq && <span class="et b0">Vives aquí</span>}</span><span class="tx"><b>{h.n}</b><small>{h.frase} {h.m2} m².</small><span class="fila" style={{ marginTop: 'auto', paddingTop: '8px', minHeight: '40px' }}><b class="nw">{eur(h.mes * S.macro.alquiler)} al mes</b></span>{!aq && !J.paseo && <button class="enl peq" onClick={() => pasea({ q: 'casa', id: h.id })}>Verla por dentro</button>}{!aq && (j.busca?.id === h.id ? <span class="t2 peq">Esperando respuesta</span> : !p ? <span class="t2 peq">Con lo que ganas no te lo alquilan</span> : <><small>{h.id === 'padres' ? '' : `Entrar cuesta ${eur(c)}. ${p > .85 ? 'Te lo darán casi seguro.' : p > .7 ? 'Es probable que te lo den.' : 'Hay cola: puede que elijan a otro.'}`}</small><Confirma peq si={c ? `Pagar ${eur(c)}` : 'Sí, mudarme'} on={() => haz(S => vivirEn(S, h.id), h.id === 'padres' ? 'De vuelta en casa.' : 'Lo has pedido.')}>{h.id === 'padres' ? 'Volver' : 'Pedirlo'}</Confirma></>)}</span></div> })}</div></section></> }
export const HABS = [['ventas', 'Ventas'], ['tecnica', 'Tecnología'], ['obra', 'Obra'], ['finanzas', 'Finanzas'], ['gestion', 'Gestión']] as const
export const Cursos = ({ S }: { S: Estado }) => { const k = espera(S, 'curso', 60); return <section class="col g10"><h2>Cursos</h2><p class="t2 peq">{k > 0 ? `Curso en marcha. Podrás empezar otro en ${k} días.` : `Cada curso cuesta ${eur(690 * S.macro.precios)} y quita algo de energía.`}</p><div class="fila ini w g6">{HABS.map(([q, t]) => <B peq no={k > 0} on={() => haz(S => curso(S, q), 'Aprendes algo útil.')}>{t}, {n0(S.j.hab[q])}</B>)}</div></section> }
export const Cena = ({ S }: { S: Estado }) => { const w = espera(S, 'cenas', 14); return <section class="col g10"><h2>Contactos</h2><Medidor t="Agenda" v={S.j.red} /><p class="t2 peq">Quien conoces trae clientes, inversores y oportunidades antes de que salgan al mercado.</p><B solo no={w > 0} on={() => haz(S => contactos(S), 'Dos tarjetas y una conversación útil.')}>Cena de empresarios por {eur(95 * S.macro.precios)}</B>{w > 0 && <p class="t2 peq">La próxima, en {w} días.</p>}</section> }
function Empleo({ S }: { S: Estado }) { const j = S.j
  return <><section class="col g10"><h2>Tu empleo</h2>{j.empleo ? <><p>{j.empleo.n}: {eur(j.empleo.bruto)} brutos al año, {eur(netoMensual(j.empleo.bruto))} limpios al mes y {j.empleo.horas} horas a la semana.</p><Confirma si="Sí, lo dejo" on={() => haz(S => dejarEmpleo(S), 'Desde hoy tu tiempo es tuyo.')}>Dejar el trabajo</Confirma></> : <><p>{j.paro > 0 ? `Cobras el paro ${j.paro} meses más.` : 'No tienes empleo por cuenta ajena.'}</p>{j.buscando ? <p class="t2">Estás enviando currículums.</p> : <B solo on={() => haz(S => buscarEmpleo(S), 'Empiezas a buscar.')}>Buscar trabajo</B>}</>}</section>
    <Cena S={S} /><Cursos S={S} /><p class="t2 peq">En la ciudad hay más: la asesoría gratis de Barcelona Activa, los encuentros del Pier01 o el programa de dirección del IESE. <button style={{ textDecoration: 'underline' }} onClick={() => va({ p: 'sitios' })}>Ver los sitios</button></p></> }
