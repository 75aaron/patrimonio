// Las ruedas en marcha: giran sobre su eje y, a velocidad, los radios se funden como se ven en la calle (y no parece que rueden hacia atrás).
import * as T from 'three'
import type { Coche } from './pie/coches.ts'
import { U } from './ambiente.ts'
/** Capa en la que solo están las ruedas, para fotografiarlas aparte. */
export const CAPA = 7
interface Disco { eje: T.Group; giro: T.Group; r: number; w: number; m: T.Mesh; u: Record<string, { value: any }>; rt: T.WebGLRenderTarget; hecho: number; lado: number }
export class Rodado {
  private A: Coche; private dos: boolean; private D: Disco[] = []; private cam = new T.OrthographicCamera(-1, 1, 1, -1, .05, 3); private i = 0; private p = new T.Vector3(); private q = new T.Vector3(); private s = new T.Vector3(); private arco = 0; private n: number
  constructor(A: Coche, dos: boolean, movil: boolean) {
    this.A = A; this.dos = dos; this.n = movil ? 128 : 256; this.cam.layers.set(CAPA); const c = new T.Box3(), v = new T.Vector3()
    for (const w of A.ruedas) {
      c.makeEmpty(); w.giro.traverse(o => { const m = o as T.Mesh; if (!m.isMesh) return; m.layers.enable(CAPA); m.geometry.computeBoundingBox(); const b = m.geometry.boundingBox!; c.expandByPoint(v.copy(b.min).add(m.position)); c.expandByPoint(v.copy(b.max).add(m.position)) }); if (c.isEmpty()) continue
      const an = Math.max(Math.abs(c.min.x), Math.abs(c.max.x)), r = Math.max(w.r, c.max.y) * 1.002, rt = new T.WebGLRenderTarget(this.n, this.n, { type: T.HalfFloatType, depthBuffer: true }), u = { t: { value: rt.texture }, giro: { value: 0 }, arco: { value: 0 }, op: { value: 0 }, lado: { value: 1 }, r: { value: r } }
      const m = new T.Mesh(new T.CircleGeometry(r, 56).rotateY(Math.PI / 2), new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: u, vertexShader: 'varying vec2 q;uniform float r;void main(){q=position.yz/r;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 q;uniform sampler2D t;uniform float giro,arco,op,lado;void main(){float a0=giro-arco*.5+arco/${movil ? 14 : 24}.*fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));vec4 s=vec4(0.);for(int i=0;i<${movil ? 14 : 24};i++){float a=a0+arco*float(i)/${movil ? 14 : 24}.,c=cos(a),e=sin(a);vec2 p=vec2(q.x*c+q.y*e,-q.x*e+q.y*c);s+=texture2D(t,vec2(-p.y*lado,p.x)*.5+.5);}s/=${movil ? 14 : 24}.;if(s.a<.004)discard;gl_FragColor=vec4(s.rgb/s.a,s.a*op);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` }))
      m.renderOrder = 1; m.visible = false; m.castShadow = false; w.eje.add(m); this.D.push({ eje: w.eje, giro: w.giro, r, w: an, m, u, rt, hecho: 9, lado: Math.sign(w.eje.position.x) || 1 })
    }
  }
  /** Adelanta el giro. `dir` es el ángulo de la dirección; `bl`, si van bloqueadas (delante, detrás); `pat`, cuánto patinan las que empujan. */
  paso(dt: number, v: number, dir: number, bl: [boolean, boolean] = [false, false], pat = 0, tr = '4x4') {
    const A = this.A; for (const r of A.ruedas) { const w = bl[r.del ? 0 : 1] ? 0 : (v / r.r + (pat && (tr === '4x4' || (tr === 'del') === r.del) ? pat * 26 : 0)) * dt; r.giro.rotation.x = (r.giro.rotation.x + (Math.abs(w) > .24 ? Math.sign(w) * .24 : w)) % (Math.PI * 2); if (r.del && !A.manillar) r.eje.rotation.y = this.dos ? Math.max(-.06, Math.min(.06, dir)) : dir }
    if (A.manillar && A.ejeDir) A.manillar.quaternion.setFromAxisAngle(A.ejeDir, Math.max(-.32, Math.min(.32, dir))); this.arco = Math.min(2.2, Math.abs(v) / (A.ruedas[0]?.r ?? .33) * .0165)
  }
  /** Fotografía una rueda por fotograma, de perfil, y la extiende en el arco que recorre mientras miras. */
  retrata(r: T.WebGLRenderer, esc: T.Scene, C: T.Vector3, ver: boolean) {
    const op = ver ? Math.min(1, Math.max(0, (this.arco - .1) / .3)) : 0; for (const d of this.D) { d.m.visible = op > .01 && d.hecho < 9; d.u.op.value = op; d.u.arco.value = this.arco; d.u.giro.value = d.giro.rotation.x - d.m.userData.g0 || 0 } if (op < .01 || !this.D.length) return
    const L = this.D.filter(d => { d.eje.getWorldPosition(this.p); d.eje.matrixWorld.extractBasis(this.q, this.s, this.s); const l = this.q.dot(this.s.copy(C).sub(this.p)); if (this.dos) { const nl = l > 0 ? 1 : -1; if (nl !== d.lado) { d.lado = nl; d.hecho = 9 } return true } return l * d.lado > 0 }); if (!L.length) return; const d = L[this.i++ % L.length], c = this.cam
    d.u.lado.value = d.lado; d.m.position.x = d.lado * (d.w + .002); c.left = c.bottom = -d.r; c.right = c.top = d.r; c.updateProjectionMatrix(); d.eje.updateWorldMatrix(true, false); c.position.set(d.lado * (d.w + 1), 0, 0).applyMatrix4(d.eje.matrixWorld); d.eje.matrixWorld.extractBasis(this.q, c.up, this.s); c.up.normalize(); d.eje.getWorldPosition(this.p); c.lookAt(this.p); c.updateMatrixWorld()
    const tm = r.toneMapping, col = r.getClearColor(new T.Color()), al = r.getClearAlpha(), rt = r.getRenderTarget(), pie = U.arbol.value.w; r.toneMapping = T.NoToneMapping; r.setClearColor(0, 0); r.setRenderTarget(d.rt); r.clear(); const v = d.m.visible; d.m.visible = false; r.render(esc, c); d.m.visible = v; r.setRenderTarget(rt); r.setClearColor(col, al); r.toneMapping = tm; U.arbol.value.w = pie; d.m.userData.g0 = d.giro.rotation.x; d.u.giro.value = 0; d.hecho = 0
  }
  tira() { for (const d of this.D) { d.rt.dispose(); d.m.geometry.dispose(); (d.m.material as T.Material).dispose() } this.D = [] }
}
