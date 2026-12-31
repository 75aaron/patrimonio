import { costeFisico, energiaFisico } from './fisico.ts'
import type { Estado, Jugador } from './tipos.ts'
import { opera, activas, entero, entre, eur, lim, normal, nota, prob, suma, elige, viva } from './base.ts'
import { COMPRAS, HOGARES, NIVEL_VIDA, ROPA } from '../datos/marcas.ts'
import { tasaAhorro } from './politica.ts'
import { irpf, irpfAhorro, impPatrimonio, netoMensual, SMI } from '../datos/fiscal.ts'
import { casaPropia, imagenPersonal, ostentacion } from './imagen.ts'
import { comodidad, rebajaGastos, tiene, vigor } from './servicio.ts'
import { horasBienes, vendeBien } from './bienes.ts'
import { patrimonio, desglose, valorPiso } from './valor.ts'
import { cuotas, ingresoPersonal } from './banco.ts'
import { vender } from './bolsa.ts'
import { liquida, mesAhorro } from './ahorro.ts'
import { mesRelaciones } from './relaciones.ts'
import { mesTratos } from './eventos-mas.ts'
import { estrena, guarda } from './llevar.ts'
import { gastoFamilia } from './familia.ts'
/** Lo que no es trabajo, una vez al mes. */
function mesOcio(S: Estado) { mesAhorro(S); mesRelaciones(S); mesTratos(S) }
export interface Origen { id: string; n: string; nf?: string; txt: string; dif: string; ahorro: number; empleo: { n: string; bruto: number; horas: number }; hab: Jugador['hab']; red: number; credito: number; hogar: string }
export const ORIGENES: Origen[] = [
  { id: 'dependiente', n: 'Dependiente', nf: 'Dependienta', txt: 'Trabajas en una tienda del centro cobrando el mínimo. Sabes tratar con la gente y poco más.', dif: 'Muy difícil', ahorro: 1400, empleo: { n: 'Tienda de ropa', bruto: SMI, horas: 40 }, hab: { ventas: 34, tecnica: 8, obra: 6, finanzas: 6, gestion: 12 }, red: 8, credito: 55, hogar: 'habitacion' },
  { id: 'administrativo', n: 'Administración', txt: 'Llevas las facturas de una distribuidora. Ordenas papeles ajenos y sueñas con los tuyos.', dif: 'Difícil', ahorro: 7500, empleo: { n: 'Administración en una distribuidora', bruto: 23800, horas: 40 }, hab: { ventas: 18, tecnica: 14, obra: 6, finanzas: 24, gestion: 30 }, red: 11, credito: 64, hogar: 'habitacion' },
  { id: 'paleta', n: 'Oficial de obra', txt: 'Doce años levantando tabiques para otros. Sabes lo que cuesta de verdad una reforma.', dif: 'Difícil', ahorro: 9800, empleo: { n: 'Cuadrilla de reformas', bruto: 26800, horas: 42 }, hab: { ventas: 16, tecnica: 10, obra: 62, finanzas: 8, gestion: 16 }, red: 17, credito: 60, hogar: 'estudio' },
  { id: 'programador', n: 'Programación', txt: 'Escribes código en una empresa del 22@. Tienes ideas, pero nunca has vendido nada.', dif: 'Normal', ahorro: 16500, empleo: { n: 'Desarrollo en una empresa del 22@', bruto: 35200, horas: 40 }, hab: { ventas: 9, tecnica: 62, obra: 4, finanzas: 14, gestion: 12 }, red: 14, credito: 68, hogar: 'estudio' },
  { id: 'analista', n: 'Banca de inversión', txt: 'Analizas empresas en Diagonal. Buen sueldo, buenos contactos y ninguna vida.', dif: 'Más fácil', ahorro: 34000, empleo: { n: 'Análisis en un banco de inversión', bruto: 52000, horas: 52 }, hab: { ventas: 20, tecnica: 16, obra: 4, finanzas: 60, gestion: 24 }, red: 30, credito: 76, hogar: 'piso' },
  { id: 'familiar', n: 'Negocio familiar con deudas', txt: 'Heredas la empresa de reformas de tu padre: clientes fieles, dos oficiales y 64.000 € por pagar.', dif: 'Difícil', ahorro: 11000, empleo: { n: '', bruto: 0, horas: 0 }, hab: { ventas: 24, tecnica: 8, obra: 44, finanzas: 14, gestion: 26 }, red: 26, credito: 51, hogar: 'padres' },
]
export const horasTotal = (S: Estado) => (S.j.empleo?.horas ?? 0) + suma(S.empresas.filter(opera), e => S.j.horas[e.id] ?? 0)
/** Lo que has puesto en casa para vivir mejor. Lo que no cabe no cuenta. */
export const equipaje = (S: Estado) => { const m = casaPropia(S)?.m2 ?? HOGARES.find(h => h.id === S.j.hogar)?.m2 ?? 60; return Math.min(6, suma(S.j.cosas.filter((c, i, l) => l.findIndex(x => x.id === c.id) === i), c => { const d = COMPRAS.find(x => x.id === c.id); return d?.conf && (d.cabe ?? 0) <= m ? d.conf : 0 })) }
export const confort = (S: Estado) => (casaPropia(S)?.conf ?? HOGARES.find(h => h.id === S.j.hogar)?.confort ?? 0) + NIVEL_VIDA[S.j.nivel].confort + equipaje(S) + comodidad(S)
export const energiaObjetivo = (S: Estado) => lim(100 - Math.max(0, horasTotal(S) + horasBienes(S) * .8 - 33) * 2 + vigor(S) + confort(S) * 1.5 + energiaFisico(S) + ((S.j.animo ?? 62) - 62) * .16, 4, 100)
export function diaJugador(S: Estado) { const j = S.j; if (j.baja > 0) { j.baja--; j.energia = Math.min(100, j.energia + 1.1); return } j.energia += (energiaObjetivo(S) - j.energia) * .021; if (j.energia < 17 && prob(S, .012)) { j.baja = entero(S, 18, 40); nota(S, 'mal', 'Tu cuerpo dice basta', `Agotamiento: ${j.baja} días de baja. Tus empresas siguen sin ti.`); S.aviso.push({ t: 'Agotamiento: estás de baja', d: S.dia }) } }
/** Lo que cuesta la casa sola, sin contar a los tuyos. */
export const gastoHogar = (S: Estado) => { const M = S.macro, j = S.j; return (HOGARES.find(h => h.id === j.hogar)?.mes ?? 90) * M.alquiler + (NIVEL_VIDA[j.nivel].mes + costeFisico(S)) * M.precios * rebajaGastos(S) + suma(j.cosas, c => COMPRAS.find(x => x.id === c.id)!.mes) * M.precios }
export const gastoMensual = (S: Estado) => Math.max(0, gastoHogar(S) + gastoFamilia(S))
export function mesJugador(S: Estado) {
  const j = S.j
  if (j.empleo) { const b = j.empleo.bruto / 12, n = netoMensual(j.empleo.bruto); j.efectivo += n; j.fisc.trabajo += b; j.fisc.ret += b * .935 - n; if (S.dia - j.empleo.desde > 200 && prob(S, S.macro.fase === 'recesion' ? .022 : .0025)) { const ind = j.empleo.bruto / 365 * 20 * Math.min(12, (S.dia - j.empleo.desde) / 365 + 1.5); j.efectivo += ind; j.paro = 9; nota(S, 'mal', 'Te despiden', `${j.empleo.n} recorta plantilla. Cobras ${eur(ind)} y nueve meses de paro.`); S.aviso.push({ t: 'Te despiden de tu empleo', d: S.dia }); j.empleo = null } }
  else if (j.paro > 0) { j.paro--; j.efectivo += 1040 * S.macro.precios }
  if (j.buscando > 0 && --j.buscando === 0) { const h = Math.max(j.hab.ventas * .8, j.hab.tecnica, j.hab.obra * .85, j.hab.finanzas), br = Math.round(lim((14500 + h * 340 + j.prestigio * 160) * S.macro.sueldos * entre(S, .9, 1.1), SMI, 130000) / 100) * 100; if (prob(S, lim(1.1 - S.macro.paro / 32, .4, .97))) { j.empleo = { n: j.hab.tecnica === h ? 'Desarrollo de software' : j.hab.finanzas === h ? 'Departamento financiero' : j.hab.obra * .85 === h ? 'Jefatura de obra' : 'Comercial', bruto: br, horas: 40, desde: S.dia }; j.paro = 0; nota(S, 'bien', 'Encuentras trabajo', `${j.empleo.n}: ${eur(br)} brutos al año.`) } else { j.buscando = 2; nota(S, 'tuyo', 'Sigues sin encontrar trabajo') } }
  j.efectivo -= gastoMensual(S)
  for (const c of j.cosas) { const d = COMPRAS.find(x => x.id === c.id)!; c.v = Math.max(c.e * .04, c.v * (1 - d.dep / 12)) }
  if (j.efectivo < 0) { j.efectivo *= 1 + .21 / 12; j.credito = lim(j.credito - 1.4, 0, 100) }
  if (j.insolvente > 0 && --j.insolvente === 0) { j.credito = 45; nota(S, 'bien', 'Sales de los ficheros de morosos', 'Los bancos vuelven a escucharte.') }
  // reputación: se acerca despacio a lo que tus hechos y tu imagen sostienen
  mesOcio(S); const obj = lim(12 + Math.log10(Math.max(1, patrimonio(S)) / 8000 + 1) * 19 + imagenPersonal(S) * .16 + activas(S).length * 1.5 - ostentacion(S, patrimonio(S)) * 22, 3, 98); j.prestigio += (obj - j.prestigio) * .022; j.red = lim(j.red - .1, 3, 100)
}
/** Renta y patrimonio del año anterior: se calcula en enero y se paga a final de junio. */
export function cierreFiscal(S: Estado) { const f = S.j.fisc, act = Math.max(0, f.actividad), tot = irpf(f.trabajo * .935 + act, f.trabajo > act) + irpfAhorro(f.ahorro) + Math.max(0, f.ahorro) * tasaAhorro(S), p = desglose(S), ase = tiene(S, 'asesoria'), pat = impPatrimonio(p.efectivo + p.bolsa + p.startups + p.cosas + p.ahorro + p.proyectos + p.casas + p.bienes + p.deudas + Math.max(0, p.inmuebles - (S.j.hogarPropio ? 300000 : 0))), d = (tot + pat) * (ase ? .955 - (ase.k - 1) * .03 : 1) - f.ret - f.retA
  S.j.fisc = { trabajo: 0, ret: 0, actividad: 0, ahorro: Math.min(0, f.ahorro), retA: 0 }; if (d > 60) { S.j.deudaHacienda.push({ e: d, v: S.dia + 177 }); nota(S, 'tuyo', `En junio pagarás ${eur(d)} a Hacienda`, pat > 0 ? `Incluye ${eur(pat)} de Impuesto sobre el Patrimonio.` : 'Es la declaración de la renta del año que acaba de cerrar.') } else if (d < -20) { S.j.deudaHacienda.push({ e: d, v: S.dia + 130 }) } }
