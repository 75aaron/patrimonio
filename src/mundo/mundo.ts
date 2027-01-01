import * as T from 'three'
import { Acabado } from './acabado.ts'
import { Fuera, type Nivel } from './aire.ts'
import { AMBIENTES, Luz, U } from './ambiente.ts'
import { cargaCiudad, terreno, type Ciudad } from './ciudad.ts'
import { AJUSTES } from './gente.ts'
import { Interior, type EscenaInterior } from './interior.ts'
import type { Paseo, Visita } from './pie/paseo.ts'
import type { Meta3, Volante } from './conduce.ts'
import { E } from './exterior.ts'
export interface Pin { id: string; x: number; y: number; h?: number }
/** De la mejor imagen a la más ligera: efectos y con cuántos puntos se dibuja. */
const PELDANOS: [Nivel, number][] = [[3, 1], [2, .92], [2, .8], [2, .7], [1, .7], [1, .6]]
const lim = (v: number, a: number, b: number) => v < a ? a : v > b ? b : v
/** Los mandos del coche en el teclado. */
const TECLAS: Record<string, 'izq' | 'der' | 'emer' | 'luces' | 'manual' | 'sube' | 'baja' | 'contacto' | 'pita' | 'rafaga' | 'vista'> = { q: 'izq', e: 'der', x: 'emer', l: 'luces', g: 'manual', r: 'sube', f: 'baja', i: 'contacto', h: 'pita', p: 'rafaga', c: 'vista' }
export class Mundo {
  r: T.WebGLRenderer; esc = new T.Scene(); cam = new T.PerspectiveCamera(32, 1, 5, 40000); luz: Luz; c!: Ciudad; fuera!: Fuera; private int?: Interior; modo: 'ciudad' | 'interior' | 'pie' | 'coche' = 'ciudad'; pie?: Paseo; coche?: Volante; alConducir: () => void = () => { }; /** Hay un panel abierto delante: no se camina. */ pieQuieto = false; alUsar: () => void = () => { }; alSalir: () => void = () => { }; alRaton: () => void = () => { }; raton = false
  v = { x: -100, z: -100, d: 2600, az: .5, pol: .95 }; m = { ...this.v }; corre = true; margen = 0; margenM = 0; menu = 0; /** Píxeles tapados arriba y abajo (móvil de pie). */ arriba = 0; abajo = 0; tapa = { i: 0, a: 0, d: 0, b: 0 }; private alza = 0; sucio = true; ligero: boolean; pines: Pin[] = []; alPintar: (p: { id: string; x: number; y: number; ve: boolean; d: number }[]) => void = () => { }; fps = 0
  private t0 = 0; private sombra = new T.Vector4(1e9, 0, 0, 0); private tec = new Set<string>(); private ult = 0; private tmp = new T.Vector3(); private giro = 0
  cv: HTMLCanvasElement; /** Calidad de la imagen: 3 máxima, 2 equilibrada, 1 ligera. */ nivel: Nivel = 3
  constructor(cv: HTMLCanvasElement, etapa: number, ligero = false) { this.cv = cv; this.ligero = ligero; this.pel = 2; try { const g = localStorage.getItem('peldano2'); if (g !== null) this.pel = Math.max(ligero ? 1 : 0, Math.min(4, +g || 0)) } catch { } this.nivel = ligero ? 2 : 3; if (ligero) AJUSTES.tam = 512; this.nitidez = Math.min(devicePixelRatio, 1.5)
    this.r = new T.WebGLRenderer({ canvas: cv, antialias: false, stencil: false, powerPreference: 'default' }); this.r.shadowMap.enabled = true; this.r.shadowMap.type = T.PCFShadowMap; this.r.toneMapping = T.ACESFilmicToneMapping; this.r.setPixelRatio(this.nitidez); this.r.info.autoReset = true
    this.luz = new Luz(this.esc, etapa, ligero ? 2048 : 3072); this.mandos(); new ResizeObserver(() => this.talla()).observe(cv.parentElement!); const mira = () => { this.atento = document.hasFocus() }; addEventListener('focus', mira); addEventListener('blur', () => setTimeout(mira, 400)); this.talla()
  }
  /** Tu retrato y las casas por dentro: no se preparan hasta que los abres. */
  get interior() { if (!this.int) { this.int = new Interior(this.r, this.ligero); this.int.talla(this.cv.clientWidth || 1, this.cv.clientHeight || 1) } return this.int }
  async carga(av: (k: number, t: string) => void) { this.c = await cargaCiudad(this.esc, av, this.ligero); this.fuera = new Fuera(this.r, this.esc, this.luz, this.c, this.ligero, this.nivel); this.aplica(); await this.calienta(); av(1, 'Lista'); this.t0 = performance.now(); requestAnimationFrame(this.bucle) }
  /** Los sombreados se preparan en segundo plano: la página no se queda colgada en la primera imagen. */
  private async calienta() { const r = this.r, tm = r.toneMapping, v = this.v; try { this.fuera.paso(0, v.x, 0, v.z, lim(v.d * 2.6, 700, 9000), false, null); r.toneMapping = T.NoToneMapping; r.setRenderTarget(this.fuera.acabado.destino); await Promise.race([r.compileAsync(this.esc, this.cam), new Promise(f => setTimeout(f, 12e3))]) } catch (e) { console.warn(e) } r.setRenderTarget(null); r.toneMapping = tm }
  talla() { const p = this.cv.parentElement!, w = p.clientWidth || 1, h = p.clientHeight || 1; this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.fov = w < h ? 2 * Math.atan(Math.tan(16 * Math.PI / 180) * Math.min(1.45, h / w)) * 180 / Math.PI : 32; this.cam.updateProjectionMatrix(); this.int?.talla(w, h); this.pie?.talla(w, h); this.sucio = true }
  /** 0 deja que se ajuste sola; 3 máxima, 2 equilibrada y 1 ligera la fijan. */
  calidad: 0 | Nivel = 0; private pel = 0; private nitidez: number; private lentos = 0; private rapidos = 0; private vistos = 0; private suma = 0; private bien = 0; private espera = 0; private castigo = 45e3; private salto = false; private t1 = 0
  private aplica() { const [n, e] = this.calidad === 3 ? [3, 1] : this.calidad === 2 ? [2, .8] : this.calidad === 1 ? [1, .6] : PELDANOS[this.pel]; this.nivel = n as Nivel; if (this.fuera) { this.fuera.nivel = this.nivel; if (!this.ligero) this.fuera.acabado.muestras(this.nivel > 2 ? 4 : 2) } Acabado.escala = e; if (!this.calidad) try { localStorage.setItem('peldano2', String(this.pel)) } catch { } this.sucio = true; if (this.pie) this.pie.sucio = Math.max(this.pie.sucio, 2) }
  ajusta(c: 0 | Nivel) { this.calidad = c; this.suma = this.vistos = this.lentos = this.rapidos = this.bien = 0; this.aplica() }
  /** Si el aparato no llega, baja un peldaño hasta que vaya fluido; si le sobra, lo vuelve a subir. Los primeros segundos no cuentan: aún se están preparando cosas. */
  private vigila(ms: number, tope = 25) { if (this.calidad || ms > 120 || document.hidden || !this.atento) return; this.t1 ||= performance.now(); if (performance.now() - this.t1 < 4000) return; this.vistos++; this.suma += ms; if (ms > tope) this.lentos++; if (ms < 19) this.rapidos++; if (this.vistos < 30 && this.suma < 1500) return; const mal = this.lentos > this.vistos * .52, media = this.suma / this.vistos, bien = this.rapidos > this.vistos * .88, t = performance.now(); this.suma = this.vistos = this.lentos = this.rapidos = 0; if (mal) { this.bien = 0; if (this.pel < PELDANOS.length - 1) { this.pel = Math.min(PELDANOS.length - 1, this.pel + (media > tope * 1.9 ? 2 : 1)); this.espera = t + this.castigo; this.castigo *= 2; this.aplica() } } else if (!bien) this.bien = 0; else if (++this.bien > 5 && t > this.espera && this.pel > (this.ligero ? 1 : 0)) { this.pel--; this.bien = 0; this.aplica() } }
  /** Recoloca los carteles sobre el mapa sin volver a dibujar la ciudad. */
  coloca() {
    if (this.modo !== 'ciudad') return; if (!this.capa) { this.sucio = true; return } const W = this.cv.clientWidth, H = this.cv.clientHeight, v = this.v
    const out = this.pines.map(p => { const w = this.tmp.set(p.x, terreno(p.x, p.y) + (p.h ?? 30), -p.y).project(this.cam); const f = w.z < 1 ? 1 : -9; return { id: p.id, x: (w.x * f + 1) / 2 * W, y: (1 - w.y * f) / 2 * H, ve: w.z < 1 && Math.abs(w.x) < 1.05 && Math.abs(w.y) < 1.05, d: v.d } }); this.alPintar(out)
  }
  etapa(i: number) { this.luz.a_etapa(i); this.sucio = true }
  vuela(o: Partial<Mundo['v']>) { Object.assign(this.m, o); this.limita(); this.sucio = true }
  /** Lo que se ve por la ventana: una foto de la ciudad 3D desde ese punto. */
  ventana(x: number, y: number, h: number, az: number) { const k = [x, y, h, az, this.luz.a.noche.toFixed(1)].join(); if (this.vk === k && this.vt) return this.vt.texture; this.vk = k; this.vt ??= new T.WebGLRenderTarget(1024, 512, { type: T.HalfFloatType, samples: 4 }); const c = new T.PerspectiveCamera(42, 2, 5, 40000), b = terreno(x, y); c.position.set(x, b + h, -y); c.lookAt(x + Math.sin(az) * 400, b + h - 34, -(y + Math.cos(az) * 400)); this.luz.niebla.near = 900; this.luz.niebla.far = 8000; this.luz.enfoca(new T.Vector3(x + Math.sin(az) * 500, b, -(y + Math.cos(az) * 500)), 800); this.c.autos.visible = false; this.fuera.retrato(x + Math.sin(az) * 700, -(y + Math.cos(az) * 700), 2600); this.r.setRenderTarget(this.vt); this.r.clear(); this.r.render(this.esc, c); this.r.setRenderTarget(null); this.sombra.x = 1e9; return this.vt.texture }
  private vk = ''; private vt?: T.WebGLRenderTarget
  /** Muestra una oficina, una casa o a tu personaje en lugar de la ciudad. */
  entra(e: EscenaInterior) { this.quita(); this.interior.pon(e); this.modo = 'interior'; this.sucio = true }
  sale() { const fuera = this.modo === 'ciudad' && !this.tapado && !this.fk; this.quita(); this.modo = 'ciudad'; if (!fuera) { this.sucio = true; this.sombra.x = 1e9 } }
  /** Una foto lo tapa todo: no hace falta dibujar. */
  tapado = false; private fk = ''
  private quita() { this.tapado = false; if (this.fk) { this.fk = ''; if (this.modo === 'pie') { this.modo = 'ciudad'; this.r.setRenderTarget(null) } } }
  /** Detrás del panel, el sitio de verdad: tu oficina, tu casa o donde estés. Si ya está montado, aparece al momento. */
  async fondo(v: Visita, k: string) {
    this.tapado = false; if (this.fk === k) { this.pie?.viste(v.yo.aspecto, v.yo.ropa, v.yo.lleva); return } this.fk = k; if (this.modo === 'interior') this.modo = 'ciudad'; await this.prepara(); if (this.fk !== k) return; const p = this.pie!
    if (p.listo && p.clave === k) { if (!p.fijo) p.posa(true) } else if (!await p.entra(v, () => { }, k, true) || this.fk !== k) return
    p.viste(v.yo.aspecto, v.yo.ropa, v.yo.lleva); this.modo = 'pie'; this.fuera.dentro(); this.alPintar([]); this.alPie()
  }
  /** Si el sitio de detrás ya se ve. */
  enFondo(k: string) { return this.fk === k && this.modo === 'pie' && !!this.pie?.fijo && this.pie.clave === k }
  private async prepara() { if (this.pie) return; const { Paseo } = await import('./pie/paseo.ts'); if (this.pie) return; this.pie = new Paseo(this.r, this.ligero, this.rodea); this.pie.alCambiar = () => this.alPie(); this.pie.talla(this.cv.clientWidth, this.cv.clientHeight) }
  /** Entras andando en una oficina o una casa. */
  async pasea(v: Visita, av: (k: number) => void, k = '') {
    this.tapado = false; await this.prepara(); this.pieQuieto = false; const p = this.pie!; this.fk = ''; let ok = true; if (p.listo && k && p.clave === k) { p.posa(false); p.viste(v.yo.aspecto, v.yo.ropa, v.yo.lleva) } else ok = await p.entra(v, av, k); if (ok) { this.modo = 'pie'; this.fuera.dentro(); this.alPintar([]) } return ok
  }
  alPie: () => void = () => { }
  /** Sales a la calle con uno de tus coches. */
  async conduce(id: string, desde: [number, number], meta: Meta3 | null, yo: (Visita['yo'] & { cuando?: { mes: number; t: 'sol' | 'nubes' | 'lluvia' } }) | null, av: (k: number) => void) {
    this.quita(); const { Volante } = await import('./conduce.ts'); this.coche ??= new Volante(this.r, this.esc, this.cam, this.luz, this.c, this.ligero, this.fuera); this.coche.despega(); if (this.modo === 'coche') this.coche.sale(); await this.coche.entra(id, desde[0], desde[1], meta, yo, av); this.modo = 'coche'; this.alPintar([]); this.r.setRenderTarget(null)
  }
  deja() { const c = this.coche; if (!c || this.modo !== 'coche') return; c.sale(); Object.assign(this.v, { x: c.x, z: c.z, d: 320, az: c.rumbo + Math.PI, pol: 1.1 }); Object.assign(this.m, { x: c.x, z: c.z, d: 1700, az: c.rumbo + Math.PI, pol: .95 }); this.cam.up.set(0, 1, 0); this.modo = 'ciudad'; this.talla(); this.sucio = true; this.sombra.x = 1e9; this.cv.style.cursor = '' }
  dejaPasear() { if (document.pointerLockElement === this.cv) document.exitPointerLock(); if (this.ligero) this.pie?.limpia(); this.modo = 'ciudad'; this.r.setRenderTarget(null); this.sucio = true; this.sombra.x = 1e9; this.cv.style.cursor = '' }
  /** La ciudad alrededor de un punto, de día o de noche, para verla desde dentro por cualquier ventana. */
  private rodea = (x: number, y: number, h: number, noche: boolean, rt: T.WebGLCubeRenderTarget) => {
    const a = this.luz.a, r = this.r, tm = r.toneMapping, c = new T.CubeCamera(4, 40000, rt), b = terreno(x, y), n = AMBIENTES[noche ? 5 : a.noche > .05 ? 2 : AMBIENTES.indexOf(this.luz.hacia) >= 0 ? AMBIENTES.indexOf(this.luz.hacia) : 2], near = this.luz.niebla.near, far = this.luz.niebla.far
    if (n.noche !== a.noche || noche) this.luz.pon(n); this.luz.niebla.near = 1500; this.luz.niebla.far = 9500 / n.niebla; this.luz.enfoca(new T.Vector3(x, b, -y), 1300); this.c.autos.visible = false; for (const q of this.c.arboles) q.visible = true; this.fuera.retrato(x, -y, 3600)
    c.position.set(x, b + h, -y); r.toneMapping = T.NoToneMapping; c.update(r, this.esc); r.toneMapping = tm; r.setRenderTarget(null); this.luz.pon(a); this.luz.niebla.near = near; this.luz.niebla.far = far; this.sombra.x = 1e9; this.fuera.dentro()
  }
  private limita() { const m = this.m; m.d = lim(m.d, 150, 5200); m.pol = lim(m.pol, .3, lim(1.45 - m.d / 11000, .75, 1.41)); m.x = lim(m.x, -5600, 5200); m.z = lim(m.z, -5600, 5400) }
  private mandos() {
    const e = this.cv; const ps = new Map<number, { x: number; y: number }>(); let rot = false
    e.addEventListener('contextmenu', x => x.preventDefault())
    e.addEventListener('pointerdown', x => { ps.set(x.pointerId, { x: x.clientX, y: x.clientY }); rot = x.button === 2 || x.altKey || x.ctrlKey || x.shiftKey; e.setPointerCapture(x.pointerId); e.style.cursor = 'grabbing' })
    let q0 = { x: 0, y: 0, t: 0 }; e.addEventListener('pointerdown', x => { q0 = { x: x.clientX, y: x.clientY, t: x.timeStamp } }); document.addEventListener('pointerlockchange', () => { this.raton = document.pointerLockElement === e; this.alRaton() })
    document.addEventListener('mousemove', x => { if (this.raton && this.modo === 'pie' && Math.abs(x.movementX) < 260) this.pie!.mira(x.movementX, x.movementY, .0021) })
    /* En primera persona: un toque usa lo que tienes delante; con ratón, el primer clic lo engancha para mirar. */
    e.addEventListener('pointerup', x => { if (this.modo !== 'pie' || this.pie!.fijo || this.pieQuieto || Math.hypot(x.clientX - q0.x, x.clientY - q0.y) > 6 || x.timeStamp - q0.t > 450) return; if (x.pointerType === 'mouse' && !this.raton) { try { (e.requestPointerLock() as any)?.catch?.(() => { }) } catch { /* sin ratón enganchado se mira arrastrando */ } return } if (this.pie!.cerca) this.alUsar() })
    const fin = (x: PointerEvent) => { ps.delete(x.pointerId); e.style.cursor = '' }; e.addEventListener('pointerup', fin); e.addEventListener('pointercancel', fin)
    e.addEventListener('pointermove', x => { const p = ps.get(x.pointerId); if (!p) return; if (ps.size > 1 && this.modo !== 'pie' && this.modo !== 'coche') { this.dosDedos(ps, p, x); return } const dx = x.clientX - p.x, dy = x.clientY - p.y; p.x = x.clientX; p.y = x.clientY; this.sucio = true
      if (this.modo === 'pie') { if (!this.raton) x.pointerType === 'mouse' ? this.pie!.mira(-dx, -dy, .003) : this.pie!.mira(dx, dy, .0056); return }
      if (this.modo === 'coche') { const q = this.coche!.mirar; q.x = lim(q.x - dx * .006, -3.1, 3.1); q.y = lim(q.y + dy * .004, -.3, .8); q.t = performance.now() * 0 + (this.coche as any).t; return }
      if (this.modo === 'interior') { this.interior.gira(dx, dy); return }
      if (rot) { this.m.az -= dx * .005; this.m.pol -= dy * .004 } else { const k = this.m.d * 2 * Math.tan(this.cam.fov * Math.PI / 360) / e.clientHeight, s = Math.sin(this.v.az), c = Math.cos(this.v.az), f = 1 / Math.max(.45, Math.cos(this.v.pol)); this.m.x -= (dx * c + dy * f * s) * k; this.m.z -= (-dx * s + dy * f * c) * k } this.limita() })
    e.addEventListener('wheel', x => { x.preventDefault(); if (this.modo === 'pie' || this.modo === 'coche') return; this.sucio = true; if (this.modo === 'interior') { this.interior.acerca(x.deltaY); return } if (x.shiftKey) { this.m.az += x.deltaX * .003 + x.deltaY * .003; return } this.acercaA(Math.exp(lim(x.deltaY, -60, 60) * (x.ctrlKey ? .012 : .0032)), x.clientX, x.clientY); this.limita() }, { passive: false })
    for (const n of ['pointermove', 'pointerdown', 'keydown', 'wheel'] as const) addEventListener(n, () => { this.toque = performance.now(); this.atento = true }, { passive: true, capture: true })
    addEventListener('keydown', x => { if ((x.target as HTMLElement)?.closest?.('input,textarea,select') || x.metaKey) return; if (this.modo === 'coche') { const k = x.key.toLowerCase(), c = this.coche!; if (this.pieQuieto) return; if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd', ' '].includes(k)) { x.preventDefault(); c.teclas.add(k) } else if (!x.repeat && TECLAS[k]) { c.pulsa(TECLAS[k]); this.alConducir() } if (k === ' ' && !x.repeat) c.pulsa('mano'); return } if (this.modo === 'pie') { if (this.pie!.fijo) return; const k = x.key.toLowerCase(); if (this.pieQuieto) { if (k === 'escape') this.alSalir(); return } if (k === 'escape') { this.alSalir(); return } if ((k === 'e' || k === 'enter') && !x.repeat && this.pie!.cerca) { x.preventDefault(); this.alUsar(); return } if (k === 'l' && !x.repeat) { this.pie!.cambiaLuz(); this.alPie(); return } if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd', 'shift'].includes(k)) { if (k.startsWith('arrow')) x.preventDefault(); this.pie!.teclas.add(k) } return } if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd', 'q', 'e'].includes(x.key.toLowerCase())) { this.tec.add(x.key.toLowerCase()); this.sucio = true } }); addEventListener('keyup', x => { this.tec.delete(x.key.toLowerCase()); this.pie?.teclas.delete(x.key.toLowerCase()); this.coche?.teclas.delete(x.key.toLowerCase()) }); addEventListener('blur', () => { this.tec.clear(); this.pie?.teclas.clear(); this.coche?.teclas.clear() })
  }
  /** Dos dedos: pellizcar acerca, girar la mano gira la ciudad y arrastrar los dos arriba o abajo la inclina. */
  private dosDedos(ps: Map<number, { x: number; y: number }>, p: { x: number; y: number }, x: PointerEvent) {
    const [a, b] = [...ps.values()]; if (p !== a && p !== b) return; const o = p === a ? b : a, mide = () => ({ l: Math.hypot(p.x - o.x, p.y - o.y), g: Math.atan2(p.y - o.y, p.x - o.x) }), A = mide(), y0 = p.y; p.x = x.clientX; p.y = x.clientY; const B = mide(), f = A.l / Math.max(24, B.l); this.sucio = true
    if (this.modo === 'pie') return; if (this.modo === 'interior') { this.interior.acerca(Math.log(f) / .003); return }
    let g = B.g - A.g; if (g > Math.PI) g -= 2 * Math.PI; else if (g < -Math.PI) g += 2 * Math.PI; this.m.az += g
    this.acercaA(f, (p.x + o.x) / 2, (p.y + o.y) / 2); const dy = p.y - y0, dl = Math.abs(B.l - A.l); if (Math.abs(dy) > dl * 1.6) this.m.pol -= dy * .0022; this.limita()
  }
  private acercaA(f: number, X: number, Y: number) { const d0 = this.m.d; this.m.d = lim(d0 * f, 150, 5200); const R = this.cv.getBoundingClientRect(), g = this.suelo((X - R.left) / R.width * 2 - 1, -(Y - R.top) / R.height * 2 + 1); if (g && f < 1) { const k = 1 - this.m.d / d0; this.m.x += (g.x - this.m.x) * k; this.m.z += (g.z - this.m.z) * k } }
  private suelo(u: number, w: number) { const ry = new T.Raycaster(); ry.setFromCamera(new T.Vector2(u, w), this.cam); const o = ry.ray.origin, d = ry.ray.direction; if (d.y > -.05) return null; const h = terreno(this.v.x, -this.v.z), t = (h - o.y) / d.y; return { x: o.x + d.x * t, z: o.z + d.z * t } }
  /** Última vez que se tocó algo: si nadie toca nada, el fondo se pinta menos veces y gasta menos batería. */
  private toque = 0; private tQuieto = 0; /** El juego es la ventana que estás usando. Si no, la ciudad se queda quieta y no gasta nada. */ atento = true; private bajo = false; private pide = false
  private bucle = (t: number) => {
    requestAnimationFrame(this.bucle); if (this.tapado || !this.atento && (this.modo !== 'ciudad' || !this.sucio)) { this.t0 = t; return } let dt = Math.max(0, Math.min(.1, (t - this.t0) / 1000)); const v = this.v, m = this.m
    if (this.modo === 'pie' && this.pie!.fijo) { const q = t - this.toque, cada = q < 8e3 ? 31 : q < 6e4 ? 64 : 240; if (t - this.ult < cada) return; const p = this.pie!; if (cada < 40) this.vigila(t - this.ult, 47); this.t0 = t; this.ult = t; const f = 1 - Math.exp(-dt * 7); this.margen += (this.margenM - this.margen) * f; this.alza += ((this.abajo - this.arriba) / 2 - this.alza) * f; p.tapa = [this.margen, this.alza, this.cv.clientWidth, this.cv.clientHeight]; p.pinta(dt); return }
    if (this.modo === 'pie') { const p = this.pie!, vivo = p.sucio > 0 || p.teclas.size > 0 || p.palo.x || p.palo.y, cada = vivo ? 0 : p.gente.length || p.moja ? 30 : 120; if (t - this.ult < cada) return; if (vivo) this.vigila(t - this.ult); this.t0 = t; this.ult = t; if (this.pieQuieto) p.teclas.clear(); p.pinta(dt); return }
    if (this.modo === 'coche') { this.vigila(t - this.ult); this.t0 = t; this.ult = t; const c = this.coche!; if (this.pieQuieto) { c.teclas.clear(); c.motor?.va(.13, 0, dt, 0, 0, c.D.motor, false); if (t - this.tQuieto < 300) return; this.tQuieto = t } else { this.luz.paso(dt); U.tiempo.value += dt; c.paso(dt) } if (this.cam.aspect) this.cam.clearViewOffset(); this.fuera.pinta(this.cam, true, 8, c.vista === 'dentro'); this.alConducir(); return }
    if (this.modo === 'interior') { if (t - this.ult < (t - this.toque < 6e3 ? 31 : 48)) { this.salto = true; return } }
    else if (!this.sucio && !this.tec.size && this.luz.k >= 1 && this.capa) { this.quieta(t); return }
    if (!this.salto) this.vigila(t - this.ult); this.salto = false; this.t0 = t; this.ult = t
    if (this.tec.size) { const k = m.d * .9 * dt, T1 = this.tec, s = Math.sin(v.az), c = Math.cos(v.az), ax = +(T1.has('d') || T1.has('arrowright')) - +(T1.has('a') || T1.has('arrowleft')), ay = +(T1.has('w') || T1.has('arrowup')) - +(T1.has('s') || T1.has('arrowdown')); m.x += (ax * c - ay * s) * k; m.z += (-ax * s - ay * c) * k; m.az += (+T1.has('q') - +T1.has('e')) * dt * 1.2; this.limita() }
    const f = 1 - Math.exp(-dt * 7); let dif = 0; for (const k of ['x', 'z', 'd', 'az', 'pol'] as const) { const d = m[k] - v[k]; v[k] += d * f; dif += Math.abs(d) / (k === 'az' || k === 'pol' ? .002 : v.d * .0006) } this.margen += (this.margenM - this.margen) * f; const al = (this.abajo - this.arriba) / 2; this.alza += (al - this.alza) * f; dif += Math.abs(this.margenM - this.margen) + Math.abs(al - this.alza)
    const amb = this.luz.paso(dt); this.sucio = dif > 1 || amb
    if (this.corre) U.tiempo.value += dt
    if (this.modo === 'interior') { this.sucio = this.interior.pinta(dt, this.margen, this.menu, this.alza, this.cv.clientHeight - this.arriba - this.abajo) && false || this.sucio; this.alPintar([]); return }
    const W = this.cv.clientWidth, H = this.cv.clientHeight, y = terreno(v.x, -v.z), s = Math.sin(v.pol), cy = v.d * Math.cos(v.pol); let px = v.x + Math.sin(v.az) * v.d * s, pz = v.z + Math.cos(v.az) * v.d * s; const py = Math.max(y + cy, terreno(px, -pz) + 45); this.cam.position.set(px, py, pz); this.cam.lookAt(v.x, y + v.d * .02, v.z); this.cam.near = Math.max(4, v.d * .05); this.cam.far = 42000; if (this.margen > 1 || Math.abs(this.alza) > 1) this.cam.setViewOffset(W, H, this.margen / 2, this.alza, W, H); else this.cam.clearViewOffset(); this.cam.updateProjectionMatrix(); this.cam.updateMatrixWorld()
    this.luz.niebla.near = v.d * 1.1 + 900; this.luz.niebla.far = (v.d * 2.6 + 7200) / this.luz.a.niebla
    const rad = lim(v.d * .85, 260, 3600), sm = this.sombra; if (amb || Math.hypot(v.x - sm.x, v.z - sm.z) > rad * .22 || Math.abs(rad - sm.w) > sm.w * .16) { sm.set(v.x, 0, v.z, rad); this.tmp.set(v.x - Math.sin(v.az) * rad * .25, y, v.z - Math.cos(v.az) * rad * .25); E.uSc.value.set(this.tmp.x, this.tmp.z, rad * 1.1, rad * 1.3); this.luz.enfoca(this.tmp, rad * 1.35) }
    this.fuera.paso(this.corre ? dt : 0, v.x, y, v.z, lim(v.d * 2.6, 700, 9000), v.d < 900, null); Object.assign(this.fuera.bruma.aire, { lejos: v.d * 2.2 + 900, densidad: .000085 * this.luz.a.niebla * (v.d < 900 ? 2.2 : 1), alto: 130, base: Math.max(0, y - 10) })
    const cerca = v.d < 2900; for (const a of this.c.arboles) a.visible = cerca; if (cerca) this.c.poda(this.cam.position); this.c.autos.visible = v.d < 2300; if (this.c.autos.visible && (this.corre || this.sucio)) this.c.mueve(this.corre ? dt : 0, this.tmp.set(v.x, 0, v.z), v.d * 1.25 + 300)
    /* muy cerca del suelo se ven las calles de verdad, las mismas por las que conduces */
    if (!this.ligero) { const C = this.coche; if (v.d < (this.bajo ? 760 : 600)) { this.bajo = true; if (C?.calle) this.sucio = C.sobrevuela(v.x, v.z, U.tiempo.value) || this.sucio; else if (!this.pide) { this.pide = true; import('./conduce.ts').then(({ Volante }) => (this.coche ??= new Volante(this.r, this.esc, this.cam, this.luz, this.c, this.ligero, this.fuera)).trae()).then(() => { this.sucio = true }, () => { }) } } else if (this.bajo) { this.bajo = false; C?.despega(); this.sucio = true } }
    this.fuera.pinta(this.cam, false, v.d, false, true)
    this.capa = true; this.tCapa = 0; this.coloca()
  }
  /* ---------- la ciudad quieta ---------- */
  /** Hay una imagen guardada (o recién dibujada) que vale para la cámara de ahora. tCapa: cuándo se guardó; 0, todavía no. */
  private capa = false; private tCapa = 0
  /** Lo que se mueve con la cámara parada, y los grupos que lo llevan dentro. */
  private moviles(): [Set<T.Object3D>, Set<T.Object3D>] { const K = this.bajo ? this.coche?.calle : undefined, d = new Set<T.Object3D>([this.c.autos, ...this.c.cercanos.L]); if (K) d.add(K.gente.g); return [d, new Set(K ? [K.g] : [])] }
  /** Nadie mueve la cámara: la ciudad se dibuja una vez y, encima, solo los coches y la gente. De lejos se mueven tan poco que bastan unas pocas imágenes por segundo. */
  private quieta(t: number) {
    const v = this.v, F = this.fuera, cada = lim(v.d * .055, this.bajo ? 40 : 33, 100); if (this.tCapa && (!this.corre || t - this.ult < cada)) { if (!this.corre) this.t0 = t; return }
    const dt = Math.min(.15, (t - this.t0) / 1000); this.t0 = this.ult = t; this.salto = true; const [din, den] = this.moviles()
    if (this.corre) { U.tiempo.value += dt; if (this.c.autos.visible) this.c.mueve(dt, this.tmp.set(v.x, 0, v.z), v.d * 1.25 + 300); if (this.bajo && this.coche?.sobrevuela(v.x, v.z, U.tiempo.value)) { this.sucio = true; return } }
    /* cada pocos segundos se renueva el fondo, fundiéndose con el anterior, para que el mar y las nubes no se queden congelados */
    const renueva = this.tCapa > 0 && t - this.tCapa > (this.calidad === 1 ? 15e3 : 7e3); if (!this.tCapa || renueva) { if (renueva) F.paso(dt, v.x, terreno(v.x, -v.z), v.z, lim(v.d * 2.6, 700, 9000), v.d < 900, null); F.fija(this.cam, v.d, din, renueva); this.tCapa = t }
    F.encima(this.cam, dt, din, den)
  }
}
