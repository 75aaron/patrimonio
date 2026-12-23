// Juega partidas sin pantalla usando también las acciones de la interfaz, y comprueba que los números no se rompen.
import { nuevaPartida, avanzar } from '../src/motor/motor.ts'
import * as A from '../src/motor/acciones.ts'
import { EVENTOS, decide } from '../src/motor/eventos.ts'
import { viva } from '../src/motor/base.ts'
import { patrimonio } from '../src/motor/valor.ts'
import { ORIGENES } from '../src/motor/jugador.ts'
import { fundar } from '../src/motor/empresa.ts'
import { NEGOCIOS } from '../src/datos/negocios.ts'
void A; void fundar
const malos = (o: any, r = '', v = new Set()): string[] => { if (typeof o === 'number') return Number.isFinite(o) ? [] : [r]; if (!o || typeof o !== 'object' || v.has(o)) return []; v.add(o); return Object.entries(o).flatMap(([k, x]) => malos(x, r + '.' + k, v)) }
import { consejo } from '../src/motor/consejo.ts'
const dichos = new Map<string, number>()
let fallos = 0
for (const [i, o] of ORIGENES.entries()) for (let s = 0; s < 3; s++) {
  const S = nuevaPartida({ nombre: 'P', origen: o.id, semilla: 100 * i + s })
  try { for (let d = 0; d < 365 * 6; d++) { avanzar(S); for (const x of [...S.decisiones]) { const E = EVENTOS[x.ev]; E.tit(S, x.dat); E.txt(S, x.dat); const l = E.op.map((o, k) => ({ k, no: o.no?.(S, x.dat) })).filter(o => !o.no); E.op.forEach(o => o.d?.(S, x.dat)); decide(S, x, l[(d + s) % l.length]?.k ?? E.calla) } if (d % 9 === 0) for (const e of S.empresas) if (viva(e)) { const c = consejo(S, e); if (c) dichos.set(c.x.replace(/[0-9.,]+/g, 'N'), (dichos.get(c.x.replace(/[0-9.,]+/g, 'N')) ?? 0) + 1) } if (d % 200 === 0) { const m = malos(S); if (m.length) { console.log(o.id, s, 'día', d, m.slice(0, 4)); fallos++; break } } }
    const t = JSON.stringify(S).length; if (s === 0) console.log(o.id.padEnd(16), Math.round(patrimonio(S)).toLocaleString('es').padStart(12), '€', 'etapa', S.etapa, 'guardado', Math.round(t / 1024), 'KB') } catch (e: any) { fallos++; console.log('FALLO', o.id, s, 'día', S.dia, e.stack.split('\n').slice(0, 4).join('\n')) }
}
console.log('negocios', NEGOCIOS.length, 'fallos', fallos); process.exitCode = fallos ? 1 : 0

for (const [k, v] of [...dichos].sort((a, b) => b[1] - a[1])) console.log(String(v).padStart(5), k)
