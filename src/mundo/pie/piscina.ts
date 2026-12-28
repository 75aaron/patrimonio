// La piscina: se ve el fondo a través del agua, con su gresite, la luz que baila en él y las ondas que cruzan la lámina de lado a lado.
import * as T from 'three'
import { Olas, Ondas } from '../agua.ts'
/** El vaso: esquina, tamaño y hondura; y la lámina con sus ondas. */
export const POZA = { uPzA: { value: new T.Vector4(0, 0, 1, 1) }, uPzH: { value: 1.45 }, uPzN: { value: null as T.Texture | null }, uPzO: { value: null as T.Texture | null }, uPzS: { value: new T.Vector3(0, 1, 0) } }
export class Poza {
  private o: Ondas; private b: Olas; private r: [number, number, number, number]; private t = 0; private ult = new T.Vector2(1e9, 0)
  constructor(r: [number, number, number, number], sol: T.Vector3, ligero: boolean) { this.r = r; const w = r[2] - r[0], d = r[3] - r[1], n = ligero ? 160 : 288; this.o = new Ondas(n, Math.round(n * d / w), w, d); POZA.uPzA.value.set(r[0], r[1], w, d); POZA.uPzS.value.copy(sol); POZA.uPzN.value = this.o.nor.texture; this.b = new Olas(ligero ? 128 : 192, ligero ? 18 : 26) }
  /** Metros hasta el agua. */
  lejos(x: number, z: number) { const [a, b, c, d] = this.r; return Math.hypot(Math.max(a - x, 0, x - c), Math.max(b - z, 0, z - d)) }
  paso(r: T.WebGLRenderer, dt: number, x: number, z: number) { this.t += dt; const [a, b, c, d] = this.r, g: [number, number, number][] = []; /* al pasar por el borde tiembla el agua */ if (this.lejos(x, z) < .9 && this.ult.distanceTo(new T.Vector2(x, z)) > .35) { this.ult.set(x, z); g.push([(Math.min(c, Math.max(a, x)) - a) / (c - a), (Math.min(d, Math.max(b, z)) - b) / (d - b), .012]) } this.o.paso(r, dt, g); POZA.uPzO.value = this.b.paso(r, this.t * 1.15, false) }
  tira() { this.o.tira(); this.b.tira(); POZA.uPzN.value = POZA.uPzO.value = null }
}
export function aguaPiscina() {
  const m = new T.MeshStandardMaterial({ color: '#ffffff', roughness: .03, metalness: 0 }); m.customProgramCacheKey = () => 'poza'; m.onBeforeCompile = s => { Object.assign(s.uniforms, POZA); s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
uniform vec4 uPzA;uniform float uPzH;uniform sampler2D uPzN,uPzO;uniform vec3 uPzS;vec3 pzP;vec4 pzO;
vec2 pzS(vec2 p){return texture2D(uPzN,(p-uPzA.xy)/uPzA.zw).xy+texture2D(uPzO,p*.31).xy*.085+texture2D(uPzO,vec2(-p.y,p.x)*.83+.4).xy*.03;}
/* cuánto se apelotonan los rayos al llegar a una hondura: donde se cruzan, brilla */
float pzC(vec2 p,float h){const float e=.028;vec2 a=(pzS(p+vec2(e,0.))-pzS(p-vec2(e,0.)))/(2.*e),b=(pzS(p+vec2(0.,e))-pzS(p-vec2(0.,e)))/(2.*e);float k=h*.40,J=(1.-k*a.x)*(1.-k*b.y)-k*k*a.y*b.x;return min(1./max(abs(J),.10),7.);}
float pzh(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
vec3 gres(vec2 q){vec2 e=q*18.,f=fract(e),w=fwidth(e)*.75+.035,l=smoothstep(vec2(0.),w,f)*smoothstep(vec2(0.),w,1.-f);float a=pzh(floor(e)),lj=clamp(max(w.x,w.y)*.9-.3,0.,1.);vec3 c=mix(vec3(.16,.40,.50),vec3(.36,.60,.66),a);c=mix(c,vec3(.27,.51,.59),lj);return mix(vec3(.50,.60,.62),c,mix(l.x*l.y,.86,lj));}
`).replace('#include <normal_fragment_maps>', `pzP=((vec4(-vViewPosition,1.)-viewMatrix[3])*viewMatrix).xyz;pzO=vec4(pzS(pzP.xz),0.,0.);normal=normalize((viewMatrix*vec4(normalize(vec3(-pzO.x,1.,-pzO.y)),0.)).xyz);`)
    .replace('#include <opaque_fragment>', `{vec3 V=normalize(cameraPosition-pzP),N=normalize(vec3(-pzO.x,1.,-pzO.y)),d=refract(-V,N,1./1.333),a=vec3(uPzA.x,-uPzH,uPzA.y),b=vec3(uPzA.x+uPzA.z,0.,uPzA.y+uPzA.w),o=vec3(pzP.x,-.01,pzP.z);
/* el rayo dobla al entrar y busca el fondo o una pared */
vec3 k=(mix(a,b,step(0.,d))-o)/(sign(d)*max(abs(d),1e-4)+step(abs(d),vec3(0.))*1e-4);float t=max(min(k.x,min(k.y,k.z)),0.);vec3 h=o+d*t;bool su=k.y<=min(k.x,k.z),px=!su&&k.x<k.z;vec3 nn=su?vec3(0.,1.,0.):px?vec3(-sign(d.x),0.,0.):vec3(0.,0.,-sign(d.z));vec3 A=gres(su?h.xz:px?h.zy:h.xy);if(!su&&h.y>-.16)A=mix(A,vec3(.08,.22,.34),.8);
/* la luz que se junta y se separa al cruzar las ondas dibuja redes en el fondo */
vec3 S=refract(-uPzS,vec3(0.,1.,0.),1./1.333);float ho=-h.y;vec2 q=(h.xz-S.xz/min(S.y,-.2)*(-ho)-uPzA.xy)/uPzA.zw;float ca=pzC(q*uPzA.zw+uPzA.xy,min(ho,1.45));ca=mix(1.,.42+.62*ca,smoothstep(.0,.4,ho));
float rin=su?smoothstep(0.,.5,min(min(h.x-a.x,b.x-h.x),min(h.z-a.z,b.z-h.z)))*.35+.65:.72+.28*smoothstep(uPzH,.2,ho);
vec3 Ls=reflectedLight.directDiffuse*max(dot(nn,-S),0.)*ca*1.25,La=reflectedLight.indirectDiffuse*rin;
/* focos dentro del agua, de noche */
float no=1.-smoothstep(.0,.35,uLK.x);vec3 Lf=vec3(0.);if(no>0.)for(int i=0;i<3;i++){vec3 f=vec3(a.x+uPzA.z*(float(i)+.5)/3.,-.62,a.z+.08)-h;float r2=dot(f,f)+.16;Lf+=vec3(.72,1.,1.05)*max(dot(nn,normalize(f))*.6+.4,0.)/r2*exp(-sqrt(r2)*vec3(.40,.07,.05))*.42;}
vec3 ab=exp(-(t+ho*.8)*vec3(.42,.075,.048)),c=A*(Ls+La+Lf*no*(.55+.45*ca))*ab+(reflectedLight.directDiffuse*.018+La*.05+Lf*no*.045)*vec3(.12,.62,.70)*(1.-exp(-t*.55));
float F=.02+.98*pow(1.-max(dot(N,V),0.),5.);outgoingLight=c*(1.-F)+radiance*F+min(reflectedLight.directSpecular,vec3(6.));}
#include <opaque_fragment>`) }; return m
}
