// El sombreado de las casas: revoco, piedra o ladrillo con relieve, ventanas hundidas en el muro con su marco, su cristal y lo que se intuye
// detrás, persianas, impostas, tiendas en los bajos y torres de vidrio. Las piezas que sobresalen están en balcones.ts, con las mismas medidas.
import * as T from 'three'
import { U } from './ambiente.ts'
import { DATOS, alAire } from './exterior.ts'
import { LEE, METROS, S } from './superficies.ts'
export const RUIDO = `float h21(vec2 p){p=fract(p*vec2(234.34,435.345));p+=dot(p,p+34.23);return fract(p.x*p.y);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
vec3 tono(vec3 c,float s,float k){float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,s);return c*mix(vec3(1.),vec3(1.07,1.,.9),k);}`
/** Hasta dónde hay balcones y cornisas de verdad: centro x, z y radio. */
export const PIEZAS = { uFa: { value: new T.Vector4(0, 0, 0, 0) } }
const m = (i: number) => (1 / METROS[i]).toFixed(4)
const CODIGO = `
#define GEN(a,b) (mix(ga,mix(gb,vec3(.10,.10,.11),step(.8,b)),step(.55,b))*(.55+.75*a))

/* medidas de esta fachada (las mismas que en balcones.ts) */
float sem=vD.x*255.,s1=vD.y,s2=vD.z,s3=vD.w,alto=vP0.y-vB,y=vW.y-vB;gE=vec3(0.);gR=.92;gM=0.;gO=1.;gSo=1.;vec3 c;
vec3 cx=cross(dFdx(vViewPosition),dFdy(vViewPosition)),vx=dot(cx,cx)>1e-14?normalize(cx):vec3(0.,0.,1.);vec3 nn=normalize(transformNormalByInverseViewMatrix(vx,viewMatrix));gN=nn;
float D=length(vViewPosition),cer=1.-smoothstep(95.,135.,D);
if(nn.y>.35){
  /* azoteas y tejados */
  vec3 tej=mix(vec3(.42,.25,.18),vec3(.55,.39,.30),s2),gris=mix(vec3(.44,.43,.41),vec3(.66,.65,.62),s2*s2);float g=vn(vW.xz*.55)*.5+vn(vW.xz*2.3)*.5;
  c=alto>34.?mix(gris,vec3(.36,.37,.39),s1):s1<.52?tej:gris;c*=.86+.26*g;
  if(nn.y<.97)c=mix(vec3(.50,.25,.16),vec3(.60,.33,.22),s2)*(.88+.2*fract(vW.y*1.6));
  #ifdef FINO
  if(cer>0.){vec2 e=normalize(nn.xz+vec2(1e-5,0.));Sup s;if(nn.y<.97){vec2 v=vec2(dot(vW.xz,vec2(-e.y,e.x)),vW.y/max(.2,sqrt(1.-nn.y*nn.y)));s=sup(5.,vec2(v.x,-v.y)*${m(5)});c=mix(c,s.c*1.15,cer);gN=normalize(nn+(vec3(-e.y,0.,e.x)*s.n.x+cross(nn,vec3(-e.y,0.,e.x))*s.n.y)*cer);}else{float ca=alto>34.||s1>=.52?11.:6.;s=sup2(ca,vW.xz*(ca>9.?${m(11)}:${m(6)}),vn(vW.xz*.23));c=mix(c,s.c*(ca>9.?1.1*c/.45:vec3(1.12)),cer*.85);gN=normalize(nn+vec3(s.n.x,0.,s.n.y)*cer);}gR=s.r;gO=mix(1.,s.o,cer);}
  #endif
}else{
  vec3 T3=normalize(vec3(-nn.z+1e-5,0.,nn.x));float L=vL,u=dot(vW-vP0,T3);if(u<-.02)u+=L;u=clamp(u,0.,L);
  bool torre=alto>38.&&s1>.32&&sem>1.5;float an0=torre?1.6:mix(2.5,3.3,s2),pl0=torre?3.5:mix(3.0,3.7,s3),nv=max(1.,floor((L-.3)/an0+.35)),an=max(L,.05)/nv,np=max(1.,floor((alto-.7)/pl0+.4)),pl=max(.3,torre?alto/max(1.,floor(alto/pl0+.5)):(alto-.7)/np);
  bool ciego=L<1.9||alto<2.6;
  vec3 pal=s1<.18?vec3(.80,.69,.52):s1<.34?vec3(.83,.76,.64):s1<.48?vec3(.74,.60,.48):s1<.60?vec3(.72,.73,.70):s1<.72?vec3(.80,.62,.52):s1<.84?vec3(.86,.83,.77):s1<.93?vec3(.62,.67,.62):vec3(.60,.42,.33);
  c=pal*(.92+.16*s2)*(.93+.12*vn(vec2(u*.35,y*.22)+sem));
  vec2 me=vec2(an,pl),q=vec2(u,y)/me,ce=floor(q),f=fract(q),fw=fwidth(vec2(u,y)/me);float det=1.-smoothstep(.22,.75,max(fw.x,fw.y));
  float hh=h21(ce+vec2(sem*3.7,s1*91.)),bajo=torre?0.:1.-step(1.,q.y);bool bal=!torre&&sem>1.5&&s3>.34&&alto>9.;
  vec2 a=torre?vec2(.035,.10):bajo>.5?vec2(.09,.02):vec2(.5-min(.29,.62/an),bal?.03:.24),b=torre?vec2(.965,.985):bajo>.5?vec2(.91,.80):vec2(.5+min(.29,.62/an),.79);
  float sirve=(torre||ce.y<np)&&!ciego?1.:0.;vec2 e=max(fw*.75,.0008);float ven=smoothstep(a.x-e.x,a.x+e.x,f.x)*(1.-smoothstep(b.x-e.x,b.x+e.x,f.x))*smoothstep(a.y-e.y,a.y+e.y,f.y)*(1.-smoothstep(b.y-e.y,b.y+e.y,f.y));float area=(b.x-a.x)*(b.y-a.y);ven=mix(area,ven,det)*sirve;
  vec3 V=normalize(vViewPosition),refl=mix(uHor,uCielo,.45+.4*hh),vid=mix(vec3(.10,.12,.14),refl*.8,torre?.5:.24+.22*hh),per=s2<.4?vec3(.13,.21,.15):s2<.75?vec3(.30,.19,.12):vec3(.70,.67,.61);
  float cae=torre||bajo>.5?0.:step(.60,fract(hh*7.3))*mix(.25,1.,fract(hh*3.7)),baja=step(b.y-(b.y-a.y)*cae,f.y)*step(.01,cae);
  float lit=step(.50+.18*sin(sem),fract(hh*13.7));vec3 lz=mix(vec3(1.,.47,.15),vec3(1.,.70,.38),fract(hh*5.1));if(torre)lz=mix(lz,vec3(.72,.82,1.),.35)*.6;
  vec3 muro=c;
  /* de lejos, todo pintado */
  if(!torre)vid=mix(vid,per*(.8+.25*step(.5,fract(f.y*pl*7.))*det),baja*det);if(torre)c=mix(c*vec3(.66,.69,.72),vec3(.5,.55,.6),.55);
  if(sem<1.5){c=vec3(.66,.58,.47)*(.8+.35*vn(vec2(u*.5,y*.16)));float st=smoothstep(.36,.42,fract(u/3.2))*(1.-smoothstep(.58,.64,fract(u/3.2)))*smoothstep(.15,.25,fract(y/9.))*(1.-smoothstep(.75,.9,fract(y/9.)));vid=vec3(.13,.12,.11);ven=st*.8*det;muro=c;}
  float suel=s1+s2>1.1?2.:9.;
  c=mix(c,vid,ven);float lejB=1.;
  #ifdef FINO
  lejB=smoothstep(uFa.z-6.,uFa.z,distance(vW.xz,uFa.xy));
  #endif
  if(bal&&ce.y>.5&&sirve>.5){float ba=smoothstep(.0,.02,f.y)*(1.-smoothstep(.26,.30,f.y))*step(a.x-.09,f.x)*step(f.x,b.x+.09)*lejB;c=mix(c,vec3(.13,.13,.14),ba*.62*det);float som=(1.-smoothstep(.0,.05,f.y))*step(a.x-.1,f.x)*step(f.x,b.x+.1)*lejB;c=mix(c,c*1.18,som*det*.6);}
  float cor=smoothstep(alto-1.0,alto-.8,y)*(1.-smoothstep(alto-.25,alto,y));c*=1.+.12*cor*det;
  gE=lz*mix(area*.3,ven*lit,det)*uNoche*(bajo>.5?1.1:.62);if(sem<1.5)gE=vec3(1.,.72,.42)*uNoche*(.05+.2*exp(-y*.018))*(1.-ven);
  c*=mix(.72,1.,smoothstep(0.,12.,y+1.5));gR=mix(.9,torre?.10:.25,ven);
  #ifdef FINO
  if(cer>0.&&sem>1.5){
    vec3 c0=c,E0=gE;float R0=gR;vec2 p=f*me,A=a*me,B=b*me;vec3 Vi=normalize(vW-cameraPosition),Vt=vec3(dot(Vi,T3),Vi.y,min(dot(Vi,nn),-.04)),St=vec3(dot(uSolD,T3),uSolD.y,dot(uSolD,nn));
    /* --- el muro --- */
    bool ladri=s1>=.93&&!torre,piedra=bajo>.5&&s2<.62&&!torre;float mz=vn(vec2(u,y)*.21+sem);Sup s;if(piedra)s=sup(3.,vec2(u,y)*${m(3)}+s3);else if(ladri)s=sup(4.,vec2(u,y)*${m(4)});else s=sup2(suel,vec2(u,y)*${m(2)}+s3,mz);
    vec3 w=piedra?s.c*mix(vec3(1.),pal*1.35,.5):ladri?s.c*1.12:muro*s.c*1.12;vec3 N=normalize(nn+(T3*s.n.x+vec3(0.,s.n.y,0.))*(piedra||ladri?1.:.75));float ro=s.r,oc=s.o,luz=1.;
    /* churretes bajo los antepechos y suciedad junto a la acera */
    float ch=vn(vec2(u*5.,y*.35)+sem)*vn(vec2(u*1.3,y*.12));w*=1.-.30*smoothstep(.25,.65,ch)*smoothstep(0.,.5,1.-abs(f.y-.1));w*=mix(.62,1.,smoothstep(.0,1.1,y+.5*vn(vec2(u*2.,sem))));
    if(!torre){
      /* imposta entre plantas y recercado de los huecos */
      float im=y>pl*.8&&ce.y>.5?p.y:9.;im=min(im,abs(y-pl)<.3?abs(y-pl):9.);float fi=1.-smoothstep(.13,.14,im);if(fi>0.&&s2<.8){w=mix(w,muro*1.06+.03,fi*.75);N=normalize(N+vec3(0.,(im<.05?-.0:.0)+smoothstep(.10,.135,im)*.9,0.)*fi);}oc*=1.-.35*smoothstep(-.26,.0,p.y-pl)*step(ce.y,np-1.5);
      if(sirve>.5&&bajo<.5&&s2<.72){vec2 cq=abs(p-(A+B)*.5)-(B-A)*.5;float d=max(cq.x,cq.y);float mo=smoothstep(.150,.140,d)*step(0.,d);w=mix(w,vec3(.72,.67,.58)*(.85+.25*s.c.r),mo*.85);float bi=smoothstep(.115,.148,d)*mo;vec3 di=cq.x>cq.y?T3*sign(p.x-(A.x+B.x)*.5):vec3(0.,sign(p.y-(A.y+B.y)*.5),0.);N=normalize(N+di*bi*1.1);oc*=1.-.3*smoothstep(.18,.15,d)*step(.149,d);}
    }
    /* --- el hueco: un rayo que entra hasta la jamba o la carpintería --- */
    if(ven>.003){
      float ho=torre?.05:bajo>.5?.30:.20;vec2 p1=clamp(p,A+.002,B-.002),sg=step(0.,Vt.xy),tb=(mix(A,B,sg)-p1)/(abs(Vt.xy)+1e-4)*(sg*2.-1.);float tz=ho/-Vt.z,tm=min(tz,min(tb.x,tb.y));vec3 h=vec3(p1+Vt.xy*tm,Vt.z*tm);
      float so=0.;if(St.z>.02){vec2 sp=h.xy-St.xy*(h.z/St.z);vec2 k=smoothstep(A-.03,A+.02,sp)*(1.-smoothstep(B-.02,B+.03,sp));so=k.x*k.y;}
      vec3 cv=muro*.92,Nv=nn,Ev=vec3(0.);float rv=.85,ov=mix(1.,.42,-h.z/ho);
      if(tm<tz-1e-4){Nv=tb.x<tb.y?T3*-sign(Vt.x):vec3(0.,-sign(Vt.y),0.);if(tb.y<tb.x&&Vt.y<0.)cv=vec3(.62,.59,.54);}
      else{
        vec2 g=h.xy-A,G=B-A;ov=.55+.45*smoothstep(0.,.35,min(min(g.x,G.x-g.x),G.y-g.y));
        if(torre){float ma=min(min(g.x,G.x-g.x),min(g.y,G.y-g.y));vec3 ti=normalize(vec3(h21(ce+3.1)-.5,h21(ce+5.7)-.5,0.)*.022+vec3(0.,0.,1.));Nv=normalize(T3*ti.x+vec3(0.,ti.y,0.)+nn);float forj=step(G.y-.55,g.y);cv=mix(vec3(.030,.042,.050)*(.7+.6*s2),vec3(.06,.07,.08),forj);float cort=step(.55,fract(hh*9.1))*step(G.y*(1.-fract(hh*4.3)),g.y);cv=mix(cv,vec3(.24,.24,.23),cort*(1.-forj)*.7);rv=.045;if(ma<.03){cv=vec3(.22,.23,.24);rv=.35;}Ev=lz*lit*uNoche*(1.-forj)*(.5+.5*cort)*.8;ov=1.;}
        else if(bajo>.5){
          float tip=fract(hh*17.3);
          if(tip<.16){/* portal */float pa=max(abs(fract(g.x/G.x*2.)-.5)*2.,abs(fract(g.y/G.y*2.6)-.5)*2.),ju=smoothstep(.82,.9,pa);cv=mix(vec3(.20,.105,.055)*(.75+.5*vn(vec2(g.x*26.,g.y*2.)+sem)),vec3(.08,.045,.025),ju*.6);Nv=normalize(nn+T3*(smoothstep(.72,.84,pa)-smoothstep(.84,.96,pa))*sign(fract(g.x/G.x*2.)-.5)*.6);rv=.42;if(g.y>G.y*.78){cv=vec3(.04,.045,.05);rv=.06;Ev=lz*uNoche*.6;}}
          else if(tip<.34){/* persiana metálica echada */float l=fract(g.y/.105);cv=mix(vec3(.36,.37,.38),vec3(.24,.27,.30),s3)*(.8+.35*vn(vec2(g.x*2.,g.y*3.)+hh*40.));Nv=normalize(nn+vec3(0.,(l-.5)*1.5,0.));rv=.48;gM=.55*ven*cer;ov*=.6+.4*smoothstep(0.,.25,l);}
          else{/* escaparate: vidrio y, detrás, la tienda */
            float ma=min(min(g.x,G.x-g.x),min(g.y,G.y-g.y)),mi=abs(g.x-G.x*.5);bool marco=ma<.055||mi<.028||abs(g.y-G.y*.80)<.03;vec3 mt=s3<.6?vec3(.05):s3<.8?vec3(.30,.19,.10):vec3(.42,.43,.44);
            if(marco){cv=mt;rv=.4;}else{vec3 r=vec3(Vt.xy,-Vt.z),o=vec3(g,0.),lo=vec3(-.6,-.02,0.),hi=vec3(G.x+.6,G.y+.35,3.4);vec3 kk=(mix(lo,hi,step(0.,r))-o)/(sign(r)*max(abs(r),1e-3));float tt=min(kk.x,min(kk.y,kk.z));vec3 x=o+r*tt;float id=floor(hh*61.);vec3 pared=mix(vec3(.62,.60,.56),vec3(.42,.34,.28),fract(hh*31.)),ci,ga=mix(vec3(.62,.55,.44),vec3(.36,.42,.46),fract(hh*43.)),gb=mix(vec3(.50,.24,.16),vec3(.20,.27,.22),fract(hh*59.));
              if(tt==kk.z){float fi2=floor(x.y/.42),co=floor(x.x/.16);ci=pared;float es=step(.35,x.y)*step(x.y,2.1);vec3 pro=GEN(h21(vec2(co,fi2)+id),h21(vec2(floor(co/3.),fi2)+id+7.));ci=mix(ci,pro*step(.16,fract(x.y/.42)),es*step(.10,fract(x.x/.16)));}else if(tt==kk.y)ci=r.y>0.?vec3(.8):vec3(.32,.26,.20);else{float fi2=floor(x.y/.42);ci=mix(pared,GEN(h21(vec2(floor(x.z/.2),fi2)+id),h21(vec2(floor(x.z/.6),fi2)+id+3.)),step(.35,x.y)*step(x.y,2.)*step(.16,fract(x.y/.42)));}
              float foco=.35+.65*exp(-x.z*.35)*smoothstep(-.2,2.2,x.y);if(tt==kk.y&&r.y>0.){vec2 lu=abs(fract(vec2(x.x/1.3,x.z/1.3))-.5);foco+=3.*step(max(lu.x,lu.y),.10);}Ev=ci*foco*mix(.16,1.15,uNoche)*(tip>.9?.25:1.)*vec3(1.,.90,.76);cv=vec3(.012);rv=.04;ov=1.;}
          }
        }else{
          /* ventana de casa: persiana a medio bajar, dos hojas de madera, cristal, cortina */
          float ma=min(min(g.x,G.x-g.x),min(g.y,G.y-g.y)),mi=abs(g.x-G.x*.5);bool pers=g.y>G.y*(1.-cae)&&cae>.01;vec3 mt=s2<.35?vec3(.72,.70,.66):s2<.7?vec3(.21,.12,.07):vec3(.10,.16,.12);
          if(pers){float l=fract(g.y/.052);cv=per*(.75+.3*vn(vec2(g.x*3.,g.y*9.)+hh*30.));Nv=normalize(nn+vec3(0.,(l-.45)*1.7,0.));rv=.62;ov*=.45+.55*smoothstep(0.,.3,l);}
          else if(ma<.06||mi<.042||(bal&&abs(g.y-.62)<.03)||(G.y>2.1&&abs(g.y-G.y*.80)<.028)){cv=mt;rv=.55;float bo=smoothstep(.018,.0,min(abs(ma-.06),abs(mi-.042)));Nv=normalize(nn+T3*sign(g.x-G.x*.5)*bo*.5);}
          else if(bal&&g.y<.62){cv=mt*.95;rv=.55;}
          else{float x=g.x+Vt.x/-Vt.z*.16,cw=.18+.34*fract(hh*21.);float cu=step(.35,fract(hh*11.3))*(1.-smoothstep(cw,cw+.02,min(x,G.x-x)/G.x*2.*.5));cu=max(cu,step(.80,fract(hh*11.3)));float pg=.5+.5*sin(x*62.+3.*sin(x*9.+hh*20.));vec3 hab=mix(vec3(.025,.024,.022),vec3(.075,.062,.05),smoothstep(0.,G.y,g.y));Ev=mix(hab,vec3(.36,.345,.31)*(.62+.38*pg),cu)*mix(uSuave,vec3(0.),step(.5,uNoche));Ev+=lz*lit*uNoche*mix(.55+.5*smoothstep(0.,G.y,g.y),.85*(.7+.3*pg),cu)*.9;cv=vec3(.012);rv=.05;ov=1.;Nv=normalize(nn+(T3*(vn(h.xy*2.3+hh*9.)-.5)+vec3(0.,vn(h.xy*2.1+hh*7.)-.5,0.))*.02);}
        }
      }
      if(St.z<=.02)so=1.;w=mix(w,cv,ven);N=normalize(mix(N,Nv,step(.5,ven)));ro=mix(ro,rv,ven);oc=mix(oc,ov,ven);luz=mix(1.,so,ven);gE=mix(vec3(0.),Ev,ven);
    }else gE=vec3(0.);
    if(!torre&&bajo>.5&&sirve>.5&&fract(hh*17.3)>=.34){/* rótulo */float ry=(f.y-.825)/.115,rx=(f.x-a.x+.01)/(b.x-a.x+.02);if(ry>0.&&ry<1.&&rx>0.&&rx<1.){float kr=floor(fract(hh*51.)*8.);bool cla=kr==4.||kr==6.;vec3 ro3=ROT(kr),let0=cla?vec3(.03,.035,.04):fract(hh*88.)<.4?vec3(.78,.60,.30):vec3(.86,.84,.78);float an2=(b.x-a.x+.02)*an/(.115*pl*8.),lt=texture2D(uRo,vec2((.5-rx)*an2+.5,(floor(fract(hh*137.)*16.)+clamp(ry,.02,.98))/16.)).r;float bo=min(min(ry,1.-ry)*.115*pl,min(rx,1.-rx)*an);w=ro3;ro=.4;N=normalize(nn+vec3(0.,(ry<.5?-1.:1.)*(1.-smoothstep(.0,.02,bo)),0.)*.8);oc=.9;w=mix(ro3,let0,lt);gE=mix(ro3*.5,let0*1.9,lt)*uNoche*step(.25,fract(hh*77.));}}
    c=mix(c0,w,cer);gN=normalize(mix(nn,N,cer));gR=mix(R0,ro,cer);gO=mix(1.,oc,cer);gSo=mix(1.,luz,cer);gE=mix(E0,gE,cer);
  }
  #endif
}
diffuseColor.rgb=tono(c,uSat*.96,uCalor);`
/** Los nombres de las tiendas, en una sola imagen de dieciséis filas. */
const NOMBRES = ['FORN DE PA', 'CAFÈ', 'FARMÀCIA', 'FLORS', 'LLIBRERIA', 'PERRUQUERIA', 'ÒPTICA', 'FRUITES', 'BAR', 'CELLER', 'SABATES', 'JOIERIA', 'TINTORERIA', 'MODA', 'PAPERERIA', 'RESTAURANT']
let rot: T.CanvasTexture | undefined
const rotulos = () => { if (rot) return rot; const c = document.createElement('canvas'); c.width = 512; c.height = 1024; const x = c.getContext('2d')!, t = rot = new T.CanvasTexture(c); const pinta = () => { x.fillStyle = '#000'; x.fillRect(0, 0, 512, 1024); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; NOMBRES.forEach((n, i) => { x.font = i % 3 ? "700 38px 'Archivo Variable', Archivo, sans-serif" : "600 40px 'Bodoni Moda Variable', serif"; (x as any).letterSpacing = i % 3 ? '3px' : '5px'; x.fillText(n, 256, 1024 - (i + .5) * 64 + 2) }); t.needsUpdate = true }; pinta(); document.fonts?.ready.then(() => Promise.all([document.fonts.load("700 38px 'Archivo Variable'"), document.fonts.load("600 40px 'Bodoni Moda Variable'")])).then(pinta).catch(() => { }); t.anisotropy = 4; t.wrapS = T.ClampToEdgeWrapping; return t }
export function matEdificio(fino: boolean) {
  const mt = fino ? new T.MeshStandardMaterial({ roughness: 1, metalness: 0 }) : new T.MeshLambertMaterial(); mt.defines = { ...(mt.defines ?? {}), ...(fino ? { FINO: '' } : {}) }
  mt.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uNoche: U.noche, uSat: U.sat, uCalor: U.calor, uCielo: U.cielo, uHor: U.horizonte, uSuave: { value: new T.Color(.5, .5, .5) } }, DATOS, S, PIEZAS, { uRo: { value: rotulos() } })
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 dat;attribute vec2 lb;varying vec3 vW;flat varying vec4 vD;flat varying vec3 vP0;flat varying float vB;flat varying float vL;')
      .replace('#include <beginnormal_vertex>', 'vec3 objectNormal=vec3(0.,1.,0.);').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=position*.25;vP0=vW;vD=dat;vL=lb.x/16.;vB=lb.y/64.-4.;')
    let f = s.fragmentShader.replace('#include <common>', `#include <common>\nuniform float uNoche,uSat,uCalor;uniform vec3 uCielo,uHor,uSuave;uniform vec4 uFa;uniform sampler2D uRo;varying vec3 vW;flat varying vec4 vD;flat varying vec3 vP0;flat varying float vB;flat varying float vL;vec3 gE,gN;float gR,gM,gO,gSo;\n${RUIDO}\nvec3 ROT(float k){return k<1.?vec3(.045):k<2.?vec3(.045,.10,.07):k<3.?vec3(.16,.03,.035):k<4.?vec3(.035,.06,.12):k<5.?vec3(.60,.56,.48):k<6.?vec3(.24,.15,.08):k<7.?vec3(.66,.66,.64):vec3(.26,.09,.04);}`)
      .replace('#include <color_fragment>', CODIGO).replace('#include <roughnessmap_fragment>', 'float roughnessFactor=gR;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=gM;')
      .replace('#include <normal_fragment_begin>', 'float faceDirection=1.;vec3 normal=normalize((viewMatrix*vec4(gN,0.)).xyz);vec3 nonPerturbedNormal=normal;').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=gE;')
    f = alAire(f, { oc: 'gO', os: 'mix(1.,gO,.7)' }).replace('directLight.color*=aS;', 'directLight.color*=aS*gSo;').replace('varying vec3 vW;', `${fino ? LEE : ''}\nvarying vec3 vW;`).replace('uniform vec3 uSolD,uHemi;', 'uniform vec3 uHemi;').replace('#include <common>', '#include <common>\nuniform vec3 uSolD;')
    s.fragmentShader = f
  }
  mt.customProgramCacheKey = () => 'casa' + fino; return mt
}
