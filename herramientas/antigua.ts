// Abre una partida guardada con una versión anterior y la sigue jugando dos años: node … antigua.ts partida.json
import { readFileSync } from 'node:fs'
import { avanzar, ponAlDia } from '../src/motor/motor.ts'
import { EVENTOS, decide } from '../src/motor/eventos.ts'
import { pilota } from '../src/motor/piloto.ts'
import { fecha } from '../src/motor/base.ts'
import { ponPlan } from '../src/motor/plan.ts'
import { PLANES } from '../src/datos/planes.ts'
const S = ponAlDia(JSON.parse(readFileSync(process.argv[2], 'utf8')))
const malos = (o: any, r = ''): string[] => typeof o === 'number' ? Number.isFinite(o) ? [] : [r] : !o || typeof o !== 'object' ? [] : Object.entries(o).flatMap(([k, x]) => malos(x, r + '.' + k))
for (let d = 0; d < 730; d++) { if (d === 200) for (const e of S.empresas) if (e.estado === 'activa' && PLANES[e.neg]) ponPlan(S, e, { idea: PLANES[e.neg].ideas[0].id, pub: PLANES[e.neg].pub[0].id, pos: 'medio' }); avanzar(S); for (const q of [...S.decisiones]) decide(S, q, EVENTOS[q.ev].calla); for (const e of S.empresas) if (e.estado === 'activa' && fecha(S.dia).getUTCDay() === 1) pilota(S, e, .9) }
const m = malos(S); console.log(m.length ? 'MAL ' + m.slice(0, 5).join(' ') : 'bien', 'día', S.dia, S.empresas.map(e => e.n + ' ' + e.estado + ' ' + Math.round(e.caja)).join(' · '))
