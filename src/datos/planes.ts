// En qué puedes basar cada negocio: qué haces, para quién, cómo te colocas, cómo cobras, dónde te anuncias y en qué inviertes.
// Los multiplicadores son estimaciones del juego sobre la media de cada sector (1 = lo normal).
import { PLANES_GIG } from './gigantes.ts'
import type { Negocio } from './negocios.ts'
import { CALLE, planesMas } from './planes-mas.ts'
/** dem demanda · riv competencia · mvp trabajo hasta lanzar · ref precio que se acepta · rep cuánto se queda o repite la gente · coste de cada unidad · viral se cuenta solo */
export interface Mod { dem?: number; riv?: number; mvp?: number; ref?: number; rep?: number; coste?: number; viral?: number; conv?: number; cpc?: number; tam?: number; cal?: number; cobro?: number; hora?: number; vel?: number }
export interface Idea { id: string; n: string; x: string; af: Record<string, number>; m: Mod }
export interface Publico { id: string; n: string; x: string; m: Mod; exige?: number }
export interface Canal { id: string; n: string; cf: number; marca: number; af: Record<string, number> }
export interface Proyecto { id: string; n: string; x: string; e: number; dias: number; pide?: [que: 'ventas' | 'clientes' | 'sl' | 'fama' | 'historial' | 'gente' | 'aum', cuanto: number]; m: Mod; marca?: number }
const I = (id: string, n: string, x: string, af: Record<string, number>, m: Mod = {}): Idea => ({ id, n, x, af, m })
/* ---------- públicos ---------- */
const GENTE: Publico[] = [
  { id: 'jovenes', n: 'Jóvenes de 16 a 25', x: 'Muchos, con poco dinero y pegados al móvil.', m: { tam: 1.25, ref: .78, cpc: .75, conv: .92, rep: .85 } },
  { id: 'treinta', n: 'Gente de 25 a 40', x: 'Compran por internet sin pensarlo mucho. Todas las marcas van a por ellos.', m: { tam: 1.1, cpc: 1.1, conv: 1.05 } },
  { id: 'familias', n: 'Familias con hijos', x: 'Miran el precio y repiten si les funciona.', m: { tam: 1.05, ref: .95, rep: 1.2 } },
  { id: 'deporte', n: 'Gente que hace deporte', x: 'Menos personas, pero gastan en lo suyo.', m: { tam: .7, ref: 1.08, cpc: 1.05, conv: 1.1, rep: 1.2 } },
  { id: 'mayores', n: 'Mayores de 55', x: 'Tienen dinero y tiempo. Cuesta más que confíen.', m: { tam: .75, ref: 1.1, cpc: .85, conv: .8, rep: 1.3 } },
  { id: 'lujo', n: 'Quien paga por lo bueno', x: 'Pocos y exigentes. No perdonan un detalle.', m: { tam: .38, ref: 1.65, cpc: 1.5, conv: .85, rep: 1.15, coste: 1.25 }, exige: 62 },
]
const EMPRESAS: Publico[] = [
  { id: 'autonomos', n: 'Autónomos', x: 'Deciden en el momento, pagan poco y se van pronto.', m: { tam: 1.3, ref: .6, cpc: .8, conv: 1.12, rep: .82, cobro: .5 } },
  { id: 'comercios', n: 'Tiendas y restaurantes', x: 'Hay miles. No tienen tiempo ni ganas de cambiar.', m: { tam: 1.1, ref: .8, cpc: .9, conv: .97, rep: .88, cobro: .7 } },
  { id: 'pymes', n: 'Empresas de 10 a 50 personas', x: 'El cliente medio: compara tres opciones y paga a sesenta días.', m: {} },
  { id: 'clinicas', n: 'Clínicas y despachos', x: 'Pagan bien, preguntan mucho y se quedan años.', m: { tam: .6, ref: 1.25, cpc: 1.1, conv: .9, rep: 1.3, cobro: .8 } },
  { id: 'startups', n: 'Startups', x: 'Prueban todo lo nuevo. Muchas cierran.', m: { tam: .5, dem: .85, ref: 1.05, cpc: 1.1, conv: 1.1, rep: .75, cobro: .9 } },
  { id: 'grandes', n: 'Grandes empresas', x: 'Un solo contrato vale por muchos, si te dejan entrar.', m: { tam: .3, ref: 2.5, cpc: 1.8, conv: .8, rep: 1.5, cobro: 1.7 }, exige: 54 },
]
const OBRA: Publico[] = [
  { id: 'particulares', n: 'Familias en su casa', x: 'Muchos encargos pequeños y muchas preguntas.', m: {} },
  { id: 'comunidades', n: 'Comunidades de vecinos', x: 'Obras grandes, decisiones lentas y pago por cuotas.', m: { dem: .6, ref: 1.9, conv: .85, cobro: 1.6 } },
  { id: 'inversores', n: 'Inversores que compran para vender', x: 'Repiten todo el año y aprietan el precio.', m: { dem: .75, ref: 1.25, hora: .88, conv: 1.15, cobro: .8 } },
  { id: 'locales', n: 'Tiendas y restaurantes', x: 'Tienen prisa por abrir y pagan por ella.', m: { dem: .7, ref: 1.4, hora: 1.1, cobro: 1.1 } },
  { id: 'hoteles', n: 'Hoteles y oficinas', x: 'Contratos enormes que piden aval y referencias.', m: { dem: .3, ref: 3, hora: 1.12, cobro: 1.8 }, exige: 45 },
]
/* ---------- ideas de cada negocio ---------- */
export const PLANES: Record<string, { q: string; pub: Publico[]; ideas: Idea[] }> = {
  app: { q: '¿Qué hará tu app?', pub: GENTE, ideas: [
    I('gastos', 'Controlar los gastos', 'Junta tus cuentas y te dice en qué se te va el dinero.', { treinta: 1.2, familias: 1.2, jovenes: .9, mayores: .8 }, { mvp: 1.15, rep: 1.15 }),
    I('entreno', 'Entrenar en casa', 'Rutinas de veinte minutos sin material.', { deporte: 1.3, treinta: 1.1, mayores: .75 }, { riv: 1.25, dem: 1.1 }),
    I('idiomas', 'Aprender idiomas', 'Conversaciones cortas con correcciones.', { jovenes: 1.2, treinta: 1.1, mayores: 1 }, { riv: 1.45, dem: 1.25, mvp: 1.25 }),
    I('menus', 'Menús y lista de la compra', 'Qué cenar esta semana y qué comprar para hacerlo.', { familias: 1.3, treinta: 1.1, jovenes: .8 }, { dem: .95, riv: .9 }),
    I('dormir', 'Dormir mejor y relajarse', 'Sonidos, respiración y seguimiento del sueño.', { treinta: 1.15, mayores: 1.15, lujo: 1.1 }, { riv: 1.3, dem: 1.1, mvp: .85 }),
    I('planes', 'Planes y gente nueva en tu ciudad', 'Quedadas pequeñas para gente que no se conoce.', { jovenes: 1.25, treinta: 1.15, familias: .7, mayores: .95 }, { viral: 2, rep: .75, riv: .9 }),
    I('cuidar', 'Cuidar a un familiar a distancia', 'Medicinas, citas y avisos compartidos entre hermanos.', { familias: 1.2, mayores: 1.15, jovenes: .5 }, { dem: .75, riv: .55, mvp: 1.2, rep: 1.5 }),
    I('mascotas', 'Cuidar de tu mascota', 'Vacunas, paseos y veterinario en un sitio.', { familias: 1.15, treinta: 1.15 }, { dem: .85, riv: .65, mvp: .9 }),
    I('estudiar', 'Preparar exámenes', 'Convierte los apuntes en preguntas y te examina.', { jovenes: 1.35, familias: 1.05, mayores: .4, lujo: .6 }, { dem: 1.1, viral: 1.4, rep: .8 }) ] },
  saaspyme: { q: '¿Qué problema resuelve tu programa?', pub: EMPRESAS, ideas: [
    I('facturas', 'Facturar y cumplir con Verifactu', 'Facturas que Hacienda acepta, obligatorias desde 2027.', { autonomos: 1.25, comercios: 1.1, pymes: 1.05, grandes: .5 }, { dem: 1.4, riv: 1.5 }),
    I('citas', 'Reservas y citas', 'El cliente reserva solo y el negocio deja de coger el teléfono.', { comercios: 1.25, clinicas: 1.25, autonomos: 1.05, grandes: .5 }, { riv: 1.1, mvp: .85 }),
    I('turnos', 'Turnos y fichajes', 'Quién trabaja, cuándo y cuántas horas lleva.', { comercios: 1.2, pymes: 1.15, clinicas: 1, autonomos: .4 }, { dem: 1.1, riv: 1.15 }),
    I('almacen', 'Almacén y pedidos', 'Lo que hay, lo que falta y lo que hay que pedir.', { comercios: 1.1, pymes: 1.2, clinicas: .5 }, { mvp: 1.2, rep: 1.2 }),
    I('obra', 'Presupuestos y partes de obra', 'Del móvil en la obra a la factura.', { autonomos: 1.3, pymes: 1.1, clinicas: .3, startups: .4 }, { dem: .8, riv: .6, rep: 1.1 }),
    I('historias', 'Historias clínicas', 'Todo el paciente en una pantalla, con la ley de datos resuelta.', { clinicas: 1.4, comercios: .3, autonomos: .7, startups: .5 }, { mvp: 1.5, riv: .8, rep: 1.5 }),
    I('puntos', 'Tarjeta de puntos', 'Que el cliente de la panadería vuelva mañana.', { comercios: 1.35, autonomos: .8, clinicas: .5, grandes: .7 }, { dem: .85, riv: .7, mvp: .75, rep: .9 }) ] },
  ia: { q: '¿Qué tarea quitará tu IA?', pub: EMPRESAS, ideas: [
    I('atencion', 'Contestar a los clientes por WhatsApp', 'Resuelve lo repetido y pasa lo difícil a una persona.', { comercios: 1.2, pymes: 1.15, clinicas: 1.1, startups: 1.05 }, { dem: 1.25, riv: 1.4 }),
    I('papeles', 'Leer facturas y contratos', 'Convierte papeles en datos dentro del programa de gestión.', { pymes: 1.2, clinicas: 1.15, grandes: 1.15, autonomos: .8 }, { riv: 1.1 }),
    I('comercial', 'Seguimiento de ventas', 'Escribe, recuerda y prepara cada llamada.', { startups: 1.25, pymes: 1.1, comercios: .7, clinicas: .6 }, { dem: 1.1, riv: 1.25, rep: .9 }),
    I('legal', 'Ayudante para despachos', 'Busca sentencias y prepara borradores.', { clinicas: 1.4, grandes: 1.1, comercios: .3, autonomos: .7 }, { mvp: 1.3, rep: 1.3 }),
    I('vision', 'Revisar piezas con una cámara', 'Detecta defectos en la cadena de montaje.', { grandes: 1.35, pymes: 1, comercios: .2, clinicas: .3, autonomos: .2, startups: .5 }, { mvp: 1.6, riv: .55, rep: 1.6, ref: 1.2 }),
    I('datos', 'Preguntar a los datos de la empresa', 'Escribes la pregunta y sale el informe.', { pymes: 1.05, grandes: 1.2, startups: 1.1, comercios: .6 }, { riv: 1.2, mvp: 1.1 }) ] },
  dropship: { q: '¿Qué venderás?', pub: GENTE, ideas: [
    I('cocina', 'Inventos de cocina', 'Lo que se vende solo en un vídeo de quince segundos.', { familias: 1.2, treinta: 1.1, mayores: 1 }, { viral: 1.5, rep: .8 }),
    I('mascotas', 'Cosas para mascotas', 'Fuentes, arneses y camas.', { familias: 1.15, treinta: 1.2 }, { dem: 1.1, rep: 1.3 }),
    I('movil', 'Accesorios de móvil', 'Fundas, soportes y cargadores.', { jovenes: 1.3, treinta: 1.05, mayores: .6 }, { riv: 1.4, coste: .7, ref: .75 }),
    I('casa', 'Organizar la casa', 'Cajas, ganchos y separadores.', { familias: 1.2, treinta: 1.1, jovenes: .7 }, { riv: 1.1 }),
    I('deporte', 'Material para entrenar', 'Gomas, esterillas y pesas pequeñas.', { deporte: 1.3, treinta: 1.05, jovenes: 1.05 }, { ref: 1.1, coste: 1.1 }),
    I('belleza', 'Aparatos de belleza', 'Cepillos, masajeadores y luces.', { jovenes: 1.2, treinta: 1.15, lujo: .8 }, { viral: 1.4, ref: 1.15, coste: 1.05 }) ] },
  moda: { q: '¿Qué ropa harás?', pub: GENTE, ideas: [
    I('basicos', 'Básicos que duran', 'Camisetas y sudaderas lisas, bien cortadas.', { treinta: 1.15, familias: 1.1, mayores: 1.05, lujo: .95 }, { riv: 1.15, rep: 1.25 }),
    I('urbana', 'Ropa urbana con mensaje', 'Tiradas cortas que se agotan.', { jovenes: 1.35, treinta: 1.05, mayores: .4, familias: .6 }, { viral: 1.6, rep: 1.1 }),
    I('deporte', 'Ropa para entrenar', 'Mallas y camisetas técnicas.', { deporte: 1.35, treinta: 1.1, jovenes: 1.05 }, { riv: 1.25, coste: 1.1, ref: 1.1 }),
    I('ninos', 'Ropa de niños', 'Crecen cada seis meses y hay que volver a comprar.', { familias: 1.4, mayores: 1.1, jovenes: .3, deporte: .4 }, { ref: .85, coste: .85, rep: 1.5 }),
    I('eventos', 'Vestidos y trajes de evento', 'Bodas, graduaciones y Nochevieja.', { treinta: 1.2, lujo: 1.25, jovenes: .95 }, { ref: 1.8, coste: 1.7, rep: .5, dem: .75 }),
    I('reciclada', 'Ropa hecha con ropa usada', 'Cada prenda es distinta.', { jovenes: 1.2, treinta: 1.15, lujo: 1.05 }, { dem: .8, riv: .55, coste: 1.1, viral: 1.3 }) ] },
  cosmetica: { q: '¿Qué cuidará tu marca?', pub: GENTE, ideas: [
    I('sensible', 'Piel sensible', 'Pocos ingredientes y todos explicados.', { treinta: 1.2, familias: 1.15, mayores: 1.05 }, { rep: 1.3 }),
    I('granos', 'Piel con granos', 'Para quien estrena problemas de piel.', { jovenes: 1.4, treinta: .95, mayores: .3 }, { riv: 1.2, viral: 1.4, rep: 1.1 }),
    I('edad', 'Antiedad', 'La categoría que más dinero mueve.', { mayores: 1.35, lujo: 1.3, treinta: 1.05, jovenes: .3 }, { riv: 1.35, ref: 1.45, coste: 1.35, dem: 1.15 }),
    I('sol', 'Protección solar', 'Se vende todo el año si lo haces bien.', { familias: 1.25, deporte: 1.25, treinta: 1.1 }, { riv: 1.1, rep: .9 }),
    I('barba', 'Cuidado para hombre', 'Barba, cara y afeitado.', { treinta: 1.25, jovenes: 1.05, lujo: 1.05, familias: .6 }, { dem: .8, riv: .75 }),
    I('pelo', 'Cuidado del pelo', 'Champús sólidos y aceites.', { treinta: 1.15, jovenes: 1.1, mayores: 1.1 }, { rep: 1.4, ref: .85, coste: .85 }) ] },
  hogar: { q: '¿Qué pondrás en casa de la gente?', pub: GENTE, ideas: [
    I('lamparas', 'Lámparas', 'La pieza que cambia una habitación.', { treinta: 1.2, lujo: 1.25, familias: .95 }, { ref: 1.3, coste: 1.25, rep: .7 }),
    I('cama', 'Sábanas y toallas', 'Algodón bueno sin intermediarios.', { treinta: 1.15, familias: 1.2, mayores: 1.15 }, { riv: 1.15, rep: 1.4 }),
    I('mesa', 'Cerámica de mesa', 'Platos y tazas de taller.', { treinta: 1.15, lujo: 1.2, mayores: 1.05, jovenes: .7 }, { dem: .85, riv: .7, rep: 1.2 }),
    I('velas', 'Velas y aromas', 'Se gastan, se regalan y se repiten.', { treinta: 1.2, jovenes: 1.1, lujo: 1.1 }, { ref: .55, coste: .45, rep: 2, viral: 1.3 }),
    I('escritorio', 'Trabajar desde casa', 'Mesas, soportes y sillas.', { treinta: 1.25, jovenes: .9, mayores: .7 }, { ref: 1.6, coste: 1.55, rep: .6 }),
    I('balcon', 'Balcón y terraza', 'Muebles que caben en dos metros.', { familias: 1.1, treinta: 1.15, mayores: 1.1 }, { dem: .85, riv: .7, ref: 1.2, coste: 1.2 }) ] },
  nutricion: { q: '¿Qué tomará tu cliente?', pub: GENTE, ideas: [
    I('proteina', 'Proteína en polvo', 'Lo que más se vende y donde más se pelea el precio.', { deporte: 1.3, jovenes: 1.1, mayores: .8 }, { dem: 1.2, riv: 1.4 }),
    I('vegetal', 'Proteína vegetal', 'Para quien no quiere leche.', { treinta: 1.2, deporte: 1.1, lujo: 1.05 }, { dem: .85, riv: .8, coste: 1.1, ref: 1.15 }),
    I('barritas', 'Barritas y comida rápida sana', 'Se compran por impulso.', { treinta: 1.15, familias: 1.1, deporte: 1.15 }, { ref: .8, coste: .75, rep: 1.2 }),
    I('sales', 'Sales y geles', 'Corredores, ciclistas y triatletas.', { deporte: 1.4, jovenes: .7, familias: .4, mayores: .5 }, { dem: .8, riv: .8, rep: 1.3 }),
    I('colageno', 'Colágeno y articulaciones', 'El cliente repite todos los meses.', { mayores: 1.4, deporte: 1.05, jovenes: .3 }, { rep: 1.4, ref: 1.1 }),
    I('dormir', 'Descanso y energía', 'Magnesio, melatonina y cafeína.', { treinta: 1.2, mayores: 1.1, familias: 1 }, { ref: .85, coste: .75, riv: 1.1, rep: 1.1 }) ] },
  agencia: { q: '¿Qué harás por tus clientes?', pub: EMPRESAS, ideas: [
    I('redes', 'Llevar sus redes', 'Publicar, contestar y grabar cada semana.', { comercios: 1.25, autonomos: 1.05, clinicas: 1.1, grandes: .8 }, { dem: 1.2, riv: 1.35, hora: .92 }),
    I('anuncios', 'Gestionar sus anuncios', 'Se mide todo: si no vende, te vas.', { startups: 1.2, pymes: 1.15, comercios: .95 }, { hora: 1.08, riv: 1.1 }),
    I('web', 'Webs y buscadores', 'Que los encuentren sin pagar cada clic.', { pymes: 1.1, clinicas: 1.2, autonomos: 1.1 }, { ref: 1.2 }),
    I('marca', 'Crear marcas', 'Nombre, logotipo y todo lo que se ve.', { startups: 1.25, comercios: 1.05, grandes: 1.05 }, { dem: .7, ref: 1.3, hora: 1.06, riv: .95 }),
    I('video', 'Vídeo', 'Grabar bien es caro y se nota.', { grandes: 1.15, comercios: 1.05, startups: 1.05 }, { dem: .85, ref: 1.3, riv: .9 }) ] },
  consultora: { q: '¿Qué programarás para otros?', pub: EMPRESAS, ideas: [
    I('tiendas', 'Webs y tiendas online', 'Proyectos cortos y muchos competidores.', { comercios: 1.25, autonomos: 1.05, pymes: 1.05, grandes: .6 }, { dem: 1.3, ref: .65, riv: 1.35, hora: .92 }),
    I('apps', 'Apps a medida', 'La idea es suya; el riesgo, también.', { startups: 1.3, pymes: 1, grandes: 1.1, autonomos: .5 }, { ref: 1.3 }),
    I('conectar', 'Conectar programas entre sí', 'Que el almacén hable con la contabilidad.', { pymes: 1.25, grandes: 1.15, clinicas: 1, comercios: .7 }, { riv: .85, hora: 1.05 }),
    I('datos', 'Datos e informes', 'Ordenar lo que ya tienen.', { grandes: 1.25, pymes: 1.1, startups: 1 }, { dem: .85, ref: 1.2, hora: 1.1 }),
    I('seguridad', 'Ciberseguridad', 'Se vende sola después de un susto.', { grandes: 1.25, clinicas: 1.25, pymes: 1.05, autonomos: .4 }, { dem: .8, riv: .7, hora: 1.2 }) ] },
  reformas: { q: '¿Qué obras harás?', pub: OBRA, ideas: [
    I('banos', 'Baños y cocinas', 'Dos semanas, mucho azulejo y clientes en casa.', { particulares: 1.3, inversores: 1.1, comunidades: .4, hoteles: .9 }, { dem: 1.25, ref: .65, riv: 1.2 }),
    I('pisos', 'Pisos enteros', 'Cuatro meses de obra y un solo cliente.', { particulares: 1.1, inversores: 1.3, comunidades: .3 }, { ref: 1.4, dem: .8 }),
    I('locales', 'Locales y oficinas', 'Hay que abrir el día previsto, pase lo que pase.', { locales: 1.4, hoteles: 1.25, particulares: .4 }, { ref: 1.2, dem: .85, hora: 1.05 }),
    I('fachadas', 'Fachadas y tejados', 'Andamio, permisos y muchas firmas.', { comunidades: 1.45, hoteles: 1.05, particulares: .5, locales: .4 }, { ref: 1.5, dem: .75, riv: .8 }),
    I('energia', 'Aislar y ahorrar energía', 'Ventanas, placas y ayudas públicas.', { particulares: 1.1, comunidades: 1.3, hoteles: 1.15 }, { riv: .75, hora: 1.08, cobro: 1.3 }) ] },
  alquiler: { q: '¿Cómo alquilarás?', pub: [
    { id: 'familias', n: 'Familias y parejas', x: 'Se quedan años y cuidan la casa.', m: { rep: 1.5 } }, { id: 'estudiantes', n: 'Estudiantes', x: 'Se van en junio y vuelven otros en septiembre.', m: { ref: 1.08, rep: .6, cal: -1 } }, { id: 'desplazados', n: 'Profesionales de paso', x: 'Pagan más y exigen más.', m: { ref: 1.12, rep: .5 } }], ideas: [
    I('larga', 'Contratos largos', 'Alquiler habitual, con el precio topado.', { familias: 1.15, estudiantes: .9, desplazados: .8 }, {}),
    I('habitaciones', 'Por habitaciones', 'Más ingresos y más problemas.', { estudiantes: 1.3, desplazados: 1.05, familias: .5 }, { ref: 1.15, rep: .7, cal: -1 }),
    I('temporada', 'Por meses', 'Amueblado, con internet y rotación.', { desplazados: 1.3, estudiantes: 1.05, familias: .6 }, { ref: 1.2, rep: .5 })] },
  flip: { q: '¿Qué pisos venderás?', pub: [
    { id: 'primera', n: 'Quien compra su primera casa', x: 'Miran cada euro y necesitan hipoteca.', m: { vel: 1.25, ref: .99 } }, { id: 'familias', n: 'Familias que se cambian', x: 'Quieren tres habitaciones y ascensor.', m: {} }, { id: 'fuera', n: 'Compradores extranjeros', x: 'Pagan el acabado y la zona.', m: { vel: .75, ref: 1.04 } }], ideas: [
    I('listo', 'Listos para entrar', 'Neutros, prácticos y sin sorpresas.', { primera: 1.15, familias: 1.15, fuera: .9 }, { vel: 1.1 }),
    I('diseno', 'Con diseño', 'Cocina abierta, buena luz y fotos de revista.', { fuera: 1.3, familias: 1, primera: .85 }, { ref: 1.02 }),
    I('rapido', 'Rápidos y baratos', 'Lavado de cara y a por el siguiente.', { primera: 1.15, fuera: .6, familias: .9 }, { ref: .985, vel: 1.4 })] },
  promotora: { q: '¿Qué edificios harás?', pub: [
    { id: 'primera', n: 'Quien compra su primera casa', x: 'Se vende rápido y deja poco.', m: { ref: .93, coste: .93, vel: 1.35 } }, { id: 'familias', n: 'Familias', x: 'Tres habitaciones, parking y zona común.', m: {} }, { id: 'lujo', n: 'Quien puede pagarlo todo', x: 'Mucho margen y ventas lentas.', m: { ref: 1.2, coste: 1.22, vel: .7 } }], ideas: [
    I('barrio', 'Vivienda de barrio', 'Funcional y bien orientada.', { primera: 1.15, familias: 1.1, lujo: .6 }, {}),
    I('verde', 'Edificios de bajo consumo', 'Madera, aislamiento y facturas de 20 €.', { familias: 1.15, lujo: 1.1, primera: .95 }, { ref: 1.05, coste: 1.06 }),
    I('autor', 'De autor', 'Arquitecto conocido y pocas viviendas.', { lujo: 1.3, familias: .85, primera: .5 }, { ref: 1.08, coste: 1.1, vel: .9 })] },
  gestora: { q: '¿Cómo invertirá tu fondo?', pub: [
    { id: 'ahorradores', n: 'Ahorradores', x: 'Muchos y con poco cada uno. Se asustan con las caídas.', m: { dem: 1 } }, { id: 'patrimonios', n: 'Grandes patrimonios', x: 'Entran por recomendación y piden verte.', m: { dem: 1.25 }, exige: 50 }, { id: 'instituciones', n: 'Fondos de pensiones', x: 'No miran a nadie con menos de dos años de historial.', m: { dem: 2 }, exige: 60 }], ideas: [
    I('indice', 'Seguir a los índices', 'Comisión baja y ninguna sorpresa.', { ahorradores: 1.3, instituciones: 1.1, patrimonios: .8 }, { dem: 1.35, ref: .4 }),
    I('valor', 'Comprar empresas baratas', 'Paciencia y muchas cuentas.', { patrimonios: 1.25, ahorradores: 1.05, instituciones: 1.05 }, {}),
    I('crecer', 'Empresas que crecen', 'Se gana y se pierde rápido.', { ahorradores: 1.1, patrimonios: 1.05, instituciones: .8 }, { dem: 1.1 }),
    I('prudente', 'Proteger el dinero', 'Bonos, oro y poca bolsa.', { patrimonios: 1.15, instituciones: 1.25, ahorradores: 1.05 }, { ref: .75, dem: 1.1 })] },
}
Object.assign(PLANES, planesMas(GENTE, EMPRESAS, OBRA), PLANES_GIG)
/** La que escribes tú: el juego no puede saber si es buena, así que parte de la media. */
export const PROPIA: Idea = { id: 'propia', n: 'Otra idea', x: 'La escribes tú.', af: {}, m: { riv: .9, dem: .92 } }
export const POSICION = [
  { id: 'barato', n: 'Barato', x: 'Ganas poco con cada venta y necesitas muchas.', m: { ref: .82, coste: .78, cal: -7, conv: 1.22, hora: .92, mvp: .88, riv: .9, viral: 1.15 } as Mod, exige: 0 },
  { id: 'medio', n: 'Precio normal', x: 'Ni el más barato ni el mejor. Lo que busca casi todo el mundo.', m: {} as Mod, exige: 0 },
  { id: 'premium', n: 'De los mejores', x: 'Cuesta más hacerlo y cuesta más que te crean.', m: { ref: 1.28, coste: 1.27, cal: 8, conv: .84, hora: 1.12, mvp: 1.25 } as Mod, exige: 50 },
]
export const COBRO: Record<string, { id: string; n: string; x: string; m: Mod; margen?: number }[]> = {
  app: [{ id: 'sub', n: 'Suscripción', x: 'Pagan cada mes. Se van en cuanto dejan de usarla.', m: {} }, { id: 'freemium', n: 'Gratis con versión de pago', x: 'Entra mucha gente. Paga muy poca.', m: { conv: .72, viral: 2.2, tam: 1.15, rep: 1.12 }, margen: -.07 }, { id: 'anuncios', n: 'Gratis con anuncios', x: 'Cobras céntimos por persona. Necesitas muchísima gente.', m: { ref: .085, conv: 10, viral: 2, rep: 1, tam: 2.6 }, margen: -.12 }],
  saaspyme: [{ id: 'sub', n: 'Cuota mensual', x: 'Ingresos previsibles.', m: {} }, { id: 'freemium', n: 'Gratis para empezar', x: 'Prueban sin hablar contigo y algunos acaban pagando.', m: { conv: .8, viral: 1.9, rep: 1.05 }, margen: -.06 }, { id: 'uso', n: 'Por uso', x: 'Pagan según lo que gastan: fácil de vender, difícil de prever.', m: { conv: 1.2, ref: .84, rep: .95 } }],
}
COBRO.ia = [COBRO.saaspyme[0], COBRO.saaspyme[2]]; COBRO.juego = COBRO.app; COBRO.cursos = COBRO.app.slice(0, 2)
/* ---------- dónde te anuncias ---------- */
const CC: Canal[] = [
  { id: 'redes', n: 'TikTok e Instagram', cf: .95, marca: 1, af: { jovenes: 1.45, treinta: 1.1, familias: .95, deporte: 1.2, mayores: .5, lujo: .8 } },
  { id: 'google', n: 'Google', cf: 1.05, marca: .6, af: { jovenes: .75, treinta: 1, familias: 1.1, deporte: 1, mayores: 1.2, lujo: .95 } },
  { id: 'creadores', n: 'Creadores que la recomiendan', cf: 1.1, marca: 1.7, af: { jovenes: 1.35, treinta: 1.15, familias: .95, deporte: 1.4, mayores: .4, lujo: 1.15 } },
  { id: 'calle', n: 'Carteles, metro y radio', cf: 1.5, marca: 2.4, af: { jovenes: .7, treinta: .8, familias: .95, deporte: .65, mayores: 1.35, lujo: .9 } }]
