// Todo lo que pasa fuera, junto: superficies, cielo, sombras lejanas, rebotes de luz, agua, fluido y la luz en el aire, con lo que aguante cada aparato.
import * as T from 'three'
import { Acabado } from './acabado.ts'
import { Olas } from './agua.ts'
import { AMBIENTES, U, type Luz } from './ambiente.ts'
import { Bruma } from './bruma.ts'
import { Nubes } from './cielo.ts'
import type { Ciudad } from './ciudad.ts'
import { DATOS, E, Planta, Rebote } from './exterior.ts'
import { Fluido, HUMO, type Movil } from './fluido.ts'
import { superficies } from './superficies.ts'
/** 3 máxima, 2 equilibrada, 1 ligera. */
export type Nivel = 1 | 2 | 3
export class Fuera {
  planta: Planta; rebote: Rebote; nubes: Nubes; olas: Olas; bruma: Bruma; fluido: Fluido; acabado: Acabado; nivel: Nivel; private r: T.WebGLRenderer; private esc: T.Scene; private luz: Luz; private pm: T.PMREMGenerator; private env?: T.WebGLRenderTarget; private escE = new T.Scene(); private hecha = ''; private tE = 0; private f = 0; private ow = 0; /** La hora avanza poco a poco: el cielo se va renovando solo, sin rehacerlo de golpe. */ suave = false; /** Dónde está tu coche, para que el desenfoque de movimiento no lo toque. */ yo = new T.Vector4(0, 0, 0, 0); talla = new T.Vector3(); dt = .016
  constructor(r: T.WebGLRenderer, esc: T.Scene, luz: Luz, c: Ciudad, movil: boolean, nivel: Nivel) {
    this.r = r; this.esc = esc; this.luz = luz; this.nivel = nivel; superficies(r, movil); this.planta = new Planta(c, movil ? 512 : 1024); this.rebote = movil ? new Rebote(32, 7, 7, 12, 1) : new Rebote(48, 9, 5.5, 18, 1); this.nubes = new Nubes(r, movil); esc.add(this.nubes.cub); this.olas = new Olas(movil ? 128 : 256, movil ? 20 : 44); this.bruma = new Bruma(movil); this.fluido = new Fluido(movil); this.acabado = new Acabado(movil ? 2 : 4); this.pm = new T.PMREMGenerator(r)
  }
  /** El tiempo que hace: el de la etapa a la que se va. */
  private eta() { return this.luz.hacia.nub ?? Nubes.tiempo(Math.max(0, AMBIENTES.indexOf(this.luz.hacia))) }
  private clave() { const a = this.luz.a; return [a.sol, a.az.toFixed(1), a.el.toFixed(1), a.noche.toFixed(2), a.cielo].join() }
  /** El cielo que se refleja en cristales y asfalto cuando se mira la ciudad desde arriba. */
  private reflejo() { const q = this.nubes.cub, p = q.parent; this.escE.add(q); const tm = this.r.toneMapping, a = this.r.getRenderTarget(); this.r.toneMapping = T.NoToneMapping; const n = this.pm.fromScene(this.escE, .01, .1, 10); this.r.toneMapping = tm; this.r.setRenderTarget(a); if (p) p.add(q); this.env?.dispose(); this.env = n; return n.texture }
  /** Cada fotograma: `x, y, z` es el sitio que importa y `lado` los metros de ciudad que hay que tener en cuenta. */
  paso(dt: number, x: number, y: number, z: number, lado: number, gi: boolean, env: T.Texture | null) {
    const r = this.r, k = this.clave(), cam = k !== this.hecha, corre = this.luz.k < 1; this.dt = dt; if (cam && this.suave) this.hecha = k; if (cam && !corre && !this.suave) { this.hecha = k; this.nubes.paso(r, 0, this.eta(), true); this.tE = 0 } else this.nubes.paso(r, dt, this.eta()); if (corre) { this.nubes.paso(r, 0, this.eta()); this.nubes.paso(r, 0, this.eta()) }
    const h = this.luz.hemi; DATOS.uHemi.value.copy(h.color).multiplyScalar(h.intensity); this.planta.pon(r, x, z, lado, U.sol.value); this.olas.paso(r, U.tiempo.value)
    if (gi) { const n = E.uGo.value.w ? 1 : 24; if (n > 1 || this.nivel > 2 || this.f % (this.nivel > 1 ? 2 : 4) === 0) for (let i = 0; i < n; i++) this.rebote.va(r, x, y, z) } else if (E.uGo.value.w) this.rebote.apaga()
    if (env) this.esc.environment = env; else if ((this.tE -= dt) <= 0 || !this.env) { this.tE = corre ? .5 : 14; this.esc.environment = this.reflejo() } else this.esc.environment = this.env.texture; this.f++
  }
  aireEn(x: number, y: number, z: number, dt: number, L: Movil[]) { const n = U.noche.value, a = this.luz.a, bru = n > .5 ? .42 : a.niebla > .95 ? .3 : .02; if (this.nivel > 1) { this.fluido.paso(this.r, dt, x, z, y, L, bru, 1); if (!this.ow) { this.ow = 1; if (this.fluido.hojas) this.esc.add(this.fluido.hojas) } } }
  fuera() { HUMO.uHc.value.w = -999; if (this.ow && this.fluido.hojas) this.esc.remove(this.fluido.hojas); this.ow = 0 }
  /** Al entrar en una casa: nada de fuera debe teñir lo de dentro. */
  dentro() { E.uNk.value.w = 0; E.uPc.value.w = 0; if (E.uGo.value.w) this.rebote.apaga(); this.planta.x = 1e9; this.fuera() }
  /** Un retrato de la ciudad para verla por una ventana. */
  retrato(x: number, z: number, lado: number) { const k = this.clave(); if (k !== this.hecha) { this.hecha = k; this.nubes.paso(this.r, 0, this.eta(), true); this.tE = 0; this.esc.environment = this.reflejo() } this.nubes.paso(this.r, 0, this.eta()); const h = this.luz.hemi; DATOS.uHemi.value.copy(h.color).multiplyScalar(h.intensity); this.rebote.apaga(); this.planta.pon(this.r, x, z, lado, U.sol.value); this.olas.paso(this.r, U.tiempo.value); E.uSc.value.set(x, z, 700, 900) }
  private como(cam: T.PerspectiveCamera, coche: boolean, d: number, cabina: boolean) { const m = this.nivel, L = this.luz; return { ex: L.expo * .8, noche: U.noche.value * .6, umbra: cabina ? 1.7 - .9 * U.noche.value : coche ? .62 * (1 - U.noche.value) : 0, ao: cabina ? .45 : m > 1 ? (coche ? .85 : .75) : .6, radio: cabina ? .28 : coche ? 1.1 : Math.max(2, d * .011), brillo: coche ? .22 + .2 * U.noche.value : .16 + .14 * U.noche.value, vi: coche ? .17 : .12, dt: this.dt, cine: coche ? 1 : .45, sol: U.noche.value < .6 ? U.sol.value : undefined, solC: U.solC.value, mojado: m > 1 && coche ? U.mojado.value : 0, mueve: m > 1 && coche ? 1 : 0, yo: this.yo, talla: this.talla, aire: m > 1 ? (Z: T.Texture, w: number, h: number) => this.bruma.pinta(this.r, Z, cam, L, w, h) : undefined } }
  /** Revela el fotograma. «ligera»: la cámara va en movimiento y no hace falta suavizar cada borde. */
  pinta(cam: T.PerspectiveCamera, coche: boolean, d: number, cabina = false, ligera = false) { this.acabado.render(this.r, this.esc, cam, { ...this.como(cam, coche, d, cabina), ligera }) }
  /** Esconde todo menos las luces y lo que se diga, y devuelve cómo deshacerlo. */
  private solo(din: Set<T.Object3D>, dentro: Set<T.Object3D>) { const L: T.Object3D[] = [], va = (p: T.Object3D) => { for (const o of p.children) { if (din.has(o) || (o as T.Light).isLight || !o.visible) continue; if (dentro.has(o)) va(o); else { o.visible = false; L.push(o) } } }; va(this.esc); return () => { for (const o of L) o.visible = true } }
  /** Dibuja la ciudad sin lo que se mueve y la guarda. */
  fija(cam: T.PerspectiveCamera, d: number, din: Set<T.Object3D>, cruza: boolean) { const v = [...din].filter(o => o.visible); for (const o of v) o.visible = false; this.acabado.render(this.r, this.esc, cam, { ...this.como(cam, false, d, false), callado: true }); for (const o of v) o.visible = true; this.acabado.guarda(this.r, cruza) }
  /** Sobre la ciudad guardada, solo lo que se mueve. */
  encima(cam: T.PerspectiveCamera, dt: number, din: Set<T.Object3D>, dentro: Set<T.Object3D>) { const ve = this.solo(din, dentro); try { this.acabado.compone(this.r, cam, dt, () => this.r.render(this.esc, cam), { sol: U.noche.value < .6 ? U.sol.value : undefined, solC: U.solC.value }) } finally { ve() } }
}
