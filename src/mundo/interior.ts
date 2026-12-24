// Oficinas, casas y retrato de cuerpo entero: muebles y materiales fotografiados, personas escaneadas y luz que entra por la ventana.
import { RUTA } from '../ruta.ts'
import * as T from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { HDRLoader } from 'three/examples/jsm/loaders/HDRLoader.js'
import type { Ambiente } from './ambiente.ts'
import { ALMACEN, CAFE, LUZ, MESA, PARED, PLANTA, SILLA, SOFA, SUELOS, V, alfombra, arte, caja, cil, en, grupo, mat, met, tubo } from './piezas.ts'
import { modelo, superficie, uvMetros } from './modelos.ts'
import { animaPersona, figura, persona, suelta, type Aspecto, type Gesto } from './gente.ts'
import { Acabado } from './acabado.ts'
import { SITIOS_3D } from './sitios.ts'
import type { Hueco } from '../datos/marcas.ts'
export interface Vecino { cara: string; ropa: string }
export interface EscenaInterior { tipo: 'oficina' | 'casa' | 'persona' | 'sitio'; aspecto: Aspecto; ropa: string; local?: string; decor?: Partial<Record<Hueco, string>>; gente?: Vecino[]; nombre?: string; hogar?: string; sitio?: string; arte?: string[]; vista?: T.Texture | null; etapa?: number }
export type Vano = 'chica' | 'balcon' | 'ancha' | 'total'
export interface Sala { w: number; d: number; h: number; pared: string; suelo: string; vano: Vano; fondo?: 'ladrillo' | 'nogal' | 'moldura' | 'hormigon' | 'roble'; alf?: string }
const lim = (v: number, a: number, b: number) => v < a ? a : v > b ? b : v
const SALAS: Record<string, Sala & { extra: [number, number][]; pie?: [number, number, number][]; reloj?: number }> = {
  casa: { w: 4, d: 3.4, h: 2.55, pared: '#dcd6c8', suelo: 'f0', vano: 'chica', extra: [] },
  coworking: { w: 7.4, d: 5.4, h: 3.2, pared: '#e3dfd6', suelo: 'f0', vano: 'ancha', fondo: 'ladrillo', extra: [[-2.3, 1.2], [-2.3, -.7], [2.55, -.8]], pie: [[-.1, 1.3, .9], [.55, 1.75, -2.2], [1.6, .4, -1.3]] },
  estudio: { w: 6.6, d: 5.2, h: 3, pared: '#e6e1d6', suelo: 'f0', vano: 'balcon', fondo: 'moldura', extra: [[-1.95, 1.5], [-1.95, -.4]], pie: [[-.4, 1.0, .9], [.25, 1.45, -2.2], [2.75, -.2, -1.2]] },
  planta: { w: 10.4, d: 7, h: 3.3, pared: '#e4e2dc', suelo: 'f0', vano: 'ancha', fondo: 'roble', extra: [[-3.6, .7], [-1.6, .7], [-3.6, 2.4], [-1.6, 2.4], [.5, 2.4]], pie: [[1.6, .9, .9], [2.25, 1.3, -2.2], [-2.2, -1.9, .4]] },
  sede: { w: 13, d: 8.4, h: 4.1, pared: '#ddd7ca', suelo: 'f0', vano: 'total', fondo: 'nogal', extra: [[-4.9, 1.1], [-2.7, 1.1], [-4.9, 3], [-2.7, 3], [-.4, 3], [1.9, 3]], pie: [[.2, 1.0, .9], [.85, 1.45, -2.2], [-3, -1.8, .4]] },
}
const HOG: Record<string, Sala> = {
  padres: { w: 3.4, d: 3, h: 2.5, pared: '#cdd4cf', suelo: 'f0', vano: 'chica' }, habitacion: { w: 3.6, d: 3.2, h: 2.6, pared: '#ddd5c5', suelo: 'f0', vano: 'chica' },
  estudio: { w: 5, d: 3.8, h: 2.6, pared: '#e6e2d8', suelo: 'tarima', vano: 'chica', alf: 'f1' }, propio: { w: 6.4, d: 4.8, h: 2.9, pared: '#e8e4d9', suelo: 'tarima', vano: 'balcon', alf: 'f3' },
  piso: { w: 6, d: 4.6, h: 3, pared: '#e6e2d6', suelo: 'f2', vano: 'balcon', alf: 'f1' }, eixample: { w: 7.4, d: 5.4, h: 3.7, pared: '#e6e0d2', suelo: 'f2', vano: 'balcon', fondo: 'moldura', alf: 'f3' },
  diagonal: { w: 8.6, d: 6, h: 3, pared: '#eae9e5', suelo: 'tarima', vano: 'total', fondo: 'roble', alf: 'f3' }, pedralbes: { w: 10.5, d: 7.2, h: 3.7, pared: '#dfd8ca', suelo: 'f4', vano: 'total', fondo: 'nogal', alf: 'f4' },
}
const terr = () => { const s = SUELOS.f0(); return mat('#ffffff', .5, 0, { map: s.map }) }
export const SUELO: Record<string, () => T.Material> = {
  f0: terr, f1: terr, f2: () => { const s = SUELOS.f2(); return mat('#ffffff', .55, 0, { map: s.map }) },
  f3: () => superficie('herringbone_parquet', 1.9, { luz: 1.35 }), f4: () => { const s = SUELOS.f4(); return mat('#ffffff', .2, 0, { map: s.map }) }, tarima: () => superficie('wood_floor', 2.2, { luz: 1.7 }), laminado: () => superficie('laminate_floor', 2, { luz: 1.3 }), hormigon: () => superficie('white_plaster_02', 3.4, { luz: 1.05, nor: .5 }), baldosa: () => { const s = SUELOS.oscuro(); void s; return superficie('marble_01', 2.6, { rug: .5, luz: 1.35, tinte: '#fff3e6' }) },
}
const FONDO: Record<string, () => T.Material> = { ladrillo: () => superficie('red_brick', 2.2, { luz: 1.25, tinte: '#f2e6dc' }), nogal: () => superficie('walnut_veneer', 1.6, { rug: .9, tinte: '#d9b79c' }), roble: () => superficie('oak_veneer_01', 1.6, { luz: 1.25, tinte: '#f6e2c8' }), hormigon: () => superficie('concrete', 2.6, { luz: 1.5 }) }
export class Interior {
  r: T.WebGLRenderer; esc = new T.Scene(); cam = new T.PerspectiveCamera(28, 1, .3, 90); az = .7; pol = 1.1; d = 11; dM = 11; azM = .7; polM = 1.1; foco = V(0, 1, 0); focoM = V(0, 1, 0); t = 0; raiz = new T.Group(); clave = ''; W = 1; H = 1
  sol = new T.DirectionalLight('#fff', 3); hemi = new T.HemisphereLight('#fff', '#888', .5); tipo = ''; rango = [4, 20]; eta = 0; fondo = new T.Color(); gente: T.Group[] = []; sucio = 90
  private ac: Acabado; private amb: Record<string, T.Texture> = {}; private lamp: { l: T.PointLight; i: number }[] = []
  constructor(r: T.WebGLRenderer, ligero = false) {
    this.r = r; this.ac = new Acabado(ligero ? 2 : 4); const p = new T.PMREMGenerator(r); this.esc.environment = this.amb.base = p.fromScene(new RoomEnvironment(), .04).texture
    const h = new HDRLoader(); for (const k of ['interior', 'estudio']) h.load(`${RUTA}luz/${k}.hdr`, x => { this.amb[k] = p.fromEquirectangular(x).texture; x.dispose(); this.sucio = 90 })
    const s = this.sol; s.castShadow = true; s.shadow.mapSize.set(ligero ? 1024 : 2048, ligero ? 1024 : 2048); s.shadow.bias = -.0005; s.shadow.normalBias = .02; s.shadow.radius = 4; this.esc.add(s, s.target, this.hemi, this.raiz)
  }
  talla(w: number, h: number) { this.W = w; this.H = h; this.cam.aspect = w / h; this.cam.updateProjectionMatrix() }
  gira(x: number, y: number) { const p = this.tipo.startsWith('persona'); this.azM = p ? this.azM - x * .008 : lim(this.azM - x * .005, .06, 1.48); this.polM = lim(this.polM - y * .004, p ? 1.1 : .62, 1.5) }
  acerca(d: number) { this.dM = lim(this.dM * Math.exp(lim(d, -60, 60) * .003), this.rango[0], this.rango[1]) }
  private limpia() {
    const quita = (o: T.Object3D) => { const u = o.userData; if (u.gente) { suelta(o as T.Group); return } if (u.modelo) return; if ((o as T.Mesh).isMesh) (o as T.Mesh).geometry.dispose(); for (const c of o.children) quita(c) }
    quita(this.raiz); this.raiz.clear(); this.gente = []; this.lamp = []
  }
  private entra(p: T.Group, x: number, y: number, z: number, ry = 0) { this.raiz.add(en(p, x, y, z, ry)); this.gente.push(p) }
  private luces(p: [number, number, number], c: string, i: number, r = 9) { const l = new T.PointLight(c, i, r, 1.8); l.position.set(...p); this.lamp.push({ l, i }); this.raiz.add(l) }
  /** Suelo, dos paredes con sus acabados y ventanas con la ciudad de verdad detrás. El sol solo entra por el cristal. */
  private sala(S: Sala, vista?: T.Texture | null) {
    const { w, d, h } = S, g = this.raiz, e = .16, P = superficie('painted_plaster_wall', 2.2, { tinte: S.pared, nor: .8, liso: true, luz: .72 }), corte = mat('#24211f', .95), bl = mat('#f1eee7', .5), F = S.fondo && FONDO[S.fondo] ? FONDO[S.fondo]() : P
    const G = new T.BoxGeometry(w, .18, d); uvMetros(G); const s = (SUELO[S.suelo] ?? SUELO.f0)(); g.add(met(G, [corte, corte, s, corte, corte, corte] as any, 0, -.09, 0))
    g.add(caja(w + e, h, e, F, -e / 2, h / 2, -d / 2 - e / 2, 0), caja(w + e + .01, .03, e + .01, corte, -e / 2, h + .014, -d / 2 - e / 2, 0))
    if (S.fondo === 'nogal' || S.fondo === 'roble') for (let x = -w / 2 + 1.2; x < w / 2 - .2; x += 1.2) g.add(caja(.006, h - .1, .012, corte, x, h / 2 + .05, -d / 2 + .001, 0))
    if (S.fondo === 'moldura') { g.add(caja(w, .1, .09, bl, 0, h - .05, -d / 2 + .045, .03), caja(w, .05, .05, bl, 0, h - .13, -d / 2 + .025, .02), caja(w, .045, .03, bl, 0, .95, -d / 2 + .015, .01), caja(.09, .1, d, bl, -w / 2 + .045, h - .05, 0, .03)); const n = Math.round(w / 1.15), p = w / n; for (let i = 0; i < n; i++) { const x = -w / 2 + p * (i + .5); for (const [cy, al] of [[.52, .58], [(h + .85) / 2, h - 1.45]]) g.add(caja(p - .26, .025, .016, bl, x, cy + al / 2, -d / 2 + .008, .006), caja(p - .26, .025, .016, bl, x, cy - al / 2, -d / 2 + .008, .006), caja(.025, al, .016, bl, x - p / 2 + .13, cy, -d / 2 + .008, .006), caja(.025, al, .016, bl, x + p / 2 - .13, cy, -d / 2 + .008, .006)) } }
    const zoc = S.fondo === 'ladrillo' || S.fondo === 'hormigon' ? mat('#3a3734', .6) : bl; g.add(caja(w, .1, .016, zoc, 0, .05, -d / 2 + .008, .004))
    const v = S.vano, n = v === 'chica' ? 1 : v === 'balcon' ? 2 : v === 'ancha' ? 3 : 4, vw = v === 'chica' ? 1.2 : v === 'balcon' ? 1.2 : v === 'ancha' ? d / 3 - .3 : d / 4 - .08, y0 = v === 'chica' ? .92 : v === 'ancha' ? .72 : .04, y1 = v === 'chica' ? 2.15 : h - (v === 'total' ? .14 : .42), x = -w / 2 - e / 2, paso = d / n, osc = v === 'total' || v === 'ancha', M = mat(osc ? '#1e2123' : '#f1eee6', .38, osc ? .5 : 0), hierro = mat('#17181a', .5, .3); let z = -d / 2
    for (let i = 0; i < n; i++) {
      const c = -d / 2 + paso * (i + .5), a = c - vw / 2, b = c + vw / 2, t = .055, m = (y0 + y1) / 2
      if (a - z > .01) g.add(caja(e, h, a - z, P, x, h / 2, (a + z) / 2, 0), caja(.016, .1, a - z, zoc, -w / 2 + .008, .05, (a + z) / 2, .004)); if (y0 > .06) g.add(caja(e, y0, vw, P, x, y0 / 2, c, 0), caja(.24, .035, vw + .08, bl, x + .07, y0 + .012, c, .008), caja(.016, .1, vw, zoc, -w / 2 + .008, .05, c, .004)); g.add(caja(e, h - y1, vw, P, x, (h + y1) / 2, c, 0))
      for (const q of [a + t / 2, b - t / 2]) g.add(caja(.08, y1 - y0, t, M, x, m, q, .006)); for (const q of [y0 + t / 2, y1 - t / 2]) g.add(caja(.08, t, vw, M, x, q, c, .006))
      if (v === 'balcon' || v === 'chica') { g.add(caja(.07, y1 - y0, .07, M, x, m, c, .006), cil(.008, .008, .11, mat('#b9a06a', .3, .9), x + .05, m - .1, c + .02, 10)); for (const q of v === 'balcon' ? [.62, 1.55] : [m]) g.add(caja(.05, .03, vw - .1, M, x, q, c, .004)) }
      if (v === 'balcon') { for (let k = 0; k <= 10; k++) g.add(cil(.008, .008, 1, hierro, x - .34, .55, a + vw * k / 10, 8)); g.add(caja(.035, .03, vw + .06, hierro, x - .34, 1.05, c, .004), caja(.02, .02, vw, hierro, x - .34, .12, c, .004), caja(.46, .12, vw + .3, superficie('concrete', 1.4), x - .24, -.05, c, 0)); for (const q of [a - .1, b + .1]) g.add(caja(.02, y1 - .04, .32, mat('#e9e4d8', .95, 0, { side: T.DoubleSide }), -w / 2 + .06, y1 / 2 + .06, q, .008)); g.add(tubo([V(-w / 2 + .07, y1 + .1, a - .32), V(-w / 2 + .07, y1 + .1, b + .32)], .012, hierro)) }
      if (v === 'chica') { const rd = mat('#f4f2ec', .4); for (let k = 0; k < 9; k++) g.add(caja(.07, .55, .06, rd, -w / 2 + .07, .4, c - .32 + k * .08, .02)); g.add(caja(.05, .22, vw + .1, bl, x + .04, y1 + .1, c, .01)) }
      z = b
    }
    if (d / 2 - z > .01) g.add(caja(e, h, d / 2 - z, P, x, h / 2, (d / 2 + z) / 2, 0), caja(.016, .1, d / 2 - z, zoc, -w / 2 + .008, .05, (d / 2 + z) / 2, .004)); g.add(caja(e + .01, .03, d, corte, x, h + .014, 0, 0))
    const inv = new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false }), tapa = (a: number, b: number, c: number, X: number, Y: number, Z: number) => { const m = met(new T.BoxGeometry(a, b, c), inv, X, Y, Z); m.receiveShadow = false; g.add(m) }; tapa(w + .6, .06, d + .6, 0, h + .06, 0); tapa(w + .4, h, .06, 0, h / 2, d / 2 + .1)
    if (vista) { const mk = new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false, depthTest: false, stencilWrite: true, stencilRef: 1, stencilZPass: T.ReplaceStencilOp }), q = new T.Mesh(new T.PlaneGeometry(d, h).rotateY(Math.PI / 2), mk); q.position.set(-w / 2 - e, h / 2, 0); q.renderOrder = -5; g.add(q); const p = new T.Mesh(new T.PlaneGeometry(30, 15), new T.MeshBasicMaterial({ map: vista, fog: false, color: new T.Color(1.5, 1.5, 1.5), stencilWrite: true, stencilRef: 1, stencilFunc: T.EqualStencilFunc })); p.renderOrder = -4; p.position.set(-w / 2 - 7.5, h * .42, 0); p.rotation.y = Math.PI / 2; g.add(p) }
    if (S.alf) { const a = alfombra(S.alf, Math.min(3.4, w * .5), Math.min(2.4, d * .5)); if (a) g.add(en(a, .1, 0, -.35)) }
  }
  private encuadra(w: number, d: number, h: number, k = 1) { const r = Math.hypot(w, d, h); this.focoM.set(-.03 * w, h * .34, 0); this.dM = r * 1.75 * k; this.rango = [r * .62, r * 2.4]; if (!this.t) { this.d = this.dM; this.foco.copy(this.focoM) } }
  pon(e: EscenaInterior) {
    const k = JSON.stringify({ ...e, vista: !!e.vista }); if (k === this.clave) return
    const nuevo = [e.tipo, e.local, e.hogar, e.sitio].join('|'), cambia = nuevo !== this.tipo, dePersona = this.tipo.startsWith('persona') || !this.tipo; this.clave = k; this.eta = e.etapa ?? 0; this.limpia(); this.sucio = 90
    if (e.tipo === 'persona') { this.retrato(e, cambia); this.tipo = nuevo; return }
    if (dePersona) { this.azM = this.az = .66; this.polM = this.pol = 1.16 }
    if (e.tipo === 'oficina') this.oficina(e); else if (e.tipo === 'casa') this.casa(e); else this.sitio(e)
    if (cambia) { this.d = this.dM * 1.12; this.foco.copy(this.focoM) } this.tipo = nuevo
  }
  private retrato(e: EscenaInterior, cambia: boolean) {
    const n = e.etapa ?? 0, g = this.raiz, col = ['#b9b4aa', '#bcc4b7', '#aab8c4', '#c9b79c', '#221d19'][n], R = 7, pts: T.Vector2[] = [new T.Vector2(.001, 0), new T.Vector2(R, 0)]; for (let i = 1; i <= 14; i++) { const a = i / 14 * Math.PI / 2; pts.push(new T.Vector2(R + Math.sin(a) * 3, 3 - Math.cos(a) * 3)) } pts.push(new T.Vector2(R + 3, 12))
    const c = met(new T.LatheGeometry(pts, 96), mat(col, n > 3 ? .42 : .96, 0, { side: T.DoubleSide })); c.castShadow = false; g.add(c); g.add(cil(.56, .57, .06, n > 2 ? superficie('marble_01', 1.6, { rug: .5 }) : superficie('white_plaster_02', 1.8, { luz: 1.5 }), 0, .03, 0, 72))
    this.entra(persona(e.aspecto, e.ropa, { gesto: 'respira' }), 0, .06, 0); this.focoM.set(0, .93, 0); if (cambia) { this.dM = this.d = 4.9; this.azM = this.az = .3; this.polM = this.pol = 1.45; this.foco.copy(this.focoM) } this.rango = [1.5, 6]
  }
  private oficina(e: EscenaInterior) {
    const g = this.raiz, L = SALAS[e.local ?? 'casa'] ?? SALAS.casa, D = { mesa: 'm0', silla: 's0', luz: 'l0', pared: 'p0', suelo: 'f0', sofa: 'v0', planta: 'g0', almacen: 'a0', cafe: 'c0', ...e.decor } as Record<Hueco, string>, W = L.w, d = L.d, ch = e.local === 'casa' || !SALAS[e.local ?? '']
    this.sala({ ...L, suelo: D.suelo, alf: D.suelo }, e.vista); const mx = ch ? .1 : W * .06, mz = ch ? -.35 : -d * .16; g.add(en(MESA[D.mesa](), mx, 0, mz), en(SILLA[D.silla](), mx, 0, mz - .74)); this.entra(persona(e.aspecto, e.ropa, { gesto: 'mesa' }), mx, 0, mz - .72)
    const l = LUZ[D.luz](L.h); if (l.techo) { const n = Math.max(1, Math.round(W / 3.6)); for (let i = 0; i < n; i++) { const x = (i + .5) * W / n - W / 2; g.add(en(i ? l.g.clone() : l.g, x, 0, 0)); this.luces([x, l.p[1], 0], l.c, l.i * .7) } } else { const m = D.luz === 'l3' ? [mx + 1.45, mz - .55] : D.luz === 'l4' ? [mx - 1.75, mz - .45] : [mx + .58, mz - .22]; g.add(en(l.g, m[0], 0, m[1])); this.luces([m[0] + l.p[0], l.p[1], m[1] + l.p[2]], l.c, l.i) }
    if (!ch && e.local !== 'estudio') { const n = e.local === 'coworking' ? 3 : e.local === 'planta' ? 4 : 5; for (let i = 0; i < n; i++) { const x = (i + .5) * W / n - W / 2, z = d * .2; g.add(en(modelo(e.local === 'coworking' ? 'hanging_industrial_lamp' : 'modern_ceiling_lamp_01', { esc: .9 }), x, L.h - .02, z)); if (i % 2 === 0) this.luces([x, L.h - 1, z], '#ffdcae', 2.4, 7) } }
    const p = PARED[D.pared](); if (p) g.add(en(p, mx, ch ? 1.62 : Math.min(1.9, L.h * .56), -d / 2 + .02)); const pl = PLANTA[D.planta](); if (pl) g.add(en(pl, -W / 2 + .5, 0, -d / 2 + .5)); g.add(en(ALMACEN[D.almacen](), ch ? W / 2 - .95 : W / 2 - (D.almacen === 'a3' ? 1.65 : 1.25), 0, -d / 2 + .26)); if (!ch) g.add(en(modelo('wall_clock'), mx - 1.75, L.h * .72, -d / 2 + .03))
    const so = SOFA[D.sofa](); if (so) g.add(ch ? en(so, -W / 2 + .85, 0, .8, .9) : en(so, W / 2 - 1.35, 0, d / 2 - (e.local === 'sede' ? 3.4 : 1.5), -1.1)); const ca = CAFE[D.cafe](); if (ca) g.add(en(ca, W / 2 - .36, 0, ch ? .6 : -d / 2 + 1.7, -Math.PI / 2))
    const G = e.gente ?? [], libre = e.local === 'coworking' ? L.extra.length : Math.min(G.length, L.extra.length); L.extra.slice(0, libre).forEach(([x, z], i) => { g.add(en(MESA[D.mesa === 'm4' ? 'm2' : D.mesa](), x, 0, z), en(SILLA[D.silla](), x, 0, z - .74)); const v = G[i]; if (v) this.entra(figura(v.cara, cuerpoDe(v), { gesto: i % 3 === 2 ? 'piensa' : 'mesa' }, v.ropa), x, 0, z - .72) })
    const pie = L.pie ?? [[1.25, .8, -.7]]; G.slice(L.extra.length, L.extra.length + pie.length).forEach((v, i) => this.entra(figura(v.cara, cuerpoDe(v), { gesto: i === 1 ? 'respira' : i ? 'movil' : 'habla' }, v.ropa), pie[i][0], 0, pie[i][1], pie[i][2])); this.encuadra(W, d, L.h, ch ? .98 : .86)
  }
  private casa(e: EscenaInterior) {
    const g = this.raiz, id = e.hogar && HOG[e.hogar] ? e.hogar : 'propio', S = HOG[id], W = S.w, d = S.d, n = ['padres', 'habitacion', 'estudio', 'propio', 'piso', 'eixample', 'diagonal', 'pedralbes'].indexOf(id); this.sala(S, e.vista)
    const cama = (w: number, c: string) => { const F = superficie('oak_veneer_01', 1.1, { tinte: '#e9c79b' }), sab = superficie('rough_linen', .8, { tinte: '#f3efe6', liso: true }), man = superficie('wool_boucle', .9, { tinte: c, liso: true }); return grupo(caja(w + .1, .1, 2.08, F, 0, .24, 0, .02), ...[-1, 1].flatMap(s => [-1, 1].map(t => caja(.07, .2, .07, F, s * w / 2, .1, t * .98, .01))), caja(w, .2, 1.98, sab, 0, .38, 0, .07), caja(w + .1, .13, 1.32, man, 0, .45, .34, .06), caja(w + .1, .05, .3, sab, 0, .52, -.3, .025), ...(w > 1.2 ? [-w * .24, w * .24] : [0]).map(x => { const a = caja(w > 1.2 ? w * .44 : w * .8, .14, .4, sab, x, .55, -.72, .065); a.rotation.x = .16; return a }), caja(w + .1, .8, .06, F, 0, .55, -1.03, .02)) }
    if (n <= 2) {
      g.add(en(cama(n === 2 ? 1.4 : .9, ['#5b7893', '#9aa094', '#c08a63'][n]), W / 2 - (n === 2 ? .95 : .6), 0, -d / 2 + 1.12), en(MESA.m0(1.1), -W / 2 + .95, 0, -d / 2 + .5), en(SILLA.s0(), -W / 2 + .95, 0, -d / 2 + 1.2, Math.PI), en(modelo('side_table_01', { esc: .85 }), W / 2 - (n === 2 ? 1.95 : 1.35), 0, -d / 2 + .35), en(modelo('potted_plant_04', { esc: .7 }), W / 2 - (n === 2 ? 1.95 : 1.35), .47, -d / 2 + .35))
      if (n === 2) g.add(en(SOFA.v1()!, -W / 2 + 1.5, 0, d / 2 - .95)); else g.add(en(ALMACEN.a0(), -W / 2 + .5, 0, d / 2 - .6)); if (!n) g.add(en(modelo('throw_pillows_01', { esc: .75 }), W / 2 - .6, .52, -d / 2 + .5))
    } else {
      const lujo = n > 5, tx = W / 2 - (lujo ? 1.9 : 1.35), tz = d / 2 - 1.1, T1 = superficie(lujo ? 'walnut_veneer' : 'oak_veneer_01', 1.2, { tinte: lujo ? '#e0bd9f' : '#e6b988' })
      g.add(en(n > 4 ? grupo(en(modelo('sofa_02'), 0, 0, -.15), en(modelo(lujo ? 'modern_coffee_table_02' : 'modern_coffee_table_01'), 0, 0, 1.05)) : SOFA.v1()!, .1, 0, -.75)); if (n > 4) g.add(en(modelo('mid_century_lounge_chair'), -1.75, 0, .3, 1.15), en(modelo(lujo ? 'marble_bust_01' : 'ceramic_vase_01', { esc: lujo ? 1 : .8 }), W / 2 - 1.4, lujo ? .55 : .56, -d / 2 + .32))
      g.add(en(grupo(caja(lujo ? 2.6 : 1.7, .045, .95, T1, 0, .74, 0, .015), ...[-1, 1].flatMap(s => [-1, 1].map(t => cil(.028, .018, .72, T1, s * (lujo ? 1.15 : .72), .36, t * .36)))), tx, 0, tz)); for (const s of lujo ? [-.8, 0, .8] : [-.42, .42]) g.add(en(modelo('dining_chair_02'), tx + s, 0, tz - .62), en(modelo('dining_chair_02'), tx + s, 0, tz + .62, Math.PI)); g.add(en(modelo('ceramic_vase_01', { esc: .75 }), tx, .765, tz), en(modelo('potted_plant_01', { esc: n > 4 ? 1.45 : 1.25 }), -W / 2 + .55, 0, -d / 2 + .55))
      g.add(en(modelo('modern_wooden_cabinet'), W / 2 - 1.4, 0, -d / 2 + .3)); if (n === 5) g.add(en(modelo('ornate_mirror_01', { esc: 1.5 }), -W / 2 + 1.7, 1.3, -d / 2 + .06)); if (n === 5 || n === 7) { g.add(en(modelo('Chandelier_03', { esc: .8 }), tx, S.h, tz)); this.luces([tx, S.h - 1.1, tz], '#ffd8a6', 3.4) } else { g.add(en(modelo('modern_ceiling_lamp_01', { esc: .9 }), tx, S.h, tz)); this.luces([tx, S.h - .9, tz], '#ffdcae', 2.4) } if (lujo) g.add(en(modelo('GreenChair_01'), W / 2 - .7, 0, -.2, -1.3))
    }
    const lz = LUZ[n > 5 ? 'l4' : n > 1 ? 'l3' : 'l0'](S.h); if (lz.techo) { g.add(lz.g); this.luces(lz.p, lz.c, lz.i * .5) } else { const x = n > 3 ? -1.75 : W * .1, z = -d * .3; g.add(en(lz.g, x, 0, z)); this.luces([x + lz.p[0], lz.p[1], z + lz.p[2]], lz.c, lz.i * 1.1) }
    const A = e.arte ?? []; A.slice(0, 3).forEach((a, i) => g.add(en(arte(a), (i - (A.length > 1 ? .7 : 0)) * 1.6, S.h * .58, -d / 2 + .02))); if (!A.length && n > 3) g.add(en(PARED.p3()!, .1, S.h * .56, -d / 2 + .02))
    this.entra(persona(e.aspecto, e.ropa, { gesto: 'movil' }), n > 3 ? -W * .2 : n === 2 ? .7 : -.1, 0, d * .27, .6); this.encuadra(W, d, S.h, .92)
  }
  private sitio(e: EscenaInterior) {
    const q = SITIOS_3D[e.sitio ?? ''] ?? SITIOS_3D.cafeteria; this.sala(q.sala, e.vista); q.pon({ g: this.raiz, W: q.sala.w, D: q.sala.d, H: q.sala.h, luz: (p, c, i, r) => this.luces(p, c, i, r), gente: (v, gs, x, z, ry = 0, y = 0) => this.entra(figura(v.cara, cuerpoDe(v), { gesto: gs }, v.ropa), x, y, z, ry), tu: (gs: Gesto, x, z, ry = 0, y = 0) => this.entra(persona(e.aspecto, e.ropa, { gesto: gs }), x, y, z, ry), otros: e.gente ?? [] }); this.encuadra(q.sala.w, q.sala.d, q.sala.h, q.k ?? .84)
  }
  pinta(dt: number, margen: number, a: Ambiente, menu = 0, alza = 0, libre = this.H) {
    this.t += dt; const f = 1 - Math.exp(-dt * 6); this.az += (this.azM - this.az) * f; this.pol += (this.polM - this.pol) * f; this.d += (this.dM - this.d) * f; this.foco.lerp(this.focoM, f); this.gente.forEach((p, i) => animaPersona(p, this.t, i * 1.7))
    const per = this.tipo.startsWith('persona'), s = Math.sin(this.pol), c = this.cam, alto = this.H / Math.max(120, libre), ancho = this.H / Math.max(200, this.W - margen - menu), D = this.d * (per ? 1 : Math.max(alto, 1.32 * ancho)), acerca = per ? lim((4.4 - this.d) / 2.6, 0, 1) * .62 : 0; c.position.set(this.foco.x + Math.sin(this.az) * s * D, this.foco.y + acerca + Math.cos(this.pol) * D, this.foco.z + Math.cos(this.az) * s * D); c.lookAt(this.foco.x, this.foco.y + acerca, this.foco.z); c.zoom = per && alto > 1.05 ? 1 / Math.max(alto, .55 * ancho) : 1; if (margen > 1 || menu || Math.abs(alza) > 1) c.setViewOffset(this.W, this.H, (margen - menu) / 2, alza, this.W, this.H); else c.clearViewOffset(); c.updateProjectionMatrix()
    const n = per ? 0 : a.noche, L = this.sol; L.color.set(per ? '#fff1e0' : a.sol); L.intensity = per ? 2.6 : 6.4 * (1 - n * .86); L.position.set(per ? -3 : -9, per ? 4.6 : 6.6 - n * 2.6, per ? 4.4 : 2.6); const e = per ? 1.7 : 9, sc = L.shadow.camera; if (sc.right !== e) { sc.left = sc.bottom = -e; sc.right = sc.top = e; sc.near = 1; sc.far = 34; sc.updateProjectionMatrix() } L.target.position.set(0, per ? .9 : 0, 0)
    for (const q of this.lamp) q.l.intensity = q.i * (1.5 + n * 1.5); this.hemi.color.set(per ? '#ffffff' : a.cielo).lerp(new T.Color('#ffffff'), .55); this.hemi.groundColor.set('#8a7a68'); this.hemi.intensity = per ? .35 : .55 - n * .28; const E = this.amb[per ? 'estudio' : 'interior'] ?? this.amb.base; this.esc.environment = E; this.esc.environmentIntensity = per ? .85 : .78 - n * .4
    this.fondo.set(per ? ['#a5a097', '#a8b1a3', '#96a5b2', '#b5a388', '#171310'][this.eta] : ['#5d5a54', '#5c685c', '#4d5a66', '#4b4036', '#100e0c'][this.eta]); this.esc.background = this.fondo
    this.sol.shadow.needsUpdate = true; this.ac.render(this.r, this.esc, c, { ex: per ? .92 : 1.12, ao: 1, radio: per ? .22 : .5, brillo: per ? .1 : .22, vi: per ? .34 : .42 }); return true
  }
}
import { CUERPO } from './gente.ts'
export const cuerpoDe = (v: Vecino) => CUERPO[v.ropa]?.[/Female/.test(v.cara) ? 1 : 0] ?? v.cara
