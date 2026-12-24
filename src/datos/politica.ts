// Quién puede gobernar y qué leyes puede sacar adelante. Todos los partidos son inventados: cada uno trae cosas buenas y malas para una empresa.
import type { Golpe } from './hechos.ts'
import type { Sector } from './negocios.ts'
export type Ambito = 'bcn' | 'es' | 'ue' | 'eeuu'
export const AMBITOS: Record<Ambito, { n: string; x: string }> = { bcn: { n: 'Barcelona', x: 'El ayuntamiento' }, es: { n: 'España', x: 'El Gobierno y el Congreso' }, ue: { n: 'Europa', x: 'Bruselas' }, eeuu: { n: 'Estados Unidos', x: 'Washington' } }
/** n: nombre · c: color en los gráficos · x: qué defiende · eco: si a la economía le va mal gobernando, cuánto se lo cobran en votos */
export interface Bloque { id: string; n: string; c: string; x: string; eco: number }
export const BLOQUES: Record<'bcn' | 'es' | 'eeuu', Bloque[]> = {
  es: [
    { id: 'social', n: 'Acuerdo Social', c: '#C65D4B', x: 'Más servicios públicos y sueldos mínimos más altos, pagados con impuestos a las empresas grandes.', eco: 1 },
    { id: 'libre', n: 'Libertad y Empresa', c: '#3E78B2', x: 'Menos impuestos y menos trámites, a cambio de menos ayudas.', eco: 1.1 },
    { id: 'centro', n: 'Punto de Encuentro', c: '#C9A24B', x: 'Pocos cambios, cuentas ordenadas y pactos con todos.', eco: .8 },
    { id: 'verde', n: 'Nueva Energía', c: '#3A9A57', x: 'Dinero para lo limpio y tasas para lo que contamina.', eco: .7 },
    { id: 'patria', n: 'Industria Propia', c: '#8A5FB8', x: 'Proteger lo que se fabrica aquí, gastar en defensa y encarecer lo de fuera.', eco: .9 },
  ],
  bcn: [
    { id: 'barrios', n: 'Barrios Primero', c: '#C65D4B', x: 'Menos turismo y más vivienda para quien vive aquí.', eco: .5 },
    { id: 'ciudad', n: 'Ciudad Abierta', c: '#3E78B2', x: 'Congresos, terrazas, obras y licencias rápidas.', eco: .6 },
    { id: 'convive', n: 'Convivim', c: '#3A9A57', x: 'Calles sin coches, comercio pequeño y ruido controlado.', eco: .5 },
  ],
  eeuu: [
    { id: 'abre', n: 'Los partidarios de abrir el comercio', c: '#3E78B2', x: 'Menos aranceles y más acuerdos.', eco: 1 },
    { id: 'cierra', n: 'Los partidarios de cerrarlo', c: '#C65D4B', x: 'Aranceles, compras nacionales y bajadas de impuestos.', eco: 1 },
  ],
}
/** is y ss: puntos que suben o bajan Sociedades y la Seguridad Social · smi: sueldo mínimo · sector: demanda · viv y alq: lo que mueve al año pisos y alquileres · ahorro: puntos sobre lo que ganas invirtiendo · obra: coste de construir */
export interface Efectos { is?: number; ss?: number; smi?: number; sector?: Partial<Record<Sector, number>>; viv?: number; alq?: number; ahorro?: number; obra?: number; golpes?: Golpe[]; ayuda?: Sector[] }
/** de: bloques que la empujan · con: los que se oponen · dura: días en vigor, si es temporal · bien/mal: a quién ayuda y a quién hace daño */
export interface Ley { id: string; amb: Ambito; n: string; x: string; de: string[]; con: string[]; ef: Efectos; dura?: [number, number]; bien: string; mal: string }
const L = (id: string, amb: Ambito, n: string, x: string, de: string, con: string, bien: string, mal: string, ef: Efectos, dura?: [number, number]): Ley => ({ id, amb, n, x, de: de.split(' '), con: con ? con.split(' ') : [], bien, mal, ef, dura })
export const LEYES: Ley[] = [
  L('is15', 'es', 'Subir el Impuesto de Sociedades', 'Tres puntos más para todas las empresas con beneficio.', 'social', 'libre centro', 'Las cuentas públicas', 'Cualquier empresa que gane dinero', { is: .03, golpes: [['z:ES', -.035, .6], ['prima', -.08]] }),
  L('isbaja', 'es', 'Bajar el Impuesto de Sociedades', 'Tres puntos menos y dos años sin inspecciones a quien empieza.', 'libre', 'social', 'Las empresas con beneficio', 'Las cuentas públicas', { is: -.03, golpes: [['z:ES', .04, .6], ['prima', .06]] }),
  L('banca', 'es', 'Impuesto a los bancos', 'Un gravamen sobre lo que cobran por intereses y comisiones.', 'social patria', 'libre centro', 'El presupuesto', 'Los bancos y quien les pide dinero', { golpes: [['s:banca', -.09, .6], ['z:ES', -.012, .5]], sector: { finanzas: .97 } }, [700, 1500]),
  L('smi', 'es', 'Subida del sueldo mínimo', 'Un 9 % más desde enero.', 'social verde', 'libre', 'Quien cobra poco y quien le vende', 'Tiendas, bares y limpieza', { smi: 1.09, sector: { hosteleria: 1.015, cercania: 1.015 } }),
  L('cotiza', 'es', 'Más cotizaciones para pagar las pensiones', 'Un punto y medio más por cada nómina.', 'social centro', 'libre', 'Las pensiones', 'Las empresas con mucha gente', { ss: .015, golpes: [['z:ES', -.01, .5]] }),
  L('cotizabaja', 'es', 'Rebaja de cotizaciones por contratar', 'Dos puntos menos durante tres años.', 'libre centro', '', 'Quien está contratando', 'La Seguridad Social', { ss: -.02, golpes: [['z:ES', .012, .5]] }, [900, 1200]),
  L('jornada', 'es', 'Semana laboral de 36 horas', 'El mismo sueldo por menos horas.', 'social verde', 'libre patria', 'El ocio y los restaurantes', 'Las empresas con poco margen', { ss: .012, sector: { hosteleria: 1.05, cercania: 1.03, construccion: .97 } }),
  L('topealq', 'es', 'Tope más duro a los alquileres', 'Las renovaciones no podrán subir más de un 1 %.', 'social', 'libre centro', 'Quien vive de alquiler', 'Los propietarios', { alq: -.022, viv: -.014, golpes: [['s:inmobiliario', -.08, .7]] }),
  L('suelo', 'es', 'Ley del suelo', 'Licencias en noventa días y más terreno para construir.', 'libre centro patria', 'verde', 'Constructoras y promotoras', 'Quien ya tiene pisos caros', { viv: -.012, obra: -.03, sector: { construccion: 1.09 }, golpes: [['s:construccion', .08, .6], ['s:inmobiliario', .02]] }),
  L('avalvivienda', 'es', 'El Estado avala la entrada de los jóvenes', 'Hasta un 20 % del precio del primer piso.', 'centro social', 'libre', 'Quien vende pisos', 'Quien busca precio', { viv: .02, sector: { construccion: 1.04 }, golpes: [['s:construccion', .03, .5], ['s:inmobiliario', .04, .5]] }, [700, 1400]),
  L('renovables', 'es', 'Plan de energía limpia', 'Seis mil millones para placas, baterías y redes.', 'verde social', 'patria', 'Instaladoras, eléctricas y fabricantes de baterías', 'El petróleo', { golpes: [['s:energia', .05, .5], ['v:SLR', .1, .5], ['v:IBE', .04, .5], ['t:litio', .06, .5], ['v:REP', -.05, .5]], ayuda: ['construccion', 'tecnologia'], sector: { construccion: 1.03 } }, [900, 1600]),
  L('aviones', 'es', 'Tasa a los vuelos', 'Entre nueve y cuarenta euros por billete.', 'verde', 'libre patria', 'El tren', 'Aerolíneas, hoteles y turismo', { golpes: [['s:turismo', -.07, .6], ['t:aereas', -.09, .6]], sector: { hosteleria: .97 } }),
  L('defensa', 'es', 'Más gasto en defensa', 'Llegar al 3 % del PIB en cuatro años.', 'patria centro', 'verde social', 'Defensa, aviones y satélites', 'Otros gastos del Estado', { golpes: [['s:defensa', .1, .7], ['t:espacio', .07, .6], ['v:IDR', .1, .7]], ayuda: ['tecnologia'] }),
  L('digital', 'es', 'Cheque para digitalizar pymes', 'Hasta doce mil euros por empresa en programas y equipos.', 'centro libre social', '', 'Quien vende software y servicios', 'Nadie en especial', { sector: { tecnologia: 1.07, profesional: 1.04 }, ayuda: ['tecnologia', 'online'] }, [500, 1000]),
  L('startups', 'es', 'Nueva ley de empresas emergentes', 'Menos impuestos para quien invierte en ellas y para su plantilla.', 'libre centro', 'social', 'Startups y capital riesgo', 'Nadie en especial', { golpes: [['s:tecnologia', .02, .5]], sector: { tecnologia: 1.05, finanzas: 1.04 }, ahorro: -.01, ayuda: ['tecnologia'] }),
  L('patrimonio', 'es', 'Impuesto a las grandes fortunas', 'Un punto y medio más sobre lo que ganan las inversiones.', 'social', 'libre centro', 'El presupuesto', 'Quien vive de invertir', { ahorro: .03, golpes: [['z:ES', -.012, .4]] }),
  L('ahorrobaja', 'es', 'Menos impuestos al ahorro', 'Dos puntos menos en dividendos y ganancias.', 'libre', 'social', 'Quien invierte', 'Las cuentas públicas', { ahorro: -.02, golpes: [['z:ES', .015, .4]], sector: { finanzas: 1.05 } }),
  L('compraaqui', 'es', 'Compra pública hecha en casa', 'El Estado comprará antes a quien fabrique aquí.', 'patria', 'libre', 'La industria española', 'Quien importa', { golpes: [['s:industria', .05, .6], ['v:ACX', .06, .6]], sector: { online: .98, construccion: 1.03 }, ayuda: ['construccion'] }),
  L('pisoturista', 'bcn', 'Fin de los pisos turísticos', 'Ninguna licencia se renueva.', 'barrios convive', 'ciudad', 'Quien busca piso y los hoteles', 'Quien alquila por días', { viv: -.012, alq: -.012, sector: { hosteleria: .985 }, golpes: [['v:ABNB', -.02, .4]] }),
  L('licencias', 'bcn', 'Licencias exprés', 'Abrir un local o empezar una obra, en un mes.', 'ciudad', 'barrios', 'Quien abre negocios', 'Los vecinos con ruido', { sector: { hosteleria: 1.03, cercania: 1.03, construccion: 1.04 } }),
  L('calles', 'bcn', 'Doce calles más sin coches', 'Más paseo y menos aparcamiento.', 'convive barrios', 'ciudad', 'Tiendas y terrazas de esas calles', 'Repartos, talleres y aparcamientos', { sector: { cercania: 1.04, hosteleria: 1.03, online: .985 } }),
  L('noche', 'bcn', 'Las terrazas cierran antes', 'A las once, entre semana a las diez y media.', 'convive barrios', 'ciudad', 'Quien duerme', 'Bares y restaurantes', { sector: { hosteleria: .955 } }),
  L('congresos', 'bcn', 'Barcelona, capital de congresos', 'Tres ferias nuevas y vuelos directos a Asia.', 'ciudad', 'barrios convive', 'Hoteles, bares y agencias', 'Quien no soporta más visitantes', { sector: { hosteleria: 1.05, profesional: 1.03, cercania: 1.02 }, golpes: [['v:AENA', .02, .4]] }),
  L('reserva30', 'bcn', 'Un 40 % de vivienda protegida en cada obra', 'También en las reformas grandes.', 'barrios', 'ciudad', 'Quien no puede pagar un piso', 'Promotoras', { obra: .02, sector: { construccion: .95 }, viv: .006 }),
  L('ialey', 'ue', 'Reglas más duras para la inteligencia artificial', 'Permisos, auditorías y multas de hasta el 7 % de las ventas.', '', '', 'Quien ya cumple', 'Quien va deprisa', { golpes: [['t:ia', -.05, .5], ['s:tecnologia', -.02, .4]], sector: { tecnologia: .98 } }),
  L('chips', 'ue', 'Europa pone dinero para fabricar chips', 'Cuarenta mil millones en fábricas.', '', '', 'Los fabricantes de chips y su industria', 'Nadie en especial', { golpes: [['t:chips', .05, .6], ['v:ASML', .05, .6], ['s:industria', .02, .4]], ayuda: ['tecnologia'] }, [700, 1400]),
  L('coche35', 'ue', 'Europa retrasa el fin del coche de gasolina', 'Cinco años más de margen.', '', '', 'Los fabricantes de siempre', 'Los de coches eléctricos', { golpes: [['s:automovil', .05, .6], ['v:TSLA', -.03, .4], ['t:litio', -.06, .5]] }),
  L('capitales', 'ue', 'Un solo mercado de capitales', 'Invertir en otro país europeo, tan fácil como en el tuyo.', '', '', 'Gestoras y empresas que buscan dinero', 'Los bancos pequeños', { golpes: [['z:EU', .02, .6]], sector: { finanzas: 1.06 } }),
  L('arancel', 'eeuu', 'Aranceles a los productos europeos', 'Un 15 % a casi todo lo que llega de Europa.', 'cierra', 'abre', 'Algunas fábricas americanas', 'Coches, vino, moda y acero europeos', { golpes: [['z:EU', -.05, .5], ['z:ES', -.035, .5], ['s:automovil', -.07, .5], ['s:lujo', -.05, .5], ['v:ACX', -.06, .5]], sector: { online: .97 } }, [300, 900]),
  L('acuerdo', 'eeuu', 'Acuerdo comercial con Europa', 'Se retira la mayor parte de los aranceles.', 'abre', 'cierra', 'Quien exporta', 'Quien vivía protegido', { golpes: [['z:EU', .04, .6], ['z:ES', .025, .6], ['s:automovil', .05, .5], ['s:lujo', .04, .5]], sector: { online: 1.03 } }, [700, 1500]),
  L('fiscaleeuu', 'eeuu', 'Gran bajada de impuestos en Estados Unidos', 'Las empresas pagarán cuatro puntos menos.', 'cierra', 'abre', 'La bolsa americana', 'Su deuda', { golpes: [['z:US', .055, .6], ['prima', .05]] }),
  L('anticompra', 'eeuu', 'Washington va contra los gigantes de internet', 'Podrían obligar a partir dos de las mayores.', 'abre', '', 'Sus competidores', 'Las grandes tecnológicas', { golpes: [['v:GOOGL', -.09, .5], ['v:META', -.07, .5], ['v:AMZN', -.05, .5], ['s:tecnologia', -.02, .4]] }),
]
export const ley = (id: string) => LEYES.find(l => l.id === id)!
/** Formas legales de hacerse oír. p: cuánto mueve la votación · red: contactos que hacen falta */
export interface Via { id: string; n: string; x: string; e: number; p: number; red: number; pres: number }
export const VIAS: Via[] = [
  { id: 'alega', n: 'Presentar alegaciones', x: 'Quince páginas bien escritas. Alguien las lee.', e: 1800, p: .02, red: 0, pres: 0 },
  { id: 'informe', n: 'Encargar un informe a una universidad', x: 'Con números y firma. Sale en los periódicos.', e: 14000, p: .045, red: 12, pres: .5 },
  { id: 'patronal', n: 'Moverlo desde la patronal', x: 'No vas solo: van trescientas empresas.', e: 32000, p: .075, red: 34, pres: .5 },
  { id: 'publicos', n: 'Contratar a un equipo de asuntos públicos', x: 'Reuniones registradas y transparentes con todos los grupos.', e: 95000, p: .11, red: 48, pres: -.5 },
  { id: 'campana', n: 'Campaña en prensa y televisión', x: 'Toda la ciudad sabrá lo que piensas. No a todos les gustará.', e: 380000, p: .15, red: 55, pres: -2.5 },
]
