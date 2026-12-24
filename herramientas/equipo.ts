// La vida con equipo: jefes que contratan y deciden, asistente y personal de casa, relojes, coches, bienes e inmuebles de todo tipo.
import { ponAlDia, avanzar } from '../src/motor/motor.ts'
import { emplea, aspirantes, cambiaFijo, conTodo, encarga, gente, costeServicio, tienes } from '../src/motor/servicio.ts'
import { compraBien, vendeBien, misBienes } from '../src/motor/bienes.ts'
import { BIENES } from '../src/datos/bienes.ts'
import { OFICIOS, FIJOS, RECADOS } from '../src/datos/servicio.ts'
import { EVENTOS, lanza, decide } from '../src/motor/eventos.ts'
import { EVENTOS_VIDA } from '../src/motor/eventos-vida.ts'
import { comprarCosa } from '../src/motor/jugador.ts'
import { ponte, enUso, puestas, aparca } from '../src/motor/llevar.ts'
import { imagenPersonal } from '../src/motor/imagen.ts'
import { generaInmueble, comprarPiso, instala, hipotecaDe } from '../src/motor/inmo.ts'
import { TIPOS } from '../src/datos/inmuebles.ts'
import { valorPiso, rentaPiso, patrimonio } from '../src/motor/valor.ts'
import { depsDe } from '../src/datos/departamentos.ts'
import { ponAlFrente, ponMando, aprueba, rechaza } from '../src/motor/mando.ts'
import { jefe, gentes } from '../src/motor/departamentos.ts'
import { nuevaPartida } from '../src/motor/motor.ts'
import { candidatos, contratar, fundar } from '../src/motor/empresa.ts'
const nan = (o: any, r = ''): string => { if (typeof o === 'number') return Number.isFinite(o) ? '' : r; if (o && typeof o === 'object') for (const k in o) { const x = nan(o[k], r + '.' + k); if (x) return x } return '' }
let mal = 0; const F = (t: string) => { mal++; console.log('MAL', t) }
const puestosDe = (e: any) => depsDe(e).filter(d => d.id !== 'direccion').flatMap(d => d.pu[0])
const monta = (sem: number, negs: string[]) => { const S: any = nuevaPartida({ nombre: 'P', origen: 'analista', semilla: sem }); S.j.efectivo = 4e7; for (const n of negs) { const e: any = fundar(S, n as any, 'Prueba ' + n, 'sl', 400000); if (typeof e === 'string') { F(n + ' ' + e); continue } e.estado = 'activa'; for (let k = 0; k < 5; k++) { const l = puestosDe(e), c = candidatos(S, e, l[k % l.length])[0]; if (c) contratar(S, e, c) } } return S }
{ const S = monta(3, []); for (const t of TIPOS) { const l = Array.from({ length: 120 }, () => generaInmueble(S, t.id)), m = (f: (o: any) => number) => l.map(f).sort((a, b) => a - b)[60], p = m(o => o.dat.pide), r = m(o => rentaPiso(S, { ...o.dat, distrito: o.distrito } as any)) * 12 / p; if (!(p > 1000) || r < .015 || r > .14) F(`${t.n}: ${Math.round(p)} € al ${(r * 100).toFixed(1)} %`); hipotecaDe(S, 'personal', l[0], false) } }
for (const [f, negs] of [['a', ['app', 'restaurante']], ['b', ['gestora', 'arquitectura']]] as [string, string[]][]) { const S = ponAlDia(monta(f === 'a' ? 5 : 9, negs)) as any; S.decisiones = []
  for (const id of ['royal', 'love', 'etron', 'birkin', 'solitario', 'riviere', '911', 'turbo', 'piscina', 'sauna', 'eames']) comprarCosa(S, id); const im = imagenPersonal(S); ponte(S, 'royal'); const im2 = imagenPersonal(S); if (!(im2 < im)) F('quitarse el reloj no cambia la imagen'); ponte(S, 'royal'); if (enUso(S, 'coche')?.id !== '911' && enUso(S, 'coche')?.img! < 76) F('coche en uso'); console.log(f, 'imagen', im.toFixed(1), im2.toFixed(1), puestas(S).map(c => c.id).join(), aparca(S, 'etron', { km: 6, golpes: 1, radar: 20, min: 9 }).t)
  for (const b of BIENES) if (compraBien(S, b.id) !== true && b.e < 1e6) F('no compra ' + b.id); for (const o of OFICIOS) { const l = aspirantes(S, o.id), r = emplea(S, l[1]); if (r !== true && !/casa|jard|Ya|patrimonio/i.test(r)) F(o.id + ' ' + r) }
  for (const x of FIJOS) cambiaFijo(S, x.id); for (const r of RECADOS.slice(0, 3)) encarga(S, r.id, r.id === 'inmueble' ? { tipo: 'local', max: 500000 } : 'love')
  for (const t of ['local', 'oficina', 'parking', 'casa'] as const) { const o = generaInmueble(S, t); S.ops.push(o); let r: string = comprarPiso(S, 'personal', o, false, false); if (r) r = conTodo(S, S => comprarPiso(S, 'personal', o, false, false), r => r !== '') ?? r; if (r) F(t + ' ' + r) }
  { const C: any = structuredClone(S); C.j.casa.fijo.caja = { on: true, tope: 5000 }; const t0 = tienes(C); for (const v of [12345, 80000, 0, 700]) { cambiaFijo(C, 'caja', v); if (Math.abs(C.j.efectivo - v) > 60 || Math.abs(tienes(C) - t0) > .01) F(`a mano ${v}: ${C.j.efectivo}`) } const h = C.j.efectivo; conTodo(C, () => 'no', r => !!r); if (Math.abs(C.j.efectivo - h) > .01 || Math.abs(tienes(C) - t0) > .01) F('no queda como estaba'); conTodo(C, C => { C.j.efectivo -= 9000; return true }, r => r !== true); if (Math.abs(tienes(C) - t0 + 9000) > .01 || Math.abs(C.j.efectivo - 700) > 1) F('pagar con lo apartado') }
  for (const e of S.empresas) { const i = S.inmuebles.find((i: any) => i.uso === 'vacio' && (i.tipo === 'local' || i.tipo === 'oficina')); if (i) console.log('  instala', e.n, e.modelo, instala(S, i, e)); for (const d of depsDe(e)) { const g = gentes(e, d); if (g.length && !jefe(e, d)) ponAlFrente(S, e, d.id, g[0].id); if (jefe(e, d)) ponMando(e, d.id, { n: ([0, 1, 2] as const)[S.cont++ % 3], tope: 5000 }) } }
  for (const k in EVENTOS_VIDA) for (let i = 0; i < EVENTOS_VIDA[k].op.length; i++) { const C: any = structuredClone(S); C.rng += i * 77; let d: any = null; for (let q = 0; q < 4 && !d; q++) d = EVENTOS[k].crea?.(C); if (!d) continue; C.decisiones = []; lanza(C, k, d); const D = C.decisiones[0], t = EVENTOS[k].tit(C, D.dat) + EVENTOS[k].txt(C, D.dat) + EVENTOS[k].op.map((o: any) => `${o.d?.(C, D.dat) ?? ''}${o.no?.(C, D.dat) ?? ''}`).join(); if (/undefined|NaN|null/.test(t)) F(k + ': ' + t); const r = decide(C, D, i); if (!r || /undefined|NaN/.test(r)) F(`${k} ${i}: «${r}»`); const x = nan(C); if (x) F(k + ' NaN en ' + x) }
  const t0 = performance.now(), n0 = S.empresas.map((e: any) => e.plantilla.length); let ap = 0, dec = 0; for (let i = 0; i < 420; i++) { avanzar(S); for (const e of S.empresas) if (e.prop?.length && i % 9 === 0) { if (ap++ % 3) aprueba(S, e, e.prop[0].id); else rechaza(S, e, e.prop[0].id) } if (S.decisiones.length > 6) { dec++; S.decisiones.shift() } } const x = nan(S); if (x) F(f + ' NaN en ' + x)
  console.log(f, 'ms/día', ((performance.now() - t0) / 420).toFixed(2), 'gente', n0.join(), '→', S.empresas.map((e: any) => e.plantilla.length).join(), 'propuestas vistas', ap, 'decisiones sin tocar', dec, 'servicio', gente(S).length, Math.round(costeServicio(S)), 'patrimonio', Math.round(patrimonio(S)))
  if (!S.empresas.some((e: any) => e.parte?.length)) F(f + ' los jefes no han decidido nada'); if (!S.j.casa.parte.length) F(f + ' el servicio no ha hecho nada'); for (const b of [...misBienes(S)]) while (S.bienes?.includes(b)) vendeBien(S, b.id) }
console.log(mal ? 'FALLOS ' + mal : 'todo bien'); process.exitCode = mal ? 1 : 0
