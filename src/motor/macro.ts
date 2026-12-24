import type { Estado, Fase, Macro } from './tipos.ts'
import { entre, entero, lim, normal, nota, prob } from './base.ts'
// Cada crisis se gesta durante meses y deja pistas antes de estallar.
export const CRISIS: Record<string, { n: string; p: number; aviso: [number, number]; dura: [number, number]; pistas: string[]; estalla: string; que: string }> = {
  tipos: { n: 'Subida brusca de tipos', p: .006, aviso: [3, 6], dura: [12, 22], pistas: ['La inflación subyacente vuelve a repuntar y el BCE endurece el tono', 'Los bancos empiezan a encarecer las hipotecas fijas', 'El mercado descuenta varias subidas de tipos seguidas'], estalla: 'El BCE sube los tipos con fuerza y el euríbor se dispara', que: 'Pedir dinero cuesta mucho más. Sufren los pisos y todo lo que vive de crédito.' },
  banca: { n: 'Crisis bancaria', p: .0016, aviso: [2, 5], dura: [14, 26], pistas: ['Un banco regional europeo retrasa sus cuentas sin dar explicaciones', 'El interbancario se tensa: los bancos se prestan menos entre ellos', 'Se cancelan ampliaciones de capital de varias entidades'], estalla: 'Cae un gran banco europeo y el crédito se congela', que: 'Los bancos dejan de prestar y quien depende de un crédito se queda sin él.' },
  ia: { n: 'Pinchazo tecnológico', p: 0, aviso: [3, 7], dura: [10, 20], pistas: ['Varios fondos avisan de que las valoraciones tecnológicas no cuadran con los ingresos', 'Dos grandes recortan su inversión en centros de datos', 'Una salida a bolsa muy esperada se cancela a última hora'], estalla: 'Se hunden las tecnológicas y los inversores cierran el grifo', que: 'Se corta la inversión en empresas tecnológicas. Conseguir una ronda será muy difícil.' },
  vivienda: { n: 'Pinchazo inmobiliario', p: .0025, aviso: [4, 9], dura: [22, 36], pistas: ['Los pisos tardan más en venderse en casi todos los distritos', 'Suben los visados de obra nueva justo cuando bajan las hipotecas', 'Varios promotores rebajan precios sin anunciarlo'], estalla: 'El precio de la vivienda cae y casi nadie compra', que: 'Los pisos bajan y tardan meses en venderse. Quien tenga dinero podrá comprar barato.' },
  energia: { n: 'Crisis energética', p: .002, aviso: [2, 4], dura: [8, 16], pistas: ['El Brent encadena seis semanas de subidas', 'Las reservas de gas europeas están por debajo de lo normal', 'Los transportistas amenazan con parar'], estalla: 'La energía se dispara y arrastra todos los precios', que: 'Suben la luz, el transporte y los materiales. Todo lo demás irá detrás.' },
  logistica: { n: 'Colapso logístico', p: .0025, aviso: [1, 3], dura: [5, 11], pistas: ['Se acumulan barcos a la entrada de los puertos asiáticos', 'El flete de un contenedor sube un 60 % en un mes', 'Los laboratorios y talleres avisan de retrasos'], estalla: 'Los pedidos de Asia tardan el doble y cuestan mucho más', que: 'Lo que encargues a Asia tardará el doble y costará mucho más.' },
  aranceles: { n: 'Guerra comercial', p: .004, aviso: [2, 4], dura: [9, 18], pistas: ['Washington y Bruselas suspenden la ronda de negociación', 'Se filtra una lista de productos europeos con arancel', 'Las exportadoras del IBEX revisan previsiones'], estalla: 'Entran en vigor los aranceles y caen las bolsas', que: 'Exportar cuesta más y los países se responden unos a otros.' },
  pandemia: { n: 'Pandemia', p: .0006, aviso: [1, 2], dura: [12, 20], pistas: ['La OMS investiga un virus respiratorio desconocido', 'Se cancela una gran feria en Barcelona por precaución'], estalla: 'Se decretan restricciones: la ciudad se para', que: 'Se cierran calles y oficinas. Se vende por internet lo que no se vende en tiendas.' },
  deuda: { n: 'Crisis de deuda', p: .0014, aviso: [2, 5], dura: [12, 24], pistas: ['España paga cada vez más que Alemania por pedir prestado', 'Una agencia rebaja la nota de la deuda de un país del sur', 'Una subasta de bonos se queda casi sin compradores'], estalla: 'Nadie quiere prestar a los países del sur de Europa', que: 'Suben los intereses en España y los bancos cierran el crédito.' },
  cripto: { n: 'Hundimiento de las criptomonedas', p: .0035, aviso: [1, 3], dura: [8, 16], pistas: ['Una plataforma de criptomonedas limita la retirada de dinero', 'Una moneda que debía valer siempre un dólar vale 93 céntimos'], estalla: 'Quiebra una gran plataforma de criptomonedas', que: 'Mucha gente no puede sacar su dinero y todos venden a la vez.' },
  ciber: { n: 'Ciberataque mundial', p: .003, aviso: [1, 2], dura: [2, 4], pistas: ['Descubren un fallo en un programa que usa medio mundo'], estalla: 'Un ciberataque para bancos, aeropuertos y tiendas', que: 'Las ventas por internet se resienten durante semanas.' },
  china: { n: 'Frenazo de China', p: .003, aviso: [2, 5], dura: [12, 22], pistas: ['Las fábricas chinas trabajan menos por tercer mes seguido', 'Un gran promotor chino deja de pagar', 'Las marcas de lujo venden menos en Shanghái'], estalla: 'China deja de crecer y arrastra a medio mundo', que: 'Lo notan el lujo, los coches y quien vende materias primas.' },
}
const OBJ: Record<Fase, { pib: number; paro: number; conf: number; cred: number; vc: number; viv: number }> = {
  expansion: { pib: 2.3, paro: 9.2, conf: 102, cred: 1, vc: 1, viv: .038 }, desaceleracion: { pib: .8, paro: 11, conf: 90, cred: .85, vc: .8, viv: .012 },
  recesion: { pib: -2.6, paro: 16.5, conf: 68, cred: .58, vc: .5, viv: -.055 }, recuperacion: { pib: 3, paro: 13, conf: 96, cred: .86, vc: .85, viv: .02 },
}
export const macroInicial = (): Macro => ({ fase: 'expansion', mesesFase: 30, pib: 2.2, ipc: 3.1, euribor: 3.35, paro: 10.1, confianza: 100, credito: 1, vivienda: 1, alquiler: 1, precios: 1, sueldos: 1, ads: 1, vc: 1, eurusd: 1.0667, obra: 1, liquidez: 1, demanda: { online: 1, tecnologia: 1, construccion: 1, finanzas: 1, hosteleria: 1, cercania: 1, profesional: 1, industria: 1 }, crisis: [], hist: [{ d: 0, pib: 2.2, ipc: 3.1, euribor: 3.35, paro: 10.1, vivienda: 100 }] })
export const enCrisis = (M: Macro, id: string) => { const c = M.crisis.find(c => c.id === id && c.activa); return c ? c.fuerza : 0 }
/** Un mes de economía. Devuelve las crisis que estallan hoy. */
export function macroMes(S: Estado): { id: string; fuerza: number }[] {
  const M = S.macro, hoy: { id: string; fuerza: number }[] = [], a = (v: number, o: number, k: number) => v + (o - v) * k
  M.mesesFase++
  const cam = (f: Fase, t: string) => { M.fase = f; M.mesesFase = 0; nota(S, 'economia', t) }
  if (M.fase === 'expansion' && M.mesesFase > 14 && prob(S, 1 / 48)) cam('desaceleracion', 'La economía española pierde fuerza')
  else if (M.fase === 'desaceleracion') { if (prob(S, .085)) cam('recesion', 'España entra en recesión'); else if (M.mesesFase > 4 && prob(S, .1)) cam('expansion', 'La economía esquiva la recesión y vuelve a acelerar') }
  else if (M.fase === 'recesion' && M.mesesFase > 6 && prob(S, 1 / 8)) cam('recuperacion', 'La economía toca fondo y empieza a recuperarse')
  else if (M.fase === 'recuperacion' && M.mesesFase > 8 && prob(S, 1 / 7)) cam('expansion', 'El empleo recupera el nivel previo a la crisis')
  // gestación, estallido y final de cada crisis
  if (S.dia > 150 && M.crisis.length < 2) for (const k in CRISIS) if (!M.crisis.some(c => c.id === k) && prob(S, CRISIS[k].p * (k === 'vivienda' && M.vivienda / M.precios > 1.15 ? 2.5 : 1))) { M.crisis.push({ id: k, aviso: entero(S, ...CRISIS[k].aviso), dura: entero(S, ...CRISIS[k].dura), fuerza: entre(S, .55, 1.15), activa: false, pistas: 0 }); break }
  for (const c of M.crisis) {
    const D = CRISIS[c.id]
    if (!c.activa) { if (c.pistas < D.pistas.length) nota(S, 'economia', D.pistas[c.pistas++]); if (--c.aviso <= 0) { c.activa = true; nota(S, 'mal', D.estalla, D.n); if (['banca', 'pandemia', 'vivienda', 'deuda'].includes(c.id) || (c.id === 'tipos' && prob(S, .5))) { M.fase = 'recesion'; M.mesesFase = 0 }; hoy.push({ id: c.id, fuerza: c.fuerza }) } }
    else if (--c.dura <= 0) { nota(S, 'bien', `Se da por superada: ${D.n.toLowerCase()}`) }
  }
  M.crisis = M.crisis.filter(c => !c.activa || c.dura > 0)
  const t = enCrisis(M, 'tipos'), b = enCrisis(M, 'banca'), ia = enCrisis(M, 'ia'), v = enCrisis(M, 'vivienda'), en = enCrisis(M, 'energia'), lo = enCrisis(M, 'logistica'), ar = enCrisis(M, 'aranceles'), pa = enCrisis(M, 'pandemia'), de = enCrisis(M, 'deuda'), ci = enCrisis(M, 'ciber'), ch = enCrisis(M, 'china'), o = OBJ[M.fase]
  M.pib = a(M.pib, o.pib - b * 2 - pa * 6 - ar * .8 - en * .7 - de * 1.6 - ch * .7, .22) + normal(S, 0, .12)
  M.ipc = lim(a(M.ipc, 2.1 + en * 4.2 + lo * 1.4 + t * 1.6 + (M.fase === 'recesion' ? -1.2 : 0), .09) + normal(S, 0, .1), -.6, 11)
  M.euribor = lim(a(M.euribor, 1.15 + .72 * M.ipc + t * 2 - (M.fase === 'recesion' ? 1.3 : 0), .12) + normal(S, 0, .06), .05, 8)
  M.paro = lim(a(M.paro, o.paro + pa * 3, .055), 6, 28); M.confianza = a(M.confianza, o.conf - en * 9 - b * 10 - pa * 14 - de * 9 - ci * 4 - ch * 3, .25) + normal(S, 0, 1)
  M.credito = lim(a(M.credito, o.cred - b * .4 - t * .12 - de * .32, .3), .2, 1.1); M.vc = lim(a(M.vc, o.vc - ia * .55 - t * .15, .25), .15, 1.4)
  const viv = o.viv - v * .17 - t * .05 - b * .08 - Math.max(0, M.euribor - 3.6) * .012
  M.vivienda *= 1 + viv / 12 + normal(S, 0, .002); M.liquidez = lim(a(M.liquidez, 1 - v * .6 - b * .3 - pa * .5 - (M.fase === 'recesion' ? .25 : 0), .3), .15, 1.1)
  M.precios *= 1 + M.ipc / 1200; M.alquiler *= 1 + Math.min(M.ipc, 3) / 1200; M.sueldos *= 1 + (M.ipc * .8 + .4) / 1200; M.ads = lim(M.ads * (1 + .035 / 12) + normal(S, 0, .012), .8, 2.5)
  M.obra = a(M.obra, 1 + en * .28 + lo * .14, .25); M.eurusd = lim(M.eurusd * (1 + normal(S, 0, .018)), .85, 1.4)
  const c = M.confianza / 100, d = M.demanda
  d.online = lim(.35 + .65 * c + pa * .45 - ar * .05 - ci * .14, .4, 1.8); d.tecnologia = lim(.3 + .7 * c - ia * .22 + pa * .1, .4, 1.5); d.construccion = lim(.1 + .9 * c - v * .3 - pa * .4, .25, 1.4); d.finanzas = lim(.2 + .8 * c - b * .4, .25, 1.4)
  d.hosteleria = lim(.32 + .68 * c - pa * .78 - en * .05, .06, 1.35); d.cercania = lim(.5 + .5 * c - pa * .42, .2, 1.25); d.profesional = lim(.38 + .62 * c - b * .15 - pa * .15, .3, 1.35)
  d.industria = lim(.36 + .64 * c - lo * .12 - en * .06 - pa * .4, .3, 1.35)
  if (M.hist.length > 400) M.hist.shift()
  M.hist.push({ d: S.dia, pib: M.pib, ipc: M.ipc, euribor: M.euribor, paro: M.paro, vivienda: M.vivienda * 100 })
  // modas y mercados que se abren y se cierran
  for (const n in S.mercados) { const m = S.mercados[n]; if (m.tendMeses > 0 && --m.tendMeses === 0) { nota(S, 'mercado', `Se enfría la moda: ${m.tendN.toLowerCase()}`); m.tend = 1 } else if (m.tendMeses > 0 && m.tendMeses < 4) m.tend = 1 + (m.tend - 1) * .7 }
  return hoy
}
