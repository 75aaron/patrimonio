// Personas de verdad: cuerpos y caras escaneados (Microsoft Rocketbox, licencia MIT) con gestos grabados.
// La cara la eliges tú y el cuerpo lo pone la ropa: comparten esqueleto, así que cualquier cara va con cualquier conjunto.
import { RUTA } from '../ruta.ts'
import * as T from 'three'
import { CARAS, caraDe } from '../datos/caras.ts'
export { CARAS }
export interface Aspecto { piel: number; pelo: number; tono: number; cuerpo: number; sexo?: number; cara?: string }
export type Gesto = 'quieto' | 'respira' | 'habla' | 'mesa' | 'silla' | 'piensa' | 'movil' | 'anda' | 'bebe' | 'miramesa' | 'saluda' | 'papeles' | 'rie' | 'mira' | 'relaja' | 'llama' | 'charla'
const CLIP: Record<Gesto, string> = { quieto: 'idle_neutral_01', respira: 'idle_breathe_01', habla: 'gestic_talk_neutral_01', mesa: 'sit_table_idle_neutral_01', silla: 'sit_chair_idle_neutral_01', piensa: 'sit_table_gestic_thoughtful', movil: 'cell_phone_textmessage', anda: 'walk_neutral', bebe: 'drink_idle', miramesa: 'sit_table_idle_look_around', saluda: 'wave_01', papeles: 'documents_idle', rie: 'gestic_laugh_low', mira: 'idle_look_around_01', relaja: 'sit_chair_idle_relaxed_01', llama: 'cell_phone_talk_01', charla: 'gestic_talk_relaxed_01' }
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
const mats = new Map<string, Promise<T.Material>>()
function material(id: string, k: string, cara: string, ropa: string, tinte?: string) {
  const negro = (ropa === 'gala' || ropa === 'terciopelo') && id.includes('Business_Male'), c = k === 'ropa' ? `${id}|${k}|${cara}|${negro}|${tinte ?? ''}` : `${id}|${k}`; let p = mats.get(c); if (p) return p
  p = (async () => {
    const con = k !== 'pelo' && k !== 'puntas' && k !== 'gafas', [map, nm, tn] = await Promise.all([tex(`${id}_${k === 'puntas' ? 'pelo' : k}|c`), con ? tex(`${id}_${k}_n`).catch(() => null) : null, tonos('')])
    if (k === 'gafas') return new T.MeshStandardMaterial({ map, alphaTest: .3, side: T.DoubleSide, roughness: .25, metalness: 0, alphaToCoverage: true })
    /* El pelo va en dos capas: el cuerpo, macizo, y las puntas, que se funden con lo que hay detrás. */
    if (k === 'pelo' || k === 'puntas') { const m = new T.MeshPhysicalMaterial({ map, side: T.DoubleSide, roughness: .74, metalness: 0, specularIntensity: .22, sheen: .35, sheenRoughness: .45, sheenColor: '#4a3a2c' }); if (k === 'pelo') { m.alphaTest = .55; m.alphaToCoverage = true } else { m.alphaTest = .03; m.transparent = true; m.depthWrite = false } return m }
    const m = new T.MeshPhysicalMaterial({ map, normalMap: nm ?? undefined, roughness: k === 'cara' ? .52 : k === 'casco' || k === 'equipo' ? .4 : .82, metalness: 0 }); m.normalScale.setScalar(k === 'cara' ? .8 : 1); if (k === 'cara') { m.specularIntensity = .6; m.sheen = .25; m.sheenRoughness = .5; m.sheenColor.set('#a8543c') } else if (k === 'ropa') { m.specularIntensity = .45; m.sheen = .18; m.sheenRoughness = .7; m.sheenColor.set('#ffffff') }
    if (k === 'ropa') { const a = tn[id]?.m, b = tn[cara]?.m ?? tn[cara]?.c; if (a && b) piel(m, lin(a), lin(id === cara ? a : b), negro, tinte, tn[id]?.[tinte?.[0] === 'a' ? 'l' : tinte?.[0].toLowerCase() ?? 'o'], tinte ? await limites(id) : undefined) }
    return m
  })(); p.catch(() => mats.delete(c)); mats.set(c, p); return p
}
export interface Opc { gesto?: Gesto; cuerpo?: string; lista?: () => void }
/** Devuelve el grupo al momento y lo rellena cuando llegan los datos (en metros, con los pies en y = 0). */
export function persona(a: Aspecto, ropa: string, o: Opc = {}): T.Group { return figura(caraDe(a), o.cuerpo ?? CUERPO[ropa]?.[a.sexo === 1 ? 1 : 0] ?? caraDe(a), o, ropa) }
export function figura(cara: string, conjunto = cara, o: Opc = {}, ropa = ''): T.Group {
  const [cuerpo, tinte] = conjunto.split('|')
  const g = new T.Group(), u: any = g.userData; u.gente = true; u.vive = true
  ;(async () => {
    const [B, C, G] = await Promise.all([molde(cuerpo), molde(cara), gestos(/Female/.test(cuerpo) ? 'f' : 'm')]); const dentro = new T.Group(); dentro.scale.setScalar(.01)
    const hs = new Map<string, T.Bone>(), raiz = new T.Bone(); raiz.name = 'Bip01'; hs.set('Bip01', raiz); dentro.add(raiz); let alto = 90
    { const m = new T.Matrix4(); if (B.j.padre) m.fromArray(B.j.padre); if (B.j.h[0].n === 'Bip01') { raiz.position.fromArray(B.j.h[0].p); raiz.quaternion.fromArray(B.j.h[0].q) } else m.decompose(raiz.position, raiz.quaternion, raiz.scale); const ip = B.j.h.findIndex((h: any) => h.n === 'Bip01_Pelvis'); alto = B.inv[ip].clone().invert().elements[13]; if (alto < 40) alto = 90 }
    const suma = (H: any[]) => { const N = H.filter(h => !hs.has(h.n)); for (const h of N) { const b = new T.Bone(); b.name = h.n; b.position.fromArray(h.p); b.quaternion.fromArray(h.q); hs.set(h.n, b) } for (const h of N) (hs.get(H[h.e]?.n) ?? raiz).add(hs.get(h.n)!) }; suma(B.j.h); suma(C.j.h)
    if (cara !== cuerpo) for (const h of C.j.h) { const p = C.j.h[h.e]?.n; if (p === 'Bip01_Head' || p === 'Bip01_MJaw') { const b = hs.get(h.n)!; b.position.fromArray(h.p); b.quaternion.fromArray(h.q) } }
    const esq = (M: Molde) => new T.Skeleton(M.j.h.map((h: any) => hs.get(h.n)!), M.inv), eB = esq(B), eC = cara === cuerpo ? eB : esq(C)
    const partes: [Molde, string, string, T.Skeleton][] = [[B, 'ropa', cuerpo, eB], [C, 'cara', cara, eC]]; if (B.geo.casco) partes.push([B, 'casco', cuerpo, eB]); if (B.geo.equipo) partes.push([B, 'equipo', cuerpo, eB]); if (C.geo.pelo && !B.geo.casco) partes.push([C, 'pelo', cara, eC], [C, 'puntas', cara, eC]); if (C.geo.gafas) partes.push([C, 'gafas', cara, eC])
    const mt = await Promise.all(partes.map(([, k, id]) => material(id, k, cara, ropa, tinte)))
    if (!u.vive) return
    partes.forEach(([M, k, , e], i) => { const m = new T.SkinnedMesh(M.geo[k === 'puntas' ? 'pelo' : k], mt[i]); m.bind(e, M.bind); m.castShadow = k !== 'puntas'; m.receiveShadow = true; if (k === 'puntas') m.renderOrder = 1; m.frustumCulled = false; dentro.add(m) })
    g.add(dentro); u.mez = new T.AnimationMixer(dentro); u.alto = alto; u.G = G; u.hs = hs; u.par = [hs.get('Bip01_LEyeBlinkTop'), hs.get('Bip01_REyeBlinkTop')].filter(Boolean).map(b => ({ b, y: b!.position.clone(), f: hs.get(b!.name.replace('Top', 'Bottom'))?.position.clone() })); u.boca = hs.get('Bip01_MJaw'); u.boca0 = u.boca?.quaternion.clone(); gesto(g, u.pide ?? o.gesto ?? 'quieto'); o.lista?.()
  })().catch(e => console.warn('persona', cara, cuerpo, e))
  return g
}
export function gesto(g: T.Group, k: Gesto) { const u: any = g.userData; u.pide = k; if (!u.mez || u.gesto === k) return; const a = u.mez.clipAction(u.G(CLIP[k] ?? CLIP.respira, u.alto)); if (u.act) { a.reset(); a.crossFadeFrom(u.act, .35, false) } a.play(); u.act = a; u.gesto = k; u.t = undefined }
const eje = new T.Vector3(0, 0, 1), qq = new T.Quaternion()
export function animaPersona(g: T.Group, t: number, f = 0) {
  const u: any = g.userData; if (!u.mez) return; if (u.t === undefined) { u.t = t; u.mez.update(f * 1.7 % 9) } u.mez.update(Math.min(.1, Math.max(0, t - u.t))); u.t = t
  const c = (t + f * 1.31) % (3.4 + f % 2), k = c < .16 ? 1 - Math.abs(c / .08 - 1) : 0; for (const p of u.par) if (p.f) p.b.position.lerpVectors(p.y, p.f, k * .86)
  if (u.boca && u.gesto === 'habla') { const v = Math.max(0, Math.sin(t * 11 + f) * Math.sin(t * 3.1 + f) + .15) * .09; u.boca.quaternion.copy(u.boca0).multiply(qq.setFromAxisAngle(eje, -v)) }
}
export const suelta = (g: T.Group) => { g.userData.vive = false; g.userData.mez?.stopAllAction(); g.traverse(o => (o as T.SkinnedMesh).skeleton?.dispose()) }
