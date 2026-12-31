// Empresarios de la ciudad. Personas inventadas: cualquier parecido es casualidad.
export type Eje = 'riesgo' | 'trato' | 'palabra' | 'fama'
/** Cómo eres, de -100 a 100. riesgo: prudente ↔ atrevido · trato: duro ↔ cercano · palabra: oportunista ↔ de fiar · fama: discreto ↔ mediático */
export type Caracter = Record<Eje, number>
export const EJES: Record<Eje, { n: string; a: string; b: string }> = { riesgo: { n: 'Con el riesgo', a: 'Prudente', b: 'Atrevido' }, trato: { n: 'Con la gente', a: 'Exigente', b: 'Cercano' }, palabra: { n: 'Con los tratos', a: 'Oportunista', b: 'De palabra' }, fama: { n: 'Con los focos', a: 'Discreto', b: 'Mediático' } }
export interface Modo { id: string; n: string; nf?: string; x: string; c: Caracter }
export const MODOS: Modo[] = [
  { id: 'cercano', n: 'Cercano', nf: 'Cercana', x: 'La gente trabaja contigo porque quiere. Te cuesta decir que no.', c: { riesgo: 0, trato: 45, palabra: 30, fama: 0 } },
  { id: 'duro', n: 'Buen negociador', nf: 'Buena negociadora', x: 'Sacas mejores condiciones y haces menos amigos.', c: { riesgo: 15, trato: -45, palabra: 5, fama: -5 } },
  { id: 'visionario', n: 'Visionario', nf: 'Visionaria', x: 'Ves antes lo que viene. A veces demasiado antes.', c: { riesgo: 50, trato: 5, palabra: 10, fama: 25 } },
  { id: 'prudente', n: 'Prudente', x: 'Cada euro, pensado dos veces. Los bancos te adoran.', c: { riesgo: -45, trato: 5, palabra: 35, fama: -25 } },
  { id: 'escaparate', n: 'De escaparate', x: 'Todo el mundo sabe quién eres. También cuando algo sale mal.', c: { riesgo: 20, trato: 15, palabra: -15, fama: 55 } },
]
export interface Empresario { id: string; n: string; cara: string; ropa: string; edad: number; emp: string; que: string; sector: string; d: string; nivel: number; c: Caracter; frase: string; gusta: string[]; aporta: 'clientes' | 'dinero' | 'consejo' | 'pisos' | 'prensa' | 'personal' }
const C = (riesgo: number, trato: number, palabra: number, fama: number): Caracter => ({ riesgo, trato, palabra, fama })
/** nivel: 0 barrio · 1 empresa mediana · 2 ciudad · 3 fortuna. Hace falta reputación para que te reciban. */
export const EMPRESARIOS: Empresario[] = [
  { id: 'planas', n: 'Dolors Planas', cara: 'Business_Female_02', ropa: 'blazer', edad: 61, emp: 'Envasos Planas', que: 'Embalajes en Granollers desde 1974', sector: 'online', d: 'nb', nivel: 0, c: C(-40, 40, 70, -45), frase: 'En cincuenta años no he dejado un proveedor sin pagar.', gusta: ['familia', 'cultura'], aporta: 'consejo' },
  { id: 'cerezuela', n: 'Paco Cerezuela', cara: 'Male_Adult_03', ropa: 'smart', edad: 57, emp: 'Construcciones Cerezuela', que: 'Obra y reformas en Badalona', sector: 'construccion', d: 'sa', nivel: 0, c: C(10, -35, 55, -20), frase: 'Me das la mano y está firmado.', gusta: ['futbol', 'comer'], aporta: 'pisos' },
  { id: 'soley', n: 'Aina Soley', cara: 'Female_Adult_08', ropa: 'creativo', edad: 29, emp: 'Bruna', que: 'Marca de ropa con 200.000 seguidores', sector: 'online', d: 'gr', nivel: 0, c: C(35, 45, 5, 65), frase: 'Si no lo cuentas, no ha pasado.', gusta: ['musica', 'viajes'], aporta: 'prensa' },
  { id: 'benhamou', n: 'Rachid Benhamou', cara: 'Business_Male_05', ropa: 'traje', edad: 44, emp: 'Benhamou Import', que: 'Trae textil y alimentación de Tánger y Oporto', sector: 'cercania', d: 'cv', nivel: 0, c: C(5, 35, 50, -15), frase: 'Primero el té. Luego los números.', gusta: ['comer', 'familia'], aporta: 'clientes' },
  { id: 'ferrater', n: 'Guillem Ferrater', cara: 'Male_Adult_02', ropa: 'startup', edad: 36, emp: 'Ferrater Software', que: 'Programas de gestión para 900 clínicas', sector: 'tecnologia', d: 'sm', nivel: 1, c: C(-10, -5, 45, -55), frase: 'Crecer un veinte por ciento al año durante quince años. Eso es todo.', gusta: ['deporte', 'montana'], aporta: 'personal' },
  { id: 'etche', n: 'Martín Etcheverry', cara: 'Business_Male_06', ropa: 'blazer', edad: 41, emp: 'La Tribu', que: 'La agencia de publicidad de la que habla todo el mundo', sector: 'profesional', d: 'mt', nivel: 1, c: C(40, 40, -25, 70), frase: 'Vos dame cinco minutos y una servilleta.', gusta: ['musica', 'comer'], aporta: 'prensa' },
  { id: 'raman', n: 'Priya Raman', cara: 'Female_Adult_11', ropa: 'discreto', edad: 39, emp: 'Lumen Bio', que: 'Diagnóstico médico en el 22@', sector: 'tecnologia', d: 'sm', nivel: 1, c: C(55, 15, 60, 5), frase: 'Fallar pronto sale barato.', gusta: ['cultura', 'viajes'], aporta: 'dinero' },
  { id: 'zubieta', n: 'Nerea Zubieta', cara: 'Female_Adult_09', ropa: 'creativo', edad: 47, emp: 'Zubi', que: 'Dos estrellas y tres locales llenos', sector: 'hosteleria', d: 'ei', nivel: 1, c: C(15, -30, 45, 35), frase: 'El plato sale perfecto o no sale.', gusta: ['comer', 'cultura'], aporta: 'personal' },
  { id: 'ansurez', n: 'Javier Ansúrez', cara: 'Business_Male_01', ropa: 'medida', edad: 52, emp: 'Ansúrez Abogados', que: 'Despacho con muchos amigos en los despachos', sector: 'profesional', d: 'sg', nivel: 1, c: C(20, 10, -60, 50), frase: 'Las normas están para conocerlas muy bien.', gusta: ['futbol', 'golf'], aporta: 'clientes' },
  { id: 'lind', n: 'Sofia Lindqvist', cara: 'Female_Adult_01', ropa: 'smart', edad: 43, emp: 'Nordsol', que: 'Plantas solares de Lleida a Almería', sector: 'construccion', d: 'mt', nivel: 2, c: C(25, 20, 55, -5), frase: 'A veinte años vista casi nadie compite.', gusta: ['deporte', 'mar'], aporta: 'dinero' },
  { id: 'torra', n: 'Ignasi Torrabadella', cara: 'Male_Adult_08', ropa: 'medida', edad: 49, emp: 'Torrabadella Promocions', que: 'Medio Diagonal Mar es suyo', sector: 'construccion', d: 'lc', nivel: 2, c: C(60, -50, -20, 25), frase: 'El suelo bueno nunca es caro. Es tarde.', gusta: ['coches', 'golf'], aporta: 'pisos' },
  { id: 'brugues', n: 'Helena Brugués', cara: 'Business_Female_04', ropa: 'medida', edad: 50, emp: 'Brugués Capital', que: 'Compra empresas familiares y las hace crecer', sector: 'finanzas', d: 'sg', nivel: 2, c: C(-20, -35, 40, -40), frase: 'Tráeme tres años de cuentas y hablamos.', gusta: ['cultura', 'mar'], aporta: 'dinero' },
  { id: 'salvat', n: 'Toni Salvatella', cara: 'Male_Adult_16', ropa: 'gala', edad: 45, emp: 'Grup Nit', que: 'Cuatro discotecas y un club de playa', sector: 'hosteleria', d: 'cv', nivel: 2, c: C(65, 25, -55, 55), frase: 'De día se trabaja. De noche se cierran las cosas.', gusta: ['musica', 'mar'], aporta: 'clientes' },
  { id: 'okoye', n: 'Samuel Okoye', cara: 'Male_Adult_12', ropa: 'discreto', edad: 46, emp: 'Okoye Logistics', que: 'Trescientos camiones y un almacén en la Zona Franca', sector: 'online', d: 'sm', nivel: 2, c: C(15, 30, 65, -30), frase: 'Llega cuando digo que llega.', gusta: ['familia', 'futbol'], aporta: 'clientes' },
  { id: 'montcada', n: 'Lluc Montcada', cara: 'Business_Male_02', ropa: 'discreto', edad: 38, emp: 'Family office Montcada', que: 'Cuarta generación de una fortuna textil', sector: 'finanzas', d: 'lc', nivel: 3, c: C(-5, 15, 20, -60), frase: 'En casa no hablamos de dinero. Hablamos de generaciones.', gusta: ['mar', 'arte'], aporta: 'dinero' },
  { id: 'albinana', n: 'Mercè Albiñana', cara: 'Female_Adult_14', ropa: 'medida', edad: 64, emp: 'Grup Albiñana', que: 'Hoteles, bodegas y un sillón en el Cercle d’Economia', sector: 'hosteleria', d: 'sg', nivel: 3, c: C(-15, 20, 50, 15), frase: 'La ciudad es pequeña. Pórtate bien.', gusta: ['cultura', 'arte'], aporta: 'consejo' },
]
/** Quienes has conocido tú saliendo: viven en la partida y se dan de alta al abrirla. */
export const EXTRA = new Map<string, Empresario>()
export const empresario = (id: string) => (EMPRESARIOS.find(e => e.id === id) ?? EXTRA.get(id))!
/** Reputación que hace falta para que te cojan el teléfono. */
export const PUERTA = [0, 24, 42, 62]
