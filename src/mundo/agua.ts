// El agua: un trozo de mar que se repite sin costura, hecho sumando decenas de olas con la física de las de verdad, y las piscinas, donde cada gota levanta sus ondas.
import * as T from 'three'
import { plano } from './exterior.ts'
const cero = () => { const t = new T.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); t.needsUpdate = true; return t }
/** Pendiente (x, z) y altura de la superficie. */
export const OLAS = { uOl: { value: cero() as T.Texture } }
const VS = 'out vec2 u;void main(){u=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}'
export const pase = (fs: string, un: Record<string, any>, d: Record<string, any> = {}) => new T.ShaderMaterial({ glslVersion: T.GLSL3, vertexShader: VS, fragmentShader: fs, uniforms: Object.fromEntries(Object.entries(un).map(([k, v]) => [k, v && typeof v === 'object' && 'value' in v ? v : { value: v }])), defines: d, depthTest: false, depthWrite: false, toneMapped: false })
export class Olas {
  private rt: T.WebGLRenderTarget; private m: T.ShaderMaterial; private N: number
  constructor(n: number, ondas: number) {
    this.N = ondas; this.rt = new T.WebGLRenderTarget(n, n, { type: T.HalfFloatType, depthBuffer: false, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping, anisotropy: 8 }); const w: T.Vector4[] = [], g: number[] = []; let s = 7; const az = () => (s = s * 16807 % 2147483647) / 2147483647
    /* el viento manda: las olas largas van con él y las cortas se abren en abanico */
    for (let i = 0; i < ondas; i++) { const t = i / (ondas - 1), K = 2 * 17 ** t, a = .6 + (az() - .5) * (1.1 + 1.9 * t); let x = Math.round(Math.cos(a) * K), y = Math.round(Math.sin(a) * K); if (!x && !y) x = 1; const k = Math.hypot(x, y); w.push(new T.Vector4(x * 2 * Math.PI, y * 2 * Math.PI, .11 / k ** 1.18 * (.6 + .8 * az()), az() * 6.283)); g.push(Math.sqrt(9.8 * k * 2 * Math.PI / 24)) }
    this.m = pase(`in vec2 u;out vec4 o;uniform vec4 w[N];uniform float g[N];uniform float t;void main(){vec2 s=vec2(0.);float h=0.;for(int i=0;i<N;i++){float f=dot(w[i].xy,u)-g[i]*t+w[i].w,c=cos(f),e=sin(f);float q=exp(c-1.);h+=w[i].z*(q*1.6-.75);s+=w[i].xy*w[i].z*(-e*q*1.6);}o=vec4(s*.34,h*4.2,1.);}`, { w, g, t: 0 }, { N: ondas })
  }
  paso(r: T.WebGLRenderer, t: number, mar = true) { this.m.uniforms.t.value = t % 3600; const a = r.getRenderTarget(); plano(r, this.m, this.rt); r.setRenderTarget(a); if (mar) OLAS.uOl.value = this.rt.texture; return this.rt.texture }
  tira() { this.rt.dispose(); this.m.dispose() }
}
/** Una lámina de agua que ondula de verdad: cada punto tira de los de al lado, como en un estanque. */
export class Ondas {
  private a: T.WebGLRenderTarget; private b: T.WebGLRenderTarget; private m: T.ShaderMaterial; private mn: T.ShaderMaterial; readonly nor: T.WebGLRenderTarget; private ac = 0; private t = 0
  constructor(n: number, nn: number, an: number, la: number) { const R = (mip = false) => new T.WebGLRenderTarget(n, nn, { type: T.HalfFloatType, depthBuffer: false, generateMipmaps: mip, minFilter: mip ? T.LinearMipmapLinearFilter : T.LinearFilter }); this.a = R(); this.b = R(); this.nor = R(true)
    this.m = pase(`in vec2 u;out vec4 o;uniform sampler2D t;uniform vec2 e;uniform vec4 g[4];uniform float asp;void main(){vec2 c=texture(t,u).rg;float s=(texture(t,u+vec2(e.x,0.)).r+texture(t,u-vec2(e.x,0.)).r+texture(t,u+vec2(0.,e.y)).r+texture(t,u-vec2(0.,e.y)).r)*.25;float v=(c.g+(s-c.r)*1.55)*.9945,h=(c.r+v)*.9990;for(int i=0;i<4;i++){vec2 d=(u-g[i].xy)*vec2(asp,1.);h+=g[i].w*exp(-dot(d,d)*g[i].z);}o=vec4(h,v,0.,1.);}`, { t: null, e: new T.Vector2(1 / n, 1 / nn), g: [0, 1, 2, 3].map(() => new T.Vector4()), asp: an / la })
    this.mn = pase(`in vec2 u;out vec4 o;uniform sampler2D t;uniform vec2 e,m;void main(){float h=texture(t,u).r,a=texture(t,u+vec2(e.x,0.)).r-texture(t,u-vec2(e.x,0.)).r,b=texture(t,u+vec2(0.,e.y)).r-texture(t,u-vec2(0.,e.y)).r;o=vec4(a*m.x,b*m.y,h,(texture(t,u+vec2(e.x,0.)).r+texture(t,u-vec2(e.x,0.)).r+texture(t,u+vec2(0.,e.y)).r+texture(t,u-vec2(0.,e.y)).r)*.25-h);}`, { t: null, e: new T.Vector2(1 / n, 1 / nn), m: new T.Vector2(n / an * .5, nn / la * .5) }) }
  /** `toca` son golpes en el agua: posición de 0 a 1 y fuerza. */
  paso(r: T.WebGLRenderer, dt: number, toca: [number, number, number][] = []) {
    this.ac = Math.min(this.ac + dt, .07); const a = r.getRenderTarget(), g = this.m.uniforms.g.value as T.Vector4[]; let p = 0; while (this.ac >= 1 / 60 && p < 4) { this.ac -= 1 / 60; this.t += 1 / 60; const T0 = this.t; for (let i = 0; i < 4; i++) g[i].set(0, 0, 900, 0); if (!p) toca.slice(0, 2).forEach(([x, y, f], i) => g[i].set(x, y, 2600, f)); /* el chorro de la depuradora y la brisa */ g[2].set(.03, .5 + .01 * Math.sin(T0 * 7), 1500, .0040 * Math.sin(T0 * 8.1)); if (Math.random() < .5) g[3].set(Math.random(), Math.random(), 500 + Math.random() * 1800, (Math.random() - .5) * .0125); this.m.uniforms.t.value = this.a.texture; plano(r, this.m, this.b);[this.a, this.b] = [this.b, this.a]; p++ } if (p) { this.mn.uniforms.t.value = this.a.texture; plano(r, this.mn, this.nor) } r.setRenderTarget(a) }
  tira() { this.a.dispose(); this.b.dispose(); this.nor.dispose() }
}
