// Lo que cada departamento puede hacer cuando se lo pides: cuesta algo, tarda en poder repetirse y no siempre sale bien.
import type { Modelo } from './negocios.ts'
import type { Mod } from './planes.ts'
/** m/dias: empujón que dura unas semanas · cli: parte de clientes que gana · prod: rendimiento de todos · tratos: operaciones nuevas en la mesa · inversores: relación con quien pone dinero · atrae: candidatos · esp: algo propio (ver motor/departamentos.ts) */
export interface Efecto { m?: Mod; dias?: number; marca?: number; satis?: number; animo?: number; red?: number; pres?: number; fama?: number; web?: number; calidad?: number; interior?: number; cli?: number; prod?: number; tratos?: number; inversores?: number; atrae?: number; energia?: number; ayuda?: number; esp?: 'cobrar' | 'adelantar' | 'conocer' | 'evaluar' }
/** e: euros de hoy · pp: euros por persona · nom: parte de la nómina anual · pv: parte de las ventas de un mes · cada: días hasta poder repetir · p: probabilidad de que salga bien */
export interface Tarea { id: string; dep: string; n: string; x: string; e?: number; pp?: number; nom?: number; pv?: number; cada: number; solo?: Modelo[]; no?: Modelo[]; pl?: number; ventas?: number; p?: number; f: Efecto; ok: string; ko?: string; mal?: Efecto }
const T = (dep: string, id: string, n: string, x: string, cada: number, f: Efecto, ok: string, o: Partial<Tarea> = {}): Tarea => ({ dep, id, n, x, cada, f, ok, ...o })
export const TAREAS: Tarea[] = [
  /* dirección */
  T('direccion', 'asesores', 'Reunir a un consejo asesor', 'Tres personas con experiencia y una tarde entera.', 120, { m: { coste: .985, dem: 1.02 }, dias: 120, red: 1.5 }, 'Te dicen lo que nadie de dentro se atrevía a decir.', { e: 900 }),
  T('direccion', 'retiro', 'Dos días fuera para pensar', 'Sin móviles. Se sale con tres decisiones y no con treinta.', 180, { animo: 6, m: { dem: 1.03, coste: .99 }, dias: 150 }, 'Volvéis con tres cosas claras y dos discusiones resueltas.', { e: 700, pp: 95, pl: 3 }),
  T('direccion', 'carta', 'Contarle a todos cómo va la empresa', 'Las cuentas, sin maquillaje.', 60, { animo: 4 }, 'Preguntan mucho. Se van sabiendo por qué trabajan.', { pl: 3, p: .78, mal: { animo: -3 }, ko: 'Alguien lee entre líneas que habrá despidos.' }),
  T('direccion', 'puestos', 'Pasar una semana en cada puesto', 'Ves lo que falla con tus propios ojos.', 200, { m: { cal: 3, coste: .985 }, dias: 200, animo: 3, energia: -8 }, 'Encuentras seis cosas absurdas que nadie había contado.', { pl: 5 }),
  /* marketing */
  T('marketing', 'prensa', 'Buscar un reportaje', 'Escribir a periodistas hasta que alguien conteste.', 90, { marca: 6, pres: .5 }, 'Media página en el periódico del domingo.', { e: 650, p: .5, ko: 'Nadie contesta. Esta vez.' }),
  T('marketing', 'feria', 'Ir a la feria del sector', 'Tres días de pie y mil conversaciones.', 180, { m: { dem: 1.12 }, dias: 50, marca: 3, red: 2 }, 'Volvéis con cien tarjetas y diez conversaciones de verdad.', { e: 4800, no: ['local'] }),
  T('marketing', 'rebajas', 'Una semana de descuentos', 'Vendéis más y ganáis menos en cada venta.', 75, { m: { dem: 1.34, coste: 1.09 }, dias: 8, marca: -1 }, 'Cola el primer día. El margen se queda por el camino.', { e: 250, solo: ['producto', 'local', 'saas'] }),
  T('marketing', 'barrio', 'Patrocinar algo del barrio', 'El equipo de básquet, la fiesta mayor o la biblioteca.', 150, { marca: 5, satis: 1 }, 'Vuestro nombre en cuarenta camisetas.', { e: 1500 }),
  T('marketing', 'cien', 'Preguntar a cien clientes', 'Qué les gusta, qué no y por qué os eligieron.', 120, { m: { conv: 1.035, cal: 3 }, dias: 120 }, 'Compraban por una razón distinta a la que creíais.', { e: 800 }),
  T('marketing', 'ciudad', 'Una campaña en toda la ciudad', 'Metro, vallas y radio durante un mes.', 200, { marca: 13, m: { dem: 1.12 }, dias: 60 }, 'Tu madre ha visto el anuncio. Los clientes, también.', { e: 14000, pv: .04, ventas: 25000 }),
  T('marketing', 'cara', 'Una cara conocida', 'Alguien famoso cuenta que os usa.', 300, { marca: 14, m: { conv: 1.05 }, dias: 120 }, 'La gente os reconoce por la calle.', { e: 9000, ventas: 12000, p: .66, mal: { marca: -4 }, ko: 'Sale en la prensa por otro motivo y el anuncio dura dos días.' }),
  /* negocio */
  T('negocio', 'llamar', 'Una semana solo para vender', 'Teléfono, café y más teléfono.', 40, { m: { dem: 1.14, conv: 1.03 }, dias: 16, energia: -5 }, 'Cuarenta llamadas, nueve reuniones.', { no: ['local'] }),
  T('negocio', 'cena', 'Cena con un cliente grande', 'Se habla de todo menos de trabajo hasta el café.', 45, { m: { dem: 1.09 }, dias: 70, red: 2 }, 'En el postre os pide una propuesta.', { e: 380, p: .46, mal: { red: 1 }, ko: 'Muy buena cena. Ningún pedido.' }),
  T('negocio', 'alianza', 'Buscar una alianza', 'Alguien con vuestros mismos clientes y otro producto.', 160, { m: { dem: 1.11 }, dias: 365 }, 'Firmáis: os recomendaréis durante un año.', { e: 1200, p: .42, ko: 'Dos meses de reuniones para nada.' }),
  T('negocio', 'volver', 'Llamar a quien se fue', 'Y escuchar por qué.', 90, { cli: .05, satis: 1 }, 'Algunos vuelven solo por la llamada.', { e: 150, solo: ['saas', 'producto'] }),
  T('negocio', 'amigos', 'Premiar a quien traiga a otro', 'Un regalo para los dos.', 120, { m: { viral: 1.55, conv: 1.02 }, dias: 60 }, 'Los clientes contentos venden mejor que vosotros.', { e: 700, solo: ['saas', 'producto', 'servicios'] }),
  T('negocio', 'compradores', 'Llamar a la lista de compradores', 'Quien compró una vez suele volver.', 60, { m: { vel: 1.3 }, dias: 25 }, 'Tres quieren verlo esta semana.', { solo: ['inmo'] }),
  /* finanzas */
  T('finanzas', 'proveedores', 'Renegociar con los proveedores', 'Enseñar otra oferta y esperar.', 180, { m: { coste: .965 }, dias: 365 }, 'Bajan un poco para no perderos.', { p: .6, ko: 'No se mueven ni un céntimo.' }),
  T('finanzas', 'reclamar', 'Reclamar las facturas pendientes', 'Llamar cada mañana hasta que paguen.', 45, { esp: 'cobrar' }, 'La mitad de lo que os debían entra esta semana.', { solo: ['servicios', 'producto'] }),
  T('finanzas', 'adelantar', 'Que el banco adelante lo que os deben', 'Cobráis hoy y el banco se queda un 3,5 %.', 30, { esp: 'adelantar' }, 'El dinero ya está en la cuenta.', { solo: ['servicios', 'producto'] }),
  T('finanzas', 'ayudas', 'Pedir ayudas públicas', 'ACCIÓ, Kit Digital, ICO. Cuarenta páginas de formulario.', 330, { ayuda: 1 }, 'Os la conceden.', { e: 450, p: .4, ko: 'Denegada: faltaba un certificado.' }),
  T('finanzas', 'gastos', 'Repasar todos los gastos', 'Línea por línea. Siempre aparece algo que nadie usa.', 150, { m: { coste: .98 }, dias: 240, animo: -2 }, 'Cinco programas que nadie abría desde hacía un año.'),
  /* recursos humanos */
  T('rrhh', 'cenaeq', 'Cena de equipo', 'Sin discursos.', 45, { animo: 6 }, 'El lunes todos se saludan distinto.', { pp: 48, pl: 1 }),
  T('rrhh', 'salida', 'Un día fuera de la oficina', 'Kayak en Montgat o una masía en el Montseny.', 150, { animo: 11, prod: .006 }, 'Descubres que tu contable escala paredes.', { pp: 135, pl: 3 }),
  T('rrhh', 'paga', 'Paga extra para todos', 'Un 3 % de lo que cobran al año.', 150, { animo: 14 }, 'Nadie se lo esperaba.', { nom: .03, pl: 1 }),
  T('rrhh', 'evaluar', 'Evaluar a todo el equipo', 'Una conversación honesta con cada persona.', 180, { esp: 'evaluar', prod: .008 }, 'Ahora sabéis quién tira del carro.', { pl: 2 }),
  T('rrhh', 'aula', 'Formación para todos', 'Dos viernes de cada mes, durante un trimestre.', 240, { prod: .028, animo: 4 }, 'Se nota más en los que llevaban menos tiempo.', { pp: 260, pl: 2 }),
  T('rrhh', 'encuesta', 'Encuesta anónima', 'Lo que no te dicen a la cara.', 150, { esp: 'conocer', animo: 2 }, 'Duele leerlo y ayuda mucho.', { e: 120, pl: 4 }),
  T('rrhh', 'puertas', 'Abrir las puertas a estudiantes', 'Una mañana enseñando cómo trabajáis.', 150, { atrae: .22, dias: 150, marca: 1 }, 'Diez currículums esa misma tarde.', { e: 400 }),
  /* legal */
  T('legal', 'contratos', 'Repasar todos los contratos', 'Clientes, proveedores, alquiler y nóminas.', 365, { m: { coste: .995 }, dias: 365 }, 'Había dos cláusulas que os podían hundir. Ya no.', { e: 900 }),
  T('legal', 'datos', 'Poner al día la protección de datos', 'Aburrido hasta que llega la multa.', 540, { m: { conv: 1.01 }, dias: 365 }, 'Todo en regla.', { e: 700, no: ['inmo', 'participada', 'servicios'] }),
  T('legal', 'copias', 'Perseguir a quien os copia', 'Burofax y paciencia.', 300, { m: { riv: .955 }, dias: 180 }, 'Dos copias desaparecen de internet.', { e: 1100, solo: ['producto', 'saas', 'servicios', 'local'] }),
  /* producto y operaciones */
  T('producto', 'veinte', 'Sentarte con veinte clientes', 'Verlos usar lo que hacéis, sin ayudar.', 60, { m: { cal: 3, conv: 1.02 }, dias: 90, energia: -3 }, 'Nadie encontraba el botón principal.', { solo: ['saas', 'producto'] }),
  T('producto', 'arreglos', 'Dos semanas solo de arreglos', 'Nada nuevo: que funcione lo que hay.', 90, { calidad: 5, satis: 3, m: { dem: .98 }, dias: 14 }, 'Sesenta fallos menos.', { solo: ['saas'] }),
  T('producto', 'noche', 'Un fin de semana inventando', 'Pizza, equipos mezclados y una idea por mesa.', 150, { calidad: 6, animo: 6 }, 'De seis ideas, una se queda en el producto.', { e: 350, pp: 40, pl: 3, solo: ['saas'], p: .6, mal: { animo: 5 }, ko: 'Ninguna idea sirve. Se lo han pasado muy bien.' }),
  T('producto', 'prototipo', 'Probar tres prototipos', 'Tres versiones, veinte personas y una libreta.', 150, { m: { cal: 5, rep: 1.04 }, dias: 200 }, 'Gana la que menos gustaba en la oficina.', { e: 1600, solo: ['producto'] }),
  T('operaciones', 'contar', 'Contar todo el almacén', 'Un sábado entero con una pistola de códigos.', 150, { m: { coste: .982 }, dias: 150 }, 'Aparecen dos cajas que dabais por perdidas.', { solo: ['producto'] }),
  T('operaciones', 'fabrica', 'Visitar la fábrica', 'Se negocia mejor mirando a los ojos.', 200, { m: { coste: .972, cal: 3 }, dias: 240 }, 'Te enseñan cómo ahorrar un paso entero.', { e: 1100, solo: ['producto'] }),
  T('operaciones', 'fondo', 'Limpieza a fondo y pequeños arreglos', 'Lo que ya no veis porque lo veis cada día.', 60, { interior: 6, satis: 3 }, 'Parece otro sitio.', { e: 420, solo: ['local'] }),
  T('operaciones', 'turnos', 'Rehacer los turnos', 'Gente cuando hay gente.', 90, { animo: 5, m: { coste: .985 }, dias: 120 }, 'Se acabaron los martes con seis personas mirando la puerta.', { solo: ['local'], pl: 2 }),
  T('operaciones', 'novedad', 'Presentar algo nuevo', 'Una novedad que dé ganas de volver.', 75, { m: { dem: 1.07 }, dias: 45, satis: 2 }, 'Media clientela viene a probarlo.', { e: 350, solo: ['local'], p: .75, ko: 'Nadie lo pide. Fuera de la carta.' }),
  T('operaciones', 'acabados', 'Visitar trabajos ya acabados', 'Un año después, sin que lo esperen.', 90, { fama: 3, satis: 4 }, 'Dos arreglos gratis y tres recomendaciones.', { e: 120, solo: ['servicios'] }),
  T('operaciones', 'puertasab', 'Enseñar los pisos un sábado', 'Flores, luz y todas las puertas abiertas.', 45, { m: { vel: 1.35 }, dias: 21 }, 'Doce visitas en una mañana.', { e: 300, solo: ['inmo'] }),
  T('clientes', 'sorpresa', 'Una sorpresa a los mejores clientes', 'Un detalle con una nota escrita a mano.', 100, { satis: 5, m: { rep: 1.06 }, dias: 90 }, 'Lo suben a redes sin que nadie se lo pida.', { e: 600, pv: .01 }),
  T('clientes', 'quejas', 'Contestar todas las quejas antiguas', 'Una a una, desde la primera.', 90, { satis: 6 }, 'Algunas llevaban ocho meses esperando.', { e: 80 }),
  /* solo la empresa de inversión */
  T('inversion', 'bancos', 'Llamar a bancos y asesores', 'Las buenas operaciones no se anuncian.', 30, { tratos: 2, energia: -5, red: .8 }, 'Os enseñan dos cosas que no están en el mercado.', { solo: ['fondo'] }),
  T('inversion', 'londres', 'Viajar a Londres', 'Tres días de reuniones de media hora.', 120, { tratos: 3, red: 4, inversores: 2 }, 'Volvéis con tres operaciones y muy poco sueño.', { e: 2900, solo: ['fondo'] }),
  T('inversion', 'ideas', 'Un comité solo de ideas', 'Cada uno defiende una. Los demás la destrozan.', 40, { tratos: 1, prod: .006 }, 'Sobrevive una.', { solo: ['fondo'], pl: 2 }),
  T('riesgos', 'crisis', 'Simular una crisis', '¿Y si la bolsa cae un 40 % mañana?', 180, { m: { rep: 1.05 }, dias: 180, inversores: 2 }, 'Dos posiciones pesaban demasiado. Mejor saberlo hoy.', { e: 500, solo: ['fondo'] }),
  T('negocio', 'desayuno', 'Desayuno con inversores', 'Croissants, tres gráficos y muchas preguntas.', 60, { inversores: 6, red: 1.5 }, 'Se quedan una hora más de lo previsto.', { e: 900, solo: ['fondo'] }),
  T('negocio', 'cartainv', 'Escribir la carta a los inversores', 'Lo que ha salido bien y, sobre todo, lo que no.', 90, { inversores: 4, marca: 1, m: { dem: 1.05 }, dias: 80, energia: -2 }, 'Un inversor la reenvía a otros tres.', { solo: ['fondo'] }),
  T('tecnologia', 'automatico', 'Automatizar los informes', 'Lo que llevaba dos días, en diez minutos.', 300, { prod: .015, animo: 3, m: { coste: .985 }, dias: 300 }, 'El equipo recupera los viernes.', { e: 2400, solo: ['fondo'] }),
]
