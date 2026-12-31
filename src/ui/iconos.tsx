// Iconos, emblemas y retratos. Trazo recto y esquinas cortadas, como los chaflanes del Eixample.
import { RUTA } from '../ruta.ts'
import { CARAS, caraNombre, esMujer } from '../datos/caras.ts'
const D: Record<string, string> = {
  ciudad: 'M3 21V9l5-3v15M8 21V4l6-2v19M14 21V10l7 3v8M2 21h20M11 7v0M11 11v0M11 15v0M17.500 15v0M17.500 18v0',
  sitios: 'M12 21.500 5.500 13V6.500L9 3h6l3.500 3.500V13zM9.500 9.500 12 7l2.500 2.500L12 12z',
  empresas: 'M3 8h18v12H3zM8.500 8V5.500L10 4h4l1.500 1.500V8M3 13h7M14 13h7M10 11.500h4v3.500h-4z',
  inmuebles: 'M4 21V10l8-7 8 7v11zM9.500 21v-6.500h5V21M9 10.500h6',
  inversiones: 'M3 3v18h18M7 15l4-5 3.500 3L21 5M16.500 5H21v4.500',
  banco: 'M3 9.500 12 3.500l9 6zM5 9.500V18M9.700 9.500V18M14.300 9.500V18M19 9.500V18M3 18h18v3H3z',
  vida: 'M8.500 4.500 10.500 2.500h3l2 2v4l-2 2.500h-3l-2-2.500zM4 21.500V17l3.500-3h9l3.500 3v4.500',
  noticias: 'M4 3.500h13V20.500H6l-2-2zM17 8.500h3.500V18.500l-2 2H15M7.500 7.500h6v4h-6zM7.500 15h6M7.500 17.500h4',
  menu: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
  partida: 'M4 5.500h16M4 12h16M4 18.500h16M8 3.500v4M16 10v4M10.500 16.500v4',
  decidir: 'M12 2.500 21.500 12 12 21.500 2.500 12zM12 7.500v5.500M12 16v.5',
  casa: 'M3.500 11 12 3.500 20.500 11M6 9.500V20.500h12V9.500M10 20.500V14h4v6.500',
  pluma: 'M4 20.500 5.500 14 16 3.500l4.500 4.500L10 18.500zM13.500 6l4.500 4.500M13 20.500h7.500',
  cafe: 'M4 9h13v7l-3 3.500H7L4 16zM17 10.500h3.500v4L17 16.500M8 3v3M12.500 3v3M3 22h15',
  cubiertos: 'M6 2.500v7M3.500 2.500V8L6 10l2.500-2V2.500M6 10v11.500M17 21.500V2.500l-3 4v7h3',
  pesas: 'M2.500 9.500v5M5.500 6.500v11M18.500 6.500v11M21.500 9.500v5M5.500 12h13',
  arriba: 'M5 15.500 12 8.500l7 7', abajo: 'M5 8.500l7 7 7-7', nota: 'M9 18V5l10-2v13M9 18a3 2.600 0 1 1-6 0 3 2.600 0 0 1 6 0zM19 16a3 2.600 0 1 1-6 0 3 2.600 0 0 1 6 0zM9 9l10-2', montana: 'M2.500 19.500 9 7l4 7 2.500-4 6 9.500zM7 11l2 1.500L11 11',
  cuna: 'M4 9v5l3 3h10l3-3V9zM12 9V3.500L18 6l2 3M7 17l-2 3.500M17 17l2 3.500M4 9H2.500M3.500 20.500h17', birrete: 'M12 4 1.500 9.500 12 15l10.500-5.500zM6 12v5.500l6 3 6-3V12M22 9.500v6.500',
  brote: 'M12 21.500V11M12 11C12 7 9 4.500 4 4.500 4 9 7 11.500 12 11M12 13.500c0-3.500 3-6 8-6 0 4.500-3 7-8 6M6 21.500h12',
  cohete: 'M9 15.500 5.500 12C7 7 11.500 3 19.500 3.500 20 11.500 16.500 17 12 18.500zM13 8.500h2.500V11H13zM5.500 12H2.500l3-4H8M12 18.500v3l4-3V16M5 16l-2 5 5-2',
  cajas: 'M3 12.500h8v8H3zM13 12.500h8v8h-8zM8 3.500h8v9H8zM7 12.500v3M17 12.500v3M12 3.500v3',
  percha: 'M12 9V7.500l2-1V4.500L12.500 3h-1L10 4.500M12 9 2.500 16v2.500h19V16z',
  coche: 'M3 17.500v-5L5.500 7h13L21 12.500v5zM3 12.500h18M5.500 17.500v2.500M18.500 17.500v2.500M6.500 15h2M15.500 15h2',
  volante: 'M8 3h8l5 5v8l-5 5H8l-5-5V8zM3 10.500h7l2 2 2-2h7M12 12.500V21',
  aviso: 'M12 3 22 20.500H2zM12 9.500v5M12 17.200v.6',
  suena: 'M3 9v6h4l5 4V5L7 9zM15.500 9l1.500 1.500v3L15.500 15M18.500 6.500 21 9v6l-2.500 2.500',
  calla: 'M3 9v6h4l5 4V5L7 9zM16 9.500l5 5M21 9.500l-5 5',
  agenda: 'M5 3h14v18H5zM9 3v18M12 8h4M12 11.500h4M2.500 7H7M2.500 12H7M2.500 17H7',
  maletin: 'M3 8h18v12H3zM8.500 8V5h7v3M3 13.500h18M12 12v3',
  planta: 'M7 14.500h10L15.500 21.500h-7zM12 14.500V8M12 10 6.500 8.500V4L12 7zM12 8l5.500-1.500V2.500L12 5.500z',
  balanza: 'M12 3v17.500M7 20.500h10M4 6.500h16M4 6.500 1.500 13.500h5zM20 6.500l-2.500 7h5z',
  edificio: 'M5 21V3h10v18M15 9h5v12M2.500 21h19M8.500 7h3M8.500 11h3M8.500 15h3',
  bolsa: 'M5 8h14l1.500 13h-17zM8.500 10.500V6L10 3.500h4L15.500 6v4.500',
  reloj: 'M8.500 6h7L19 9.500v5L15.500 18h-7L5 14.500v-5zM8.500 6 9 2.500h6l.5 3.500M8.500 18l.5 3.500h6l.5-3.500M12 9v3l2 1.500',
  marco: 'M3 3.500h18v17H3zM6.500 7h11v10h-11zM6.500 15l3.500-3.500 2.500 2.500 2-2 3 3',
  barco: 'M12 2.500V14M12 4l6.500 8H12M12 6.500 6.500 12H12M3 14.500h18l-3 5H6zM2.500 22h19',
  avion: 'M12 2.500 13.500 5v5l8 5v2l-8-2.500V19l2.500 2v1L12 21l-4 1v-1l2.500-2v-4.500L2.500 17v-2l8-5V5z',
  movil: 'M7 2.500h10v19H7zM7 5.500h10M7 18h10M11 19.800h2',
  codigo: 'M8 6.500 2.500 12 8 17.500M16 6.500 21.500 12 16 17.500M13.500 4l-3 16',
  terminal: 'M2.500 4h19v16h-19zM6 9l3 3-3 3M11.500 15.500h6',
  chispa: 'M12 2.500 14 10l7.500 2-7.500 2-2 7.500-2-7.500L2.500 12 10 10zM19 3v4M17 5h4',
  megafono: 'M3 10v4.500h4l10 5V5L7 10zM7 10v4.500M8 14.500 9.500 21H12l-1-5M20 9.500v5.500',
  caja: 'M3 7.500 12 3l9 4.500v9L12 21l-9-4.500zM3 7.500l9 4.500 9-4.500M12 12v9M7.500 5.200l9 4.600',
  gota: 'M12 2.500 6 11v5l3 4.500h6l3-4.500v-5zM9 15.500l1.500 2',
  lampara: 'M8 3h8l3.500 9h-15zM12 12v8.500M7.500 20.500h9M16 12v3.500',
  martillo: 'M5 4.500h9l3.500 3v3H14V8.500H5zM8 8.500V21.500h3V8.500',
  llave: 'M3 8 6 5h3.500L12.500 8v3.500L9.500 14.500H6L3 11.500zM12 10h9.500v4M17.500 10v3M7 9v1.500',
  rodillo: 'M3.500 4h14v5.500h-14zM17.500 6.500H21V12h-9v3M10.500 15h3v6.500h-3z',
  grua: 'M7 21.500V3l13 4.500H4M3.500 7.500V11h3.500M17 7.500V13M15.500 13h3v3h-3zM4 21.500h7M7 12l-0 0M7 7.500l5-2.500',
  columnas: 'M3 21h18M5 21V9M10 21V9M14 21V9M19 21V9M3 9h18V6L12 2.500 3 6z',
  persona: 'M9 3.500h6L17 6v3.500l-2.500 3h-5L7 9.500V6zM4 21v-3.500l3.500-3h9l3.500 3V21z',
  equipo: 'M6.500 5h4L12 7v3l-1.500 2h-4L5 10V7zM2.500 20v-3L5 14.500h7L14.500 17v3M15 5.500h3.500L20 7.500V10l-1.500 2H16M17 14.500h2L21.500 17v3',
  apreton: 'M2.500 7.500 6 6l6 1.500L18 6l3.500 1.500V15H19l-6 4.500-2.500-1-5-3.500H2.500zM12 7.500 8.500 11l1.500 1.500L13 11l5.500 4.500',
  oficina: 'M3 13h18M5 13v7.500M19 13v7.500M8 4h8v6.500H8zM12 10.500V13M13.500 16.500H19',
  escudo: 'M12 2.500 20 5.500V12L17 17.500l-5 4-5-4L4 12V5.500zM8.500 11.500l2.500 2.500 4.500-5',
  rayo: 'M13.500 2.500 4.500 14H11l-1 7.500 9.500-12H13z',
  estrella: 'M12 2.800l2.800 6 6.500.8-4.800 4.500 1.300 6.500-5.800-3.300-5.800 3.300 1.300-6.500L2.700 9.600l6.500-.8z',
  moneda: 'M8.500 3h7L21 8.500v7L15.500 21h-7L3 15.500v-7zM15 8.500l-1.500-1h-2L9.500 10v4l2 2.500h2l1.500-1M8 11h4.500M8 13.500h4.500',
  ok: 'M4.500 12.500 10 18 19.500 6.500',
  burger: 'M3.500 10.500 6 5.500h12l2.500 5zM3 13.500h18M4 16.500h16v2.500l-1.500 1.500h-13L4 19z',
  olla: 'M4.500 9h15v8.500l-2.500 3H7l-2.500-3zM2 9h20M2.500 12h2M19.500 12h2M9 9V5.500h6V9',
  pan: 'M4 11 6.500 6.500h11L20 11v8.500H4zM9 11l1.500-4.500M14 11l1.500-4.500M4 11h16',
  copa: 'M5 3.500h14L12 12zM12 12v8.500M8 20.500h8M8 7h8',
  helado: 'M7 10.500 12 21.500l5-11zM7 10.500V7L9.500 3.500h5L17 7v3.500M8.500 14h7',
  furgon: 'M2.500 7h12v10h-12zM14.500 10h4l3 3.500V17h-7M6 17v2.500M17.500 17v2.500M5 7V4h7v3M5 10.500h7',
  tijeras: 'M6 3.500 16 16.500M18 3.500 8 16.500M5 16.500h4v4H5zM15 16.500h4v4h-4z',
  chip2: 'M7 7h10v10H7zM10 10h4v4h-4zM9.500 3.500V7M14.500 3.500V7M9.500 17v3.500M14.500 17v3.500M3.500 9.500H7M3.500 14.500H7M17 9.500h3.500M17 14.500h3.500',
  hucha: 'M5 10l3-3h7l3 2.500 2.500.500v4.500L18 16v4h-3v-2.500H10V20H7v-4l-2-2zM15 11h.01M9.500 7l1-2.500h3l1 2.500',
  oro: 'M8 6h8l2 5.500H6zM4.500 13.500h6.500l1.500 6H2.500zM13 13.500h6.500l2 6h-9',
  pantalla: 'M3 4.500h18V16H3zM8.500 20h7M12 16v4M10.500 8v4.500l4-2.250z',
  papel: 'M5.500 3h9l4 4v14h-13zM14.500 3v4h4M8.500 11.500h7M8.500 15h7M8.500 18h4',
  flor: 'M12 9l3-3.500L12 2.500 9 5.500zM12 15l3 3.500-3 3-3-3zM9 12 5.500 15l-3-3 3-3zM15 12l3.500 3 3-3-3-3zM10 10h4v4h-4z',
  diente: 'M5 4.500 8.500 3 12 4.500 15.500 3 19 4.500V11l-2 3-1 7h-2.500L12 15.500 10.500 21H8l-1-7-2-3z',
  mano: 'M7 21.500v-5L4 12.500V9h2l2 2.500V4h2.500v6V2.500H13V10V4h2.500v7V7H18v8.500l-2 3v3z',
  huella: 'M8 13.500h8l2.500 4-2 3.500h-9l-2-3.500zM6 7.500h2.500V11H6zM15.500 7.500H18V11h-2.500zM9.500 3H12v4H9.500zM13 3h2.500v4H13z',
  raqueta: 'M8 3h6l4 4v5l-4 3.500h-3L7 12V7zM11 15.500 6 21.500l-2-2 5.500-5.500M11 7v0M14 7v0M11 10.500v0M14 10.500v0',
  cubo: 'M4 11h7v9.500H4zM13 11h7v9.500h-7zM8.500 3.500h7V11h-7zM6 15h3M15 15h3',
  cesta: 'M3 9.500h18L18.500 20h-13zM8 9.500 10 4M16 9.500 14 4M9 13v4M12 13v4M15 13v4',
  lavadora: 'M4.500 3h15v18h-15zM4.500 7.500h15M9.500 10.500h5l2 2v3l-2 2h-5l-2-2v-3zM7.500 5.300h2',
  cama: 'M3 20V6M3 16h18v4M21 16v-4l-2-2h-9v6M5.500 11h3v2.500h-3z',
  compas: 'M12 6 6 21M12 6l6 15M10 3h4v3h-4zM8.500 14.500h7M5 21h2M17 21h2',
  nube: 'M7 18.500h10.500a4 4 0 0 0 .6-7.950A6 6 0 0 0 6.700 9.200 4.700 4.700 0 0 0 7 18.500z', lluvia: 'M7 14.500h10.500a3.700 3.700 0 0 0 .6-7.350A6 6 0 0 0 6.700 5.700 4.400 4.400 0 0 0 7 14.500zM8 17.500l-1 3.500M12.500 17.500l-1 3.500M17 17.500l-1 3.500', luna: 'M20 14.500A8.500 8.500 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500z',
  sol: 'M9 6h6l3 3v6l-3 3H9l-3-3V9zM12 1.500V4M12 20v2.500M1.500 12H4M20 12h2.500M4.500 4.500 6 6M18 18l1.500 1.500M19.500 4.500 18 6M6 18l-1.500 1.500',
  cubeta: 'M5 9h14l-2 12H7zM5 9l2.500-5h9L19 9M9 13v4',
  paraguas: 'M2.500 12 6 6l6-3 6 3 3.500 6zM12 12v7l-1.500 2H9l-1-1.500M12 3V1.500',
  diamante: 'M7 4h10l4.500 6L12 21 2.500 10zM2.500 10h19M9 10l3 11 3-11-3-6z',
  gafas: 'M2.500 9h7.500v5l-2 2.500H4.500l-2-2.500zM14 9h7.500v5l-2 2.500H16L14 14zM10 11h4M2.500 9 5 5M21.500 9 19 5',
  camiseta: 'M8 3.500 3 7l2 4 2.500-1V20.500h9V10l2.500 1 2-4-5-3.500L14 6h-4z',
  mando: 'M6 7.500h12l4 5v6h-4L15.500 15h-7L6 18.500H2v-6zM7 10.500v3M5.500 12h3M16.500 10.500v0M18 13v0',
  tarjeta: 'M2.500 5h19v14h-19zM2.500 9.500h19M6 15h4', pulso: 'M2 12h5l2.500-6.500L14 18.500l2.500-6.500H22',
  anillo: 'M8.500 9.500h7l4 4v4l-4 4h-7l-4-4v-4zM9 9.500 7 5.500 9.500 2.500h5L17 5.500l-2 4M7 5.500h10', maleta: 'M3 8h18v12.500H3zM8.500 8V4h7v4M8 8v12.500M16 8v12.500', corazon: 'M12 20.500 3 11.500V7L6 4h3l3 3 3-3h3l3 3v4.500z', trofeo: 'M7 3.500h10V11l-3 3.500h-4L7 11zM7 5.500H3.500V9L7 11M17 5.500h3.500V9L17 11M12 14.500v3.500M8 20.500h8V18H8z', caja2: 'M4 4h16v16H4zM8 8h8v8H8zM12 10.500v3M10.500 12h3M20 8h1.500M20 16h1.500', 
  amplia: 'M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7', encoge: 'M20 10h-6V4M14 10l7-7M4 14h6v6M10 14l-7 7', lupa: 'M10.500 4.500a6 6 0 1 0 0 12 6 6 0 0 0 0-12M15 15l5.500 5.500M8 11.500l2-2 1.500 1.500 2-2.500',
  sube: 'M12 20V4M5.500 10.500 12 4l6.500 6.500', baja: 'M12 4v16M5.500 13.500 12 20l6.500-6.500',
  baja2: 'M4 8l8 8.500L20 8',
  mas: 'M12 4v16M4 12h16', menos: 'M4 12h16', cierra: 'M5 5l14 14M19 5 5 19', atras: 'M15.500 4 7.500 12l8 8', sigue: 'M8.500 4l8 8-8 8',
  busca: 'M7.500 3h6L17 6.500v5.500L13.500 15.500h-6L4 12V6.500zM15 13.500l6 7', ojo: 'M1.500 12 6.500 6.500h11l5 5.500-5 5.500h-11zM10 10.200h4v3.600h-4z',
  calendario: 'M3.500 5h17v15.500h-17zM3.500 10h17M8 2.500v5M16 2.500v5M8 14h3M13 14h3M8 17h3', orden: 'M5 3h14v18l-2.300-2-2.400 2-2.300-2-2.300 2-2.400-2L5 21zM8.500 8h7M8.500 11.500h7M8.500 15h4',
  mundo: 'M8.500 3h7L21 8.500v7L15.500 21h-7L3 15.500v-7zM3 12h18M12 3 8.500 12l3.500 9M12 3l3.500 9-3.500 9', camino: 'M5 21l4-18M19 21 15 3M12 4v2.500M12 10v3M12 17v3',
  rival: 'M4 3.500 14.500 14M20 3.500 9.500 14M3 13.500 10.500 21M21 13.500 13.500 21M5.500 18.500 3 21M18.500 18.500 21 21', cuentas: 'M4 2.500h16v19H4zM7.500 6h9v4h-9zM8 14v0M12 14v0M16 14v0M8 17.500v0M12 17.500v0M16 17.500v0',
  foto: 'M3 6.500h4.500L9 4h6l1.500 2.500H21V19.500H3zM9.500 10h5l1 3-1 3h-5l-1-3z', candado: 'M5 10.500h14V21H5zM8 10.500V6.500L10 4h4l2 2.500v4M12 14.500v3', palanca: 'M4 20.500h16M12 20.500V9M8 5.500 12 3l4 2.500V9H8z', diana: 'M8.500 3h7L21 8.500v7L15.500 21h-7L3 15.500v-7zM10 8h4l2 2v4l-2 2h-4l-2-2v-4zM12 11.500v1', papelera: 'M4 6.500h16M9 6.500V3.500h6v3M6 6.500 7 21h10l1-14.500M10 10v7.500M14 10v7.500',
}
/** De qué habla cada icono: su color es el mismo en todo el juego. */
const TEMA: Record<string, string> = {}; for (const [k, l] of Object.entries({
  verde: 'banco moneda hucha cuentas tarjeta caja oro patrimonio balanza', azul: 'inversiones bolsa sube baja baja2 arriba pulso diana orden', violeta: 'empresas oficina maletin edificio columnas chispa cohete trofeo rival codigo',
  turq: 'equipo persona apreton cuna vida mano birrete mundo ciudad compas', teja: 'inmuebles casa cama grua martillo llave lampara cubo cajas caja2 furgon planta camino lavadora cubeta rodillo', rojo: 'noticias aviso megafono corazon suena candado', ambar: 'agenda decidir calendario rayo sol estrella pan papel nota',
  rosa: 'copa cafe helado burger cubiertos percha camiseta reloj diamante anillo flor raqueta pesas cesta olla tijeras maleta foto montana gafas diente huella pluma marco', cielo: 'sitios avion barco coche volante movil chip2 pantalla terminal gota' })) for (const n of l.split(' ')) TEMA[n] = k
