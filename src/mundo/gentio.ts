// La gente de la calle: camina por las aceras, espera el semáforo, cruza por los pasos, se sienta en las terrazas y se aparta si un coche se le echa encima. Cada persona se cuece una vez (sus posturas van en una textura) y luego se repite muchas veces por casi nada.
import * as T from 'three'
import { U } from './ambiente.ts'
import { azar, semaforo, type Callejero, type Tramo } from './calles.ts'
import { piso } from './ciudad.ts'
import { DATOS, alAire } from './exterior.ts'
import { CLIP, figura, suelta, type Gesto } from './gente.ts'
import { ciclo, type Mueble, type Sitio } from './mobiliario.ts'
import { sombraCerca } from './pieza.ts'
/** Quién sale a la calle: cuerpo y, si hace falta, su edad. */
const QUIEN: [string, number?][] = [['Female_Adult_02'], ['Male_Adult_01'], ['Business_Female_04'], ['Male_Adult_14'], ['Female_Adult_11'], ['Business_Male_03'], ['Male_Adult_18', 72], ['Female_Adult_14'], ['Male_Adult_10'], ['Female_Adult_05', 68], ['Female_Child_01'], ['Male_Adult_06']]
type Pose = 'anda' | 'espera' | 'movil' | 'charla' | 'silla'; const POSES: [Pose, Gesto, number, number][] = [['anda', 'anda', 24, 0], ['espera', 'respira', 26, .16], ['movil', 'movil', 34, .18], ['charla', 'charla', 44, .13], ['silla', 'relaja', 34, .2]]
const TOPE = 14, lim = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v)), giro = (a: number) => Math.atan2(Math.sin(a), Math.cos(a))
interface Cuerpo { I: T.InstancedMesh[]; an: T.InstancedBufferAttribute; ini: Record<Pose, number>; paso: number; n: number; esc: number }
const VERT = `uniform highp sampler2D uHue;attribute vec4 skinIndex;attribute vec4 skinWeight;attribute vec3 anim;mat4 gSk;
vec4 hF(int x,int y0,int y1,float k){return mix(texelFetch(uHue,ivec2(x,y0),0),texelFetch(uHue,ivec2(x,y1),0),k);}
mat4 hueso(float b,int y0,int y1,float k){int x=int(b+.5)*3;vec4 a=hF(x,y0,y1,k),c=hF(x+1,y0,y1,k),d=hF(x+2,y0,y1,k);return mat4(a.x,c.x,d.x,0.,a.y,c.y,d.y,0.,a.z,c.z,d.z,0.,a.w,c.w,d.w,1.);}`
const SK = `{int y0=int(anim.x+.5),y1=int(anim.y+.5);gSk=hueso(skinIndex.x,y0,y1,anim.z)*skinWeight.x+hueso(skinIndex.y,y0,y1,anim.z)*skinWeight.y+hueso(skinIndex.z,y0,y1,anim.z)*skinWeight.z+hueso(skinIndex.w,y0,y1,anim.z)*skinWeight.w;}`
const enVert = (s: any, tex: T.Texture) => { s.uniforms.uHue = { value: tex }; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + VERT).replace('#include <uv_vertex>', '#include <uv_vertex>\n' + SK).replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nobjectNormal=mat3(gSk)*objectNormal;').replace(/#include <begin_vertex>/, '#include <begin_vertex>\ntransformed=(gSk*vec4(transformed,1.)).xyz;') }
const chicas = new Map<string, T.Texture>()
/** De lejos no hace falta tanta textura: se reduce para que quepa toda la gente. */
function chica(t: T.Texture, tam: number) { const k = t.uuid + tam; let c = chicas.get(k); if (c) return c; const im = t.image as any; if (!im || im.width <= tam) return t; const cv = document.createElement('canvas'); cv.width = tam; cv.height = Math.max(1, Math.round(tam * im.height / im.width)); const x = cv.getContext('2d')!; x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, cv.width, cv.height); c = new T.CanvasTexture(cv); c.flipY = t.flipY; c.colorSpace = t.colorSpace; c.wrapS = t.wrapS; c.wrapT = t.wrapT; c.anisotropy = 4; chicas.set(k, c); return c }
async function cuece(id: string, edad: number | undefined, tam: number): Promise<Cuerpo | null> {
  const g = await new Promise<T.Group | null>(ok => { const q = figura(id, id, { gesto: 'anda', edad, lista: () => ok(q) }); setTimeout(() => ok(null), 25000) }); if (!g) return null
  const u: any = g.userData, mallas: T.SkinnedMesh[] = []; g.traverse(o => { const m = o as T.SkinnedMesh; if (m.isSkinnedMesh && m.renderOrder < 1) mallas.push(m) }); const S = mallas[0]?.skeleton; if (!S) return null
  const nb = S.bones.length, alto = POSES.reduce((a, p) => a + p[2], 0), D = new Float32Array(nb * 3 * 4 * alto), M = new T.Matrix4(), ini = {} as Record<Pose, number>; let f = 0, paso = 1.1; u.mez.stopAllAction()
  for (const [k, ge, n, dt] of POSES) { const c = u.G(CLIP[ge], u.alto) as T.AnimationClip, a = u.mez.clipAction(c); u.mez.stopAllAction(); a.reset(); a.setEffectiveWeight(1); a.play(); ini[k] = f; if (!dt) paso = c.duration
    for (let i = 0; i < n; i++, f++) { u.mez.setTime(dt ? Math.min(c.duration - .05, .3 + i * dt) : i / n * c.duration); g.updateMatrixWorld(true); for (let b = 0; b < nb; b++) { const e = M.multiplyMatrices(S.bones[b].matrixWorld, S.boneInverses[b]).multiply(mallas[0].bindMatrix).elements, o = (f * nb * 3 + b * 3) * 4; for (let r = 0; r < 3; r++) for (let q = 0; q < 4; q++) D[o + r * 4 + q] = e[q * 4 + r] } } }
  const tex = new T.DataTexture(D, nb * 3, alto, T.RGBAFormat, T.FloatType); tex.needsUpdate = true; const an = new T.InstancedBufferAttribute(new Float32Array(TOPE * 3), 3); an.setUsage(T.DynamicDrawUsage)
  const prof = new Map<T.Texture | null, T.Material>(), I = mallas.filter(m => m.skeleton === S).map(m => {
    const a = m.material as T.MeshStandardMaterial, b = a.clone() as T.MeshStandardMaterial, k0 = Object.hasOwn(a, 'customProgramCacheKey') ? a.customProgramCacheKey.bind(a) : () => a.onBeforeCompile.toString(); if (a.map) b.map = chica(a.map, tam); if (a.normalMap) b.normalMap = tam > 300 ? chica(a.normalMap, tam) : null
    b.onBeforeCompile = (s, r) => { a.onBeforeCompile.call(b, s, r); enVert(s, tex); Object.assign(s.uniforms, DATOS, { uNoche: U.noche }); s.fragmentShader = alAire(s.fragmentShader) }; b.customProgramCacheKey = () => 'gentio|' + k0()
    const ge = new T.BufferGeometry(); for (const k in m.geometry.attributes) ge.setAttribute(k, m.geometry.attributes[k]); ge.setIndex(m.geometry.index); ge.setAttribute('anim', an); const q = new T.InstancedMesh(ge, b, TOPE); q.count = 0; q.frustumCulled = false; q.receiveShadow = true; q.castShadow = true; q.name = a.alphaTest ? 'pelo' : 'cuerpo'
    const mp = a.alphaTest ? b.map : null; let d = prof.get(mp); if (!d) { const w = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: mp, alphaTest: a.alphaTest, side: T.DoubleSide }); w.onBeforeCompile = s => enVert(s, tex); w.customProgramCacheKey = () => 'gentioS'; prof.set(mp, d = w) } q.customDepthMaterial = d; return sombraCerca(q) })
  suelta(g); return { I, an, ini, paso, n: 0, esc: id.includes('Child') ? .97 : 1 }
}
interface Punto { x: number; z: number; /** Para llegar aquí hay que cruzar esta calle, por su final o por su principio. */ cr?: Tramo; fin?: boolean }
export interface Peaton { q: number; e: number; c: number; x: number; z: number; a: number; v: number; vo: number; t: Tramo; s: number; l: 0 | 1; k: number; d: 1 | -1; via: Punto[]; tras?: 'esquina'; f: number; esp: number; huye: number; hx: number; hz: number; cruza: boolean; para: number }
interface Quieto { q: number; e: number; c: number; x: number; y: number; z: number; a: number; p: Pose; f: number }
/** Lo que estorba al andar: a cuántos metros de cada cosa hay que pasar. */
const ESTORBA: Partial<Record<Mueble, [number, number?, boolean?]>> = { terraza: [1.15, 1.05], quiosco: [1.75], metro: [1.8, 1.4, true], bicing: [.9, 2.4], bicis: [1.3], banco: [.85], papelera: [.4], mupi: [.8], jardinera: [.8], buzon: [.45], armario: [.7], columna: [.95], alcorque: [.55], parquimetro: [.4], fuente: [.5], marquesina: [1.1, 1], semaforo: [.35] }
const VACIO: { x: number; z: number; v: number; a: number }[] = []
export class Gentio {
  g = new T.Group(); L: Peaton[] = []; private Q: Quieto[] = []; private C: (Cuerpo | null)[] = []; private est: { x: number; z: number; r: number }[] = []; private k: Callejero; private movil: boolean; private t = 0; private cargando = false; private vez = 0; private o = new T.Object3D(); private col = new T.Color()
  constructor(k: Callejero, movil: boolean) { this.k = k; this.movil = movil }
  /** Va trayendo a la gente de uno en uno, sin parar el juego. */
  async trae() { if (this.cargando) return; this.cargando = true; const N = this.movil ? 5 : QUIEN.length; for (let i = 0; i < N; i++) { try { const c = await cuece(QUIEN[i][0], QUIEN[i][1], this.movil ? 256 : 512); this.C.push(c); if (c) this.g.add(...c.I) } catch (e) { console.warn('gentío', QUIEN[i][0], e); this.C.push(null) } await new Promise(r => setTimeout(r, 60)) } }
  private margen(t: Tramo, fin: boolean) { const n = this.k.n[fin ? t.b : t.a]; return n.t.length > 2 ? n.r + .8 : 0 }
  private punto(t: Tramo, s: number, u: number, m: Partial<Punto> = {}): Punto { const p = this.k.en(t, lim(s, .1, t.L - .1), u); return { x: p.x, z: -p.y, ...m } }
  /** Por dónde se anda en esta acera: entre los árboles y las terrazas, o pegado a la fachada si es estrecha. */
  private fila(t: Tramo, l: 0 | 1, r: number) { const an = t.s[l], sg = l ? 1 : -1; return sg * (t.w / 2 + (an > 5 ? 1.8 + r * (an - 4.9) : an > 3.6 ? an - .75 + r * .2 : an > 2 ? 1.1 + r * (an - 1.7) : an * .6)) }
  private boca(t: Tramo, fin: boolean) { const m = this.margen(t, fin) + 2.75; return fin ? t.L - m : m }
  private esquina(t: Tramo, fin: boolean, l: 0 | 1): { t: Tramo; fin: boolean; l: 0 | 1 } | null {
    const k = this.k, n = fin ? t.b : t.a, P = k.en(t, this.boca(t, fin), this.fila(t, l, .5)); let m: { t: Tramo; fin: boolean; l: 0 | 1 } | null = null, D = 24
    for (const i of k.n[n].t) { const q = k.t[i]; if (q === t || q.c < 1 || q.c > 5 || q.L < 9 || q.a === q.b) continue; const f = q.b === n; for (const j of [0, 1] as const) { if (q.s[j] < 1.2) continue; const E = k.en(q, this.boca(q, f), this.fila(q, j, .5)), d = Math.hypot(E.x - P.x, E.y - P.y); if (d >= D) continue; let mal = false; for (let w = 1; w < 8 && !mal; w++) { const x = P.x + (E.x - P.x) * w / 8, y = P.y + (E.y - P.y) * w / 8, e = k.busca(x, y, z => z.c > 0 && z.c < 6, 30); mal = !!e && e.d < e.t.w / 2 - .3 || !!k.pared(x, y, .25) } if (!mal) { D = d; m = { t: q, fin: f, l: j } } } }
    return m
  }
  private decide(p: Peaton) {
    const t = p.t, fin = p.d > 0, s = this.boca(t, fin), sg = p.l ? 1 : -1, w = t.w / 2, otra = (1 - p.l) as 0 | 1, puede = t.s[otra] >= 1.2 && t.c < 5 && this.margen(t, fin) > 0, E = this.esquina(t, fin, p.l), r = Math.random()
    const cruza = () => { p.via = [this.punto(t, s, sg * (w + .55)), this.punto(t, s, -sg * (w + .7), { cr: t, fin })]; p.l = otra; p.s = s; p.tras = 'esquina'; if (Math.random() < .3) { p.d = -p.d as 1 | -1; p.tras = undefined } }
    const dobla = () => { p.t = E!.t; p.l = E!.l; p.d = E!.fin ? -1 : 1; p.s = this.boca(E!.t, E!.fin); p.via = [this.punto(E!.t, p.s, this.fila(E!.t, E!.l, p.k))]; if (puede2() && Math.random() < .5) { p.d = -p.d as 1 | -1 } }, puede2 = () => { const q = E!.t; return q.s[1 - E!.l] >= 1.2 && q.c < 5 && this.margen(q, E!.fin) > 0 }
    if (p.tras && E) { p.tras = undefined; p.t = E.t; p.l = E.l; p.d = E.fin ? -1 : 1; p.s = this.boca(E.t, E.fin); p.via = [this.punto(E.t, p.s, this.fila(E.t, E.l, p.k))]; return } p.tras = undefined
    if (E && (r < .55 || !puede)) dobla(); else if (puede) cruza(); else p.d = -p.d as 1 | -1
  }
  /** ¿Se puede cruzar ahora esta calle? Con semáforo manda la luz; sin él, que no venga nadie. */
  private paso_(t: Tramo, fin: boolean, p: Peaton, autos: typeof VACIO) {
    const n = fin ? t.b : t.a, luz = fin ? semaforo(this.k, t) : this.k.n[n].t.some(i => { const q = this.k.t[i]; return q !== t && q.b === n && semaforo(this.k, q) }); if (luz) { const e = this.k.en(t, fin ? t.L - .1 : .1), c = ciclo(n, Math.atan2(e.dy, e.dx), this.t); return c > 21.5 && c < 42 - t.w / 1.5 - 1 }
    return p.esp > 6 || !autos.some(o => { const dx = p.x - o.x, dz = p.z - o.z, d = Math.hypot(dx, dz); return Math.abs(o.v) > 1.4 && d < 7 + Math.abs(o.v) * 2.4 && dx * Math.sin(o.a) + dz * Math.cos(o.a) > 0 })
  }
  private nace(cx: number, cz: number, primero: boolean) {
    const k = this.k, n = this.C.length; if (!n) return; for (let i = 0; i < 6; i++) { const g = Math.random() * 6.283, R = primero ? 8 + Math.random() * 95 : 72 + Math.random() * 38, e = k.busca(cx + Math.cos(g) * R, -cz + Math.sin(g) * R, t => t.c > 0 && t.c < 5 && t.L > 22 && (t.s[0] >= 1.2 || t.s[1] >= 1.2), 0); if (!e || e.d > 40) continue; let l = +(Math.random() < .5) as 0 | 1; if (e.t.s[l] < 1.2) l = (1 - l) as 0 | 1
      const r = Math.random(), s = lim(e.s, 6, e.t.L - 6), P = this.punto(e.t, s, this.fila(e.t, l, r)); if (k.pared(P.x, -P.z, .3) || this.L.some(o => Math.abs(o.x - P.x) + Math.abs(o.z - P.z) < 1.6)) continue; const nino = Math.random(); let q = Math.floor(Math.random() * n); if (QUIEN[q][0].includes('Child') && nino < .6) q = (q + 3) % n; if (!this.C[q] || this.L.some(o => o.q === q && Math.abs(o.x - P.x) + Math.abs(o.z - P.z) < 26)) continue
      const viejo = (QUIEN[q][1] ?? 30) > 60, d = Math.random() < .5 ? 1 : -1; this.L.push({ q, e: .95 + Math.random() * .09, c: Math.floor(Math.random() * 6), x: P.x, z: P.z, a: Math.atan2(e.dx, -e.dy) + (d < 0 ? Math.PI : 0), v: 0, vo: viejo ? .85 + Math.random() * .15 : 1.15 + Math.random() * .4, t: e.t, s, l, k: r, d, via: [], f: Math.random() * 9, esp: 0, huye: 0, hx: 0, hz: 0, cruza: false, para: 0 }); return }
  }
  /** Los que están sentados o esperando: salen de las terrazas, los bancos y las paradas que hay cerca. */
  sitios(M: Sitio[], x: number, z: number) {
    this.est = []; this.Q = []; const C = M.map(m => ({ m, d: Math.hypot(m.x - x, m.z - z) })).filter(q => q.d < 95).sort((a, b) => a.d - b.d), T0 = this.movil ? 7 : 30, no = U.noche.value > .75
    for (const { m, d } of C) { const E = ESTORBA[m.m]; if (E) for (const j of E[1] ? [E[1], -E[1]] : [0]) this.est.push(E[2] ? { x: m.x + Math.sin(m.a) * j, z: m.z + Math.cos(m.a) * j, r: E[0] } : { x: m.x + Math.cos(m.a) * j, z: m.z - Math.sin(m.a) * j, r: E[0] }); if (d > 75 || this.Q.length >= T0) continue; const h = Math.round(m.x * 3 + m.z * 7) & 65535, r = (n: number) => azar(h * 17 + n), n = this.movil ? 5 : QUIEN.length
      const pon = (X: number, Z: number, a: number, p: Pose, i: number, y = 0) => { const s = Math.sin(m.a), c = Math.cos(m.a); let q = Math.floor(r(i + 40) * n); if (QUIEN[q]?.[0].includes('Child')) q = (q + 1) % n; this.Q.push({ q, e: .96 + r(i + 60) * .07, c: Math.floor(r(i + 70) * 6), x: m.x + X * c + Z * s, y: m.y + y, z: m.z - X * s + Z * c, a: m.a + a, p, f: r(i + 80) * 60 }) }
      if (m.m === 'terraza') { for (const [j, mx, mz] of [[0, -1.05, 0], [1, 1.05, .1]]) if (r(j) < (no ? .8 : .55)) { const n2 = 1 + Math.floor(r(j + 2) * 2.7), i0 = Math.floor(r(j + 5) * 4); for (let i = 0; i < n2; i++) { const b = ((i0 + i * (n2 === 2 ? 2 : 1)) % 4) * Math.PI / 2 + .3; pon(mx + Math.sin(b) * .62, mz + Math.cos(b) * .62, b + Math.PI, 'silla', j * 8 + i) } } }
      else if (m.m === 'banco' && r(1) < .3) pon(r(2) < .5 ? -.45 : .4, .02, 0, 'silla', 1); else if (m.m === 'marquesina') { const n2 = 1 + Math.floor(r(1) * 3); for (let i = 0; i < n2; i++) pon(-1.5 + i * 1.3 + r(i + 3) * .4, .2 + r(i + 6) * .6, (r(i + 9) - .5) * .9, r(i + 12) < .6 ? 'movil' : 'espera', i) } else if (m.m === 'quiosco' && r(1) < .8 && !no) pon(r(2) - .5, 1.25, Math.PI + (r(3) - .5) * .4, 'espera', 1) }
  }
  /** @param yo tu coche: posición, rumbo, velocidad y medidas. */
  paso(dt: number, t: number, cam: T.Vector3, dir: T.Vector3 | null, cx: number, cz: number, yo: { x: number; z: number; a: number; v: number; l: number; w: number } | null, autos: typeof VACIO = VACIO) {
    this.t = t; const n = this.C.length, k = this.k, L = this.L, no = U.noche.value; if (!n) return; const quiero = Math.round((this.movil ? 13 : 46) * Math.min(1, n / (this.movil ? 3 : 6)) * (no > .75 ? .5 : 1)); if (L.length < quiero) { const nada = L.length < quiero * .6 && t < 40; for (let i = 0; i < (nada ? 6 : 1); i++) this.nace(cx, cz, nada) }
    const fx = yo ? Math.sin(yo.a) : 0, fz = yo ? Math.cos(yo.a) : 0
    for (let i = L.length - 1; i >= 0; i--) {
      const p = L[i], D = Math.hypot(p.x - cx, p.z - cz); if (D > 125) { L.splice(i, 1); continue }
      if (yo && D < 45) { const rx = p.x - yo.x, rz = p.z - yo.z, ad = rx * fx + rz * fz, la = rx * fz - rz * fx, sv = yo.v < 0 ? -1 : 1, V = Math.abs(yo.v), lado = la > 0 ? 1 : -1; if (V > 1.6 && Math.abs(la) < yo.w / 2 + .75 && ad * sv > -yo.l / 2 && ad * sv < yo.l / 2 + 1.6 + V * 1.15) { p.huye = Math.max(p.huye, .55); p.hx = fz * lado; p.hz = -fx * lado }
        if (Math.abs(la) < yo.w / 2 + .32 && Math.abs(ad) < yo.l / 2 + .3) { const e = yo.w / 2 + .34 - Math.abs(la); p.x += fz * lado * e; p.z -= fx * lado * e; if (V > 1) p.huye = .8 } }
      let vm = p.vo, obj: { x: number; z: number }; if (p.huye > 0) { p.huye -= dt; vm = 4.4; obj = { x: p.x + p.hx * 3, z: p.z + p.hz * 3 }; p.a += lim(giro(Math.atan2(p.hx, p.hz) - p.a), -14 * dt, 14 * dt); p.v += (vm - p.v) * Math.min(1, dt * 12); p.x += p.hx * p.v * dt; p.z += p.hz * p.v * dt; p.f += p.v * dt; continue }
      if (p.via.length) { const q = p.via[0]; obj = q; const d = Math.hypot(q.x - p.x, q.z - p.z); if (q.cr && !p.cruza) { if (this.paso_(q.cr, !!q.fin, p, autos)) { p.cruza = true; p.esp = 0 } else { p.esp += dt; vm = 0 } } if (p.cruza) vm = Math.max(vm, 1.45); if (d < .5) { if (q.cr) p.cruza = false; p.via.shift(); if (!p.via.length && p.tras) this.decide(p) } }
      else { const s1 = this.boca(p.t, true), s0 = this.boca(p.t, false), u = this.fila(p.t, p.l, p.k), q = k.en(p.t, lim(p.s + p.d * 1.4, .1, p.t.L - .1), u); obj = { x: q.x, z: -q.y }; const h = k.en(p.t, lim(p.s, .1, p.t.L - .1), u); if (Math.hypot(h.x - p.x, -h.y - p.z) < 1.8) p.s += p.d * p.v * dt; if (p.d > 0 ? p.s > s1 - .4 : p.s < s0 + .4) this.decide(p) }
      if (p.para > 0) { p.para -= dt; vm = 0 }
      let dx = obj.x - p.x, dz = obj.z - p.z; if (!p.cruza && vm > 0) for (const e of this.est) { const ex = p.x - e.x, ez = p.z - e.z, q = Math.hypot(ex, ez); if (q < e.r + .3 && q > .01) { const m = (e.r + .3 - q) / q * 5, l = Math.hypot(dx, dz) || 1, tg = Math.sign(ex * dz - ez * dx) || 1; dx += ex * m - ez / q * tg * -.0 * l; dz += ez * m; if (q < e.r) { p.x += ex / q * Math.min(e.r - q, dt * 1.6); p.z += ez / q * Math.min(e.r - q, dt * 1.6) } } }
      const q = Math.atan2(dx, dz), da = giro(q - p.a); p.a += lim(da, -4.5 * dt, 4.5 * dt); p.v += (vm * (Math.abs(da) > 1.2 ? .35 : 1) - p.v) * Math.min(1, dt * 5); p.x += Math.sin(p.a) * p.v * dt; p.z += Math.cos(p.a) * p.v * dt; p.f += p.v > .15 ? p.v * dt : dt; if ((i + this.vez) % 4 === 0 && D < 90) { const w = k.pared(p.x, -p.z, .32); if (w) { p.x += w.x * Math.min(w.d, .25); p.z -= w.y * Math.min(w.d, .25) } }
    } this.vez++
    this.pinta(cam, dir, t)
  }
  private pinta(cam: T.Vector3, dir: T.Vector3 | null, t: number) {
    const V: { d: number; p?: Peaton; q?: Quieto }[] = []; const ve = (x: number, z: number) => { const dx = x - cam.x, dz = z - cam.z, d = Math.hypot(dx, dz); return d > 12 && dir && dx * dir.x + dz * dir.z < -2 ? -1 : d }; for (const p of this.L) { const d = ve(p.x, p.z); if (d >= 0) V.push({ d, p }) } for (const q of this.Q) { const d = ve(q.x, q.z); if (d >= 0) V.push({ d, q }) } V.sort((a, b) => a.d - b.d); for (const c of this.C) if (c) c.n = 0; const ns = this.C.map(() => 0), o = this.o
    for (const { d, p, q } of V) { const w = (p ?? q)!, j = w.q, c = this.C[j]; if (!c || c.n >= TOPE) continue; let pose: Pose, fr: number, y: number; if (p) { const anda = p.v > .15; pose = anda ? 'anda' : 'espera'; y = piso(p.x, -p.z) + (p.cruza ? .09 : .215); if (anda) fr = p.f / (c.paso * 1.22 * p.e) * 24; else fr = t * 6 + p.f * 11; o.position.set(p.x, y, p.z) } else { pose = q!.p; const P = POSES.find(x => x[0] === pose)!; fr = t / P[3] + q!.f; o.position.set(q!.x, q!.y, q!.z) }
      const N = POSES.find(x => x[0] === pose)![2], ini = c.ini[pose]; let a: number, b: number; const fl = Math.floor(fr), mz = fr - fl; if (pose === 'anda') { a = fl % N; b = (a + 1) % N } else { const v = (i: number) => { const m = i % (2 * N - 2); return m < N ? m : 2 * N - 2 - m }; a = v(fl); b = v(fl + 1) }
      o.rotation.set(0, w.a, 0); o.scale.setScalar(w.e * c.esc); o.updateMatrix(); for (const I of c.I) { I.setMatrixAt(c.n, o.matrix); if (I.name === 'cuerpo') I.setColorAt(c.n, this.col.set(TINTES[w.c])) } c.an.setXYZ(c.n, ini + a, ini + b, mz); if (d < 34) ns[j] = c.n + 1; c.n++ }
    this.C.forEach((c, i) => { if (!c) return; c.an.needsUpdate = true; for (const I of c.I) { I.count = c.n; I.visible = c.n > 0; I.userData.ns = ns[i]; I.instanceMatrix.needsUpdate = true; if (I.instanceColor) I.instanceColor.needsUpdate = true } })
  }
}
const TINTES = ['#ffffff', '#f1ebe2', '#dfe4ea', '#e9dcd2', '#d6d9d2', '#f4f1f4']
