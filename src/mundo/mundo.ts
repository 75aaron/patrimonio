import * as T from 'three'
import { AMBIENTES, Luz, U, cupula } from './ambiente.ts'
import { cargaCiudad, terreno, type Ciudad } from './ciudad.ts'
import { AJUSTES } from './gente.ts'
import { Interior, type EscenaInterior } from './interior.ts'
import type { Paseo, Visita } from './pie/paseo.ts'
import type { Meta3, Volante } from './conduce.ts'
export interface Pin { id: string; x: number; y: number; h?: number }
const lim = (v: number, a: number, b: number) => v < a ? a : v > b ? b : v
export class Mundo {
  r: T.WebGLRenderer; esc = new T.Scene(); cam = new T.PerspectiveCamera(32, 1, 5, 40000); luz: Luz; c!: Ciudad; interior: Interior; modo: 'ciudad' | 'interior' | 'pie' | 'coche' = 'ciudad'; pie?: Paseo; coche?: Volante; alConducir: () => void = () => { }; /** Hay un panel abierto delante: no se camina. */ pieQuieto = false; alUsar: () => void = () => { }; alSalir: () => void = () => { }; alRaton: () => void = () => { }; raton = false
  v = { x: -100, z: -100, d: 2600, az: .5, pol: .95 }; m = { ...this.v }; corre = true; margen = 0; margenM = 0; menu = 0; /** Píxeles tapados arriba y abajo (móvil de pie). */ arriba = 0; abajo = 0; tapa = { i: 0, a: 0, d: 0, b: 0 }; private alza = 0; sucio = true; ligero: boolean; pines: Pin[] = []; alPintar: (p: { id: string; x: number; y: number; ve: boolean; d: number }[]) => void = () => { }; fps = 0
  private t0 = 0; private sombra = new T.Vector4(1e9, 0, 0, 0); private tec = new Set<string>(); private ult = 0; private tmp = new T.Vector3(); private giro = 0
  cv: HTMLCanvasElement
  constructor(cv: HTMLCanvasElement, etapa: number, ligero = false) { this.cv = cv; this.ligero = ligero; if (ligero) AJUSTES.tam = 512; this.nitidez = Math.min(devicePixelRatio, ligero ? 1.5 : 1.6)
    this.r = new T.WebGLRenderer({ canvas: cv, antialias: true, stencil: true, powerPreference: 'high-performance' }); this.r.shadowMap.enabled = true; this.r.shadowMap.type = T.PCFShadowMap; this.r.toneMapping = T.ACESFilmicToneMapping; this.r.setPixelRatio(this.nitidez); this.r.info.autoReset = true
    this.luz = new Luz(this.esc, etapa, ligero ? 2048 : 3072); const cu = cupula(); this.esc.add(cu); this.interior = new Interior(this.r, ligero); this.mandos(); new ResizeObserver(() => this.talla()).observe(cv.parentElement!); this.talla()
  }
  async carga(av: (k: number, t: string) => void) { this.c = await cargaCiudad(this.esc, av, this.ligero); this.t0 = performance.now(); requestAnimationFrame(this.bucle) }
  talla() { const p = this.cv.parentElement!, w = p.clientWidth || 1, h = p.clientHeight || 1; this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.fov = w < h ? 2 * Math.atan(Math.tan(16 * Math.PI / 180) * Math.min(1.45, h / w)) * 180 / Math.PI : 32; this.cam.updateProjectionMatrix(); this.interior.talla(w, h); this.pie?.talla(w, h); this.sucio = true }
  /** Si el aparato no llega, baja la nitidez poco a poco hasta que vaya fluido. */
  private nitidez: number; private lentos = 0; private vistos = 0
  private vigila(ms: number) { if (ms > 260 || document.hidden) return; this.vistos++; if (ms > 47) this.lentos++; if (this.vistos < 40) return; const mal = this.lentos > 24; this.vistos = this.lentos = 0; const min = this.ligero ? .85 : 1; if (mal && this.nitidez > min) { this.nitidez = Math.max(min, this.nitidez * .84); this.r.setPixelRatio(this.nitidez); this.talla() } }
  etapa(i: number) { this.luz.a_etapa(i); this.sucio = true }
  vuela(o: Partial<Mundo['v']>) { Object.assign(this.m, o); this.limita(); this.sucio = true }
  /** Lo que se ve por la ventana: una foto de la ciudad 3D desde ese punto. */
  ventana(x: number, y: number, h: number, az: number) { const k = [x, y, h, az, this.luz.a.noche.toFixed(1)].join(); if (this.vk === k && this.vt) return this.vt.texture; this.vk = k; this.vt ??= new T.WebGLRenderTarget(1024, 512, { type: T.HalfFloatType, samples: 4 }); const c = new T.PerspectiveCamera(42, 2, 5, 40000), b = terreno(x, y); c.position.set(x, b + h, -y); c.lookAt(x + Math.sin(az) * 400, b + h - 34, -(y + Math.cos(az) * 400)); this.luz.niebla.near = 900; this.luz.niebla.far = 8000; this.luz.enfoca(new T.Vector3(x + Math.sin(az) * 500, b, -(y + Math.cos(az) * 500)), 800); this.c.autos.visible = false; this.r.setRenderTarget(this.vt); this.r.clear(); this.r.render(this.esc, c); this.r.setRenderTarget(null); this.sombra.x = 1e9; return this.vt.texture }
  private vk = ''; private vt?: T.WebGLRenderTarget
  /** Muestra una oficina, una casa o a tu personaje en lugar de la ciudad. */
  entra(e: EscenaInterior) { this.quita(); this.interior.pon(e); this.modo = 'interior'; this.sucio = true }
  sale() { this.quita(); this.modo = 'ciudad'; this.sucio = true; this.sombra.x = 1e9 }
  /** Una foto lo tapa todo: no hace falta dibujar. */
  tapado = false; private fk = ''
  private quita() { this.tapado = false; if (this.fk) { this.fk = ''; if (this.modo === 'pie') { this.modo = 'ciudad'; this.r.setRenderTarget(null) } } }
  /** Detrás del panel, el sitio de verdad: tu oficina, tu casa o donde estés. Si ya está montado, aparece al momento. */
  async fondo(v: Visita, k: string) {
    this.tapado = false; if (this.fk === k) { this.pie?.viste(v.yo.aspecto, v.yo.ropa, v.yo.lleva); return } this.fk = k; if (this.modo === 'interior') this.modo = 'ciudad'; await this.prepara(); if (this.fk !== k) return; const p = this.pie!
    if (p.listo && p.clave === k) { if (!p.fijo) p.posa(true) } else if (!await p.entra(v, () => { }, k, true) || this.fk !== k) return
    p.viste(v.yo.aspecto, v.yo.ropa, v.yo.lleva); this.modo = 'pie'; this.alPintar([]); this.alPie()
  }
  /** Si el sitio de detrás ya se ve. */
  enFondo(k: string) { return this.fk === k && this.modo === 'pie' && !!this.pie?.fijo && this.pie.clave === k }
  private async prepara() { if (this.pie) return; const { Paseo } = await import('./pie/paseo.ts'); if (this.pie) return; this.pie = new Paseo(this.r, this.ligero, this.rodea); this.pie.alCambiar = () => this.alPie(); this.pie.talla(this.cv.clientWidth, this.cv.clientHeight) }
  /** Entras andando en una oficina o una casa. */
  async pasea(v: Visita, av: (k: number) => void, k = '') {
    this.tapado = false; await this.prepara(); this.pieQuieto = false; const p = this.pie!; this.fk = ''; let ok = true; if (p.listo && k && p.clave === k) { p.posa(false); p.viste(v.yo.aspecto, v.yo.ropa, v.yo.lleva) } else ok = await p.entra(v, av, k); if (ok) { this.modo = 'pie'; this.alPintar([]) } return ok
  }
  alPie: () => void = () => { }
  /** Sales a la calle con uno de tus coches. */
  async conduce(id: string, desde: [number, number], meta: Meta3 | null, yo: Visita['yo'] | null, av: (k: number) => void) {
    this.quita(); const { Volante } = await import('./conduce.ts'); this.coche ??= new Volante(this.r, this.esc, this.cam, this.luz, this.c, this.ligero); if (this.modo === 'coche') this.coche.sale(); await this.coche.entra(id, desde[0], desde[1], meta, yo, av); this.modo = 'coche'; this.alPintar([]); this.r.setRenderTarget(null)
  }
  deja() { const c = this.coche; if (!c || this.modo !== 'coche') return; c.sale(); Object.assign(this.v, { x: c.x, z: c.z, d: 320, az: c.rumbo + Math.PI, pol: 1.1 }); Object.assign(this.m, { x: c.x, z: c.z, d: 1700, az: c.rumbo + Math.PI, pol: .95 }); this.cam.up.set(0, 1, 0); this.modo = 'ciudad'; this.talla(); this.sucio = true; this.sombra.x = 1e9; this.cv.style.cursor = '' }
  dejaPasear() { if (document.pointerLockElement === this.cv) document.exitPointerLock(); if (this.ligero) this.pie?.limpia(); this.modo = 'ciudad'; this.r.setRenderTarget(null); this.sucio = true; this.sombra.x = 1e9; this.cv.style.cursor = '' }
  /** La ciudad alrededor de un punto, de día o de noche, para verla desde dentro por cualquier ventana. */
  private rodea = (x: number, y: number, h: number, noche: boolean, rt: T.WebGLCubeRenderTarget) => {
    const a = this.luz.a, r = this.r, tm = r.toneMapping, c = new T.CubeCamera(4, 40000, rt), b = terreno(x, y), n = AMBIENTES[noche ? 5 : a.noche > .05 ? 2 : AMBIENTES.indexOf(this.luz.hacia) >= 0 ? AMBIENTES.indexOf(this.luz.hacia) : 2], near = this.luz.niebla.near, far = this.luz.niebla.far
    if (n.noche !== a.noche || noche) this.luz.pon(n); this.luz.niebla.near = 1500; this.luz.niebla.far = 9500 / n.niebla; this.luz.enfoca(new T.Vector3(x, b, -y), 1300); this.c.autos.visible = false; for (const q of this.c.arboles) q.visible = true
    c.position.set(x, b + h, -y); r.toneMapping = T.NoToneMapping; c.update(r, this.esc); r.toneMapping = tm; r.setRenderTarget(null); this.luz.pon(a); this.luz.niebla.near = near; this.luz.niebla.far = far; this.sombra.x = 1e9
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
    for (const n of ['pointermove', 'pointerdown', 'keydown', 'wheel'] as const) addEventListener(n, () => { this.toque = performance.now() }, { passive: true, capture: true })
    addEventListener('keydown', x => { if ((x.target as HTMLElement)?.closest?.('input,textarea,select') || x.metaKey) return; if (this.modo === 'coche') { const k = x.key.toLowerCase(), c = this.coche!; if (this.pieQuieto) return; if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd', ' '].includes(k)) { x.preventDefault(); c.teclas.add(k) } else if (!x.repeat && k === 'c') { c.vista = c.vista === 'fuera' ? 'cerca' : c.vista === 'cerca' ? 'dentro' : 'fuera'; this.alConducir() } else if (!x.repeat && k === 'h') c.motor?.pita(); return } if (this.modo === 'pie') { if (this.pie!.fijo) return; const k = x.key.toLowerCase(); if (this.pieQuieto) { if (k === 'escape') this.alSalir(); return } if (k === 'escape') { this.alSalir(); return } if ((k === 'e' || k === 'enter') && !x.repeat && this.pie!.cerca) { x.preventDefault(); this.alUsar(); return } if (k === 'l' && !x.repeat) { this.pie!.cambiaLuz(); this.alPie(); return } if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd', 'shift'].includes(k)) { if (k.startsWith('arrow')) x.preventDefault(); this.pie!.teclas.add(k) } return } if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd', 'q', 'e'].includes(x.key.toLowerCase())) { this.tec.add(x.key.toLowerCase()); this.sucio = true } }); addEventListener('keyup', x => { this.tec.delete(x.key.toLowerCase()); this.pie?.teclas.delete(x.key.toLowerCase()); this.coche?.teclas.delete(x.key.toLowerCase()) }); addEventListener('blur', () => { this.tec.clear(); this.pie?.teclas.clear(); this.coche?.teclas.clear() })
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
  private toque = 0; private quieta = 0
  private bucle = (t: number) => {
    requestAnimationFrame(this.bucle); if (this.tapado) { this.t0 = t; return } let dt = Math.max(0, Math.min(.1, (t - this.t0) / 1000)); const v = this.v, m = this.m
    if (this.modo === 'pie' && this.pie!.fijo) { const q = t - this.toque, cada = q < 4e4 ? 31 : q < 2e5 ? 64 : 240; if (t - this.ult < cada) return; const p = this.pie!; if (cada < 40) this.vigila(t - this.ult); this.t0 = t; this.ult = t; const f = 1 - Math.exp(-dt * 7); this.margen += (this.margenM - this.margen) * f; this.alza += ((this.abajo - this.arriba) / 2 - this.alza) * f; p.tapa = [this.margen, this.alza, this.cv.clientWidth, this.cv.clientHeight]; p.pinta(dt); return }
    if (this.modo === 'pie') { const p = this.pie!, vivo = p.sucio > 0 || p.teclas.size > 0 || p.palo.x || p.palo.y, cada = vivo ? 0 : p.gente.length ? 30 : 120; if (t - this.ult < cada) return; if (vivo) this.vigila(t - this.ult); this.t0 = t; this.ult = t; if (this.pieQuieto) p.teclas.clear(); p.pinta(dt); return }
    if (this.modo === 'coche') { this.vigila(t - this.ult); this.t0 = t; this.ult = t; const c = this.coche!; if (this.pieQuieto) { c.teclas.clear(); c.motor?.va(0, 0, dt, 0); if (t - this.quieta < 300) return; this.quieta = t } else { this.luz.paso(dt); U.tiempo.value += dt; c.paso(dt) } if (this.cam.aspect) this.cam.clearViewOffset(); this.r.toneMappingExposure = this.luz.expo * .8; this.r.render(this.esc, this.cam); this.alConducir(); return }
    const quieto = this.modo === 'interior' ? t - this.ult < 24 && !this.sucio : !this.sucio && !this.tec.size && this.luz.k >= 1; if (quieto && (this.modo === 'interior' || !this.corre || t - this.ult < 31)) { if (this.modo === 'interior') return; if (!this.corre) this.t0 = t; return } this.vigila(t - this.ult); this.t0 = t; this.ult = t
    if (this.tec.size) { const k = m.d * .9 * dt, T1 = this.tec, s = Math.sin(v.az), c = Math.cos(v.az), ax = +(T1.has('d') || T1.has('arrowright')) - +(T1.has('a') || T1.has('arrowleft')), ay = +(T1.has('w') || T1.has('arrowup')) - +(T1.has('s') || T1.has('arrowdown')); m.x += (ax * c - ay * s) * k; m.z += (-ax * s - ay * c) * k; m.az += (+T1.has('q') - +T1.has('e')) * dt * 1.2; this.limita() }
    const f = 1 - Math.exp(-dt * 7); let dif = 0; for (const k of ['x', 'z', 'd', 'az', 'pol'] as const) { const d = m[k] - v[k]; v[k] += d * f; dif += Math.abs(d) / (k === 'az' || k === 'pol' ? .002 : v.d * .0006) } this.margen += (this.margenM - this.margen) * f; const al = (this.abajo - this.arriba) / 2; this.alza += (al - this.alza) * f; dif += Math.abs(this.margenM - this.margen) + Math.abs(al - this.alza)
    const amb = this.luz.paso(dt); this.sucio = dif > 1 || amb
    if (this.corre) U.tiempo.value += dt
    if (this.modo === 'interior') { this.sucio = this.interior.pinta(dt, this.margen, this.menu, this.alza, this.cv.clientHeight - this.arriba - this.abajo) && false || this.sucio; this.alPintar([]); return }
    const W = this.cv.clientWidth, H = this.cv.clientHeight, y = terreno(v.x, -v.z), s = Math.sin(v.pol), cy = v.d * Math.cos(v.pol); let px = v.x + Math.sin(v.az) * v.d * s, pz = v.z + Math.cos(v.az) * v.d * s; const py = Math.max(y + cy, terreno(px, -pz) + 45); this.cam.position.set(px, py, pz); this.cam.lookAt(v.x, y + v.d * .02, v.z); this.cam.near = Math.max(4, v.d * .05); this.cam.far = 42000; if (this.margen > 1 || Math.abs(this.alza) > 1) this.cam.setViewOffset(W, H, this.margen / 2, this.alza, W, H); else this.cam.clearViewOffset(); this.cam.updateProjectionMatrix(); this.cam.updateMatrixWorld()
    this.luz.niebla.near = v.d * 1.1 + 900; this.luz.niebla.far = (v.d * 2.6 + 7200) / this.luz.a.niebla
    const rad = lim(v.d * .85, 260, 3600), sm = this.sombra; if (amb || Math.hypot(v.x - sm.x, v.z - sm.z) > rad * .22 || Math.abs(rad - sm.w) > sm.w * .16) { sm.set(v.x, 0, v.z, rad); this.luz.enfoca(this.tmp.set(v.x - Math.sin(v.az) * rad * .25, y, v.z - Math.cos(v.az) * rad * .25), rad * 1.35) }
    const cerca = v.d < 2900; for (const a of this.c.arboles) a.visible = cerca; this.c.autos.visible = v.d < 2300; if (this.c.autos.visible && (this.corre || this.sucio)) this.c.mueve(this.corre ? dt : 0, this.tmp.set(v.x, 0, v.z), v.d * 1.25 + 300)
    this.r.toneMappingExposure = this.luz.expo * .8; this.r.render(this.esc, this.cam)
    const out = this.pines.map(p => { const w = this.tmp.set(p.x, terreno(p.x, p.y) + (p.h ?? 30), -p.y).project(this.cam); const f = w.z < 1 ? 1 : -9; return { id: p.id, x: (w.x * f + 1) / 2 * W, y: (1 - w.y * f) / 2 * H, ve: w.z < 1 && Math.abs(w.x) < 1.05 && Math.abs(w.y) < 1.05, d: v.d } }); this.alPintar(out)
  }
}
