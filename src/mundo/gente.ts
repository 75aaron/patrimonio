// Personas de verdad: cuerpos y caras escaneados (Microsoft Rocketbox, licencia MIT) con gestos grabados.
// La cara la eliges tú y el cuerpo lo pone la ropa: comparten esqueleto, así que cualquier cara va con cualquier conjunto.
import { RUTA } from '../ruta.ts'
import * as T from 'three'
import { CARAS, caraDe } from '../datos/caras.ts'
import { adorna, type Lleva } from './adorno.ts'
import { embellece, fornido, lustra, nivelFuerza, nivelGuapo } from './fisico.ts'
export { CARAS }
export interface Aspecto { piel: number; pelo: number; tono: number; cuerpo: number; sexo?: number; cara?: string; /** Años: a partir de los 40 se notan. */ edad?: number; /** Músculo y buena cara, de 0 a 100. */ fuerza?: number; guapo?: number }
export type Gesto = 'quieto' | 'respira' | 'habla' | 'mesa' | 'silla' | 'piensa' | 'movil' | 'anda' | 'bebe' | 'miramesa' | 'saluda' | 'papeles' | 'rie' | 'mira' | 'relaja' | 'llama' | 'charla'
export const CLIP: Record<Gesto, string> = { quieto: 'idle_neutral_01', respira: 'idle_breathe_01', habla: 'gestic_talk_neutral_01', mesa: 'sit_table_idle_neutral_01', silla: 'sit_chair_idle_neutral_01', piensa: 'sit_table_gestic_thoughtful', movil: 'cell_phone_textmessage', anda: 'walk_neutral', bebe: 'drink_idle', miramesa: 'sit_table_idle_look_around', saluda: 'wave_01', papeles: 'documents_idle', rie: 'gestic_laugh_low', mira: 'idle_look_around_01', relaja: 'sit_chair_idle_relaxed_01', llama: 'cell_phone_talk_01', charla: 'gestic_talk_relaxed_01' }
export const CUERPO: Record<string, [string, string]> = {
  medico: ['Medical_Male_01', 'Medical_Female_01'], chef: ['Business_Male_06|t#26282c', 'Chef_Female_01'], basico: ['Male_Adult_16', 'Female_Adult_08'], trabajo: ['Construction_Male_08', 'Construction_Female_01'], startup: ['Male_Adult_04', 'Female_Adult_01'], smart: ['Male_Adult_08', 'Female_Adult_05'], creativo: ['Male_Adult_09', 'Female_Adult_09'],
  blazer: ['Male_Adult_03', 'Female_Adult_14'], traje: ['Business_Male_02', 'Business_Female_01'], medida: ['Business_Male_05', 'Business_Female_04'], discreto: ['Male_Adult_02', 'Female_Adult_07'], gala: ['Business_Male_01', 'Female_Party_02'],
  correr: ['Sports_Male_04', 'Sports_Female_02'], chandal: ['Male_Adult_10', 'Sports_Female_02|l#a83440'], cortaviento: ['Male_Adult_17', 'Female_Adult_12|o#22458c'], henley: ['Male_Adult_06', 'Female_Adult_03'], capucha: ['Male_Adult_20', 'Female_Adult_12'], negra: ['Male_Adult_11', 'Female_Adult_08|l#2b2c30'],
  cuadros: ['Delivery_Male_01', 'Female_Adult_01|l#7d9bc2'], verano: ['Male_Adult_01', 'Female_Party_01'], vaquera: ['Male_Adult_12', 'Female_Adult_17'], corbata: ['Business_Male_07', 'Female_Adult_02'], camisa: ['Business_Male_06', 'Female_Adult_15'], chinos: ['Male_Adult_14', 'Female_Adult_14|l#b08a5e'],
  rombos: ['Male_Adult_13', 'Female_Adult_13'], cazadora: ['Male_Adult_07', 'Female_Adult_04'], gris: ['Business_Male_03', 'Business_Female_03'], chaleco: ['Business_Male_04', 'Female_Party_02|o#0f4a44'], vestido: ['Business_Male_05|o#141519', 'Female_Adult_11'], azul: ['Business_Male_02|o#152449', 'Business_Female_01|o#152449'],
  camel: ['Male_Adult_03|a#7a5a36', 'Business_Female_03|t#80603c'], marfil: ['Business_Male_03|o#b3a588', 'Business_Female_04|o#b8ab90'], verde: ['Business_Male_02|o#112a1d', 'Business_Female_01|o#112a1d'], marron: ['Business_Male_05|o#40281a', 'Business_Female_04|o#40281a'], cachemir: ['Male_Adult_02|L#1f3050', 'Female_Adult_02|L#5a2230'], terciopelo: ['Business_Male_01|o#4a0f1d', 'Business_Female_02'],
}
/** Las partidas de antes no guardaban cara: se elige la más parecida por piel y pelo. */
type Lector = { j: any; de: <A>(k: string, C: new (b: ArrayBuffer, o: number, n: number) => A) => A }
const lee = async (f: string): Promise<Lector> => { const r = await fetch(f); if (!r.ok) throw new Error(f); const b = await r.arrayBuffer(), n = new DataView(b).getUint32(0, true), j = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))); return { j, de: (k, C) => new C(b, 4 + n + j.d[k][0], j.d[k][1]) } }
const memo = <V,>(f: (k: string) => Promise<V>) => { const m = new Map<string, Promise<V>>(); return (k: string) => { let p = m.get(k); if (!p) { p = f(k); p.catch(() => m.delete(k)); m.set(k, p) } return p } }
interface Molde { j: any; geo: Record<string, T.BufferGeometry>; inv: T.Matrix4[]; bind: T.Matrix4 }
const molde = memo(async (id): Promise<Molde> => {
  const { j, de } = await lee(`${RUTA}gente/${id}.bin`), P = de('pos', Uint16Array), n = P.length / 4, pos = new Float32Array(n * 3), N0 = de('nor', Int8Array), nor = new Int8Array(n * 3), U = de('uv', Uint16Array), uv = new Float32Array(n * 2), [u0, v0, u1, v1] = j.uvm
  for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) { pos[i * 3 + k] = j.min[k] + P[i * 4 + k] / 65535 * (j.max[k] - j.min[k]); nor[i * 3 + k] = N0[i * 4 + k] } uv[i * 2] = u0 + U[i * 2] / 65535 * (u1 - u0); uv[i * 2 + 1] = v0 + U[i * 2 + 1] / 65535 * (v1 - v0) }
  const A = { position: new T.BufferAttribute(pos, 3), normal: new T.BufferAttribute(nor, 3, true), uv: new T.BufferAttribute(uv, 2), skinIndex: new T.BufferAttribute(de('si', Uint8Array), 4), skinWeight: new T.BufferAttribute(de('sw', Uint8Array), 4, true) }, idx = de('idx', Uint16Array), geo: Record<string, T.BufferGeometry> = {}
  for (const [k, ini, c] of j.g) { const g = new T.BufferGeometry(); for (const a in A) g.setAttribute(a, (A as any)[a]); g.setIndex(new T.BufferAttribute(idx.slice(ini, ini + c), 1)); g.boundingSphere = new T.Sphere(new T.Vector3(0, 90, 0), 130); geo[k] = g }
  const I = de('inv', Float32Array); return { j, geo, bind: new T.Matrix4().fromArray(j.bind), inv: j.h.map((_: any, i: number) => new T.Matrix4().fromArray(I, i * 16)) }
})
/** El mismo cuerpo, más o menos entrenado. */
const cuerpoDe = memo(async (k): Promise<Molde> => { const [id, n] = k.split('|'); return fornido(await molde(id), +n, /Female/.test(id)) })
const gestos = memo(async s => { const { j, de } = await lee(`${RUTA}gente/gestos-${s}.bin`), m = new Map<string, T.AnimationClip>(); return (k: string, alto: number) => { const id = k + alto.toFixed(1); let c = m.get(id); if (c) return c; const q = j.c[k], D = de(k, Int16Array), P = de(k + '_p', Float32Array), dt = 1 / j.fps, dur = (q.n - 1) * dt, ts = Float32Array.from({ length: q.n }, (_, i) => i * dt), tr: T.KeyframeTrack[] = []; let o = 0
  for (const [h, n] of q.h as [string, number][]) { const v = new Float32Array(n * 4); for (let i = 0; i < n * 4; i++) v[i] = D[o + i] / 32767; o += n * 4; tr.push(new T.QuaternionKeyframeTrack(h + '.quaternion', n > 1 ? ts : new Float32Array([0]), v)) }
  const base = s === 'f' ? 91.9 : 89.5, p = new Float32Array(q.n * 3); for (let i = 0; i < q.n; i++) { p[i * 3] = P[i * 3]; p[i * 3 + 1] = P[i * 3 + 1] * alto / base; p[i * 3 + 2] = k.startsWith('walk') ? 0 : P[i * 3 + 2] } tr.push(new T.VectorKeyframeTrack('Bip01.position', ts, p)); c = new T.AnimationClip(id, dur, tr); m.set(id, c); return c } })
