// El cielo: nubes con volumen, recorridas rayo a rayo por la tarjeta gráfica. Se pintan a trozos en una bóveda que se va renovando,
// y su sombra cae sobre la ciudad.
import * as T from 'three'
import { pase } from './agua.ts'
import { U } from './ambiente.ts'
import { CIELO, E, plano } from './exterior.ts'
const RUIDO = `float h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}vec3 h33(vec3 p){return vec3(h3(p),h3(p+17.3),h3(p+41.9));}
float per(vec3 p,float f){p*=f;vec3 i=floor(p),q=fract(p);q=q*q*q*(q*(q*6.-15.)+10.);float s=0.;vec4 r;
#define G(a,b,c) dot(h33(mod(i+vec3(a,b,c),f))*2.-1.,fract(p)-vec3(a,b,c))
return mix(mix(mix(G(0.,0.,0.),G(1.,0.,0.),q.x),mix(G(0.,1.,0.),G(1.,1.,0.),q.x),q.y),mix(mix(G(0.,0.,1.),G(1.,0.,1.),q.x),mix(G(0.,1.,1.),G(1.,1.,1.),q.x),q.y),q.z);}
float wor(vec3 p,float f){p*=f;vec3 i=floor(p),q=fract(p);float d=9.;for(int z=-1;z<=1;z++)for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec3 g=vec3(x,y,z),o=g+h33(mod(i+g,f))-q;d=min(d,dot(o,o));}return 1.-min(1.,sqrt(d));}`
/** Densidad de las nubes en un punto. La misma función sirve para verlas y para su sombra. */
const NUBE = `uniform highp sampler3D tN;uniform vec4 cob;uniform vec3 vi;const float Y0=1300.,Y1=2900.;
float rem(float v,float a,float b,float c,float d){return c+(v-a)/(b-a)*(d-c);}
float den(vec3 P,bool fino){float h=(P.y-Y0)/(Y1-Y0);if(h<0.||h>1.)return 0.;vec3 Q=P+vi;Q.xz+=h*380.;
float cl=texture(tN,vec3(Q.xz/21000.,.37)).r*.62+texture(tN,vec3(Q.zx/9300.,.71)).r*.38;cl=clamp((cl-.415)/.215,0.,1.);float c=clamp(rem(cl,1.-cob.x,1.-cob.x+cob.y,0.,1.),0.,1.);if(c<=0.)return 0.;
vec4 n=texture(tN,Q/vec3(3900.,3300.,3900.));n.r=clamp((n.r-.32)/.38,0.,1.);float ci2=clamp(h/(.22+.80*c+.55*(n.g-.5)),0.,1.),per=smoothstep(0.,.08,h)*(1.-ci2*ci2*ci2);float b=clamp(rem(n.r,1.-c*.92*per,1.,0.,1.),0.,1.)*per*c;if(b<=0.)return 0.;
if(fino){vec4 e=texture(tN,Q/vec3(810.,720.,810.)+vi*.00006);vec4 e2=texture(tN,Q/vec3(263.,241.,263.));float f=e.g*.45+e.b*.27+e.a*.10+e2.g*.18;f=mix(f,1.-f,clamp(h*5.,0.,1.));b=clamp(rem(b,f*.66,1.,0.,1.),0.,1.);}return b*cob.z*mix(.65,1.35,h);}`
const OCT = `vec3 dirDe(vec2 u){vec2 q=u*2.-1.;vec2 p=vec2(q.x+q.y,q.x-q.y)*.5;vec3 d=vec3(p.x,1.-abs(p.x)-abs(p.y),p.y);return normalize(d);}vec2 uvDe(vec3 d){d.y=max(d.y,0.);vec2 p=d.xz/(abs(d.x)+d.y+abs(d.z));return vec2(p.x+p.y,p.x-p.y)*.5+.5;}`
/** Cobertura, contraste y espesor de las nubes de cada etapa del juego. */
const TIEMPO = [[.66, .50, .0120], [.50, .44, .0125], [.42, .40, .0125], [.54, .46, .0115], [.45, .40, .0130], [.48, .44, .0110]]
export class Nubes {
  private n3: T.WebGL3DRenderTarget; private rt: T.WebGLRenderTarget[]; private so: T.WebGLRenderTarget; private m: T.ShaderMaterial; private ms: T.ShaderMaterial; private i = 0; private k = 0; private n: number; private tr: number; private porF: number; readonly cub: T.Mesh; private uc: Record<string, { value: any }>; private hechas = 0; private f = 0; private cob = new T.Vector4(.4, .3, .017, 0); private vi = new T.Vector3()
  constructor(r: T.WebGLRenderer, movil: boolean) {
    const N = movil ? 48 : 80; this.n = movil ? 512 : 1024; this.tr = 8; this.porF = movil ? 1 : 2; this.n3 = new T.WebGL3DRenderTarget(N, N, N, { type: T.UnsignedByteType, format: T.RGBAFormat, depthBuffer: false, minFilter: T.LinearFilter, magFilter: T.LinearFilter, wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping }); this.n3.texture.wrapR = T.RepeatWrapping
    const g = pase(`precision highp float;in vec2 u;out vec4 o;uniform float z;${RUIDO}void main(){vec3 p=vec3(u,z);float pe=0.,a=.5,f=4.;for(int i=0;i<4;i++){pe+=per(p,f)*a;a*=.5;f*=2.;}pe=clamp(pe*1.15+.5,0.,1.);float w1=wor(p,4.),w2=wor(p,8.),w3=wor(p,16.),wf=w1*.625+w2*.25+w3*.125;float pw=clamp((pe-(wf*1.-1.))/(1.-(wf-1.)),0.,1.);pw=clamp(mix(pe,wf,.42)*1.06,0.,1.);o=vec4(pw,wor(p,6.)*.65+w2*.35,wor(p,12.),wor(p,20.));}`, { z: 0 }), a = r.getRenderTarget(); for (let i = 0; i < N; i++) { g.uniforms.z.value = (i + .5) / N; plano(r, g, this.n3, i) } g.dispose()
    const R = (n: number, f: T.PixelFormat = T.RGBAFormat, t: T.TextureDataType = T.HalfFloatType) => new T.WebGLRenderTarget(n, n, { type: t, format: f, depthBuffer: false }); this.rt = [R(this.n), R(this.n), R(this.n)]; this.so = R(movil ? 256 : 512, T.RedFormat, T.UnsignedByteType); r.setRenderTarget(null)
    const un = { tN: this.n3.texture, cob: { value: this.cob }, vi: { value: this.vi }, S: U.sol, SC: U.solC, ci: U.cielo, ho: U.horizonte, noche: U.noche }
    this.m = pase(`precision highp float;in vec2 u;out vec4 o;uniform vec3 S,SC,ci,ho;uniform float noche,vu;${NUBE}${OCT}${CIELO}
float hg(float c,float g){float a=1.+g*g-2.*g*c;return (1.-g*g)/(12.566*a*sqrt(a));}
void main(){vec3 d=dirDe(u);if(d.y<.012){o=vec4(0.,0.,0.,1.);return;}float t0=(Y0-60.)/d.y,t1=min((Y1-60.)/d.y,t0+9000.);if(t0>34000.){o=vec4(0.,0.,0.,1.);return;}
float dt=(t1-t0)/float(PASOS),j=fract(52.9829189*fract(dot(gl_FragCoord.xy+vu*5.588,vec2(.06711056,.00583715)))),t=t0+dt*j,T0=1.,c=dot(d,S);vec3 L=vec3(0.);float fase=mix(hg(c,.72),hg(c,-.18),.42)+.10*hg(c,.96);vec3 sol=SC*(1.-.82*noche);vec3 ar=mix(ci,vec3(dot(ci,vec3(.333))),.35)*1.25+ho*.30,ab=ho*.62+vec3(.30,.17,.08)*noche*.55;float tm=0.,wm=0.;
for(int i=0;i<PASOS;i++){vec3 P=vec3(0.,60.,0.)+d*t;float q=den(P,true);if(q>.00002){float s=0.,l=70.;vec3 X=P;for(int k=0;k<LUZ;k++){X+=S*l;s+=den(X,k<2)*l;l*=1.75;}float h=(P.y-Y0)/(Y1-Y0);
  /* luz que atraviesa la nube, con la que rebota dentro, y el cielo que la rodea */
  float be=exp(-s),b2=exp(-s*.22)*.42,b3=exp(-s*.06)*.14,po=1.-exp(-q*260.);vec3 li=sol*(be*fase*3.1+(b2+b3)*.115)*mix(.72,1.,po)*3.0+mix(ab,ar,smoothstep(0.,.9,h))*.235*(.62+.38*exp(-s*.15));float tr=exp(-q*dt);L+=T0*li*(1.-tr);wm+=T0*(1.-tr);tm+=T0*(1.-tr)*t;T0*=tr;if(T0<.015){T0=0.;break;}}t+=dt;}
/* a lo lejos se funden con la bruma */
if(wm>0.){float lj=tm/wm,f=1.-exp(-pow(lj/23000.,1.6));L=mix(L,cieloEn(d,ci,ho,S,SC)*(1.-T0),f);}float bo=smoothstep(.012,.05,d.y);o=vec4(L*bo,mix(1.,T0,bo));}`, { ...un, vu: 0 }, { PASOS: movil ? 34 : 72, LUZ: movil ? 4 : 5 })
    this.ms = pase(`precision highp float;in vec2 u;out vec4 o;uniform vec3 S;${NUBE}void main(){vec2 X=(u-.5)*16000.;vec3 P=vec3(X.x,2000.,X.y);vec3 d=S/max(S.y,.12);float s=0.;for(int i=0;i<10;i++){float y=Y0+(Y1-Y0)*(float(i)+.5)/10.;s+=den(P+d*(y-2000.),i>2&&i<7)*(Y1-Y0)/10.*length(d);}o=vec4(mix(.16,1.,exp(-s*.55)),0.,0.,1.);}`, { tN: this.n3.texture, cob: { value: this.cob }, vi: { value: this.vi }, S: U.sol }); r.setRenderTarget(a)
    this.uc = { cielo: U.cielo, horizonte: U.horizonte, sol: U.sol, solC: U.solC, noche: U.noche, a: { value: null }, b: { value: null }, k: { value: 1 }, hay: { value: 0 }, luna: { value: new T.Vector3(-.42, .52, .55).normalize() } }
    this.cub = new T.Mesh(new T.SphereGeometry(1, 48, 24), new T.ShaderMaterial({ glslVersion: T.GLSL3, side: T.BackSide, depthWrite: false, depthTest: false, uniforms: this.uc, vertexShader: 'out vec3 v;void main(){v=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}', fragmentShader: `uniform vec3 cielo,horizonte,sol,solC,luna;uniform float noche,k,hay;uniform sampler2D a,b;in vec3 v;layout(location=0) out highp vec4 pc_fragColor;\n#define gl_FragColor pc_fragColor\n${OCT}${CIELO}
float h1(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
void main(){vec3 d=normalize(v);vec3 c=cieloEn(d,cielo,horizonte,sol,solC);float s=max(dot(d,sol),0.);vec4 n=vec4(0.,0.,0.,1.);if(hay>.5&&d.y>0.){vec2 q=uvDe(d);n=mix(texture(a,q),texture(b,q),k);}
if(noche>.4&&d.y>.02){vec3 g=d*210.,i=floor(g);float e=h1(i),r=length(fract(g)-.5);c+=vec3(.9,.95,1.)*step(.9965,e)*smoothstep(.42,.0,r)*(.35+.9*fract(e*917.))*smoothstep(.02,.35,d.y)*(noche-.4)*1.1;float m=dot(d,luna),ld=smoothstep(.99988,.99992,m);c+=vec3(1.,.97,.90)*(ld*(1.3+.5*h1(floor(d*900.)))+.035*pow(max(m,0.),420.))*(noche-.4)*1.6;}
c+=solC*(.05*pow(s,60.)+.28*pow(s,900.))*(1.-noche)+solC*24.*smoothstep(.99994,.99998,s)*(1.-noche);c=c*n.a+n.rgb;pc_fragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` })); this.cub.frustumCulled = false; this.cub.renderOrder = -10
  }
  /** Tapa el sol: para saber si hay nube entre él y tú. */
  paso(r: T.WebGLRenderer, dt: number, eta: number[], prisa = false) {
    const c = this.cob; const f = prisa ? 1 : 1 - Math.exp(-dt * .8); c.x += (eta[0] - c.x) * f; c.y += (eta[1] - c.y) * f; c.z += (eta[2] - c.z) * f; this.vi.x += dt * 11; this.vi.z += dt * 5; const a = r.getRenderTarget(), au = r.autoClear; r.autoClear = false; const T1 = this.tr * this.tr, L = this.n / this.tr; if (prisa) this.hechas = this.k = 0
    let n = prisa || !this.hechas ? T1 : this.porF; while (n-- > 0) { const D = this.rt[this.i], q = this.k * 37 % T1, x = q % this.tr * L, y = Math.floor(q / this.tr) * L; D.viewport.set(0, 0, this.n, this.n); D.scissor.set(x, y, L, L); D.scissorTest = true; plano(r, this.m, D); if (++this.k >= T1) { this.k = 0; this.hechas++; this.m.uniforms.vu.value = this.hechas % 16; const u = this.uc, j = (this.i + 2) % 3; u.b.value = D.texture; u.a.value = this.hechas > 1 ? this.rt[j].texture : D.texture; u.hay.value = 1; this.i = (this.i + 1) % 3 } }
    this.uc.k.value = this.hechas > 1 ? this.k / T1 : 1; if (prisa || this.f++ % 5 === 0) { plano(r, this.ms, this.so); E.uNb.value = this.so.texture; E.uNk.value.set(0, 0, 1 / 16000, .8) } r.autoClear = au; r.setRenderTarget(a)
  }
  static tiempo(i: number) { return TIEMPO[i] ?? TIEMPO[2] }
}
