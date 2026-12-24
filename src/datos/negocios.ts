// Los negocios que puedes montar, con lo que cuesta abrirlos de verdad y las cifras con las que funcionan.
import { FINANZAS, GIGANTES } from './gigantes.ts'
import { LOCALES_CALLE, MARCAS_MAS, SERVICIOS_MAS, TECNO_MAS } from './negocios-mas.ts'
export type Modelo = 'producto' | 'saas' | 'servicios' | 'inmo' | 'fondo' | 'participada' | 'local' | 'industria'
export type Sector = 'online' | 'tecnologia' | 'construccion' | 'finanzas' | 'hosteleria' | 'cercania' | 'profesional' | 'industria'
export interface Partida { n: string; e: number }
export interface Negocio {
  id: string; n: string; sector: Sector; modelo: Modelo; frase: string; duro: string
  abrir: Partida[]; soloSL?: boolean; dias: number; perfil: 'creativo' | 'tecnico' | 'obra' | 'ejecutivo'
  hab: 'ventas' | 'tecnica' | 'obra' | 'finanzas' | 'gestion'; x: any
  rivales: [nombre: string, real: boolean, peso: number, precio: number, calidad: number][]
  /** Cómo se empieza sin dinero y lo que se paga después, cuando ya hace falta. */
  cero?: { como: string; pega: string; luego: [cuando: string, cuanto: string][] }; soloCero?: boolean
}
export const SECTORES: Record<Sector, { n: string; frase: string }> = {
  hosteleria: { n: 'Restauración y hoteles', frase: 'Mucho trabajo, clientes desde el primer día y márgenes del 10 %.' },
  cercania: { n: 'Tiendas, salud y deporte', frase: 'Un local, un barrio y gente que vuelve si la tratas bien.' },
  profesional: { n: 'Servicios para otros', frase: 'Vendes tus horas y las de tu equipo. Se empieza con muy poco.' },
  online: { n: 'Marcas y comercio online', frase: 'Producto propio, publicidad y márgenes finos.' },
  tecnologia: { n: 'Tecnología y startups', frase: 'Meses sin ingresar nada a cambio de poder crecer rápido.' },
  construccion: { n: 'Construcción e inmobiliario', frase: 'Mucho dinero por operación y meses hasta cobrar.' },
  finanzas: { n: 'Finanzas e inversión', frase: 'El dinero de otros, con licencia y reputación.' },
  industria: { n: 'Grandes industrias', frase: 'Aviones, cohetes, bancos. Decenas de millones y años hasta ganar dinero.' },
}
const SL: Partida = { n: 'Constituir la SL: notaría, registro y gestoría', e: 850 }
const TIENDA: [string, string][] = [['Tienda online los tres primeros meses', '1 € al mes'], ['Tienda online después', '33 € al mes'], ['Autónomos, desde la primera venta', '80 € al mes el primer año'], ['Cada pedido', 'lo cobras antes de pagarlo']]
const NUBE: [string, string][] = [['Servidores hasta los primeros 50 clientes', '0 €'], ['Autónomos, desde el primer cobro', '80 € al mes el primer año'], ['Pasar a SL si entra un inversor', '350 €, una vez']]
const BASE: Negocio[] = [
  { id: 'dropship', n: 'Tienda sin stock (dropshipping)', sector: 'online', modelo: 'producto', perfil: 'creativo', hab: 'ventas', dias: 1, soloCero: true,
    frase: 'Vendes productos que envía el proveedor. Tú pones la tienda y los clientes.', duro: 'Nadie te conoce, el producto lo vende también el de al lado y un anuncio malo se come el margen de diez pedidos.', abrir: [],
    cero: { como: 'Montas la tienda con tu ordenador, eliges producto y lo das a conocer con vídeos. Cuando alguien compra, el proveedor lo envía a su casa.', pega: 'Margen fino, envíos de una semana y ninguna marca detrás.', luego: TIENDA },
    x: { pvp: 32, uds: 1.25, coste: { china: 7.4, portugal: 13.5, local: 16.5, bajo: 11.4 }, cvr: .0165, cpc: .62, devol: .11, envio: 3.4, repite: .012, satura: 110, tam: 1.15, iva: .21, ini: 0, est: [.95, .95, .95, .95, 1, .95, .95, .85, .95, 1.05, 1.5, 1.35] },
    rivales: [['Temu', true, 30, .4, 28], ['AliExpress', true, 24, .45, 32], ['Amazon', true, 36, .8, 62], ['Miravia', true, 10, .75, 46], ['Tot a Casa', false, 4, 1, 42]] },
  { id: 'moda', n: 'Marca de ropa', sector: 'online', cero: { como: 'Diseñas en tu ordenador y un taller estampa y envía cada prenda cuando alguien la compra.', pega: 'Cada prenda te cuesta un 50 % más que fabricando y tarda una semana en llegar.', luego: TIENDA }, modelo: 'producto', perfil: 'creativo', hab: 'ventas', dias: 21,
    frase: 'Diseñas, fabricas y vendes ropa por internet.', duro: 'Un 27 % de los pedidos vuelve y el primer cliente suele costar más de lo que deja.',
    abrir: [SL, { n: 'Web y pasarela de pago', e: 700 }, { n: 'Diseño, patrones y muestras', e: 1400 }, { n: 'Primera producción, con IVA', e: 4905 }, { n: 'Fotos y lanzamiento', e: 900 }, { n: 'Colchón para los primeros anuncios', e: 900 }],
    x: { pvp: 45, uds: 1.4, coste: { china: 8.2, portugal: 13.5, local: 18, bajo: 20.5 }, cvr: .0195, cpc: .55, devol: .27, envio: 4.9, repite: .05, satura: 90, tam: 1.15, iva: .21, ini: 300, est: [1.05, .8, .9, .95, 1, .95, .95, .75, .95, 1.05, 1.45, 1.4] },
    rivales: [['Zara', true, 34, .85, 55], ['Mango', true, 18, 1.05, 60], ['Shein', true, 24, .4, 25], ['Scalpers', true, 9, 1.6, 66], ['Nua Studio', false, 4, 1.1, 58], ['Barri Gòtic Wear', false, 3, .95, 48]] },
  { id: 'cosmetica', n: 'Marca de cosmética', sector: 'online', cero: { como: 'Un laboratorio con fórmulas ya registradas pone tu etiqueta y envía cada pedido.', pega: 'La fórmula no es tuya: otras marcas venden la misma crema.', luego: TIENDA }, modelo: 'producto', perfil: 'creativo', hab: 'ventas', dias: 45,
    frase: 'Cremas y cuidado de la piel con tu marca, fabricadas por un laboratorio.', duro: 'Registro sanitario, laboratorio con pedido mínimo y mucha competencia en anuncios.',
    abrir: [SL, { n: 'Fórmula, seguridad y registro CPNP', e: 3200 }, { n: 'Web y pasarela de pago', e: 700 }, { n: 'Primera producción, con IVA', e: 6295 }, { n: 'Envase, fotos y lanzamiento', e: 1900 }, { n: 'Colchón para los primeros anuncios', e: 900 }],
    x: { pvp: 29, uds: 1.6, coste: { china: 4.1, portugal: 6.5, local: 7.8, bajo: 12.2 }, cvr: .0205, cpc: .78, devol: .05, envio: 4.9, repite: .05, satura: 68, tam: 1, iva: .21, ini: 800, est: [.95, .95, .95, 1, 1.1, 1.05, .95, .8, .95, 1, 1.35, 1.35] },
    rivales: [["L'Oréal", true, 30, .9, 62], ['Puig', true, 18, 1.5, 70], ['Freshly Cosmetics', true, 14, 1.1, 68], ['The Ordinary', true, 16, .5, 66], ['Pell Clara', false, 4, 1, 55]] },
  { id: 'hogar', n: 'Marca de hogar y decoración', sector: 'online', cero: { como: 'Eliges piezas de talleres que envían directamente a la casa del cliente.', pega: 'Dependes de lo que tengan los talleres y el envío es caro.', luego: TIENDA }, modelo: 'producto', perfil: 'creativo', hab: 'ventas', dias: 21,
    frase: 'Lámparas, textiles y muebles pequeños vendidos por internet.', duro: 'Pedidos grandes pero poco frecuentes, y envíos caros.',
    abrir: [SL, { n: 'Web y pasarela de pago', e: 700 }, { n: 'Diseño y prototipos', e: 1600 }, { n: 'Primera producción, con IVA', e: 6450 }, { n: 'Fotos y lanzamiento', e: 1100 }, { n: 'Colchón para los primeros anuncios', e: 900 }],
    x: { pvp: 69, uds: 1.3, coste: { china: 17, portugal: 26, local: 33, bajo: 35 }, cvr: .0145, cpc: .48, devol: .09, envio: 8.9, repite: .022, satura: 85, tam: .95, iva: .21, ini: 205, est: [1.05, .95, 1, 1, 1, .9, .85, .75, 1, 1.05, 1.35, 1.3] },
    rivales: [['IKEA', true, 40, .55, 55], ['Zara Home', true, 18, 1, 62], ['Kave Home', true, 14, 1.3, 70], ['Westwing', true, 9, 1.4, 64], ['Taller Raval', false, 3, 1.1, 60]] },
  { id: 'nutricion', n: 'Nutrición deportiva', sector: 'online', cero: { como: 'Un fabricante con registro sanitario envasa con tu marca y envía cada bote.', pega: 'Los grandes venden más barato de lo que a ti te cuesta.', luego: TIENDA }, modelo: 'producto', perfil: 'creativo', hab: 'ventas', dias: 40,
    frase: 'Proteína y suplementos con marca propia.', duro: 'El cliente repite mucho, pero los grandes pueden vender más barato que tú.',
    abrir: [SL, { n: 'Registro sanitario y etiquetado', e: 1300 }, { n: 'Web y pasarela de pago', e: 700 }, { n: 'Primera producción, con IVA', e: 8595 }, { n: 'Lanzamiento', e: 1200 }, { n: 'Colchón para los primeros anuncios', e: 900 }],
    x: { pvp: 36, uds: 1.5, coste: { china: 10, portugal: 14.2, local: 16, bajo: 19.6 }, cvr: .0205, cpc: .78, devol: .03, envio: 5.4, repite: .078, satura: 75, tam: .9, iva: .10, ini: 500, est: [1.3, 1.1, 1.05, 1.05, 1.1, 1, .85, .75, 1.05, 1, 1, .8] },
    rivales: [['HSN', true, 26, .85, 66], ['MyProtein', true, 28, .75, 55], ['Prozis', true, 20, .8, 58], ['Amix', true, 8, 1.1, 60], ['Força Nutrició', false, 3, 1, 52]] },
  { id: 'saaspyme', n: 'Software para pymes', sector: 'tecnologia', cero: { como: 'Lo programas tú con tu ordenador y herramientas gratuitas, y sales con una primera versión pequeña.', pega: 'Avanzas en tus ratos libres y la primera versión sale justa.', luego: NUBE }, modelo: 'saas', perfil: 'tecnico', hab: 'tecnica', dias: 14,
    frase: 'Un programa por suscripción para empresas pequeñas.', duro: 'Unos siete meses de desarrollo antes de cobrar el primer euro.',
    abrir: [SL, { n: 'Equipos y herramientas', e: 2400 }, { n: 'Servidores y licencias, primer año', e: 1300 }, { n: 'Marca, dominio y contratos legales', e: 1500 }, { n: 'Colchón mínimo hasta lanzar', e: 6000 }],
    x: { precio: 39, mvp: 6.5, cpl: 3.1, conv: .0078, churn: .035, margen: .78, satura: 60, viral: .005, techo: 42000, mult: 4.2, ventas: 1.15 },
    rivales: [['Holded', true, 26, 1.1, 74], ['Sage', true, 30, 1.6, 62], ['Quipu', true, 12, .8, 64], ['Factorial', true, 20, 1.5, 76], ['Tramit', false, 4, .7, 45]] },
  { id: 'app', n: 'Aplicación de suscripción', sector: 'tecnologia', cero: { como: 'La haces tú con tu ordenador y la publicas. Una primera versión sencilla basta para saber si gusta.', pega: 'Sin dinero para anuncios, los primeros usuarios llegan de uno en uno.', luego: [['Publicar en App Store y Google Play', '99 € al año y 22 € una vez'], ...NUBE] }, modelo: 'saas', perfil: 'tecnico', hab: 'tecnica', dias: 14,
    frase: 'Una app para el móvil con suscripción mensual.', duro: 'Millones de apps, usuarios que se van pronto y un 15 % para la tienda de aplicaciones.',
    abrir: [SL, { n: 'Equipos y herramientas', e: 2400 }, { n: 'Cuentas de desarrollador y servidores', e: 700 }, { n: 'Marca y diseño', e: 1500 }, { n: 'Colchón mínimo hasta lanzar', e: 4500 }],
    x: { precio: 6.99, mvp: 4.5, cpl: 1.45, conv: .036, churn: .088, margen: .7, satura: 120, viral: .03, techo: 260000, mult: 2.6, ventas: 0 },
    rivales: [['Calm', true, 20, 1.3, 74], ['Strava', true, 28, 1.2, 80], ['Freeletics', true, 16, 1.4, 70], ['Glovo Pro', true, 14, .9, 60], ['Rutina', false, 5, .6, 50]] },
  { id: 'ia', n: 'Inteligencia artificial para empresas', sector: 'tecnologia', cero: { como: 'Usas modelos que ya existen y pagas solo lo que consume cada cliente.', pega: 'Sin equipo ni referencias, cuesta que una empresa te abra la puerta.', luego: NUBE }, modelo: 'saas', perfil: 'tecnico', hab: 'tecnica', dias: 14,
    frase: 'Automatizas tareas de empresas con IA.', duro: 'Ventas lentas, costes de computación altos y gigantes que pueden copiarte gratis.',
    abrir: [SL, { n: 'Equipos', e: 3600 }, { n: 'Computación y modelos, primeros meses', e: 5200 }, { n: 'Marca, contratos y protección de datos', e: 3000 }, { n: 'Colchón mínimo hasta lanzar', e: 12000 }],
    x: { precio: 260, mvp: 8.5, cpl: 9.5, conv: .0031, churn: .028, margen: .6, satura: 80, viral: .003, techo: 3800, mult: 5.2, ventas: .5 },
    rivales: [['Microsoft Copilot', true, 38, .5, 72], ['OpenAI', true, 32, .6, 84], ['Salesforce', true, 18, 1.8, 74], ['Automatia', false, 4, .8, 50], ['Neurona Labs', false, 4, 1, 60]] },
  { id: 'agencia', n: 'Agencia de marketing', sector: 'tecnologia', cero: { como: 'Con tu ordenador y tu teléfono. El primer cliente suele ser alguien que ya conoces.', pega: 'Sin portafolio empiezas cobrando poco.', luego: [['Autónomos, desde la primera factura', '80 € al mes el primer año'], ['Programas y web', '20 € al mes']] }, modelo: 'servicios', perfil: 'creativo', hab: 'ventas', dias: 5,
    frase: 'Llevas la publicidad y las redes de otras empresas.', duro: 'Es barato empezar, por eso empieza todo el mundo. Cobras de media a los 78 días.',
    abrir: [{ n: 'Ordenador y programas', e: 1500 }, { n: 'Web y portafolio', e: 350 }, { n: 'Gestoría y seguro, primer año', e: 950 }, { n: 'Colchón para el primer mes', e: 600 }],
    x: { valor: 3600, hora: 44, util: 25, mat: .06, adel: .2, leads: 3.1, puesto: 'marketing', sueldo: 27500, riesgo: .1, cobro: 62 },
    rivales: [['Ogilvy Barcelona', true, 22, 2.1, 80], ['Good Rebels', true, 10, 1.6, 74], ['Freelances', true, 38, .65, 45], ['Clic & Punt', false, 8, 1, 55]] },
  { id: 'consultora', n: 'Desarrollo de software a medida', sector: 'tecnologia', cero: { como: 'Programas para otros con tu ordenador. Cobras un tercio por adelantado.', pega: 'Sin referencias, los primeros proyectos son pequeños y baratos.', luego: [['Autónomos, desde la primera factura', '80 € al mes el primer año'], ['Programas y web', '20 € al mes']] }, modelo: 'servicios', perfil: 'tecnico', hab: 'tecnica', dias: 5,
    frase: 'Programas para otras empresas y cobras por proyecto.', duro: 'Los retrasos los pagas tú y encontrar programadores buenos es difícil.',
    abrir: [{ n: 'Ordenador y programas', e: 2400 }, { n: 'Web y portafolio', e: 350 }, { n: 'Gestoría y seguro de responsabilidad', e: 1400 }, { n: 'Colchón para el primer mes', e: 600 }],
    x: { valor: 13500, hora: 52, util: 25, mat: .03, adel: .3, leads: .78, puesto: 'programador', sueldo: 35200, riesgo: .2, cobro: 60 },
    rivales: [['Accenture', true, 24, 1.9, 76], ['NTT Data', true, 22, 1.6, 70], ['Estudios offshore', true, 26, .55, 46], ['Codi Obert', false, 7, 1, 62]] },
  { id: 'reformas', n: 'Empresa de reformas', sector: 'construccion', modelo: 'servicios', perfil: 'obra', hab: 'obra', dias: 10,
    frase: 'Reformas pisos y locales con tu cuadrilla.', duro: 'Compras material antes de cobrar, y una obra que se tuerce se come tres que salieron bien.',
    abrir: [SL, { n: 'Furgoneta de segunda mano', e: 7800 }, { n: 'Herramienta y andamio', e: 4300 }, { n: 'Seguro de responsabilidad civil y REA', e: 1450 }, { n: 'Material de la primera obra', e: 4500 }],
    x: { valor: 14500, hora: 38, util: 31, mat: .38, adel: .4, leads: 3.6, puesto: 'oficial', sueldo: 26800, riesgo: .3, cobro: 34 },
    rivales: [['Leroy Merlin', true, 20, 1.05, 58], ['Obramat y autónomos', true, 36, .75, 48], ['Grup Reformes BCN', false, 14, 1.2, 68], ['Paletes Units', false, 9, .85, 50]] },
  { id: 'alquiler', n: 'Comprar pisos y alquilarlos', sector: 'construccion', modelo: 'inmo', perfil: 'obra', hab: 'finanzas', dias: 15,
    frase: 'Compras viviendas con hipoteca y vives de las rentas.', duro: 'Necesitas la entrada más un 12 % de impuestos y gastos, y el alquiler está topado.',
    abrir: [SL, { n: 'Entrada del 35 % de un piso pequeño en Nou Barris', e: 45000 }, { n: 'Impuesto de transmisiones, notaría y registro', e: 14500 }, { n: 'Puesta a punto para alquilar', e: 6000 }],
    x: {}, rivales: [['Blackstone', true, 26, 1, 70], ['CaixaBank (Building Center)', true, 22, 1, 60], ['Particulares', true, 40, .97, 50], ['Family offices', true, 12, 1.05, 75]] },
  { id: 'flip', n: 'Comprar, reformar y vender', sector: 'construccion', modelo: 'inmo', perfil: 'obra', hab: 'obra', dias: 15,
    frase: 'Buscas pisos en mal estado, los arreglas y los vendes más caros.', duro: 'Entre impuestos, obra y comisión, necesitas comprar muy por debajo de mercado.',
    abrir: [SL, { n: 'Entrada del 40 % de un piso para reformar', e: 60000 }, { n: 'Impuesto de transmisiones, notaría y registro', e: 17500 }, { n: 'Reforma integral de 55 m²', e: 57700 }],
    x: {}, rivales: [['Housell', true, 14, 1, 55], ['Tiko', true, 16, .95, 50], ['Inversores particulares', true, 44, .97, 55], ['Estudi Reforma Plus', false, 10, 1.05, 72]] },
  { id: 'promotora', n: 'Promotora de obra nueva', sector: 'construccion', modelo: 'inmo', perfil: 'ejecutivo', hab: 'finanzas', dias: 30,
    frase: 'Compras un solar, construyes un edificio y vendes los pisos.', duro: 'Tres años por promoción, y el banco no presta sin la mitad de los pisos vendidos sobre plano.',
    abrir: [SL, { n: 'Solar pequeño en un distrito asequible', e: 780000 }, { n: 'Impuestos y gastos de compra', e: 86000 }, { n: 'Proyecto, licencia y tasas', e: 135000 }, { n: 'Comercialización y estructura, un año', e: 95000 }], soloSL: true,
    x: {}, rivales: [['Aedas Homes', true, 24, 1.1, 74], ['Neinor Homes', true, 28, 1.05, 72], ['Metrovacesa', true, 24, 1.05, 70], ['Corp', true, 12, 1.2, 80]] },
  { id: 'gestora', n: 'Gestora de fondos', sector: 'finanzas', modelo: 'fondo', perfil: 'ejecutivo', hab: 'finanzas', dias: 200,
    frase: 'Inviertes el dinero de tus clientes y cobras comisión.', duro: 'Capital de 125.000 €, permiso de la CNMV y nadie te confía dinero sin historial.',
    abrir: [SL, { n: 'Capital mínimo de una gestora', e: 125000 }, { n: 'Abogados y expediente de la CNMV', e: 38000 }, { n: 'Compliance, auditoría y sistemas, primer año', e: 46000 }], soloSL: true,
    x: { gestion: .0135, exito: .09 }, rivales: [['Cobas', true, 20, 1.3, 74], ['Magallanes', true, 22, 1.2, 82], ['azValor', true, 18, 1.3, 78], ['Indexa Capital', true, 30, .3, 84], ['CaixaBank AM', true, 40, 1.1, 60]] },
]
export const NEGOCIOS: Negocio[] = [...BASE, ...LOCALES_CALLE, ...SERVICIOS_MAS, ...MARCAS_MAS, ...TECNO_MAS, ...FINANZAS, ...GIGANTES]
export const negocio = (id: string) => NEGOCIOS.find(n => n.id === id)!
export const costeAbrir = (n: Negocio) => n.abrir.reduce((a, p) => a + p.e, 0)
export const PUESTOS: Record<string, { n: string; sueldo: number; ss?: 'obra' }> = {
  programador: { n: 'Programación', sueldo: 35200 }, marketing: { n: 'Marketing', sueldo: 27500 }, comercial: { n: 'Comercial', sueldo: 29500 },
  soporte: { n: 'Atención al cliente', sueldo: 21500 }, almacen: { n: 'Almacén y envíos', sueldo: 20200 }, oficial: { n: 'Oficial de obra', sueldo: 26800, ss: 'obra' },
  sala: { n: 'Barra y sala', sueldo: 20400 }, cocina: { n: 'Cocina', sueldo: 23800 }, estetica: { n: 'Peluquería y estética', sueldo: 20800 }, sanitario: { n: 'Personal sanitario', sueldo: 31500 }, recepcion: { n: 'Recepción', sueldo: 19800 },
  monitor: { n: 'Entrenadores', sueldo: 20400 }, profesor: { n: 'Profesorado', sueldo: 21800 }, tienda: { n: 'Dependientes', sueldo: 19600 }, limpieza: { n: 'Limpieza', sueldo: 18900 }, encargado: { n: 'Encargado de local', sueldo: 27800 },
  asesor: { n: 'Asesoría', sueldo: 27800 }, arquitecto: { n: 'Arquitectura', sueldo: 31500 }, instalador: { n: 'Instalaciones', sueldo: 27500, ss: 'obra' }, creativo: { n: 'Creación audiovisual', sueldo: 26500 },
  analista: { n: 'Análisis de inversiones', sueldo: 42000 }, compliance: { n: 'Cumplimiento normativo', sueldo: 46000 }, director: { n: 'Dirección general', sueldo: 62000 },
  financiero: { n: 'Finanzas y contabilidad', sueldo: 33500 }, rrhh: { n: 'Recursos humanos', sueldo: 30500 }, abogado: { n: 'Asesoría jurídica', sueldo: 38500 }, disenador: { n: 'Diseño y producto', sueldo: 33000 }, gestor: { n: 'Gestión de inmuebles', sueldo: 31500 },
  piloto: { n: 'Pilotos', sueldo: 78000 }, tripulacion: { n: 'Tripulación de cabina', sueldo: 25500 }, tecnico: { n: 'Mantenimiento técnico', sueldo: 31500 }, operario: { n: 'Producción', sueldo: 25200 }, ingeniero: { n: 'Ingeniería', sueldo: 44500 }, cientifico: { n: 'Investigación', sueldo: 41500 },
  marino: { n: 'Tripulación de barco', sueldo: 36000 }, futbolista: { n: 'Plantilla profesional', sueldo: 2.7e6 }, economista: { n: 'Estudios y estrategia', sueldo: 46000 },
}