const CB: Canal[] = [
  { id: 'google', n: 'Google', cf: 1, marca: .6, af: { autonomos: 1.15, comercios: .95, pymes: 1, clinicas: 1.05, startups: 1, grandes: .6 } },
  { id: 'linkedin', n: 'LinkedIn', cf: 1.05, marca: 1.1, af: { autonomos: .65, comercios: .45, pymes: 1, clinicas: .85, startups: 1.3, grandes: 1.4 } },
  { id: 'visitas', n: 'Llamadas y visitas', cf: 1, marca: .5, af: { autonomos: .9, comercios: 1.35, pymes: 1.05, clinicas: 1.15, startups: .6, grandes: .85 } },
  { id: 'ferias', n: 'Ferias y eventos', cf: 1.3, marca: 2, af: { autonomos: .7, comercios: .9, pymes: 1.1, clinicas: 1.1, startups: 1.15, grandes: 1.45 } }]
const CO: Canal[] = [
  { id: 'google', n: 'Google', cf: 1, marca: .6, af: { particulares: 1.1, comunidades: .9, inversores: .8, locales: 1.05, hoteles: .7 } },
  { id: 'portales', n: 'Habitissimo y otros portales', cf: .95, marca: .4, af: { particulares: 1.35, comunidades: .7, inversores: 1.1, locales: .9, hoteles: .5 } },
  { id: 'buzon', n: 'Buzoneo y carteles en la obra', cf: .95, marca: 1.2, af: { particulares: 1, comunidades: 1.35, inversores: .5, locales: .85, hoteles: .4 } },
  { id: 'fincas', n: 'Administradores de fincas y arquitectos', cf: 1.15, marca: 1.2, af: { particulares: .7, comunidades: 1.4, inversores: 1.2, locales: 1.05, hoteles: 1.4 } }]
