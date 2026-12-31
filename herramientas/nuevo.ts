// Lo que decides tú: precio y publicidad, líneas nuevas e I+D, plantilla repartida, holding, tu físico y salir a conocer gente.
import { avanzar, nuevaPartida, ponAlDia } from '../src/motor/motor.ts'
import { candidatos, contratar, fundar } from '../src/motor/empresa.ts'
import { depsDe } from '../src/datos/departamentos.ts'
import { empresario } from '../src/datos/empresarios.ts'
import { existsSync } from 'node:fs'
import { SALIDAS } from '../src/datos/salir.ts'
import { CARAS } from '../src/datos/caras.ts'
import { patrimonio, valorEmpresa } from '../src/motor/valor.ts'
import * as N from '../src/motor/nuevo.ts'
import * as H from '../src/motor/holding.ts'
import * as F from '../src/motor/fisico.ts'
import * as A from '../src/motor/salir.ts'
import { pideGente, reparteGente } from '../src/motor/plazas.ts'
const nan = (o: any, r = ''): string => { if (typeof o === 'number') return Number.isFinite(o) ? '' : r; if (o && typeof o === 'object') for (const k in o) { const x = nan(o[k], r + '.' + k); if (x) return x } return '' }
let mal = 0; const ok = (c: any, t: string) => { if (!c && ++mal < 30) console.log('MAL', t) }
const S: any = nuevaPartida({ nombre: 'P', origen: 'analista', semilla: 11 }); S.j.efectivo = 9e6; const E: any[] = []
for (const n of ['app', 'restaurante', 'arquitectura']) { const e: any = fundar(S, n as any, 'Prueba ' + n, 'sl', 900000); if (typeof e === 'string') { ok(false, n + ' ' + e); continue } e.estado = 'activa'; const l = depsDe(e).flatMap(d => d.pu[0]); for (let k = 0; k < 7; k++) { const c = candidatos(S, e, l[k % l.length])[0]; if (c) contratar(S, e, c) } E.push(e) }
ponAlDia(S); const cifras = (e: any) => JSON.stringify([e.op.precio, e.op.tarifa, e.op.precios, e.op.ads]); for (const e of E) { if (e.op.fase === 'desarrollo') e.op.fase = 'lanzado'; e.op.ads = 700 } const fijo = E.map(cifras)
for (const e of E) { for (const n of [1, 9, 200]) { const r = S.rng, t = reparteGente(S, e, n).reduce((s, p) => s + p.n, 0); ok(t === n && S.rng === r, `reparte ${n} en ${e.n}: ${t}`) } pideGente(S, e, 6); N.ponIdi(S, e, N.idiNormal(S, e)); const v = valorEmpresa(S, e), r = N.lanza(S, e, 'p1', { inv: 60000, prueba: true }); ok(typeof r !== 'string', `lanza en ${e.n}: ${r}`); ok(Math.abs(valorEmpresa(S, e) - v) < 1 + Math.abs(v) * .25, 'lanzar cambia el valor de golpe') }
const p0 = patrimonio(S), h: any = H.creaHolding(S, 'Grupo de prueba', E.slice(0, 2).map(e => e.id)); ok(typeof h !== 'string', 'holding: ' + h); ok(H.mete(S, h, E[2]) === true, 'mete'); ok(Math.abs(patrimonio(S) - p0) < 5e4, 'crear el holding cambia el patrimonio'); ok(H.ponServicio(S, h, H.SERVICIOS[0].id) === true, 'servicio')
F.ponEntreno(S, 4); F.ponDieta(S, 3); for (const c of F.CUIDADOS) F.ponCuidado(S, c.id)
for (const p of SALIDAS) ok(existsSync(`public/foto/${p.foto}.webp`), 'sin foto ' + p.foto); let noches = 0, hechos = 0
for (let d = 0; d < 420; d++) { avanzar(S); S.aviso = []; if (S.fam) delete S.fam.fin; S.j.efectivo = Math.max(S.j.efectivo, 2e5); if (d === 100) { const x = nan(S); ok(!x, 'no es un número: ' + x) }
  if (d % 6 === 0) { S.j.energia = 90; const p = SALIDAS[(d / 6) % SALIDAS.length]; if (!A.noSale(S, p) && A.sal(S, p.id) === true) { noches++; ok(S.noche.g.every((a: any) => a.ped >= 21 && CARAS[a.sexo as 0 | 1].includes(a.p.cara)), 'invitados ' + p.id)
    for (let i = 0; i < 3; i++) { ok(A.habla(S, i) === true, 'habla'); for (let k = 0; k < 4; k++) { const o = A.opciones(S), a = S.noche.g[i]; ok(A.responde(S, (o.find(q => q.id === a.p.gusta[0]) ?? o[k === 0 ? 1 : 0]).id) === true, 'responde') } const f = S.noche.g[i].fin; ok(f, 'no acaba'); if (f?.k === 'bien' && f.id !== 'cita') { hechos++; ok(empresario(f.id) && S.rel[f.id], 'no se guarda') } A.sigueLaNoche(S) } A.aCasa(S) } } }
E.forEach((e, i) => ok(cifras(e) === fijo[i], `alguien ha tocado el precio o la publicidad de ${e.n}: ${fijo[i]} → ${cifras(e)}`))
ok(S.j.fis.f > 75, 'entrenar un año no se nota: ' + S.j.fis.f); ok(S.j.fis.g > 70, 'cuidarse un año no se nota: ' + S.j.fis.g); ok(noches > 20 && hechos > 5, `noches ${noches}, contactos ${hechos}`)
const C: any = ponAlDia(JSON.parse(JSON.stringify(S))); for (let d = 0; d < 40; d++) avanzar(C); for (const id in C.rel) ok(empresario(id), 'se pierde ' + id); ok(!nan(C), 'al abrir de nuevo: ' + nan(C)); ok(H.disuelve(C, C.empresas.find((e: any) => e.id === h.id)) === true, 'disuelve')
console.log(JSON.stringify({ noches, hechos, fuerza: Math.round(S.j.fis.f), atractivo: Math.round(S.j.fis.g), lineas: E.map(e => e.lin?.length ?? 0) })); if (mal) { console.log(mal + ' fallos'); process.exit(1) } console.log('todo bien')
