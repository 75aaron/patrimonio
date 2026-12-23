// Los sitios de Barcelona a los que puedes ir. Direcciones reales; los precios de cada gestión están en motor/sitios.ts.
// x, y = metros al este y al norte del centro del mapa (41,392 N · 2,165 E).
export interface Sitio { id: string; n: string; que: string; dir: string; xy: [number, number]; ic: string; frase: string; foto?: string }
export const SITIOS: Sitio[] = [
  { id: 'banco', n: 'CaixaBank', que: 'Banco', dir: 'Avinguda Diagonal, 621', xy: [-3065, -522], ic: 'banco', foto: 'banco', frase: 'Aquí se piden préstamos. Prestan según lo que ganas, y también según cómo entras por la puerta.' },
  { id: 'notaria', n: 'Notaría de Rambla de Catalunya', que: 'Notaría', dir: 'Rambla de Catalunya, 88', xy: [-317, 22], ic: 'pluma', foto: 'notaria', frase: 'Sociedades, socios y compraventas. Nada existe del todo hasta que se firma aquí.' },
  { id: 'cafeteria', n: 'Federal Café', que: 'Cafetería', dir: 'Carrer del Parlament, 39', xy: [-184, -1811], ic: 'cafe', foto: 'cafeteria', frase: 'Media Barcelona trabaja aquí con el portátil. Buen sitio para encontrar socio.' },
  { id: 'restaurante', n: 'Via Veneto', que: 'Restaurante', dir: 'Carrer de Ganduxer, 10', xy: [-2046, 100], ic: 'cubiertos', foto: 'restaurante', frase: 'Se cierran más tratos en los postres que en las salas de reuniones.' },
  { id: 'gimnasio', n: 'DiR Claris', que: 'Gimnasio', dir: 'Carrer de Casp, 34', xy: [601, -167], ic: 'pesas', foto: 'gimnasio', frase: 'Una hora aquí te devuelve la energía que te quita el resto de la semana.' },
  { id: 'escuela', n: 'IESE Business School', que: 'Escuela de negocios', dir: "Avinguda de Pearson, 21", xy: [-4359, 511], ic: 'birrete', foto: 'escuela', frase: 'Cursos cortos y un programa de dirección que abre muchas puertas.' },
  { id: 'activa', n: 'Barcelona Activa', que: 'Ayuda pública para emprender', dir: 'Carrer de la Llacuna, 162', xy: [2280, 1400], ic: 'brote', foto: 'escuela', frase: 'La agencia del Ayuntamiento. Asesoría y talleres gratis para quien empieza.' },
  { id: 'inversores', n: 'Pier01, Barcelona Tech City', que: 'Startups e inversores', dir: 'Plaça de Pau Vila, 1', xy: [1770, -1234], ic: 'cohete', foto: 'inversores', frase: 'Más de cien startups y los fondos que las buscan, en el mismo edificio frente al puerto.' },
  { id: 'almacen', n: 'Polígono del Bon Pastor', que: 'Almacén y proveedores', dir: 'Carrer de la Ciutat d’Asunción', xy: [3424, 4300], ic: 'cajas', foto: 'almacen', frase: 'Quien viene en persona consigue mejor precio que quien manda un correo.' },
  { id: 'sastreria', n: 'Santa Eulalia', que: 'Sastrería', dir: 'Passeig de Gràcia, 93', xy: [-309, 356], ic: 'percha', foto: 'sastreria', frase: 'Visten a la ciudad desde 1843. La ropa cambia cómo te escuchan.' },
  { id: 'coches', n: 'Concesionarios', que: 'Coches y motos', dir: "Carrer d'Aragó", xy: [-1361, -745], ic: 'coche', frase: 'Desde una bicicleta hasta lo que nadie necesita.' },
  { id: 'relojes', n: 'Unión Suiza', que: 'Relojería', dir: 'Avinguda Diagonal, 482', xy: [-735, 500], ic: 'reloj', frase: 'Relojes que dan la hora y alguna cosa más.' },
  { id: 'galeria', n: 'Sala Parés', que: 'Galería de arte', dir: 'Carrer de Petritxol, 5', xy: [727, -1022], ic: 'marco', frase: 'La galería más antigua de la ciudad. Picasso expuso aquí.' },
  { id: 'marina', n: 'Marina Port Vell', que: 'Barcos', dir: 'Carrer de l’Escar, 26', xy: [1553, -1645], ic: 'barco', frase: 'Amarres para esloras que no caben en ningún otro puerto de la ciudad.' },
]
export const sitio = (id?: string) => SITIOS.find(s => s.id === id)
/** Tiendas sin interior propio: enseñan esa categoría de compras. */
export const TIENDA: Record<string, string> = { coches: 'coche', relojes: 'reloj', galeria: 'arte', marina: 'barco' }
