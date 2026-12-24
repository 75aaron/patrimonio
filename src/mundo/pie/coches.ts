// Los coches de tu garaje: todos son modelos de verdad con licencia CC BY 4.0, adaptados. Sus autores están en datos/autores.ts.
import * as T from 'three'
import { RUTA } from '../../ruta.ts'
import { liso, vidrio } from './mats.ts'
import { patea } from './luzpie.ts'
import { monta, traeModelo, pintura, piloto, faro } from './modelo.ts'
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
function piel(t: string, k: string): T.Material {
  const id = t + k; let m = pieles.get(id); if (m) return m; const S = (o: any) => new T.MeshStandardMaterial(o), H: Record<string, () => T.Material> = {
    glass: () => vidrio('coche' + t, '#0b0e10', t === 'audi' ? .82 : .55), lens: () => vidrio('lente', '#dfe6ea', .14), rimDark: () => liso('#15171a', .3, .7), rim: () => liso('#aeb2b6', .24, .95), disc: () => liso('#8b8e92', .36, .9), metal: () => liso('#8f9296', .3, .9), cabin: () => liso('#1b1c1e', .7), led: faro, amber: () => liso('#c8741c', .3), brake: piloto, caliper: () => liso('#a3231c', .4), tyre: () => liso('#17181a', .9), mirror: () => liso('#dfe2e4', .05, 1), gloss: () => liso('#0c0d0e', .12), black: () => liso('#121314', .6),
    plate: () => S({ map: tx('placa_' + t), roughness: .45 }), plastic: () => { const a = tx('plastic_mr', false); return S({ map: tx('plastic'), roughnessMap: a, metalnessMap: a }) }, alloy: () => { const a = tx('alloy_mr', false); return S({ map: tx('alloy'), color: new T.Color(1.6, 1.6, 1.62), roughnessMap: a, metalnessMap: a, metalness: 1, roughness: 1 }) }, tread: () => S({ map: tx('tread'), color: '#9a9a9a', normalMap: tx('tread_nor', false), roughness: .9 }), bright: () => { const a = tx('bright_mr', false); return S({ map: tx('bright'), roughnessMap: a, metalnessMap: a, metalness: 1, roughness: 1 }) }, lamps: () => S({ map: tx('lamps'), normalMap: tx('lamps_nor', false), roughness: .12, metalness: .15 }), crest: () => S({ map: tx('crest'), roughness: .3, metalness: .4 }) }
  m = patea((H[k] ?? H.black)()); pieles.set(id, m); return m
}
const ANTES: Record<string, [string, string]> = { etron: ['audi', '#3d444b'], turbo: ['porsche', '#8c1f1b'] }
/** Qué modelo lleva cada coche. Los que ya no se venden enseñan el real que más se les parece. */
const MODELO: Record<string, string> = { golf: 'golf8', r32: 'golf32', '911': 'p911', db12: 'db11', vespa: 'vespa50', dogma: 'carretera', moto: 'dio', dio: 'dio', auris: 'mazda3', ibiza: 'clio', seat600: 'fiat500', formentor: 'golf8', tesla3: 'mazda3', macan: 'urus', defender: 'claseg', california: 't1', m3: 'mazda3', '296': 'aventador', purosangue: 'urus', phantom: 'ghost', f40: 'huayra', tourbillon: 'chiron', gs: 'panigale' }
/** Cada pieza de un coche, con sus ruedas aparte. */
export interface Coche { g: T.Group; ruedas: { eje: T.Group; giro: T.Group; del: boolean; r: number }[]; med: [number, number, number] }
/** El coche, con el morro hacia +z y las ruedas en el suelo. */
export async function traeCoche(id: string, color?: string): Promise<Coche> {
  const r = ANTES[id]; if (!r) { const M = await traeModelo('c_' + (MODELO[id] ?? id)), m = monta(M, color ?? '#8a8f94'); m.g.name = 'coche'; return m }
  const g = new T.Group(); g.name = 'coche'; for (const { mat, geo } of await carga(r[0])) { const cl = mat === 'glass' || mat === 'lens', m = new T.Mesh(geo, mat === 'paint' ? pintura(color ?? r[1]) : piel(r[0], mat)); m.castShadow = m.receiveShadow = !cl; m.userData.mat = mat; if (cl) m.renderOrder = mat === 'lens' ? 4 : 3; g.add(m) }
  const b = new T.Box3().setFromObject(g).getSize(new T.Vector3()); return { g, ruedas: ruedasDe(g), med: [b.x, b.y, b.z] }
}
export function coche(id: string, lista?: () => void, color?: string): T.Group { const g = new T.Group(); g.name = 'coche'; traeCoche(id, color).then(c => { g.add(c.g); lista?.() }).catch(e => { console.warn('coche', id, e); lista?.() }); return g }
/** En los dos primeros modelos las cuatro ruedas vienen juntas: se separan para que giren. */
function ruedasDe(g: T.Group): Coche['ruedas'] {
  const W = g.children.filter(o => { const m = (o as T.Mesh).userData.mat as string | undefined; return !!m && /tyre|rim|tread|alloy|disc|bright/.test(m) }) as T.Mesh[]; if (!W.length) return []; const R: { b: T.Box3; l: { m: T.Mesh; ix: number[] }[] }[] = [0, 1, 2, 3].map(() => ({ b: new T.Box3(), l: [] })), p = new T.Vector3()
  for (const m of W) { const P = m.geometry.attributes.position, I = m.geometry.index!, S: number[][] = [[], [], [], []]; for (let i = 0; i < I.count; i += 3) { const a = I.getX(i), b = I.getX(i + 1), c = I.getX(i + 2), x = P.getX(a) + P.getX(b) + P.getX(c), z = P.getZ(a) + P.getZ(b) + P.getZ(c); S[(x > 0 ? 0 : 1) + (z > 0 ? 0 : 2)].push(a, b, c) } if (S.some(s => !s.length)) continue; const goma = /tyre|tread/.test(m.userData.mat); S.forEach((s, q) => { R[q].l.push({ m, ix: s }); if (goma) for (const i of s) R[q].b.expandByPoint(p.fromBufferAttribute(P, i)) }) }
  if (R.some(r => r.b.isEmpty())) return []; const o: Coche['ruedas'] = []; R.forEach((r, q) => { const c = r.b.getCenter(new T.Vector3()), eje = new T.Group(), gi = new T.Group(); eje.position.copy(c); eje.add(gi); for (const { m, ix } of r.l) { const G = m.geometry.clone(); G.setIndex(ix); G.translate(-c.x, -c.y, -c.z); const M = new T.Mesh(G, m.material); M.castShadow = M.receiveShadow = true; gi.add(M) } g.add(eje); o.push({ eje, giro: gi, del: q < 2, r: (r.b.max.y - r.b.min.y) / 2 }) }); const ya = new Set(R[0].l.map(l => l.m)); for (const m of ya) g.remove(m); return o
}
