// Lo que una empresa puede sacar nuevo: productos, líneas, áreas de actividad y programas de investigación.
import type { Mod } from './planes.ts'
import { negocio, type Sector } from './negocios.ts'
export type Tipo = 'producto' | 'linea' | 'area'
/** Lo que se puede lanzar. riesgo: de 0 a 1 · margen: lo que queda de cada euro vendido antes de pagar al equipo · dias: preparación · vida: meses hasta que pasa de moda */
export interface Lanza { id: string; t: Tipo; n: string; x: string; ic: string; riesgo: number; margen: number; dias: number; vida?: number; /** Productos y líneas: ventas que puede sumar y lo que cuesta, en veces lo que ya vende la empresa */ tam?: number; k?: number; min: number; /** Áreas: ventas al año por cada euro puesto, techo del mercado y parte del dinero que se queda en edificios o máquinas */ rot?: number; tope?: number; activo?: number; /** Le va mejor a quien ya está cerca */ cerca?: Sector[]; marca?: number; caro?: boolean }
/* ---------- productos y líneas, negocio a negocio ---------- */
/** Tres productos (seguro, normal y atrevido) y dos líneas, con un punto entre nombre y nombre. */
const C: Record<string, string> = {
  dropship: 'Lote de los tres más vendidos|Artículo del verano|Aparato que nadie vende aún|Línea para el hogar|Línea para niños',
  moda: 'Camiseta gruesa en ocho colores|Vaquero de corte recto|Colección con un artista|Línea de zapatos|Línea de niños',
  cosmetica: 'Formato de viaje|Sérum de noche|Tratamiento con receta propia|Línea para hombres|Línea de perfumes',
  hogar: 'Juego de sábanas|Lámpara de mesa|Sofá que llega en una caja|Línea de cocina|Línea de exterior',
  nutricion: 'Sabor nuevo|Barrita de proteína|Bebida lista para tomar|Línea para mujeres|Línea de descanso y salud',
  saaspyme: 'Módulo de facturas|App para el móvil|Asistente que trabaja solo|Versión para restaurantes|Versión para grandes empresas',
  app: 'Modo sin conexión|Plan familiar|Entrenador con inteligencia artificial|Versión para niños|Versión para empresas',
  ia: 'Resumen de reuniones|Asistente de atención al cliente|Agente que hace gestiones|Modelos para hospitales|Modelos para bancos',
  agencia: 'Paquete de redes sociales|Campañas con creadores|Marca completa en treinta días|Departamento de vídeo|Departamento de datos',
  consultora: 'Mantenimiento mensual|Webs en dos semanas|Producto a medida con inteligencia artificial|Equipo de aplicaciones móviles|Equipo de la nube',
  reformas: 'Baño en una semana|Cocina llave en mano|Casa que se maneja con el móvil|Rehabilitar edificios enteros|Reformar locales y oficinas',
  alquiler: 'Pisos amueblados por meses|Habitaciones para estudiantes|Edificio con servicios|Alquiler de oficinas|Alquiler de trasteros',
  flip: 'Reforma rápida de estudios|Pisos de diseño|Casas antiguas con jardín|Locales convertidos en vivienda|Edificios pequeños enteros',
  promotora: 'Pisos de dos habitaciones|Casas con energía propia|Torre con servicios de hotel|Vivienda en alquiler|Residencias de estudiantes',
  gestora: 'Fondo conservador|Fondo de pequeñas empresas|Fondo de inteligencia artificial|Carteras para grandes patrimonios|Planes de pensiones',
  pe: 'Fondo de deuda para empresas|Fondo de empresas familiares|Fondo para comprar en Europa|Equipo de infraestructuras|Equipo de crédito privado',
  vc: 'Fondo para empezar desde cero|Fondo de salud|Fondo de ciencia profunda|Aceleradora de empresas|Fondo para la segunda ronda',
  hf: 'Estrategia de bajo riesgo|Estrategia de materias primas|Estrategia con inteligencia artificial|Cuentas para instituciones|Operar para otros fondos',
  cafeteria: 'Desayuno completo|Cafés fríos de temporada|Café con origen propio|Tostador y venta de grano|Repostería para otros locales',
  restaurante: 'Menú de mediodía|Carta de temporada|Menú degustación|Catering para empresas|Platos listos para casa',
  burger: 'Menú para niños|Hamburguesa del mes|Hamburguesa sin carne propia|Salsas para el supermercado|Camión para festivales',
  cocinaf: 'Menú semanal|Marca de ensaladas|Marca de cocina coreana|Comedores de empresa|Cajas para cocinar en casa',
  panaderia: 'Pan sin gluten|Bollería de temporada|Panettone de premio|Venta a restaurantes|Línea de tartas por encargo',
  cocteleria: 'Cócteles sin alcohol|Carta de autor|Experiencia con reserva y espectáculo|Cócteles embotellados|Eventos privados',
  heladeria: 'Sabores de temporada|Tarta helada|Helado que no engorda|Tarrinas para supermercados|Carritos para bodas',
  foodtruck: 'Plato nuevo|Menú de festival|Segundo camión temático|Eventos de empresa|Salsa propia embotellada',
  peluqueria: 'Bono de cinco cortes|Tratamiento de color|Trasplante y salud capilar|Productos para el pelo|Servicio de novias',
  estetica: 'Bono de limpieza facial|Láser de última generación|Programa antiedad completo|Cosmética propia|Medicina estética para hombres',
  dental: 'Blanqueamiento|Alineadores invisibles|Sonrisa nueva en un día|Área de implantes|Clínica para niños',
  fisio: 'Bono mensual|Readaptación deportiva|Recuperación con robots|Servicio a empresas|Pilates y prevención',
  veterinaria: 'Plan de salud anual|Peluquería canina|Cirugía avanzada|Tienda y pienso propio|Urgencias a domicilio',
  gimnasio: 'Clases al aire libre|Entrenamiento en grupos pequeños|Programa de doce semanas|Clases por internet|Nutrición y salud',
  padel: 'Clases para empezar|Liga del club|Torneo con premios|Tienda de material|Escuela para niños',
  academia: 'Curso intensivo de verano|Preparar exámenes oficiales|Aprender con realidad virtual|Clases en empresas|Clases por internet',
  guarderia: 'Horario ampliado|Talleres de tarde|Método propio con certificado|Campamentos|Escuela para familias',
  ropabarrio: 'Básicos de la casa|Colección de temporada|Colección con una diseñadora local|Venta por internet|Complementos y zapatos',
  colmado: 'Comida preparada|Marca propia de despensa|Productos de payés en exclusiva|Reparto a domicilio|Venta a restaurantes',
  lavanderia: 'Planchado|Recogida en casa|Taquillas en edificios|Servicio a hoteles|Tintorería delicada',
  hotel: 'Desayuno de autor|Escapadas con experiencia|Habitaciones de lujo|Bodas y eventos|Spa abierto a la ciudad',
  gestoria: 'Declaración en un día|Cuota fija para autónomos|Gestoría que se lleva desde el móvil|Departamento laboral|Departamento legal',
  arquitectura: 'Proyecto exprés de interiores|Casas prefabricadas|Casa que no gasta energía|Diseño de muebles|Hoteles y restaurantes',
  solar: 'Mantenimiento de placas|Batería para casa|Comunidad de energía del barrio|Cargadores de coche|Naves industriales',
  limpieza: 'Limpieza de cristales|Limpieza tras obras|Robots para grandes superficies|Hospitales y clínicas|Pisos turísticos',
  audiovisual: 'Vídeos cortos para redes|Vídeos con dron|Serie propia|Estudio de animación|Retransmisión en directo',
  eventos: 'Fiestas de empresa|Bodas pequeñas|Festival propio|Alquiler de decoración|Congresos',
  inmobiliaria: 'Fotos y visita virtual|Alquiler garantizado|Venta en treinta días|Pisos de lujo|Locales y oficinas',
  ciber: 'Revisión anual|Vigilancia las 24 horas|Respuesta a ataques|Formación para empleados|Seguridad en fábricas',
  correduria: 'Seguro de hogar mejorado|Seguro para autónomos|Seguro contra ciberataques|Seguros de grandes flotas|Salud para empresas',
  consejo: 'Diagnóstico en una semana|Plan de ventas|Programa de transformación completo|Equipo de sostenibilidad|Equipo para empresas familiares',
  joyeria: 'Pendientes de diario|Alianzas a medida|Alta joyería por encargo|Línea de relojes|Línea de hombre',
  gafas: 'Modelo clásico en más colores|Gafas para el ordenador|Gafas inteligentes|Gafas graduadas|Gafas de esquí y deporte',
  cafe: 'Descafeinado bueno|Cápsulas compostables|Lote de subasta|Máquinas y molinos|Café para oficinas',
  vinos: 'Caja para empezar|Vino propio de la casa|Parcela con nombre|Aceites y conservas|Catas y viajes',
  mascotas: 'Premios naturales|Dieta para gatos|Menú según análisis|Accesorios|Seguro y salud',
  deporte: 'Calcetines técnicos|Malla que no se mueve|Zapatilla propia|Línea de montaña|Ropa para clubes',
  juego: 'Contenido nuevo para el juego|Segunda parte|Mundo abierto propio|Juegos para el móvil|Figuras, ropa y cómics',
  cursos: 'Curso corto|Programa de tres meses|Título con universidad|Escuela para empresas|Libros y materiales',
  marketplace: 'Envío incluido|Pago protegido|Venta con un clic y cámara|Compra entre empresas|Publicidad para vendedores',
  fintech: 'Cuenta para jóvenes|Tarjeta con devolución|Inversión desde un euro|Cobros para comercios|Préstamos a empresas',
  saluddig: 'Recordatorio de medicación|Consulta por vídeo|Diagnóstico con inteligencia artificial|Versión para hospitales|Bienestar para empresas',
  aerolinea: 'Tarifa con maleta|Asientos más anchos|Vuelos directos a Asia|Aviones de carga|Mantenimiento para otras aerolíneas',
  hoteles: 'Tarifa para trabajar a distancia|Hoteles solo para adultos|Resort con todo incluido de lujo|Apartamentos con servicio|Gestionar hoteles de otros',
  super: 'Marca blanca más barata|Platos preparados|Supermercado sin cajas|Farmacia y belleza|Reparto en quince minutos',
  coches: 'Acabado deportivo|Utilitario eléctrico|Coche que conduce solo|Furgonetas|Baterías para otras marcas',
  chips: 'Versión más barata|Chip para coches|Chip de inteligencia artificial|Fabricar para otras marcas|Sensores médicos',
  farma: 'Genérico|Vacuna combinada|Terapia para el cáncer|Salud animal|Productos sin receta',
  cohetes: 'Lanzamientos compartidos|Satélites pequeños|Cápsula para personas|Internet desde el espacio|Defensa y vigilancia',
  energia: 'Tarifa plana|Baterías para edificios|Hidrógeno verde|Cargadores en carretera|Energía para fábricas',
  banco: 'Cuenta sin comisiones|Hipoteca digital|Banco privado con inteligencia artificial|Seguros|Banca para empresas',
  futbol: 'Segunda equipación|Museo y visitas|Documental propio|Equipo femenino|Escuelas por el mundo',
  cine: 'Segunda parte de un éxito|Serie para plataformas|Película con mundo propio|Animación|Parque y exposiciones',
  naviera: 'Reserva por internet|Barcos frigoríficos|Barcos sin emisiones|Cruceros pequeños|Terminales de puerto',
  labia: 'Versión rápida y barata|Modelo que ve y oye|Modelo que investiga solo|Centro de datos para otros|Robots',
  bebidas: 'Lata pequeña|Versión sin azúcar|Bebida con vitaminas|Aguas y zumos|Cerveza sin alcohol',
}
const GEN: Record<string, string> = { participada: 'Versión mejorada de lo de siempre|Producto para otro tipo de cliente|Algo que el sector no hace|Venta por internet|Servicio para empresas' }
/** Dibujo de cada modelo de negocio. */
const DIB: Record<string, string> = { producto: 'cajas', saas: 'codigo', servicios: 'maletin', local: 'cubiertos', industria: 'planta', fondo: 'inversiones', inmo: 'edificio', participada: 'cajas' }
const P3 = [{ tam: .14, k: .4, riesgo: .12, dias: 45, vida: 30, m: 0, x: 'Lo conocido, un poco mejor. Pocas sorpresas.' }, { tam: .3, k: 1, riesgo: .34, dias: 90, vida: 34, m: .02, x: 'Algo nuevo para gente que ya os conoce.' }, { tam: .7, k: 2.6, riesgo: .66, dias: 180, vida: 46, m: .06, x: 'Nadie lo hace. Puede cambiar la empresa o quedarse en nada.' }], L2 = [{ tam: .5, k: 2.2, riesgo: .32, dias: 150, m: 0, x: 'Otra familia entera, con su propio equipo.' }, { tam: .8, k: 3.6, riesgo: .46, dias: 210, m: .02, x: 'Otra clase de cliente. Más grande y más lenta.' }]
const MARG: Record<string, number> = { producto: .42, saas: .66, servicios: .36, local: .4, industria: .3, fondo: .62, inmo: .34, participada: .3 }, LENTO: Record<string, number> = { industria: 2.6, saas: 1.15, fondo: 1.3, inmo: 1.8 }
export function catalogo(neg: string, modelo: string): Lanza[] {
  const L = (C[neg] ?? GEN.participada).split('|'), mg = MARG[modelo] ?? .36, lento = LENTO[modelo] ?? 1, min = modelo === 'industria' ? 4e6 : modelo === 'fondo' ? 24000 : modelo === 'inmo' ? 30000 : modelo === 'saas' ? 5200 : 2600, ic = DIB[modelo] ?? 'cajas'
  return L.map((n, i): Lanza => { const p = i < 3 ? P3[i] : L2[i - 3], linea = i > 2; return { id: (linea ? 'l' : 'p') + i, t: linea ? 'linea' : 'producto', n, x: p.x, ic: linea ? 'columnas' : ic, riesgo: p.riesgo, margen: Math.min(.8, mg + p.m), dias: Math.round(p.dias * lento), ...(linea ? {} : { vida: (p as typeof P3[0]).vida * (modelo === 'industria' ? 2 : 1) }), tam: p.tam, k: p.k * (modelo === 'industria' ? 2.4 : modelo === 'saas' || modelo === 'fondo' ? 1.5 : 1), min: Math.round(min * [1, 2.4, 6, 4, 7][i]) } })
}
/** La idea la pones tú: se decide cuánto se arriesga. */
export const PROPIO: Record<Exclude<Tipo, 'area'>, Lanza> = {
  producto: { id: 'pp', t: 'producto', n: 'Tu propio producto', x: 'Escribe tú qué es.', ic: 'chispa', riesgo: .42, margen: .4, dias: 100, vida: 36, tam: .36, k: 1.5, min: 4000 },
  linea: { id: 'lp', t: 'linea', n: 'Tu propia línea', x: 'Escribe tú de qué va.', ic: 'chispa', riesgo: .42, margen: .4, dias: 180, tam: .65, k: 4, min: 14000 },
}
/* ---------- áreas nuevas ---------- */
const A = (id: string, ic: string, n: string, x: string, min: number, rot: number, margen: number, riesgo: number, dias: number, tope: number, cerca: Sector[], o: Partial<Lanza> = {}): Lanza => ({ id, t: 'area', n, x, ic, min, rot, margen, riesgo, dias, tope, cerca, ...o })
export const AREAS_N: Lanza[] = [
  A('asesorar', 'maletin', 'Asesorar a otras empresas', 'Vendéis lo que ya sabéis hacer. Se empieza con poco.', 12000, 1.9, .42, .3, 60, 6e7, ['profesional', 'tecnologia', 'finanzas']),
  A('escuela', 'pluma', 'Escuela propia', 'Cursos y títulos para gente de vuestro sector.', 25000, 1.2, .5, .34, 120, 5e7, ['profesional', 'tecnologia', 'cercania'], { marca: 3 }),
  A('medios', 'megafono', 'Revista, pódcast y canal', 'Gana poco, pero todo el mundo acaba conociendo vuestro nombre.', 18000, 1.05, .46, .45, 75, 8e7, ['online', 'tecnologia'], { marca: 10 }),
  A('software', 'codigo', 'Vender vuestro propio software', 'Lo que usáis dentro, para el resto del sector.', 60000, .85, .68, .56, 210, 9e8, ['tecnologia', 'finanzas', 'profesional']),
  A('cafes', 'cafe', 'Cafeterías con vuestra marca', 'Sitios donde estar, no solo comprar.', 90000, 1.3, .44, .4, 150, 2.5e8, ['hosteleria', 'cercania', 'online'], { activo: .4, marca: 5 }),
  A('ropa', 'camiseta', 'Ropa y complementos', 'Para quien quiere llevaros puestos.', 35000, 1.5, .46, .48, 110, 6e8, ['online', 'cercania'], { marca: 4 }),
  A('viajes', 'avion', 'Viajes y experiencias', 'Vende mucho y deja poco en cada venta.', 45000, 2.6, .3, .4, 120, 7e8, ['hosteleria', 'cercania', 'online']),
  A('reparto', 'furgon', 'Reparto y almacenes', 'Para vosotros y para otras tiendas.', 120000, 1.7, .32, .3, 160, 3e9, ['online', 'industria', 'cercania'], { activo: .45 }),
  A('alimentos', 'cesta', 'Alimentos con vuestra marca', 'En los supermercados, con márgenes finos.', 110000, 1.6, .36, .42, 190, 4e9, ['hosteleria', 'industria', 'online']),
  A('salud', 'corazon', 'Clínicas y salud', 'Cuesta abrir y luego la gente no se va.', 300000, .85, .48, .32, 300, 3e9, ['cercania', 'tecnologia'], { activo: .5 }),
  A('alquileres', 'edificio', 'Edificios en alquiler', 'Renta tranquila. El edificio sigue siendo vuestro.', 400000, .072, .8, .08, 120, 2e10, ['construccion', 'finanzas', 'hosteleria'], { activo: .97 }),
  A('prestar', 'hucha', 'Financiar a clientes y negocios', 'Cobráis intereses. Alguno no devolverá el dinero.', 500000, .13, .8, .3, 210, 8e9, ['finanzas', 'online'], { activo: .9 }),
  A('solar', 'sol', 'Parques solares', 'Se gana despacio durante treinta años.', 700000, .135, .82, .12, 360, 1.5e10, ['construccion', 'industria', 'profesional'], { activo: .92 }),
  A('cargadores', 'rayo', 'Puntos de recarga', 'Hoy sobran y dentro de unos años faltarán.', 450000, .36, .56, .4, 240, 6e9, ['construccion', 'industria', 'cercania'], { activo: .75 }),
  A('hoteles', 'llave', 'Hoteles', 'Barcelona se llena. Las licencias escasean.', 1.8e6, .3, .52, .3, 480, 9e9, ['hosteleria', 'construccion'], { activo: .85, marca: 4 }),
  A('datos', 'chip2', 'Centros de datos', 'La inteligencia artificial necesita sitio y electricidad.', 6e6, .38, .6, .34, 540, 3e10, ['tecnologia', 'industria'], { activo: .75 }),
  A('robots', 'martillo', 'Robots y automatización', 'Máquinas que trabajan en las fábricas de otros.', 2.5e6, .75, .52, .55, 540, 1.2e10, ['industria', 'tecnologia'], { activo: .3 }),
  A('biotec', 'gota', 'Biotecnología', 'Años sin ingresos. Si sale, es otra empresa.', 4e6, 1.1, .72, .82, 900, 2.5e10, ['tecnologia', 'industria'], { activo: .15 }),
  A('laboratorio', 'chispa', 'Laboratorio de inteligencia artificial', 'Lo quiere todo el mundo y muy pocos saben hacerlo.', 1.2e6, .9, .62, .7, 420, 4e10, ['tecnologia', 'finanzas'], { activo: .2, marca: 6 }),
  A('espacio', 'cohete', 'Satélites', 'Fotos, señal y datos desde arriba.', 1.5e7, .55, .58, .62, 800, 3e10, ['industria', 'tecnologia'], { activo: .55, marca: 8 }),
]
/* ---------- investigar ---------- */
/** Cada nivel mejora lo que hay para siempre, cuesta más que el anterior y se nota un poco menos. */
export interface Foco { id: string; n: string; x: string; ic: string; m: Mod }
const F = (id: string, ic: string, n: string, x: string, m: Mod): Foco => ({ id, n, x, ic, m })
export const FOCOS: Record<string, Foco[]> = {
  producto: [F('material', 'diamante', 'Materiales mejores', 'Más calidad y menos devoluciones.', { cal: 3, rep: 1.03 }), F('fabrica', 'planta', 'Fabricar más barato', 'Cada unidad cuesta menos.', { coste: .965 }), F('unico', 'escudo', 'Algo que nadie tenga', 'A la competencia le cuesta seguiros.', { riv: .94, dem: 1.03 }), F('verde', 'flor', 'Fabricar sin contaminar', 'Hay clientes que solo compran así.', { conv: 1.04, dem: 1.02 })],
  saas: [F('listo', 'chispa', 'Que trabaje solo', 'Hace más cosas sin que se lo pidas.', { cal: 3, conv: 1.03 }), F('base', 'codigo', 'Rehacer los cimientos', 'Se avanza más deprisa y cuesta menos.', { vel: 1.05, coste: .97 }), F('seguro', 'escudo', 'Seguridad de primera', 'Las empresas grandes se quedan más tiempo.', { rep: 1.05 }), F('unico', 'rayo', 'Tecnología propia', 'Nadie más puede ofrecer lo mismo.', { riv: .94, dem: 1.03 })],
  servicios: [F('metodo', 'compas', 'Un método propio', 'Los trabajos salen mejor y a la primera.', { cal: 3, vel: 1.03 }), F('auto', 'codigo', 'Automatizar lo repetitivo', 'La misma gente llega a más.', { vel: 1.05 }), F('saber', 'pluma', 'Saber más que nadie', 'Se os puede cobrar más y se nota.', { hora: 1.03, conv: 1.02 }), F('datos', 'cuentas', 'Datos propios del sector', 'Llegan más clientes y se fían antes.', { dem: 1.04 })],
  local: [F('receta', 'cubiertos', 'Recetas y servicios nuevos', 'La gente vuelve más a menudo.', { cal: 3, rep: 1.03 }), F('proceso', 'martillo', 'Trabajar mejor por dentro', 'Menos desperdicio y menos esperas.', { coste: .97 }), F('app', 'movil', 'Conocer a cada cliente', 'Pedir, pagar y volver sin pensarlo.', { rep: 1.05 }), F('formato', 'edificio', 'Un formato fácil de repetir', 'Llama la atención en cualquier calle.', { dem: 1.03, conv: 1.02 })],
  industria: [F('eficiente', 'rayo', 'Gastar menos energía y material', 'Cada unidad cuesta menos.', { coste: .978 }), F('nueva', 'chispa', 'La siguiente generación', 'Más gente la quiere y aguanta mejor precio.', { dem: 1.025, cal: 2 }), F('segura', 'escudo', 'Que no falle nunca', 'Menos sustos y clientes más fieles.', { cal: 3, rep: 1.03 }), F('unico', 'planta', 'Tecnología propia', 'Los rivales tardan años en alcanzaros.', { riv: .95, dem: 1.02 })],
  fondo: [F('modelos', 'inversiones', 'Modelos de inversión propios', 'Los clientes ven método y se quedan.', { rep: 1.05 }), F('datos', 'cuentas', 'Datos que otros no miran', 'Atrae a inversores exigentes.', { dem: 1.04 }), F('auto', 'codigo', 'Automatizar el trabajo diario', 'Menos errores y menos gasto.', { coste: .97 }), F('informe', 'pluma', 'Informes que se entienden', 'Quien os lee acaba invirtiendo.', { conv: 1.04, dem: 1.02 })],
  inmo: [F('obra', 'grua', 'Construir por piezas', 'Se acaba antes y cuesta menos.', { vel: 1.05, coste: .975 }), F('energia', 'flor', 'Casas que no gastan', 'Se venden y se alquilan mejor.', { ref: 1.012 }), F('datos', 'cuentas', 'Saber dónde comprar', 'Se vende antes.', { vel: 1.06 })],
  participada: [F('producto', 'chispa', 'Modernizar lo que vende', 'Más clientes.', { dem: 1.03 }), F('proceso', 'martillo', 'Modernizar cómo trabaja', 'Gasta menos.', { coste: .975 })],
}
export const focosDe = (modelo: string) => FOCOS[modelo] ?? FOCOS.producto
export const lanzaDe = (neg: string, modelo: string, id: string): Lanza | undefined => id === 'pp' ? PROPIO.producto : id === 'lp' ? PROPIO.linea : catalogo(neg, modelo).find(q => q.id === id) ?? AREAS_N.find(q => q.id === id)
/** Lo cerca que queda un área de lo que ya hace la empresa. */
export const cercania = (neg: string, a: Lanza, sector?: string) => a.cerca?.[0] === (negocio(neg)?.sector ?? sector) ? 1 : a.cerca?.includes((negocio(neg)?.sector ?? sector) as Sector) ? .6 : 0
