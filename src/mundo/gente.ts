// Personas de verdad: cuerpos y caras escaneados (Microsoft Rocketbox, licencia MIT) con gestos grabados.
// La cara la eliges tú y el cuerpo lo pone la ropa: comparten esqueleto, así que cualquier cara va con cualquier conjunto.
import { RUTA } from '../ruta.ts'
import * as T from 'three'
import { CARAS, caraDe } from '../datos/caras.ts'
export { CARAS }
export interface Aspecto { piel: number; pelo: number; tono: number; cuerpo: number; sexo?: number; cara?: string }
export type Gesto = 'quieto' | 'respira' | 'habla' | 'mesa' | 'silla' | 'piensa' | 'movil' | 'anda'
const CLIP: Record<Gesto, string> = { quieto: 'idle_neutral_01', respira: 'idle_breathe_01', habla: 'gestic_talk_neutral_01', mesa: 'sit_table_idle_neutral_01', silla: 'sit_chair_idle_neutral_01', piensa: 'sit_table_gestic_thoughtful', movil: 'cell_phone_textmessage', anda: 'walk_neutral' }
export const CUERPO: Record<string, [string, string]> = {
  basico: ['Male_Adult_16', 'Female_Adult_08'], trabajo: ['Construction_Male_08', 'Construction_Female_01'], startup: ['Male_Adult_04', 'Female_Adult_01'], smart: ['Male_Adult_08', 'Female_Adult_05'], creativo: ['Male_Adult_09', 'Female_Adult_09'],
  blazer: ['Male_Adult_03', 'Female_Adult_14'], traje: ['Business_Male_02', 'Business_Female_01'], medida: ['Business_Male_05', 'Business_Female_04'], discreto: ['Male_Adult_02', 'Female_Adult_07'], gala: ['Business_Male_01', 'Female_Party_02'],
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
const gestos = memo(async s => { const { j, de } = await lee(`${RUTA}gente/gestos-${s}.bin`), m = new Map<string, T.AnimationClip>(); return (k: string, alto: number) => { const id = k + alto.toFixed(1); let c = m.get(id); if (c) return c; const q = j.c[k], D = de(k, Int16Array), P = de(k + '_p', Float32Array), dt = 1 / j.fps, dur = (q.n - 1) * dt, ts = Float32Array.from({ length: q.n }, (_, i) => i * dt), tr: T.KeyframeTrack[] = []; let o = 0
  for (const [h, n] of q.h as [string, number][]) { const v = new Float32Array(n * 4); for (let i = 0; i < n * 4; i++) v[i] = D[o + i] / 32767; o += n * 4; tr.push(new T.QuaternionKeyframeTrack(h + '.quaternion', n > 1 ? ts : new Float32Array([0]), v)) }
  const base = s === 'f' ? 91.9 : 89.5, p = new Float32Array(q.n * 3); for (let i = 0; i < q.n; i++) { p[i * 3] = P[i * 3]; p[i * 3 + 1] = P[i * 3 + 1] * alto / base; p[i * 3 + 2] = k.startsWith('walk') ? 0 : P[i * 3 + 2] } tr.push(new T.VectorKeyframeTrack('Bip01.position', ts, p)); c = new T.AnimationClip(id, dur, tr); m.set(id, c); return c } })
const cargador = new T.TextureLoader(), tex = memo(async k => { const [f, c] = k.split('|'), t = await cargador.loadAsync(`${RUTA}gente/${f}.webp`); if (c) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t })
const tonos = memo(async () => (await fetch(RUTA + 'gente/tonos.json')).json()), lin = (c: number[]) => new T.Color(c[0] / 255, c[1] / 255, c[2] / 255).convertSRGBToLinear()
/** Iguala la piel del cuerpo con la de la cara: solo toca lo que tiene color de piel. */
function piel(m: T.MeshStandardMaterial, de: T.Color, a: T.Color, negro: boolean) {
  m.onBeforeCompile = s => { s.uniforms.uDe = { value: de }; s.uniforms.uA = { value: a }; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uDe,uA;').replace('#include <map_fragment>', `#include <map_fragment>
  { vec3 c=diffuseColor.rgb,W=vec3(.3,.59,.11); float L=dot(c,W),D=dot(uDe,W); float d=distance(c/(L+.01),uDe/(D+.01)); float k=(1.-smoothstep(.16,.42,d))*smoothstep(.1,.32,L/D)*(1.-smoothstep(2.4,3.4,L/D)); diffuseColor.rgb=mix(c,min(c*uA/uDe,vec3(1.)),k); ${negro ? 'float r=c.r-max(c.g,c.b); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.012),smoothstep(.02,.08,r)*(1.-k));' : ''} }`) }
  m.customProgramCacheKey = () => 'piel' + negro
}
const mats = new Map<string, Promise<T.Material>>()
function material(id: string, k: string, cara: string, ropa: string) {
  const c = k === 'ropa' ? `${id}|${k}|${cara}|${ropa === 'gala'}` : `${id}|${k}`; let p = mats.get(c); if (p) return p
  p = (async () => {
    const con = k !== 'pelo' && !(k === 'gafas'), [map, nm, tn] = await Promise.all([tex(`${id}_${k}|c`), con ? tex(`${id}_${k}_n`).catch(() => null) : null, tonos('')])
    if (k === 'pelo' || k === 'gafas') return new T.MeshStandardMaterial({ map, transparent: false, alphaTest: k === 'pelo' ? .42 : .3, side: T.DoubleSide, roughness: k === 'pelo' ? .62 : .25, metalness: 0, alphaToCoverage: true })
    const m = new T.MeshPhysicalMaterial({ map, normalMap: nm ?? undefined, roughness: k === 'cara' ? .52 : k === 'casco' ? .35 : .82, metalness: 0 }); m.normalScale.setScalar(k === 'cara' ? .8 : 1); if (k === 'cara') { m.specularIntensity = .6; m.sheen = .25; m.sheenRoughness = .5; m.sheenColor.set('#a8543c') } else if (k === 'ropa') { m.specularIntensity = .45; m.sheen = .18; m.sheenRoughness = .7; m.sheenColor.set('#ffffff') }
    if (k === 'ropa') { const a = tn[id]?.m, b = tn[cara]?.m ?? tn[cara]?.c; if (a && b) piel(m, lin(a), lin(id === cara ? a : b), ropa === 'gala' && id.includes('Business_Male')) }
    return m
  })(); p.catch(() => mats.delete(c)); mats.set(c, p); return p
}
export interface Opc { gesto?: Gesto; cuerpo?: string; lista?: () => void }
/** Devuelve el grupo al momento y lo rellena cuando llegan los datos (en metros, con los pies en y = 0). */
export function persona(a: Aspecto, ropa: string, o: Opc = {}): T.Group { return figura(caraDe(a), o.cuerpo ?? CUERPO[ropa]?.[a.sexo === 1 ? 1 : 0] ?? caraDe(a), o, ropa) }
export function figura(cara: string, cuerpo = cara, o: Opc = {}, ropa = ''): T.Group {
  const g = new T.Group(), u: any = g.userData; u.gente = true; u.vive = true
  ;(async () => {
    const [B, C, G] = await Promise.all([molde(cuerpo), molde(cara), gestos(/Female/.test(cuerpo) ? 'f' : 'm')]); const dentro = new T.Group(); dentro.scale.setScalar(.01)
    const hs = new Map<string, T.Bone>(), raiz = new T.Bone(); raiz.name = 'Bip01'; hs.set('Bip01', raiz); dentro.add(raiz); let alto = 90
    { const m = new T.Matrix4(); if (B.j.padre) m.fromArray(B.j.padre); if (B.j.h[0].n === 'Bip01') { raiz.position.fromArray(B.j.h[0].p); raiz.quaternion.fromArray(B.j.h[0].q) } else m.decompose(raiz.position, raiz.quaternion, raiz.scale); const ip = B.j.h.findIndex((h: any) => h.n === 'Bip01_Pelvis'); alto = B.inv[ip].clone().invert().elements[13]; if (alto < 40) alto = 90 }
    const suma = (H: any[]) => { const N = H.filter(h => !hs.has(h.n)); for (const h of N) { const b = new T.Bone(); b.name = h.n; b.position.fromArray(h.p); b.quaternion.fromArray(h.q); hs.set(h.n, b) } for (const h of N) (hs.get(H[h.e]?.n) ?? raiz).add(hs.get(h.n)!) }; suma(B.j.h); suma(C.j.h)
    if (cara !== cuerpo) for (const h of C.j.h) { const p = C.j.h[h.e]?.n; if (p === 'Bip01_Head' || p === 'Bip01_MJaw') { const b = hs.get(h.n)!; b.position.fromArray(h.p); b.quaternion.fromArray(h.q) } }
    const esq = (M: Molde) => new T.Skeleton(M.j.h.map((h: any) => hs.get(h.n)!), M.inv), eB = esq(B), eC = cara === cuerpo ? eB : esq(C)
    const partes: [Molde, string, string, T.Skeleton][] = [[B, 'ropa', cuerpo, eB], [C, 'cara', cara, eC]]; if (B.geo.casco) partes.push([B, 'casco', cuerpo, eB]); if (C.geo.pelo && !B.geo.casco) partes.push([C, 'pelo', cara, eC]); if (C.geo.gafas) partes.push([C, 'gafas', cara, eC])
    const mt = await Promise.all(partes.map(([, k, id]) => material(id, k, cara, ropa)))
    if (!u.vive) return
    partes.forEach(([M, k, , e], i) => { const m = new T.SkinnedMesh(M.geo[k], mt[i]); m.bind(e, M.bind); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; dentro.add(m) })
    g.add(dentro); u.mez = new T.AnimationMixer(dentro); u.alto = alto; u.G = G; u.hs = hs; u.par = [hs.get('Bip01_LEyeBlinkTop'), hs.get('Bip01_REyeBlinkTop')].filter(Boolean).map(b => ({ b, y: b!.position.clone(), f: hs.get(b!.name.replace('Top', 'Bottom'))?.position.clone() })); u.boca = hs.get('Bip01_MJaw'); u.boca0 = u.boca?.quaternion.clone(); gesto(g, u.pide ?? o.gesto ?? 'quieto'); o.lista?.()
  })().catch(e => console.warn('persona', cara, cuerpo, e))
  return g
}
export function gesto(g: T.Group, k: Gesto) { const u: any = g.userData; u.pide = k; if (!u.mez || u.gesto === k) return; const a = u.mez.clipAction(u.G(CLIP[k], u.alto)); if (u.act) { a.reset(); a.crossFadeFrom(u.act, .35, false) } a.play(); u.act = a; u.gesto = k; u.t = undefined }
const eje = new T.Vector3(0, 0, 1), qq = new T.Quaternion()
export function animaPersona(g: T.Group, t: number, f = 0) {
  const u: any = g.userData; if (!u.mez) return; if (u.t === undefined) { u.t = t; u.mez.update(f * 1.7 % 9) } u.mez.update(Math.min(.1, Math.max(0, t - u.t))); u.t = t
  const c = (t + f * 1.31) % (3.4 + f % 2), k = c < .16 ? 1 - Math.abs(c / .08 - 1) : 0; for (const p of u.par) if (p.f) p.b.position.lerpVectors(p.y, p.f, k * .86)
  if (u.boca && u.gesto === 'habla') { const v = Math.max(0, Math.sin(t * 11 + f) * Math.sin(t * 3.1 + f) + .15) * .09; u.boca.quaternion.copy(u.boca0).multiply(qq.setFromAxisAngle(eje, -v)) }
}
export const suelta = (g: T.Group) => { g.userData.vive = false; g.userData.mez?.stopAllAction() }
