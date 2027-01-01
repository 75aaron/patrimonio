// Que el juego nunca se quede parado: empresas compradas, grupos enredados y fallos sueltos. El día pasa y la partida se puede guardar.
import { avanzar, nuevaPartida, ponAlDia } from '../src/motor/motor.ts'
import { comprarEmpresa, generaEmpresa } from '../src/motor/fondo.ts'
import { fundar } from '../src/motor/empresa.ts'
import { fusiona } from '../src/motor/grupo.ts'
import { patrimonio } from '../src/motor/valor.ts'
import * as H from '../src/motor/holding.ts'
let mal = 0; const di = (b: boolean, t: string, x: unknown = '') => { console.log(`  ${b ? '✓' : '✗'} ${t}`, b ? '' : x); if (!b) mal++ }
const nueva = (i: number) => { const S = nuevaPartida({ nombre: 'P', origen: 'analista', semilla: i }); S.j.efectivo = 5e7; return S }
const compra = (S: any) => { const o = generaEmpresa(S); S.j.efectivo += o.dat.pide; S.ops.push(o); return comprarEmpresa(S, o, false) }
const anda = (S: any, n: number, tolera = false) => { for (let d = 0; d < n; d++) { if (S.fam) delete S.fam.fin; S.j.efectivo = Math.max(S.j.efectivo, 1e6); avanzar(S, tolera); S.aviso = []; S.decisiones = [] } const p = patrimonio(S); JSON.stringify(structuredClone(S)); return Number.isFinite(p) }
const sana = (f: () => unknown) => { try { return [!!f(), ''] as const } catch (e: any) { return [false, e.stack.split('\n').slice(0, 3).join(' ')] as const } }

// comprar una empresa entera: la dirige alguien, pero no es un negocio de la lista
for (const i of [1, 2, 3]) { const S: any = nueva(i); compra(S); di(S.empresas.length === 1 && S.empresas[0].plantilla.length === 1, `compra una empresa (${i})`); const [b, x] = sana(() => anda(S, 400)); di(b, 'y pasan 400 días', x) }

// un holding con empresas compradas y montadas
{ const S: any = nueva(4); for (let i = 0; i < 2; i++) compra(S); fundar(S, 'app', 'App', 'sl', 60000); H.creaHolding(S, 'Grupo', H.caben(S).map(e => e.id)); const [b, x] = sana(() => anda(S, 400)); di(b, 'holding con empresas compradas, 400 días', x) }

// un grupo en círculo (A de B, B de C y C de A) se arregla solo al abrir la partida
{ const S: any = nueva(5); for (let i = 0; i < 3; i++) compra(S); const L = S.empresas; L.forEach((e: any, i: number) => e.matriz = L[(i + 1) % 3].id)
  const [a] = sana(() => Number.isFinite(patrimonio(S))); di(a, 'con el grupo en círculo se sabe lo que vales'); ponAlDia(S); di(L.filter((e: any) => !e.matriz).length === 1, 'al abrir se rompe el círculo por un solo sitio', L.map((e: any) => e.matriz)); const [b, x] = sana(() => anda(S, 200)); di(b, 'y pasan 200 días', x)
  const arriba = L.find((e: any) => !e.matriz), abajo = L.find((e: any) => e.matriz && !L.some((q: any) => q.matriz === e.id)); arriba.caja = abajo.caja = 1e8; for (const e of L) e.pct = 1; const r = fusiona(S, abajo, arriba); di(typeof r === 'string', 'la de abajo no puede absorber a la de arriba', r) }

// si una pieza se rompe, el resto del día pasa igual
{ const S: any = nueva(6); compra(S); const d = S.dia; S.empresas.push({ id: 'rota', n: 'Rota', estado: 'activa' }); const c = console.error; console.error = () => { }; let t = ''; try { for (let i = 0; i < 40; i++) avanzar(S, true) } catch (e: any) { t = e.stack.split('\n').slice(0, 3).join(' ') } console.error = c; di(!t && S.dia === d + 40, 'con una empresa rota dentro, pasan 40 días', t) }
console.log(mal ? `${mal} mal` : 'todo bien'); process.exit(mal ? 1 : 0)
