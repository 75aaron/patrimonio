// En primera persona: caminas por tus oficinas y tus casas, y usas lo que tienes delante.
import { useEffect, useRef, useState } from 'preact/hooks'
import type { Estado } from '../motor/tipos.ts'
import type { Mundo } from '../mundo/mundo.ts'
import type { Cosa } from '../mundo/pie/obra.ts'
import { eur, lim } from '../motor/base.ts'
import { PUESTOS } from '../datos/negocios.ts'
import { caraNombre } from '../datos/caras.ts'
import { REUNION, TRATOS, opina, cafe, descansa, disfruta, quedaHablar, quedaReunion, reune, saluda, trata, type Dicho } from '../motor/estar.ts'
import { J, guarda, pinta, tostada, va } from './juego.ts'
import { Cara, I } from './iconos.tsx'
import { B, Medidor } from './piezas.tsx'
import { F } from './forma.ts'
import { RUTA } from '../ruta.ts'
import { sitio } from '../datos/sitios.ts'
import { coches, enCasa, rotulos, visita, type Destino } from './visita.ts'
import { EnCasa } from './familia.tsx'
import { conduce } from './volante.tsx'
import { loQueLlevas } from '../motor/llevar.ts'
import { claveDe } from './tras.tsx'
export async function pasea(d: Destino) {
  const S = J.S, m = J.m; if (!S || !m || J.paseo && J.paseo.av < 1) return; const v = visita(S, d); if (!v) { tostada('Ahí todavía no se puede entrar.', 'mal'); return }
  J.paseo = { ...d, t: v.titulo, av: 0, antes: J.paseo?.antes ?? { ...J.nav } }; J.charla = null; J.nav = { p: 'ciudad' }; J.mas = false; pinta()
  try { const ok = await m.pasea(v, k => { if (J.paseo) { J.paseo.av = Math.min(.99, k); pinta() } }, claveDe(v)); if (ok && J.paseo) { J.paseo.av = 1; pinta() } } catch (e) { console.error(e); tostada('No se ha podido entrar. Prueba otra vez.', 'mal'); deja() }
}
export function deja() { const n = J.paseo?.antes ?? { p: 'ciudad' as const }; if (J.paseo?.q === 'sitio') J.dentro = J.paseo.id ?? null; J.m?.dejaPasear(); J.paseo = null; J.charla = null; va(n) }
const dicho = (r: Dicho) => { tostada(r.t, r.bien ? undefined : 'mal'); guarda(); pinta() }
const abre = (f: () => void) => { if (document.pointerLockElement) document.exitPointerLock(); f() }
const empresaDe = (S: Estado) => S.empresas.find(e => e.id === J.paseo?.id && J.paseo?.q === 'oficina')
/** La foto de un sitio con la puerta abierta. */
export const Entra = ({ d, t, x, img }: { d: Destino; t: string; x: string; img: string }) => <button class="entra ch" onClick={() => pasea(d)}><img src={`${RUTA}foto/${img}.webp`} alt="" draggable={false} loading="lazy" onError={e => { (e.currentTarget as HTMLImageElement).style.visibility = 'hidden' }} /><span><b>{t}</b><small>{x}</small></span><I n="sigue" t={20} /></button>
/** Lo que dice el cartel de cada cosa. */
function letrero(S: Estado, c: Cosa): string {
  if (J.paseo?.q === 'sitio') { const q = sitio(J.paseo.id)!; switch (c.que) { case 'persona': return (c.n ?? 0) < 30 && c.texto ? `Hablar con ${c.texto.split(' ')[0]}` : 'Saludar'; case 'casa': case 'salir': return 'Salir a la calle'; case 'coche': return `Preguntar por el ${c.texto}`; case 'tienda': return c.texto ?? 'Preguntar'; case 'carta': return q.id === 'cafeteria' || q.id === 'restaurante' ? 'Ver la carta' : 'Ver los precios'; case 'cafe': return 'Pedir un café'; case 'tpv': return 'Pagar'; default: return `Ver qué puedes hacer en ${q.n}` } }
  const e = empresaDe(S); switch (c.que) {
    case 'persona': { const p = e?.plantilla[c.n ?? -1]; return p ? `Hablar con ${p.n.split(' ')[0]}` : (c.n ?? 0) >= 50 && e?.modelo === 'local' ? 'Preguntar qué tal' : 'Saludar' }
    case 'carta': return 'Cambiar los precios'; case 'tpv': return 'Mirar la caja';
    case 'mesa': return e ? 'Sentarte a tu mesa' : 'Encender el ordenador'; case 'juntas': return 'Reunir al equipo'; case 'recepcion': return 'Preguntar en recepción'; case 'cafe': return 'Hacerte un café'; case 'tele': return 'Ver las noticias'; case 'ropa': return 'Cambiarte de ropa'; case 'cama': return 'Tumbarte un rato'; case 'vitrina': return 'Ver tus relojes y joyas'; case 'caja': return 'Abrir la caja fuerte'; case 'fuego': return 'Sentarte junto al fuego'; case 'bar': return 'Servirte una copa'; case 'garaje': return 'Bajar al garaje'; case 'casa': return 'Volver a casa'; case 'coche': return `Conducir el ${c.texto}`; default: return c.texto ?? 'Usar'
  }
}
function usa(S: Estado, c: Cosa) {
  const e = empresaDe(S), P = J.paseo!
  if (P.q === 'sitio') { if (c.que === 'salir' || c.que === 'casa') deja(); else if (c.que === 'persona' && !((c.n ?? 0) < 30 && c.texto)) abre(() => { J.charla = { k: 'persona', n: c.n ?? 99 }; pinta() }); else abre(() => { J.dentro = P.id!; va({ p: 'sitios', id: P.id }) }); return }
  switch (c.que) {
    case 'persona': abre(() => { J.charla = { k: 'persona', n: c.n ?? 99 }; pinta() }); return
    case 'juntas': abre(() => { J.charla = { k: 'juntas', n: 0 }; pinta() }); return
    case 'carta': case 'tpv': abre(() => { if (e) { J.pestana['e' + e.id] = 'dia'; va({ p: 'empresas', id: e.id }) } }); return
    case 'mesa': abre(() => { if (e) { J.pestana['e' + e.id] = 'dia'; va({ p: 'empresas', id: e.id }) } else va({ p: 'patrimonio' }) }); return
    case 'recepcion': abre(() => { if (e) { J.pestana['e' + e.id] = 'equipo'; va({ p: 'empresas', id: e.id }) } else tostada('Buenos días. ¿A quién viene a ver?') }); return
    case 'cafe': dicho(cafe(S)); return; case 'cama': dicho(descansa(S)); return; case 'fuego': case 'bar': dicho(disfruta(S, c.que)); return
    case 'tele': disfruta(S, 'tele'); abre(() => va({ p: 'noticias' })); return; case 'ropa': abre(() => { J.pestana.vida = 'ropa'; va({ p: 'vida' }) }); return
    case 'vitrina': disfruta(S, 'vitrina'); abre(() => { J.pestana.vida = 'compras'; J.pestana.cat = 'reloj'; va({ p: 'vida' }) }); return
    case 'caja': abre(() => { J.pestana.inv = 'guardar'; va({ p: 'inversiones' }) }); return
    case 'garaje': pasea({ q: 'garaje', id: P.id }); return; case 'casa': pasea({ q: 'casa', id: P.id }); return
    case 'coche': { const q = coches(S).find(x => x.n === c.texto); if (q) { document.exitPointerLock?.(); conduce(q.id) } return } case 'salir': deja(); return
  }
}
/* ---------- palanca para el pulgar ---------- */
function Palanca({ m }: { m: Mundo }) {
  const r = useRef<HTMLDivElement>(null), b = useRef<HTMLElement>(null)
  const baja = (e: PointerEvent) => { const el = r.current!, R = el.getBoundingClientRect(), x0 = R.left + R.width / 2, y0 = R.top + R.height / 2, M = 46; el.setPointerCapture(e.pointerId); const mv = (x: PointerEvent) => { if (x.pointerId !== e.pointerId) return; let dx = x.clientX - x0, dy = x.clientY - y0; const l = Math.hypot(dx, dy), k = l > M ? M / l : 1; dx *= k; dy *= k; b.current!.style.transform = `translate(${dx}px,${dy}px)`; const p = m.pie!; p.palo.x = Math.abs(dx) < 5 ? 0 : dx / M; p.palo.y = Math.abs(dy) < 5 ? 0 : -dy / M; if (l > M * 1.7) p.teclas.add('shift'); else p.teclas.delete('shift') }; const fin = (x: PointerEvent) => { if (x.pointerId !== e.pointerId) return; m.pie!.palo.x = m.pie!.palo.y = 0; m.pie!.teclas.delete('shift'); b.current!.style.transform = ''; el.removeEventListener('pointermove', mv); el.removeEventListener('pointerup', fin); el.removeEventListener('pointercancel', fin) }; el.addEventListener('pointermove', mv); el.addEventListener('pointerup', fin); el.addEventListener('pointercancel', fin); mv(e) }
  return <div class="palanca" ref={r} onPointerDown={baja} aria-hidden="true"><i ref={b as any} /></div>
}
/* ---------- conversaciones ---------- */
function Charla({ S }: { S: Estado }) {
  const c = J.charla!, e = empresaDe(S), [r, sr] = useState<Dicho | null>(null), cierra = () => { J.charla = null; pinta() }
  if (c.k === 'juntas') { const n = e?.plantilla.length ?? 0, q = e ? quedaReunion(S, e) : 0; return <div class="charla ch"><div class="fila"><h2>Sala de juntas</h2><button class="cerrar" aria-label="Cerrar" onClick={cierra}><I n="cierra" t={18} /></button></div>{r ? <><p>{r.t}</p><B pri on={cierra}>Seguir</B></> : !e || !n ? <p>Cuando tengas equipo, aquí es donde se deciden las cosas.</p> : q ? <p>Os habéis reunido hace poco. Dentro de {q} {q === 1 ? 'día' : 'días'} tendrá sentido volver a hacerlo.</p> : <><p>Están {n === 1 ? 'esperándote' : `las ${n} personas del equipo`}. ¿Cómo empiezas?</p><div class="col g6">{REUNION.map(o => <button class="op" onClick={() => { sr(reune(S, e, o.id)); guarda(); pinta() }}><b>{o.t}</b><span class="t2">{o.x}</span></button>)}</div></>}</div> }
  const p = e?.plantilla[c.n], q = e && p ? quedaHablar(S, e, p.id) : 0
  if (c.n >= 200 && J.paseo?.q === 'casa') { const f = enCasa(S)[c.n - 200]; if (f) return <EnCasa S={S} q={f} cierra={cierra} /> }
  if (!e || !p) return <div class="charla ch"><div class="fila"><p>«{e?.modelo === 'local' && c.n >= 50 ? opina(S, e, c.n) : 'Hola. Si necesitas algo, aquí estoy.'}»</p><button class="cerrar" aria-label="Cerrar" onClick={cierra}><I n="cierra" t={18} /></button></div></div>
  return <div class="charla ch"><div class="fila ini" style={{ gap: '14px' }}><Cara id={p.cara ?? caraNombre(p.n)} n={p.n} t={64} ed={p.edad} /><span class="cre"><b class="neg" style={{ display: 'block', fontSize: '18px' }}>{p.n}</b><small class="bl">{PUESTOS[p.puesto]?.n ?? p.puesto}, {eur(p.sueldo)} al año</small></span><button class="cerrar" aria-label="Cerrar" onClick={cierra}><I n="cierra" t={18} /></button></div>
    <p>{r ? r.t : `«${saluda(S, e, p)}»`}</p><Medidor t="Ánimo" v={p.animo} mal={p.animo < 35} />{!r && !q && <div class="col g6">{TRATOS.map(o => <button class="op" onClick={() => { sr(trata(S, e, p.id, o.id)); guarda(); pinta() }}><b>{o.t}</b><span class="t2">{o.x}</span></button>)}</div>}{!r && q > 0 && <p class="t2 peq">Hablasteis hace poco. Déjale trabajar.</p>}<B peq={!r} on={() => { cierra(); J.pestana['e' + e.id] = 'equipo'; va({ p: 'empresas', id: e.id }) }}>Ver su ficha</B></div>
}
/* ---------- lo que se ve encima ---------- */
export function Pantalla({ S, m }: { S: Estado; m: Mundo }) {
  const P = J.paseo!, p = m.pie, [ayuda, sa] = useState(true), panel = J.nav.p !== 'ciudad', ocupado = panel || !!J.charla
  useEffect(() => { m.alPie = pinta; m.alRaton = pinta; m.alUsar = () => { const c = m.pie?.cerca, S = J.S; if (c && S && !J.charla && J.nav.p === 'ciudad') usa(S, c) }; m.alSalir = () => { if (J.charla) { J.charla = null; pinta() } else if (J.nav.p !== 'ciudad') va({ p: 'ciudad' }); else deja() }; const t = setTimeout(() => sa(false), 14000); return () => { clearTimeout(t); m.alUsar = m.alSalir = m.alRaton = () => { } } }, [m])
  useEffect(() => { m.pieQuieto = ocupado }, [ocupado]); useEffect(() => { p?.viste(S.j.aspecto as any, J.probar ?? S.j.ropa, loQueLlevas(S, J.prueba)); const e = empresaDe(S); if (e?.modelo === 'local') p?.cartel(rotulos(e)) })
  if (P.av < 1) return <div class="entrando"><h1>{P.t}</h1><span class="prog"><i style={{ width: lim(P.av * 100, 4, 100) + '%' }} /></span></div>
  const c = p?.cerca, tac = F.tactil, noche = (p?.noche ?? 0) > .5
  return <><div class={`pie-sup ${panel ? 'con' : ''}`}><button class="ch" onClick={deja}><I n="atras" t={18} /><span>Salir</span></button><span class="ch lugar"><b>{P.t}</b>{p?.sala && p.sala.n !== P.t && <small>{P.q === 'sitio' ? p.sala.n.replace(/^Tu (.)/, (_, x) => x.toUpperCase()) : p.sala.n}</small>}</span><button class="ch" aria-label={noche ? 'Ver de día' : 'Ver de noche'} onClick={() => { m.pie!.cambiaLuz(); pinta() }}><I n={noche ? 'sol' : 'lampara'} t={20} />{!F.f && <span>{noche ? 'De día' : 'De noche'}</span>}</button></div>
    {!ocupado && <><i class={`mira ${c ? 'on' : ''}`} />{c && <button class="usar ch" onClick={() => usa(S, c)}>{!tac && <kbd>E</kbd>}<span>{letrero(S, c)}</span></button>}{tac && <Palanca m={m} />}{ayuda && !c && <p class="ayuda ch"><span>{tac ? 'Palanca para andar. Desliza el dedo para mirar.' : m.raton ? 'WASD o flechas para andar, mayúsculas para correr. Esc suelta el ratón.' : 'WASD o flechas para andar. Haz clic para mirar con el ratón, o arrastra.'}</span></p>}</>}
    {J.charla && <Charla S={S} key={J.charla.k + J.charla.n} />}</>
}