/** En el móvil, texturas a la mitad: caben más personas en la memoria. */
export const AJUSTES = { tam: 2048 }
const cargador = new T.TextureLoader(), tex = memo(async k => { const [f, c] = k.split('|'), t = await cargador.loadAsync(`${RUTA}gente/${f}.webp`); if (c) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; const im = t.image as HTMLImageElement; if (im.width > AJUSTES.tam) { const c = document.createElement('canvas'); c.width = c.height = AJUSTES.tam; const x = c.getContext('2d')!; x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, c.width, c.height); (t as T.Texture).image = c } return t })
const tonos = memo(async () => (await fetch(RUTA + 'gente/tonos.json')).json()), lin = (c: number[]) => new T.Color(c[0] / 255, c[1] / 255, c[2] / 255).convertSRGBToLinear()
/** Iguala la piel del cuerpo con la de la cara y, si el conjunto lo pide, tiñe la tela: «o» la oscura, «l» la clara, «t» toda. */
function piel(m: T.MeshStandardMaterial, de: T.Color, a: T.Color, negro: boolean, tinte?: string, media = .03, lim = [0, 0]) {
  const q = tinte ? new T.Color(tinte.slice(1)) : null, larga = tinte?.[0] === 'L', tipo = tinte?.[0].toLowerCase()
  m.onBeforeCompile = s => { s.uniforms.uDe = { value: de }; s.uniforms.uA = { value: a }; if (q) { s.uniforms.uT = { value: q }; s.uniforms.uM = { value: media }; s.uniforms.uLim = { value: new T.Vector2(lim[0], lim[1]) }; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vCuerpo;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvCuerpo=vec2(abs(position.x),position.z);') } s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uDe,uA,uT; uniform float uM;' + (q ? 'varying vec2 vCuerpo; uniform vec2 uLim;' : '')).replace('#include <map_fragment>', `#include <map_fragment>
  { vec3 c=diffuseColor.rgb,W=vec3(.3,.59,.11); float L=dot(c,W),D=dot(uDe,W); float d=distance(c/(L+.01),uDe/(D+.01)); float k=(1.-smoothstep(.16,.42,d))*smoothstep(.1,.32,L/D)*(1.-smoothstep(2.4,3.4,L/D)); ${larga ? 'k*=max(step(uLim.x,vCuerpo.x),step(uLim.y,vCuerpo.y));' : ''} diffuseColor.rgb=mix(c,min(c*uA/uDe,vec3(1.)),k); ${negro ? 'float r=c.r-max(c.g,c.b); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.012),smoothstep(.02,.08,r)*(1.-k));' : ''}
  ${q ? `float mt=(1.-k)*smoothstep(8.5,10.5,vCuerpo.y)*${tipo === 'o' ? '(1.-smoothstep(.09,.2,L))' : tipo === 'l' ? 'smoothstep(.1,.2,L)' : tipo === 'a' ? 'smoothstep(.025,.06,L)*step(88.,vCuerpo.y)' : '1.'}; diffuseColor.rgb=mix(diffuseColor.rgb,min(uT*mix(1.,clamp(L/uM,.12,2.6),.86),vec3(.92)),mt);` : ''} }`) }
  m.customProgramCacheKey = () => 'piel' + negro + (tinte?.[0] ?? '')
}
/** Dónde acaban las mangas y empieza el cuello, en la postura de reposo. */
const limites = async (id: string) => { const M = await molde(id), en = (h: string) => { const i = M.j.h.findIndex((x: any) => x.n === h); return i < 0 ? null : M.inv[i].clone().invert().elements }, m = en('Bip01_L_Hand'), n = en('Bip01_Neck'); return [Math.abs(m?.[12] ?? 60) - 3, (n?.[13] ?? 145) + 4] }
/* Cara y cuerpo de personas distintas se juntan en un corte inclinado a media altura del cuello. */
const hueso = (M: Molde, n: string) => { const i = M.j.h.findIndex((h: any) => h.n === n); return i < 0 ? null : new T.Vector3().setFromMatrixPosition(M.inv[i].clone().invert()) }
/** Altura sobre el corte de un punto dado respecto al hueso del cuello: arriba manda la cara, abajo el cuerpo. */
const sobre = (y: number, z: number) => y - 4.2 + .36 * z, GAJOS = 48
/** Radio del cuello en el corte, por gajos. */
function anilla(M: Molde, S: ArrayLike<number>, N: T.Vector3) { const P = M.geo.cara.attributes.position, r = new Float32Array(GAJOS), h = (i: number) => sobre(P.getZ(i) - N.y, -P.getY(i) - N.z); for (let i = 0; i < S.length; i += 3) for (let k = 0; k < 3; k++) { const a = S[i + k], b = S[i + (k + 1) % 3], u = h(a), v = h(b); if (u > 0 === v > 0) continue; const f = u / (u - v), x = P.getX(a) + (P.getX(b) - P.getX(a)) * f, z = -(P.getY(a) + (P.getY(b) - P.getY(a)) * f) - N.z, d = Math.hypot(x, z); if (d > 9.2) continue; const g = Math.floor((Math.atan2(x, z) / Math.PI / 2 + 1) * GAJOS) % GAJOS; r[g] = Math.max(r[g], d) }
  for (let v = 0; v < GAJOS; v++) { if (r.every(Boolean)) break; const q = r.slice(); for (let i = 0; i < GAJOS; i++) if (!q[i]) { const a = q[(i + 1) % GAJOS], b = q[(i + GAJOS - 1) % GAJOS]; r[i] = a && b ? (a + b) / 2 : a || b } } return r }
