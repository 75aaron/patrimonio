import * as T from 'three'
/** La luz de la ciudad cambia con tu etapa: de una mañana gris de invierno a la primera luz limpia sobre el mar. La última es la noche, para conducir. */
export interface Ambiente { sol: string; solI: number; az: number; el: number; cielo: string; horizonte: string; suelo: string; hemi: number; niebla: number; expo: number; sat: number; calor: number; noche: number }
export const AMBIENTES: Ambiente[] = [
  { sol: '#fff4e2', solI: 3.0, az: 148, el: 33, cielo: '#8fa3b2', horizonte: '#d9dcda', suelo: '#8d8577', hemi: 1.25, niebla: 1, expo: 1.0, sat: .72, calor: 0, noche: 0 },
  { sol: '#ffedcf', solI: 3.9, az: 138, el: 42, cielo: '#6f9fc4', horizonte: '#dfe6e4', suelo: '#97876d', hemi: 1.15, niebla: .8, expo: 1.03, sat: 1, calor: .1, noche: 0 },
  { sol: '#ffffff', solI: 4.2, az: 118, el: 47, cielo: '#4d8fd0', horizonte: '#d3e4ef', suelo: '#8a8478', hemi: 1.15, niebla: .7, expo: 1.03, sat: 1.05, calor: 0, noche: 0 },
  { sol: '#ffc98c', solI: 4.6, az: 232, el: 19, cielo: '#6d86a8', horizonte: '#f1d3ae', suelo: '#8a6a4e', hemi: .95, niebla: .9, expo: 1.04, sat: 1.08, calor: .4, noche: .12 },
  { sol: '#ffe9cb', solI: 4.7, az: 104, el: 30, cielo: '#3d84bd', horizonte: '#e9e6dc', suelo: '#8c8677', hemi: 1.1, niebla: .55, expo: 1.05, sat: 1.12, calor: .12, noche: 0 },
  { sol: '#ff9a78', solI: .55, az: 246, el: 13, cielo: '#16234f', horizonte: '#8a6a7e', suelo: '#262c46', hemi: .62, niebla: 1.15, expo: 1.22, sat: .9, calor: 0, noche: 1 },
]
export const NOCHE = AMBIENTES[5]
export const U = { noche: { value: 0 }, sat: { value: 1 }, calor: { value: 0 }, cielo: { value: new T.Color() }, horizonte: { value: new T.Color() }, tiempo: { value: 0 }, sol: { value: new T.Vector3(0, 1, 0) }, solC: { value: new T.Color() }, /** Al volante: el suelo se ve de cerca. */ pie: { value: 0 }, /** Dónde se dibujan los árboles buenos: x, z, radio y si están. */ arbol: { value: new T.Vector4(0, 0, 0, 0) } }
export class Luz {
  sol = new T.DirectionalLight(0xffffff, 3); hemi = new T.HemisphereLight(0xffffff, 0x888888, 1.6); niebla = new T.Fog(0xdddddd, 2500, 9000); a: Ambiente; desde: Ambiente; hacia: Ambiente; k = 1; expo = 1
  constructor(esc: T.Scene, i: number, mapa = 3072) { this.a = { ...AMBIENTES[i] }; this.desde = this.a; this.hacia = this.a; esc.add(this.sol, this.sol.target, this.hemi); esc.fog = this.niebla; this.sol.castShadow = true; const s = this.sol.shadow; s.mapSize.set(mapa, mapa); s.bias = -.0004; s.normalBias = 0; s.autoUpdate = false; s.intensity = .92; this.pon(this.a) }
  a_etapa(i: number) { this.desde = { ...this.a }; this.hacia = AMBIENTES[i]; this.k = 0 }
  paso(dt: number) { if (this.k >= 1) return false; this.k = Math.min(1, this.k + dt / 3.2); const t = this.k * this.k * (3 - 2 * this.k), d = this.desde as any, h = this.hacia as any, o: any = {}; for (const c in h) o[c] = typeof h[c] === 'number' ? d[c] + (h[c] - d[c]) * t : '#' + new T.Color(d[c]).lerp(new T.Color(h[c]), t).getHexString(); this.pon(o); return true }
  pon(a: Ambiente) { this.a = a; this.sol.color.set(a.sol); this.sol.intensity = a.solI; const az = a.az * Math.PI / 180, el = a.el * Math.PI / 180; U.sol.value.set(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)); U.solC.value.set(a.sol).multiplyScalar(a.solI); this.hemi.color.set(a.cielo).lerp(new T.Color('#ffffff'), .35); this.hemi.groundColor.set(a.suelo); this.hemi.intensity = a.hemi; this.niebla.color.set(a.horizonte); U.noche.value = a.noche; U.sat.value = a.sat; U.calor.value = a.calor; U.cielo.value.set(a.cielo); U.horizonte.value.set(a.horizonte); this.expo = a.expo }
  /** Sombra nítida cerca, amplia lejos: el mapa de sombras sigue a la cámara. */
  enfoca(c: T.Vector3, r: number) { const s = this.sol.shadow, cam = s.camera; if (Math.abs(cam.right - r) > r * .16) { cam.left = cam.bottom = -r; cam.right = cam.top = r; cam.near = 50; cam.far = r * 4 + 3500; cam.updateProjectionMatrix() } this.sol.target.position.copy(c); this.sol.position.copy(c).addScaledVector(U.sol.value, r * 2 + 1500); s.needsUpdate = true }
}
export function cupula() {
  const m = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, depthTest: false, uniforms: { cielo: U.cielo, horizonte: U.horizonte, sol: U.sol, solC: U.solC, noche: U.noche }, vertexShader: 'varying vec3 v;void main(){v=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
    fragmentShader: 'uniform vec3 cielo,horizonte,sol,solC;uniform float noche;varying vec3 v;void main(){vec3 d=normalize(v);float h=clamp(d.y,0.,1.);vec3 c=mix(horizonte,cielo,pow(smoothstep(0.,.55,h),.62));float s=max(dot(d,sol),0.);c+=solC*.03*pow(s,6.)*(1.-h)+solC*.4*pow(s,900.);gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' })
  const q = new T.Mesh(new T.SphereGeometry(1, 32, 16), m); q.frustumCulled = false; q.renderOrder = -10; return q
}
