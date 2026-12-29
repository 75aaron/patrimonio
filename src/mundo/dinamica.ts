// Cómo se mueve un coche de verdad: peso que pasa de un eje a otro, neumáticos que agarran hasta que dejan de agarrar, motor con marchas,
// frenos con ABS, control de estabilidad y un freno de mano que bloquea las ruedas de atrás. No dibuja nada: solo hace las cuentas.
import type { Auto } from '../datos/autos.ts'
export type Traccion = 'del' | 'tras' | '4x4'
const lim = (v: number, a: number, b: number) => v < a ? a : v > b ? b : v, G = 9.81, RHO = .013
const T4 = new Set(['etron', 'macan', 'urus', 'purosangue', 'defender', 'claseg', 'range', 'm3', 'conti', 'tourbillon', 'r32', 'formentor']), TT = new Set(['tesla3', '911', 'turbo', '296', 'f40', 'db12', 'phantom', 't1'])
const VIEJO = new Set(['f40', 'turbo', 't1'])
/** Masa en kilos, agarre, altura del centro de gravedad y dureza de la suspensión, por tipo de coche. */
const TIPO: Record<string, [number, number, number, number]> = { compacto: [1290, .98, .53, 1], berlina: [1600, 1, .5, 1], familiar: [1780, 1.08, .52, 1.15], suv: [1880, 1.02, .64, .95], cubo: [2300, .88, .78, .62], gt: [1620, 1.16, .46, 1.4], super: [1480, 1.3, .41, 1.8], clasico: [1150, .84, .5, .62], limusina: [2450, .96, .58, .7], furgo: [1950, .84, .76, .6], moto: [190, .98, .55, 1], bici: [9, .8, 1, 1] }
export interface Ficha { m: number; mu: number; hcg: number; dura: number; tr: Traccion; lf: number; lr: number; L: number; Iz: number; V: number; pot: number; k: number; c: number; tops: number[]; abs: boolean; esp: boolean; cambio: number; elec: boolean; dos: boolean; bici: boolean; variador: boolean; /** Cuánto más agarran las ruedas motrices al salir: gomas anchas y control de salida. */ gx: number }
/** Potencia que da el motor según lo revolucionado que va (1 = tope de vueltas). */
const curva = (x: number) => { const y = lim(x, .06, 1.02); return y * (.72 + .9 * y - .82 * y * y) / .8 }
export function ficha(a: Auto): Ficha {
  const [m0, mu, hcg, dura] = TIPO[a.f], dos = a.f === 'moto' || a.f === 'bici', bici = a.f === 'bici', viejo = a.f === 'clasico' || VIEJO.has(a.id), vol = a.l * a.a * a.h / ({ compacto: 11, berlina: 12.6, familiar: 12.6, suv: 14, cubo: 18.6, gt: 11.6, super: 10.6, clasico: 9.4, limusina: 17, furgo: 14.8 } as Record<string, number>)[a.f]
  const m = (dos ? m0 : m0 * lim(vol, .5, 1.3) + (a.elec ? 380 : 0)) + 80, tr: Traccion = dos ? 'tras' : T4.has(a.id) ? '4x4' : TT.has(a.id) || a.f === 'super' || a.f === 'gt' || a.f === 'clasico' || a.f === 'limusina' ? 'tras' : 'del'
  const atras = a.id === '911' || a.id === 'turbo' || a.id === 'seat600' || a.id === 'fiat500' || a.id === 't1' ? .6 : a.f === 'super' ? .57 : tr === 'del' ? .4 : .5, L = a.bat, V = a.v / 3.6, n = a.elec || bici || a.id === 'vespa' || a.id === 'dio' || a.id === 'moto' ? 1 : a.f === 'clasico' || a.id === 't1' ? 4 : a.f === 'super' || a.f === 'gt' ? 7 : a.f === 'limusina' ? 8 : 6
  const v1 = V * (n === 4 ? .28 : n === 6 ? .2 : .17), vn = V * (n > 6 ? 1.12 : 1.02), tops = n === 1 ? [V * 1.03] : Array.from({ length: n }, (_, i) => v1 * (vn / v1) ** (i / (n - 1)))
  const F: Ficha = { m, mu, hcg, dura, tr, lf: L * atras, lr: L * (1 - atras), L, Iz: m * (L * .5) ** 2 * 1.08, V, pot: a.cv * 735.5, k: 1, c: 0, tops, abs: !viejo && !bici && a.id !== 'vespa', esp: !viejo && !dos, cambio: a.elec || n === 1 ? 0 : a.f === 'super' || a.f === 'gt' ? .09 : viejo ? .42 : .2, elec: !!a.elec, dos, bici, variador: n === 1 && !a.elec, gx: 1 }
  /* se afina la potencia que llega al suelo hasta clavar el tiempo de cero a cien de su ficha */
  const meta = a.v < 100 && dos ? 7 : Math.min(60, a.s); let lo = .3, hi = bici ? 4 : a.elec ? 1.7 : a.v < 100 ? 3 : 1.18; for (let i = 0; i < 16; i++) { F.k = (lo + hi) / 2; if (aCien(F) > meta) lo = F.k; else hi = F.k } F.k = hi
  lo = 1; hi = 2.2; if (!bici && aCien(F) > meta + .05) { for (let i = 0; i < 12; i++) { F.gx = (lo + hi) / 2; if (aCien(F) > meta) lo = F.gx; else hi = F.gx } F.gx = hi } F.c = roce(F); return F
}
const roce = (F: Ficha) => Math.max(.12, (F.k * F.pot - RHO * F.m * G * F.V) / F.V ** 3)
/** Fuerza en las ruedas motrices con esa velocidad, gas y marcha. */
export function empuje(F: Ficha, v: number, gas: number, g: number): number {
  const P = F.k * F.pot; if (F.bici) return P * 1.3 / Math.max(2.4, v) * gas; const t = F.tops[Math.max(0, g - 1)], x = v / t; if (F.elec) return x > 1.02 ? 0 : P * Math.min(1, x / .3 + .001) * (x > .86 ? 1 - (x - .86) * .5 : 1) / Math.max(x, .02) / t * gas; if (F.variador) return x > 1.02 ? 0 : P / Math.max(v, F.V * .2) * gas
  const y = g === 1 ? Math.max(x, .3 + .26 * gas) : x; return x > 1.015 ? 0 : P * curva(y) / (y * t) * gas
}
const freo = (F: Ficha, v: number) => F.c * v * v + RHO * F.m * G
/** Segundos de cero a cien (o al 92 % de su punta si no llega), con el agarre y los cambios de marcha. */
function aCien(F: Ficha): number { F.c = roce(F); const fin = Math.min(27.78, F.V * .92), h = .01; let v = 0, t = 0, g = 1, cam = 0, ax = 0; while (v < fin && t < 90) { const n = F.tops.length; if (g < n && v > F.tops[g - 1] * .955) { g++; cam = F.cambio } cam -= h; const T = lim(F.m * ax * F.hcg / F.L, 0, F.m * 4), W = F.tr === '4x4' ? F.m * G : F.tr === 'tras' ? F.m * G * F.lf / F.L + T : F.m * G * F.lr / F.L - T; const f = cam > 0 ? 0 : Math.min(empuje(F, v, 1, g), W * F.mu * F.gx * .96); ax = (f - freo(F, v)) / F.m; v += ax * h; if (v < 0) v = 0; t += h } return t }
export interface Entrada { gas: number; freno: number; giro: number; mano: boolean; /** Seno de la cuesta: positivo, cuesta arriba. */ cuesta: number; /** 1 en asfalto seco; menos en tierra. */ agarre: number }
/** Lo que está roto, de 0 a 1. `tuerce` tira hacia un lado. */
export interface Averia { motor: number; frenos: number; rueda: [number, number]; tuerce: number }
export class Dinamica {
  F: Ficha; vx = 0; vy = 0; r = 0; dir = 0; x = .13; marcha = 1; motor = true; park = true; manual = false; av: Averia = { motor: 0, frenos: 0, rueda: [0, 0], tuerce: 0 }
  ax = 0; ay = 0; gas = 0; freno = 0; /** Resbalan (0 a 1): delante, detrás. */ res: [number, number] = [0, 0]; bloq: [boolean, boolean] = [false, false]; /** Testigos encendidos. */ abs = false; tc = false; frenando = false; patina = 0; beta = 0
  private cam = 0; private quieto = 0; private arr = 0; private tAbs = 0; private tTc = 0; private mano0 = 0
  constructor(a: Auto) { this.F = ficha(a); this.x = this.F.elec ? 0 : .13 }
  get vel() { return Math.hypot(this.vx, this.vy) }
  arranca() { if (this.motor) { this.motor = false; return } if (this.av.motor < .97) this.arr = .85 }
  get arrancando() { return this.arr > 0 }
  sube() { if (this.marcha < this.F.tops.length && this.marcha > 0) this.pon(this.marcha + 1); else if (this.marcha < 1 && this.vx > -.6) this.marcha = 1 }
  baja() { if (this.marcha > 1) { if (this.vx < this.F.tops[this.marcha - 2] * 1.02) this.pon(this.marcha - 1) } else if (this.marcha === 1 && this.vx < .6) this.marcha = -1 }
  private pon(g: number) { this.marcha = g; this.cam = this.F.cambio }
  paso(dt: number, e: Entrada) {
    const F = this.F, atras = this.marcha < 0; let g0 = atras ? e.freno : e.gas, f0 = atras ? e.gas : e.freno; if (this.manual) { g0 = e.gas; f0 = e.freno }
    if (this.arr > 0 && (this.arr -= dt) <= 0) this.motor = true
    /* el pie no pisa de golpe: tarda un instante en llegar al fondo */
    this.gas += lim(g0 - this.gas, -9 * dt, 4.6 * dt); this.freno += lim(f0 - this.freno, -11 * dt, (f0 > 0 && this.freno < .3 ? 7 : 3.4) * dt); if (this.gas > .12 && this.park && this.motor) this.park = false
    /* marcha atrás: parar del todo, y seguir pisando un instante */
    if (!this.manual) { const p = atras ? e.gas : e.freno; if (p > .1 && Math.abs(this.vx) < .35) { this.quieto += dt; if (this.quieto > .26) { this.marcha = atras ? 1 : F.bici ? -1 : -1; this.quieto = 0; this.freno = 0 } } else this.quieto = 0 }
    const v = Math.abs(this.vx), n = F.tops.length; this.cam -= dt
    if (this.marcha > 0 && n > 1 && this.cam <= 0 && !(this.patina > .3 && v < F.tops[this.marcha - 1] * .9)) { const t = F.tops[this.marcha - 1], x = v / t; if (!this.manual) { if (this.marcha < n && x > (this.gas > .8 ? .95 : .42 + .56 * this.gas)) this.pon(this.marcha + 1); else if (this.marcha > 1) { const y = v / F.tops[this.marcha - 2]; if (y < (this.gas > .9 ? .86 : .3 + .3 * this.gas)) this.pon(this.marcha - 1) } } else if (this.marcha > 1 && x < .12) this.pon(this.marcha - 1) }
    this.gira(dt, e); const N = Math.max(1, Math.ceil(dt / .005)), h = dt / N; this.abs = this.tc = false; this.res = [0, 0]; this.bloq = [false, false]; this.patina = 0; const x0 = this.vx, y0 = this.vy; let sx = 0, sy = 0
    for (let i = 0; i < N; i++) { F.dos ? this.moto(h, e) : this.coche(h, e); sx += this.axI; sy += this.ayI } void x0; void y0; const k = 1 - Math.exp(-dt * 14); this.ax += (sx / N - this.ax) * k; this.ay += (sy / N - this.ay) * k
    if (this.abs) this.tAbs = .35; if (this.tc) this.tTc = .45; this.abs = (this.tAbs -= dt) > 0; this.tc = (this.tTc -= dt) > 0; this.beta = this.vel > 1.5 ? Math.atan2(this.vy, Math.abs(this.vx)) : 0; this.frenando = this.freno > .04
    /* vueltas del motor */
    const t = F.tops[Math.max(0, Math.abs(this.marcha) - 1)], vr = v / t; let ob = !this.motor ? 0 : F.elec ? vr : F.variador ? Math.max(.14, v > .5 ? .5 + .4 * this.gas + .1 * vr : this.gas * .5) : this.cam > 0 ? vr * .92 : Math.max(.13, vr, this.marcha === 1 || this.marcha < 0 ? .13 + this.gas * .33 * (1 - Math.min(1, vr * 1.6)) : 0); if (this.patina > .05) ob = Math.min(1, ob + this.patina * .5); this.x += (ob - this.x) * (1 - Math.exp(-dt * (this.cam > 0 ? 16 : 11)))
  }
  private axI = 0; private ayI = 0
  /** El volante: a más velocidad, menos ángulo; suelto, se endereza solo y ayuda a corregir si la trasera se va. */
  private gira(dt: number, e: Entrada) {
    const F = this.F, V = this.vel, mu = F.mu * e.agarre, tope = F.dos ? .5 / (1 + (V / 9) ** 1.55) : Math.min(.6, Math.atan(F.L * 1.02 * mu * G / Math.max(9, V * V)) + .05 + (e.mano ? .12 : 0)); let ob = e.giro * tope; if (!F.dos && V > 5 && this.vx > 0) { const b = Math.atan2(this.vy, this.vx); if (Math.abs(b) > .05) ob += lim(b * .85, -.42, .42) }
    const vel = (e.giro ? 1.55 : 2.5) * (1 - .5 * Math.min(1, V / 42)); this.dir += lim(lim(ob, -.62, .62) - this.dir, -vel * dt, vel * dt)
  }
  private fuerza() { if (!this.motor || this.cam > 0 || !this.marcha) return 0; const F = this.F, v = Math.abs(this.vx), p = 1 - .78 * this.av.motor; if (this.av.motor > .97) { this.motor = false; return 0 } if (this.marcha < 0) return this.vx < -8.5 ? 0 : -Math.min(empuje(F, v, this.gas, 1), F.m * 3.4) * p; const f = empuje(F, v, this.gas, this.marcha) * p; return this.gas > .02 ? f : v > .8 && !F.bici ? -Math.sign(this.vx) * F.m * (F.elec ? 1.15 : .28 + 1.1 * v / F.tops[this.marcha - 1] * (F.variador ? .5 : .55)) : 0 }
  private coche(h: number, e: Entrada) {
    const F = this.F, mu = F.mu * e.agarre, W = F.m * G, dF = this.axI * F.m * F.hcg / F.L, zf = Math.max(W * .06, W * F.lr / F.L - dF), zr = Math.max(W * .06, W * F.lf / F.L + dF), sg = Math.abs(this.vx) < .02 ? 0 : Math.sign(this.vx), V = Math.hypot(this.vx, this.vy), mano = e.mano || this.park
    let M = 0, fm = this.fuerza(); const d = this.dir + this.av.tuerce * .035 * Math.min(1, V / 6), sd = Math.sin(d), cd = Math.cos(d)
    if (F.esp && !mano && V > 6 && this.vx > 0) { const q = this.vx / (F.L + .0022 * this.vx * this.vx) * Math.tan(d), mx = .95 * mu * G / this.vx, rd = lim(q, -mx, mx), b = Math.atan2(this.vy, this.vx); if (Math.abs(this.r) > Math.abs(rd) + .13 || Math.abs(b) > .13) { M = lim(-(this.r - rd) * F.Iz * 5 + b * F.Iz * 3.2, -W * mu * .34, W * mu * .34); if (fm > 0) fm *= .35; this.tc = true } }
    const part = F.tr === 'del' ? 1 : F.tr === 'tras' ? 0 : .42, fr = this.freno * (1 - .55 * this.av.frenos) * W * mu * 1.22 * (this.motor ? 1 : .7), zt = zf * 1.04 + zr * .96
    const eje = (z: number, tira: number, br: number, i: 0 | 1, man: boolean): [number, number] => {
      const L = z * mu * (1 - .4 * this.av.rueda[i]); if (man && i === 1) { this.bloq[1] = V > .4; return [-sg * L * .74, .24] } let f = tira - sg * br
      if (br > L * .97 && sg) { if (F.abs) { this.abs = V > 2.2; f = -sg * L * .95; return [f, .62] } this.bloq[i] = V > .6; return [-sg * L * .8, .2] }
      const D = L * F.gx; if (Math.abs(f) > D * .97 && br < 1) { const p = Math.min(1, Math.abs(f) / D - .9); if (F.esp) { this.tc = true; return [Math.sign(f) * D * .95, .5] } this.patina = Math.max(this.patina, p); return [Math.sign(f) * D * .84, .42] } return [f, Math.sqrt(Math.max(.2, 1 - (f / D) ** 2))]
    }
    const [xf, qf] = eje(zf, fm * part, fr * zf * 1.04 / zt, 0, false), [xr, qr] = eje(zr, fm * (1 - part), fr * zr * .96 / zt, 1, mano), ux = Math.max(.9, Math.abs(this.vx)), s0 = this.vx < 0 ? -1 : 1, B = F.dura > 1.3 ? 17 : 13.5
    const af = d * s0 - Math.atan2(this.vy + F.lf * this.r, ux), ar = -Math.atan2(this.vy - F.lr * this.r, ux), Y = (z: number, a: number, q: number, i: 0 | 1) => z * mu * (1 - .4 * this.av.rueda[i]) * q * Math.sin(1.36 * Math.atan(B * a)), yf = Y(zf, af, qf, 0), yr = Y(zr, ar, qr, 1)
    if (V > 2) { this.res[0] = Math.max(this.res[0], lim((Math.abs(af) - .1) * 6, 0, 1), this.bloq[0] ? 1 : 0); this.res[1] = Math.max(this.res[1], lim((Math.abs(ar) - .1) * 6, 0, 1), this.bloq[1] ? 1 : 0, this.patina) }
    const roza = V > .02 ? F.c * this.vx * Math.abs(this.vx) + sg * RHO * W * (e.agarre < .8 ? 5 : 1) * (1 + 6 * Math.max(...this.av.rueda)) : 0, X = xf * cd - yf * sd + xr - roza - W * e.cuesta, YY = yf * cd + xf * sd + yr
    this.axI = X / F.m; this.ayI = YY / F.m; const vx0 = this.vx; this.vx += (this.axI + this.r * this.vy) * h; this.vy += (this.ayI - this.r * vx0) * h; this.r += (F.lf * (yf * cd + xf * sd) - F.lr * yr + M) / F.Iz * h
    /* parado, o casi: el freno sujeta, y despacio el coche va donde apuntan las ruedas */
    const suj = this.freno > .05 || mano || !this.gas && Math.abs(vx0) < .25; if (suj && (Math.sign(vx0) !== Math.sign(this.vx) || Math.abs(this.vx) < .03)) { this.vx = 0; if (V < .6) { this.vy = 0; this.r = 0 } this.axI *= .2 }
    const k = lim((V - 1.1) / 2.4, 0, 1), ki = this.vx / F.L * Math.tan(d), q = 1 - (1 - k) * Math.min(1, h * 28); this.r = ki + (this.r - ki) * q; this.vy = ki * F.lr + (this.vy - ki * F.lr) * q
  }
  /** Dos ruedas: se tumba para girar y no derrapa. */
  private moto(h: number, e: Entrada) {
    const F = this.F, mu = F.mu * e.agarre, W = F.m * G, v = Math.abs(this.vx), sg = v < .02 ? 0 : Math.sign(this.vx), fm = this.fuerza(); let f = lim(fm, -W * .9, W * mu * F.gx * .96); const br = (this.freno * .92 * (1 - .5 * this.av.frenos) + (e.mano ? .38 : 0) + (this.park ? 1 : 0)) * W * mu; if (F.abs && this.freno > .92 && v > 3) this.abs = true; this.bloq[1] = e.mano && v > 1; if (this.bloq[1]) this.res[1] = 1
    const X = f - sg * br - (v > .02 ? F.c * this.vx * v + sg * RHO * W : 0) - W * e.cuesta; this.axI = X / F.m; const v0 = this.vx; this.vx += this.axI * h; if ((br > 0 || !this.gas && v < .25) && Math.sign(v0) !== Math.sign(this.vx)) this.vx = 0
    let w = this.vx / F.L * Math.tan(this.dir); const ag = mu * G * .86; if (Math.abs(w * this.vx) > ag) w *= ag / Math.abs(w * this.vx); this.r = w; this.vy = 0; this.ayI = w * this.vx
  }
  /** Choque en un punto del coche (en ejes del coche: adelante, izquierda), con la normal hacia ti. Devuelve a qué velocidad se cierra el golpe. */
  choca(pf: number, pl: number, nf: number, nl: number, of = 0, ol = 0, mo = 1e9, reb = .12): number {
    const F = this.F, vn = (this.vx - this.r * pl - of) * nf + (this.vy + this.r * pf - ol) * nl; if (vn >= 0) return 0; const b = pf * nl - pl * nf, J = -(1 + reb) * vn / (1 / F.m + b * b / F.Iz + 1 / mo), tf = -nl, tl = nf, vt = (this.vx - this.r * pl - of) * tf + (this.vy + this.r * pf - ol) * tl, c = pf * tl - pl * tf, Jt = lim(-vt / (1 / F.m + c * c / F.Iz + 1 / mo), -.32 * J, .32 * J)
    this.vx += (J * nf + Jt * tf) / F.m; this.vy += (J * nl + Jt * tl) / F.m; this.r = lim(this.r + (b * J + c * Jt) / F.Iz, -5, 5); if (F.dos) { this.vy = 0; this.r = 0 } this.imp = J / F.m; return -vn
  }
  /** Cambio de velocidad del último golpe, en m/s. */
  imp = 0
}