/** Separa la piel de la cabeza (la isla de la textura que pasa por la garganta) de pelo, pendientes y collares. */
function pielSola(M: Molde): number[] {
  if (M.j.sola) return M.j.sola; const g = M.geo.cara, P = g.attributes.position, U = g.attributes.uv, S = g.index!.array, N = hueso(M, 'Bip01_Neck')!, m = new Map<string, number>(), w = new Map<number, number>(), pa = new Map<number, number>()
  const fi = (a: number): number => { let r = a; while (pa.get(r) !== r) r = pa.get(r)!; while (pa.get(a) !== r) { const n = pa.get(a)!; pa.set(a, r); a = n } return r }, W = (i: number) => { let v = w.get(i); if (v === undefined) { const k = `${Math.round(P.getX(i) * 50)},${Math.round(P.getY(i) * 50)},${Math.round(P.getZ(i) * 50)},${Math.round(U.getX(i) * 1000)},${Math.round(U.getY(i) * 1000)}`; v = m.get(k) ?? i; m.set(k, v); w.set(i, v); if (!pa.has(v)) pa.set(v, v) } return v }
  for (let i = 0; i < S.length; i += 3) for (const k of [1, 2]) { const x = fi(W(S[i])), y = fi(W(S[i + k])); if (x !== y) pa.set(x, y) }
  const n = new Map<number, number>(); for (let i = 0; i < S.length; i += 3) { const a = S[i], z = -P.getY(a) - N.z; if (Math.abs(P.getX(a)) < 2 && z > 0 && z < 9 && Math.abs(sobre(P.getZ(a) - N.y, z)) < 2.5) { const r = fi(W(a)); n.set(r, (n.get(r) ?? 0) + 1) } } let b = -1, bn = 0; for (const [k, v] of n) if (v > bn) { b = k; bn = v }
  const l: number[] = [], o: number[] = []; const lejos = (i: number) => { const z = -P.getY(i) - N.z, h = sobre(P.getZ(i) - N.y, z); return h < 3 && Math.hypot(P.getX(i), z) > 9 + Math.max(0, -2.2 - h) * 2.2 }, mujer = M.j.h.length > 0 && N.y < 149; for (let i = 0; i < S.length; i += 3) (fi(W(S[i])) === b && !(mujer && (lejos(S[i]) || lejos(S[i + 1]) || lejos(S[i + 2]))) ? l : o).push(S[i], S[i + 1], S[i + 2]); for (const [k, q] of [['piel', l], ['resto', o]] as [string, number[]][]) { const e = new T.BufferGeometry(); for (const a in g.attributes) e.setAttribute(a, g.attributes[a]); e.setIndex(q); e.boundingSphere = g.boundingSphere; M.geo[k] = e } return M.j.sola = l
}
/** El cuello propio del cuerpo, con el contorno del de la cara que lleva encima. */
function escote(B: Molde, C: Molde): T.BufferGeometry | null {
  const c = B.geo.cara, N = hueso(B, 'Bip01_Neck'), Q = hueso(C, 'Bip01_Neck'); if (!c || !C.geo.cara || !N || !Q) return null
  const P = c.attributes.position, S = pielSola(B), h = (i: number) => sobre(P.getZ(i) - N.y, -P.getY(i) - N.z), l: number[] = []; for (let i = 0; i < S.length; i += 3) if (Math.min(h(S[i]), h(S[i + 1]), h(S[i + 2])) < .7) l.push(S[i], S[i + 1], S[i + 2]); if (!l.length) return null
  const a = anilla(B, S, N), b = anilla(C, pielSola(C), Q), f = a.map((r, i) => r && b[i] ? Math.min(1.35, Math.max(.7, b[i] / r)) : 1), g = new T.BufferGeometry(), p = new Float32Array(P.array as Float32Array)
  for (const i of new Set(l)) { const x = p[i * 3], z = -p[i * 3 + 1] - N.z, k = Math.min(1, Math.max(0, (h(i) + 4.2) / 4.2)), t = (Math.atan2(x, z) / Math.PI / 2 + 1) * GAJOS - .5, u = Math.floor(t), e = f[u % GAJOS] + (f[(u + 1) % GAJOS] - f[u % GAJOS]) * (t - u), q = 1 + (e * .994 - 1) * k * k * (3 - 2 * k); p[i * 3] = x * q; p[i * 3 + 1] = -(z * q + N.z) }
  for (const k of ['normal', 'uv', 'skinIndex', 'skinWeight']) g.setAttribute(k, c.attributes[k]); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setIndex(l); g.boundingSphere = c.boundingSphere!.clone(); return g
}
/** Corta la malla por la junta e iguala el tono a los dos lados. */
function junta(m: T.Material, M: Molde, abajo: boolean, tono: T.Color, arriba: T.Color, baja: T.Color) {
  const N = hueso(M, 'Bip01_Neck')!; m.onBeforeCompile = s => { Object.assign(s.uniforms, { uN: { value: N }, uTono: { value: tono }, uArr: { value: arriba }, uBaj: { value: baja } }); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vH; uniform vec3 uN;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvH=position.z-uN.y-4.2+.36*(-position.y-uN.z);')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vH; uniform vec3 uTono,uArr,uBaj;').replace('#include <map_fragment>', `#include <map_fragment>
    ${abajo ? 'if(vH>.55) discard; diffuseColor.rgb*=mix(uBaj,uArr,smoothstep(-6.5,-1.,vH));' : 'if(vH<0.) discard;'} diffuseColor.rgb=mix(diffuseColor.rgb,uTono,${abajo ? 'smoothstep(-3.6,0.,vH)*.86' : '(1.-smoothstep(0.,2.6,vH))*.86'});`) }; m.customProgramCacheKey = () => 'junta' + abajo
}
/** De los años al aspecto, a saltos: 0 joven, 1 desde los 40, 2 desde los 50, 3 desde los 60 y 4 desde los 70. */
export const nivelEdad = (a?: number) => a === undefined || a < 40 ? 0 : a < 50 ? 1 : a < 60 ? 2 : a < 70 ? 3 : 4
const ARRUGA = [0, .34, .62, .86, 1.15], CANA = [0, .16, .46, .76, .95]
/** Envejece un material: arrugas con relieve, ojeras, manchas, piel que cae y canas mechón a mechón. Todas las cabezas comparten despliegue, así que un solo mapa vale para todas. */
function envejece(m: T.MeshPhysicalMaterial, niv: number, pelo: boolean, mapa: T.Texture | null, tono: T.Color, propia: boolean) {
  const antes = m.onBeforeCompile, clave = m.customProgramCacheKey.bind(m), un = { uEda: { value: mapa }, uAr: { value: ARRUGA[niv] }, uCa: { value: CANA[niv] }, uPi: { value: tono } }
  if (!pelo) { m.roughness += .05 * niv; m.sheen *= .6 }
  m.onBeforeCompile = (s, r) => { antes.call(m, s, r); Object.assign(s.uniforms, un)
    /* Encanecen antes unos mechones que otros: manda el dibujo del propio pelo, comparado con su media alrededor. */
    const canas = `float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); } float n21(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
    vec3 cano(vec3 c,vec2 u){ vec3 W=vec3(.3,.59,.11); float L=dot(c,W),M=dot(texture2D(map,u,4.).rgb,W)+.003,q=clamp(L/M,.42,2.4),z=n21(u*26.)*.6+n21(u*70.+9.)*.4; float k=clamp(uCa*1.5-.3+(q-1.)*.5*(1.-uCa*.6)+(z-.5)*.9*(1.-uCa*.75),0.,1.); float base=mix(.17,.42,smoothstep(.5,1.,uCa))+sqrt(clamp(M,0.,1.))*.22; return mix(c,vec3(1.,.985,.95)*base*pow(q,.8),k); }`
    s.fragmentShader = s.fragmentShader.replace('#include <map_pars_fragment>', `#include <map_pars_fragment>\nuniform sampler2D uEda; uniform float uAr,uCa; uniform vec3 uPi; ${canas}`)
    if (pelo) { s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.rgb=cano(diffuseColor.rgb,vMapUv);'); return }
    s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
    { vec2 u=vec2(abs(uv.x-.5),1.-uv.y); float k=${ARRUGA[niv].toFixed(2)}; if(u.y<.66&&u.x<.26){ float pa=exp(-(pow((u.x-.1)/.045,2.)+pow((u.y-.45)/.035,2.))), bo=exp(-(pow((u.x-.068)/.03,2.)+pow((u.y-.306)/.011,2.))), si=exp(-(pow((u.x-.125)/.04,2.)+pow((u.y-.36)/.04,2.))), ce=exp(-(pow((u.x-.085)/.035,2.)+pow((u.y-.256)/.01,2.))), pu=exp(-(pow(u.x/.04,2.)+pow((u.y-.525)/.03,2.)));
      transformed+=vec3(sign(position.x)*(pa*.34-si*.3),-pa*.16-bo*.1+si*.12-pu*.12,-pa*.42-ce*.2-pu*.45)*k; } }`)
    s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
    vec4 ed=texture2D(uEda,vMapUv); { vec2 u=vec2(abs(vMapUv.x-.5),1.-vMapUv.y); vec3 c=diffuseColor.rgb,W=vec3(.3,.59,.11); float L=dot(c,W),P=dot(uPi,W);
      float ov=length(vec2(u.x/.185,(u.y-.32)/.2)), fu=smoothstep(.86,1.12,ov)*(1.-smoothstep(mix(.4,.47,smoothstep(.28,.31,u.x)),mix(.5,.55,smoothstep(.28,.31,u.x)),u.y)), osc=1.-smoothstep(.34,.62,L/P), cr=smoothstep(.13,.3,distance(c/(L+.004),uPi/(P+.004)));
      float ore=exp(-(pow((u.x-.262)/.035,2.)+pow((u.y-.36)/.06,2.))*1.2), pel=clamp(fu*max(max(osc,cr*.9*(1.-smoothstep(.28,.35,u.y))),smoothstep(1.,1.15,ov)*(1.-smoothstep(.24,.3,u.y)))*(1.-ore)+(1.-fu)*osc*step(u.y,.262)*step(.012,u.x)*smoothstep(.0,.02,.262-u.y+.012)*.9,0.,1.)*step(u.y,.6); pel=max(pel,step(.6,u.y)*step(.53,vMapUv.x)*max(step(.78,vMapUv.x)*step(.645,u.y),step(.86-(vMapUv.x-.5)*.55,u.y))*smoothstep(.01,.03,L));
      float ba=(1.-fu)*smoothstep(.36,.4,u.y)*(1.-smoothstep(.5,.56,u.y))*clamp((1.-smoothstep(.5,.86,L/P))*1.2,0.,1.)*${propia ? '1.' : '0.'};
      vec3 pi=c; float ga=dot(pi,W); pi=mix(pi,vec3(ga)*vec3(1.06,.985,.93),.13*uAr); pi*=1.-ed.b*vec3(.3,.36,.38)*uAr; pi=mix(pi,pi*vec3(.7,.56,.46),(1.-ed.a)*.42*smoothstep(.55,1.15,uAr)); float oj=exp(-(pow((u.x-.07)/.036,2.)+pow((u.y-.305)/.014,2.))); pi*=1.-oj*vec3(.12,.17,.13)*uAr;
      vec3 cn=cano(c,vMapUv); diffuseColor.rgb=mix(pi,cn,pel); diffuseColor.rgb=mix(diffuseColor.rgb,mix(diffuseColor.rgb,vec3(dot(c,W)*1.5+.05),.6),ba*uCa*.4); }`).replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n { vec2 q=(ed.rg*2.-1.)*uAr*.95; if(dot(q,q)>1e-5&&1.-vMapUv.y<.68) normal=normalize(tbn*normalize(vec3((inverse(tbn)*normal).xy+q,max(.25,(inverse(tbn)*normal).z)))); }')
  }
  m.customProgramCacheKey = () => clave() + 'edad' + (pelo ? 'p' : 'c') + niv + propia
}
/** Un niño con el pelo y la piel de quien será de mayor. */
function infantil(m: T.MeshPhysicalMaterial, de: any, a: any, ropa: boolean, chica: boolean) {
  const lz = (x?: number[]) => lin(x ?? [195, 140, 106]), q = lz(a?.f), p = lz(de?.f), u = { uPi: { value: p }, uRa: { value: new T.Color(Math.min(1.25, q.r / p.r), Math.min(1.25, q.g / p.g), Math.min(1.25, q.b / p.b)) }, uPe: { value: ropa ? new T.Color(['#9c3b2a', '#2c5a86', '#c99a2e', '#3c7a59', '#7d5a94', '#d06a4a'][((a?.f?.[0] ?? 0) + (a?.h?.[1] ?? 0)) % 6]) : lz(a?.h) } }
  m.onBeforeCompile = s => { Object.assign(s.uniforms, u); s.fragmentShader = s.fragmentShader.replace('#include <map_pars_fragment>', '#include <map_pars_fragment>\nuniform vec3 uPi,uRa,uPe;').replace('#include <map_fragment>', `#include <map_fragment>
    { vec3 c=diffuseColor.rgb,W=vec3(.3,.59,.11); float L=dot(c,W),P=dot(uPi,W); ${ropa ? 'float k=(1.-smoothstep(.14,.34,distance(c/(L+.01),uPi/(P+.01))))*smoothstep(.12,.3,L/P); diffuseColor.rgb=mix(c,min(c*uRa,vec3(1.)),k); float mg=smoothstep(.12,.3,min(c.r,c.b)-c.g); diffuseColor.rgb=mix(diffuseColor.rgb,uPe*clamp(L/.2,.2,1.5),mg);' : `vec2 u=vec2(abs(vMapUv.x-.5),1.-vMapUv.y); float ov=length(vec2(u.x/.185,(u.y-.3)/.2)), fu=smoothstep(.86,1.1,ov)*(1.-smoothstep(.42,.5,u.y)), osc=1.-smoothstep(.34,.66,L/P), cr=smoothstep(.13,.3,distance(c/(L+.004),uPi/(P+.004)));
      float ore=exp(-(pow((u.x-.262)/.035,2.)+pow((u.y-.36)/.06,2.))*1.2), pel=clamp(fu*max(max(osc,cr*(1.-smoothstep(.28,.35,u.y))),smoothstep(1.,1.15,ov)*(1.-smoothstep(.24,.3,u.y)))*(1.-ore),0.,1.)*step(u.y,.6); pel=max(pel,step(.6,u.y)*step(.53,vMapUv.x)*step(.86-(vMapUv.x-.5)*.55,u.y)*smoothstep(.01,.03,L));
      ${chica ? 'pel=max((1.-diffuseColor.a)*1.25*step(u.y,.6),step(.6,u.y)*step(.53,vMapUv.x)*step(.86-(vMapUv.x-.5)*.55,u.y)*smoothstep(.01,.03,L)); diffuseColor.a=1.;' : ''} float M=dot(texture2D(map,vMapUv,4.).rgb,W)+.003; float oj=step(u.y,.62)*1.; diffuseColor.rgb=mix(mix(c,min(c*uRa,vec3(1.)),oj),uPe*clamp(L/M,.4,2.2)*1.15,pel);`} }`) }
  m.customProgramCacheKey = () => 'nino' + ropa + chica
}
const mats = new Map<string, Promise<T.Material>>()
function material(id: string, k: string, cara: string, ropa: string, tinte?: string, une?: string, niv = 0, nino = '', gua = 0, fz = 0) {
  const negro = (ropa === 'gala' || ropa === 'terciopelo') && id.includes('Business_Male'), c = (k === 'ropa' ? `${id}|${k}|${cara}|${negro}|${tinte ?? ''}` : une ? `${id}|${k}|${une}` : `${id}|${k}`) + (niv && (k === 'cara' || k === 'pelo' || k === 'puntas') ? '|e' + niv : '') + (nino && '|n' + nino) + (gua && (k === 'cara' || k === 'pelo' || k === 'puntas') ? '|g' + gua : '') + (fz && une && k === 'escote' ? '|f' + fz : ''); let p = mats.get(c); if (p) return p
  p = (async () => {
    const con = k !== 'pelo' && k !== 'puntas' && k !== 'gafas', [map, nm, tn] = await Promise.all([tex(`${id}_${k === 'puntas' ? 'pelo' : k === 'escote' ? 'cara' : k}|c`), con ? tex(`${id}_${k === 'escote' ? 'cara' : k}_n`).catch(() => null) : null, tonos('')])
    if (k === 'gafas') return new T.MeshStandardMaterial({ map, alphaTest: .3, side: T.DoubleSide, roughness: .25, metalness: 0, alphaToCoverage: true })
    /* El pelo va en dos capas: el cuerpo, macizo, y las puntas, que se funden con lo que hay detrás. */
    if (k === 'pelo' || k === 'puntas') { const m = new T.MeshPhysicalMaterial({ map, side: T.DoubleSide, roughness: .74, metalness: 0, specularIntensity: .22, sheen: .35, sheenRoughness: .45, sheenColor: '#4a3a2c' }); if (k === 'pelo') { m.alphaTest = .55; m.alphaToCoverage = true } else { m.alphaTest = .03; m.transparent = true; m.depthWrite = false } if (niv) envejece(m, niv, true, null, new T.Color(1, 1, 1), true); lustra(m, gua); return m }
    const m = new T.MeshPhysicalMaterial({ map, normalMap: nm ?? undefined, roughness: k === 'cara' || k === 'escote' ? .52 : k === 'casco' || k === 'equipo' ? .4 : .82, metalness: 0 }); m.normalScale.setScalar(k === 'cara' ? .8 : 1); if (k === 'cara' || k === 'escote') { m.specularIntensity = .6; m.sheen = .25; m.sheenRoughness = .5; m.sheenColor.set('#a8543c') } else if (k === 'ropa') { m.specularIntensity = .45; m.sheen = .18; m.sheenRoughness = .7; m.sheenColor.set('#ffffff') }
    if (une) { const M = await molde(id), A = tn[k === 'cara' ? une : id], F = tn[k === 'cara' ? id : une], uno = new T.Color(1, 1, 1), ra = (x?: number[], y?: number[]) => { if (!x || !y) return uno; const p = lin(x), q = lin(y); return new T.Color(q.r / p.r, q.g / p.g, q.b / p.b) }, ma = (t: any) => t?.m && t.m[0] > 90 ? t.m : t?.n, tono = F?.n ?? [195, 140, 106]; junta(m, M, k !== 'cara', lin(tono), ra(A?.n, tono), ra(ma(A), ma(F) ?? tono)) }
    if (k === 'ropa') { const a = tn[id]?.m, b = tn[cara]?.m ?? tn[cara]?.c; if (a && b) piel(m, lin(a), lin(id === cara ? a : b), negro, tinte, tn[id]?.[tinte?.[0] === 'a' ? 'l' : tinte?.[0].toLowerCase() ?? 'o'], tinte ? await limites(id) : undefined) }
    if (nino) { infantil(m, tn[id], tn[nino], k === 'ropa', id === 'Female_Child_01'); return m }
    if (k === 'cara' && niv) envejece(m, niv, false, await tex('edad'), lin(tn[id]?.c ?? tn[id]?.n ?? [195, 140, 106]), !/Female/.test(id))
    if (k === 'cara') embellece(m, gua, /Female/.test(id), lin(tn[id]?.c ?? tn[id]?.n ?? [195, 140, 106]))
    return m
  })(); p.catch(() => mats.delete(c)); mats.set(c, p); return p
}
export interface Opc { gesto?: Gesto; cuerpo?: string; lista?: () => void; /** Reloj y joyas que lleva puestos. */ lleva?: Lleva; edad?: number; /** Cara de adulto a la que se parecerá este niño. */ nino?: string; fuerza?: number; guapo?: number }
/** Devuelve el grupo al momento y lo rellena cuando llegan los datos (en metros, con los pies en y = 0). */
export function persona(a: Aspecto, ropa: string, o: Opc = {}): T.Group { return figura(caraDe(a), o.cuerpo ?? CUERPO[ropa]?.[a.sexo === 1 ? 1 : 0] ?? caraDe(a), { ...o, edad: a.edad ?? o.edad, fuerza: a.fuerza ?? o.fuerza, guapo: a.guapo ?? o.guapo }, ropa) }
export function figura(cara: string, conjunto = cara, o: Opc = {}, ropa = ''): T.Group {
  const [cuerpo, tinte] = conjunto.split('|')
  const g = new T.Group(), u: any = g.userData, fz = o.nino ? 0 : nivelFuerza(o.fuerza), gua = o.nino ? 0 : nivelGuapo(o.guapo, /Female/.test(cara)); u.gente = true; u.vive = true
  ;(async () => {
    const [B, C, G] = await Promise.all([cuerpoDe(`${cuerpo}|${fz}`), cara === cuerpo ? cuerpoDe(`${cuerpo}|${fz}`) : molde(cara), gestos(/Female/.test(cuerpo) ? 'f' : 'm')]); const dentro = new T.Group(); dentro.scale.setScalar(.01)
    const hs = new Map<string, T.Bone>(), raiz = new T.Bone(); raiz.name = 'Bip01'; hs.set('Bip01', raiz); dentro.add(raiz); let alto = 90
    { const m = new T.Matrix4(); if (B.j.padre) m.fromArray(B.j.padre); if (B.j.h[0].n === 'Bip01') { raiz.position.fromArray(B.j.h[0].p); raiz.quaternion.fromArray(B.j.h[0].q) } else m.decompose(raiz.position, raiz.quaternion, raiz.scale); const ip = B.j.h.findIndex((h: any) => h.n === 'Bip01_Pelvis'); alto = B.inv[ip].clone().invert().elements[13]; if (alto < 40) alto = 90 }
    const suma = (H: any[]) => { const N = H.filter(h => !hs.has(h.n)); for (const h of N) { const b = new T.Bone(); b.name = h.n; b.position.fromArray(h.p); b.quaternion.fromArray(h.q); hs.set(h.n, b) } for (const h of N) (hs.get(H[h.e]?.n) ?? raiz).add(hs.get(h.n)!) }; suma(B.j.h); suma(C.j.h)
    if (cara !== cuerpo) for (const h of C.j.h) { const p = C.j.h[h.e]?.n; if (p === 'Bip01_Head' || p === 'Bip01_MJaw') { const b = hs.get(h.n)!; b.position.fromArray(h.p); b.quaternion.fromArray(h.q) } }
    const esq = (M: Molde) => new T.Skeleton(M.j.h.map((h: any) => hs.get(h.n)!), M.inv), eB = esq(B), eC = cara === cuerpo ? eB : esq(C)
    const partes: [Molde, string, string, T.Skeleton][] = [[B, 'ropa', cuerpo, eB], [C, 'cara', cara, eC]]; const cue = cara !== cuerpo ? escote(B, C) : null; if (cue) { partes.push([B, 'escote', cuerpo, eB]); if (C.geo.resto?.index!.count) partes.push([C, 'resto', cara, eC]) } if (B.geo.casco) partes.push([B, 'casco', cuerpo, eB]); if (B.geo.equipo) partes.push([B, 'equipo', cuerpo, eB]); if (C.geo.pelo && !B.geo.casco) partes.push([C, 'pelo', cara, eC], [C, 'puntas', cara, eC]); if (C.geo.gafas) partes.push([C, 'gafas', cara, eC])
    const mt = await Promise.all(partes.map(([, k, id]) => material(id, k === 'resto' ? 'cara' : k, cara, ropa, tinte, cue ? k === 'cara' ? cuerpo : k === 'escote' ? cara : undefined : undefined, nivelEdad(o.edad), o.nino, gua, fz)))
    if (!u.vive) return
    partes.forEach(([M, k, , e], i) => { const m = new T.SkinnedMesh(k === 'escote' ? cue! : M.geo[k === 'puntas' ? 'pelo' : k === 'cara' && cue ? 'piel' : k], mt[i]); m.bind(e, M.bind); m.castShadow = k !== 'puntas' && k !== 'escote'; m.receiveShadow = true; if (k === 'puntas') m.renderOrder = 1; m.frustumCulled = false; dentro.add(m) })
    g.add(dentro); u.mez = new T.AnimationMixer(dentro); u.alto = alto; u.G = G; u.hs = hs; u.par = [hs.get('Bip01_LEyeBlinkTop'), hs.get('Bip01_REyeBlinkTop')].filter(Boolean).map(b => ({ b, y: b!.position.clone(), f: hs.get(b!.name.replace('Top', 'Bottom'))?.position.clone() })); u.boca = hs.get('Bip01_MJaw'); u.boca0 = u.boca?.quaternion.clone(); gesto(g, u.pide ?? o.gesto ?? 'quieto'); if (o.lleva && !B.geo.equipo && (o.lleva.reloj || o.lleva.joyas?.length)) u.adornos = adorna(hs, B, C, pielSola(B), o.lleva, !/Female/.test(cuerpo), /Business_Male/.test(cuerpo)); o.lista?.()
  })().catch(e => console.warn('persona', cara, cuerpo, e))
  return g
}
/** Alguien de tu familia con la edad que tenga: de niño a mayor. */
export function pariente(p: { cara: string; sexo: number; edad: number }, o: Opc = {}): T.Group {
  if (p.edad >= 13) { const g = figura(p.cara, o.cuerpo ?? p.cara, { ...o, edad: p.edad }); g.scale.setScalar(p.edad < 18 ? .93 + (p.edad - 13) * .014 : 1); return g }
  const id = p.sexo === 1 ? 'Female_Child_01' : OSCURA.has(p.cara) ? 'Male_Child_02' : 'Male_Child_01', g = figura(id, id, { ...o, nino: p.cara }); g.scale.setScalar((78 + p.edad * 5.9 - (p.edad < 3 ? (3 - p.edad) * 4 : 0)) / 143); return g
}
const OSCURA = new Set(['Male_Adult_12', 'Delivery_Male_01', 'Male_Adult_04', 'Male_Adult_17'])
export function gesto(g: T.Group, k: Gesto) { const u: any = g.userData; u.pide = k; if (!u.mez || u.gesto === k) return; const a = u.mez.clipAction(u.G(CLIP[k] ?? CLIP.respira, u.alto)); if (u.act) { a.reset(); a.crossFadeFrom(u.act, .35, false) } a.play(); u.act = a; u.gesto = k; u.t = undefined }
const eje = new T.Vector3(0, 0, 1), qq = new T.Quaternion()
export function animaPersona(g: T.Group, t: number, f = 0) {
  const u: any = g.userData; if (!u.mez) return; if (u.t === undefined) { u.t = t; u.mez.update(f * 1.7 % 9) } u.mez.update(Math.min(.1, Math.max(0, t - u.t))); u.t = t
  const c = (t + f * 1.31) % (3.4 + f % 2), k = c < .16 ? 1 - Math.abs(c / .08 - 1) : 0; for (const p of u.par) if (p.f) p.b.position.lerpVectors(p.y, p.f, k * .86)
  if (u.boca && u.gesto === 'habla') { const v = Math.max(0, Math.sin(t * 11 + f) * Math.sin(t * 3.1 + f) + .15) * .09; u.boca.quaternion.copy(u.boca0).multiply(qq.setFromAxisAngle(eje, -v)) }
}
export const suelta = (g: T.Group) => { g.userData.vive = false; g.userData.mez?.stopAllAction(); for (const a of g.userData.adornos ?? []) a.traverse((q: T.Object3D) => (q as T.Mesh).geometry?.dispose()); g.traverse(o => (o as T.SkinnedMesh).skeleton?.dispose()) }
/** Postura al manillar: asiento, puño y estribo, en metros sobre la moto (x hacia la izquierda, y arriba, z hacia delante). */
export interface Monta { as: [number, number]; mano: [number, number, number]; pie: [number, number, number]; tronco: number; /** Centro y radio de los pedales. */ ped?: [number, number, number] }
const va = new T.Vector3(), vb = new T.Vector3(), vc = new T.Vector3(), vt = new T.Vector3(), ve = new T.Vector3(), vp = new T.Vector3(), q1 = new T.Quaternion(), q2 = new T.Quaternion(), q3 = new T.Quaternion()
const giraMundo = (b: T.Object3D, q: T.Quaternion) => { b.parent!.getWorldQuaternion(q2); b.quaternion.premultiply(q3.copy(q2).invert().multiply(q).multiply(q2)); b.updateWorldMatrix(false, true) }
/** Brazo o pierna de dos huesos hasta `t`, con el codo o la rodilla hacia `polo`. */
function alcanza(A: T.Object3D, B: T.Object3D, C: T.Object3D, t: T.Vector3, polo: T.Vector3) {
  const p = (v: T.Vector3, o: T.Object3D) => v.setFromMatrixPosition(o.matrixWorld); p(va, A); p(vb, B); p(vc, C); const l1 = va.distanceTo(vb), l2 = vb.distanceTo(vc), dir = vp.copy(t).sub(va), d = Math.min(dir.length(), (l1 + l2) * .998); dir.normalize(); const x = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)); ve.copy(polo).addScaledVector(dir, -polo.dot(dir)).normalize().multiplyScalar(h).addScaledVector(dir, x).add(va)
  const fin = vt.copy(va).addScaledVector(dir, d).clone(); giraMundo(A, q1.setFromUnitVectors(vb.sub(va).normalize(), ve.clone().sub(va).normalize())); p(vb, B); p(vc, C); giraMundo(B, q1.setFromUnitVectors(vc.sub(vb).normalize(), fin.sub(vb).normalize()))
}
/** Sienta a la persona en la moto o la bici: se llama tras `animaPersona`. `giro`: vuelta de los pedales en radianes. */
export function cabalga(g: T.Group, M: Monta, giro = 0) {
  const u: any = g.userData, hs: Map<string, T.Bone> | undefined = u.hs, P = g.parent; if (!hs || !P) return; const b = (n: string) => hs.get('Bip01_' + n)!, pel = b('Pelvis'); if (!pel || !b('L_Calf')) return
  if (!u.base) u.base = [...hs.values()].map(o => [o, o.quaternion.clone()]); else for (const [o, q] of u.base) o.quaternion.copy(q)
  g.updateWorldMatrix(true, true); const W = P.matrixWorld, eX = new T.Vector3(1, 0, 0).transformDirection(W), punto = (x: number, y: number, z: number) => new T.Vector3(x, y, z).applyMatrix4(W), dirr = (x: number, y: number, z: number) => new T.Vector3(x, y, z).transformDirection(W)
  const pl = P.worldToLocal(vt.setFromMatrixPosition(pel.matrixWorld).clone()); g.position.y += M.as[0] + .1 - pl.y; g.position.z += M.as[1] - pl.z; g.position.x -= pl.x; g.updateWorldMatrix(true, true)
  const fin = new Map<string, T.Quaternion>(); for (const n of ['L_Foot', 'R_Foot', 'L_Hand', 'R_Hand', 'Head']) fin.set(n, b(n).getWorldQuaternion(new T.Quaternion()))
  const tr = ['Spine', 'Spine1', 'Spine2'].map(b).filter(Boolean); for (const s of tr) giraMundo(s, q1.setFromAxisAngle(eX, M.tronco / tr.length))
  for (const [l, s] of [['L', 1], ['R', -1]] as [string, number][]) { const m = M.ped, a = giro + (s > 0 ? 0 : Math.PI), py = m ? m[1] + Math.cos(a) * m[2] : M.pie[1], pz = m ? m[0] + Math.sin(a) * m[2] : M.pie[2]
    alcanza(b(l + '_Thigh'), b(l + '_Calf'), b(l + '_Foot'), punto(s * M.pie[0], py + .1, pz - .07), dirr(s * .34, .55, 1)); alcanza(b(l + '_UpperArm'), b(l + '_Forearm'), b(l + '_Hand'), punto(s * M.mano[0], M.mano[1] + .02, M.mano[2] - .075), dirr(s * .7, -1, -.35)) }
  for (const [n, q0] of fin) { let q = q0; const o = b(n); o.parent!.getWorldQuaternion(q2); if (n === 'Head') q = q.clone().premultiply(q1.setFromAxisAngle(eX, M.tronco * .25)); if (n.endsWith('Hand')) q = q.clone().premultiply(q1.setFromAxisAngle(eX, .2)); o.quaternion.copy(q2.invert().multiply(q)); o.updateWorldMatrix(false, true) }
  for (const l of ['L', 'R']) for (let d = 1; d < 5; d++) for (const [f, a] of [['', .75], ['1', .95], ['2', .6]] as [string, number][]) { const o = hs.get(`Bip01_${l}_Finger${d}${f}`); if (o) o.quaternion.multiply(q1.setFromAxisAngle(eje, -a)) }
}
