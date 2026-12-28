// El aire que mueve el coche: un fluido de verdad (Navier-Stokes) en una ventana de casi cincuenta metros que te acompaña. Arrastra la bruma
// del suelo, el humo de las ruedas y del escape, y las hojas caídas de los plátanos.
import * as T from 'three'
import { pase } from './agua.ts'
import { U } from './ambiente.ts'
import { DATOS, E, LUZ, alAire, plano } from './exterior.ts'
export const LADO = 48
/** Lo que necesita la luz del aire para ver el humo: imagen y centro. */
export const HUMO = { uHu: { value: null as T.Texture | null }, uHc: { value: new T.Vector4(0, 0, 1 / LADO, 0) } }
export interface Movil { x: number; z: number; a: number; v: number; l: number; w: number; /** Humo que suelta por detrás. */ humo: number; /** Humo de las ruedas. */ goma: number }
const MAX = 6
export class Fluido {
  private n: number; private v: T.WebGLRenderTarget[]; private d: T.WebGLRenderTarget[]; private p: T.WebGLRenderTarget[]; private dv: T.WebGLRenderTarget; private so: T.WebGLRenderTarget; private M: Record<string, T.ShaderMaterial>; private x = 1e9; private z = 1e9; private ho?: T.WebGLRenderTarget[]; hojas?: T.InstancedMesh; private uh?: Record<string, { value: any }>; private nh: number; private vuelta = 0
  constructor(movil: boolean) {
    const n = this.n = movil ? 64 : 144, R = (t: T.TextureDataType = T.HalfFloatType, m = n) => new T.WebGLRenderTarget(m, m, { type: t, depthBuffer: false, minFilter: T.LinearFilter, magFilter: T.LinearFilter }); this.v = [R(), R()]; this.d = [R(), R()]; this.p = [R(), R()]; this.dv = R(); this.so = R(T.UnsignedByteType); const e = new T.Vector2(1 / n, 1 / n), cab = 'precision highp float;in vec2 u;out vec4 o;uniform sampler2D tV,tP,tD,tS;uniform vec2 e,mu;uniform float dt;'
    this.nh = movil ? 0 : 56; const mv = { C: { value: [...Array(MAX)].map(() => new T.Vector4()) }, D: { value: [...Array(MAX)].map(() => new T.Vector4()) }, F: { value: [...Array(MAX)].map(() => new T.Vector4()) } }
    this.M = {
      /* qué casillas son pared */
      sol: pase(`precision highp float;in vec2 u;out vec4 o;uniform sampler2D uPl;uniform vec4 uPc;uniform vec2 c;uniform float y;void main(){vec2 P=c+(u-.5)*${LADO}.;vec2 q=vec2(P.x-uPc.x,uPc.y-P.y)*uPc.z+.5;o=vec4(step(y+2.2,textureLod(uPl,q,0.).a));}`, { uPl: E.uPl, uPc: E.uPc, c: new T.Vector2(), y: 0 }),
      /* la velocidad se arrastra a sí misma, y lo que se mueve la empuja */
      adv: pase(`${cab}uniform vec4 C[${MAX}],D[${MAX}];uniform float t;void main(){vec2 q=u+mu;vec2 v=texture(tV,q).xy;vec2 b=q-v*dt/${LADO}.;v=texture(tV,b).xy;if(any(lessThan(b,vec2(0.)))||any(greaterThan(b,vec2(1.))))v=vec2(.35,.18);v*=exp(-dt*.34);
/* remolinos que la rejilla se come: se devuelven */
float cR=texture(tP,q+vec2(e.x,0.)).g,cL=texture(tP,q-vec2(e.x,0.)).g,cT=texture(tP,q+vec2(0.,e.y)).g,cB=texture(tP,q-vec2(0.,e.y)).g,cc=texture(tP,q).g;vec2 g=vec2(abs(cR)-abs(cL),abs(cT)-abs(cB));g/=length(g)+1e-4;v+=vec2(g.y,-g.x)*cc*.42*dt*${(LADO / n).toFixed(3)}*9.;
v+=vec2(.35,.18)*dt*.12;vec2 P=(u-.5)*${LADO}.;for(int i=0;i<${MAX};i++){if(D[i].w<.1)continue;vec2 r=P-C[i].xy,f=C[i].zw;vec2 k=vec2(dot(r,vec2(f.y,-f.x)),dot(r,f));vec2 h=vec2(D[i].w,D[i].z)*.5;vec2 w=abs(k)-h;float m=1.-smoothstep(-.25,.35,max(w.x,w.y));v=mix(v,f*D[i].x*.82,m);
  /* detrás queda un hueco que tira del aire y dos trenzas que giran */
  float es=smoothstep(h.y+5.,h.y,-k.y)*step(k.y,-h.y)*(1.-smoothstep(h.x,h.x+.7,abs(k.x)));v+=(f*D[i].x*.34+vec2(f.y,-f.x)*sin(t*(3.+abs(D[i].x)*.5)+float(i))*D[i].x*.20)*es*dt*5.;}
if(texture(tS,u).r>.5)v=vec2(0.);o=vec4(clamp(v,-40.,40.),0.,1.);}`, { tV: null, tP: null, tS: null, e, mu: new T.Vector2(), dt: 0, t: 0, ...mv }),
      div: pase(`${cab}void main(){vec2 L=texture(tV,u-vec2(e.x,0.)).xy,R=texture(tV,u+vec2(e.x,0.)).xy,B=texture(tV,u-vec2(0.,e.y)).xy,A=texture(tV,u+vec2(0.,e.y)).xy;o=vec4((R.x-L.x+A.y-B.y)*.5,(R.y-L.y)-(A.x-B.x),0.,1.);}`, { tV: null, e }),
      pre: pase(`${cab}float q(vec2 k,float c){return texture(tS,k).r>.5?c:texture(tP,k).r;}void main(){vec2 D=texture(tD,u).rg;float c=texture(tP,u).r;o=vec4((q(u-vec2(e.x,0.),c)+q(u+vec2(e.x,0.),c)+q(u-vec2(0.,e.y),c)+q(u+vec2(0.,e.y),c)-D.x)*.25,D.y,0.,1.);}`, { tP: null, tD: null, tS: null, e }),
      gra: pase(`${cab}void main(){vec2 v=texture(tV,u).xy-.5*vec2(texture(tP,u+vec2(e.x,0.)).r-texture(tP,u-vec2(e.x,0.)).r,texture(tP,u+vec2(0.,e.y)).r-texture(tP,u-vec2(0.,e.y)).r);if(texture(tS,u).r>.5)v=vec2(0.);o=vec4(v,0.,1.);}`, { tV: null, tP: null, tS: null, e }),
      /* bruma del suelo (r) y humo (g), con la altura a la que ha subido (b) */
      den: pase(`${cab}uniform vec4 C[${MAX}],D[${MAX}],F[${MAX}];uniform float bru,t;uniform vec2 c;float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){vec2 q=u+mu;vec2 b=q-texture(tV,u).xy*dt/${LADO}.;vec4 s=texture(tD,b);vec2 P=(u-.5)*${LADO}.,W=c+P;float mm=bru*smoothstep(.28,.72,vn(W*.09+t*.02)*.65+vn(W*.33-t*.05)*.35);if(any(lessThan(b,vec2(.004)))||any(greaterThan(b,vec2(.996))))s=vec4(mm,0.,0.,1.);
s.r=mix(s.r,mm,1.-exp(-dt*.22));s.g*=exp(-dt*.42);s.b=mix(s.b,min(1.,s.b+dt*.3),.9);
for(int i=0;i<${MAX};i++){if(D[i].w<.1)continue;vec2 r=P-C[i].xy,f=C[i].zw;vec2 k=vec2(dot(r,vec2(f.y,-f.x)),dot(r,f));vec2 a=k-vec2(D[i].w*.27,-D[i].z*.5-.12);float x=exp(-dot(a,a)*22.)*F[i].x;vec2 w1=k-vec2(D[i].w*.42,-D[i].z*.30),w2=k-vec2(-D[i].w*.42,-D[i].z*.30);float w=(exp(-dot(w1,w1)*9.)+exp(-dot(w2,w2)*9.))*F[i].y;float su=(x+w)*dt;s.b=mix(s.b,0.,clamp(su*2.,0.,1.));s.g+=su;s.r*=1.-.8*dt*step(max(abs(k.x)-D[i].w*.5,abs(k.y)-D[i].z*.5),0.);}
if(texture(tS,u).r>.5)s=vec4(0.);o=clamp(s,0.,3.);}`, { tV: null, tD: null, tS: null, e, mu: new T.Vector2(), dt: 0, t: 0, bru: 0, c: new T.Vector2(), ...mv }),
    }
    if (this.nh) this.siembra()
  }
  private siembra() {
    const m = this.nh, R = () => new T.WebGLRenderTarget(m, m, { type: T.FloatType, depthBuffer: false, minFilter: T.NearestFilter, magFilter: T.NearestFilter }); this.ho = [R(), R()]
    /* posición respecto al centro (x, z), altura y giro de cada hoja */
    this.M.hoj = pase(`precision highp float;in vec2 u;out vec4 o;uniform sampler2D tH,tV,tS;uniform vec2 mu;uniform float dt,ini,t;float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
void main(){vec4 s=texelFetch(tH,ivec2(gl_FragCoord.xy),0);vec2 g=gl_FragCoord.xy;if(ini>.5)s=vec4((vec2(h(g),h(g+31.7))-.5)*${LADO}.,0.,h(g+5.)*6.28);else s.xy-=mu*${LADO}.;
vec2 k=s.xy/${LADO}.+.5;vec2 v=texture(tV,clamp(k,.002,.998)).xy;float V=length(v),ha=.5+h(g+3.);
/* se despega con aire suficiente, revolotea y vuelve a caer */
float su=smoothstep(.9,2.6,V*ha),a=s.w+t*2.;s.z+=(su*min(V,9.)*.30*(.6+.6*sin(a*1.7))-(.55+.3*ha))*dt;s.z=clamp(s.z,0.,2.6);float vu=max(su,smoothstep(.02,.2,s.z));s.xy+=(v*.86+vec2(cos(a),sin(a*1.3))*.5)*vu*dt;s.w+=vu*dt*(3.+4.*ha);
s.xy=(fract(s.xy/${LADO}.+.5)-.5)*${LADO}.;o=s;}`, { tH: null, tV: null, tS: null, mu: new T.Vector2(), dt: 0, ini: 1, t: 0 })
    const g = new T.BufferGeometry(), P: number[] = [], I: number[] = []; /* hoja de plátano: cinco lóbulos con sus dientes, algo combada, y el rabillo */
    const MED = [[0, 1], [8, .80], [16, .72], [25, .55], [35, .68], [44, .80], [52, .92], [60, .75], [70, .64], [81, .47], [93, .55], [104, .64], [115, .47], [132, .37], [152, .30], [172, .20]], BO = [...MED, ...MED.slice(1).reverse().map(([a, r]) => [360 - a, r])], NB = BO.length; P.push(0, 0, 0); BO.forEach(([a0, r], i) => { const a = a0 * Math.PI / 180; P.push(Math.cos(a) * r, .20 * r * r + .05 * Math.sin(a * 5), Math.sin(a) * r); I.push(0, 1 + (i + 1) % NB, 1 + i) }); { const n = P.length / 3; P.push(-.1, .01, .03, -.1, .01, -.03, -.95, .16, .012); I.push(n, n + 1, n + 2) } g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(P.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); g.setIndex(I)
    const mt = new T.MeshStandardMaterial({ roughness: .78, side: T.DoubleSide }), u = this.uh = { tH: { value: null }, c: { value: new T.Vector4() }, uPlH: { value: null } }; mt.onBeforeCompile = s => { Object.assign(s.uniforms, u, DATOS); s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nuniform highp sampler2D tH;uniform vec4 c;uniform sampler2D uPl;uniform vec4 uPc;varying vec3 vHo;varying vec2 vLo;float hh(float n){return fract(sin(n*12.9898)*43758.5453);}mat3 gir;vec4 hs;`)
      .replace('#include <beginnormal_vertex>', `int id=gl_InstanceID;hs=texelFetch(tH,ivec2(id%${m},id/${m}),0);float n=float(id),vu=smoothstep(.02,.25,hs.z),A=hs.w,B=vu*sin(hs.w*1.9)*1.5+(hh(n+4.)-.5)*.5,C=vu*cos(hs.w*1.3)*1.5+(hh(n+9.)-.5)*.5;float ca=cos(A),sa=sin(A),cb=cos(B),sb=sin(B),cc=cos(C),sc=sin(C);gir=mat3(ca,0.,-sa,0.,1.,0.,sa,0.,ca)*mat3(1.,0.,0.,0.,cb,sb,0.,-sb,cb)*mat3(cc,sc,0.,-sc,cc,0.,0.,0.,1.);vHo=mix(mix(vec3(.30,.165,.05),vec3(.42,.27,.07),hh(n)),mix(vec3(.17,.09,.045),vec3(.26,.26,.07),hh(n+2.)),step(.55,hh(n+7.)));vec3 objectNormal=gir*normal;`)
      .replace('#include <begin_vertex>', `vec2 W=c.xy+hs.xy;vec2 pq=vec2(W.x-uPc.x,uPc.y-W.y)*uPc.z+.5;float su=textureLod(uPl,pq,0.).a;float ok=step(su,c.z+2.5)*step(hh(n+11.),c.w);vec3 cen=vec3(W.x,su+.115+hs.z,W.y);vLo=position.xz;vec3 transformed=gir*position*(.045+.042*hh(n+1.))*ok*smoothstep(1.6,6.5,distance(cen,cameraPosition))+cen;`)
      s.fragmentShader = alAire(s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vHo;varying vec2 vLo;').replace('#include <color_fragment>', 'float an=atan(vLo.y,vLo.x),nv=min(abs(an),min(abs(abs(an)-.907),abs(abs(an)-1.815)))*length(vLo);diffuseColor.rgb=vHo*(.80+.45*length(vLo))*mix(1.45,1.,smoothstep(.012,.05,nv));'), { trans: .3 }) }
    mt.customProgramCacheKey = () => 'hojas'; const H = this.hojas = new T.InstancedMesh(g, mt, m * m); H.frustumCulled = false; H.receiveShadow = true; H.castShadow = false; const I4 = new T.Matrix4(); for (let i = 0; i < m * m; i++) H.setMatrixAt(i, I4)
  }
  paso(r: T.WebGLRenderer, dt: number, x: number, z: number, y: number, L: Movil[], bruma: number, hojas: number) {
    dt = Math.min(dt, .034); if (dt <= 0) return; const M = this.M, c = LADO / this.n, nx = Math.round(x / c) * c, nz = Math.round(z / c) * c, nuevo = Math.hypot(nx - this.x, nz - this.z) > LADO * .5, mx = nuevo ? 9 : (nx - this.x) / LADO, mz = nuevo ? 9 : (nz - this.z) / LADO, a = r.getRenderTarget(); this.x = nx; this.z = nz; this.vuelta = (this.vuelta + dt) % 600; const pon = (m: T.ShaderMaterial, o: Record<string, any>) => { for (const k in o) m.uniforms[k].value = o[k] }
    const C = M.adv.uniforms.C.value as T.Vector4[], D = M.adv.uniforms.D.value as T.Vector4[], F = M.den.uniforms.F.value as T.Vector4[]; for (let i = 0; i < MAX; i++) { const q = L[i]; if (!q || Math.hypot(q.x - nx, q.z - nz) > LADO * .62) { D[i].w = 0; continue } C[i].set(q.x - nx, q.z - nz, Math.sin(q.a), Math.cos(q.a)); D[i].set(q.v, 0, q.l, q.w); F[i].set(q.humo, q.goma, 0, 0) }
    M.sol.uniforms.c.value.set(nx, nz); M.sol.uniforms.y.value = y; plano(r, M.sol, this.so); const S = this.so.texture
    M.adv.uniforms.mu.value.set(mx, mz); pon(M.adv, { tV: this.v[0].texture, tP: this.p[0].texture, tS: S, dt, t: this.vuelta }); plano(r, M.adv, this.v[1]); this.v.reverse(); pon(M.div, { tV: this.v[0].texture }); plano(r, M.div, this.dv); for (let i = 0; i < 12; i++) { pon(M.pre, { tP: this.p[0].texture, tD: this.dv.texture, tS: S }); plano(r, M.pre, this.p[1]); this.p.reverse() }
    pon(M.gra, { tV: this.v[0].texture, tP: this.p[0].texture, tS: S }); plano(r, M.gra, this.v[1]); this.v.reverse(); M.den.uniforms.mu.value.set(mx, mz); M.den.uniforms.c.value.set(nx, nz); pon(M.den, { tV: this.v[0].texture, tD: this.d[0].texture, tS: S, dt, t: this.vuelta, bru: bruma }); plano(r, M.den, this.d[1]); this.d.reverse(); HUMO.uHu.value = this.d[0].texture; HUMO.uHc.value.set(nx, nz, 1 / LADO, y)
    if (this.ho && this.hojas) { M.hoj.uniforms.mu.value.set(nuevo ? 0 : mx, nuevo ? 0 : mz); pon(M.hoj, { tH: this.ho[0].texture, tV: this.v[0].texture, tS: S, dt, t: this.vuelta }); plano(r, M.hoj, this.ho[1]); this.ho.reverse(); M.hoj.uniforms.ini.value = 0; this.uh!.tH.value = this.ho[0].texture; this.uh!.c.value.set(nx, nz, y, hojas) } r.setRenderTarget(a)
  }
}
void U; void LUZ
