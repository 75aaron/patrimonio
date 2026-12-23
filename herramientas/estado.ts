// Fabrica una partida de ejemplo ya avanzada, para ver las pantallas con datos: node … estado.ts salida.json [semilla] [días]
import { writeFileSync } from 'node:fs'
import { nuevaPartida, avanzar } from '../src/motor/motor.ts'
import { fundarCero } from '../src/motor/empresa.ts'
import { buscaSocios, entraSocio } from '../src/motor/socios.ts'
import { pilota } from '../src/motor/piloto.ts'
import { ponCanal, lanzaProyecto } from '../src/motor/plan.ts'
import { comprar } from '../src/motor/bolsa.ts'
import { EVENTOS, decide } from '../src/motor/eventos.ts'
import { fecha } from '../src/motor/base.ts'
import { canales } from '../src/datos/planes.ts'
import { negocio } from '../src/datos/negocios.ts'

const S = nuevaPartida({ nombre: 'Prueba', origen: 'programador', semilla: +(process.argv[3] ?? 21), sexo: 'm' } as any), D = +(process.argv[4] ?? 420); S.j.efectivo = 14000
const a: any = fundarCero(S, 'app', 'Menuda', 'gr', 'autonomo', { idea: 'menus', pub: 'familias', pos: 'medio', cobro: 'freemium' }), b: any = fundarCero(S, 'moda', 'Norte Azul', 'sm', 'autonomo', { idea: 'propia', texto: 'Camisetas de barrios de Barcelona', pub: 'treinta', pos: 'medio' })
if (typeof a === 'string' || typeof b === 'string') throw new Error(a + ' ' + b)
const s = buscaSocios(S, 'app', 0, 0).find(p => p.tipo === 'trabajo'); if (s) entraSocio(S, a, s, s.pide)
S.j.horas[a.id] = 20; S.j.horas[b.id] = 14; ponCanal(b, canales(negocio('moda'))[0].id, 3); ponCanal(b, canales(negocio('moda'))[2].id, 2)
for (let d = 0; d < D; d++) { avanzar(S); for (const q of [...S.decisiones]) decide(S, q, EVENTOS[q.ev].calla); for (const e of [a, b]) if (e.estado === 'activa' && fecha(S.dia).getUTCDay() === 1) pilota(S, e, 1); if (d === 40 || d === 160) for (const t of ['ITX', 'SAN', 'AAPL', 'BTC']) comprar(S, 'personal', t, 600) }
for (const e of [a, b]) { e.caja += 4000; e.areas = { producto: 80, clientes: 60, marca: 40 }; e.niv = { producto: .4, clientes: .22, marca: .1, equipo: 0 }; lanzaProyecto(S, e, 'registro') }
writeFileSync(process.argv[2], JSON.stringify(S)); console.log('día', S.dia, a.estado, a.op.fase, b.estado, Math.round(S.j.efectivo), 'socio', !!s, Object.keys(S.cartera ?? {}).length)
