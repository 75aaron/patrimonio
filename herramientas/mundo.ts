// Comprueba que el mundo se parece al de verdad: cuánto rinde la bolsa, cuántas guerras, modas y crisis hay, y cuánto duelen.
// node --experimental-strip-types --no-warnings herramientas/mundo.ts [partidas] [años]
import { avanzar, nuevaPartida } from '../src/motor/motor.ts'
import { VALORES, bono10, idx } from '../src/motor/bolsa.ts'
import { analistas, cape, mercado, miedo, notas, ratios, tabla, tecnico } from '../src/motor/indicadores.ts'
import { AUGES, GUERRAS, MODAS } from '../src/datos/hechos.ts'
const N = +(process.argv[2] ?? 12), Y = +(process.argv[3] ?? 10), med = (a: number[]) => a.length ? [...a].sort((x, y) => x - y)[a.length >> 1] : NaN, prom = (a: number[]) => a.reduce((x, y) => x + y, 0) / Math.max(1, a.length), de = (a: number[]) => { const m = prom(a); return Math.sqrt(prom(a.map(x => (x - m) ** 2))) }, p = (v: number, d = 1) => (v * 100).toFixed(d) + ' %'
const MIRA = ['IWDA', 'SPY', 'QQQ', 'IBEX', 'BONO', 'ORO', 'BTC', 'BRENT', 'SMH', 'ITA', 'ICLN', 'BOTZ', 'EEM'], ren: Record<string, number[]> = {}, vol: Record<string, number[]> = {}, cae: number[] = [], cuenta: Record<string, number> = {}, golpeG: number[] = [], golpeB: number[] = [], golpeI: number[] = [], vix: number[] = [], mi: number[] = [], ca: number[] = [], per: number[] = [], bo: number[] = [], bce: number[] = [], pmi: number[] = [], burb: number[] = [], prev: [number, number][] = [], anal: [number, number][] = [], nots: [number, number][] = []; let malos = 0, notis = 0, port = 0
const t0 = Date.now()
for (let s = 0; s < N; s++) {
  const S = nuevaPartida({ nombre: 'P', origen: 'analista', semilla: +(process.env.SEM ?? 1000) + s * 77 }), sem: Record<string, number[]> = Object.fromEntries(MIRA.map(t => [t, [S.bolsa.p[idx[t]]]])), abiertas: { d: number; p: number; b: number; i: number }[] = [], foto: { d: number; i: number; p: number; m: number; pot: number; n: number }[] = []; if (!s) console.log('  al empezar: miedo', miedo(S), mercado(S).map(x => `${x.t} ${x.v} (${x.e})`).join(' · ')); let nv = S.noticias[0], fase: Record<string, string> = { h0: 'auge' }, temaMax: Record<string, number> = {}
  for (let d = 0; d < Y * 365; d++) {
    avanzar(S); if (S.mundo.portada) { port++; S.mundo.portada = undefined } S.decisiones = []; S.aviso = []; const k = S.noticias.indexOf(nv); notis += k < 0 ? 40 : k; nv = S.noticias[0]
    for (const h of S.mundo.hechos) if (fase[h.id] !== h.f) { fase[h.id] = h.f; cuenta[h.k + ' ' + h.f] = (cuenta[h.k + ' ' + h.f] ?? 0) + 1; if (h.f === 'guerra') abiertas.push({ d: S.dia, p: S.bolsa.ayer[idx.SPY], b: S.bolsa.ayer[idx.BRENT], i: S.bolsa.ayer[idx.ITA] }) }
    for (const c of S.macro.crisis) if (c.activa && !fase['c' + c.id + c.fuerza]) { fase['c' + c.id + c.fuerza] = '1'; cuenta['crisis ' + c.id] = (cuenta['crisis ' + c.id] ?? 0) + 1 }
    for (const a of abiertas) if (S.dia === a.d + 21) { golpeG.push(S.bolsa.p[idx.SPY] / a.p - 1); golpeB.push(S.bolsa.p[idx.BRENT] / a.b - 1); golpeI.push(S.bolsa.p[idx.ITA] / a.i - 1) }
    if (S.dia % 7 === 4) { for (const t of MIRA) sem[t].push(S.bolsa.p[idx[t]]); vix.push(S.mundo.vix); bo.push(bono10(S)); bce.push(S.mundo.bce); pmi.push(S.mundo.pmi) }
    if (S.dia % 35 === 4) { mi.push(miedo(S)); ca.push(cape(S)) }
    if (S.dia % 365 === 200) for (let i = 7; i < VALORES.length; i += 5) if (!VALORES[i].etf) { const n = notas(S, i)!; foto.push({ d: S.dia, i, p: S.bolsa.p[i], m: S.bolsa.p[idx.IWDA], pot: analistas(S, i)!.pot, n: n[0].v }) }
    for (const f of foto) if (S.dia === f.d + 364) { const r = S.bolsa.p[f.i] / f.p - S.bolsa.p[idx.IWDA] / f.m; anal.push([f.pot, r]); nots.push([f.n, r]) }
  }
  for (const t of MIRA) { const a = sem[t], l = a.slice(1).map((x, i) => Math.log(x / a[i])); (ren[t] ??= []).push((a[a.length - 1] / a[0]) ** (1 / Y) - 1); (vol[t] ??= []).push(de(l) * Math.sqrt(52)) }
  let mx = 0, dd = 0; for (const x of sem.SPY) { mx = Math.max(mx, x); dd = Math.min(dd, x / mx - 1) } cae.push(dd)
  VALORES.forEach((v, i) => { if (v.etf) { tabla(S, i); return } const r = ratios(S, i); if (r.per) per.push(r.per / v.pe!); for (const q of Object.values(r)) if (q !== null && !Number.isFinite(q)) { malos++; console.log('raro', v.t, r) } const t = tecnico(S, i); if (!Number.isFinite(t.rsi + t.vol + t.m200)) malos++; tabla(S, i); mercado(S) })
}
const corr = (a: [number, number][]) => { const x = a.map(q => q[0]), y = a.map(q => q[1]), mx = prom(x), my = prom(y); return prom(a.map(q => (q[0] - mx) * (q[1] - my))) / de(x) / de(y) }
console.log(`${N} partidas de ${Y} años en ${((Date.now() - t0) / 1000).toFixed(1)} s`)
for (const t of MIRA) console.log(' ', t.padEnd(6), 'al año', p(med(ren[t])).padStart(8), ' peor', p(Math.min(...ren[t])).padStart(8), ' mejor', p(Math.max(...ren[t])).padStart(8), ' volatilidad', p(prom(vol[t]), 0))
console.log('  caída máxima SPY: mediana', p(med(cae)), 'peor', p(Math.min(...cae)))
const R = (n: string, a: number[], d = 1) => { const l = [...a].sort((x, y) => x - y); console.log('  ' + n.padEnd(10), 'mín', l[0].toFixed(d), ' 5 %', l[Math.floor(l.length * .05)].toFixed(d), ' mediana', med(l).toFixed(d), ' 95 %', l[Math.floor(l.length * .95)].toFixed(d), ' máx', l[l.length - 1].toFixed(d)) }
R('VIX', vix); R('miedo', mi, 0); R('CAPE', ca); R('bono 10a', bo, 2); R('BCE', bce, 2); R('PMI', pmi); R('PER/inicial', per, 2)
console.log('  guerras: SPY a 21 días', golpeG.map(x => p(x, 0)).join(' '), '| mediana', p(med(golpeG)), '\n    Brent', p(med(golpeB)), ' defensa', p(med(golpeI)))
console.log('  por década:', Object.entries(cuenta).sort().map(([k, v]) => `${k} ${(v / N / Y * 10).toFixed(1)}`).join(' · '))
console.log('  noticias al año', (notis / N / Y).toFixed(0), ' portadas al año', (port / N / Y).toFixed(1), ` acierto analistas ${corr(anal).toFixed(2)} nota de precio ${corr(nots).toFixed(2)}`)
console.log('  catálogo:', Object.keys(GUERRAS).length, 'guerras', Object.keys(AUGES).length, 'tecnologías', Object.keys(MODAS).length, 'modas'); if (malos) { console.log('MAL', malos); process.exit(1) }
