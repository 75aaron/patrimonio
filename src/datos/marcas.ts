// Marcas y modelos reales. Para una versión a la venta basta con cambiar este archivo (y los rivales reales de negocios.ts) por nombres ficticios.
export interface Compra { id: string; cat: 'coche' | 'reloj' | 'barco' | 'aire' | 'arte'; n: string; e: number; mes: number; dep: number; img: number; frase: string; segunda?: boolean; color?: string }
export const COMPRAS: Compra[] = [
  { id: 'bici', cat: 'coche', n: 'Bicicleta urbana Orbea', e: 690, mes: 8, dep: .2, img: 5, frase: 'Llegas antes que en coche.', color: '#3f6f73' },
  { id: 'moto', cat: 'coche', n: 'Honda SH125i', e: 4300, mes: 75, dep: .14, img: 12, frase: 'La moto que ves en cada chaflán.', color: '#c9ccd0' },
  { id: 'ibiza', cat: 'coche', n: 'Seat Ibiza', e: 19800, mes: 235, dep: .17, img: 18, frase: 'Hecho en Martorell.', color: '#a3231f' },
  { id: 'formentor', cat: 'coche', n: 'Cupra Formentor', e: 41500, mes: 390, dep: .16, img: 34, frase: 'También de Martorell, con más carácter.', color: '#3b4a46' },
  { id: 'tesla3', cat: 'coche', n: 'Tesla Model 3', e: 42900, mes: 330, dep: .19, img: 38, frase: 'Etiqueta cero en la Zona de Bajas Emisiones.', color: '#e9ebec' },
  { id: 'macan', cat: 'coche', n: 'Porsche Macan', e: 88900, mes: 840, dep: .14, img: 60, frase: 'En Sarrià pasa desapercibido.', color: '#2b3a55' },
  { id: '911', cat: 'coche', n: 'Porsche 911 Carrera', e: 138500, mes: 1150, dep: .08, img: 74, frase: 'Conserva su valor mejor que casi nada con ruedas.', color: '#7d8a8f' },
  { id: 'claseg', cat: 'coche', n: 'Mercedes-Benz Clase G', e: 162000, mes: 1500, dep: .1, img: 78, frase: 'Llega antes la forma que el conductor.', color: '#1d1f20' },
  { id: 'purosangue', cat: 'coche', n: 'Ferrari Purosangue', e: 412000, mes: 3400, dep: .06, img: 92, frase: 'Lista de espera de dos años; tú conoces a alguien.', color: '#8f1414' },
  { id: 'phantom', cat: 'coche', n: 'Rolls-Royce Phantom', e: 560000, mes: 4600, dep: .13, img: 97, frase: 'Se conduce desde el asiento de atrás.', color: '#15151b' },
  { id: 'casio', cat: 'reloj', n: 'Casio F-91W', e: 15, mes: 0, dep: 0, img: 3, frase: 'Da la hora.' },
  { id: 'tissot', cat: 'reloj', n: 'Tissot PRX', e: 415, mes: 0, dep: .2, img: 16, frase: 'Suizo y sensato.' },
  { id: 'speed', cat: 'reloj', n: 'Omega Speedmaster', e: 8100, mes: 6, dep: .05, img: 48, frase: 'El que fue a la Luna.' },
  { id: 'sub', cat: 'reloj', n: 'Rolex Submariner', e: 10950, mes: 8, dep: -.02, img: 62, frase: 'Lista de espera en Passeig de Gràcia.' },
  { id: 'royal', cat: 'reloj', n: 'Audemars Piguet Royal Oak', e: 29800, mes: 15, dep: -.02, img: 82, frase: 'Los que entienden, miran.' },
  { id: 'nautilus', cat: 'reloj', n: 'Patek Philippe Nautilus', e: 98000, mes: 30, dep: -.03, img: 96, frase: 'Lo cuidas para la siguiente generación.' },
  { id: 'llaut', cat: 'barco', n: 'Llaüt de 9 metros', e: 58000, mes: 690, dep: .09, img: 45, frase: 'Amarre en el Port Olímpic.' },
  { id: 'sunseeker', cat: 'barco', n: 'Sunseeker Predator 65', e: 2350000, mes: 21000, dep: .09, img: 86, frase: 'Cada año cuesta un 10 % de lo que vale.' },
  { id: 'benetti', cat: 'barco', n: 'Benetti Oasis 40M', e: 21500000, mes: 185000, dep: .08, img: 99, frase: 'Nueve tripulantes en nómina en el Port Vell.' },
  { id: 'jet', cat: 'aire', n: 'Tarjeta de horas de avión privado', e: 145000, mes: 0, dep: .9, img: 84, frase: '25 horas de vuelo desde El Prat.' },
  { id: 'cj4', cat: 'aire', n: 'Cessna Citation CJ4', e: 10400000, mes: 98000, dep: .07, img: 98, frase: 'Hangar, dos pilotos y ningún control de equipajes.' },
  { id: 'lamina', cat: 'arte', n: 'Grabado de Tàpies', e: 3800, mes: 0, dep: -.01, img: 30, frase: 'Numerado y firmado.' },
  { id: 'miro', cat: 'arte', n: 'Litografía de Joan Miró', e: 14500, mes: 12, dep: -.02, img: 52, frase: 'De la edición original.' },
  { id: 'barcelo', cat: 'arte', n: 'Lienzo de Miquel Barceló', e: 780000, mes: 420, dep: -.03, img: 94, frase: 'Lo piden prestado los museos.' },
]
export interface Hogar { id: string; n: string; d: string; mes: number; m2: number; img: number; confort: number; frase: string }
// Alquiler mensual, con suministros incluidos.
export const HOGARES: Hogar[] = [
  { id: 'padres', n: 'Tu habitación de siempre', d: 'nb', mes: 120, m2: 9, img: 2, confort: -6, frase: 'En casa de tus padres. Ayudas con la compra.' },
  { id: 'habitacion', n: 'Habitación en piso compartido', d: 'sm', mes: 620, m2: 11, img: 6, confort: -4, frase: 'Tres compañeros y un baño.' },
  { id: 'estudio', n: 'Estudio en Sant Andreu', d: 'sa', mes: 945, m2: 32, img: 14, confort: 0, frase: 'Pequeño, pero tuyo.' },
  { id: 'piso', n: 'Piso de dos habitaciones en Gràcia', d: 'gr', mes: 1490, m2: 64, img: 32, confort: 3, frase: 'Balcón a una plaza con ruido.' },
  { id: 'eixample', n: 'Principal reformado en el Eixample', d: 'ei', mes: 2950, m2: 120, img: 58, confort: 6, frase: 'Suelo hidráulico y techos de cuatro metros.' },
  { id: 'diagonal', n: 'Ático en Diagonal Mar', d: 'mt', mes: 5900, m2: 155, img: 74, confort: 8, frase: 'Piscina, gimnasio y todo el mar.' },
  { id: 'pedralbes', n: 'Casa con jardín en Pedralbes', d: 'lc', mes: 14500, m2: 480, img: 93, confort: 11, frase: 'Servicio, garaje y muy pocas preguntas.' },
]
export const NIVEL_VIDA = [
  { id: 0, n: 'Justo', mes: 430, confort: -4, img: 0, frase: 'Cocinas en casa y no sales.' },
  { id: 1, n: 'Normal', mes: 760, confort: 0, img: 6, frase: 'Alguna cena y vacaciones cortas.' },
  { id: 2, n: 'Cómodo', mes: 1650, confort: 4, img: 22, frase: 'Restaurantes, gimnasio y escapadas.' },
  { id: 3, n: 'Alto', mes: 4800, confort: 7, img: 48, frase: 'Club, viajes y mesa siempre reservada.' },
  { id: 4, n: 'Sin mirar el precio', mes: 17500, confort: 9, img: 72, frase: 'Asistente, entrenador y chef.' },
]
export type Perfil = 'creativo' | 'tecnico' | 'obra' | 'ejecutivo'
export interface Ropa { id: string; n: string; nf?: string; marca: string; e: number; img: number; va: Partial<Record<Perfil, number>>; corte: 'camiseta' | 'sudadera' | 'camisa' | 'cuello' | 'americana' | 'traje' | 'esmoquin' | 'obra'; a: string; b: string; c: string }
// va = lo bien que encaja con cada entorno (0-1). Un traje de tres piezas en una obra no ayuda.
export const nRopa = (r: Ropa, a: { sexo?: number }) => a.sexo === 1 && r.nf || r.n
export const ROPA: Ropa[] = [
  { id: 'basico', n: 'Camiseta y vaqueros', marca: 'Uniqlo y Decathlon', e: 0, img: 8, va: { creativo: .8, tecnico: .9, obra: .7, ejecutivo: .2 }, corte: 'camiseta', a: '#d9d8d2', b: '#3e5570', c: '#ececec' },
  { id: 'trabajo', n: 'Ropa de obra', marca: 'Würth', e: 180, img: 10, va: { creativo: .3, tecnico: .3, obra: 1, ejecutivo: .1 }, corte: 'obra', a: '#e07b1f', b: '#33383d', c: '#6b4a2c' },
  { id: 'startup', n: 'Sudadera y zapatillas', nf: 'Polo y vaqueros', marca: 'Carhartt y New Balance', e: 290, img: 22, va: { creativo: .95, tecnico: 1, obra: .5, ejecutivo: .3 }, corte: 'sudadera', a: '#39424e', b: '#22262b', c: '#c9cdd1' },
  { id: 'smart', n: 'Camisa y pantalón de vestir', nf: 'Americana clara y vaqueros', marca: 'Massimo Dutti', e: 340, img: 34, va: { creativo: .85, tecnico: .85, obra: .85, ejecutivo: .65 }, corte: 'camisa', a: '#cfdbe6', b: '#b39c78', c: '#5a3f2b' },
  { id: 'creativo', n: 'Camiseta de diseñador y vaqueros', nf: 'Cárdigan largo y pantalón negro', marca: 'COS y Camper', e: 620, img: 42, va: { creativo: 1, tecnico: .85, obra: .4, ejecutivo: .5 }, corte: 'cuello', a: '#17181a', b: '#1f2022', c: '#111111' },
  { id: 'blazer', n: 'Americana de cuadros sin corbata', nf: 'Chaqueta de punto cruzada', marca: 'Boglioli', e: 1350, img: 56, va: { creativo: .9, tecnico: .8, obra: .75, ejecutivo: .85 }, corte: 'americana', a: '#2d3c55', b: '#8a8d90', c: '#3c2a1e' },
  { id: 'traje', n: 'Traje azul marino', nf: 'Traje pantalón negro', marca: 'Hugo Boss', e: 980, img: 54, va: { creativo: .45, tecnico: .4, obra: .5, ejecutivo: .9 }, corte: 'traje', a: '#1d2940', b: '#1d2940', c: '#1a1210' },
  { id: 'medida', n: 'Traje a medida', nf: 'Traje de raya a medida', marca: 'Santa Eulalia', e: 3900, img: 78, va: { creativo: .6, tecnico: .5, obra: .55, ejecutivo: 1 }, corte: 'traje', a: '#3b3f45', b: '#3b3f45', c: '#2a1912' },
  { id: 'discreto', n: 'Jersey de cachemir', nf: 'Chaqueta de ante y vaqueros', marca: 'Loro Piana', e: 9800, img: 90, va: { creativo: .95, tecnico: .85, obra: .7, ejecutivo: .95 }, corte: 'cuello', a: '#cdbfa6', b: '#e9e2d3', c: '#8b6f50' },
  { id: 'gala', n: 'Traje negro de gala', nf: 'Conjunto de noche', marca: 'Tom Ford', e: 6200, img: 84, va: { creativo: .4, tecnico: .2, obra: .05, ejecutivo: .6 }, corte: 'esmoquin', a: '#0d0d10', b: '#0d0d10', c: '#08080a' },
]
export interface Mueble { id: string; hueco: Hueco; n: string; marca: string; e: number; img: number; prod: number }
export type Hueco = 'mesa' | 'silla' | 'luz' | 'pared' | 'suelo' | 'sofa' | 'planta' | 'almacen' | 'cafe'
export const HUECOS: Record<Hueco, string> = { mesa: 'Mesa', silla: 'Silla', luz: 'Lámpara', pared: 'Pared', suelo: 'Suelo', sofa: 'Zona de visitas', planta: 'Plantas', almacen: 'Almacenaje', cafe: 'Café' }
export const MUEBLES: Mueble[] = [
  { id: 'm0', hueco: 'mesa', n: 'Linnmon con caballetes', marca: 'IKEA', e: 45, img: 6, prod: 0 }, { id: 'm1', hueco: 'mesa', n: 'Bekant regulable', marca: 'IKEA', e: 479, img: 22, prod: 1.5 }, { id: 'm2', hueco: 'mesa', n: 'Haller', marca: 'USM', e: 2150, img: 56, prod: 1.5 }, { id: 'm3', hueco: 'mesa', n: 'EM Table', marca: 'Vitra · Jean Prouvé', e: 5400, img: 74, prod: 1.5 }, { id: 'm4', hueco: 'mesa', n: 'Mesa de nogal a medida', marca: 'Ebanistería de Gràcia', e: 14500, img: 94, prod: 2 },
  { id: 's0', hueco: 'silla', n: 'Silla de comedor', marca: 'De casa', e: 0, img: 2, prod: -2 }, { id: 's1', hueco: 'silla', n: 'Markus', marca: 'IKEA', e: 199, img: 18, prod: 1 }, { id: 's2', hueco: 'silla', n: 'Aeron', marca: 'Herman Miller', e: 1690, img: 62, prod: 3 }, { id: 's3', hueco: 'silla', n: 'Aluminium Chair EA 119', marca: 'Vitra · Eames', e: 4350, img: 86, prod: 2.5 },
  { id: 'l0', hueco: 'luz', n: 'Fluorescente del techo', marca: 'Ya estaba', e: 0, img: 2, prod: -1 }, { id: 'l1', hueco: 'luz', n: 'Tertial', marca: 'IKEA', e: 15, img: 14, prod: .5 }, { id: 'l2', hueco: 'luz', n: 'Tolomeo', marca: 'Artemide', e: 395, img: 48, prod: 1 }, { id: 'l3', hueco: 'luz', n: 'Cesta', marca: 'Santa & Cole · Miguel Milá', e: 940, img: 70, prod: 1 }, { id: 'l4', hueco: 'luz', n: 'Arco', marca: 'Flos · Castiglioni', e: 3150, img: 90, prod: 1 },
  { id: 'p0', hueco: 'pared', n: 'Pared vacía', marca: '', e: 0, img: 3, prod: 0 }, { id: 'p1', hueco: 'pared', n: 'Pizarra blanca', marca: 'Nobo', e: 120, img: 14, prod: 1.5 }, { id: 'p2', hueco: 'pared', n: 'Mapa Cerdà enmarcado', marca: 'Museu d’Història', e: 260, img: 40, prod: 0 }, { id: 'p3', hueco: 'pared', n: 'Tres serigrafías de autor', marca: 'Galería del Raval', e: 2900, img: 66, prod: 0 }, { id: 'p4', hueco: 'pared', n: 'Gran lienzo abstracto', marca: 'Galería Senda', e: 24000, img: 95, prod: 0 },
  { id: 'f0', hueco: 'suelo', n: 'Terrazo gastado', marca: 'Ya estaba', e: 0, img: 5, prod: 0 }, { id: 'f1', hueco: 'suelo', n: 'Alfombra sencilla', marca: 'IKEA', e: 149, img: 20, prod: .3 }, { id: 'f2', hueco: 'suelo', n: 'Mosaico hidráulico', marca: 'Escofet', e: 5200, img: 68, prod: 0 }, { id: 'f3', hueco: 'suelo', n: 'Roble en espiga con alfombra', marca: 'nanimarquina', e: 9800, img: 80, prod: .5 }, { id: 'f4', hueco: 'suelo', n: 'Mármol y alfombra de seda', marca: 'nanimarquina', e: 38000, img: 97, prod: .5 },
  { id: 'v0', hueco: 'sofa', n: 'Nada', marca: '', e: 0, img: 2, prod: 0 }, { id: 'v1', hueco: 'sofa', n: 'Sofá Klippan', marca: 'IKEA', e: 279, img: 18, prod: .5 }, { id: 'v2', hueco: 'sofa', n: 'Dos butacas BKF', marca: 'Isist · Bonet', e: 1980, img: 58, prod: .5 }, { id: 'v3', hueco: 'sofa', n: 'Lounge Chair y otomana', marca: 'Vitra · Eames', e: 8900, img: 82, prod: .7 }, { id: 'v4', hueco: 'sofa', n: 'Dos sillas Barcelona', marca: 'Knoll · Mies van der Rohe', e: 15400, img: 96, prod: .7 },
  { id: 'g0', hueco: 'planta', n: 'Ninguna', marca: '', e: 0, img: 3, prod: 0 }, { id: 'g1', hueco: 'planta', n: 'Potos y cactus', marca: 'Mercat de la Concepció', e: 45, img: 18, prod: .8 }, { id: 'g2', hueco: 'planta', n: 'Monstera grande', marca: 'Mercat de la Concepció', e: 160, img: 42, prod: 1 }, { id: 'g3', hueco: 'planta', n: 'Olivo en maceta de barro', marca: 'Vivero del Maresme', e: 890, img: 74, prod: 1 },
  { id: 'a0', hueco: 'almacen', n: 'Cajas de cartón', marca: '', e: 0, img: 1, prod: -.5 }, { id: 'a1', hueco: 'almacen', n: 'Kallax', marca: 'IKEA', e: 79, img: 16, prod: .5 }, { id: 'a2', hueco: 'almacen', n: 'String', marca: 'String Furniture', e: 980, img: 52, prod: .7 }, { id: 'a3', hueco: 'almacen', n: 'Haller de pared a pared', marca: 'USM', e: 7600, img: 84, prod: 1 },
  { id: 'c0', hueco: 'cafe', n: 'El bar de abajo', marca: '', e: 0, img: 4, prod: 0 }, { id: 'c1', hueco: 'cafe', n: 'Cafetera de cápsulas', marca: 'Nespresso', e: 99, img: 18, prod: .8 }, { id: 'c2', hueco: 'cafe', n: 'Linea Mini', marca: 'La Marzocco', e: 5300, img: 82, prod: 1.5 },
]
export const mueble = (id: string) => MUEBLES.find(m => m.id === id)!
export const LOCALES = [
  { id: 'casa', n: 'Tu casa', cap: 1, m2: 10, renta: 0, img: 2, frase: 'La mesa del comedor.' },
  { id: 'coworking', n: 'Coworking', cap: 6, m2: 0, renta: 265, img: 26, frase: '265 € al mes por puesto, café incluido.' },
  { id: 'estudio', n: 'Oficina pequeña', cap: 9, m2: 85, renta: 0, img: 44, frase: 'Tu nombre en el timbre.' },
  { id: 'planta', n: 'Planta entera', cap: 45, m2: 460, renta: 0, img: 66, frase: 'Recepción, sala de juntas y luz a dos calles.' },
  { id: 'sede', n: 'Sede propia', cap: 260, m2: 2600, renta: 0, img: 90, frase: 'El edificio lleva vuestro nombre.' },
] as const
