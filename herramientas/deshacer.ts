// Quién decide y volver atrás: lo cotidiano se resuelve solo, lo importante se pregunta y cada decisión se puede deshacer o cambiar.
import { avanzar, nuevaPartida, ponAlDia } from '../src/motor/motor.ts'
import { candidatos, contratar, fundar } from '../src/motor/empresa.ts'
import { depsDe } from '../src/datos/departamentos.ts'
import { AVISO, OBLIGA } from '../src/datos/avisos.ts'
import { EVENTOS } from '../src/motor/eventos.ts'
import { cambia, esSerio, nunca, otras, ponModo, ponRegla, responde } from '../src/motor/reglas.ts'
import { CAMBIA, deshaz, pegaVuelta } from '../src/motor/deshacer.ts'
const cp = (x: any) => JSON.parse(JSON.stringify(x)), nan = (o: any, r = ''): string => { if (typeof o === 'number') return Number.isFinite(o) ? '' : r; if (o && typeof o === 'object') for (const k in o) { const x = nan(o[k], r + '.' + k); if (x) return x } return '' }
let mal = 0; const F = (t: string) => { mal++; if (mal < 30) console.log('MAL', t) }
const monta = (sem: number, negs: string[]) => { const S: any = nuevaPartida({ nombre: 'P', origen: 'analista', semilla: sem }); S.j.efectivo = 9e6; for (const n of negs) { const e: any = fundar(S, n as any, 'Prueba ' + n, 'sl', 500000); if (typeof e === 'string') { F(n + ' ' + e); continue } e.estado = 'activa'; const l = depsDe(e).flatMap(d => d.pu[0]); for (let k = 0; k < 6; k++) { const c = candidatos(S, e, l[k % l.length])[0]; if (c) contratar(S, e, c) } } return ponAlDia(S) as any }
const caja = (S: any) => S.j.efectivo + S.empresas.reduce((a: number, e: any) => a + e.caja, 0), N: Record<string, number> = { preguntas: 0, solas: 0, deshechas: 0, cambiadas: 0 }
for (const k of OBLIGA) if (!EVENTOS[k]) F('no existe ' + k); for (const k in EVENTOS) { if (!AVISO[k]) F('sin nombre ' + k); for (const i of nunca(k)) if (!EVENTOS[k].op[i]) F('respuesta que no existe ' + k) }
for (const [sem, negs, modo] of [[5, ['app', 'restaurante'], 1], [9, ['gestora', 'arquitectura'], 1], [12, ['app', 'gestora'], 2], [14, ['restaurante'], 0]] as [number, string[], 0 | 1 | 2][]) {
  const S = monta(sem, negs), vio = new Set<string>(), ids = new Set<number>(); ponModo(S, modo)
  for (let d = 0; d < 560; d++) { avanzar(S); S.aviso = []; if (d % 60 === 0) S.j.efectivo += 3e5
    for (const q of S.decisiones) if (!vio.has(q.id)) { vio.add(q.id); N.preguntas++; if (modo === 1 && !esSerio(q.ev) && !q.dat?.auto) F(`pregunta algo cotidiano: ${q.ev}`); if (modo === 2 && !q.dat?.auto) F('pregunta en modo nada ' + q.ev) }
    for (const h of S.huellas ?? []) { if (ids.has(h.id)) continue; ids.add(h.id); if (h.ev) { N.solas++; if (h.n !== 'Tú' && nunca(h.ev).includes(h.o)) F(`${h.ev}: ha hecho lo que nadie puede hacer sin ti`) }
      const p = pegaVuelta(S, h); if (!p) { const C = cp(S), c0 = caja(C); if (deshaz(C, h.id) !== true) F('no se deshace ' + h.t); if (nan(C)) F(h.t + nan(C)); if (h.k === 'ev' && h.c > 1 && !(caja(C) > c0)) F('no vuelve el dinero ' + h.t); for (let i = 0; i < 8; i++) avanzar(C); if (nan(C)) F('después ' + h.t + nan(C)); N.deshechas++ } else if (p === CAMBIA && !otras(S, h).length) F('sin salida ' + h.t)
      for (const o of otras(S, h)) if (!o.no) { const C = cp(S), r = cambia(C, h.id, o.i); if (r === true && (C.huellas[0].o !== o.i || nan(C))) F('mal cambiada ' + h.t); if (r === true) N.cambiadas++ } } } }
{ // una respuesta fijada manda, y «preguntarme siempre» también
  const S = monta(21, ['app']); ponRegla(S, 'amigo', 0); ponRegla(S, 'cena', 'pregunta'); const pon = (ev: string) => { const dat = EVENTOS[ev].crea!(S); S.decisiones.push({ id: 'z' + ev, ev, dia: S.dia, vence: S.dia + 9, dat: dat ?? {} }) }; S.decisiones = []; pon('amigo'); pon('cena'); avanzar(S); if (S.decisiones.some((d: any) => d.ev === 'amigo')) F('la respuesta fijada no se da'); if (!S.decisiones.some((d: any) => d.id === 'zcena')) F('no pregunta lo que has pedido')
  const h = S.huellas.find((h: any) => h.ev === 'amigo'); if (h?.o !== 0 || h?.n !== 'Tú') F('respuesta fijada ' + JSON.stringify(h)); const d = S.decisiones.find((d: any) => d.id === 'zcena'); if (d) { const r = responde(S, d, 0, 'Tú'); if (!r.h || deshaz(S, r.h.id) !== true) F('la tuya no se deshace') } }
console.log(JSON.stringify(N)); if (mal) { console.log(mal + ' fallos'); process.exit(1) } console.log('todo bien')
