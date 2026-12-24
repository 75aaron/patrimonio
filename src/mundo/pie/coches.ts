// Los coches de tu garaje. Dos modelos reales: Audi e-tron GT © gbarzu y Porsche 911 (930) Turbo © Karol Miklas (Lionsharp
// Studios), ambos CC BY 4.0, adaptados. Los demás se levantan con sus medidas reales (carro.ts).
import * as T from 'three'
import { RUTA } from '../../ruta.ts'
import { modelo } from '../modelos.ts'
import { liso, vidrio } from './mats.ts'
import { patea } from './luzpie.ts'
import { arma } from './carro.ts'
import { auto } from '../../datos/autos.ts'
type Parte = { part: string; mat: string; geo: T.BufferGeometry }
const archivos = new Map<string, Promise<Parte[]>>()
const carga = (n: string) => { let p = archivos.get(n); if (!p) { p = fetch(`${RUTA}coches/coche_${n}.bin`).then(r => { if (!r.ok) throw new Error(n); return r.arrayBuffer() }).then(abre); p.catch(() => archivos.delete(n)); archivos.set(n, p) } return p }
function abre(buf: ArrayBuffer): Parte[] {
  const n = new DataView(buf).getUint32(0, true), { meshes } = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), o = 4 + n
  return meshes.map((q: any) => { const P = new Uint16Array(buf, o + q.p, q.n * 3), N = new (q.n16 ? Int16Array : Int8Array)(buf, o + q.nr, q.n * 3), k1 = q.n16 ? 32767 : 127, pos = new Float32Array(q.n * 3), nor = new Float32Array(q.n * 3), uv = new Float32Array(q.n * 2)
    for (let i = 0; i < pos.length; i++) { const k = i % 3; pos[i] = q.lo[k] + (q.hi[k] - q.lo[k]) * P[i] / 65535; nor[i] = N[i] / k1 } if (q.u !== undefined) { const U = new Uint16Array(buf, o + q.u, q.n * 2); for (let i = 0; i < uv.length; i++) { const k = i % 2; uv[i] = q.ul[k] + (q.uh[k] - q.ul[k]) * U[i] / 65535 } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(nor, 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setIndex(new T.BufferAttribute(q.n > 65535 ? new Uint32Array(buf, o + q.i, q.ni).slice() : new Uint16Array(buf, o + q.i, q.ni).slice(), 1)); return { part: q.part, mat: q.mat, geo: g } })
}
const cargador = new T.TextureLoader(), tx = (n: string, c = true) => { const t = cargador.load(`${RUTA}coches/coche_${n}.jpg`); t.flipY = false; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; if (c) t.colorSpace = T.SRGBColorSpace; return t }
const pieles = new Map<string, T.Material>()
export const pintura = (c: string) => { const k = 'pintura' + c; let m = pieles.get(k); if (!m) { m = patea(new T.MeshPhysicalMaterial({ color: c, metalness: .55, roughness: .38, clearcoat: 1, clearcoatRoughness: .03 })); pieles.set(k, m) } return m }
function piel(t: string, k: string): T.Material {
  const id = t + k; let m = pieles.get(id); if (m) return m; const S = (o: any) => new T.MeshStandardMaterial(o), H: Record<string, () => T.Material> = {
    glass: () => vidrio('coche' + t, '#0b0e10', t === 'audi' ? .82 : .55), lens: () => vidrio('lente', '#dfe6ea', .14), rimDark: () => liso('#15171a', .3, .7), rim: () => liso('#aeb2b6', .24, .95), disc: () => liso('#8b8e92', .36, .9), metal: () => liso('#8f9296', .3, .9), cabin: () => liso('#1b1c1e', .7), led: () => S({ color: '#eef3f8', emissive: '#eaf1ff', emissiveIntensity: 1.6, roughness: .2 }), amber: () => liso('#c8741c', .3), brake: () => S({ color: '#5b0d0d', emissive: '#c41414', emissiveIntensity: .5, roughness: .25 }), caliper: () => liso('#a3231c', .4), tyre: () => liso('#17181a', .9), mirror: () => liso('#dfe2e4', .05, 1), gloss: () => liso('#0c0d0e', .12), black: () => liso('#121314', .6),
    plate: () => S({ map: tx('placa_' + t), roughness: .45 }), plastic: () => { const a = tx('plastic_mr', false); return S({ map: tx('plastic'), roughnessMap: a, metalnessMap: a }) }, alloy: () => { const a = tx('alloy_mr', false); return S({ map: tx('alloy'), color: new T.Color(1.6, 1.6, 1.62), roughnessMap: a, metalnessMap: a, metalness: 1, roughness: 1 }) }, tread: () => S({ map: tx('tread'), color: '#9a9a9a', normalMap: tx('tread_nor', false), roughness: .9 }), bright: () => { const a = tx('bright_mr', false); return S({ map: tx('bright'), roughnessMap: a, metalnessMap: a, metalness: 1, roughness: 1 }) }, lamps: () => S({ map: tx('lamps'), normalMap: tx('lamps_nor', false), roughness: .12, metalness: .15 }), crest: () => S({ map: tx('crest'), roughness: .3, metalness: .4 }) }
  m = patea((H[k] ?? H.black)()); pieles.set(id, m); return m
}
/** La funda de los coches que no están a la vista: algodón grueso, con los pliegues del modelo. */
const funda = (c: string, n: T.Texture | null) => { const k = 'funda' + c; let m = pieles.get(k); if (!m) { const t = new T.Color(c).lerp(new T.Color('#3f4245'), .55), f = new T.MeshPhysicalMaterial({ color: t, roughness: .86, normalMap: n, sheen: .5, sheenRoughness: .6, sheenColor: new T.Color('#aab0b8') }); f.normalScale.setScalar(1.2); m = patea(f); pieles.set(k, m) } return m }
export const REALES: Record<string, [string, string]> = { etron: ['audi', '#3d444b'], turbo: ['porsche', '#8c1f1b'] }
/** El coche, con el morro hacia +z y las ruedas en el suelo. */
export function coche(id: string, lista?: () => void, color?: string): T.Group {
  const g = new T.Group(), r = REALES[id]; g.name = 'coche'
  if (!r && auto(id)) { g.add(arma(id, color).g); if (lista) setTimeout(lista); return g }
  if (!r) { const f = modelo('covered_car', { lista: () => { f.traverse(o => { const m = o as T.Mesh; if (m.isMesh) m.material = funda(color ?? '#54585d', (m.material as T.MeshStandardMaterial).normalMap) }); lista?.() } }); g.add(f); return g }
  carga(r[0]).then(P => { for (const { mat, geo } of P) { const cl = mat === 'glass' || mat === 'lens', m = new T.Mesh(geo, mat === 'paint' ? pintura(color ?? r[1]) : piel(r[0], mat)); m.castShadow = m.receiveShadow = !cl; m.userData.mat = mat; if (cl) m.renderOrder = mat === 'lens' ? 4 : 3; g.add(m) } lista?.() }).catch(e => console.warn('coche', id, e)); return g
}
