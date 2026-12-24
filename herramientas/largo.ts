// Vida entera: 20 años con una buena gestión. ¿Cuánto se tarda en llegar a cada etapa?
import { nuevaPartida, avanzar } from '../src/motor/motor.ts'
import { fundar, costeSegunForma, repartir, contratar, candidatos } from '../src/motor/empresa.ts'
import { pilota } from '../src/motor/piloto.ts'
import { negocio } from '../src/datos/negocios.ts'
import { patrimonio, ETAPAS } from '../src/motor/valor.ts'
import { subeEtapa } from '../src/motor/etapas.ts'
import { decide, EVENTOS } from '../src/motor/eventos.ts'
import { comprar } from '../src/motor/bolsa.ts'
const orden = [['administrativo', ['agencia', 'moda', 'cosmetica']], ['programador', ['app', 'saaspyme', 'ia']], ['paleta', ['reformas', 'hogar', 'nutricion']], ['analista', ['consultora', 'saaspyme', 'cosmetica']], ['dependiente', ['agencia', 'hogar', 'moda']], ['familiar', ['cosmetica', 'moda']]] as const
const lleg: number[][] = ETAPAS.map(() => []), fin: number[] = [], por: Record<string, number[]> = {}; const N = +(process.argv[2] ?? 10); let quiebras = 0, t0 = Date.now(), ndec = 0, nnot = 0
const solo = process.argv[4]; for (const [o, ns] of orden) if (!solo || solo.split(',').includes(o)) for (let k = 0; k < N; k++) { const S = nuevaPartida({ nombre: 'Bot', origen: o, semilla: k * 311 + 17 }), alc = new Set<number>(); let j = 0; const c = .85 + (k % 5) * .12
  for (let d = 0; d < 7300; d++) { avanzar(S); if (d % 30 === 0) subeEtapa(S); if (S.etapa && !alc.has(S.etapa)) { alc.add(S.etapa); lleg[S.etapa].push(S.dia / 365) }
    for (const q of [...S.decisiones]) { ndec++; const E = EVENTOS[q.ev]; let i = q.ev === 'ofertaCompra' ? 2 : q.ev === 'personalRojo' ? 0 : 0; if (E.op[i].no?.(S, q.dat)) i = E.calla; if (E.op[i].no?.(S, q.dat)) i = E.op.length - 1; decide(S, q, i) }
    if (d % 7) continue; const act = S.empresas.filter(e => e.estado === 'activa' || e.estado === 'tramite')
    for (const e of act) { if (!e.delega && e.estado === 'activa') pilota(S, e, c); const u = e.meses.slice(-6), b = u.reduce((a, m) => a + m.neto, 0) / 6; if (e.estado === 'activa' && b > 9000 && !e.delega && e.caja > 60000 && act.length < 4) { const p = candidatos(S, e, 'director').sort((a, b) => b.cv - a.cv)[0]; if (p) { contratar(S, e, p); e.delega = true; S.j.horas[e.id] = 4 } } if (S.j.empleo && b > S.j.empleo.bruto / 11 && e.meses.length > 6) S.j.empleo = null; if (d % 28 === 0 && e.caja > Math.max(30000, -b * 9 + 40000, b * 5)) repartir(S, e, (e.caja - Math.max(30000, b * 4)) * .6); if (!S.j.empleo && S.j.efectivo < 2500 && e.caja > 6000) repartir(S, e, 3000) }
    if (act.filter(e => !e.delega).length === 0) { const n = negocio(ns[j % ns.length]), need = costeSegunForma(n, 'sl'); if (S.j.efectivo > need * 1.5 + 3000) { const x = fundar(S, n.id, 'E' + j, 'sl', Math.min(S.j.efectivo * .8, need * 2)); if (typeof x !== 'string') { j++; if (!S.j.empleo) S.j.horas[x.id] = 45 } } else if (!S.j.empleo && !S.j.buscando) S.j.buscando = 2 }
    if (d % 91 === 0 && S.j.efectivo > 60000) comprar(S, 'personal', 'IWDA', S.j.efectivo - 50000) }
  if (process.argv[3] && k < 3) { console.log('\n' + o, 'c', c.toFixed(2), 'final', Math.round(patrimonio(S) / 1000), 'hist', S.hist.filter((_, i) => i % 26 === 0).map(h => Math.round(h.v / 1000)).join(' ')); for (const e of S.empresas) console.log('  ', e.neg, e.estado, 'f', (e.fundada / 365).toFixed(1), 'enc', e.op?.enc?.toFixed(2), 'v/año k€', e.meses.filter((_, i) => i % 12 === 11).map(m => Math.round(m.ventas * 12 / 1000)).join(' '), '| neto', e.meses.filter((_, i) => i % 12 === 11).map(m => Math.round(m.neto * 12 / 1000)).join(' '), 'pl', e.plantilla.length, 'caja', Math.round(e.caja / 1000)) }
  quiebras += S.empresas.filter(e => !['activa', 'tramite', 'vendida'].includes(e.estado)).length; nnot += S.noticias.length; const p = patrimonio(S) / 1000; fin.push(p); (por[o] ??= []).push(p) }
const q = (a: number[], p: number) => a.length ? +[...a].sort((x, y) => x - y)[Math.floor((a.length - 1) * p)].toFixed(1) : NaN
console.log(`${fin.length} vidas de 20 años en ${(Date.now() - t0) / 1000} s · decisiones por año ${(ndec / fin.length / 20).toFixed(1)}`); ETAPAS.forEach((e, i) => i && console.log(e.n, `llegan ${Math.round(100 * lleg[i].length / fin.length)}%`, 'año p25', q(lleg[i], .25), 'p50', q(lleg[i], .5), 'p75', q(lleg[i], .75)))
for (const o in por) console.log(o, 'final k€ p10', q(por[o], .1), 'p50', q(por[o], .5), 'p90', q(por[o], .9)); console.log('empresas cerradas por vida', (quiebras / fin.length).toFixed(1))
