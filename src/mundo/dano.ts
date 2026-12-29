// Lo que le pasa a un coche cuando choca: la chapa se hunde donde da el golpe, la pintura salta, la luna se cuartea y se rompen cosas por dentro.
import * as T from 'three'
import type { Coche } from './pie/coches.ts'
import { hereda } from './pie/luzpie.ts'
/** g: golpes [x, y, z, nx, nz, hondura, ancho] en metros sobre el coche (x a la izquierda, z adelante) · luz: faros y pilotos rotos [delante izq, delante der, detrás izq, detrás der] · e: lo que costaría arreglarlo, como parte del valor */
export interface Dano { g: number[][]; motor: number; frenos: number; tuerce: number; rueda: [number, number]; luz: [number, number, number, number]; luna: number; airbag?: 1; e: number }
export const sano = (): Dano => ({ g: [], motor: 0, frenos: 0, tuerce: 0, rueda: [0, 0], luz: [0, 0, 0, 0], luna: 0, e: 0 })
const lim = (v: number, a: number, b: number) => v < a ? a : v > b ? b : v, suave = (a: number, b: number, x: number) => { const t = lim((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
/** Suma un golpe: `im` es a cuántos m/s se cierra, y el punto y la normal van en ejes del coche. Devuelve el golpe si deja marca. */
export function golpea(d: Dano, im: number, z: number, x: number, nz: number, nx: number, L: number, atras: boolean, ancho: number): number[] | null {
  const hondo = im < 1.1 ? .003 : Math.min(.52, .012 + im * im / 431), q = z / (L / 2), g = [x, .5 + Math.min(.12, Math.abs(x) * .05), z, nx, nz, +hondo.toFixed(4), +(ancho + hondo * .8).toFixed(3)].map(v => +v.toFixed(3))
  const ya = d.g.find(o => Math.hypot(o[0] - x, o[2] - z) < .35 && o[3] * nx + o[4] * nz > .6); if (ya) { const n = Math.min(.55, Math.sqrt(ya[5] ** 2 + hondo ** 2)); if (n - ya[5] < .004 && hondo < .01) return null; ya[5] = +n.toFixed(4); ya[6] = Math.max(ya[6], g[6]) } else { d.g.push(g); if (d.g.length > 14) { let k = 0; d.g.forEach((o, i) => { if (o[5] < d.g[k][5]) k = i }); d.g.splice(k, 1) } }
  d.e = Math.min(1.1, d.e + (im < 1.1 ? .0012 : .0022 * im + .00085 * im * im)); if (im < 1.6) return ya ?? g
  if (atras ? q < -.45 : q > .45) d.motor = Math.min(1, d.motor + Math.max(0, im - 6) * .042); if (im > 11) d.frenos = Math.min(1, d.frenos + .3)
  if (Math.abs(q) > .55 && im > 2.8) { const k = q > 0 ? 0 : 2; if (x > -.25) d.luz[k] = 1; if (x < .25) d.luz[k + 1] = 1 }
  const cerca = Math.abs(Math.abs(z) - L * .3) < .75 && Math.abs(x) > .4; if (cerca && im > 4.5) { const i = z > 0 ? 0 : 1; d.rueda[i] = Math.min(1, d.rueda[i] + (im - 4) * .055); if (!i) d.tuerce = lim(d.tuerce - Math.sign(x) * (im - 4) * .09, -1, 1) } else if (q > .6 && im > 7) d.tuerce = lim(d.tuerce + (x > 0 ? -1 : 1) * .25, -1, 1)
  if (im > 8 && q > -.2) d.luna = Math.min(1, d.luna + (im - 7) * .12); return ya ?? g
}
/** Las piezas que se han roto, con palabras. */
export function partes(d: Dano): string[] {
  const o: string[] = [], z = (f: (g: number[]) => boolean) => Math.max(0, ...d.g.filter(f).map(g => g[5])), c = (h: number, n: string) => { if (h > .16) o.push(n + ' hundido'); else if (h > .035) o.push(n + ' abollado'); else if (h > .002) o.push(n + ' rayado') }
  c(z(g => g[2] > 1.1), 'morro'); c(z(g => g[2] < -1.1), 'maletero'); c(z(g => Math.abs(g[2]) <= 1.1 && g[0] > 0), 'lado izquierdo'); c(z(g => Math.abs(g[2]) <= 1.1 && g[0] <= 0), 'lado derecho')
  const f = d.luz[0] + d.luz[1], p = d.luz[2] + d.luz[3]; if (f) o.push(f > 1 ? 'los dos faros rotos' : `faro ${d.luz[0] ? 'izquierdo' : 'derecho'} roto`); if (p) o.push(p > 1 ? 'los dos pilotos rotos' : `piloto ${d.luz[2] ? 'izquierdo' : 'derecho'} roto`)
  if (d.luna > .15) o.push('luna rota'); if (d.motor > .96) o.push('motor roto'); else if (d.motor > .1) o.push('radiador dañado'); if (Math.abs(d.tuerce) > .15) o.push('dirección torcida'); if (Math.max(...d.rueda) > .25) o.push('una rueda tocada'); if (d.frenos > .2) o.push('frenos tocados'); if (d.airbag) o.push('airbag fuera'); return o
}
/* ---------- chapa ---------- */
const h3 = (x: number, y: number, z: number) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s) }
function ruido(x: number, y: number, z: number) { const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), u = x - i, v = y - j, w = z - k, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), c = w * w * (3 - 2 * w), m = (p: number, q: number, t: number) => p + (q - p) * t; return m(m(m(h3(i, j, k), h3(i + 1, j, k), a), m(h3(i, j + 1, k), h3(i + 1, j + 1, k), a), b), m(m(h3(i, j, k + 1), h3(i + 1, j, k + 1), a), m(h3(i, j + 1, k + 1), h3(i + 1, j + 1, k + 1), a), b), c) * 2 - 1 }
/** Cuánto se mueve cada punto con un golpe: lo que pasaba del plano del choque se aplasta, lo de detrás se arruga. */
function hunde(g: number[], x: number, y: number, z: number, o: number[]) {
  const [cx, cy, cz, nx, nz, h, R] = g, dx = x - cx, dz = z - cz, s = dx * nx + dz * nz, t = Math.abs(-dx * nz + dz * nx), lar = 1.7 * h + .09; o[0] = o[1] = o[2] = 0; if (s > lar * 2.2 || t > R || s < -.7) return false
  const f = (1 - suave(R * .38, R, t)) * (1 - suave(.42, .95, Math.abs(y - cy - .08))); if (f <= .001) return false; const e = s < 0 ? h - s * Math.min(1, h * 7) : h * Math.exp(-((s / lar) ** 2)), a = Math.min(1, h * 6), r1 = ruido(x * 6.3, y * 6.3, z * 6.3), r2 = ruido(x * 17 + 9, y * 17, z * 17), pl = Math.abs(r1) * 2 - .55, k = e * f * (1 + a * (pl * .3 + r2 * .07)), lado = h * f * .2 * ruido(x * 5 + 31, y * 9, z * 5) * Math.exp(-Math.abs(s) / lar)
  o[0] = nx * k - nz * lado; o[2] = nz * k + nx * lado; o[1] = h * f * (y > cy + .1 ? .34 : -.12) * Math.exp(-(((s - lar * .5) / lar) ** 2)) + r2 * h * f * .03; return true
}
const GLSL = `varying vec3 vDp;uniform vec4 uDan[8];uniform float uNd;
float dH(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}float dN(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(dH(i),dH(i+vec3(1,0,0)),f.x),mix(dH(i+vec3(0,1,0)),dH(i+vec3(1,1,0)),f.x),f.y),mix(mix(dH(i+vec3(0,0,1)),dH(i+vec3(1,0,1)),f.x),mix(dH(i+vec3(0,1,1)),dH(i+vec3(1,1,1)),f.x),f.y),f.z);}
float dZ(){float d=0.;for(int i=0;i<8;i++){if(float(i)>=uNd)break;vec4 c=uDan[i];d=max(d,1.-smoothstep(abs(c.w)*.25,abs(c.w),length((vDp-c.xyz)*vec3(1.,.8,1.))));}return d;}`
/** La carrocería de un coche concreto, con su propia chapa: se puede golpear sin que se abollen los demás de su modelo. */
export class Chapa {
  private M: { m: T.Mesh; g0: T.BufferGeometry; g: T.BufferGeometry }[] = []; private u = { uDan: { value: Array.from({ length: 8 }, () => new T.Vector4()) }, uNd: { value: 0 }, uLuna: { value: 0 } }; private mats = new Map<T.Material, T.Material>(); private orig: [T.Mesh, T.Material][] = []; faros: T.MeshStandardMaterial[] = []; pilotos: T.MeshStandardMaterial[] = []
  constructor(A: Coche) {
    const ru = new Set<T.Object3D>(); for (const r of A.ruedas) r.eje.traverse(o => ru.add(o)); A.g.traverse(o => { const m = o as T.Mesh; if (!m.isMesh || ru.has(m) || Array.isArray(m.material) || m.material.type === 'ShaderMaterial') return; this.M.push({ m, g0: m.geometry, g: m.geometry }); this.orig.push([m, m.material]); m.material = this.propia(m.material) })
  }
  private propia(m: T.Material): T.Material {
    let n = this.mats.get(m); if (n) return n; n = m.clone(); this.mats.set(m, n); hereda(m, n); n.userData = m.userData; const p = m as T.MeshPhysicalMaterial, vid = m.transparent && !!(m as any).color, em = p.emissive && !p.emissiveMap ? p.emissive : null; if (em && em.r > .6 && em.g < .3) this.pilotos.push(n as any); else if (em && em.b > .8 && em.r > .8) this.faros.push(n as any)
    const k = m.customProgramCacheKey?.() ?? '', barniz = (p.clearcoat ?? 0) > .5; n.customProgramCacheKey = () => k + 'dano' + vid + barniz
    n.onBeforeCompile = (s, r) => { m.onBeforeCompile?.(s, r); Object.assign(s.uniforms, this.u); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vDp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvDp=position;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uLuna;float gDn;\n' + GLSL)
      if (vid) s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
        { float z=max(dZ(),uLuna*.9*smoothstep(.75,.95,vDp.y)*smoothstep(.05,.3,vDp.z)); if(z>.02){ vec3 p=vDp*13.; vec3 i=floor(p),f=fract(p); float a=9.,b=9.; for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)for(int w=-1;w<2;w++){vec3 q=vec3(float(x),float(y),float(w)),o=vec3(dH(i+q),dH(i+q+7.),dH(i+q+13.)),e=q+o-f;float d=dot(e,e);if(d<a){b=a;a=d;}else if(d<b)b=d;} float g=(1.-smoothstep(0.,.05,sqrt(b)-sqrt(a)))*smoothstep(.02,.4,z)+.16*z; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.82,.87,.88),clamp(g,0.,1.)); diffuseColor.a=mix(diffuseColor.a,.92,clamp(g,0.,1.)); } }`)
      else s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
        { float z=dZ(); gDn=0.; if(z>.01){ float n=dN(vDp*9.)*.5+dN(vDp*31.)*.3+dN(vDp*83.)*.2, r=smoothstep(.66,.8,dN(vec3(vDp.x*4.,vDp.y*120.,vDp.z*4.)))*smoothstep(.4,.62,dN(vDp*5.+3.)); gDn=clamp(smoothstep(.98,1.12,z*.62+n*.62)+r*smoothstep(.2,.6,z)*.85,0.,1.); vec3 im=mix(vec3(.2,.198,.19),vec3(.46,.46,.47),smoothstep(.35,.75,dN(vDp*57.))); diffuseColor.rgb=mix(diffuseColor.rgb,im,gDn${barniz ? '' : '*.6'}); diffuseColor.rgb*=1.-.16*z*(.6+.8*dN(vDp*14.)); } }`).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.72,gDn);').replace('#include <lights_physical_fragment>', `#include <lights_physical_fragment>${barniz ? '\nmaterial.clearcoat*=1.-gDn;' : ''}`) }
    return n
  }
  /** Rehace la chapa entera con todos los golpes. */
  pon(d: Dano) {
    const G = [...d.g].sort((a, b) => b[5] - a[5]); this.u.uNd.value = Math.min(8, G.length); this.u.uDan.value.forEach((v, i) => { const g = G[i]; if (g) v.set(g[0] + g[3] * g[5], g[1], g[2] + g[4] * g[5], .2 + g[6] * .55 + g[5] * .7) }); this.u.uLuna.value = d.luna; const H = G.filter(g => g[5] > .008), o = [0, 0, 0], q = [0, 0, 0]
    for (const w of this.M) { if (!H.length) { if (w.g !== w.g0) { w.g.dispose(); w.g = w.m.geometry = w.g0 } continue }
      const P0 = w.g0.attributes.position, N0 = w.g0.attributes.normal, n = P0.count; let P: Float32Array | null = null, N: Float32Array | null = null; const mv = (x: number, y: number, z: number, r: number[]) => { r[0] = r[1] = r[2] = 0; let si = false; for (const g of H) if (hunde(g, x, y, z, q)) { r[0] += q[0]; r[1] += q[1]; r[2] += q[2]; si = true } return si }
      const a = [0, 0, 0], b = [0, 0, 0], e = .012; for (let i = 0; i < n; i++) { const x = P0.getX(i), y = P0.getY(i), z = P0.getZ(i); if (!mv(x, y, z, o)) continue; if (!P) { P = new Float32Array(n * 3); N = new Float32Array(n * 3); for (let j = 0; j < n; j++) { P[j * 3] = P0.getX(j); P[j * 3 + 1] = P0.getY(j); P[j * 3 + 2] = P0.getZ(j); N[j * 3] = N0.getX(j); N[j * 3 + 1] = N0.getY(j); N[j * 3 + 2] = N0.getZ(j) } }
        P[i * 3] = x + o[0]; P[i * 3 + 1] = y + o[1]; P[i * 3 + 2] = z + o[2]; const nx = N0.getX(i), ny = N0.getY(i), nz = N0.getZ(i); let ax = Math.abs(ny) > .9 ? 1 : 0, ay = ax ? 0 : 1, tx = ny * 0 - nz * ay, ty = nz * ax - 0, tz = nx * ay - ny * ax; const l = Math.hypot(tx, ty, tz) || 1; tx /= l; ty /= l; tz /= l; const ux = ny * tz - nz * ty, uy = nz * tx - nx * tz, uz = nx * ty - ny * tx; mv(x + tx * e, y + ty * e, z + tz * e, a); mv(x + ux * e, y + uy * e, z + uz * e, b)
        const Ax = tx * e + a[0] - o[0], Ay = ty * e + a[1] - o[1], Az = tz * e + a[2] - o[2], Bx = ux * e + b[0] - o[0], By = uy * e + b[1] - o[1], Bz = uz * e + b[2] - o[2]; let Nx = Ay * Bz - Az * By, Ny = Az * Bx - Ax * Bz, Nz = Ax * By - Ay * Bx; const L = Math.hypot(Nx, Ny, Nz) || 1, sg = Nx * nx + Ny * ny + Nz * nz < 0 ? -1 : 1; N![i * 3] = Nx / L * sg; N![i * 3 + 1] = Ny / L * sg; N![i * 3 + 2] = Nz / L * sg }
      if (w.g !== w.g0) { w.g.dispose(); w.g = w.m.geometry = w.g0 } if (!P) continue; const g = new T.BufferGeometry(); for (const k in w.g0.attributes) g.setAttribute(k, w.g0.attributes[k]); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N!, 3)); g.setIndex(w.g0.index); w.g = w.m.geometry = g }
  }
  tira() { for (const w of this.M) { if (w.g !== w.g0) w.g.dispose(); w.m.geometry = w.g0 } for (const [m, t] of this.orig) m.material = t; for (const m of this.mats.values()) m.dispose() }
}
