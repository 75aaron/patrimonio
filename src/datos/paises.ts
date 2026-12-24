// Países donde puede vender una empresa. tam: tamaño del mercado respecto a España · e: lo mínimo que cuesta entrar · dias: hasta vender · riesgo: sustos al año
export interface Pais { id: string; n: string; x: string; tam: number; e: number; dias: number; riesgo: number }
const P = (id: string, n: string, tam: number, e: number, dias: number, riesgo: number, x: string): Pais => ({ id, n, tam, e, dias, riesgo, x })
export const PAISES: Pais[] = [
  P('pt', 'Portugal', .24, 14e3, 60, .03, 'Lo más parecido a casa. Buen sitio para aprender a salir.'),
  P('fr', 'Francia', 1.7, 46e3, 120, .05, 'A dos horas en tren. Exigen hablar francés y contratos largos.'),
  P('it', 'Italia', 1.3, 38e3, 110, .06, 'Compran diseño y regatean hasta el último céntimo.'),
  P('de', 'Alemania', 2.7, 72e3, 150, .04, 'Tardan en fiarse. Después no se van.'),
  P('uk', 'Reino Unido', 2.1, 66e3, 150, .07, 'Aduanas, libras y clientes que lo compran todo por internet.'),
  P('nl', 'Países Bajos', .75, 32e3, 90, .04, 'Hablan inglés, prueban lo nuevo y pagan a tiempo.'),
  P('ma', 'Marruecos', .14, 18e3, 120, .1, 'Crece deprisa y tiene el puerto más grande de África.'),
  P('ae', 'Emiratos', .4, 95e3, 140, .08, 'Mucho dinero en muy poco sitio.'),
  P('mx', 'México', 1.2, 70e3, 170, .1, 'Ciento treinta millones de personas y el mismo idioma.'),
  P('br', 'Brasil', 1.4, 92e3, 210, .13, 'Enorme, alegre y con el sistema de impuestos más difícil del mundo.'),
  P('us', 'Estados Unidos', 13, 340e3, 260, .09, 'El mercado que lo cambia todo. Y el que más dinero se traga.'),
  P('in', 'India', 1.8, 120e3, 240, .13, 'Mil cuatrocientos millones de personas mirando el precio.'),
  P('jp', 'Japón', 2.5, 180e3, 260, .06, 'Ningún fallo se perdona y ningún cliente se pierde.'),
  P('cn', 'China', 9, 420e3, 330, .16, 'Gigante. Hace falta un socio de allí y mucha paciencia.'),
]
export const pais = (id: string) => PAISES.find(p => p.id === id)!
