// La lluvia: gotas que caen alrededor de la cámara, más tumbadas cuanto más corres, y salpicaduras donde pegan.
import * as T from 'three'
import { U } from './ambiente.ts'
export class Lluvia {
  g: T.LineSegments; sal: T.Points; private m: T.ShaderMaterial; private ms: T.ShaderMaterial; private an = new T.Vector3(); private v = new T.Vector3(); private hay = false
  constructor(movil: boolean) {
    const n = movil ? 1500 : 5200, p = new Float32Array(n * 6), c = new Float32Array(n * 2); for (let i = 0; i < n; i++) { const a = [Math.random(), Math.random(), Math.random()]; p.set([...a, ...a], i * 6); c[i * 2 + 1] = 1 }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('cabo', new T.BufferAttribute(c, 1))
    const u = { uT: U.tiempo, uK: U.lluvia, uC: { value: new T.Vector3() }, uV: { value: new T.Vector3() }, uL: { value: new T.Color() }, uD: { value: 1.2 }, uS: { value: 0 }, uP: { value: 2 } }
    this.m = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: u, vertexShader: `attribute float cabo;uniform float uT,uK,uD;uniform vec3 uC,uV;varying float a;
      void main(){float h=fract(position.x*91.7+position.z*37.3);vec3 B=vec3(34.,19.,34.),ve=vec3(1.4+.5*sin(uT*.31),-9.2-2.4*h,.9*cos(uT*.23));vec3 q=mod(position*B+ve*uT-uC,B)-B*vec3(.5,.42,.5);float d=length(q);
        q+=(ve-uV)*(.030*cabo);a=step(h,uK)*smoothstep(uD,uD+1.4,d)*(1.-smoothstep(9.,17.,d))*(.35+.65*fract(h*17.));gl_Position=projectionMatrix*viewMatrix*vec4(uC+q,1.);if(a<=0.)gl_Position=vec4(2.,2.,2.,1.);}`, fragmentShader: 'uniform vec3 uL;varying float a;void main(){gl_FragColor=vec4(uL*a*.34,1.);}' })
    this.g = new T.LineSegments(g, this.m); this.g.frustumCulled = false; this.g.renderOrder = 9
    const ns = movil ? 260 : 1100, ps = new Float32Array(ns * 3); for (let i = 0; i < ns * 3; i++) ps[i] = Math.random(); const gs = new T.BufferGeometry(); gs.setAttribute('position', new T.BufferAttribute(ps, 3))
    this.ms = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: u, vertexShader: `uniform float uT,uK,uS,uP;uniform vec3 uC;varying float a;
      void main(){float f=uT*2.6+position.y*7.,n=floor(f),t=fract(f);vec2 q=fract(position.xz+vec2(fract(sin(n*12.98+position.y*78.2)*43758.5),fract(sin(n*39.34+position.x*11.1)*24634.6)));q=(mod(q*30.-uC.xz,30.)-15.);float d=length(q);a=step(position.y,uK)*(1.-t)*(1.-smoothstep(7.,15.,d))*smoothstep(1.6,3.,d);
        vec4 v=viewMatrix*vec4(uC.x+q.x,uS+.03+.05*t,uC.z+q.y,1.);gl_Position=projectionMatrix*v;gl_PointSize=uP*(.022+.05*t)*620./max(-v.z,1.);if(a<=0.)gl_Position=vec4(2.,2.,2.,1.);}`, fragmentShader: 'uniform vec3 uL;varying float a;void main(){vec2 q=gl_PointCoord*2.-1.;float r=length(q*vec2(1.,1.9));gl_FragColor=vec4(uL*a*.30*smoothstep(1.,.75,r)*smoothstep(.35,.8,r),1.);}' })
    this.sal = new T.Points(gs, this.ms); this.sal.frustumCulled = false; this.sal.renderOrder = 9
  }
  /** `dentro`: desde el asiento no llueve en el salpicadero. */
  paso(esc: T.Object3D, cam: T.PerspectiveCamera, dt: number, suelo: number, luz: T.Color, dentro: boolean, dpr: number) {
    const si = U.lluvia.value > .01; if (si !== this.hay) { this.hay = si; if (si) esc.add(this.g, this.sal); else esc.remove(this.g, this.sal) } const u = this.m.uniforms, c = cam.position; if (dt > 1e-4) { this.v.copy(c).sub(this.an).divideScalar(dt); if (this.v.length() > 90) this.v.set(0, 0, 0); (u.uV.value as T.Vector3).lerp(this.v, .25) } this.an.copy(c); if (!si) return
    u.uC.value.copy(c); u.uL.value.copy(luz); u.uD.value = dentro ? 2.3 : 1; u.uS.value = suelo; u.uP.value = dpr
  }
  quita(esc: T.Object3D) { if (this.hay) esc.remove(this.g, this.sal); this.hay = false }
}
