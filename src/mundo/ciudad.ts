import * as T from 'three'
import { U } from './ambiente.ts'
import { RUTA } from '../ruta.ts'
const R = 6600, NG = 257
let alt: Float32Array
/** Altura del terreno en metros. x hacia el este, y hacia el norte. */
export function terreno(x: number, y: number) { const u = Math.min(NG - 1.001, Math.max(0, (x + R) / (2 * R) * (NG - 1))), v = Math.min(NG - 1.001, Math.max(0, (R - y) / (2 * R) * (NG - 1))), i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * NG + i; return (alt[k] * (1 - a) + alt[k + 1] * a) * (1 - b) + (alt[k + NG] * (1 - a) + alt[k + NG + 1] * a) * b }
/** La altura exacta de la malla del suelo, triángulo a triángulo: lo que se apoya en él ni flota ni se hunde. */
export function piso(x: number, y: number) { const u = Math.min(NG - 1.001, Math.max(0, (x + R) / (2 * R) * (NG - 1))), v = Math.min(NG - 1.001, Math.max(0, (R - y) / (2 * R) * (NG - 1))), i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * NG + i, A = alt[k], D = alt[k + 1], B = alt[k + NG], C = alt[k + NG + 1]; return a + b <= 1 ? A + (D - A) * a + (B - A) * b : C + (B - C) * (1 - a) + (D - C) * (1 - b) }
const RUIDO = `float h21(vec2 p){p=fract(p*vec2(234.34,435.345));p+=dot(p,p+34.23);return fract(p.x*p.y);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
vec3 tono(vec3 c,float s,float k){float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,s);return c*mix(vec3(1.),vec3(1.07,1.,.9),k);}`
function matEdificio() {
  const m = new T.MeshLambertMaterial({ flatShading: true })
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uNoche: U.noche, uSat: U.sat, uCalor: U.calor, uCielo: U.cielo, uHor: U.horizonte, uSol: U.sol, uSolC: U.solC })
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 dat;attribute vec2 cen;varying vec3 vR;varying vec4 vD;varying vec2 vC;varying vec3 vW;')
      .replace('#include <beginnormal_vertex>', 'vec3 objectNormal=vec3(0.,1.,0.);')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvR=vec3(position.x-cen.x,position.y,position.z-cen.y)*.25;vD=dat;vC=cen;vW=position*.25;')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uNoche,uSat,uCalor;uniform vec3 uCielo,uHor,uSol,uSolC;varying vec3 vR;varying vec4 vD;varying vec2 vC;varying vec3 vW;vec3 gLuz;float gEsp;\n' + RUIDO)
      .replace('#include <color_fragment>', `
vec3 nn=normalize(cross(dFdx(vR),dFdy(vR)));float sem=vD.x*255.,alto=vD.y*255.,hb=vD.z*255.;float s1=h21(vC*.013+sem),s2=h21(vC*.027+3.1),s3=h21(vC*.041+7.7);gLuz=vec3(0.);gEsp=0.;vec3 c;
float dist=length(vViewPosition);
if(nn.y>.35){
  vec3 tej=mix(vec3(.42,.25,.18),vec3(.55,.39,.30),s2),gris=mix(vec3(.44,.43,.41),vec3(.66,.65,.62),s2*s2);
  c=alto>34.?mix(gris,vec3(.36,.37,.39),s1):s1<.52?tej:gris; float g=vn(vW.xz*.55)*.5+vn(vW.xz*2.3)*.5;c*=.86+.26*g;
  if(nn.y<.97)c=mix(vec3(.50,.25,.16),vec3(.60,.33,.22),s2)*(.88+.2*fract(vW.y*1.6));
}else{
  vec2 t=normalize(vec2(-nn.z,nn.x));float u=dot(vR.xz,t),y=hb;bool torre=alto>38.&&s1>.32&&sem>1.5;
  vec3 pal=s1<.18?vec3(.80,.69,.52):s1<.34?vec3(.83,.76,.64):s1<.48?vec3(.74,.60,.48):s1<.60?vec3(.72,.73,.70):s1<.72?vec3(.80,.62,.52):s1<.84?vec3(.86,.83,.77):s1<.93?vec3(.62,.67,.62):vec3(.60,.42,.33);
  c=pal*(.92+.16*s2)*(.93+.12*vn(vec2(u*.35,y*.22)+sem));
  float an=torre?1.6:mix(2.5,3.3,s2),pl=torre?3.5:mix(3.0,3.7,s3);vec2 q=vec2(u/an+s3*7.,y/pl),ce=floor(q),f=fract(q);vec2 fw=fwidth(vec2(u/an,y/pl));float det=1.-smoothstep(.22,.75,max(fw.x,fw.y));
  float hh=h21(ce+vC*.11),bajo=1.-step(1.,q.y);vec2 a=torre?vec2(.06,.10):vec2(.29,.16),b=torre?vec2(.94,.93):vec2(.71,.82);if(bajo>.5&&!torre){a=vec2(.1,.02);b=vec2(.9,.80);}
  vec2 e=max(fw*.75,.001);float ven=smoothstep(a.x-e.x,a.x+e.x,f.x)*(1.-smoothstep(b.x-e.x,b.x+e.x,f.x))*smoothstep(a.y-e.y,a.y+e.y,f.y)*(1.-smoothstep(b.y-e.y,b.y+e.y,f.y));
  float area=(b.x-a.x)*(b.y-a.y);ven=mix(area,ven,det);ven*=step(y,alto-.9);
  vec3 V=normalize(vViewPosition),refl=mix(uHor,uCielo,.45+.4*hh);vec3 vid=mix(vec3(.10,.12,.14),refl*.8,torre?.5:.24+.22*hh);
  if(!torre&&bajo<.5){float baja=step(.62,fract(hh*7.3))*step(mix(b.y,a.y,fract(hh*3.7)*.95),f.y);vec3 per=s2<.4?vec3(.24,.35,.27):s2<.75?vec3(.46,.32,.22):vec3(.78,.75,.69);vid=mix(vid,per*(.8+.25*step(.5,fract(f.y*pl*7.))*det),baja*det);}
  if(torre)c=mix(c*vec3(.66,.69,.72),vec3(.5,.55,.6),.55);
  if(sem<1.5){c=vec3(.66,.58,.47)*(.8+.35*vn(vec2(u*.5,y*.16)));float st=smoothstep(.36,.42,fract(u/3.2))*(1.-smoothstep(.58,.64,fract(u/3.2)))*smoothstep(.15,.25,fract(y/9.))*(1.-smoothstep(.75,.9,fract(y/9.)));vid=vec3(.13,.12,.11);ven=st*.8*det;}
  c=mix(c,vid,ven);
  if(!torre&&sem>1.5&&s3>.34&&y>pl){float bal=smoothstep(.0,.02,f.y)*(1.-smoothstep(.26,.30,f.y))*step(.16,f.x)*step(f.x,.84);c=mix(c,vec3(.13,.13,.14),bal*.62*det);float som=(1.-smoothstep(.0,.05,f.y))*step(.14,f.x)*step(f.x,.86);c=mix(c,c*1.18,som*det*.6);}
  float cor=smoothstep(alto-1.0,alto-.8,y)*(1.-smoothstep(alto-.25,alto,y));c*=1.+.12*cor*det;
  float lit=step(.50+.18*sin(sem),fract(hh*13.7));vec3 lz=mix(vec3(1.,.47,.15),vec3(1.,.70,.38),fract(hh*5.1));if(torre)lz=mix(lz,vec3(.72,.82,1.),.35)*.6;
  gLuz=lz*mix(area*.3,ven*lit,det)*uNoche*(bajo>.5?1.1:.62);if(sem<1.5)gLuz=vec3(1.,.72,.42)*uNoche*(.05+.2*exp(-y*.018))*(1.-ven);
  c*=mix(.58,1.,smoothstep(0.,15.,y+1.5));
}
diffuseColor.rgb=tono(c,uSat*.96,uCalor);`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=gLuz;')
  }
  return m
}
/** Lo que pesan los archivos de la ciudad, para enseñar cuánto falta mientras bajan por internet. */
const PESO = 6.75e6
export async function cargaCiudad(esc: T.Scene, av: (k: number, t: string) => void, ligero = false) {
  let baj = 0, ult = 0; const t0 = performance.now()
  const f = async (n: string) => {
    const r = await fetch(RUTA + 'ciudad/' + n); if (!r.ok) throw new Error(n); if (!r.body) return r.blob(); const l = r.body.getReader(), p: BlobPart[] = []
    for (; ;) { const { done, value } = await l.read(); if (done) break; p.push(value); baj += value.length; const t = performance.now(); if (t - ult > 90) { ult = t; av(.03 + .47 * Math.min(1, baj / PESO), t - t0 > 700 ? 'Descargando la ciudad' : 'Levantando el relieve') } } return new Blob(p)
  }, b = async (n: string) => (await f(n)).arrayBuffer()
  const im = async (n: string, srgb: boolean) => { const u = URL.createObjectURL(await f(n)); try { const t = await new T.TextureLoader().loadAsync(u); if (srgb) t.colorSpace = T.SRGBColorSpace; t.anisotropy = ligero ? 4 : 8; return t } finally { URL.revokeObjectURL(u) } }
  /** En el móvil, lo que ya está en la gráfica no se guarda también en memoria. */
  const suelta = (g: T.BufferGeometry) => { if (ligero) for (const a of [...Object.values(g.attributes), g.index!] as T.BufferAttribute[]) a.onUpload(function (this: any) { this.array = null }) }
  av(.03, 'Levantando el relieve')
  const [rel, sue, mar, arb, via, edi] = await Promise.all([b('relieve.bin'), im('suelo.jpg', true), im('mar.png', false), b('arboles.bin'), b('vias.bin'), b('edificios.bin')])
  const ri = new Int16Array(rel); alt = new Float32Array(NG * NG); for (let i = 0; i < alt.length; i++) alt[i] = Math.max(-.6, ri[i] / 10)
  // terreno
  const g = new T.PlaneGeometry(2 * R, 2 * R, NG - 1, NG - 1); g.rotateX(-Math.PI / 2); const gp = g.attributes.position as T.BufferAttribute; for (let i = 0; i < alt.length; i++) gp.setY(i, alt[i]); g.computeVertexNormals()
  const ms = new T.MeshLambertMaterial({ map: sue }); ms.onBeforeCompile = s => { Object.assign(s.uniforms, { uMar: { value: mar }, uSat: U.sat, uCalor: U.calor, uNoche: U.noche, uCielo: U.cielo, uHor: U.horizonte, uSol: U.sol, uSolC: U.solC, uT: U.tiempo, uPie: U.pie })
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=position;')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uMar;uniform float uSat,uCalor,uNoche,uT,uPie;uniform vec3 uCielo,uHor,uSol,uSolC;varying vec3 vW;vec3 gLuz;\n' + RUIDO)
      .replace('#include <map_fragment>', `#include <map_fragment>
float mr=texture2D(uMar,vMapUv).r;float ag=smoothstep(.42,.58,mr);vec3 base=diffuseColor.rgb;float gn=vn(vW.xz*.9)*.5+vn(vW.xz*3.1)*.5;float cer=1.-smoothstep(500.,2200.,length(vViewPosition));base*=.94+.14*(gn-.5)*cer+.06;base*=.92+.16*vn(vW.xz*.012);
float cr=max(base.r,max(base.g,base.b))-min(base.r,min(base.g,base.b)),lu=dot(base,vec3(.333));float asf=(1.-smoothstep(.05,.13,cr))*smoothstep(.12,.2,lu);base=mix(base,mix(vec3(.17,.175,.18),vec3(.34,.33,.31),smoothstep(.36,.62,lu))*(.85+.3*vn(vW.xz*.31)),asf);if(cr>.05)base*=.82;gLuz=vec3(1.,.5,.18)*uNoche*asf*(1.-ag)*(.02+.085*(1.-smoothstep(.36,.62,lu)))*(.7+.6*vn(vW.xz*.045));
if(uPie>.5&&ag<.5){float D=length(vViewPosition),k=1.-smoothstep(70.,260.,D),verde=smoothstep(.0,.05,base.g-max(base.r,base.b)*.985);vec2 q=vW.xz*2.5;vec2 e=abs(fract(q)-.5);float j=smoothstep(.46,.495,max(e.x,e.y))*(1.-smoothstep(10.,40.,D));vec3 losa=vec3(.35,.338,.318)*(.86+.12*h21(floor(q))+.16*vn(vW.xz*.4))*(1.-.3*j),hier=mix(vec3(.17,.21,.09),vec3(.29,.31,.15),vn(vW.xz*.7))*(.72+.5*vn(vW.xz*9.)*(1.-smoothstep(12.,50.,D))+.2*vn(vW.xz*2.3));base=mix(base,mix(losa,hier,verde),k*(.92));gLuz*=1.-k*.8;}
diffuseColor.rgb=tono(base,uSat,uCalor);`)
      .replace('#include <opaque_fragment>', `
{vec3 V=normalize(cameraPosition-vW);float d=length(vViewPosition);vec2 p=vW.xz;float a=vn(p*.06+uT*.25)+vn(p*.17-uT*.32)*.6+vn(p*.52+uT*.5)*.3*(1.-smoothstep(600.,3000.,d));float a2=vn(p*.06+7.7+uT*.22)+vn(p*.17+3.3+uT*.3)*.6;vec3 N=normalize(vec3((a-.95)*.10,1.,(a2-.8)*.10));float fr=.03+.97*pow(1.-max(dot(N,V),0.),5.);vec3 hon=mix(vec3(.035,.13,.17),vec3(.06,.24,.27),1.-smoothstep(.5,1.,mr))*(.35+.65*max(uSol.y,.1))*1.5;vec3 re=mix(uHor,uCielo,.4);vec3 H=normalize(V+uSol);float sp=pow(max(dot(N,H),0.),240.);vec3 w=mix(hon,re,min(fr,.75))+uSolC*sp*.55;outgoingLight=mix(outgoingLight,w,ag);outgoingLight+=gLuz;}
#include <opaque_fragment>`).replace('uniform vec3 diffuse;', 'uniform vec3 diffuse;') }
  const suelo = new T.Mesh(g, ms); suelo.receiveShadow = true; esc.add(suelo)
  // más allá del mapa: tierra y mar que se pierden en la bruma
  const lejos = new T.Mesh(new T.PlaneGeometry(90000, 90000).rotateX(-Math.PI / 2), new T.ShaderMaterial({ fog: true, uniforms: T.UniformsUtils.merge([T.UniformsLib.fog]), vertexShader: 'varying vec3 vW;\n#include <fog_pars_vertex>\nvoid main(){vW=position;vec4 mvPosition=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}', fragmentShader: `uniform vec3 uCielo,uHor;varying vec3 vW;\n#include <common>\n#include <fog_pars_fragment>\nvoid main(){vec2 p=vec2(vW.x,-vW.z)-vec2(6600.,3680.);float s=p.x*10280.-p.y*7993.;vec3 c=mix(vec3(.30,.31,.25),mix(vec3(.05,.17,.21),uCielo,.3),smoothstep(-2.e5,2.e5,s));gl_FragColor=vec4(c,1.);\n#include <fog_fragment>\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` })); (lejos.material as T.ShaderMaterial).uniforms.uCielo = U.cielo; (lejos.material as T.ShaderMaterial).uniforms.uHor = U.horizonte; lejos.position.y = -9; esc.add(lejos)
  // edificios
  const dv = new DataView(edi), u8 = new Uint8Array(edi), nc = dv.getUint16(0, true), mat = matEdificio(), celdas: T.Mesh[] = []; let o = 2
  for (let c = 0; c < nc; c++) {
    const nb = dv.getUint16(o, true), np = dv.getUint32(o + 2, true), nt = dv.getUint32(o + 6, true); o += 10
    const cap = np * 2 + nb * 26, pos = new Int16Array(cap * 4), dat = new Uint8Array(cap * 4), cen = new Int16Array(cap * 2), ix = new Uint32Array(np * 6 + nt + nb * 160); let v = 0, k = 0
    const pon = (x: number, y: number, z: number, s: number, al: number, h: number, cx: number, cz: number) => { pos[v * 4] = x; pos[v * 4 + 1] = Math.round(y * 4); pos[v * 4 + 2] = z; dat[v * 4] = s; dat[v * 4 + 1] = al; dat[v * 4 + 2] = Math.max(0, Math.min(255, h)); cen[v * 2] = cx; cen[v * 2 + 1] = cz; return v++ }
    for (let b = 0; b < nb; b++) {
      const n = u8[o], tr = u8[o + 1], fl = u8[o + 2], rh = u8[o + 3] / 2; let H = dv.getUint16(o + 4, true) / 10; const mn = dv.getUint16(o + 6, true) / 10; if (H > 400) H = 14; o += 8; const p0 = o; o += n * 4; let cx = 0, cy = 0; for (let i = 0; i < n; i++) { cx += dv.getInt16(p0 + i * 4, true); cy += dv.getInt16(p0 + i * 4 + 2, true) } cx = Math.round(cx / n); cy = Math.round(cy / n)
      const base = terreno(cx / 4, cy / 4), mon = Math.hypot(cx / 4 - 778, cy / 4 - 1287) < 75 || Math.hypot(cx / 4 + 4240, cy / 4 - 2800) < 40, s = mon ? 1 : (Math.abs(cx * 73 + cy * 151) % 250) + 3, sh = fl & 3, tec = sh ? Math.min(H - mn - .5, rh || (sh === 2 ? 8 : 5)) : 0, top = base + H - tec, bot = mn > 0 ? base + mn : base - 5, al = Math.min(255, Math.round(H)), ini = v
      for (let i = 0; i < n; i++) { const x = dv.getInt16(p0 + i * 4, true), z = -dv.getInt16(p0 + i * 4 + 2, true); pon(x, bot, z, s, al, bot - base, cx, -cy); pon(x, top, z, s, al, H - tec, cx, -cy) }
      for (let i = 0; i < n; i++) { const a = ini + i * 2, d = ini + (i + 1) % n * 2; ix[k++] = a; ix[k++] = d; ix[k++] = a + 1; ix[k++] = d; ix[k++] = d + 1; ix[k++] = a + 1 }
      if (!sh || n > 24) { for (let i = 0; i < tr; i++) { ix[k++] = ini + u8[o + i * 3] * 2 + 1; ix[k++] = ini + u8[o + i * 3 + 1] * 2 + 1; ix[k++] = ini + u8[o + i * 3 + 2] * 2 + 1 } }
      else { const ap = pon(cx, base + H, -cy, s, al, H, cx, -cy); for (let i = 0; i < n; i++) { ix[k++] = ini + i * 2 + 1; ix[k++] = ini + (i + 1) % n * 2 + 1; ix[k++] = ap } }
      o += tr * 3
    }
    const G = new T.BufferGeometry(); G.setAttribute('position', new T.BufferAttribute(pos.slice(0, v * 4), 4)); G.setAttribute('dat', new T.BufferAttribute(dat.slice(0, v * 4), 4, true)); G.setAttribute('cen', new T.BufferAttribute(cen.slice(0, v * 2), 2)); G.setIndex(new T.BufferAttribute(v < 65535 ? new Uint16Array(ix.subarray(0, k)) : ix.slice(0, k), 1))
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9, y1 = 0; for (let i = 0; i < v; i++) { const x = pos[i * 4], y = pos[i * 4 + 1], z = pos[i * 4 + 2]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (z < z0) z0 = z; if (z > z1) z1 = z; if (y > y1) y1 = y }
    G.boundingBox = new T.Box3(new T.Vector3(x0, 0, z0), new T.Vector3(x1, y1, z1)); G.boundingSphere = G.boundingBox.getBoundingSphere(new T.Sphere())
    suelta(G); const M = new T.Mesh(G, mat); M.scale.setScalar(.25); M.castShadow = M.receiveShadow = true; M.matrixAutoUpdate = false; M.updateMatrix(); esc.add(M); celdas.push(M)
    if (c % 6 === 0) { av(.5 + .45 * c / nc, 'Levantando 88.854 edificios'); await new Promise(r => setTimeout(r)) }
  }
  // árboles, por zonas para no dibujar los que no se ven
  const at = new Int16Array(arb), zonas = new Map<number, number[]>(); for (let i = 0; i < at.length; i += 2) { const k = Math.floor((at[i] / 4 + R) / 1650) * 10 + Math.floor((at[i + 1] / 4 + R) / 1650); (zonas.get(k) ?? zonas.set(k, []).get(k)!).push(i) }
  const copa = new T.IcosahedronGeometry(1, 0), mc = new T.MeshLambertMaterial({ flatShading: true }), arboles: T.InstancedMesh[] = [], mm = new T.Matrix4(), q = new T.Quaternion(), col = new T.Color(); mc.onBeforeCompile = s => { s.uniforms.uSat = U.sat; s.uniforms.uCalor = U.calor; s.uniforms.uArbol = U.arbol; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform vec4 uArbol;').replace('#include <begin_vertex>', '#include <begin_vertex>\nif(uArbol.w>.5&&distance(instanceMatrix[3].xz,uArbol.xy)<uArbol.z)transformed*=0.;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uSat,uCalor;' + RUIDO).replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb=tono(diffuseColor.rgb,uSat,uCalor);') }
  for (const l of zonas.values()) { const I = new T.InstancedMesh(copa, mc, l.length); l.forEach((i, n) => { const x = at[i] / 4, y = at[i + 1] / 4, e = 2.2 + (i * 37 % 100) / 55, h = 3.2 + (i * 53 % 100) / 45; q.setFromAxisAngle(new T.Vector3(0, 1, 0), i); mm.compose(new T.Vector3(x, terreno(x, y) + h + e * .4, -y), q, new T.Vector3(e, e * 1.15, e)); I.setMatrixAt(n, mm); I.setColorAt(n, col.setHSL(.22 + (i * 17 % 100) / 1300, .26 + (i * 29 % 100) / 900, .24 + (i * 41 % 100) / 1000)) }); I.castShadow = true; I.computeBoundingSphere(); esc.add(I); arboles.push(I) }
  // tráfico
  const vv = new DataView(via), rutas: { p: Float32Array; l: Float32Array; L: number; c: number }[] = []; let w = 2; for (let i = vv.getUint16(0, true); i > 0; i--) { const n = vv.getUint16(w, true), c = vv.getUint16(w + 2, true); w += 4; const p = new Float32Array(n * 2), l = new Float32Array(n); for (let j = 0; j < n; j++) { p[j * 2] = vv.getInt16(w, true) / 4; p[j * 2 + 1] = vv.getInt16(w + 2, true) / 4; w += 4; if (j) l[j] = l[j - 1] + Math.hypot(p[j * 2] - p[j * 2 - 2], p[j * 2 + 1] - p[j * 2 - 1]) } rutas.push({ p, l, L: l[n - 1], c }) }
  const NC = 2600, coche = new T.BoxGeometry(1.8, 1.45, 4.3).translate(0, .75, 0), mco = new T.MeshLambertMaterial(), autos = new T.InstancedMesh(coche, mco, NC); autos.frustumCulled = false; autos.receiveShadow = true
  mco.onBeforeCompile = s => { s.uniforms.uNoche = U.noche; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vO;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvO=position;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uNoche;varying vec3 vO;').replace('#include <color_fragment>', '#include <color_fragment>\nif(vO.y>.95&&vO.y<1.4)diffuseColor.rgb*=.22;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nif(vO.z>2.1)totalEmissiveRadiance+=vec3(1.,.9,.7)*uNoche*3.;if(vO.z<-2.1)totalEmissiveRadiance+=vec3(1.,.06,.03)*uNoche*2.;') }
  const LT = rutas.reduce((a, r) => a + r.L * (1 + r.c), 0), au: { r: number; s: number; v: number; k: number; d: number }[] = [], cc = ['#e9eaea', '#cfd2d4', '#23262a', '#5a5f64', '#8f9499', '#f2f2f0', '#6d1f1c', '#2c4664', '#111214']; { let a = 0; rutas.forEach((r, i) => { a += r.L * (1 + r.c) / LT * NC; while (au.length < a && au.length < NC) { const n = au.length; au.push({ r: i, s: Math.random() * r.L, v: 7 + r.c * 3 + Math.random() * 4, k: 0, d: (n % (r.c + 1)) * 3.1 + 1.6 }); const taxi = n % 11 === 0; autos.setColorAt(n, col.set(taxi ? '#111111' : cc[n % cc.length])) } }) }
  esc.add(autos); const X = new T.Vector3(), Y = new T.Vector3(0, 1, 0), E = new T.Vector3(1, 1, 1)
  const cero = new T.Matrix4().makeScale(0, 0, 0)
  const mueve = (dt: number, foco: T.Vector3, radio: number) => { for (let n = 0; n < au.length; n++) { const a = au[n], r = rutas[a.r]; a.s += a.v * dt; if (a.s > r.L) { a.s -= r.L; a.k = 0 } while (a.k < r.l.length - 2 && r.l[a.k + 1] < a.s) a.k++; const k = a.k, t = (a.s - r.l[k]) / Math.max(.1, r.l[k + 1] - r.l[k]), x0 = r.p[k * 2], y0 = r.p[k * 2 + 1], dx = r.p[k * 2 + 2] - x0, dy = r.p[k * 2 + 3] - y0; let x = x0 + dx * t, y = y0 + dy * t; if (Math.abs(x - foco.x) > radio || Math.abs(-y - foco.z) > radio) { autos.setMatrixAt(n, cero); continue } const m = Math.hypot(dx, dy) || 1; x += dy / m * a.d; y -= dx / m * a.d; q.setFromAxisAngle(Y, Math.atan2(dx, -dy)); mm.compose(X.set(x, terreno(x, y) + .1, -y), q, E); autos.setMatrixAt(n, mm) } autos.instanceMatrix.needsUpdate = true }
  av(1, 'Lista'); return { suelo, celdas, arboles, autos, mueve, edi, at, mar }
}
export type Ciudad = Awaited<ReturnType<typeof cargaCiudad>>
