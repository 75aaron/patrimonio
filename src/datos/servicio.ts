// La gente que trabaja para ti en casa. Sueldos y cuotas habituales en Barcelona en 2026.
export type Papel = 'horas' | 'asistente' | 'gabinete' | 'limpieza' | 'gobernanta' | 'cocina' | 'chofer' | 'entreno' | 'jardin' | 'estilo' | 'asesoria' | 'patrimonio' | 'seguridad'
/** mes: cuota mensual (autónomos) · sueldo: bruto anual en nómina · conf: comodidad que da en casa · en: energía · cabe: cuántos encargos fijos lleva · sueltos: recados a la vez */
export interface Oficio { id: Papel; n: string; nf?: string; g: 'asiste' | 'casa' | 'cuida' | 'dinero'; x: string; hace: string; mes?: number; sueldo?: number; conf?: number; en?: number; img?: number; cabe?: number; sueltos?: number; ic: string; pide?: { m2?: number; jardin?: boolean; coche?: boolean; tengo?: number } }
export const OFICIOS: Oficio[] = [
  { id: 'horas', n: 'Asistencia por horas', g: 'asiste', x: 'Diez horas al mes, a distancia.', hace: 'Dos encargos fijos y un recado cada vez.', mes: 290, cabe: 2, sueltos: 1, ic: 'movil' },
  { id: 'asistente', n: 'Asistente personal', g: 'asiste', x: 'A jornada completa y solo para ti.', hace: 'Hasta seis encargos fijos y dos recados a la vez.', sueldo: 29500, cabe: 6, sueltos: 2, en: 3, ic: 'agenda' },
  { id: 'gabinete', n: 'Jefe de gabinete', nf: 'Jefa de gabinete', g: 'asiste', x: 'Habla en tu nombre y casi nunca se equivoca.', hace: 'Todos los encargos y tres recados a la vez.', sueldo: 64000, cabe: 99, sueltos: 3, en: 5, ic: 'maletin', pide: { tengo: 400000 } },
  { id: 'limpieza', n: 'Limpieza', g: 'casa', x: 'Dos mañanas por semana.', hace: 'Llegas y la casa está hecha.', mes: 430, conf: 1.6, en: 2, ic: 'cubo' },
  { id: 'gobernanta', n: 'Gobernanta', nf: 'Gobernanta', g: 'casa', x: 'Lleva la casa entera, de la compra a las averías.', hace: 'No vuelves a pensar en nada de casa.', sueldo: 25500, conf: 3, en: 4, ic: 'llave', pide: { m2: 90 } },
  { id: 'cocina', n: 'Cocinero en casa', nf: 'Cocinera en casa', g: 'casa', x: 'Cocina para ti cinco días por semana.', hace: 'Comes bien sin pensarlo y recibes sin esfuerzo.', sueldo: 36500, conf: 2.2, en: 4, ic: 'olla', pide: { m2: 90 } },
  { id: 'jardin', n: 'Jardinería', g: 'casa', x: 'Un día por semana.', hace: 'El jardín y la piscina, siempre a punto.', mes: 360, conf: 1, ic: 'planta', pide: { jardin: true } },
  { id: 'chofer', n: 'Chófer', g: 'cuida', x: 'Te lleva, te espera y sabe callar.', hace: 'Los trayectos ya no cansan: trabajas o duermes detrás.', sueldo: 28500, en: 6, img: 3, ic: 'volante', pide: { coche: true } },
  { id: 'entreno', n: 'Entrenador personal', nf: 'Entrenadora personal', g: 'cuida', x: 'Tres mañanas por semana.', hace: 'Más energía y mejor cara.', mes: 520, en: 6, img: 1.5, ic: 'pesas' },
  { id: 'estilo', n: 'Estilista', g: 'cuida', x: 'Elige, compra y ajusta tu ropa.', hace: 'Vistes mejor con lo que ya tienes.', mes: 690, img: 6, ic: 'percha' },
  { id: 'asesoria', n: 'Asesoría fiscal', g: 'dinero', x: 'Un despacho pequeño que contesta el teléfono.', hace: 'Pagas menos en la renta, sin trampas.', mes: 210, ic: 'pluma' },
  { id: 'patrimonio', n: 'Gestión de patrimonio', g: 'dinero', x: 'Vigila tus inmuebles, tus bienes y tus inversiones.', hace: 'Tus bienes ya no te quitan tiempo, dan algo más y se averían menos.', sueldo: 68000, ic: 'balanza', pide: { tengo: 750000 } },
  { id: 'seguridad', n: 'Seguridad', g: 'dinero', x: 'Vigila la casa y viaja contigo.', hace: 'Nadie entra en tu casa cuando no estás.', sueldo: 34500, conf: .4, ic: 'escudo', pide: { tengo: 1500000 } },
]
export const oficio = (id: string) => OFICIOS.find(o => o.id === id)!
export const GRUPOS_S = { asiste: 'Tu mano derecha', casa: 'En casa', cuida: 'Para cuidarte', dinero: 'Para cuidar lo tuyo' } as const
/** Lo que se ocupa de hacer cada semana, sin que se lo pidas. */
export interface Fijo { id: string; n: string; x: string; ic: string; tope?: [string, number[]] }
export const FIJOS: Fijo[] = [
  { id: 'caja', n: 'Dinero siempre a mano', x: 'Tú pones la cantidad. Lo que sobre gana intereses y vuelve en cuanto haga falta.', ic: 'hucha', tope: ['Cuánto quieres tener', [2000, 5000, 15000, 50000, 200000]] },
  { id: 'agenda', n: 'Contestar lo que está a punto de caducar', x: 'Elige por ti cuando quedan tres días y no has dicho nada. Lo grave no lo toca.', ic: 'calendario' },
  { id: 'plazo', n: 'Pedir más tiempo', x: 'Consigue dos semanas más para cada decisión.', ic: 'reloj' },
  { id: 'ocio', n: 'Llenarte el tiempo libre', x: 'Reserva planes cuando te ve sin ánimo.', ic: 'copa', tope: ['Al mes, como mucho', [100, 300, 800, 2000, 6000]] },
  { id: 'suyos', n: 'Que no olvides a los tuyos', x: 'Cumpleaños, flores y comidas de domingo.', ic: 'corazon', tope: ['Al mes, como mucho', [60, 150, 400]] },
  { id: 'gente', n: 'Cuidar a tus contactos', x: 'Un mensaje a tiempo para que nadie se enfríe.', ic: 'apreton' },
  { id: 'cobros', n: 'Perseguir facturas', x: 'Tus empresas cobran unos días antes.', ic: 'papel' },
  { id: 'gangas', n: 'Vigilar los inmuebles', x: 'Te avisa cuando sale algo por debajo de precio y ya lo ha regateado.', ic: 'busca' },
  { id: 'descanso', n: 'Defender tu descanso', x: 'Quita reuniones que sobran: aguantas mejor.', ic: 'cama' },
  { id: 'equipo', n: 'Contestar a tus responsables', x: 'Aprueba lo razonable que te propongan en tus empresas.', ic: 'equipo', tope: ['Hasta', [500, 2000, 8000, 30000]] },
  { id: 'papeles', n: 'Papeles y recibos', x: 'Multas con descuento, seguros revisados y ninguna sorpresa.', ic: 'papel' },
]
/** Recados: se piden una vez y tardan unos días. */
export interface Recado { id: string; n: string; x: string; dias: [number, number]; cada: number; ic: string; con?: 'inmueble' | 'cosa' | 'persona' | 'empresa'; e?: number }
export const RECADOS: Recado[] = [
  { id: 'inmueble', n: 'Encontrarme un inmueble', x: 'Busca lo que le digas, lo visita y negocia antes que nadie.', dias: [6, 16], cada: 12, ic: 'casa', con: 'inmueble' },
  { id: 'reunion', n: 'Conseguirme una reunión', x: 'Con alguien a quien todavía no conoces.', dias: [5, 14], cada: 25, ic: 'apreton' },
  { id: 'vender', n: 'Vender una de mis cosas', x: 'Encuentra a quien la quiere de verdad y paga más que una tienda.', dias: [8, 22], cada: 5, ic: 'moneda', con: 'cosa' },
  { id: 'regalo', n: 'Un regalo para alguien', x: 'Averigua qué le gusta y acierta.', dias: [2, 5], cada: 18, ic: 'corazon', con: 'persona', e: 180 },
  { id: 'cena', n: 'Organizar una cena en casa', x: 'Doce invitados bien elegidos.', dias: [7, 12], cada: 45, ic: 'cubiertos', e: 900 },
  { id: 'banco', n: 'Pelear con los bancos', x: 'Tres meses de mejores condiciones en cualquier préstamo.', dias: [5, 9], cada: 180, ic: 'banco' },
  { id: 'director', n: 'Buscar a quien dirija una empresa', x: 'Vuelve con tres personas de las que no salen en los portales.', dias: [12, 24], cada: 60, ic: 'persona', con: 'empresa', e: 1500 },
  { id: 'informe', n: 'Un informe de todo lo mío', x: 'Qué va bien, qué va mal y qué miraría primero.', dias: [2, 4], cada: 20, ic: 'papel' },
  { id: 'recibos', n: 'Rebajarme los gastos', x: 'Luz, seguros y suscripciones que no usas. Se nota un año entero.', dias: [6, 12], cada: 365, ic: 'tijeras' },
  { id: 'escapada', n: 'Darme una sorpresa', x: 'Dos días libres sin saber a dónde vas.', dias: [3, 6], cada: 60, ic: 'maleta', e: 650 },
]