const CL: Canal[] = [
  { id: 'mapas', n: 'Google Maps y reseñas', cf: .95, marca: .8, af: { turistas: 1.35, vecinos: 1, oficinas: 1.1, lujo: .85, seguro: 1.1 } },
  { id: 'redes', n: 'TikTok e Instagram', cf: 1, marca: 1.1, af: { jovenes: 1.45, turistas: 1.1, familias: .9, vecinos: .85, mayores: .45, lujo: .9 } },
  { id: 'buzon', n: 'Buzones y carteles del barrio', cf: .9, marca: 1.1, af: { vecinos: 1.35, familias: 1.2, mayores: 1.35, turistas: .2, jovenes: .5, oficinas: .8 } },
  { id: 'guias', n: 'Prensa, guías y creadores', cf: 1.25, marca: 2.1, af: { lujo: 1.45, turistas: 1.25, oficinas: 1.05, vecinos: .75, jovenes: 1.1 } }]
export const canales = (n?: Negocio): Canal[] => !n ? CC : PLANES[n.id]?.pub === OBRA ? CO : n.modelo === 'local' ? CL : PLANES[n.id]?.pub === EMPRESAS || n.modelo === 'servicios' ? CB : CC
/* ---------- en qué inviertes cada mes ---------- */
export type Area = 'producto' | 'clientes' | 'marca' | 'equipo'
export const AREAS: Record<Area, { n: string; x: Partial<Record<string, string>> & { d: string } }> = {
  producto: { n: 'Mejorar lo que vendes', x: { d: 'Más calidad cada mes.', producto: 'Mejores telas, fórmulas o materiales: más calidad y menos devoluciones.', saas: 'Programadores por horas: el producto avanza más deprisa.', servicios: 'Herramientas y método: trabajos mejor hechos y más fama.' } },
  clientes: { n: 'Cuidar a los clientes', x: { d: 'Se quejan menos, repiten más y tardan más en irse.' } },
  marca: { n: 'Marca y web', x: { d: 'Diseño, fotos y textos. Tarda, pero no se apaga como un anuncio.' } },
  equipo: { n: 'Equipo', x: { d: 'Formación y buen ambiente: rinden más y se van menos.' } },
}
/* ---------- proyectos para crecer ---------- */
const OEPM: Proyecto = { id: 'registro', n: 'Registrar la marca', x: 'Nadie más podrá usar tu nombre en España.', e: 130, dias: 120, m: { riv: .96 }, marca: 2 }
export const PROYECTOS: Partial<Record<string, Proyecto[]>> = {
  producto: [OEPM, { id: 'amazon', n: 'Vender también en Amazon y Miravia', x: 'Mucha más gente te ve. Se quedan cerca de un 15 %.', e: 300, dias: 20, pide: ['ventas', 800], m: { dem: 1.2, coste: 1.05 } }, { id: 'linea', n: 'Segunda línea de producto', x: 'Algo nuevo para quien ya te compró.', e: 2800, dias: 60, pide: ['clientes', 150], m: { rep: 1.45, dem: 1.08 }, marca: 2 }, { id: 'europa', n: 'Vender en Francia, Italia y Portugal', x: 'Web traducida, envíos y el IVA de cada país.', e: 3600, dias: 45, pide: ['ventas', 6000], m: { tam: 1.6, dem: 1.18 } }, { id: 'tienda', n: 'Tienda temporal en el Born', x: 'Tres meses para que te toquen y te fotografíen.', e: 14500, dias: 90, pide: ['ventas', 12000], m: { dem: 1.1, conv: 1.06 }, marca: 9 }, { id: 'mayor', n: 'Vender a otras tiendas', x: 'Pedidos grandes con menos margen.', e: 5200, dias: 60, pide: ['ventas', 15000], m: { dem: 1.3, coste: 1.07 } }],
  saas: [OEPM, { id: 'segunda', n: 'Sacarla para el otro sistema', x: 'iPhone y Android a la vez, o web y móvil.', e: 3200, dias: 60, m: { dem: 1.16, tam: 1.3 } }, { id: 'conexion', n: 'Conectarla con otros programas', x: 'Quien la conecta ya no se va.', e: 4800, dias: 75, pide: ['clientes', 60], m: { rep: 1.28 } }, { id: 'ingles', n: 'Sacarla en inglés', x: 'De 48 millones de personas a medio mundo.', e: 2600, dias: 45, pide: ['clientes', 100], m: { tam: 2.4, dem: 1.2 } }, { id: 'sello', n: 'Certificar la seguridad', x: 'Lo primero que pide una empresa seria.', e: 9500, dias: 150, pide: ['sl', 1], m: { conv: 1.15, rep: 1.1 } }, { id: 'plan', n: 'Plan para empresas', x: 'La misma herramienta, con más control y otro precio.', e: 7200, dias: 90, pide: ['clientes', 300], m: { ref: 1.25 } }],
  servicios: [{ ...OEPM, e: 130 }, { id: 'casos', n: 'Publicar tus mejores trabajos', x: 'Antes y después, con números y con nombre.', e: 600, dias: 30, pide: ['fama', 14], m: { conv: 1.1, dem: 1.05 }, marca: 3 }, { id: 'recurrente', n: 'Ofrecer mantenimiento mensual', x: 'Menos sustos a final de mes.', e: 900, dias: 40, pide: ['fama', 22], m: { dem: 1.14, cobro: .85 } }, { id: 'sello', n: 'Certificado de calidad', x: 'Lo piden las empresas grandes y la Administración.', e: 6800, dias: 150, pide: ['sl', 1], m: { hora: 1.06, conv: 1.05 } }, { id: 'publico', n: 'Presentarte a concursos públicos', x: 'Contratos largos que cobran tarde.', e: 3400, dias: 90, pide: ['fama', 40], m: { dem: 1.2, ref: 1.15, cobro: 1.2 } }],
  local: [OEPM, { id: 'terraza', n: 'Pedir terraza o ampliar el escaparate', x: 'Licencia municipal y toldo. Se nota desde la acera.', e: 4200, dias: 90, pide: ['ventas', 6000], m: { dem: 1.12 }, marca: 2 }, { id: 'reservas', n: 'Reservas y pedidos por internet', x: 'Menos llamadas y menos huecos vacíos.', e: 1500, dias: 25, m: { conv: 1.08, rep: 1.05 } }, { id: 'fidelidad', n: 'Tarjeta para clientes fieles', x: 'La décima, gratis.', e: 900, dias: 20, pide: ['clientes', 80], m: { rep: 1.2, ref: .985 } }, { id: 'proveedor', n: 'Comprar en común con otros locales', x: 'Más volumen y mejor precio.', e: 1200, dias: 40, pide: ['ventas', 12000], m: { coste: .92 } }, { id: 'premio', n: 'Presentarte a guías y premios', x: 'Nadie te llama hasta que sales en una lista.', e: 3800, dias: 150, pide: ['ventas', 15000], m: { ref: 1.07, dem: 1.06 }, marca: 9 }, { id: 'franquicia', n: 'Franquiciar', x: 'Otros abren con tu nombre y te pagan por ello.', e: 48000, dias: 240, pide: ['ventas', 90000], m: { dem: 1.2, coste: .96 }, marca: 12 }],
  industria: [{ ...OEPM, id: 'registro', n: 'Registrar la marca en toda Europa', x: 'Nadie más podrá usar tu nombre.', e: 4200 }],
  fondo: [OEPM, { id: 'app', n: 'App para que inviertan desde el móvil', x: 'Abrir cuenta en cinco minutos.', e: 38000, dias: 150, m: { dem: 1.25 } }],
}
