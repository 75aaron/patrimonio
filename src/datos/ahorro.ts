// Dónde poner tu dinero, más allá de la bolsa. Condiciones parecidas a las que hay hoy en España.
export interface Producto2 { id: string; g: 'seguro' | 'medio' | 'fuerte'; n: string; x: string; min: number; meses: number; /** interés fijo anual en puntos sobre el tipo del BCE, o rentabilidad media esperada */ sobre?: number; mu?: number; sd?: number; /** probabilidad anual de perder casi todo */ falla?: number; ic: string; luego?: string; paga?: boolean }
export const PRODUCTOS: Producto2[] = [
  { id: 'cuenta', g: 'seguro', n: 'Cuenta remunerada', x: 'Intereses cada mes. Lo sacas cuando quieras.', min: 100, meses: 0, sobre: -.7, ic: 'hucha', paga: true },
  { id: 'deposito', g: 'seguro', n: 'Depósito a un año', x: 'Interés fijo. Si lo rompes antes, pierdes los intereses.', min: 1000, meses: 12, sobre: -.05, ic: 'candado' },
  { id: 'letras', g: 'seguro', n: 'Letras del Tesoro a doce meses', x: 'Le prestas al Estado. De lo más seguro que hay.', min: 1000, meses: 12, sobre: .1, ic: 'banco' },
  { id: 'lingote', g: 'seguro', n: 'Lingotes de oro', x: 'Los guardas en tu caja fuerte y siguen el precio del oro.', min: 1500, meses: 0, ic: 'oro', luego: 'Se compran un 3 % más caros de lo que se venden.' },
  { id: 'efectivo', g: 'seguro', n: 'Billetes en la caja fuerte', x: 'No dan nada y la inflación se los come, pero están ahí.', min: 100, meses: 0, ic: 'caja2' },
  { id: 'corporativo', g: 'medio', n: 'Bonos de empresas', x: 'Pagan más que el Estado porque alguna quiebra.', min: 5000, meses: 48, sobre: 2.6, falla: .012, ic: 'papel', paga: true },
  { id: 'crowd', g: 'medio', n: 'Préstamo a una promoción de pisos', x: 'Entre muchos financiáis una obra. Uno de cada doce se retrasa o falla.', min: 500, meses: 20, sobre: 6.6, falla: .05, ic: 'inmuebles' },
  { id: 'solar', g: 'medio', n: 'Parte de una planta solar', x: 'Cobras cada mes por la luz que se vende durante doce años. Al acabar te devuelven algo menos de la mitad.', min: 3000, meses: 144, sobre: 6.4, falla: .004, ic: 'sol', paga: true },
  { id: 'vino', g: 'medio', n: 'Vino para guardar', x: 'Cajas de Vega Sicilia y Borgoña. Gana quien sabe esperar.', min: 2400, meses: 0, mu: .058, sd: .1, ic: 'copa', luego: 'Al vender, un 12 % se va en comisiones.' },
  { id: 'capital', g: 'fuerte', n: 'Fondo de capital riesgo', x: 'Treinta startups. Casi todas mueren y dos lo pagan todo. Ocho años sin tocarlo.', min: 10000, meses: 96, mu: .11, sd: .3, ic: 'cohete' },
  { id: 'privado', g: 'fuerte', n: 'Fondo que compra empresas', x: 'Las mejora y las vende. Seis años sin tocarlo.', min: 50000, meses: 72, mu: .115, sd: .17, ic: 'empresas' },
  { id: 'cine', g: 'fuerte', n: 'Producir una película', x: 'Casi ninguna recupera el dinero. Alguna lo multiplica, y tu nombre sale en los créditos.', min: 20000, meses: 26, mu: -.1, sd: .85, ic: 'foto' },
]
export const producto2 = (id: string) => PRODUCTOS.find(p => p.id === id)!
export const GRUPOS = { seguro: 'Para no perder', medio: 'Para ganar algo más', fuerte: 'Para arriesgar' } as const
/** Proyectos con nombre: cuestan, dan (o quitan) dinero cada mes y te cambian la vida. */
export interface Proyecto2 { id: string; n: string; l: string; e: number; mes: number; sd: number; sube: number; animo: number; pres: number; ic: string; x: string; gusto: string }
export const PROYECTOS: Proyecto2[] = [
  { id: 'huerto', n: 'Olivar en Siurana', l: 'Priorat', e: 86000, mes: 190, sd: 420, sube: .02, animo: 4, pres: 1, ic: 'brote', x: 'Mil doscientos árboles y un aceite con tu etiqueta.', gusto: 'montana' },
  { id: 'esports', n: 'Equipo de esports', l: 'Barcelona', e: 240000, mes: -1800, sd: 9500, sube: .03, animo: 3, pres: 2, ic: 'pantalla', x: 'Cinco chavales de veinte años y dos millones de espectadores.', gusto: 'musica' },
  { id: 'sala', n: 'Sala de conciertos', l: 'Poblenou', e: 460000, mes: 1900, sd: 5200, sube: .015, animo: 6, pres: 3, ic: 'megafono', x: 'Seiscientas personas cada viernes y tu mesa al lado del escenario.', gusto: 'musica' },
  { id: 'futbol', n: 'Club de fútbol de Segunda RFEF', l: 'Badalona', e: 1250000, mes: -9500, sd: 16000, sube: 0, animo: 9, pres: 6, ic: 'trofeo', x: 'Cada junio puede subir o bajar. La grada sabe dónde te sientas.', gusto: 'futbol' },
  { id: 'galeriap', n: 'Galería de arte', l: 'Carrer de Consell de Cent', e: 620000, mes: 1100, sd: 11500, sube: .025, animo: 5, pres: 5, ic: 'marco', x: 'Descubres artistas antes que los museos. O eso esperas.', gusto: 'arte' },
  { id: 'hotelito', n: 'Hotel de nueve habitaciones', l: 'Ciutadella, Menorca', e: 2700000, mes: 12500, sd: 9000, sube: .03, animo: 6, pres: 5, ic: 'cama', x: 'Lleno de mayo a octubre. En invierno solo viento.', gusto: 'mar' },
  { id: 'bodega', n: 'Bodega con viñas viejas', l: 'Priorat', e: 3400000, mes: 7800, sd: 14000, sube: .035, animo: 7, pres: 7, ic: 'copa', x: 'Cuarenta mil botellas al año y una espera de cuatro para la primera.', gusto: 'comer' },
  { id: 'fundacion', n: 'Tu fundación', l: 'Barcelona', e: 1000000, mes: -14000, sd: 0, sube: 0, animo: 10, pres: 12, ic: 'corazon', x: 'Becas para quien empieza con lo que empezaste tú.', gusto: 'cultura' },
  { id: 'estudiocine', n: 'Productora de cine', l: 'Terrassa', e: 5200000, mes: 9000, sd: 95000, sube: .02, animo: 6, pres: 9, ic: 'foto', x: 'Tres películas al año. Con que funcione una, basta.', gusto: 'cultura' },
  { id: 'circuitoq', n: 'Escudería en el Mundial de Moto3', l: 'Montmeló', e: 7800000, mes: -48000, sd: 90000, sube: .02, animo: 11, pres: 11, ic: 'coche', x: 'Dieciocho carreras, dos pilotos y tu nombre en el carenado.', gusto: 'coches' },
]
export const proyecto2 = (id: string) => PROYECTOS.find(p => p.id === id)!
