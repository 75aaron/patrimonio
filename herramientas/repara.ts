// Estropea a propósito una partida guardada y comprueba que al abrirla se arregla y sigue avanzando. Con un archivo, prueba esa partida.
import { readFileSync } from 'node:fs'
import { nuevaPartida, avanzar, ponAlDia } from '../src/motor/motor.ts'
import { VALORES } from '../src/motor/bolsa.ts'
import { decide } from '../src/motor/eventos.ts'
import { patrimonio } from '../src/motor/valor.ts'
const malos = (o: any, r = 'S'): string[] => o === null && !/\.(meta|t|efecto)$/.test(r) ? [r] : typeof o === 'number' ? Number.isFinite(o) ? [] : [r] : !o || typeof o !== 'object' ? [] : Object.keys(o).flatMap(k => malos(o[k], r + '.' + k))
let mal = 0
const prueba = (n: string, S: any, dias = 800) => {
  try {
    const intactos = VALORES.map((_, i) => S.bolsa.p[i]); ponAlDia(S); const m = malos(S.bolsa, 'bolsa'); if (m.length) { mal++; console.log(n, 'HUECOS', m.slice(0, 5)) }
    if (intactos.some((p, i) => typeof p === 'number' && p !== S.bolsa.p[i])) { mal++; console.log(n, 'ha cambiado un precio que estaba bien') }
    const v = Math.round(patrimonio(S)); for (let i = 0; i < dias; i++) { avanzar(S); for (const d of [...S.decisiones]) if (d.vence - S.dia < 2) decide(S, d, 0); S.aviso = [] }
    const f = malos(S.bolsa, 'bolsa'); if (f.length || !Number.isFinite(patrimonio(S))) { mal++; console.log(n, 'ROTA AL FINAL', f.slice(0, 5)) } else console.log(n.padEnd(30), 'bien:', v, '€ al abrir,', Math.round(patrimonio(S)), `€ ${dias} días después`)
  } catch (e) { mal++; console.log(n, 'FALLA', e) }
}
if (process.argv[2]) prueba('partida del archivo', JSON.parse(readFileSync(process.argv[2], 'utf8')))
else {
  const base = () => { const S: any = nuevaPartida({ nombre: 'P', origen: 'programador', semilla: 5 }); for (let i = 0; i < 200; i++) { avanzar(S); S.aviso = [] } return JSON.parse(JSON.stringify(S)) }, C = ['x', 'q', 'p', 'ayer', 'hist', 'ruido', 'rep', 'trim', 'med', 'dia']
  prueba('sana', base())
  { const S = base(); for (const c of C) for (const i of [40, 41, 103, 108]) S.bolsa[c][i] = null; prueba('con huecos', S) }
  { const S = base(); for (const c of ['q', 'ruido']) S.bolsa[c].length -= 12; prueba('con listas cortas', S) }
  { const S = base(); for (const c of C) S.bolsa[c].length -= 9; prueba('con valores de menos', S) }
  { const S = base(); S.bolsa.hist[60] = [14.84, ...S.bolsa.hist[60]]; prueba('con un precio de otra empresa', S); if (S.bolsa.hist[60].includes(14.84)) { mal++; console.log('sigue el precio ajeno') } }
}
console.log(mal ? `${mal} FALLOS` : 'todo bien'); process.exit(mal ? 1 : 0)
