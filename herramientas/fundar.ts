// Con el dinero mínimo que pide el juego, ninguna empresa puede nacer con la caja en negativo.
import { nuevaPartida } from '../src/motor/motor.ts'
import { NEGOCIOS } from '../src/datos/negocios.ts'
import { fundar, costeSegunForma } from '../src/motor/empresa.ts'
let mal = 0
for (const n of NEGOCIOS.filter(n => !n.soloCero)) for (const f of (n.soloSL ? ['sl'] : ['autonomo', 'sl']) as ('sl' | 'autonomo')[]) { const S = nuevaPartida({ nombre: 'P', origen: 'analista', semilla: 1 }); S.j.efectivo = 1e8; const c = costeSegunForma(n, f), e = fundar(S, n.id, 'X', f, c); if (typeof e === 'string') { console.log(n.id, f, e); mal++; continue } const q = n.abrir.filter(p => /Colchón/.test(p.n)).reduce((a, p) => a + p.e, 0), ok = e.caja >= -1; if (!ok) mal++; console.log(n.id.padEnd(12), f.padEnd(9), 'mínimo', String(Math.round(c)).padStart(7), 'queda', String(Math.round(e.caja)).padStart(6), 'colchón', q, ok ? '' : '  <-- MAL') }
process.exit(mal ? 1 : 0)
