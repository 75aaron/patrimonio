// El revelado de la imagen, como lo haría una cámara de cine: sombras de contacto, reflejos en el suelo mojado, exposición que se adapta sola, estela al correr, destello del sol y color de película.
import * as T from 'three'
import { CHARCO } from './hora.ts'
const VS = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}'
const pasa = (fs: string, un: Record<string, any>) => new T.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms: Object.fromEntries(Object.entries(un).map(([k, v]) => [k, { value: v }])), depthTest: false, depthWrite: false, toneMapped: false })
const POS = `uniform sampler2D tZ;uniform mat4 iP;uniform vec2 px;vec3 P(vec2 q){q=(floor(q/px+.25)+.5)*px;vec4 v=iP*vec4(vec3(q,texture2D(tZ,q).r)*2.-1.,1.);return v.xyz/v.w;}`
const nuevo = (z: boolean, s = 0, tipo: T.TextureDataType = T.HalfFloatType) => { const r = new T.WebGLRenderTarget(4, 4, { type: tipo, samples: s, depthBuffer: z }); if (z) { r.stencilBuffer = true; const d = new T.DepthTexture(4, 4, T.UnsignedInt248Type); d.format = T.DepthStencilFormat; r.depthTexture = d } return r }
export class Acabado {
  /** Con cuántos puntos se dibuja por dentro; el último paso lo lleva al tamaño de la pantalla y recupera el detalle. */
  static escala = 1
  private rt: T.WebGLRenderTarget; private a: T.WebGLRenderTarget; private b: T.WebGLRenderTarget; private l1: T.WebGLRenderTarget; private l2: T.WebGLRenderTarget; private esc = new T.Scene(); private cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); private q: T.Mesh; private w = 0; private h = 0; /** La escena sin suavizado de bordes, para cuando la cámara se mueve: cuesta la mitad. */ private rtM?: T.WebGLRenderTarget; private R!: T.WebGLRenderTarget
  private mAO = pasa(`varying vec2 u;uniform mat4 pP;uniform float R;${POS}
    float az(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
    float lado(vec2 c,vec2 e,float z){float a=texture2D(tZ,c+e).r,b=texture2D(tZ,c+e*2.).r;return abs(2.*a-b-z);}
    void main(){vec2 c=(floor(u/px+.25)+.5)*px;float z=texture2D(tZ,c).r;if(z>=1.){gl_FragColor=vec4(1.);return;}vec3 p=P(c);vec2 X=vec2(px.x,0.),Y=vec2(0.,px.y);vec3 dx=lado(c,X,z)<lado(c,-X,z)?P(c+X)-p:p-P(c-X),dy=lado(c,Y,z)<lado(c,-Y,z)?P(c+Y)-p:p-P(c-Y),n=normalize(cross(dx,dy)+vec3(0.,0.,1e-9));
      float s=0.,g=az(gl_FragCoord.xy)*6.2831,rr=R*pP[1][1]*.5/-p.z;for(int i=0;i<12;i++){float k=(float(i)+.5)/12.,an=float(i)*2.39996+g;vec2 o=vec2(cos(an),sin(an))*rr*k*vec2(px.x/px.y,1.);vec3 v=P(c+o)-p;float d=dot(v,v);s+=max(0.,dot(v,n)-.004*-p.z)/(d+.004)*max(0.,1.-d/(R*R));}
      gl_FragColor=vec4(vec3(pow(clamp(1.-s*.453*R*.9,0.,1.),1.25)),1.);}`, { tZ: null, iP: new T.Matrix4(), pP: new T.Matrix4(), px: new T.Vector2(), R: .55 })
  private mDif = pasa(`varying vec2 u;uniform sampler2D t;uniform vec2 e;${POS}void main(){float z=P(u).z,s=0.,w=0.;for(int i=-4;i<=4;i++){vec2 q=u+e*float(i);float k=exp(-float(i*i)*.09)*max(0.,1.-abs(P(q).z-z)*6.);s+=texture2D(t,q).r*k;w+=k;}gl_FragColor=vec4(vec3(s/max(w,.001)),1.);}`, { t: null, e: new T.Vector2(), tZ: null, iP: new T.Matrix4(), px: new T.Vector2() })
  private mBri = pasa(`varying vec2 u;uniform sampler2D t;void main(){vec3 c=min(texture2D(t,u).rgb,vec3(12.));if(!(c.r+c.g+c.b>=0.))c=vec3(0.);float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(1.,2.6,l),1.);}`, { t: null })
  private mGau = pasa(`varying vec2 u;uniform sampler2D t;uniform vec2 e;void main(){vec3 s=vec3(0.);float w=0.;for(int i=-9;i<=9;i++){float k=exp(-float(i*i)*.026);s+=texture2D(t,u+e*float(i)).rgb*k;w+=k;}gl_FragColor=vec4(s/w,1.);}`, { t: null, e: new T.Vector2() })
  private mFin = pasa(`varying vec2 u;uniform sampler2D t,ao,bl,ai;uniform float ex,kA,kB,vi,al,kC,kN,kS,nit;uniform vec2 pt;uniform sampler2D pu,rf,tZ;uniform float kP,kG,kR,kM;uniform vec3 so,sC;uniform mat4 iVP,vpA;uniform vec4 yo;uniform vec3 ta;
    vec3 rrt(vec3 v){return(v*(v+.0245786)-.000090537)/(v*(.983729*v+.4329510)+.238081);}
    vec3 aces(vec3 c){const mat3 A=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777),B=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);return clamp(B*rrt(A*(c*ex/.6)),0.,1.);}
    /* recupera el filo que se pierde al ampliar, más donde hay poco contraste (como hace AMD con CAS) */
    vec3 y(vec3 c){return c/(1.+max(c.r,max(c.g,c.b)));}vec3 iy(vec3 c){return c/max(1.-max(c.r,max(c.g,c.b)),.004);}
    /* bordes: donde hay un salto de luz se promedia a lo largo del borde, no a través (como FXAA) */
    const vec3 LU=vec3(.299,.587,.114);vec3 Y(vec2 u){return y(texture2D(t,u).rgb);}
    bool canto(vec2 u,vec3 e,out vec3 r){vec2 h=pt*.75;float n1=dot(Y(u-h),LU),n2=dot(Y(u+vec2(h.x,-h.y)),LU),n3=dot(Y(u+vec2(-h.x,h.y)),LU),n4=dot(Y(u+h),LU),m=dot(e,LU),mn=min(m,min(min(n1,n2),min(n3,n4))),mx=max(m,max(max(n1,n2),max(n3,n4)));if(mx-mn<max(.035,mx*.16))return false;
      vec2 D=vec2((n3+n4)-(n1+n2),(n1+n3)-(n2+n4));float re=max((n1+n2+n3+n4)*.03125,.0078);D=clamp(D/(min(abs(D.x),abs(D.y))+re),-8.,8.)*pt;vec3 A=.5*(Y(u-D*.1667)+Y(u+D*.1667)),B=A*.5+.25*(Y(u-D*.5)+Y(u+D*.5));float l=dot(B,LU);r=l<mn||l>mx?A:B;return true;}
    vec4 lee(vec2 u){vec4 q=texture2D(t,u);if(nit<=0.)return q;{vec3 r;if(canto(u,y(q.rgb),r)){q.rgb=iy(min(r,vec3(.996)));return q;}}vec3 e=y(q.rgb),a=y(texture2D(t,u+vec2(pt.x,0.)).rgb),b=y(texture2D(t,u-vec2(pt.x,0.)).rgb),c=y(texture2D(t,u+vec2(0.,pt.y)).rgb),d=y(texture2D(t,u-vec2(0.,pt.y)).rgb);vec3 mn=min(e,min(min(a,b),min(c,d))),mx=max(e,max(max(a,b),max(c,d)));vec3 k=sqrt(clamp(min(mn,1.-mx)/max(mx,1e-4),0.,1.))*(-.16*nit);q.rgb=iy(clamp((e+(a+b+c+d)*k)/(1.+4.*k),mn,min(mx,vec3(.996))));return q;}
    /* estela: cada punto se arrastra según lo que se ha movido desde la imagen anterior, menos tu propio coche */
    bool mio(vec3 w){vec3 e=w-yo.xyz;float c=cos(yo.w),s=sin(yo.w);return all(lessThan(abs(vec3(e.x*c-e.z*s,e.y,e.x*s+e.z*c)),ta));}
    vec3 mu(vec2 k){vec4 w=iVP*vec4(vec3(k,texture2D(tZ,k).r)*2.-1.,1.);return w.xyz/w.w;}
    vec3 estela(vec3 c){vec3 w=mu(u);if(mio(w))return c;vec4 a=vpA*vec4(w,1.);if(a.w<=0.)return c;vec2 v=(u-(a.xy/a.w*.5+.5))*kM;float l=length(v/pt);if(l<1.2)return c;v*=min(1.,.022/max(length(v),1e-5));float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),n=1.;
      for(int i=0;i<7;i++){vec2 k=u+v*((float(i)+j)/7.-.5);if(mio(mu(k)))continue;c+=min(texture2D(t,k).rgb,vec3(20.));n+=1.;}return c/n;}
    /* color de película: sombras frías, luces cálidas, contraste suave y tonos vivos sin quemar la piel */
    vec3 cine(vec3 c){float l=dot(c,vec3(.2126,.7152,.0722));vec3 s=mix(c,c*c*(3.-2.*c),.34);float m=max(s.r,max(s.g,s.b)),sa=m>0.?(m-min(s.r,min(s.g,s.b)))/m:0.;s=max(vec3(0.),mix(vec3(dot(s,vec3(.2126,.7152,.0722))),s,1.+.24*(1.-sa*.75)));float so2=1.-smoothstep(0.,.32,l),lu=smoothstep(.34,.95,l);s*=mix(vec3(1.),vec3(.975,1.,1.035),so2*.85);s*=mix(vec3(1.),vec3(1.045,1.004,.935),lu*.8);return clamp(s,0.,1.);}
    /* el sol de frente: velo, estrella de rayos finos y los reflejos de la lente */
    vec3 destello(){float v=texture2D(pu,vec2(.5)).g*so.z;if(v<=.01)return vec3(0.);vec2 as=vec2(pt.y/pt.x,1.),d=(u-so.xy)*as;float r=length(d),a=atan(d.y,d.x);vec3 s=sC*(.040*exp(-r*5.)+.010*exp(-r*1.8)+.05*exp(-r*19.)*(.55+.45*pow(abs(cos(a*3.+.4)),14.)));s+=sC*vec3(1.,.72,.5)*.030*exp(-abs(d.y)*150.)*exp(-abs(d.x)*3.2);
      vec2 e=vec2(.5)-so.xy;for(int i=0;i<5;i++){float f=float(i),k=.55+f*.42,ra=.018+.022*fract(f*1.7+.3);float g=length((u-(so.xy+e*2.*k*.62))*as);s+=sC*(f<1.5?vec3(.5,1.,.7):f<3.5?vec3(1.,.55,.35):vec3(.4,.6,1.))*.0055*(smoothstep(ra,ra*.82,g)*(.35+.65*smoothstep(ra*.4,ra,g)));}return s*v;}
    void main(){vec4 q=lee(u);if(kM>0.)q.rgb=estela(q.rgb);if(kR>0.){vec4 f=texture2D(rf,u);q.rgb=mix(q.rgb,f.rgb,f.a);}float o=mix(1.,texture2D(ao,u).r,kA);vec3 c=q.rgb*mix(vec3(o),vec3(1.),.12*vec3(1.,.8,.7));if(kC>.5){vec4 n=texture2D(ai,u);c=c*n.a+n.rgb;}c+=texture2D(bl,u).rgb*kB;if(kG>0.){c+=destello()*kG;c*=mix(1.,clamp(pow(.135/max(texture2D(pu,vec2(.5)).r,.002),.5),.66,1.7),kP);}vec2 d=u-.5;c*=1.-vi*smoothstep(.12,.62,dot(d,d)*1.5);if(kN>0.){float l=dot(c,vec3(.24,.68,.08));c=mix(c,l*vec3(.62,.86,1.42),kN*(1.-smoothstep(.01,.20,l)));}if(kS>0.){float l=dot(c,vec3(.3,.6,.1));c*=1.+kS*exp(-l*16.);}c=aces(c);if(kG>0.)c=mix(c,cine(c),kG);c=mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,c));c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;gl_FragColor=vec4(c,mix(1.,q.a,al));}`, { t: null, ao: null, bl: null, ai: null, kC: 0, kN: 0, kS: 0, nit: 0, pt: new T.Vector2(), ex: 1, kA: 1, kB: .35, vi: .32, al: 0, pu: null, rf: null, tZ: null, kP: 0, kG: 0, kR: 0, kM: 0, so: new T.Vector3(), sC: new T.Color(), iVP: new T.Matrix4(), vpA: new T.Matrix4(), yo: new T.Vector4(), ta: new T.Vector3() })
  /* Cuánta luz hay en la imagen y si se ve el sol: un solo punto que cambia despacio, como una pupila. */
  private mPup = pasa(`varying vec2 u;uniform sampler2D t,tZ,an;uniform float dt,ini;uniform vec3 so;
    void main(){float s=0.,w=0.;for(int i=0;i<10;i++)for(int j=0;j<8;j++){vec2 q=(vec2(float(i),float(j))+.5)/vec2(10.,8.);float k=1.-.55*length((q-vec2(.5,.45))*vec2(1.3,1.));vec3 c=min(texture2D(t,q).rgb,vec3(3.));float l=dot(c,vec3(.27,.67,.06));if(!(l>=0.))l=.1;s+=log(l+.004)*k;w+=k;}
      float v=0.;if(so.z>0.)for(int i=0;i<16;i++){float a=float(i)*2.4,r=sqrt(float(i)/16.)*.022;vec2 q=so.xy+vec2(cos(a)*r*.6,sin(a)*r);if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)continue;float l=dot(texture2D(t,q).rgb,vec3(.33));v+=step(1.,texture2D(tZ,q).r)*smoothstep(.9,3.,l)/16.;}
      vec2 p=vec2(exp(s/w),v),a=texture2D(an,vec2(.5)).rg;gl_FragColor=vec4(ini>.5?p:mix(a,p,1.-exp(-dt*vec2(p.x>a.x?2.6:1.3,14.))),0.,1.);}`, { t: null, tZ: null, an: null, dt: .016, ini: 1, so: new T.Vector3() })
  /* Reflejos de verdad en el suelo mojado: se sigue cada rayo por lo que hay en la imagen. */
  private mRef = pasa(`varying vec2 u;uniform sampler2D t;uniform mat4 pP,cW;uniform float moj,tm;uniform vec4 yo;uniform vec3 ta;${POS}${CHARCO}
    float lado(vec2 c,vec2 e,float z){float a=texture2D(tZ,c+e).r,b=texture2D(tZ,c+e*2.).r;return abs(2.*a-b-z);}
    void main(){gl_FragColor=vec4(0.);vec2 c=(floor(u/px+.25)+.5)*px;float z=texture2D(tZ,c).r;if(z>=1.)return;vec3 p=P(c);if(p.z<-140.)return;
      vec2 X=vec2(px.x,0.),Y=vec2(0.,px.y);vec3 dx=lado(c,X,z)<lado(c,-X,z)?P(c+X)-p:p-P(c-X),dy=lado(c,Y,z)<lado(c,-Y,z)?P(c+Y)-p:p-P(c-Y),n=normalize(cross(dx,dy)+vec3(0.,0.,1e-9)),nw=(cW*vec4(n,0.)).xyz;float su=smoothstep(.955,.985,nw.y);if(su<=0.)return;
      vec3 w=(cW*vec4(p,1.)).xyz;vec3 e=w-yo.xyz;float cs=cos(yo.w),sn=sin(yo.w);vec3 l=vec3(e.x*cs-e.z*sn,e.y,e.x*sn+e.z*cs);if(ta.x>0.&&all(lessThan(abs(l),ta))&&l.y>-ta.y+.32)return;
      float ch=charco(w.xz,moj),r1=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
      /* el agua de los charcos es un espejo; el resto, una película rugosa que alarga las luces */
      vec2 ri=(vec2(chN(w.xz*7.+tm*1.6),chN(w.xz*7.+19.-tm*1.3))-.5)*mix(.085,.018,ch)*(1.-.82*smoothstep(9.,55.,-p.z));vec3 N=normalize((vec4(normalize(vec3(ri.x,1.,ri.y)),0.)*cW).xyz),v=normalize(p),r=reflect(v,N);if(dot(r,n)<0.)r=reflect(r,n);
      float F=.03+.97*pow(1.-max(0.,dot(-v,N)),5.),fu=su*mix(.30*moj,1.,ch)*F;if(fu<.012)return;
      float s=.25,a=0.;vec3 col=vec3(0.);float sa=(.12+.03*-p.z)*(.6+.8*r1);
      for(int i=0;i<30;i++){vec3 q=p+r*sa;vec4 h=pP*vec4(q,1.);if(h.w<=0.)break;vec2 k=h.xy/h.w*.5+.5;if(k.x<0.||k.x>1.||k.y<0.||k.y>1.)break;float zz=texture2D(tZ,k).r;float dz=P(k).z-q.z;
        if(dz>0.&&dz<sa*.34+.35&&zz<1.){float a0=sa*.78,b0=sa;for(int j=0;j<5;j++){float m=(a0+b0)*.5;vec3 g=p+r*m;vec4 o=pP*vec4(g,1.);vec2 y=o.xy/o.w*.5+.5;if(P(y).z>g.z){b0=m;k=y;}else a0=m;}vec2 bo=smoothstep(vec2(0.),vec2(.09),k)*(1.-smoothstep(vec2(.91),vec2(1.),k));a=bo.x*bo.y;col=min(texture2D(t,k).rgb,vec3(14.));break;}
        sa*=1.255;}
      if(!(col.r+col.g+col.b>=0.))a=0.;gl_FragColor=vec4(col,a*fu*(1.-smoothstep(80.,140.,-p.z)));}`, { t: null, tZ: null, iP: new T.Matrix4(), pP: new T.Matrix4(), cW: new T.Matrix4(), px: new T.Vector2(), moj: 0, tm: 0, yo: new T.Vector4(), ta: new T.Vector3() })
  private pu: T.WebGLRenderTarget[] = []; private rf?: T.WebGLRenderTarget; private vista = 0; private vp0 = new T.Matrix4(); private vp1 = new T.Matrix4(); private hay0 = false; private v3 = new T.Vector3()
  /** Al cambiar de sitio de golpe, la pupila y la estela empiezan de cero. */
  corta() { this.hay0 = false; this.vista = 0 }
  constructor(muestras = 4) { const R = nuevo; this.rt = R(true, muestras); this.a = R(false, 0, T.UnsignedByteType); this.b = R(false, 0, T.UnsignedByteType); this.l1 = R(false); this.l2 = R(false); this.q = new T.Mesh(new T.PlaneGeometry(2, 2)); this.q.frustumCulled = false; this.esc.add(this.q) }
  /** Cuántas veces se mira cada borde para suavizarlo. */
  muestras(n: number) { if (this.rt.samples === n) return; this.rt.samples = n; this.rt.dispose(); this.w = 0 }
  /** Dónde se dibuja la escena, para preparar los sombreados antes de la primera imagen. */
  get destino() { return this.rt }
  private tira(r: T.WebGLRenderer, m: T.ShaderMaterial, a: T.WebGLRenderTarget | null) { this.q.material = m; r.setRenderTarget(a); r.render(this.esc, this.cam) }
  /** La exposición se adapta sola y se mira si el sol asoma. */
  private pupila(r: T.WebGLRenderer, cam: T.PerspectiveCamera, o: { dt?: number; sol?: T.Vector3; solC?: T.Color }, R: T.WebGLRenderTarget, Z = R.depthTexture!) {
    const F = this.mFin.uniforms
    if (!this.pu.length) for (let i = 0; i < 2; i++) this.pu.push(new T.WebGLRenderTarget(1, 1, { type: T.HalfFloatType, depthBuffer: false, minFilter: T.NearestFilter, magFilter: T.NearestFilter }))
    const N = this.mPup.uniforms, so = N.so.value as T.Vector3; so.set(0, 0, 0); if (o.sol) { this.v3.copy(o.sol).transformDirection(cam.matrixWorldInverse); if (this.v3.z < -.02) { const de = this.v3.z; this.v3.copy(o.sol).multiplyScalar(1e4).add(cam.position).project(cam); const x = this.v3.x * .5 + .5, y = this.v3.y * .5 + .5; if (x > -.25 && x < 1.25 && y > -.25 && y < 1.3) so.set(x, y, Math.min(1, -de * 1.4)) } }
    N.t.value = R.texture; N.tZ.value = Z; N.dt.value = Math.min(.2, o.dt ?? .016); N.ini.value = this.vista ? 0 : 1; const i = this.vista & 1; N.an.value = this.pu[1 - i].texture; this.tira(r, this.mPup, this.pu[i]); this.vista = i ? 2 : 1; F.pu.value = this.pu[i].texture; F.so.value.copy(so); if (o.solC) F.sC.value.copy(o.solC)
  }
  /* ---------- la ciudad quieta ---------- */
  private cA?: T.WebGLRenderTarget; private cB?: T.WebGLRenderTarget; private cM?: T.WebGLRenderTarget; private tC = 0
  private mCap = pasa('varying vec2 u;uniform sampler2D t;void main(){gl_FragColor=vec4(texture2D(t,u).rgb,1.);}', { t: null })
  private mJun = (() => { const m = pasa('varying vec2 u;uniform sampler2D a,b;uniform highp sampler2D z;uniform float f;void main(){vec3 c=texture2D(b,u).rgb;if(f<1.)c=mix(texture2D(a,u).rgb,c,f);gl_FragColor=vec4(c,1.);gl_FragDepth=texture2D(z,u).r;}', { a: null, b: null, z: null, f: 1 }); m.depthTest = m.depthWrite = true; m.depthFunc = T.AlwaysDepth; return m })()
  /** Guarda la escena que se acaba de dibujar. Con «cruza», la nueva entra poco a poco sobre la anterior: el mar y las nubes siguen vivos sin dibujarlos cada vez. */
  guarda(r: T.WebGLRenderer, cruza: boolean) {
    const n = () => { const t = new T.WebGLRenderTarget(this.w, this.h, { type: T.HalfFloatType, depthBuffer: false }); return t }; for (const k of ['cA', 'cB'] as const) { this[k] ??= n(); if (this[k]!.width !== this.w || this[k]!.height !== this.h) { this[k]!.setSize(this.w, this.h); cruza = false } }
    [this.cA, this.cB] = [this.cB, this.cA]; this.mCap.uniforms.t.value = this.R.texture; this.tira(r, this.mCap, this.cB!); this.tC = cruza ? 0 : 1
  }
  /** La imagen guardada con lo que se mueve encima: una fracción de lo que cuesta la escena entera. */
  compone(r: T.WebGLRenderer, cam: T.PerspectiveCamera, dt: number, encima: () => void, o: { sol?: T.Vector3; solC?: T.Color }) {
    const M = this.cM ??= new T.WebGLRenderTarget(this.w, this.h, { type: T.HalfFloatType, depthBuffer: true }), J = this.mJun.uniforms, F = this.mFin.uniforms, tm = r.toneMapping, au = r.autoClear, sa = r.shadowMap.autoUpdate; if (M.width !== this.w || M.height !== this.h) M.setSize(this.w, this.h)
    this.tC = Math.min(1, this.tC + dt / 2.5); r.toneMapping = T.NoToneMapping; r.autoClear = false; r.shadowMap.autoUpdate = false; J.a.value = this.cA!.texture; J.b.value = this.cB!.texture; J.z.value = this.R.depthTexture; J.f.value = this.tC; this.tira(r, this.mJun, M); encima()
    if (F.kG.value) this.pupila(r, cam, { dt, ...o }, M, this.R.depthTexture!); F.t.value = M.texture; this.tira(r, this.mFin, null); r.toneMapping = tm; r.autoClear = au; r.shadowMap.autoUpdate = sa
  }
  render(r: T.WebGLRenderer, esc: T.Scene, cam: T.PerspectiveCamera, o: { ex?: number; ao?: number; radio?: number; brillo?: number; vi?: number; alfa?: boolean; /** De noche el ojo ve en azulado lo que apenas tiene luz. */ noche?: number; /** Dentro del coche la vista se acostumbra a la penumbra. */ umbra?: number; /** Luz que se ve en el aire: recibe la profundidad y devuelve una imagen con lo que suma y lo que tapa. */ aire?: (Z: T.Texture, w: number, h: number) => T.Texture; blanco?: number; /** De 0 a 1: color de cine, pupila y destello del sol. */ cine?: number; dt?: number; sol?: T.Vector3; solC?: T.Color; /** Agua en el suelo. */ mojado?: number; /** Estela al moverse. */ mueve?: number; yo?: T.Vector4; talla?: T.Vector3; /** En movimiento: sin suavizado de bordes. */ ligera?: boolean; /** Lo deja preparado sin enseñarlo. */ callado?: boolean } = {}) {
    const s = r.getDrawingBufferSize(new T.Vector2()), es = o.alfa ? 1 : Acabado.escala; s.x = Math.round(s.x * es); s.y = Math.round(s.y * es); if (s.x !== this.w || s.y !== this.h) { this.w = s.x; this.h = s.y; const m = Math.ceil(s.x / 2), n = Math.ceil(s.y / 2); this.a.setSize(m, n); this.b.setSize(m, n); this.l1.setSize(m >> 1, n >> 1); this.l2.setSize(m >> 1, n >> 1) }
    if (o.ligera && !this.rtM) this.rtM = nuevo(true); const R = this.R = o.ligera ? this.rtM! : this.rt; if (R.width !== s.x || R.height !== s.y) R.setSize(s.x, s.y)
    const tm = r.toneMapping, au = r.autoClear; r.toneMapping = T.NoToneMapping; r.setRenderTarget(R); r.clear(); r.render(esc, cam); r.shadowMap.autoUpdate = false
    const Z = R.depthTexture, iP = cam.projectionMatrixInverse, A = this.mAO.uniforms, D = this.mDif.uniforms, G = this.mGau.uniforms, F = this.mFin.uniforms
    A.tZ.value = D.tZ.value = Z; A.iP.value.copy(iP); D.iP.value.copy(iP); A.pP.value.copy(cam.projectionMatrix); A.px.value.set(1 / this.w, 1 / this.h); D.px.value.copy(A.px.value); A.R.value = o.radio ?? .55; this.tira(r, this.mAO, this.a)
    D.t.value = this.a.texture; D.e.value.set(2 / this.w, 0); this.tira(r, this.mDif, this.b); D.t.value = this.b.texture; D.e.value.set(0, 2 / this.h); this.tira(r, this.mDif, this.a)
    const ai = o.aire?.(Z!, this.w, this.h) ?? null; F.ai.value = ai; F.kC.value = ai ? 1 : 0;
    this.mBri.uniforms.t.value = R.texture; this.tira(r, this.mBri, this.l1); G.t.value = this.l1.texture; G.e.value.set(5 / this.w, 0); this.tira(r, this.mGau, this.l2); G.t.value = this.l2.texture; G.e.value.set(0, 5 / this.h); this.tira(r, this.mGau, this.l1)
    const ci = o.alfa ? 0 : o.cine ?? 0; F.kG.value = ci; F.kP.value = ci ? 1 - (o.noche ?? 0) * .9 : 0; F.tZ.value = Z
    if (ci) this.pupila(r, cam, o, R)
    /* reflejos del suelo mojado, a media resolución */
    const mo = o.alfa ? 0 : o.mojado ?? 0; F.kR.value = mo > .02 ? 1 : 0; if (o.yo) F.yo.value.copy(o.yo); if (o.talla) F.ta.value.copy(o.talla)
    if (mo > .02) { const w = Math.ceil(this.w / 2), h = Math.ceil(this.h / 2); this.rf ??= new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, depthBuffer: false }); if (this.rf.width !== w || this.rf.height !== h) this.rf.setSize(w, h); const K = this.mRef.uniforms; K.t.value = R.texture; K.tZ.value = Z; K.iP.value.copy(iP); K.pP.value.copy(cam.projectionMatrix); K.cW.value.copy(cam.matrixWorld); K.px.value.copy(A.px.value); K.moj.value = mo; K.tm.value = performance.now() / 1000 % 1000; K.yo.value.copy(F.yo.value); K.ta.value.copy(F.ta.value); this.tira(r, this.mRef, this.rf); F.rf.value = this.rf.texture }
    /* estela: la cámara de esta imagen y la de la anterior */
    this.vp1.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); const mv = o.alfa ? 0 : o.mueve ?? 0, dtm = o.dt ?? .016; F.kM.value = mv && this.hay0 && dtm > .001 && dtm < .12 ? mv * Math.min(1, .0125 / dtm) : 0; F.vpA.value.copy(this.vp0); F.iVP.value.copy(this.vp1).invert(); if (!o.alfa) { this.vp0.copy(this.vp1); this.hay0 = !!mv }
    F.t.value = R.texture; F.ao.value = this.a.texture; F.bl.value = this.l1.texture; F.ex.value = o.ex ?? 1; F.kA.value = o.ao ?? 1; F.kB.value = o.brillo ?? .3; F.vi.value = o.vi ?? .3; F.al.value = o.alfa ? 1 : 0; F.kN.value = o.noche ?? 0; F.kS.value = o.umbra ?? 0; F.nit.value = o.alfa ? 0 : es < .99 ? 1 : .45; F.pt.value.set(1 / this.w, 1 / this.h); if (!o.callado) this.tira(r, this.mFin, null); r.toneMapping = tm; r.autoClear = au; r.shadowMap.autoUpdate = true
  }
}
