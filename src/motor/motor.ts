import { diaSalir, sincroniza } from './salir.ts'
import { diaFisico, refleja } from './fisico.ts'
import type { Estado, Jugador } from './tipos.ts'
import { diaMomentos, generaMomento } from './momento.ts'
import { mesIndustria } from './industria.ts'
import { diaHolding, mesHolding } from './holding.ts'
import { creceSola, mesGrupo } from './grupo.ts'
import { activas, empresaDe, entre, eur, fecha, id, lim, nota, opera, prob, sinBucles, suma, viva } from './base.ts'
import { mesMesa, arrancaMesa } from './mesa.ts'
import { macroInicial, macroMes } from './macro.ts'
import { bolsaAlDia, bolsaDia, bolsaInicial, bono10, dividendos, planesMes } from './bolsa.ts'
import { empujones, exteriorDia, exteriorInicial, mundoMes } from './exterior.ts'
import { miedo } from './indicadores.ts'
import { mercadosIniciales, mesRivales } from './rivales.ts'
import { ORIGENES, cierreFiscal, concursoPersonal, diaJugador, mesJugador, vencimientosHacienda } from './jugador.ts'
import { cerrar, cierreAnual, diaEmpresa, ivaTrimestre, mesEmpresa, nuevaEmpresa, nuevoProyecto, pagarSociedades, costeMensual } from './empresa.ts'
import { diaInmuebles, generaInmueble, generaPiso, generaSolar, mesInmuebles, mesPromos } from './inmo.ts'
import { diaFondo, generaEmpresa, generaStartup, mesFondo, mesStartups } from './fondo.ts'
import { prestamosMes, ingresoPersonal } from './banco.ts'
import { caducan, decide, lanza, mesEventos } from './eventos.ts'
import { cuentaDireccion, fotoDe, semanaMando } from './mando.ts'
import { huella, respeta } from './deshacer.ts'
import { protege, semanaCifras } from './cifras.ts'
import { ocasiones } from './ocasiones.ts'
import { diaOcio } from './ocio.ts'
import { caracter, conoce, elegido } from './relaciones.ts'
import { pilota } from './piloto.ts'
import { seViste, diaAcciones, mesAcciones } from './acciones.ts'
import { patrimonio } from './valor.ts'
import { completa, diaFichajes } from './fichajes.ts'
import { mesEtapas } from './etapas.ts'
import { cuotaPrestamo } from './base.ts'
import type { Empresa } from './tipos.ts'
import { mesLibros, semanaLibros } from './libros.ts'
import { mesEstudios } from './prevision.ts'
import { bonusAnual, cumplenAnos, semanaPersonas, trimestrePersonas } from './personas.ts'
import { semanaPlazas } from './plazas.ts'
import { autoAlDia, respondeSolo } from './reglas.ts'
import { diaPolitica, mesPolitica, pol } from './politica.ts'
import { cuadra, diaServicio, mesServicio } from './servicio.ts'
import { mesBienes } from './bienes.ts'
import { diaFamilia, fam, mesFamilia, notaEdad } from './familia.ts'
export const VERSION = 1
export function nuevaPartida(c: { nombre: string; origen: string; aspecto?: Jugador['aspecto']; ropa?: string; modo?: string; meta?: string | null; semilla?: number }): Estado {
  const o = ORIGENES.find(x => x.id === c.origen)!, sem = c.semilla ?? Math.floor(Math.random() * 2 ** 31), az = { rng: sem }
  const S: Estado = { v: VERSION, semilla: sem, rng: 0, dia: 0, cont: 0, macro: macroInicial(), bolsa: bolsaInicial(az), mundo: exteriorInicial(az), empresas: [], mercados: {}, prestamos: [], inmuebles: [], promos: [], startups: [], carteras: { personal: {} }, inv: {}, sigue: ['IWDA', 'ITX', 'AAPL', 'BTC'], ordenes: [], planes: [], ops: [], decisiones: [], noticias: [], etapa: 0, hist: [], meta: c.meta ?? null, logros: [], vistos: {}, aviso: [],
    j: { n: c.nombre, origen: o.id, efectivo: o.ahorro, empleo: o.empleo.bruto ? { ...o.empleo, desde: -400 } : null, hab: { ...o.hab }, energia: 82, red: o.red, credito: o.credito, horas: {}, baja: 0, hogar: o.hogar, nivel: 1, ropa: c.ropa ?? 'basico', armario: ['basico'], cosas: [], aspecto: c.aspecto ?? { piel: 1, pelo: 0, tono: 1, cuerpo: 0 }, fisc: { trabajo: 0, ret: 0, actividad: 0, ahorro: 0, retA: 0 }, deudaHacienda: [], insolvente: 0, buscando: 0, paro: 0, prestigio: 14 } }
  S.rng = az.rng; S.mercados = mercadosIniciales(S); S.j.animo = 62; S.j.cercanos = 64; S.rel = {}; if (c.modo) elegido(S, c.modo); else caracter(S); if (c.ropa && c.ropa !== 'basico') S.j.armario.push(c.ropa)
  if (o.id === 'familiar') { const e = nuevaEmpresa(S, 'reformas', 'Reformes Hermanos', 'sl', 'sm'); e.n = `Reformes ${c.nombre.split(' ').pop()}`; e.fundada = -4200; e.caja = 13500; e.marca = 24; e.satis = 68; e.local = 'estudio'; e.decor = { ...e.decor, pared: 'p1' }; e.op = { tarifa: .95, fama: 30, proy: [], ads: 0, leads: 0, ganados: 0, max: 9, hechos: 60, subc: true }; e.fisc.aniosBen = 9; e.invertido = 0; for (const [n, p, a] of [['Manel Prats', 1.12, 74], ['Driss Alaoui', .96, 66]] as const) e.plantilla.push({ id: ++S.cont, n, puesto: 'oficial', sueldo: 26800, prod: p, animo: a, desde: -2500, sabido: true }); S.empresas.push(e); S.j.horas[e.id] = 45; nuevoProyecto(S, e, 26000, 'Comunitat de veïns'); S.prestamos.push({ id: id(S, 'p'), a: e.id, n: 'Préstamo que dejó tu padre', pend: 64000, ini: 90000, tin: .061, cuota: cuotaPrestamo(64000, .061, 66), meses: 66, aval: true, impagos: 0 }) }
  for (let k = 0; k < 7; k++) S.ops.push(generaInmueble(S)); for (const t of ['parking', 'trastero', 'local', 'estudio', 'atico'] as const) S.ops.push(generaInmueble(S, t)); for (let k = 0; k < 2; k++) { const o = generaMomento(S); if (o) S.ops.push(o) } S.ops.push(generaPiso(S, true), generaSolar(S), generaEmpresa(S), generaStartup(S), generaStartup(S))
  sincroniza(S); fam(S); notaEdad(S); refleja(S); S.hist.push({ d: 0, v: patrimonio(S) }); nota(S, 'economia', 'El Banco de España prevé crecer un 2,2 % este año', 'Inflación del 3,1 % y paro del 10,1 %. El euríbor está en el 3,35 %.'); return S
}
function diaOps(S: Estado) {
  for (const o of S.ops) if (o.vence <= S.dia && ['piso', 'empresa', 'startup'].includes(o.tipo) && prob(S, .1) && o.dat.pide < 600000) nota(S, 'mercado', o.tipo === 'piso' ? `Se vende lo de ${o.t}` : `Otro se queda con ${o.t}`, 'La oportunidad ha pasado.')
  S.ops = S.ops.filter(o => o.vence > S.dia); const n = (t: string) => S.ops.filter(o => o.tipo === t).length, L = S.macro.liquidez
  if (n('piso') < 21 && prob(S, .32 + (1 - L) * .12)) S.ops.push(generaPiso(S)); if (n('subasta') < 3 && prob(S, .02 + (1 - L) * .05)) S.ops.push(generaPiso(S, true)); if (n('solar') < 3 && prob(S, .025)) S.ops.push(generaSolar(S))
  if (n('startup') < 5 + S.etapa * 2 && prob(S, .018 + S.j.red * .0006 + S.etapa * .012)) S.ops.push(generaStartup(S)); if (n('empresa') < 5 + S.etapa * 2 && prob(S, .014 + S.j.red * .0005 + S.etapa * .01)) S.ops.push(generaEmpresa(S))
}
/** Partidas guardadas antes de que existiera algún negocio. */
export function ponAlDia(S: Estado) { sinBucles(S); const m = mercadosIniciales({ ...S, rng: S.rng } as Estado); for (const k in m) S.mercados[k] ??= m[k]; S.inv ??= {}; S.sigue ??= []; S.ordenes ??= []; S.planes ??= []; S.mundo ??= exteriorInicial(S); pol(S); S.macro.demanda = { ...macroInicial().demanda, ...S.macro.demanda }; bolsaAlDia(S); for (const e of S.empresas) { completa(S, e); if (e.modelo === 'fondo') arrancaMesa(S, e) } S.j.animo ??= 62; S.j.cercanos ??= 60; sincroniza(S); autoAlDia(S); caracter(S); fam(S); notaEdad(S); if (!S.rel) { S.rel = {}; if (S.dia > 60) { conoce(S); if (S.j.red > 25) conoce(S) } } return S }
/** Avanza un día. Todo lo que pasa en el juego pasa aquí. */
/** «tolera»: si una pieza falla, las demás siguen. Así un fallo pequeño nunca deja el juego parado. */
export function avanzar(S: Estado, tolera = false) {
  if (S.fam?.fin) return
  const p = (f: () => void) => { if (!tolera) return f(); try { f() } catch (e) { console.error(e) } }, todo = (L: ((S: Estado) => unknown)[]) => { for (const f of L) p(() => f(S)) }, cada = (f: (e: Empresa) => void, L = S.empresas) => { for (const e of L) p(() => f(e)) }
  S.dia++; const f = fecha(S.dia), D = f.getUTCDate(), m = f.getUTCMonth(), lunes = f.getUTCDay() === 1
  todo([exteriorDia, diaPolitica, S => bolsaDia(S, S.dia % 7 === 5 || S.dia % 7 === 6 ? {} : empujones(S)), diaJugador, diaFisico, diaSalir, seViste, diaOcio, seViste]); cada(e => { diaEmpresa(S, e); if (e.modelo === 'fondo') diaFondo(S, e) }); cada(h => { if (h.hold && opera(h)) diaHolding(S, h) }); todo([diaInmuebles, diaOps, diaMomentos, diaAcciones, diaFichajes, diaServicio, diaFamilia])
  if (lunes) {
    p(() => { const h = S.mundo.hist; h.push([S.dia, +S.mundo.vix.toFixed(1), miedo(S), +bono10(S).toFixed(2), +S.mundo.pmi.toFixed(1), S.mundo.bce]); if (h.length > 260) h.shift() }); p(() => { S.hist.push({ d: S.dia, v: Math.round(patrimonio(S)) }); if (S.hist.length > 1600) S.hist = S.hist.filter((_, i) => i % 2 === 0) })
    cada(e => { if (!e.delega) return; const d = e.plantilla.find(p => p.puesto === 'director'); if (d) { const c = d.prod * (.6 + d.animo / 175); huella(S, { k: 'dir' }, e, () => { const a = fotoDe(e); respeta(S, e, () => protege(S, e, () => pilota(S, e, c))); cuentaDireccion(S, e, a, d) }); creceSola(S, e, c) } }, S.empresas.filter(opera))
    cada(e => { semanaMando(S, e); semanaLibros(S, e); semanaPlazas(S, e); semanaPersonas(S, e) }); p(() => semanaCifras(S))
  }
  if (D === 1) {
    p(() => mundoMes(S, macroMes(S))); todo([mesPolitica, mesInmuebles]); cada(e => { mesEmpresa(S, e); if (e.modelo === 'fondo' && viva(e)) { mesFondo(S, e); mesMesa(S, e) } if (e.modelo === 'industria' && opera(e)) mesIndustria(S, e); if (viva(e) && !e.hold) mesGrupo(S, e); if (opera(e)) { mesLibros(S, e); mesEstudios(S, e) } })
    p(() => mesHolding(S)); cada(h => { if (h.hold && viva(h)) mesGrupo(S, h) }); todo([mesPromos, mesBienes, mesServicio, prestamosMes, mesJugador, mesFamilia, mesRivales, mesStartups, mesEventos, mesAcciones, planesMes, mesEtapas])
    if (m % 3 === 0) { p(() => dividendos(S)); cada(e => trimestrePersonas(S, e)) }
    if (m === 0) { cada(e => { bonusAnual(S, e); cumplenAnos(S, e) }); p(() => cierreAnual(S, f.getUTCFullYear() - 1)); p(() => cierreFiscal(S)) }
    cada(e => { if (e.delega && e.caja > 0) return; if (e.rojo > 12 && e.rojo < 76) lanza(S, 'sinCaja', { e: e.id, v: Math.max(2500, Math.round((-e.caja + costeMensual(e) * 2 + 1500) / 500) * 500) }) }, S.empresas.filter(opera))
    p(() => { cuadra(S, false); if (S.j.efectivo < -Math.max(3500, ingresoPersonal(S) * 2.5) && S.dia - (S.vistos.rojoP ?? -999) > 75) lanza(S, 'personalRojo', {}) })
    p(() => { if (S.j.efectivo < -Math.max(16000, ingresoPersonal(S) * 9) && !S.decisiones.some(d => d.ev === 'personalRojo')) concursoPersonal(S) })
  }
  if (D === 20 && m % 3 === 0) p(() => ivaTrimestre(S)); if (D === 25 && m === 6) p(() => pagarSociedades(S))
  p(() => vencimientosHacienda(S)); if (lunes) p(() => ocasiones(S, lanza)); todo([respondeSolo, caducan]); cada(e => { if (e.rojo > 78) cerrar(S, e, 'concurso') }, S.empresas.filter(opera))
}
