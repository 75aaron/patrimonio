// Barcelona por distritos. Venta: idealista, noviembre 2026 (€/m² de oferta). Alquiler: idealista, octubre 2026.
// est = true cuando el distrito no aparecía en la fuente y la cifra es una estimación coherente con la media de la ciudad.
export interface Distrito { id: string; n: string; osm: string; venta: number; alquiler: number; oficina: number; prestigio: number; est?: boolean; estAlq?: boolean; calles: string[]; c: [number, number] }
export const DISTRITOS: Distrito[] = [
  { id: 'cv', n: 'Ciutat Vella', osm: 'Ciutat Vella', venta: 5020, alquiler: 23.0, oficina: 19, prestigio: 45, est: true, estAlq: true, c: [560, -1250], calles: ['Carrer de Ferran', 'Carrer Ample', 'Carrer de la Princesa', 'Carrer de Sant Pau', 'Carrer del Carme', 'Passeig del Born'] },
  { id: 'ei', n: 'Eixample', osm: "l'Eixample", venta: 6634, alquiler: 21.3, oficina: 27.2, prestigio: 78, c: [-150, 150], calles: ['Carrer de Mallorca', 'Carrer de València', "Carrer d'Aragó", 'Carrer de Muntaner', 'Passeig de Gràcia', 'Rambla de Catalunya', 'Carrer de Girona'] },
  { id: 'sm', n: 'Sants-Montjuïc', osm: 'Sants-Montjuïc', venta: 4480, alquiler: 20.3, oficina: 15.3, prestigio: 35, est: true, estAlq: true, c: [-2200, -2300], calles: ['Carrer de Sants', 'Carrer de Badal', 'Carrer de Blai', 'Carrer del Olzinelles', 'Carrer de la Creu Coberta'] },
  { id: 'lc', n: 'Les Corts', osm: 'les Corts', venta: 6250, alquiler: 19.3, oficina: 27.2, prestigio: 74, est: true, estAlq: true, c: [-3300, -300], calles: ['Avinguda Diagonal', 'Travessera de les Corts', 'Carrer de Numància', 'Avinguda de Pedralbes', 'Carrer de Déu i Mata'] },
  { id: 'sg', n: 'Sarrià-Sant Gervasi', osm: 'Sarrià - Sant Gervasi', venta: 7146, alquiler: 20.4, oficina: 22.6, prestigio: 95, estAlq: true, c: [-2300, 1500], calles: ['Carrer de Muntaner', 'Via Augusta', 'Carrer de Ganduxer', 'Carrer Major de Sarrià', 'Passeig de la Bonanova', 'Avinguda del Tibidabo'] },
  { id: 'gr', n: 'Gràcia', osm: 'Gràcia', venta: 5621, alquiler: 20.0, oficina: 19, prestigio: 62, c: [-700, 1500], calles: ['Carrer de Verdi', 'Carrer Gran de Gràcia', 'Travessera de Dalt', 'Carrer del Torrent de les Flors', 'Carrer de Bailèn'] },
  { id: 'hg', n: 'Horta-Guinardó', osm: 'Horta-Guinardó', venta: 3980, alquiler: 17.2, oficina: 13, prestigio: 34, est: true, estAlq: true, c: [100, 2900], calles: ['Passeig de Maragall', "Carrer d'Horta", 'Ronda del Guinardó', 'Carrer de Lepant', 'Avinguda Mare de Déu de Montserrat'] },
  { id: 'nb', n: 'Nou Barris', osm: 'Nou Barris', venta: 3278, alquiler: 15.9, oficina: 11.5, prestigio: 18, estAlq: true, c: [1100, 4700], calles: ['Passeig de Fabra i Puig', 'Via Júlia', 'Passeig de Verdum', 'Avinguda Meridiana', 'Carrer del Doctor Pi i Molist'] },
  { id: 'sa', n: 'Sant Andreu', osm: 'Sant Andreu', venta: 3976, alquiler: 16.9, oficina: 13, prestigio: 30, estAlq: true, c: [2300, 3700], calles: ['Carrer Gran de Sant Andreu', 'Rambla de Fabra i Puig', "Carrer d'Irlanda", 'Passeig de Torras i Bages', 'Carrer de la Sagrera'] },
  { id: 'mt', n: 'Sant Martí', osm: 'Sant Martí', venta: 5382, alquiler: 21.3, oficina: 19.6, prestigio: 58, estAlq: true, c: [2700, 700], calles: ['Rambla del Poblenou', 'Carrer de Pallars', 'Carrer de Pujades', 'Avinguda Diagonal', 'Carrer de Marina', 'Carrer de Sancho de Ávila'] },
]
export const distrito = (id: string) => DISTRITOS.find(d => d.id === id)!
/** Las viviendas se cierran entre un 5 y un 8 % por debajo del precio de oferta. */
export const DESCUENTO_CIERRE = .935
/** El contrato medio firmado (17,04 €/m²) queda por debajo del de oferta (20,5 €/m²) por el tope de zona tensionada. */
export const TOPE_ALQUILER = .83
export const REFORMA_M2 = { lavado: 380, integral: 1050, lujo: 2100 }
export const OBRA_NUEVA_M2 = 1645
