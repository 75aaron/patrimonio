// Superficies hechas por la tarjeta gráfica al empezar: color, relieve, brillo y rincones de cada material de la calle. No se descarga nada.
import * as T from 'three'
/** Capas de la imagen. El número es el que usan los sombreados. */
export const CAPAS = ['asfalto', 'panot', 'estuco', 'sillar', 'ladrillo', 'teja', 'rasilla', 'hierba', 'granito', 'hormigon', 'corteza', 'grava'] as const
export const S = { uTa: { value: null as T.Texture | null }, uTn: { value: null as T.Texture | null } }
const FS = `precision highp float;precision highp int;
layout(location=0) out vec4 oA;layout(location=1) out vec4 oN;in vec2 u;uniform int k;uniform float px;
float h1(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
vec2 h2(vec2 p){return vec2(h1(p),h1(p+71.7));}
float vn(vec2 p,float f){p*=f;vec2 i=floor(p),q=fract(p);q=q*q*q*(q*(q*6.-15.)+10.);vec2 a=mod(i,f),b=mod(i+1.,f);return mix(mix(h1(a),h1(vec2(b.x,a.y)),q.x),mix(h1(vec2(a.x,b.y)),h1(b),q.x),q.y);}
float fb(vec2 p,float f){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*vn(p+float(i)*.137,f);f*=2.;a*=.5;}return s;}
vec3 wo(vec2 p,float f){p*=f;vec2 i=floor(p),q=fract(p);float a=9.,b=9.,id=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),c=mod(i+g,f),o=g+h2(c)*.9+.05-q;float d=dot(o,o);if(d<a){b=a;a=d;id=h1(c+3.3);}else if(d<b)b=d;}return vec3(sqrt(a),sqrt(b),id);}
float bx(vec2 p,vec2 b,float r){vec2 d=abs(p)-b+r;return length(max(d,0.))+min(max(d.x,d.y),0.)-r;}
/* altura en metros aproximados, color, rugosidad y sombra de rincón */
float H(vec2 p,out vec3 c,out float r,out float o){c=vec3(.5);r=.8;o=1.;float h=0.;
if(k==0){vec3 a=wo(p,170.),b=wo(p+.31,290.);float g=fb(p,8.),pi=smoothstep(.62,.2,a.x),pq=smoothstep(.6,.15,b.x);h=pi*(.0011+.0010*a.z)+pq*.0006+g*.004;c=mix(vec3(.088,.089,.092),mix(vec3(.135,.135,.14),vec3(.24,.23,.215),a.z*a.z*a.z),pi*(.45+.4*a.z))+pq*.012;c*=.80+.42*g;r=mix(.97,.70,pi*.8);o=.80+.20*max(pi,pq*.7);}
else if(k==1){vec2 q=p*5.,i=floor(q),f=fract(q)-.5;float t=h1(i),bo=max(abs(f.x),abs(f.y)),j=smoothstep(.476,.492,bo),d=length(f),an=atan(f.y,f.x);
  /* la flor de Barcelona: cuatro pétalos y el botón, hundidos en la loseta */
  float pe=0.;for(int n=0;n<4;n++){float w=1.5707963*float(n)+.7853982;vec2 e=f-vec2(cos(w),sin(w))*.205;pe=max(pe,smoothstep(.135,.118,length(e)));}float bt=smoothstep(.085,.07,d),ar=max(pe-smoothstep(.10,.085,abs(fract(an/1.5707963)-.5)*d*3.2)*.0,0.);float surco=smoothstep(.02,.0,abs(d-.355))*step(d,.38);h=.006*(1.-j)-.0022*ar*(1.-bt)-.0018*surco+.0011*bt;float g=fb(p,40.),m=fb(p+.4,6.);h+=.0005*g;c=mix(vec3(.40,.385,.36),vec3(.47,.455,.43),t)*(.78+.30*g+.16*m);c*=1.-.42*j;c*=1.-.17*ar*(1.-bt);float chi=step(.985,h1(floor(p*61.)+i));c=mix(c,vec3(.2,.19,.18),chi*.35*step(.4,h1(i+9.)));r=.80+.12*g;o=1.-.55*j-.18*ar;}
else if(k==2){float a=fb(p,24.),b=fb(p+.2,90.),m=fb(p+.7,4.);h=a*.0035+b*.0022+m*.004;c=vec3(.86+.10*(a-.5)+.12*(b-.5)+.10*(m-.5));float cr=0.;{vec3 w=wo(p+.012*vec2(fb(p,16.),fb(p+.5,16.)),5.);cr=smoothstep(.009,.002,w.y-w.x)*smoothstep(.60,.74,vn(p+.3,3.))*.45;}h-=cr*.004;c*=1.-.35*cr;r=.90+.07*b;o=.9+.1*a-.3*cr;}
else if(k==3){vec2 q=p*vec2(3.,5.);q.x+=.5*mod(floor(q.y),2.);vec2 i=vec2(mod(floor(q.x),3.),floor(q.y)),f=fract(q)-.5;float t=h1(i+1.),d=bx(f*vec2(.8,.48),vec2(.386,.226),.02),bis=smoothstep(.0,-.030,d),g=fb(p+t,36.),b=fb(p,120.);h=bis*.016+g*.003+b*.0012;c=mix(vec3(.60,.52,.41),vec3(.70,.63,.52),t)*(.74+.32*g+.18*b);c*=mix(.52,1.,bis);float po=smoothstep(.36,.2,wo(p+t,70.).x)*step(.72,vn(p,34.));h-=po*.002;c*=1.-.25*po;r=.86+.1*g;o=mix(.5,1.,bis)-.2*po;}
else if(k==4){vec2 q=p*vec2(8.,16.);q.x+=.5*mod(floor(q.y),2.);vec2 i=vec2(mod(floor(q.x),8.),floor(q.y)),f=fract(q)-.5;float t=h1(i+4.),d=bx(f*vec2(.25,.125),vec2(.118,.055),.006),l=smoothstep(.002,-.006,d),g=fb(p+t,60.);h=l*.007+g*.0018*l+(1.-l)*fb(p,90.)*.0015;vec3 la=mix(vec3(.36,.155,.095),vec3(.55,.27,.17),t);la=mix(la,vec3(.25,.13,.10),step(.9,t));c=mix(vec3(.52,.49,.44)*(.8+.3*fb(p,70.)),la*(.72+.5*g),l);r=.88;o=mix(.62,1.,l);}
else if(k==5){vec2 q=p*vec2(6.,4.);float t=h1(vec2(floor(q.x),floor(q.y))+2.),x=fract(q.x)-.5,y=fract(q.y);float cu=sqrt(max(0.,1.-4.*x*x*1.06)),va=smoothstep(.36,.5,abs(x));h=cu*.055-(1.-y)*.018*(1.-va);float g=fb(p+t,44.),li=smoothstep(.6,.8,fb(p+.2,14.));c=mix(vec3(.44,.21,.13),vec3(.64,.37,.24),t)*(.72+.4*g);c=mix(c,vec3(.35,.34,.26),li*.45);float bo=smoothstep(.07,.0,y);c*=1.-.45*bo;c*=mix(1.,.42,va);r=.92;o=mix(1.,.45,va)*(1.-.35*bo);}
else if(k==6){vec2 q=p*vec2(5.,10.);q.x+=.5*mod(floor(q.y),2.);vec2 i=vec2(mod(floor(q.x),5.),floor(q.y)),f=abs(fract(q)-.5);float t=h1(i+7.),j=max(smoothstep(.482,.494,f.x),smoothstep(.466,.488,f.y)),g=fb(p,50.),m=fb(p+.6,5.);h=(1.-j)*.003+g*.0008;c=mix(vec3(.42,.23,.16),vec3(.55,.33,.23),t)*(.76+.3*g+.2*m);c=mix(c,vec3(.44,.41,.37),j*.7);c=mix(c,vec3(.30,.27,.24),smoothstep(.52,.75,fb(p+.15,7.))*.5);r=.88;o=1.-.35*j;}
else if(k==7){float a=0.,b=0.;vec3 co=vec3(0.);for(int n=0;n<3;n++){float f=46.+float(n)*31.;vec2 q=p+float(n)*.21;vec2 w=vec2(vn(q,9.),vn(q+.5,9.))-.5;vec3 e=wo(q+w*.02,f);float an=e.z*6.283;vec2 g=fract((q+w*.02)*f)-.5;float bl=smoothstep(.16,.0,abs(g.x*cos(an)+g.y*sin(an)))*smoothstep(.6,.1,e.x);a=max(a,bl*(.6+.4*e.z));b+=e.z/3.;}float m=fb(p,5.),ti=smoothstep(.60,.75,fb(p+.33,7.));h=a*.03*(1.-ti)+m*.01;c=mix(vec3(.075,.10,.03),vec3(.22,.27,.085),a)*(.6+.75*m);c=mix(c,vec3(.27,.20,.13)*(.7+.5*fb(p,60.)),ti*.8);r=.95;o=.45+.55*a;}
else if(k==8){vec3 a=wo(p,60.),b=wo(p+.4,130.);float g=fb(p,20.);c=mix(vec3(.50,.49,.47),mix(vec3(.18),vec3(.74,.72,.69),step(.3,a.z)),smoothstep(.5,.3,a.x)*.75);c=mix(c,vec3(.13),step(.86,b.z)*smoothstep(.45,.3,b.x));c*=.84+.26*g;h=fb(p,70.)*.0014;r=.62+.2*g;}
else if(k==9){float a=fb(p,10.),b=fb(p+.2,80.),m=fb(p+.1,3.);vec3 w=wo(p,36.);float po=smoothstep(.17,.08,w.x)*step(.55,w.z);h=a*.003+b*.0012-po*.006;c=vec3(.56,.55,.53)*(.74+.26*a+.16*b+.16*m);c*=1.-.45*po;r=.86+.1*b;o=1.-.5*po;}
else if(k==10){vec2 q=p+vec2(.16*fb(p,7.)+.05*fb(p+.3,24.),.20*fb(p+.4,6.)+.05*fb(p+.8,26.));vec3 a=wo(q,7.);float pl=smoothstep(.0,.20,a.y-a.x),g=fb(p,40.);vec3 c1=a.z<.34?vec3(.60,.58,.44):a.z<.67?vec3(.40,.39,.28):vec3(.27,.24,.18);h=pl*(.003+.006*a.z)+g*.002;c=c1*(.72+.4*g)*mix(.7,1.,pl);r=.93;o=.7+.3*pl;}
else{vec3 a=wo(p,64.),b=wo(p+.5,120.);float s=sqrt(max(0.,1.-a.x*a.x*2.4));h=s*.014+(1.-s)*.004*b.x;c=mix(vec3(.38,.36,.33),vec3(.68,.65,.60),a.z)*(.45+.6*s)*(.85+.3*fb(p,90.));r=.93;o=.4+.6*s;}
return h;}
uniform float esc;
void main(){vec3 c,b;float r,o,q,w;float h=H(u,c,r,o),hx=H(u+vec2(px,0.),b,q,w),hy=H(u+vec2(0.,px),b,q,w),d=esc*px;vec3 n=normalize(vec3((h-hx)/d,(h-hy)/d,1.));oA=vec4(sqrt(clamp(c,0.,1.)),clamp(h*28.,0.,1.));oN=vec4(n.xy*.5+.5,r,clamp(o,0.,1.));}`
/** Cuántos metros mide cada imagen al repetirse, en el orden de las capas. */
export const METROS = [2.2, 1, 3, 2.4, 2, 1.3, 1.5, 1.6, .9, 3, 1.1, 1.2]
let hechas: T.WebGLArrayRenderTarget | undefined
/** Con «fino», al doble de tamaño: cuatro veces más memoria, así que solo cuando se miran las calles de cerca. */
export function superficies(r: T.WebGLRenderer, ligero: boolean, fino = false) {
  const n = fino ? 1024 : 512; if (hechas && hechas.width >= n) return; const viejas = hechas, rt = new T.WebGLArrayRenderTarget(n, n, CAPAS.length, { count: 2, depthBuffer: false, type: T.UnsignedByteType, format: T.RGBAFormat, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter, wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping, anisotropy: ligero ? 3 : 6 })
  const m = new T.RawShaderMaterial({ glslVersion: T.GLSL3, vertexShader: 'in vec3 position;out vec2 u;void main(){u=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: FS, uniforms: { k: { value: 0 }, px: { value: 1 / n }, esc: { value: 1 } }, depthTest: false, depthWrite: false }), q = new T.Mesh(new T.PlaneGeometry(2, 2), m), c = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), a = r.getRenderTarget(); q.frustumCulled = false
  for (let i = 0; i < CAPAS.length; i++) { for (const t of rt.textures) (t as any).mipmapsAutoUpdate = i === CAPAS.length - 1; m.uniforms.k.value = i; m.uniforms.esc.value = METROS[i]; m.uniformsNeedUpdate = true; r.setRenderTarget(rt, i); r.render(q, c) } r.setRenderTarget(a); m.dispose(); q.geometry.dispose(); hechas = rt; viejas?.dispose(); S.uTa.value = rt.textures[0]; S.uTn.value = rt.textures[1]
}
/** Lectura en los sombreados: color, relieve, rugosidad y sombra de una capa. */
export const LEE = `uniform highp sampler2DArray uTa,uTn;
struct Sup{vec3 c;float h;vec2 n;float r;float o;};
Sup sup(float k,vec2 u){vec4 a=texture(uTa,vec3(u,k)),b=texture(uTn,vec3(u,k));return Sup(a.rgb*a.rgb,a.a,b.xy*2.-1.,b.z,b.w);}
/** La misma superficie sin que se note la repetición: dos lecturas giradas que se mezclan por manchas. */
Sup supG(float k,vec2 u,vec2 x,vec2 y){vec4 a=textureGrad(uTa,vec3(u,k),x,y),b=textureGrad(uTn,vec3(u,k),x,y);return Sup(a.rgb*a.rgb,a.a,b.xy*2.-1.,b.z,b.w);}
/* solo lee las dos versiones donde se funden una en otra */
Sup sup2(float k,vec2 u,float m){float q=smoothstep(.44,.56,m);vec2 x=dFdx(u),y=dFdy(u);if(q<=0.)return supG(k,u,x,y);Sup b=supG(k,vec2(u.y,-u.x)*.83+.37,vec2(x.y,-x.x)*.83,vec2(y.y,-y.x)*.83);if(q>=1.)return Sup(b.c,b.h,vec2(-b.n.y,b.n.x),b.r,b.o);Sup a=supG(k,u,x,y);return Sup(mix(a.c,b.c,q),mix(a.h,b.h,q),mix(a.n,vec2(-b.n.y,b.n.x),q),mix(a.r,b.r,q),mix(a.o,b.o,q));}`
