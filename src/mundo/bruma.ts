// La luz que se ve en el aire: rayos de sol que entran entre las casas y los árboles, el halo de las farolas y los faros, y el humo del fluido.
import * as T from 'three'
import { pase } from './agua.ts'
import { U, type Luz } from './ambiente.ts'
import { FARO } from './calles.ts'
import { DATOS, LUZ, plano } from './exterior.ts'
import { HUMO, LADO } from './fluido.ts'
const FN = 24
export interface Aire { /** Metros hasta los que se calcula, espesor del aire a ras de suelo, altura a la que se adelgaza y base. */ lejos: number; densidad: number; alto: number; base: number }
export class Bruma {
  private a: T.WebGLRenderTarget; private b: T.WebGLRenderTarget; private m: T.ShaderMaterial; private md: T.ShaderMaterial; private w = 0; private h = 0; private div: number; faros: T.Vector4[] = [...Array(FN)].map(() => new T.Vector4(0, -999, 0, 0)); aire: Aire = { lejos: 300, densidad: .0016, alto: 40, base: 0 }
  constructor(movil: boolean) {
    this.div = movil ? 3 : 2; const R = () => new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, depthBuffer: false, minFilter: T.LinearFilter }); this.a = R(); this.b = R()
    this.m = pase(`precision highp float;precision highp int;precision highp sampler2DShadow;in vec2 u;out vec4 o;uniform sampler2D tZ;uniform sampler2DShadow tS;uniform sampler2D uHu;uniform vec4 uHc;uniform mat4 iVP,mS;uniform vec3 cam,S,SC,ci,ho,air;uniform vec4 fz[FN];uniform float noche,base,hay,t;uniform vec4 uFq,uFd;\n${LUZ.replace(/texture2D/g, 'texture')}
float h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}float vn3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float sol(vec3 P){float s=nubeS(P,S);if(hay>.5){vec4 q=mS*vec4(P,1.);if(all(greaterThan(q.xyz,vec3(.002)))&&all(lessThan(q.xyz,vec3(.998))))return s*texture(tS,q.xyz);}if(uPc.w>.5){vec2 e=plUv(P.xz);vec2 b=abs(e-.5);if(max(b.x,b.y)<.49)s*=smoothstep(-2.,2.,P.y-textureLod(uSh,e,0.).r);}return s;}
void main(){float z=texture(tZ,u).r;vec4 q=iVP*vec4(vec3(u,z)*2.-1.,1.);vec3 F=q.xyz/q.w,d=F-cam;float D=length(d);d/=D;D=min(D,air.x);
/* solo interesa la capa de aire cercana al suelo */
float t0=.4,top=base+air.z*3.6;if(cam.y>top){if(d.y>=-1e-4){o=vec4(0.,0.,0.,1.);return;}t0=max(t0,(top-cam.y)/d.y);}else if(d.y>1e-4)D=min(D,(top-cam.y)/d.y);if(D<=t0){o=vec4(0.,0.,0.,1.);return;}
float j=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy)+t*5.588,vec2(.06711056,.00583715))));float c=dot(d,S),g=.74,a=1.+g*g-2.*g*c,fa=(1.-g*g)/(12.566*a*sqrt(a))*.62+.38*.0796;vec3 am=mix(ci,ho,.6)*.30*(1.-.35*noche);vec3 L=vec3(0.);float T0=1.,pa=0.;vec3 far=vec3(1.,.72,.42);
for(int i=0;i<PASOS;i++){float k=(float(i)+j)/float(PASOS),k2=(float(i)+1.+j)/float(PASOS);float s0=t0+(D-t0)*k*k,s1=t0+(D-t0)*min(1.,k2*k2),dt=max(1e-3,s1-s0);if(s0>D)break;vec3 P=cam+d*s0;float h=max(0.,P.y-base);float q0=air.y*exp(-h/air.z);
  /* el humo y la bruma del fluido, pegados al suelo */
  float hu=0.;vec3 col=vec3(1.);if(uHc.w>-900.){vec2 e=(P.xz-uHc.xy)*uHc.z+.5;vec2 b=abs(e-.5);if(max(b.x,b.y)<.495&&P.y-uHc.w<4.){vec4 f=texture(uHu,e);float y=max(0.,P.y-uHc.w),n=.45+1.1*vn3(vec3(P.x*1.7,P.y*2.1-t*.9,P.z*1.7)+vec3(0.,0.,t*.2));float bo=smoothstep(.495,.40,max(b.x,b.y));hu=(f.r*.055*exp(-y*2.1)*(.5+n*.6)+f.g*1.5*exp(-pow(max(0.,y-.25-f.b*.7)/(.28+f.b*.75),2.))*n)*bo;}}
  float q=q0+hu;if(q<1e-6)continue;float so=sol(P);vec3 li=SC*fa*so*(1.-.55*noche)+am*mix(1.,1.9,clamp(hu/(q+1e-6),0.,1.));
  /* tus faros, en cono */
  if(uFd.z>.01){vec2 e=P.xz-uFq.xy;float x=dot(e,uFd.xy),y=dot(e,vec2(-uFd.y,uFd.x));float co=smoothstep(.2,1.,x)*exp(-pow(abs(abs(y)-.55)/(.16+max(x,0.)*.13),2.))*exp(-pow(max(0.,P.y-base-.1-.62-x*.012)/(.12+x*.04),2.))/(1.+x*x*.035);li+=vec3(1.,.96,.88)*co*uFd.z*1.1;}
  float tr=exp(-q*dt);L+=T0*li*(1.-tr);T0*=tr;if(T0<.02)break;}
/* farolas: lo que cada una enciende en el aire a lo largo de la mirada, con su fórmula exacta */
if(noche>.05)for(int i=0;i<FN;i++){vec3 r=fz[i].xyz-cam;if(fz[i].w<=0.)continue;float b=dot(r,d),h=sqrt(max(.02,dot(r,r)-b*b));if(h>13.)continue;float v=(atan((D-b)/h)+atan(b/h))/h;L+=far*v*noche*fz[i].w*(.0042+air.y*1.6)*smoothstep(13.,3.,h);}
o=vec4(L,T0);}`, { tZ: null, tS: null, ...HUMO, ...DATOS, iVP: new T.Matrix4(), mS: new T.Matrix4(), cam: new T.Vector3(), S: U.sol, SC: U.solC, ci: U.cielo, ho: U.horizonte, air: new T.Vector3(), fz: { value: this.faros }, noche: U.noche, base: 0, hay: 0, t: 0, uFq: FARO.uFq, uFd: FARO.uFd }, { FN, PASOS: movil ? 10 : 17 })
    this.md = pase(`precision highp float;in vec2 u;out vec4 o;uniform sampler2D t,tZ;uniform vec2 e;uniform vec2 nf;float li(float z){return nf.x*nf.y/(nf.y-z*(nf.y-nf.x));}void main(){float z=li(texture(tZ,u).r);vec4 s=vec4(0.);float w=0.;for(int i=-4;i<=4;i++){vec2 q=u+e*float(i);float a=li(texture(tZ,q).r),k=exp(-float(i*i)*.10)*max(.0005,1.-abs(a-z)/(z*.06+.05));s+=texture(t,q)*k;w+=k;}o=s/w;}`, { t: null, tZ: null, e: new T.Vector2(), nf: new T.Vector2() })
  }
  private n = 0
  /** Devuelve la luz del aire (rgb) y cuánto deja ver detrás (a). */
  pinta(r: T.WebGLRenderer, Z: T.Texture, cam: T.PerspectiveCamera, luz: Luz, w: number, h: number) {
    const W = Math.ceil(w / this.div), H = Math.ceil(h / this.div); if (W !== this.w || H !== this.h) { this.w = W; this.h = H; this.a.setSize(W, H); this.b.setSize(W, H) } const u = this.m.uniforms, A = this.aire, s = luz.sol.shadow; u.tZ.value = this.md.uniforms.tZ.value = Z; u.iVP.value.multiplyMatrices(cam.matrixWorld, cam.projectionMatrixInverse); u.cam.value.setFromMatrixPosition(cam.matrixWorld); u.air.value.set(A.lejos, A.densidad, A.alto); u.base.value = A.base; u.hay.value = s.map?.depthTexture ? 1 : 0; u.tS.value = s.map?.depthTexture ?? null; u.mS.value.copy(s.matrix); u.t.value = this.n = (this.n + 1) % 8
    plano(r, this.m, this.a); const d = this.md.uniforms; d.nf.value.set(cam.near, cam.far); d.t.value = this.a.texture; d.e.value.set(1 / W, 0); plano(r, this.md, this.b); d.t.value = this.b.texture; d.e.value.set(0, 1 / H); plano(r, this.md, this.a); return this.a.texture
  }
}
void LADO
