// Coches, motos y bicis de verdad: modelos libres (Creative Commons BY, ver datos/autores.ts) pasados a un formato ligero.
import * as T from 'three'
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js'
import { RUTA } from '../../ruta.ts'
import { vidrio } from './mats.ts'
import { patea } from './luzpie.ts'
type V3 = [number, number, number]
interface Mat { k?: string; c: V3; m: number; r: number; a: number; e?: [V3, number]; t?: string; nt?: string; mt?: string; f?: number[] }
interface Malla { parte: number; mat: number; geo: T.BufferGeometry }
export interface Modelo { med: V3; r: { c: V3; r: number; del: boolean }[]; mats: Mat[]; mallas: Malla[] }
const cache = new Map<string, Promise<Modelo>>()
export const traeModelo = (n: string) => { let p = cache.get(n); if (!p) { p = Promise.all([fetch(`${RUTA}coches/${n}.bin`).then(r => { if (!r.ok) throw new Error(n); return r.arrayBuffer() }), MeshoptDecoder.ready]).then(([b]) => abre(b)); p.catch(() => cache.delete(n)); cache.set(n, p) } return p }
function abre(buf: ArrayBuffer): Modelo {
  const n = new DataView(buf).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), o = 4 + n
  const mallas = h.meshes.map((q: any): Malla => { const V = new Uint8Array(q.n * q.st), I = new Uint8Array(q.ni * 4); MeshoptDecoder.decodeVertexBuffer(V, q.n, q.st, new Uint8Array(buf, o + q.v[0], q.v[1])); MeshoptDecoder.decodeIndexBuffer(I, q.ni, 4, new Uint8Array(buf, o + q.i[0], q.i[1])); const d = new DataView(V.buffer), P = new Float32Array(q.n * 3), N = q.f ? new Int16Array(q.n * 3) : new Int8Array(q.n * 3), U = q.ul ? new Float32Array(q.n * 2) : null
    for (let i = 0; i < q.n; i++) { const b = i * q.st; for (let k = 0; k < 3; k++) { P[i * 3 + k] = q.lo[k] + (q.hi[k] - q.lo[k]) * d.getUint16(b + k * 2, true) / 65535; N[i * 3 + k] = q.f ? d.getInt16(b + 8 + k * 2, true) : d.getInt8(b + 8 + k) } if (U) for (let k = 0; k < 2; k++) U[i * 2 + k] = q.ul[k] + (q.uh[k] - q.ul[k]) * d.getUint16(b + q.st - 4 + k * 2, true) / 65535 }
    const g = new T.BufferGeometry(), i32 = new Uint32Array(I.buffer); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3, true)); if (U) g.setAttribute('uv', new T.BufferAttribute(U, 2)); g.setIndex(new T.BufferAttribute(q.n < 65536 ? new Uint16Array(i32) : i32, 1)); return { parte: q.p, mat: q.m, geo: g } })
  return { med: h.med, r: h.r, mats: h.mats, mallas }
}
const cargador = new T.TextureLoader(), fotos = new Map<string, T.Texture>(), foto = (n: string, col: boolean) => { let t = fotos.get(n); if (!t) { t = cargador.load(`${RUTA}coches/${n}`); t.flipY = false; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; if (col) t.colorSpace = T.SRGBColorSpace; fotos.set(n, t) } return t }
const pieles = new Map<string, T.Material>(), una = (k: string, f: () => T.Material) => { let m = pieles.get(k); if (!m) { m = patea(f()); pieles.set(k, m) } return m }
/** La pintura de un coche: color con un poco de metal y una capa de barniz encima. */
export const pintura = (c: string) => una('pintura' + c, () => new T.MeshPhysicalMaterial({ color: c, metalness: .22, roughness: .42, clearcoat: 1, clearcoatRoughness: .03, side: T.DoubleSide }))
/** Los faros y los pilotos son los mismos para todos: al frenar o de noche brillan más. */
export const faro = () => una('faro', () => new T.MeshStandardMaterial({ color: '#dfe6ec', emissive: '#eaf1ff', emissiveIntensity: .16, roughness: .16, metalness: .2, side: T.DoubleSide })) as T.MeshStandardMaterial
export const piloto = () => una('piloto', () => new T.MeshStandardMaterial({ color: '#6d0a0b', emissive: '#d81414', emissiveIntensity: .55, roughness: .16, side: T.DoubleSide })) as T.MeshStandardMaterial
function piel(q: Mat, color: string): T.Material {
  if (q.k === 'pintura') return pintura(color); const laca = q.k === 'laca'; if (q.k === 'faro') return faro(); if (q.k === 'piloto') return piloto(); if (q.k === 'cristal') return vidrio('luna', '#0b0e10', .5); if (q.k === 'lente') return vidrio('lente', '#dfe6ea', .14)
  return una(JSON.stringify(q), () => { const m = laca ? new T.MeshPhysicalMaterial({ color: new T.Color(...q.c), metalness: q.m, roughness: q.r, clearcoat: 1, clearcoatRoughness: .04, side: T.DoubleSide }) : new T.MeshStandardMaterial({ color: new T.Color(...q.c), metalness: q.m, roughness: q.r, side: T.DoubleSide }); if (q.t) m.map = foto(q.t, true); if (q.nt) m.normalMap = foto(q.nt, false); if (q.mt) m.metalnessMap = m.roughnessMap = foto(q.mt, false); if (q.e) { m.emissive.setRGB(...q.e[0]); m.emissiveIntensity = q.e[1] * .6; if (q.t) m.emissiveMap = m.map } if (q.a < .98) { m.transparent = true; m.opacity = q.a; m.depthWrite = false } return m })
}
export interface Montado { g: T.Group; ruedas: { eje: T.Group; giro: T.Group; del: boolean; r: number }[]; lunas: T.Object3D[]; med: V3 }
/** Monta el coche con sus cuatro ruedas sueltas, el morro hacia +z y el suelo en y = 0. */
export function monta(M: Modelo, color: string): Montado {
  const g = new T.Group(), lunas: T.Object3D[] = [], ruedas = M.r.map(w => { const eje = new T.Group(), giro = new T.Group(); eje.position.set(...w.c); eje.add(giro); g.add(eje); return { eje, giro, del: w.del, r: w.r } })
  for (const { parte, mat, geo } of M.mallas) { const q = M.mats[mat], cl = q.k === 'cristal' || q.k === 'lente' || q.a < .98, m = new T.Mesh(geo, piel(q, color)); m.castShadow = !cl || q.k === 'cristal'; m.receiveShadow = !cl; if (cl) m.renderOrder = q.k === 'lente' ? 4 : 3; if (q.k === 'cristal') lunas.push(m); (parte ? ruedas[parte - 1].giro : g).add(m) }
  return { g, ruedas, lunas, med: M.med }
}
/** Un coche del tráfico: una sola malla, con el color fijo en cada vértice salvo en la chapa. */
export async function moldeReal(n: string): Promise<T.BufferGeometry> { const M = await traeModelo(n), p: number[] = [], no: number[] = [], f: number[] = [], ix: number[] = []; for (const { mat, geo } of M.mallas) { const c = M.mats[mat].f!, b = p.length / 3, P = geo.attributes.position, N = geo.attributes.normal; for (let i = 0; i < P.count; i++) { p.push(P.getX(i), P.getY(i), P.getZ(i)); no.push(N.getX(i), N.getY(i), N.getZ(i)); f.push(c[0], c[1], c[2], c[3]) } const I = geo.index!; for (let i = 0; i < I.count; i++) ix.push(I.getX(i) + b) } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(no, 3)); g.setAttribute('fijo', new T.Float32BufferAttribute(f, 4)); g.setIndex(ix); return g }
