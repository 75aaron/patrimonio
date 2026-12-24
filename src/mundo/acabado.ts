// El revelado de la imagen: sombras de contacto, destello suave, tono de película y un leve viñeteado.
import * as T from 'three'
const VS = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}'
const pasa = (fs: string, un: Record<string, any>) => new T.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms: Object.fromEntries(Object.entries(un).map(([k, v]) => [k, { value: v }])), depthTest: false, depthWrite: false, toneMapped: false })
const POS = `uniform sampler2D tZ;uniform mat4 iP;uniform vec2 px;vec3 P(vec2 q){q=(floor(q/px+.25)+.5)*px;vec4 v=iP*vec4(vec3(q,texture2D(tZ,q).r)*2.-1.,1.);return v.xyz/v.w;}`
export class Acabado {
  private rt: T.WebGLRenderTarget; private a: T.WebGLRenderTarget; private b: T.WebGLRenderTarget; private l1: T.WebGLRenderTarget; private l2: T.WebGLRenderTarget; private esc = new T.Scene(); private cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); private q: T.Mesh; private w = 0; private h = 0
  private mAO = pasa(`varying vec2 u;uniform mat4 pP;uniform float R;${POS}
    float az(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
    float lado(vec2 c,vec2 e,float z){float a=texture2D(tZ,c+e).r,b=texture2D(tZ,c+e*2.).r;return abs(2.*a-b-z);}
    void main(){vec2 c=(floor(u/px+.25)+.5)*px;float z=texture2D(tZ,c).r;if(z>=1.){gl_FragColor=vec4(1.);return;}vec3 p=P(c);vec2 X=vec2(px.x,0.),Y=vec2(0.,px.y);vec3 dx=lado(c,X,z)<lado(c,-X,z)?P(c+X)-p:p-P(c-X),dy=lado(c,Y,z)<lado(c,-Y,z)?P(c+Y)-p:p-P(c-Y),n=normalize(cross(dx,dy));
      float s=0.,g=az(gl_FragCoord.xy)*6.2831,rr=R*pP[1][1]*.5/-p.z;for(int i=0;i<16;i++){float k=(float(i)+.5)/16.,an=float(i)*2.39996+g;vec2 o=vec2(cos(an),sin(an))*rr*k*vec2(px.x/px.y,1.);vec3 v=P(c+o)-p;float d=dot(v,v);s+=max(0.,dot(v,n)-.004*-p.z)/(d+.004)*max(0.,1.-d/(R*R));}
      gl_FragColor=vec4(vec3(pow(clamp(1.-s*.34*R*.9,0.,1.),1.25)),1.);}`, { tZ: null, iP: new T.Matrix4(), pP: new T.Matrix4(), px: new T.Vector2(), R: .55 })
  private mDif = pasa(`varying vec2 u;uniform sampler2D t;uniform vec2 e;${POS}void main(){float z=P(u).z,s=0.,w=0.;for(int i=-4;i<=4;i++){vec2 q=u+e*float(i);float k=exp(-float(i*i)*.09)*max(0.,1.-abs(P(q).z-z)*6.);s+=texture2D(t,q).r*k;w+=k;}gl_FragColor=vec4(vec3(s/max(w,.001)),1.);}`, { t: null, e: new T.Vector2(), tZ: null, iP: new T.Matrix4(), px: new T.Vector2() })
  private mBri = pasa(`varying vec2 u;uniform sampler2D t;void main(){vec3 c=min(texture2D(t,u).rgb,vec3(12.));float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(1.,2.6,l),1.);}`, { t: null })
  private mGau = pasa(`varying vec2 u;uniform sampler2D t;uniform vec2 e;void main(){vec3 s=vec3(0.);float w=0.;for(int i=-9;i<=9;i++){float k=exp(-float(i*i)*.026);s+=texture2D(t,u+e*float(i)).rgb*k;w+=k;}gl_FragColor=vec4(s/w,1.);}`, { t: null, e: new T.Vector2() })
  private mFin = pasa(`varying vec2 u;uniform sampler2D t,ao,bl;uniform float ex,kA,kB,vi,al;
    vec3 rrt(vec3 v){return(v*(v+.0245786)-.000090537)/(v*(.983729*v+.4329510)+.238081);}
    vec3 aces(vec3 c){const mat3 A=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777),B=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);return clamp(B*rrt(A*(c*ex/.6)),0.,1.);}
    void main(){vec4 q=texture2D(t,u);float o=mix(1.,texture2D(ao,u).r,kA);vec3 c=q.rgb*mix(vec3(o),vec3(1.),.12*vec3(1.,.8,.7))+texture2D(bl,u).rgb*kB;vec2 d=u-.5;c*=1.-vi*smoothstep(.12,.62,dot(d,d)*1.5);c=aces(c);c=mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,c));c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;gl_FragColor=vec4(c,mix(1.,q.a,al));}`, { t: null, ao: null, bl: null, ex: 1, kA: 1, kB: .35, vi: .32, al: 0 })
  constructor(muestras = 4) { const R = (z: boolean, s = 0, tipo: T.TextureDataType = T.HalfFloatType) => { const r = new T.WebGLRenderTarget(4, 4, { type: tipo, samples: s, depthBuffer: z }); if (z) { r.stencilBuffer = true; const d = new T.DepthTexture(4, 4, T.UnsignedInt248Type); d.format = T.DepthStencilFormat; r.depthTexture = d } return r }; this.rt = R(true, muestras); this.a = R(false, 0, T.UnsignedByteType); this.b = R(false, 0, T.UnsignedByteType); this.l1 = R(false); this.l2 = R(false); this.q = new T.Mesh(new T.PlaneGeometry(2, 2)); this.q.frustumCulled = false; this.esc.add(this.q) }
  private tira(r: T.WebGLRenderer, m: T.ShaderMaterial, a: T.WebGLRenderTarget | null) { this.q.material = m; r.setRenderTarget(a); r.render(this.esc, this.cam) }
  render(r: T.WebGLRenderer, esc: T.Scene, cam: T.PerspectiveCamera, o: { ex?: number; ao?: number; radio?: number; brillo?: number; vi?: number; alfa?: boolean } = {}) {
    const s = r.getDrawingBufferSize(new T.Vector2()); if (s.x !== this.w || s.y !== this.h) { this.w = s.x; this.h = s.y; this.rt.setSize(s.x, s.y); const m = Math.ceil(s.x / 2), n = Math.ceil(s.y / 2); this.a.setSize(m, n); this.b.setSize(m, n); this.l1.setSize(m >> 1, n >> 1); this.l2.setSize(m >> 1, n >> 1) }
    const tm = r.toneMapping, au = r.autoClear; r.toneMapping = T.NoToneMapping; r.setRenderTarget(this.rt); r.clear(); r.render(esc, cam); r.shadowMap.autoUpdate = false
    const Z = this.rt.depthTexture, iP = cam.projectionMatrixInverse, A = this.mAO.uniforms, D = this.mDif.uniforms, G = this.mGau.uniforms, F = this.mFin.uniforms
    A.tZ.value = D.tZ.value = Z; A.iP.value.copy(iP); D.iP.value.copy(iP); A.pP.value.copy(cam.projectionMatrix); A.px.value.set(1 / this.w, 1 / this.h); D.px.value.copy(A.px.value); A.R.value = o.radio ?? .55; this.tira(r, this.mAO, this.a)
    D.t.value = this.a.texture; D.e.value.set(2 / this.w, 0); this.tira(r, this.mDif, this.b); D.t.value = this.b.texture; D.e.value.set(0, 2 / this.h); this.tira(r, this.mDif, this.a)
    this.mBri.uniforms.t.value = this.rt.texture; this.tira(r, this.mBri, this.l1); G.t.value = this.l1.texture; G.e.value.set(5 / this.w, 0); this.tira(r, this.mGau, this.l2); G.t.value = this.l2.texture; G.e.value.set(0, 5 / this.h); this.tira(r, this.mGau, this.l1)
    F.t.value = this.rt.texture; F.ao.value = this.a.texture; F.bl.value = this.l1.texture; F.ex.value = o.ex ?? 1; F.kA.value = o.ao ?? 1; F.kB.value = o.brillo ?? .3; F.vi.value = o.vi ?? .3; F.al.value = o.alfa ? 1 : 0; this.tira(r, this.mFin, null); r.toneMapping = tm; r.autoClear = au; r.shadowMap.autoUpdate = true
  }
}
