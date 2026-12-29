import { tienes } from '../motor/servicio.ts'
import { eur } from '../motor/base.ts'
import { ORIGENES } from '../motor/jugador.ts'
import { nuevaPartida } from '../motor/motor.ts'
import { ROPA } from '../datos/marcas.ts'
import { netoMensual } from '../datos/fiscal.ts'
import { negocio } from '../datos/negocios.ts'
import { J, abrePartida, empieza, guarda, pinta, avisa } from './juego.ts'
import { B } from './piezas.tsx'
import { Aspecto, Ropero } from './vida.tsx'
import { Modos } from './disfruta.tsx'
import { CARAS } from './iconos.tsx'
import { Catalogo, minimo } from './empresas.tsx'
import { Lista, Traer } from './noticias.tsx'
import { HAY, N } from './nube.ts'
import { F } from './forma.ts'
export const borrador = () => ({ paso: 0, nombre: '', origen: 'administrativo', ropa: 'basico', neg: '', modo: 'cercano', aspecto: { piel: 1, pelo: 0, tono: 1, cuerpo: 1, sexo: 0, cara: CARAS[0][0] } })
const pon = (o: any) => { J.nueva = { ...J.nueva, ...o }; pinta() }
export function Inicio() { const u = J.partidas[0]
  return <div class="ini0"><h1>Patrimonio</h1><p>Empieza con lo justo en Barcelona y construye algo que dure. Con precios, impuestos y competidores de verdad.</p><div class="fila ini g10 w">{u && <B pri on={() => abrePartida(u.id)}>Seguir con {u.n}</B>}<B pri={!u} on={() => { J.nueva = borrador(); J.fase = 'nueva'; pinta() }}>Partida nueva</B>{!HAY ? <Traer /> : !N.codigo && <B on={() => { J.codigo = true; pinta() }}>Tengo un código</B>}</div><small class="nota">Las noticias sobre empresas reales son inventadas.</small>
    {J.partidas.length > 1 && <details style={{ marginTop: '22px', maxWidth: '560px' }}><summary style={{ cursor: 'pointer' }}>Otras partidas</summary><div class="ch" style={{ marginTop: '10px', padding: '8px 20px', color: 'var(--ink)', maxHeight: '32vh', overflow: 'auto' }}><Lista /></div></details>}</div> }
function empezar() {
  const N = J.nueva, S = nuevaPartida({ nombre: N.nombre.trim(), origen: N.origen, aspecto: N.aspecto, ropa: N.ropa, modo: N.modo }), n = N.neg ? negocio(N.neg) : null, puede = !!n && tienes(S) >= minimo(n); if (n && !puede) S.meta = n.id
  empieza(S); J.pestana.emp = 'abrir'; J.nav = puede ? { p: 'empresas', id: 'n:' + n!.id } : { p: 'ciudad' }; avisa({ k: 'info', ic: 'calendario', t: `Lunes, 4 de enero de 2027`, ms: 15000, x: `Tienes ${eur(S.j.efectivo)} en el banco${S.j.empleo ? ' y un trabajo que paga las facturas' : ' y una empresa con deudas'}. ${n ? n.cero ? `«${n.n}» se puede empezar hoy mismo, sin dinero o con un socio. ` : puede ? `Ya puedes abrir «${n.n}». ` : `Para abrir «${n.n}» necesitas ${eur(minimo(n))}, o alguien que los ponga contigo: es tu primera meta. ` : ''}El tiempo está parado. Cuando quieras que corra, pulsa ${F.tactil ? 'play, arriba a la derecha' : 'la barra espaciadora'}.` }); guarda(); pinta()
}
export function Nueva() {
  const N = J.nueva, o = ORIGENES.find(x => x.id === N.origen)!, T = ['Quién eres', 'De dónde partes', 'Qué quieres montar'], ok = N.paso === 0 ? !!N.nombre.trim() : true
  return <div class="cap"><div class="asis sombra"><div class="panel ch"><div class="pasos">{T.map((_, i) => <i class={i <= N.paso ? 'on' : ''} />)}</div><div class="cab"><div><h1>{T[N.paso]}</h1><p>{['Tu imagen influye en clientes, bancos y socios. Podrás cambiarla cuando quieras.', 'Decide con cuánto dinero, conocimientos y contactos empiezas.', 'Una app, una marca o una agencia se empiezan con 0 €. Una constructora o una gestora necesitan capital.'][N.paso]}</p></div></div>
    <div class="cuerpo" key={N.paso}>{N.paso === 0 ? <><section class="col g10"><label class="col"><b class="neg">Nombre</b><input class="campo" autoFocus={!F.tactil} maxLength={26} value={N.nombre} placeholder="Como quieres que te llamen" onInput={e => pon({ nombre: (e.currentTarget as HTMLInputElement).value })} /></label><Aspecto a={N.aspecto} set={o => pon({ aspecto: { ...N.aspecto, ...o } })} /></section><section class="liso"><h2>Ropa para empezar</h2><Ropero a={N.aspecto} puesto={N.ropa} l={ROPA.filter(r => r.e <= 340 && r.id !== 'trabajo' && r.t !== 'deporte')} on={id => pon({ ropa: id })} pie={r => <small>{r.marca}</small>} /><p class="t2 peq" style={{ marginTop: '9px' }}>El traje a medida y el lujo discreto llegan cuando puedas pagarlos.</p></section><Modos a={N.modo ?? 'cercano'} mujer={N.aspecto.sexo === 1} on={id => pon({ modo: id })} /></>
      : N.paso === 1 ? <div class="col g10">{ORIGENES.map(x => <button class={`op ${N.origen === x.id ? 'on' : ''}`} onClick={() => pon({ origen: x.id })}><div class="fila"><b>{N.aspecto.sexo === 1 && x.nf || x.n}</b><span class="nw" style={{ display: 'inline' }}>{x.dif}</span></div><span class="t2">{x.txt}</span><span style={{ marginTop: '5px' }}>{eur(x.ahorro)} ahorrados{x.empleo.bruto ? ` y ${eur(netoMensual(x.empleo.bruto))} limpios al mes` : ''}</span></button>)}</div>
        : <Catalogo S={null} dinero={o.ahorro} sel={N.neg} on={n => pon({ neg: N.neg === n.id ? '' : n.id })} />}</div>
    <div class="pie"><B on={() => { if (N.paso) pon({ paso: N.paso - 1 }); else { J.fase = 'inicio'; pinta() } }}>Atrás</B><span style={{ flex: 1 }} /><B pri no={!ok} on={() => N.paso < 2 ? pon({ paso: N.paso + 1 }) : empezar()}>{N.paso < 2 ? 'Siguiente' : N.neg ? 'Empezar' : 'Empezar y decidir luego'}</B></div></div></div></div>
}
