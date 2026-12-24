// Juega cientos de partidas con jugadores simulados de distinta habilidad y compara con los datos reales del INE.
import { nuevaPartida, avanzar } from '../src/motor/motor.ts'
import { fundar, fundarCero, costeSegunForma, repartir, aportar, cerrar } from '../src/motor/empresa.ts'
import { pilota, amuebla } from '../src/motor/piloto.ts'
import { NEGOCIOS, negocio } from '../src/datos/negocios.ts'
import { patrimonio, valorPiso } from '../src/motor/valor.ts'
import { ofertas, pedir } from '../src/motor/banco.ts'
import { comprarPiso, gastosCompra } from '../src/motor/inmo.ts'
import { comprar } from '../src/motor/bolsa.ts'
import { decide, EVENTOS } from '../src/motor/eventos.ts'
import { fecha, activas } from '../src/motor/base.ts'
const N = +(process.argv[2] ?? 60), ANIOS = +(process.argv[3] ?? 6), base = +(process.argv[4] ?? 0), solo = process.argv[5]
const oris: Record<string, string> = { online: 'administrativo', tecnologia: 'programador', construccion: 'paleta', finanzas: 'analista', hosteleria: 'administrativo', cercania: 'administrativo', profesional: 'administrativo' }
const ids = solo ? [solo] : ['dropship', 'moda', 'cosmetica', 'hogar', 'nutricion', 'saaspyme', 'app', 'ia', 'agencia', 'consultora', 'reformas']
const filas: any[] = []; const t0 = Date.now()
for (const nid of ids) for (let k = 0; k < N; k++) {
  const n = negocio(nid), c = Math.max(.45, Math.min(1.5, .95 + ((k * 7919) % 100 / 100 - .5) * .9)), org = nid === 'agencia' ? 'administrativo' : oris[n.sector], S = nuevaPartida({ nombre: 'Bot Prueba', origen: org, semilla: base + k * 101 + nid.length * 7 })
  S.j.nivel = 0; if (costeSegunForma(n, 'sl') > 22000) S.j.efectivo += costeSegunForma(n, 'sl') * 1.35; let e: any = null, ini = 0, fin = 0; const F: number[] = []
  const forma = n.soloSL || n.modelo !== 'servicios' ? 'sl' : 'autonomo', CERO = !!process.env.CERO && !!n.cero, need = CERO ? 0 : costeSegunForma(n, forma)
  for (let d = 0; d < ANIOS * 365 + (e ? 0 : 1100); d++) {
    avanzar(S); if (!e && CERO && d > 5) { const x = fundarCero(S, nid, 'Prueba'); if (typeof x !== 'string') { e = x; ini = S.dia } }
    if (!e && !CERO && S.j.efectivo > need * 1.3 + 2500) { const x = fundar(S, nid, 'Prueba', forma, Math.min(S.j.efectivo - 2000, need * 1.3)); if (typeof x !== 'string') { e = x; ini = S.dia } }
    if (e && !fin && e.estado !== 'activa' && e.estado !== 'tramite') fin = S.dia
    if (e && S.dia - ini > ANIOS * 365) break
    for (const q of [...S.decisiones]) { const E = EVENTOS[q.ev]; let i = 0; if (q.ev === 'ofertaCompra') i = 2; if (q.ev === 'amigo') i = 1; if (q.ev === 'sinCaja') i = S.j.efectivo > q.dat.v * .8 && c > .7 ? 0 : (S.vistos['apl' + q.dat.e] ? (e.meses.slice(-6).reduce((a: number, m: any) => a + m.neto, 0) < -3000 ? 2 : 3) : 1); if (E.op[i].no?.(S, q.dat)) i = E.calla; if (E.op[i].no?.(S, q.dat)) i = E.op.length - 1; decide(S, q, i) }
    if (e && e.estado === 'activa' && fecha(S.dia).getUTCDay() === 1) { pilota(S, e, c); const u = e.meses.slice(-4), b = u.length > 3 ? u.reduce((a: number, m: any) => a + m.neto, 0) / 4 : 0
      if (CERO && e.caja < 500 && S.j.efectivo > 4000 && c > .8 && n.modelo !== 'servicios' && (e.op.fase !== 'desarrollo')) aportar(S, e, 600)
      if (S.j.empleo && b > S.j.empleo.bruto / 12 * .9 && e.meses.length > 5) { S.j.empleo = null; S.j.horas[e.id] = 50 }
      if (!S.j.empleo && S.j.efectivo < 2500 && e.caja > 6000) repartir(S, e, forma === 'sl' ? 3000 : 2500); if (S.dia % 28 === 0 && c > .9) amuebla(S, e, 600)
      if (S.dia % 35 === 0 && e.caja < 5000 && e.meses.length > 3) { const o = ofertas(S, e.id).find(o => !o.no && o.max > 5000); if (o) pedir(S, e.id, o, Math.min(o.max, 20000)) }
      if (n.modelo === 'inmo') for (const o of S.ops.filter(o => o.tipo === 'piso')) { const v = valorPiso(S, { distrito: o.distrito!, ...o.dat }); if (o.dat.pide < v * (nid === 'flip' ? .93 : .99) && o.dat.m2 < 80 && (nid !== 'flip' || o.dat.estado < .4) && e.caja > o.dat.pide * .42 + gastosCompra(S, o.dat.pide) + (nid === 'flip' ? o.dat.m2 * 700 : 4000)) { if (!comprarPiso(S, e.id, o, true)) break } } }
    if (e?.estado === 'activa' && fecha(S.dia).getUTCDate() === 3 && e.meses.length > 6) { const u = e.meses.slice(-6), f = (l: any[], k: string) => l.reduce((a: number, m: any) => a + m[k], 0) / Math.max(1, l.length), b = f(u, 'neto'), cre = f(e.meses.slice(-3), 'ventas') > f(e.meses.slice(-6, -3), 'ventas') * 1.08
      const mal = n.modelo === 'saas' ? (b < 0 && e.caja < -b * 3) || (e.op.clientes * e.op.precio < 900 && !cre && e.meses.length > 14) : n.modelo === 'inmo' || n.modelo === 'fondo' ? e.caja < 1500 : b < 120 && !cre; if (mal && Math.random() < .075) cerrar(S, e, 'cierre') }
    if (e && S.dia > ini && (S.dia - ini) % 365 === 0) F.push(e.meses.slice(-12).reduce((a: number, m: any) => a + m.ventas, 0))
  }
  if (process.argv[6] === 'traza' && e) { console.log(`\n${nid} c=${c.toFixed(2)} ini ${ini} fin ${fin} ${e.estado}`); for (const m of e.meses.slice(0, 40)) console.log([m.ventas, m.directos, m.personal, m.marketing, m.local, m.otros, m.intereses, m.neto, m.caja, m.kpi].map(v => String(Math.round(v)).padStart(8)).join('')); console.log(S.noticias.filter(n => n.k !== 'economia' && n.k !== 'mercado').slice(0, 25).map(n => n.d + ' ' + n.t).join(' | ')); console.log('marca', e.marca, 'satis', e.satis, JSON.stringify(e.op).slice(0, 400)) }
  filas.push({ nid, c, ini, vida: e ? (fin || 1e9) - ini : -1, p: patrimonio(S), v: F, est: e?.estado, pct: e?.pct })
}
const q = (a: number[], p: number) => a.length ? a.sort((x, y) => x - y)[Math.floor((a.length - 1) * p)] : NaN, K = (v: number) => Math.round(v / 1000)
console.log(`${filas.length} partidas · ${((Date.now() - t0) / 1000).toFixed(1)} s`)
const viv = (l: any[], a: number) => l.length ? Math.round(100 * l.filter(f => f.vida > a * 365).length / l.length) : NaN
for (const nid of [...ids, 'TODOS']) { const l = filas.filter(f => (nid === 'TODOS' || f.nid === nid) && f.vida !== -1), s = filas.filter(f => nid === 'TODOS' || f.nid === nid); const vv = (a: number) => l.filter(f => f.v[a] !== undefined && f.vida > (a + 1) * 365).map(f => f.v[a])
  console.log(nid.padEnd(11), `abren ${Math.round(100 * l.length / s.length)}% día ${q(l.map(f => f.ini), .5)} | vivas 1a ${viv(l, 1)} 2a ${viv(l, 2)} 3a ${viv(l, 3)} 5a ${viv(l, 5)} | ventas k€ a1 ${K(q(vv(0), .5))} a3 ${K(q(vv(2), .5))} (p90 ${K(q(vv(2), .9))}) a5 ${K(q(vv(4), .5))} (p90 ${K(q(vv(4), .9))}) | patrim p10 ${K(q(l.map(f => f.p), .1))} p50 ${K(q(l.map(f => f.p), .5))} p90 ${K(q(l.map(f => f.p), .9))} max ${K(q(l.map(f => f.p), 1))}`) }
