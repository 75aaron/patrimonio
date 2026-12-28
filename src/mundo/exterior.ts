// La luz de la calle: un plano de alturas y colores de la ciudad que hay alrededor, visto desde arriba, del que salen las sombras lejanas,
// los rebotes de luz entre fachadas y la claridad que entra en cada calle. Todo se calcula en la tarjeta gráfica mientras juegas.
import * as T from 'three'
import { U } from './ambiente.ts'
import type { Ciudad } from './ciudad.ts'
const negro = () => { const t = new T.DataTexture(new Uint8Array([0, 0, 0, 0]), 1, 1); t.needsUpdate = true; return t }, blanco = () => { const t = new T.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); t.needsUpdate = true; return t }, vol = () => { const t = new T.Data3DTexture(new Uint8Array(4), 1, 1, 1); t.needsUpdate = true; return t }
/** Lo que comparten todos los materiales de fuera. */
export const E = {
  /** Plano: color de lo que se ve desde arriba y su altura. */ uPl: { value: negro() as T.Texture }, /** Altura por debajo de la cual da la sombra. */ uSh: { value: negro() as T.Texture }, /** Centro x, z, 1/(lado) y si está listo. */ uPc: { value: new T.Vector4(0, 0, 1, 0) },
  /** Zona que ya cubre el mapa de sombras fino: x, z, radio interior y exterior. */ uSc: { value: new T.Vector4(0, 0, 0, 1) },
  /** Sombra de las nubes: imagen, y centro, escala y fuerza. */ uNb: { value: blanco() as T.Texture }, uNk: { value: new T.Vector4(0, 0, 1 / 16000, 0) },
  /** Rebotes: dos imágenes de tres dimensiones, 1/tamaño de celda × nº, altura base y si están. */ uGA: { value: vol() as T.Texture }, uGB: { value: vol() as T.Texture }, uGo: { value: new T.Vector4(0, 0, 0, 0) }, uGs: { value: new T.Vector4(1, 1, 1, 1) },
}
/** Funciones de luz para los sombreados. */
export const LUZ = `uniform sampler2D uPl,uSh,uNb;uniform vec4 uPc,uSc,uNk,uGo,uGs;uniform highp sampler3D uGA,uGB;
vec2 plUv(vec2 p){return vec2(p.x-uPc.x,uPc.y-p.y)*uPc.z+.5;}
float nubeS(vec3 P,vec3 S){vec2 q=(P.xz+S.xz/max(S.y,.12)*(2000.-P.y)-uNk.xy)*uNk.z+.5;return mix(1.,texture2D(uNb,q).r,uNk.w);}
float sombraLejos(vec3 P,vec3 N){if(uPc.w<.5)return 1.;vec2 q=plUv(P.xz+N.xz*1.3);vec2 e=abs(q-.5);float b=smoothstep(.5,.46,max(e.x,e.y));if(b<=0.)return 1.;float s=smoothstep(-.9,.9,P.y+N.y*.8+.5-texture2D(uSh,q).r);float k=smoothstep(uSc.z,uSc.w,distance(P.xz,uSc.xy));return mix(1.,s,b*k);}
/** Claridad que llega a un punto desde todas partes, ya rebotada, según hacia dónde mira. */
vec3 gCara(vec3 c,vec3 d,vec3 n){float l=length(d)+1e-5,r=min(l,.9),q=.5+.5*dot(d,n)/l,p=1.+2.*r,a=(1.-r)/(1.+r);return c*(a+(1.-a)*(p+1.)*pow(max(q,0.),p));}
float gHay(vec3 P){vec2 d=abs(P.xz-uGo.xy)*uGs.x;return uGo.w*smoothstep(.485,.40,max(d.x,d.y));}
vec3 gUvw(vec3 P){return vec3(P.xz*uGs.x,clamp(pow(max(P.y-uGo.z,0.)*uGs.y,.625),0.,1.)*(uGs.z-1.)/uGs.z+.5/uGs.z);}
/** Rincones a escala de calle cuando no hay rebotes: cuánto cielo tapan los edificios de alrededor. */
float tapa(vec3 P,vec3 N){if(uPc.w<.5)return 1.;float o=0.;float me=1./uPc.z/1024.;for(int i=0;i<4;i++){float R=6.*exp2(float(i)*1.15),l=log2(max(1.,R/me*1.2));vec2 q=plUv(P.xz+N.xz*R*.9);float h=textureLod(uPl,q,l).a;o+=clamp((h-P.y-N.y*R*.25)/(R*1.5),0.,1.);}return 1.-.62*clamp(o*.42,0.,1.);}
`
const PASA = 'out vec2 u;void main(){u=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}'
const quad = (fs: string, un: Record<string, any>) => new T.ShaderMaterial({ glslVersion: T.GLSL3, vertexShader: PASA, fragmentShader: fs, uniforms: un, depthTest: false, depthWrite: false, toneMapped: false })
export const plano = (() => { let q: T.Mesh, c: T.OrthographicCamera; return (r: T.WebGLRenderer, m: T.Material, a: T.WebGLRenderTarget | null, capa = 0) => { q ??= new T.Mesh(new T.PlaneGeometry(2, 2)); q.frustumCulled = false; c ??= new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); q.material = m; r.setRenderTarget(a, capa); r.render(q, c) } })()
/** Color del cielo en una dirección, el mismo para la cúpula, los reflejos y los rebotes. */
export const CIELO = `vec3 cieloEn(vec3 d,vec3 ci,vec3 ho,vec3 S,vec3 SC){float h=clamp(d.y,0.,1.);vec3 c=mix(ho,ci,pow(smoothstep(0.,.55,h),.62));float s=max(dot(d,S),0.);return c+SC*(.03*pow(s,6.)*(1.-h)+.012*pow(s,2.)*(1.-h));}`
export class Planta {
  private esc = new T.Scene(); private cam = new T.OrthographicCamera(-1, 1, 1, -1, 1, 3000); private rt: T.WebGLRenderTarget; private s: T.WebGLRenderTarget[]; private n: number; private mS: T.ShaderMaterial; x = 1e9; z = 1e9; lado = 0; private solAz = new T.Vector3()
  constructor(c: Ciudad, n: number) {
    this.n = n; this.rt = new T.WebGLRenderTarget(n, n, { type: T.HalfFloatType, minFilter: T.LinearMipmapLinearFilter, generateMipmaps: true }); const R = () => new T.WebGLRenderTarget(n >> 1, n >> 1, { type: T.HalfFloatType, format: T.RedFormat, depthBuffer: false }); this.s = [R(), R()]
    const vs = (h: string) => `${h}out vec3 vW;out vec2 vU;flat out vec3 vC;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;`, me = new T.ShaderMaterial({ glslVersion: T.GLSL3, side: T.DoubleSide, toneMapped: false, vertexShader: vs('in vec4 dat;') + `float a=dat.y*255.;vC=a<46.?vec3(.62,.50,.35):a<87.?vec3(.66,.57,.43):a<122.?vec3(.55,.40,.29):a<153.?vec3(.50,.51,.47):a<184.?vec3(.62,.41,.32):a<214.?vec3(.70,.66,.58):a<237.?vec3(.40,.45,.40):vec3(.40,.22,.15);vC*=.62;vU=vec2(0.);gl_Position=projectionMatrix*viewMatrix*w;}`, fragmentShader: 'in vec3 vW;flat in vec3 vC;out vec4 o;void main(){o=vec4(vC,vW.y);}' })
    const mapa = (c.suelo.material as any).map as T.Texture, ms = new T.ShaderMaterial({ glslVersion: T.GLSL3, toneMapped: false, uniforms: { t: { value: mapa } }, vertexShader: vs('') + 'vU=uv;vC=vec3(0.);gl_Position=projectionMatrix*viewMatrix*w;}', fragmentShader: 'uniform sampler2D t;in vec3 vW;in vec2 vU;out vec4 o;void main(){vec3 c=texture(t,vU).rgb;float v=smoothstep(0.,.05,c.g-max(c.r,c.b)*.985);o=vec4(mix(vec3(.23,.225,.215),vec3(.13,.17,.06),v),vW.y);}' })
    for (const q of c.celdas) { const m = new T.Mesh(q.geometry, me); m.matrixAutoUpdate = false; m.matrix.copy(q.matrix); this.esc.add(m) } const su = new T.Mesh(c.suelo.geometry, ms); su.frustumCulled = false; this.esc.add(su); this.cam.up.set(0, 0, -1)
    this.mS = quad('uniform sampler2D t;uniform vec3 d;in vec2 u;out vec4 o;void main(){vec2 q=u+d.xy;float a=texture(t,u).r;if(all(greaterThan(q,vec2(0.)))&&all(lessThan(q,vec2(1.))))a=max(a,texture(t,q).r-d.z);o=vec4(a,0.,0.,1.);}', { t: { value: null }, d: { value: new T.Vector3() } })
  }
  /** Rehace el plano si te has alejado bastante (o si el sol se ha movido, solo las sombras). */
  pon(r: T.WebGLRenderer, x: number, z: number, lado: number, sol: T.Vector3) {
    const lejos = Math.max(Math.abs(x - this.x), Math.abs(z - this.z)) > lado * .14 || Math.abs(lado - this.lado) > this.lado * .2, ang = this.solAz.distanceToSquared(sol) > 1e-5; if (!lejos && !ang) return false
    const a = r.getRenderTarget(); if (lejos) { const p = lado / this.n * 8; this.x = Math.round(x / p) * p; this.z = Math.round(z / p) * p; this.lado = lado; const c = this.cam; c.left = c.bottom = -lado / 2; c.right = c.top = lado / 2; c.position.set(this.x, 1500, this.z); c.lookAt(this.x, 0, this.z); c.updateProjectionMatrix(); c.updateMatrixWorld(); r.setRenderTarget(this.rt); r.clear(); r.render(this.esc, c) }
    this.solAz.copy(sol); const h = Math.hypot(sol.x, sol.z) || 1, tan = sol.y / h, m = this.n >> 1, u = this.mS.uniforms; let [A, B] = this.s; u.t.value = null; const copia = this.mC ??= quad('uniform sampler2D t;in vec2 u;out vec4 o;void main(){o=vec4(textureLod(t,u,1.).a,0.,0.,1.);}', { t: { value: this.rt.texture } }); plano(r, copia, A)
    for (let k = 0; k < 8; k++) { const d = 2 ** k / m; u.t.value = A.texture; u.d.value.set(sol.x / h * d, -sol.z / h * d, d * lado * tan); plano(r, this.mS, B);[A, B] = [B, A] }
    E.uPl.value = this.rt.texture; E.uSh.value = A.texture; E.uPc.value.set(this.x, this.z, 1 / lado, 1); r.setRenderTarget(a); return true
  }
  private mC?: T.ShaderMaterial
}
/** Rebotes de luz en tiempo real: una rejilla de puntos alrededor de ti que lanza rayos contra la ciudad y guarda la luz que le llega. */
export class Rebote {
  private rt: T.WebGL3DRenderTarget[]; private m: T.ShaderMaterial; private i = 0; private nuevo = 0; readonly n: number; readonly ny: number; readonly paso: number; readonly alto = 72; private ox = 1e9; private oz = 1e9; private capa = 0; private porF: number
  constructor(n: number, ny: number, paso: number, rayos: number, porF: number) {
    this.n = n; this.ny = ny; this.paso = paso; this.porF = porF; const R = () => { const t = new T.WebGL3DRenderTarget(n, n, ny, { count: 2, type: T.HalfFloatType, format: T.RGBAFormat, depthBuffer: false, minFilter: T.LinearFilter, magFilter: T.LinearFilter, wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping }); return t }; this.rt = [R(), R()]
    this.m = quad(`precision highp sampler3D;precision highp int;layout(location=0) out vec4 oA;layout(location=1) out vec4 oB;in vec2 u;uniform sampler3D tA,tB;uniform float capa,N,NY,paso,alto,fr,mez,noche;uniform vec4 org,ant;uniform vec3 S,SC,ci,ho,far;
${LUZ.replace('uniform highp sampler3D uGA,uGB;', '\n#define uGA tA\n#define uGB tB\n')}${CIELO}
float h1(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
void main(){vec2 c=floor(u*N),o0=floor(org.xy/paso+.5)-N*.5,w=o0+mod(c-o0,N);vec3 P=vec3((w.x+.5)*paso,org.z+alto*pow(capa/(NY-1.),1.6)+.6,(w.y+.5)*paso);vec2 pq=plUv(P.xz);float h0=textureLod(uPl,pq,0.).a;bool den=h0>P.y+.3;
vec4 A0=texelFetch(tA,ivec3(c,int(capa)),0),B0=texelFetch(tB,ivec3(c,int(capa)),0);vec2 oa=floor(ant.xy/paso+.5)-N*.5;bool nue=any(lessThan(w,oa))||any(greaterThanEqual(w,oa+N));
vec3 s0=vec3(0.),s1=vec3(0.);float vis=0.;float rot=h1(c+capa*17.3+fr*.731)*6.2832,r2=h1(c*1.7+capa*5.1+fr*1.37);
for(int i=0;i<RAYOS;i++){float y=1.-2.*(float(i)+r2)/float(RAYOS),q=sqrt(max(0.,1.-y*y)),a=float(i)*2.399963+rot;vec3 d=vec3(cos(a)*q,y,sin(a)*q);
  float t=1.2,dt=1.4;bool dentro=den;vec3 L=vec3(-1.);vec3 X=P;float hp=0.;for(int k=0;k<PASOS;k++){X=P+d*t;if(X.y>150.)break;vec2 e=plUv(X.xz);if(any(lessThan(e,vec2(.002)))||any(greaterThan(e,vec2(.998))))break;vec4 g=textureLod(uPl,e,min(3.,t*.02));if(dentro){if(g.a<X.y)dentro=false;}else if(g.a>X.y){
      /* choca: pared, azotea o suelo, con su color, el sol que le da y lo que ya rebotaba allí */
      vec3 Y=P+d*(t-dt*.6);bool techo=textureLod(uPl,plUv(Y.xz),0.).a>Y.y-.01||d.y<-.0&&hp>g.a-1.5;vec3 n=techo?vec3(0.,1.,0.):normalize(vec3(-d.x,0.,-d.z)+1e-4);vec3 Z=vec3(X.x,techo?g.a+.4:X.y,X.z)+n*1.5;float so=smoothstep(-1.,1.,Z.y-textureLod(uSh,plUv(Z.xz),0.).r)*nubeS(Z,S);
      vec3 al=techo?g.rgb:g.rgb*.86;float nl=techo?S.y:max(0.,dot(n,S))*.8+.08*max(0.,S.y);vec3 in0=vec3(0.);float k2=gHay(Z);if(k2>0.){vec3 v=gUvw(Z);in0=gCara(texture(tA,v).rgb,texture(tB,v).xyz,n)*k2;}
      L=al/3.14159*(SC*nl*so+in0)+(techo&&g.a<P.y+2.?far*.10*noche:techo?vec3(0.):vec3(1.,.62,.30)*.035*noche);break;}
    hp=X.y;t+=dt;dt*=1.19;}
  if(L.x<0.){float v=dentro?0.:1.;L=d.y>0.?cieloEn(d,ci,ho,S,SC*.6):mix(ho*.35,ho*.8,smoothstep(-.25,0.,d.y));L*=.92;vis+=v*step(0.,d.y);}
  s0+=L;s1+=d*dot(L,vec3(.2126,.7152,.0722));}
float R=1./float(RAYOS);s0*=R;s1*=R;vec3 E=s0*3.14159;vec3 v=s1/max(1e-4,dot(s0,vec3(.2126,.7152,.0722)));vec4 A=vec4(E,vis*2.*R),B=vec4(v,1.);float m=nue?1.:mez;oA=mix(A0,A,m);oB=mix(B0,B,m);if(any(isnan(oA))||any(isnan(oB))){oA=vec4(.2);oB=vec4(0.);}}`, { ...E, tA: { value: null }, tB: { value: null }, capa: { value: 0 }, N: { value: n }, NY: { value: ny }, paso: { value: paso }, alto: { value: this.alto }, fr: { value: 0 }, mez: { value: 1 }, noche: U.noche, org: { value: new T.Vector4() }, ant: { value: new T.Vector4(1e9, 1e9, 0, 0) }, S: U.sol, SC: U.solC, ci: U.cielo, ho: U.horizonte, far: { value: new T.Color(1, .62, .32) } }); delete (this.m.uniforms as any).uGA; delete (this.m.uniforms as any).uGB; this.m.defines = { RAYOS: rayos, PASOS: 22 }
  }
  /** Un paso: se mueven contigo y se afinan solos. */
  va(r: T.WebGLRenderer, x: number, y: number, z: number, prisa = false) {
    const a = r.getRenderTarget(), u = this.m.uniforms, p = this.paso, nx = Math.round(x / p) * p, nz = Math.round(z / p) * p; if (this.capa === 0) { if (Math.hypot(nx - this.ox, nz - this.oz) > this.n * p * .6 || prisa) { this.nuevo = 0; if (Math.hypot(nx - this.ox, nz - this.oz) > this.n * p * .6) this.ox = 1e9 } u.ant.value.set(this.ox, this.oz, 0, 0); if (this.ox > 1e8 || Math.abs(y - 3 - u.org.value.z) > 7) { u.org.value.z = Math.round((y - 3) / 3) * 3; if (this.ox < 1e8) this.nuevo = Math.min(this.nuevo, 3) } u.org.value.x = nx; u.org.value.y = nz; this.ox = nx; this.oz = nz; u.mez.value = Math.max(.07, 1 / ++this.nuevo) }
    const A = this.rt[this.i], B = this.rt[1 - this.i]; u.tA.value = A.textures[0]; u.tB.value = A.textures[1]; u.fr.value = (u.fr.value + 1) % 997; const G = E.uGo.value, G0 = G.clone(); E.uGs.value.set(1 / (this.n * p), 1 / this.alto, this.ny, 1); if (this.nuevo <= 1) G.w = 0; else G.set(u.ant.value.x > 1e8 ? nx : u.ant.value.x, u.ant.value.y > 1e8 ? nz : u.ant.value.y, u.org.value.z, 1)
    for (let k = 0; k < this.porF && this.capa < this.ny; k++) { u.capa.value = this.capa; plano(r, this.m, B, this.capa); this.capa++ } if (this.capa >= this.ny) { this.capa = 0; this.i = 1 - this.i; E.uGA.value = B.textures[0]; E.uGB.value = B.textures[1]; G.set(this.ox, this.oz, u.org.value.z, this.nuevo > 0 ? 1 : 0) } else G.copy(G0); r.setRenderTarget(a)
  }
  apaga() { E.uGo.value.w = 0; this.nuevo = 0; this.ox = 1e9; this.capa = 0 }
}
/** Prepara un material de fuera (de los que miran la luz punto a punto) para que reciba todo esto. `oc` y `os` son expresiones con la sombra de rincón de la superficie. */
export function alAire(f: string, { oc = '1.', os = '1.', trans = 0, coche = false }: { oc?: string; os?: string; trans?: number; /** Los coches ya llevan su propio reflejo y sombra: de aquí solo toman nubes y rebotes. */ coche?: boolean } = {}) {
  return f.replace('#include <lights_pars_begin>', `#include <lights_pars_begin>\n${LUZ}\nuniform vec3 uSolD;vec3 aP,aN,aC;float aS;`)
    .replace('#include <lights_fragment_begin>', `aP=((vec4(-vViewPosition,1.)-viewMatrix[3])*viewMatrix).xyz;aN=normalize(transformNormalByInverseViewMatrix(normal,viewMatrix));aS=nubeS(aP,uSolD);${coche ? '' : 'if(dot(aN,uSolD)>-.2)aS*=sombraLejos(aP,aN);'}\n` + T.ShaderChunk.lights_fragment_begin.replace('getDirectionalLightInfo( directionalLight, directLight );', `getDirectionalLightInfo( directionalLight, directLight ); directLight.color*=aS;`))
    .replace('#include <lights_fragment_maps>', `#if defined( RE_IndirectDiffuse )
vec3 irr0=irradiance;
#endif
#include <lights_fragment_maps>
#if defined( RE_IndirectDiffuse )
${coche ? 'if(uGo.w>.5&&uLK.z<=0.)' : ''}{float k=gHay(aP),oc=${oc};vec3 e0=${coche ? 'irradiance' : 'irr0*(k<1.?tapa(aP,aN):1.)'};if(k>0.){vec3 v=gUvw(aP+aN*1.6);vec4 a=texture(uGA,v);vec3 b=texture(uGB,v).xyz;vec3 e1=gCara(a.rgb,b,aN);${trans ? `e1=mix(e1,gCara(a.rgb,b,-aN),${trans.toFixed(2)});` : ''}
#if defined( RE_IndirectSpecular )
  vec3 rR=reflect(normalize(aP-cameraPosition),aN);vec3 eR=gCara(a.rgb,b,rR);float lR=dot(eR,vec3(.2126,.7152,.0722)),l0=dot(uHemi,vec3(.2126,.7152,.0722)),oS=clamp(lR/max(l0,.02)*1.25,.12,1.15),ru=smoothstep(.3,.75,material.roughness);radiance=mix(radiance*mix(1.,oS,k*.85),eR*RECIPROCAL_PI,ru*k);
  #ifdef USE_CLEARCOAT
    clearcoatRadiance*=mix(1.,clamp(oS*1.2,.25,1.1),k*.7);
  #endif
#endif
e0=mix(e0,e1,k);}irradiance=e0*oc;
#if defined( RE_IndirectSpecular )
  radiance*=${os};
#endif
}
#endif`).replace('uniform vec3 uSolD;', 'uniform vec3 uSolD,uHemi;')
}
/** Los valores que esos sombreados necesitan. */
export const DATOS = { ...E, uSolD: U.sol, uHemi: { value: new T.Color(1, 1, 1) } }
