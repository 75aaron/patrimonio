// El estudio de fotos: tú de cuerpo entero, para verte y probarte ropa.
import { RUTA } from '../ruta.ts'
import * as T from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { HDRLoader } from 'three/examples/jsm/loaders/HDRLoader.js'
import { V, cil, en, mat, met } from './piezas.ts'
import { superficie } from './modelos.ts'
import { CUERPO, animaPersona, persona, suelta, type Aspecto } from './gente.ts'
import { Acabado } from './acabado.ts'
import { ENFOCA, type Lleva } from './adorno.ts'
export interface Vecino { cara: string; ropa: string }
export interface EscenaInterior { aspecto: Aspecto; ropa: string; etapa?: number; lleva?: Lleva; /** Qué mirar de cerca. */ mira?: keyof typeof ENFOCA; /** Con quién hablas y dónde. */ con?: { aspecto: Aspecto; ropa: string; foto?: string } }
const lim = (v: number, a: number, b: number) => v < a ? a : v > b ? b : v
export class Interior {
  r: T.WebGLRenderer; esc = new T.Scene(); cam = new T.PerspectiveCamera(28, 1, .3, 90); az = .3; pol = 1.45; d = 4.9; dM = 4.9; azM = .3; polM = 1.45; foco = V(0, 1, 0); focoM = V(0, 1, 0); t = 0; raiz = new T.Group(); clave = ''; W = 1; H = 1
  sol = new T.DirectionalLight('#fff', 3); hemi = new T.HemisphereLight('#fff', '#888', .5); eta = 0; fondo = new T.Color(); gente: T.Group[] = []; sucio = 90
  private ac: Acabado; private amb: Record<string, T.Texture> = {}
  constructor(r: T.WebGLRenderer, ligero = false) {
    this.r = r; this.ac = new Acabado(ligero ? 2 : 4); const p = new T.PMREMGenerator(r); this.esc.environment = this.amb.base = p.fromScene(new RoomEnvironment(), .04).texture
    new HDRLoader().load(`${RUTA}luz/estudio.hdr`, x => { this.amb.estudio = p.fromEquirectangular(x).texture; x.dispose(); this.sucio = 90 })
    const s = this.sol; s.castShadow = true; s.shadow.mapSize.set(ligero ? 1024 : 2048, ligero ? 1024 : 2048); s.shadow.bias = -.0005; s.shadow.normalBias = .02; s.shadow.radius = 4; this.esc.add(s, s.target, this.hemi, this.raiz)
  }
  talla(w: number, h: number) { this.W = w; this.H = h; this.cam.aspect = w / h; this.cam.updateProjectionMatrix() }
  gira(x: number, y: number) { this.azM -= x * .008; this.polM = lim(this.polM - y * .004, this.mira ? .7 : 1.1, this.mira ? 2.1 : 1.5) }
  acerca(d: number) { this.dM = lim(this.dM * Math.exp(lim(d, -60, 60) * .003), this.mira ? .7 : 1.5, 6) }
  private limpia() {
    const quita = (o: T.Object3D) => { const u = o.userData; if (u.gente) { suelta(o as T.Group); return } if (u.modelo) return; if ((o as T.Mesh).isMesh) (o as T.Mesh).geometry.dispose(); for (const c of o.children) quita(c) }
    quita(this.raiz); this.raiz.clear(); this.gente = [];
  }
  private entra(p: T.Group, x: number, y: number, z: number, ry = 0) { this.raiz.add(en(p, x, y, z, ry)); this.gente.push(p) }
  pon(e: EscenaInterior) { this.enfoca(e.mira); const { mira: _, ...q } = e, k = JSON.stringify(q); if (k === this.clave) return; const nueva = !this.clave; this.clave = k; this.eta = e.etapa ?? 0; this.limpia(); this.sucio = 90; this.retrato(e, nueva) }
  private mira?: keyof typeof ENFOCA; private bl = new T.Vector3()
  /** Se acerca a la muñeca, al cuello o a la mano, y vuelve a alejarse al terminar. */
  private enfoca(m?: keyof typeof ENFOCA) { if (m === this.mira) return; this.mira = m; this.sucio = 90; if (m) { const f = ENFOCA[m]; this.dM = f.d * 2.1; this.azM = f.az; this.polM = m === 'cara' || m === 'cuello' || m === 'solapa' || m === 'oreja' ? 1.42 : 1.22 } else { this.dM = 4.9; this.azM = .3; this.polM = 1.45; this.focoM.set(0, .93, 0) } }
  private sigueMira() { if (!this.mira) return; const f = ENFOCA[this.mira], h = this.gente[0]?.userData.hs?.get(f.h) as T.Bone | undefined; if (h) { h.getWorldPosition(this.bl); this.focoM.set(this.bl.x, this.bl.y + (f.y ?? 0), this.bl.z) } }
  /** La foto del sitio, desenfocada, como la vería un objetivo abierto. */
  private lugar(f?: string) {
    if (!f) return; const im = new Image(); im.crossOrigin = 'anonymous'; const g = this.raiz, k = this.clave; im.onload = () => { if (k !== this.clave) return; const c = document.createElement('canvas'); c.width = 640; c.height = 400; const x = c.getContext('2d')!; x.filter = 'blur(5px) saturate(1.12)'; x.drawImage(im, -14, -9, 668, 418); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace
      const m = new T.Mesh(new T.CylinderGeometry(8, 8, 9.4, 48, 1, true, Math.PI - .95, 1.9), new T.MeshBasicMaterial({ map: t, side: T.BackSide, toneMapped: false })); t.wrapS = T.RepeatWrapping; t.repeat.x = -1; m.position.set(0, 2.55, 2); g.add(m); this.sucio = 90 }; im.src = f
  }
  private retrato(e: EscenaInterior, cambia: boolean) {
    const n = e.etapa ?? 0, g = this.raiz, col = ['#b9b4aa', '#bcc4b7', '#aab8c4', '#c9b79c', '#b9c8cc'][n], R = 7, pts: T.Vector2[] = [new T.Vector2(.001, 0), new T.Vector2(R, 0)]; for (let i = 1; i <= 14; i++) { const a = i / 14 * Math.PI / 2; pts.push(new T.Vector2(R + Math.sin(a) * 3, 3 - Math.cos(a) * 3)) } pts.push(new T.Vector2(R + 3, 12))
    const c = met(new T.LatheGeometry(pts, 96), mat(col, n > 3 ? .7 : .96, 0, { side: T.DoubleSide })); c.castShadow = false; if (!e.con) g.add(c); else { const s = met(new T.CircleGeometry(9, 48), mat('#6f655a', .55)); s.rotation.x = -Math.PI / 2; s.castShadow = false; g.add(s) } if (!e.con) g.add(cil(.56, .57, .06, n > 2 ? superficie('marble_01', 1.6, { rug: .5 }) : superficie('white_plaster_02', 1.8, { luz: 1.5 }), 0, .03, 0, 72))
    if (e.con) { this.lugar(e.con.foto); this.entra(persona(e.aspecto, e.ropa, { gesto: 'habla', lleva: e.lleva }), -.44, 0, .1, .95); this.entra(persona(e.con.aspecto, e.con.ropa, { gesto: 'charla' }), .44, 0, .1, -.95); this.focoM.set(0, 1.2, 0); this.dM = 4.5; this.azM = .12; this.polM = 1.5; if (cambia) { this.d = 4.5; this.az = .12; this.pol = 1.5; this.foco.copy(this.focoM) } return }
    this.entra(persona(e.aspecto, e.ropa, { gesto: 'respira', lleva: e.lleva }), 0, .06, 0); if (!this.mira) this.focoM.set(0, .93, 0); if (cambia && !this.mira) { this.dM = this.d = 4.9; this.azM = this.az = .3; this.polM = this.pol = 1.45; this.foco.copy(this.focoM) }
  }
  pinta(dt: number, margen: number, menu = 0, alza = 0, libre = this.H) {
    this.t += dt; this.sigueMira(); const f = 1 - Math.exp(-dt * 6); this.az += (this.azM - this.az) * f; this.pol += (this.polM - this.pol) * f; this.d += (this.dM - this.d) * f; this.foco.lerp(this.focoM, f); this.gente.forEach((p, i) => animaPersona(p, this.t, i * 1.7))
    const s = Math.sin(this.pol), c = this.cam, alto = this.H / Math.max(120, libre), ancho = this.H / Math.max(200, this.W - margen - menu), D = this.d, acerca = this.mira ? 0 : lim((4.4 - this.d) / 2.6, 0, 1) * .62; c.position.set(this.foco.x + Math.sin(this.az) * s * D, this.foco.y + acerca + Math.cos(this.pol) * D, this.foco.z + Math.cos(this.az) * s * D); c.lookAt(this.foco.x, this.foco.y + acerca, this.foco.z); c.zoom = alto > 1.05 ? 1 / Math.max(alto, .55 * ancho) : 1; if (margen > 1 || menu || Math.abs(alza) > 1) c.setViewOffset(this.W, this.H, (margen - menu) / 2, alza, this.W, this.H); else c.clearViewOffset(); c.updateProjectionMatrix()
    const L = this.sol; L.color.set('#fff1e0'); L.intensity = 2.6; L.position.set(-3, 4.6, 4.4); L.target.position.set(0, .9, 0); const q = L.shadow.camera; if (q.right !== 1.7) { q.left = q.bottom = -1.7; q.right = q.top = 1.7; q.near = 1; q.far = 34; q.updateProjectionMatrix() }
    this.hemi.color.set('#ffffff'); this.hemi.groundColor.set('#8a7a68'); this.hemi.intensity = .35; this.esc.environment = this.amb.estudio ?? this.amb.base; this.esc.environmentIntensity = .85; this.fondo.set(['#a5a097', '#a8b1a3', '#96a5b2', '#b5a388', '#171310'][this.eta]); this.esc.background = this.fondo
    this.sol.shadow.needsUpdate = true; this.ac.render(this.r, this.esc, c, { ex: .92, ao: 1, radio: .22, brillo: .1, vi: .34 }); return true
  }
}
export const cuerpoDe = (v: Vecino) => CUERPO[v.ropa]?.[/Female/.test(v.cara) ? 1 : 0] ?? v.cara
