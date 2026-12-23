// Comprueba que la bolsa simulada rinde y cae como la de verdad.
import { nuevaPartida, avanzar } from '../src/motor/motor.ts'
import { idx } from '../src/motor/bolsa.ts'
import { decide } from '../src/motor/eventos.ts'
const R: number[] = [], D: number[] = [], A: number[] = [], C: number[] = []
for (let k = 0; k < 40; k++) { const S = nuevaPartida({ nombre: 'x', origen: 'analista', semilla: 900 + k * 37 }), T = ['IWDA', 'ITX', 'AAPL', 'BTC'], ini: any = {}; const px = (t: string) => S.bolsa.p[idx[t]]; for (const t of T) ini[t] = px(t); let top = 0, dd = 0
  for (let d = 0; d < 3650; d++) { avanzar(S); S.decisiones.forEach(q => decide(S, q, 0)); const v = px('IWDA'); top = Math.max(top, v); dd = Math.max(dd, 1 - v / top) }
  R.push((px('IWDA') / ini.IWDA) ** .1 - 1); A.push((px('ITX') / ini.ITX) ** .1 - 1); C.push((px('AAPL') / ini.AAPL) ** .1 - 1); D.push(dd) }
const q = (a: number[], p: number) => (a.sort((x, y) => x - y)[Math.floor((a.length - 1) * p)] * 100).toFixed(1)
for (const [n, a] of [['Mundo anual', R], ['Inditex anual', A], ['Apple anual', C], ['Peor caída mundo', D]] as const) console.log(n, 'p10', q(a, .1), 'p50', q(a, .5), 'p90', q(a, .9))