export function vencimientosHacienda(S: Estado) { for (const d of S.j.deudaHacienda) if (d.v === S.dia) { S.j.efectivo -= d.e; nota(S, 'tuyo', d.e > 0 ? `Pagas ${eur(d.e)} de la renta` : `Hacienda te devuelve ${eur(-d.e)}`) } S.j.deudaHacienda = S.j.deudaHacienda.filter(d => d.v > S.dia) }
export const venderCosa = (S: Estado, i: number, urg = 1) => { const c = S.j.cosas[i]; S.j.efectivo += c.v * .92 * urg; S.j.cosas.splice(i, 1); guarda(S, c.id) }
export function comprarCosa(S: Estado, id: string) { const c = COMPRAS.find(x => x.id === id)!, p = c.e * S.macro.precios; if (S.j.efectivo < p) return false; S.j.efectivo -= p; S.j.cosas.push({ id, e: p, v: p * (c.dep > 0 && c.cat !== 'aire' ? .93 : 1), d: S.dia }); estrena(S, id); return true }
/** Liquidación personal: se vende todo y se perdona el resto (Ley de Segunda Oportunidad), a cambio de cinco años marcado. */
export function concursoPersonal(S: Estado) { const j = S.j; S.decisiones = S.decisiones.filter(d => d.ev !== 'personalRojo'); for (const t of Object.keys(S.carteras.personal ?? {})) vender(S, 'personal', t); while (j.cosas.length) venderCosa(S, 0, .7); while (S.bienes?.length) vendeBien(S, S.bienes[0].id); if (j.casa) { j.casa.g = []; j.casa.rec = [] } liquida(S); j.tratos = []; for (const id in S.rel ?? {}) if (S.rel![id].deb) { S.rel![id].deb = undefined; S.rel![id].a = -70 }
  for (const i of S.inmuebles.filter(i => i.de === 'personal')) { const h = S.prestamos.find(p => p.inm === i.id); j.efectivo += valorPiso(S, i) * .72 - (h?.pend ?? 0); S.prestamos = S.prestamos.filter(p => p !== h) } S.inmuebles = S.inmuebles.filter(i => i.de !== 'personal'); j.hogarPropio = undefined
  S.prestamos = S.prestamos.filter(p => p.a !== 'personal'); j.efectivo = Math.max(300, Math.min(j.efectivo, 1500)); j.hogar = 'padres'; j.busca = undefined; j.fianza = 0; j.nivel = 0; j.credito = 12; j.insolvente = 60; j.prestigio = lim(j.prestigio - 22, 0, 100); j.deudaHacienda = []; if (!j.empleo) j.buscando = 1; nota(S, 'mal', 'Te declaras insolvente', 'Pierdes lo que tenías y se cancela la deuda. Cinco años sin crédito, pero puedes volver a empezar.') }
