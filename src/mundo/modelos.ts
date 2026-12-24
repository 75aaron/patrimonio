// Muebles y materiales fotografiados (Poly Haven, licencia CC0), empaquetados para que el juego pese poco.
import * as T from 'three'
import { RUTA } from '../ruta.ts'
const memo = <V,>(f: (k: string) => Promise<V>) => { const m = new Map<string, Promise<V>>(); return (k: string) => { let p = m.get(k); if (!p) { p = f(k); p.catch(() => m.delete(k)); m.set(k, p) } return p } }
const cargador = new T.TextureLoader()
const textura = memo(async k => { const [f, c] = k.split('|'), t = await cargador.loadAsync(`${RUTA}${f}.webp`); t.flipY = c.includes('v'); if (c.includes('c')) t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; return t })
interface Molde { min: number[]; max: number[]; p: { g: T.BufferGeometry; m: T.MeshStandardMaterial }[] }
const molde = memo(async (id): Promise<Molde> => {
  const r = await fetch(`${RUTA}muebles/${id}.bin`); if (!r.ok) throw new Error(id); const b = await r.arrayBuffer(), n = new DataView(b).getUint32(0, true), j = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), o = 4 + n
  return { min: j.min, max: j.max, p: await Promise.all(j.m.map(async (m: any) => {
    const P = new Uint16Array(b, o + m.pos[0], m.pos[1]), N = new Int8Array(b, o + m.nor[0], m.nor[1]), U = new Uint16Array(b, o + m.uv[0], m.uv[1]), c = P.length / 4, pos = new Float32Array(c * 3), nor = new Int8Array(c * 3), uv = new Float32Array(c * 2), [u0, v0, u1, v1] = m.uvm
    for (let i = 0; i < c; i++) { for (let k = 0; k < 3; k++) { pos[i * 3 + k] = j.min[k] + P[i * 4 + k] / 65535 * (j.max[k] - j.min[k]); nor[i * 3 + k] = N[i * 4 + k] } uv[i * 2] = u0 + U[i * 2] / 65535 * (u1 - u0); uv[i * 2 + 1] = v0 + U[i * 2 + 1] / 65535 * (v1 - v0) }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(nor, 3, true)); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setIndex(new T.BufferAttribute(m.g ? new Uint32Array(b, o + m.idx[0], m.idx[1]) : new Uint16Array(b, o + m.idx[0], m.idx[1]), 1))
    const [d, nn, a] = await Promise.all([m.tx.d ? textura(`muebles/${m.tx.d}|c`) : null, m.tx.n ? textura(`muebles/${m.tx.n}|`) : null, m.tx.a ? textura(`muebles/${m.tx.a}|`) : null]), cris = m.tr || m.al === 'BLEND'
    const M = new T.MeshStandardMaterial({ map: d, normalMap: nn, roughnessMap: a, metalnessMap: a, aoMap: a, metalness: a ? 1 : Math.min(m.met, .2), roughness: a ? 1 : m.rug, side: m.ds ? T.DoubleSide : T.FrontSide }); if (m.col && !d) M.color.setRGB(m.col[0], m.col[1], m.col[2])
    if (m.al === 'MASK') { M.alphaTest = .45; M.side = T.DoubleSide } if (cris) { M.transparent = true; M.opacity = .22; M.metalness = 0; M.roughness = .05; M.map = null; M.metalnessMap = M.roughnessMap = null; M.color.set('#f4f7f6'); M.depthWrite = false } return { g, m: M }
  })) }
})
/** Colores por encima del blanco: aclaran una foto oscura sin perder el dibujo. */
const claro = (c: string | undefined, k = 1) => new T.Color(c ?? '#ffffff').multiplyScalar(k)
export interface OpcModelo { esc?: number; x?: [number, number]; tinte?: string; rug?: number; lista?: () => void }
const recortes = new Map<string, T.BufferGeometry>()
/** Algunos archivos traen varias versiones en fila: `x` se queda con las que caen en ese tramo. */
function recorta(id: string, i: number, g: T.BufferGeometry, x: [number, number]) { const k = id + i + x; let r = recortes.get(k); if (r) return r; const P = g.attributes.position, I = g.index!, o: number[] = []; for (let q = 0; q < I.count; q += 3) { const m = (P.getX(I.getX(q)) + P.getX(I.getX(q + 1)) + P.getX(I.getX(q + 2))) / 3; if (m >= x[0] && m < x[1]) o.push(I.getX(q), I.getX(q + 1), I.getX(q + 2)) } r = new T.BufferGeometry(); for (const a in g.attributes) r.setAttribute(a, g.attributes[a]); r.setIndex(o); recortes.set(k, r); return r }
const tintes = new Map<string, T.MeshStandardMaterial>()
export function modelo(id: string, o: OpcModelo = {}): T.Group {
  const g = new T.Group(); g.userData.modelo = id
  molde(id).then(M => { const d = new T.Group(); d.scale.setScalar(o.esc ?? 1); if (o.x) d.position.x = -(o.x[0] + o.x[1]) / 2 * (o.esc ?? 1)
    M.p.forEach((p, i) => { let m = p.m; if ((o.tinte || o.rug) && !m.transparent) { const k = id + i + o.tinte + o.rug; m = tintes.get(k) ?? m.clone(); if (o.tinte) m.color.set(o.tinte); if (o.rug) m.roughness = o.rug; tintes.set(k, m) } const q = new T.Mesh(o.x ? recorta(id, i, p.g, o.x) : p.g, m); q.castShadow = !m.transparent; q.receiveShadow = true; d.add(q) }); g.add(d); o.lista?.() }).catch(e => console.warn('mueble', id, e))
  return g
}
const superficies = new Map<string, T.MeshStandardMaterial>()
/** Material de suelo, pared o tapizado. `m` = metros que cubre la foto; las UV del objeto deben ir en metros. */
export function superficie(id: string, m = 2, x: { tinte?: string; rug?: number; nor?: number; liso?: boolean; luz?: number; giro?: boolean; mate?: boolean; des?: number } = {}): T.MeshStandardMaterial {
  const k = id + m + JSON.stringify(x); let M = superficies.get(k); if (M) return M; M = new T.MeshStandardMaterial({ color: claro(x.tinte, x.luz), roughness: x.rug ?? 1, metalness: 0 }); M.normalScale.setScalar(x.nor ?? 1); M.userData.metros = true; superficies.set(k, M); const f = M
  const pon = (s: string, c: string, h: (t: T.Texture) => void) => textura(`material/${id}_${s}|${c}v`).then(t => { const q = t.clone(); q.repeat.setScalar(1 / m); if (x.giro) q.rotation = Math.PI / 2; q.needsUpdate = true; h(q); f.needsUpdate = true }).catch(() => { })
  if (!x.liso) pon('d', 'c', t => { f.map = t }); if (x.nor !== 0) pon('n', '', t => { f.normalMap = t }); if (!x.mate) pon('a', '', t => { f.roughnessMap = t; if (!x.liso) f.aoMap = t }); if (x.des) f.userData.des = x.des; return f
}
/** Pone las UV en metros para que ninguna textura salga estirada. */
export function uvMetros(g: T.BufferGeometry) { const P = g.attributes.position, N = g.attributes.normal, u = new Float32Array(P.count * 2); for (let i = 0; i < P.count; i++) { const x = Math.abs(N.getX(i)), y = Math.abs(N.getY(i)), z = Math.abs(N.getZ(i)); if (y >= x && y >= z) { u[i * 2] = P.getX(i); u[i * 2 + 1] = P.getZ(i) } else if (x > z) { u[i * 2] = P.getZ(i); u[i * 2 + 1] = P.getY(i) } else { u[i * 2] = P.getX(i); u[i * 2 + 1] = P.getY(i) } } g.setAttribute('uv', new T.BufferAttribute(u, 2)); return g }
