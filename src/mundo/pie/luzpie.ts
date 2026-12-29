// Luz de verdad para las casas y oficinas que se recorren: cuánta claridad llega a cada punto y desde dónde, ya con todos sus
// rebotes. Se calcula de antemano (herramientas/luz.c) y se guarda en imágenes de tres dimensiones: de día y con las lámparas.
import * as T from 'three'
import { RUTA } from '../../ruta.ts'
import { DATOS, alAire } from '../exterior.ts'
const RANGO = 10
const uno = () => { const t = new T.Data3DTexture(new Uint8Array(4).fill(128), 1, 1, 1); t.needsUpdate = true; return t }
export const U = { uDA: { value: uno() }, uDB: { value: uno() }, uLA: { value: uno() }, uLB: { value: uno() }, uLO: { value: new T.Vector3() }, uLS: { value: new T.Vector3(1, 1, 1) }, uLK: { value: new T.Vector4(1, 1, 0, 1) }, uDia: { value: new T.Color(1, 1, 1) }, uEA: { value: new T.Vector3() }, uEB: { value: new T.Vector3() }, uEC: { value: new T.Vector3() } }
const PARS = `
uniform highp sampler3D uDA,uDB,uLA,uLB; uniform vec3 uLO,uLS,uDia; uniform vec4 uLK;
vec3 luzCara(vec4 c,vec3 d,vec3 n){d=d*2.-1.;float l=length(d)+1e-5,r=min(l,.95),q=.5+.5*dot(d,n)/l,p=1.+2.*r,a=(1.-r)/(1.+r);return c.rgb*c.rgb*${RANGO.toFixed(1)}*(a+(1.-a)*(p+1.)*pow(max(q,0.),p));}
vec3 luzR;
vec3 luzEn(vec3 P,vec3 G,vec3 N,vec3 R){vec3 q=clamp((P+G*.13-uLO)*uLS,.002,.998);vec4 a=texture(uDA,q),b=texture(uDB,q),c=texture(uLA,q),d=texture(uLB,q);luzR=luzCara(a,b.rgb,R)*uDia*uLK.x+luzCara(c,d.rgb,R)*uLK.y;return luzCara(a,b.rgb,N)*uDia*uLK.x+luzCara(c,d.rgb,N)*uLK.y;}
#include <lights_pars_begin>`
const MAPS = (tela: number) => `#include <lights_fragment_maps>
#if defined( RE_IndirectDiffuse )
if(uLK.z>0.){
  vec3 lP=((vec4(geometryPosition,1.)-viewMatrix[3])*viewMatrix).xyz,lN=transformNormalByInverseViewMatrix(geometryNormal,viewMatrix),lG=transformNormalByInverseViewMatrix(nonPerturbedNormal,viewMatrix);
  vec3 lE=luzEn(lP,lG,lN,normalize(lN+reflect(normalize(lP-cameraPosition),lN)));
  ${tela ? `{vec3 k=luzR;vec3 o=luzEn(lP,-lG,-lN,-lN);luzR=k;lE=mix(lE,o,${tela.toFixed(2)});}` : ''}
  float lL=dot(lE,vec3(.2126,.7152,.0722)); irradiance=lE;
  #if defined( RE_IndirectSpecular )
    float lR=smoothstep(.16,.5,material.roughness),lM=min(1.,.3+lL*1.1); radiance=mix(radiance*lM,luzR*RECIPROCAL_PI,lR);
    #ifdef USE_CLEARCOAT
      clearcoatRadiance*=lM;
    #endif
  #endif
}
#endif`
// Lo que refleja un suelo pulido o un cristal tiene que estar en su sitio: la imagen captada se apoya en las paredes de la sala.
const ENV = () => { const c = T.ShaderChunk.envmap_physical_pars_fragment, s = 'reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );', i = c.indexOf(s); if (i < 0) { console.warn('reflejos'); return c } return `
#if defined( USE_ENVMAP ) && defined( STANDARD )
uniform vec3 uEA,uEB,uEC;
vec3 luzDobla(vec3 R){vec3 P=((vec4(-vViewPosition,1.)-viewMatrix[3])*viewMatrix).xyz;if(any(lessThan(P,uEA-.12))||any(greaterThan(P,uEB+.12)))return R;P=clamp(P,uEA+.01,uEB-.01);
vec3 k=(mix(uEA,uEB,step(0.,R))-P)/(sign(R)*max(abs(R),1e-4)+step(abs(R),vec3(0.))*1e-4);return normalize(P+R*min(k.x,min(k.y,k.z))-uEC);}
#endif
${c.slice(0, i + s.length)}
#ifdef STANDARD
  reflectVec=luzDobla(reflectVec);
#endif
${c.slice(i + s.length)}` }
let env = ''
const hechos = new WeakSet<T.Material>(); export const LAMPARAS = new Set<T.MeshStandardMaterial>()
/** Prepara un material para que se ilumine con esta luz. */
export function patea<M extends T.Material>(m: M): M {
  if (hechos.has(m) || !(m as any).isMeshStandardMaterial) return m; hechos.add(m); const antes = m.onBeforeCompile, k0 = Object.hasOwn(m, 'customProgramCacheKey') ? m.customProgramCacheKey.bind(m) : () => ''; if (m.userData.lampara) LAMPARAS.add(m as any)
  m.onBeforeCompile = (s, r) => { antes.call(m, s, r); const v = m.userData.vidrio, tela = m.userData.tela ?? 0; Object.assign(s.uniforms, U, DATOS); env ||= ENV(); let f = s.fragmentShader.replace('#include <lights_pars_begin>', PARS).replace('#include <lights_fragment_maps>', MAPS(tela)).replace('#include <envmap_physical_pars_fragment>', env)
    if (m.userData.des) f = f.replace('#include <map_fragment>', `#include <map_fragment>
#ifdef USE_MAP
{vec3 q=diffuseColor.rgb/max(diffuse,vec3(1e-3));diffuseColor.rgb=diffuse*mix(q,vec3(dot(q,vec3(.3,.59,.11))),${m.userData.des.toFixed(2)});}
#endif`)
    if (v) f = f.replace('#include <opaque_fragment>', `{float nv=saturate(dot(normal,geometryViewDir)),fr=${v.toFixed(3)}+${(1 - v).toFixed(3)}*pow(1.-nv,5.),a=diffuseColor.a,k=a+(1.-a)*fr;outgoingLight=((totalDiffuse+totalEmissiveRadiance)*a*(1.-fr)+radiance*fr+reflectedLight.directSpecular*.35)/k;diffuseColor.a=k;}
#include <opaque_fragment>`)
    s.fragmentShader = alAire(f, { coche: true }) }
  m.customProgramCacheKey = () => 'pie' + (m.userData.vidrio ?? '') + '|' + (m.userData.tela ?? '') + '|' + (m.userData.des ?? '') + '|' + k0(); return m
}
const copias = new WeakMap<T.Material, T.Material>()
/** Los muebles comparten material con el resto del juego: aquí se usa una copia preparada. */
/** Una copia de un material ya preparado no se prepara otra vez. */
export const hereda = (de: T.Material, a: T.Material) => { if (hechos.has(de)) hechos.add(a) }
export function prepara(o: T.Object3D) { o.traverse(q => { const m = q as T.Mesh; if (!m.isMesh || (q as any).isReflector) return; const f = (a: T.Material) => { if (hechos.has(a) || !(a as any).isMeshStandardMaterial) return a; let c = copias.get(a); if (!c) { const k0 = Object.hasOwn(a, 'customProgramCacheKey'), v = a.transparent && !a.alphaTest && (a as any).opacity < .5; c = a.clone(); c.onBeforeCompile = a.onBeforeCompile; if (k0) c.customProgramCacheKey = a.customProgramCacheKey; if (v) { c.userData.vidrio = .04; (c as any).opacity = .08; (c as any).roughness = .03 } patea(c); copias.set(a, c) } return c }; m.material = Array.isArray(m.material) ? m.material.map(f) : f(m.material) }) }
const vol = (n: number[], d: Uint8Array) => { const t = new T.Data3DTexture(d, n[0], n[1], n[2]); t.format = T.RGBAFormat; t.type = T.UnsignedByteType; t.unpackAlignment = 1; t.minFilter = t.magFilter = T.LinearFilter; t.wrapS = t.wrapT = t.wrapR = T.ClampToEdgeWrapping; t.needsUpdate = true; return t }
let cpu: { n: number[]; o: number[]; s: number; a: Uint8Array; l: Uint8Array } | null = null
const cache = new Map<string, Promise<any>>()
export async function cargaLuz(id: string) {
  let p = cache.get(id); if (!p) { p = (async () => {
    const r = await fetch(`${RUTA}luzpie/${id}.luz`); if (!r.ok) throw new Error(id); let b = await r.arrayBuffer(); const h = new Uint8Array(b, 0, 2); if (h[0] === 0x1f && h[1] === 0x8b) b = await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
    const v = new DataView(b), o = [0, 4, 8].map(k => v.getFloat32(k, true)), s = v.getFloat32(12, true), n = [16, 20, 24].map(k => v.getInt32(k, true)), N = n[0] * n[1] * n[2], T1 = [0, 1, 2, 3].map(() => new Uint8Array(N * 4)); let at = 28
    for (let t = 0; t < 4; t++) for (let c = 0; c < 3; c++) { const q = new Uint8Array(b, at, N), to = T1[t]; for (let j = 0, x = 0, u = 0; j < N; j++) { u = x ? (u + q[j]) & 255 : q[j]; to[j * 4 + c] = u; if (++x === n[0]) x = 0 } at += N }
    return { o, s, n, T1 } })(); p.catch(() => cache.delete(id)); cache.set(id, p) }
  try { const { o, s, n, T1 } = await p; for (const k of ['uDA', 'uDB', 'uLA', 'uLB'] as const) U[k].value.dispose(); U.uDA.value = vol(n, T1[0]); U.uDB.value = vol(n, T1[1]); U.uLA.value = vol(n, T1[2]); U.uLB.value = vol(n, T1[3]); U.uLO.value.set(o[0], o[1], o[2]); U.uLS.value.set(1 / (n[0] * s), 1 / (n[1] * s), 1 / (n[2] * s)); U.uLK.value.z = 1; cpu = { n, o, s, a: T1[0], l: T1[2] }; return true } catch (e) { console.warn('luz', id, e); U.uLK.value.z = 0; cpu = null; return false }
}
/** Claridad media alrededor de un punto: la usa el ojo para adaptarse, como al salir de un pasillo a una sala con sol. */
export function claridad(x: number, y: number, z: number) { if (!cpu) return .8; const { n, o, s, a, l } = cpu, f = (t: Uint8Array, k: number) => { const i = [x - o[0], y - o[1], z - o[2]].map((v, j) => Math.max(0, Math.min(n[j] - 1, Math.floor(v / s)))), q = ((i[2] * n[1] + i[1]) * n[0] + i[0]) * 4; return ((t[q] / 255) ** 2 * .2126 + (t[q + 1] / 255) ** 2 * .7152 + (t[q + 2] / 255) ** 2 * .0722) * RANGO * k }; return f(a, U.uLK.value.x) + f(l, U.uLK.value.y) }