export const tema = (n: string) => TEMA[n] ?? 'gris'
export const I = ({ n, t = 20, g = 1.6 }: { n: string; t?: number; g?: number }) => <svg class="ic" data-k={tema(n)} width={t} height={t} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width={g} stroke-linecap="square" stroke-linejoin="miter" aria-hidden="true"><path d={D[n] ?? D.decidir} /></svg>
const huella = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0 }
const OCTO = 'M13 0H35L48 13V35L35 48H13L0 35V13Z'
const claro = (c: string) => { const n = parseInt(c.slice(1), 16); return ((n >> 16) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11) > 150 }
/** Emblema de una empresa: siempre el mismo para el mismo nombre. */
export function Logo({ n, c = '#2b6a9b', t = 44 }: { n: string; c?: string; t?: number }) {
  const h = huella(n), k = h % 6, p = n.replace(/[^\p{L}\p{N} ]/gu, '').split(' ').filter(Boolean), m = (p.length > 1 && h % 3 ? p[0][0] + p[1][0] : (p[0] ?? '?').slice(0, h % 2 ? 1 : 2)).toUpperCase(), ink = claro(c) ? '#15181a' : '#fff', id = 'l' + h.toString(36) + t
  return <svg class="logo" width={t} height={t} viewBox="0 0 48 48" role="img" aria-label={n}><defs><clipPath id={id}><path d={OCTO} /></clipPath><linearGradient id={id + 'g'} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".2" /><stop offset=".55" stop-color="#fff" stop-opacity="0" /><stop offset="1" stop-color="#000" stop-opacity=".24" /></linearGradient></defs><g clip-path={`url(#${id})`}><rect width="48" height="48" fill={c} />
    {k === 0 && <path d="M0 48 48 0V48Z" fill={ink} opacity=".13" />}{k === 1 && <path d="M0 36H48V48H0Z" fill={ink} opacity=".2" />}{k === 2 && <path d="M13 4H35L44 13V35L35 44H13L4 35V13Z" fill="none" stroke={ink} stroke-width="1.4" opacity=".7" />}{k === 3 && [0, 1, 2, 3, 4, 5].map(i => <path d={`M${-24 + i * 14} 48 ${24 + i * 14} 0`} stroke={ink} stroke-width="3" opacity=".12" />)}{k === 4 && <path d="M24 0V48M0 24H48" stroke={ink} stroke-width="1" opacity=".28" />}{k === 5 && <path d="M24 6 42 24 24 42 6 24Z" fill={ink} opacity=".15" />}
    <rect width="48" height="48" fill={`url(#${id}g)`} /></g><text x="24" y={k === 1 ? 28 : 31.5} text-anchor="middle" fill={ink} style={{ font: `${m.length > 1 ? 700 : 760} ${m.length > 1 ? 20 : 25}px 'Archivo Variable',sans-serif`, fontStretch: h % 4 < 2 ? '78%' : '112%', letterSpacing: m.length > 1 ? '-.03em' : 0 }}>{m}</text></svg>
}
/** Placa de un valor de bolsa, con su código. */
export const Placa = ({ t, k = 44 }: { t: string; k?: number }) => <svg class="logo" width={k} height={k} viewBox="0 0 48 48" aria-hidden="true"><path d={OCTO} fill="var(--p2)" /><path d="M13.300 .5H34.700L47.500 13.300V34.700L34.700 47.500H13.300L.5 34.700V13.300Z" fill="none" stroke="var(--lin)" /><text x="24" y="28.500" text-anchor="middle" fill="var(--ink)" style={{ font: `680 ${t.length > 4 ? 10.5 : t.length > 3 ? 13 : 15}px 'Archivo Variable',sans-serif`, fontStretch: '85%' }}>{t}</text></svg>
const FONDO = ['#c9cfc9', '#d6cdbf', '#c3cbd3', '#d5c8c4', '#cfd0c2', '#c8c4cf']
/** Retrato de una persona. Sin `id`, la cara sale del nombre. */
export const Cara = ({ id, n = '', t = 46, ed, g }: { id?: string; n?: string; t?: number; ed?: number; /** Buena cara, de 0 a 100. */ g?: number }) => { const c = id || caraNombre(n), q = ed === undefined || ed >= 14 && ed < 40 ? '' : ed < 14 ? 'n/' : ed < 50 ? '1/' : ed < 60 ? '2/' : ed < 70 ? '3/' : '4/'; if (ed !== undefined && ed < 3) return <span class="cara bebe" role="img" aria-label={n} style={{ width: t + 'px', height: t + 'px' }}><I n="cuna" t={t * .56} /></span>; return <span class="cara" style={{ width: t + 'px', height: t + 'px', background: `linear-gradient(160deg,#f3f1ec,${FONDO[huella(c) % 6]})` }}><img src={`${RUTA}foto/caras/${(g ?? 0) >= 68 && q !== 'n/' ? 'g/' : ''}${q}${c}.webp`} alt={n} width={t} height={t} loading="lazy" draggable={false} /></span> }
export { CARAS, esMujer }
export const IC_NEG: Record<string, string> = { cafeteria: 'cafe', restaurante: 'cubiertos', burger: 'burger', cocinaf: 'olla', panaderia: 'pan', cocteleria: 'copa', heladeria: 'helado', foodtruck: 'furgon', peluqueria: 'tijeras', estetica: 'flor', dental: 'diente', fisio: 'mano', veterinaria: 'huella', gimnasio: 'pesas', padel: 'raqueta', academia: 'birrete', guarderia: 'cubo', ropabarrio: 'percha', colmado: 'cesta', lavanderia: 'lavadora', hotel: 'cama', gestoria: 'cuentas', arquitectura: 'compas', solar: 'sol', limpieza: 'cubeta', audiovisual: 'foto', eventos: 'estrella', inmobiliaria: 'casa', ciber: 'escudo', correduria: 'paraguas', consejo: 'diana', joyeria: 'diamante', gafas: 'gafas', cafe: 'cafe', vinos: 'copa', mascotas: 'huella', deporte: 'camiseta', juego: 'mando', cursos: 'birrete', marketplace: 'apreton', fintech: 'tarjeta', saluddig: 'pulso',  dropship: 'caja', moda: 'percha', cosmetica: 'gota', hogar: 'lampara', nutricion: 'pesas', saaspyme: 'codigo', app: 'movil', ia: 'chispa', agencia: 'megafono', consultora: 'terminal', reformas: 'martillo', alquiler: 'llave', flip: 'rodillo', promotora: 'grua', gestora: 'columnas', aerolinea: 'avion', hoteles: 'cama', super: 'cesta', bebidas: 'copa', cine: 'pantalla', naviera: 'barco', energia: 'sol', bancoo: 'banco', futbol: 'trofeo', chips: 'chip2', cohetes: 'cohete', farma: 'gota', labia: 'chispa', coches: 'coche', pe: 'maletin', vc: 'brote', hf: 'pulso' }
export const IC_CAT: Record<string, string> = { coche: 'coche', reloj: 'reloj', barco: 'barco', aire: 'avion', arte: 'marco', joya: 'diamante', capricho: 'estrella', bolso: 'bolsa', diseno: 'casa', hogar: 'sol' }
