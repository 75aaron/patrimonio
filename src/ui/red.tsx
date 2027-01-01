// Red de seguridad: si una pantalla falla al dibujarse, solo cae ella. El juego, el reloj y el guardado siguen.
import { Component } from 'preact'
import { guarda, va } from './juego.ts'
import { B } from './piezas.tsx'
export class Red extends Component<{ k: string; todo?: boolean; children?: any }, { e: boolean }> {
  state = { e: false }
  static getDerivedStateFromError() { return { e: true } }
  componentDidCatch(e: unknown) { console.error(e); guarda() }
  componentDidUpdate(p: { k: string }) { if (this.state.e && p.k !== this.props.k) this.setState({ e: false }) }
  render() {
    if (!this.state.e) return this.props.children
    if (this.props.todo) return <div class="carga"><h1>Patrimonio</h1><p>Algo ha fallado en la pantalla. Tu partida está guardada.</p><button class="b pri" onClick={async () => { await guarda(); location.reload() }}>Volver a abrir</button></div>
    return <div class="cuerpo"><section class="col g10"><h2>Esta pantalla ha fallado</h2><p>Tu partida sigue bien y el resto del juego funciona.</p><B pri on={() => va({ p: 'ciudad' })}>Volver a la ciudad</B></section></div>
  }
}
