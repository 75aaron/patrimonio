// Compara los planes posibles de cada negocio jugando la misma partida con cada uno: ninguno debería ganar siempre ni ser imposible.
import { nuevaPartida, avanzar } from '../src/motor/motor.ts'
import { fundarCero } from '../src/motor/empresa.ts'
import { pilota } from '../src/motor/piloto.ts'
import { EVENTOS, decide } from '../src/motor/eventos.ts'
import { negocio } from '../src/datos/negocios.ts'
import { COBRO, PLANES, POSICION, canales } from '../src/datos/planes.ts'
import { fecha } from '../src/motor/base.ts'
import type { Plan0 } from '../src/motor/tipos.ts'
const neg = process.argv[2] ?? 'app', N = +(process.argv[3] ?? 6), eje = process.argv[4] ?? 'pub', anios = 3, P = PLANES[neg], n = negocio(neg), med = (a: number[]) => a.sort((x, y) => x - y)[a.length >> 1]
function juega(p: Plan0 | undefined, s: number) {
  const S = nuevaPartida({ nombre: 'B', origen: n.sector === 'tecnologia' ? 'programador' : 'administrativo', semilla: 500 + s * 37 }); S.j.efectivo = 9000; const e: any = fundarCero(S, neg, 'X', 'sm', 'autonomo', p); if (typeof e === 'string') throw e
  const cs = canales(n).sort((a, b) => (b.af[p?.pub ?? ''] ?? 1) - (a.af[p?.pub ?? ''] ?? 1)); if (p) e.mix = { [cs[0].id]: 2, [cs[1].id]: 1 }; S.j.horas[e.id] = 28
  for (let d = 0; d < 365 * anios; d++) { avanzar(S); for (const q of [...S.decisiones]) decide(S, q, EVENTOS[q.ev].calla); if (e.estado === 'activa' && fecha(S.dia).getUTCDay() === 1) pilota(S, e, 1) }
  const u = e.meses.slice(-12); if (process.env.TR) console.log(s, e.estado, e.meses.length, 'cli', Math.round(e.op.clientes ?? 0), 'enc', e.op.enc?.toFixed(2), 'cal', Math.round(e.op.calidad ?? 0), 'caja', Math.round(e.caja), 'yo', Math.round(S.j.efectivo), S.noticias.filter(q => q.t.includes('X')).slice(0, 3).map(q => q.t).join(' | ')); return { v: e.estado === 'activa' ? u.reduce((a: number, m: any) => a + m.ventas, 0) : 0, b: e.estado === 'activa' ? u.reduce((a: number, m: any) => a + m.neto, 0) : 0, vive: e.estado === 'activa' }
}
const base: Plan0 = { idea: P.ideas[0].id, pub: P.pub[1].id, pos: 'medio', cobro: COBRO[neg]?.[0].id }
const mejor = (i: string) => { const I = P.ideas.find(x => x.id === i)!; return Object.entries(I.af).sort((a, b) => b[1] - a[1])[0][0] }
const L: [string, Plan0 | undefined][] = eje === 'nada' ? [['(sin plan)', undefined]] : eje === 'pub' ? P.pub.map(u => { const i = [...P.ideas].sort((a, b) => (b.af[u.id] ?? .85) - (a.af[u.id] ?? .85))[0]; return [`${u.n} / ${i.n}`, { ...base, pub: u.id, idea: i.id }] }) : eje === 'idea' ? P.ideas.map(i => [i.n, { ...base, idea: i.id, pub: mejor(i.id) }]) : eje === 'pos' ? POSICION.map(p => [p.n, { ...base, pos: p.id }]) : (COBRO[neg] ?? []).map(c => [c.n, { ...base, cobro: c.id }])
for (const [t, p] of L) { const r = Array.from({ length: N }, (_, s) => juega(p, s)); console.log(neg.padEnd(11), t.slice(0, 58).padEnd(60), 'vivas', String(r.filter(x => x.vive).length + '/' + N).padStart(5), 'ventas año 3', String(Math.round(med(r.map(x => x.v)))).padStart(8), 'resultado', String(Math.round(med(r.map(x => x.b)))).padStart(8)) }
