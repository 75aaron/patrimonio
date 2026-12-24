// No todo son pisos: cada tipo de inmueble vale, se alquila y da problemas a su manera. Precios respecto al metro de vivienda del distrito.
export type TipoInm = 'piso' | 'estudio' | 'atico' | 'casa' | 'parking' | 'trastero' | 'local' | 'oficina' | 'nave' | 'edificio' | 'hostal'
/** v: precio por metro respecto a la vivienda del distrito (si `ud`, precio por unidad) · r: alquiler al mes como parte del precio · m: metros · gasto: € al mes de comunidad y seguros por metro · rota: cada cuánto se va el inquilino · impago · sale: lo que tarda en alquilarse · ltv: lo que presta el banco */
export interface Tipo { id: TipoInm; n: string; un: string; pl: string; ic: string; vive: boolean; v: number; ud?: number; r?: number; m: [number, number]; gasto: number; rota: number; impago: number; sale: number; ltv: number; peso: number; min: number; x: string; ds?: string[]; obra: number }
export const TIPOS: Tipo[] = [
  { id: 'piso', n: 'Piso', un: 'un piso', pl: 'Pisos', ic: 'casa', vive: true, v: 1, m: [38, 130], gasto: 1.15, rota: 1, impago: 1, sale: 1, ltv: 1, peso: 10, min: 0, x: 'Lo de siempre: se alquila rápido y se vende bien.', obra: 1 },
  { id: 'estudio', n: 'Estudio', un: 'un estudio', pl: 'Estudios', ic: 'cama', vive: true, v: 1.05, m: [22, 37], gasto: 1.5, rota: 1.7, impago: 1.1, sale: 1.3, ltv: .95, peso: 3, min: 0, x: 'Barato de comprar. Entra y sale gente a menudo.', obra: 1.12 },
  { id: 'atico', n: 'Ático', un: 'un ático', pl: 'Áticos', ic: 'sol', vive: true, v: 1.3, m: [58, 190], gasto: 1.4, rota: .7, impago: .7, sale: .9, ltv: 1, peso: 2.4, min: 0, x: 'Terraza y luz. Se paga todo.', obra: 1.1 },
  { id: 'casa', n: 'Casa', un: 'una casa', pl: 'Casas', ic: 'casa', vive: true, v: .96, m: [140, 460], gasto: 1, rota: .5, impago: .6, sale: .6, ltv: .95, peso: 1.8, min: 1, x: 'Con jardín, garaje y sin vecinos arriba.', ds: ['sg', 'lc', 'hg', 'gr'], obra: 1.05 },
  { id: 'parking', n: 'Plaza de parking', un: 'una plaza de parking', pl: 'Parkings', ic: 'coche', vive: false, v: 0, ud: 24500, r: .0046, m: [11, 13], gasto: 2.2, rota: .8, impago: .35, sale: 1.6, ltv: 0, peso: 4, min: 0, x: 'Poco dinero, pocos problemas y poca emoción.', obra: .1 },
  { id: 'trastero', n: 'Trastero', un: 'un trastero', pl: 'Trasteros', ic: 'caja', vive: false, v: 0, ud: 9200, r: .0066, m: [4, 9], gasto: 1.6, rota: .9, impago: .5, sale: 1.3, ltv: 0, peso: 2.6, min: 0, x: 'Lo más barato que se puede comprar en Barcelona.', obra: .1 },
  { id: 'local', n: 'Local comercial', un: 'un local', pl: 'Locales', ic: 'llave', vive: false, v: .58, r: .0056, m: [42, 260], gasto: .9, rota: .32, impago: .85, sale: .28, ltv: .8, peso: 3, min: 0, x: 'Contratos largos. Si se queda vacío, puede tardar meses.', obra: .75 },
  { id: 'oficina', n: 'Oficina', un: 'una oficina', pl: 'Oficinas', ic: 'oficina', vive: false, v: .62, r: .005, m: [70, 480], gasto: 1.7, rota: .4, impago: .4, sale: .34, ltv: .8, peso: 2, min: 1, x: 'También puede ser la tuya y dejas de pagar alquiler.', ds: ['ei', 'mt', 'lc', 'sg', 'gr'], obra: .7 },
  { id: 'nave', n: 'Nave industrial', un: 'una nave', pl: 'Naves', ic: 'furgon', vive: false, v: .25, r: .0062, m: [320, 1700], gasto: .45, rota: .25, impago: .5, sale: .3, ltv: .75, peso: 1.6, min: 1, x: 'La quiere todo el que reparte paquetes.', ds: ['sm', 'sa', 'mt'], obra: .3 },
  { id: 'edificio', n: 'Edificio entero', un: 'un edificio', pl: 'Edificios', ic: 'edificio', vive: false, v: .66, r: .0038, m: [620, 2300], gasto: 1, rota: .12, impago: .7, sale: .5, ltv: .9, peso: 1, min: 2, x: 'Muchos inquilinos, una sola comunidad: la tuya.', obra: .9 },
  { id: 'hostal', n: 'Hostal', un: 'un hostal', pl: 'Hostales', ic: 'maleta', vive: false, v: 1.12, r: .0062, m: [260, 900], gasto: 2.4, rota: .2, impago: .4, sale: .4, ltv: .75, peso: .7, min: 2, x: 'Con licencia, que ya no se dan. Lleno en verano.', ds: ['cv', 'ei', 'gr', 'mt'], obra: .85 },
]
const POR = Object.fromEntries(TIPOS.map(t => [t.id, t])) as Record<string, Tipo>
export const tipoInm = (id?: string): Tipo => POR[id ?? 'piso'] ?? POR.piso
/** Maneras de alquilar una vivienda. k: renta respecto a la normal · rota y gasta: cuánto más se mueve y se estropea */
export const MODOS_ALQ = [
  { id: 'normal', n: 'Contrato largo', x: 'Cinco años, renta con tope y pocas sorpresas.', k: 1, rota: 1, gasta: 1, impago: 1 },
  { id: 'temporada', n: 'Por temporada', x: 'De uno a once meses. Más renta, huecos entre uno y otro.', k: 1.24, rota: 7, gasta: 1.8, impago: .6 },
  { id: 'habitaciones', n: 'Por habitaciones', x: 'La que más da y la que más llama por teléfono.', k: 1.36, rota: 4.5, gasta: 2.8, impago: 1.5, m2: 55 },
] as const
export const modoAlq = (id?: string) => MODOS_ALQ.find(m => m.id === id) ?? MODOS_ALQ[0]
