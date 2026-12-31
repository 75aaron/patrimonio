import type { Caracter } from '../datos/empresarios.ts'
import type { IdeaN, Idi, Linea } from './nuevo.ts'
import type { Relacion } from './relaciones.ts'
import type { DelGrupo, Hold } from './holding.ts'
import type { CasaMia, Hucha, Proy2 } from './ahorro.ts'
import type { Modelo, Sector } from '../datos/negocios.ts'
import type { Hueco } from '../datos/marcas.ts'
import type { Area, Mod } from '../datos/planes.ts'
import type { Mando, Parte, Propuesta } from './mando.ts'
import type { Encargo, Hecho2, Sirve } from './servicio.ts'
import type { Bien } from './bienes.ts'
import type { TipoInm } from '../datos/inmuebles.ts'
import type { Grupo } from './gente.ts'
import type { Libro, Pauta } from './libros.ts'
import type { Criterios } from './criterios.ts'
import type { Plaza } from './plazas.ts'
import type { Auto } from './reglas.ts'
import type { Huella } from './deshacer.ts'
import type { Familia } from './familia.ts'
import type { Estudio } from './prevision.ts'
import type { Politica } from './politica.ts'
import type { Pers, Revision } from './personas.ts'
import type { Cotiza } from './grupo.ts'
import type { Momento } from './momento.ts'
export type Cuenta = 'personal' | string
export interface Empleado { id: number; n: string; puesto: string; sueldo: number; prod: number; animo: number; desde: number; sabido: boolean; socio?: number; cara?: string
  /** Carácter (se descubre con el tiempo: vis 2 = se sabe) · estudios · años de oficio · prácticas · media jornada · cuánto puede mejorar · día del último curso */
  ras?: string[]; vis?: number; estudio?: string; centro?: string; anos?: number; edad?: number; beca?: boolean; media?: boolean; pot?: number; curso?: number
  /** Escalón de su carrera (ver datos/carrera.ts) · día del último ascenso · le has prometido uno */
  cat?: number; asc?: number; prom?: number
  /** Lo que le ha puesto quien manda cada trimestre · avisos seguidos · último bonus */
  rev?: Revision[]; avi?: number; crit?: Criterios; bon?: { d: number; e: number } }
export interface MesEmpresa { d: number; ventas: number; directos: number; personal: number; marketing: number; local: number; otros: number; intereses: number; neto: number; caja: number; kpi: number; /** Ventas y resultado de lo nuevo, ya incluidos en los totales */ lv?: number; ln?: number; /** Lo que te has pagado tú */ tu?: number }
export interface Empresa {
  id: string; n: string; neg: string; modelo: Modelo; forma: 'autonomo' | 'sl'; fundada: number; abre: number
  estado: 'tramite' | 'activa' | 'cerrada' | 'vendida' | 'concurso'
  caja: number; pct: number; socios: { n: string; pct: number }[]
  plantilla: Empleado[]; local: string; distrito: string; decor: Partial<Record<Hueco, string>>
  delega: boolean; sueldoPropio: number
  marca: number; satis: number
  ivaRep: number; ivaSop: number; porCobrar: { e: number; v: number; q: string }[]; porPagar: { e: number; v: number; q: string }[]
  mes: Omit<MesEmpresa, 'd' | 'neto' | 'caja' | 'kpi'>; meses: MesEmpresa[]
  fisc: { ventas: number; base: number; perdidas: number; aniosBen: number; ventasAnt: number; is: number }
  rojo: number; op: any; invertido: number; color: string; ultRonda?: { post: number; d: number }; clima: number
  /** Empezó sin dinero · dada de alta (undefined = sí) · día del alta · los números rojos salen de tu cuenta */
  cero?: boolean; alta?: boolean; altaDia?: number; bolsillo?: boolean
  /** Qué hace y para quién · reparto de anuncios · euros al mes por área · lo que ya se nota (0 a 1) · proyectos en marcha y terminados */
  plan?: Plan0; mix?: Record<string, number>; areas?: Partial<Record<Area, number>>; niv?: Record<Area, number>; proys?: { id: string; fin: number }[]; hechos?: string[]
  /** Ofertas de empleo abiertas y gente que ya ha dicho que sí (ver fichajes.ts) */
  ofertas?: any[]; entran?: any[]
  /** Contrato de la oficina: fin del plazo obligatorio y fianza · oficina en obras a la que os mudáis */
  contrato?: { fin: number; fianza: number }; mudanza?: { local: string; d: string; dia: number }
  /** Historia del mundo a la que se ha sumado, con cuánto empuje, y lo que gastó en ello */
  ola?: { h: string; f: number; e: number }
  /** Normas de cada departamento · empujones que duran unas semanas · última vez que se hizo cada cosa · objetivo del trimestre · empresa que la compró */
  pol?: Record<string, string>; imp?: { n: string; m: Mod; fin: number }[]; usos?: Record<string, number>; reto?: Reto; matriz?: string; /** Si es un holding, cómo lo llevas */ hold?: Hold; /** Lo que le llega de su grupo */ grupoDe?: DelGrupo
  /** Hasta dónde decide cada responsable · a quién has puesto al frente · lo que te proponen · lo que han decidido */
  /** Los responsables te preguntan en vez de decidir · lo que la dirección no puede cambiar hasta ese día, porque se lo has corregido */
  pide?: boolean; quieto?: Record<string, number>
  /** El precio o la publicidad los cambia el equipo en vez de tú · reparten ellos los anuncios entre canales */
  cede?: { precio?: boolean; ads?: boolean; nuevo?: boolean }; reparte?: boolean
  /** Productos, líneas y áreas que ha sacado · investigación · lo que propone el equipo */
  lin?: Linea[]; idi?: Idi; ideas?: IdeaN[]
  mando?: Record<string, Mando>; frente?: Record<string, number>; prop?: Propuesta[]; parte?: Parte[]
  /** Equipos grandes sin nombre · carteras de quienes invierten · lo que se les permite · informe del departamento de estudios */
  grupos?: Grupo[]; plazas?: Plaza[]; libros?: Libro[]; pauta?: Pauta; estudio?: Estudio
  /** Cómo se cuida a la gente · oficinas además de la principal · países donde se vende */
  pers?: Pers; otras?: { l: string; d: string; n: number }[]; paises?: { p: string; d: number; /** 0 a 1: cuánto se nota ya */ k?: number }[]
  /** Acciones en bolsa */
  cot?: Cotiza
}
/** Objetivo del trimestre: qué se mide, de dónde se parte, a dónde hay que llegar y cuánto se ha apostado. */
export interface Reto { q: 'ventas' | 'beneficio' | 'clientes'; niv: number; ini: number; v: number; d: number; fin: number }
export interface Plan0 { idea: string; texto?: string; pub: string; pos: string; cobro?: string }
export interface Prestamo { id: string; a: Cuenta; n: string; pend: number; ini: number; tin: number; cuota: number; meses: number; aval: boolean; inm?: string; impagos: number }
export interface Inmueble {
  id: string; de: Cuenta; dir: string; distrito: string; m2: number; estado: number; compra: number; gastos: number; dia: number; ajuste: number; sol: [number, number]
  uso: 'vacio' | 'alquilado' | 'obra' | 'venta' | 'vivienda' | 'propio'; renta: number; anuncio?: { tipo: 'venta' | 'alquiler'; precio: number; desde: number }
  obra?: { fin: number; nivel: 'lavado' | 'integral' | 'lujo'; coste: number }; impago?: number
  /** Qué es (sin nada, un piso) · cómo se alquila · empresa tuya que lo usa · una agencia lo alquila por ti */
  tipo?: TipoInm; modo?: string; para?: string; agencia?: boolean
}
export interface Promocion { id: string; de: Cuenta; dir: string; distrito: string; viv: number; m2: number; suelo: number; fase: 'licencia' | 'preventa' | 'obra' | 'entrega'; hasta: number; pre: number; vendidas: number; cobrado: number; credito: number; gastado: number; precioM2: number; costeM2: number; inicio: number }
/** `h`: tecnología de moda en la que trabaja */
export interface Startup { /** cuenta que puso el dinero */ de?: Cuenta; h?: string; id: string; n: string; que: string; pct: number; puesto: number; val: number; dia: number; salud: number; caja: number; estado: 'viva' | 'muerta' | 'vendida'; ult: string }
export interface Rival { n: string; real: boolean; peso: number; precio: number; calidad: number; salud: number; genio: number; activo: boolean }
export interface Mercado { rivales: Rival[]; tend: number; tendMeses: number; tendN: string; ads: number }
export interface Oportunidad { id: string; tipo: 'momento' | 'piso' | 'solar' | 'startup' | 'empresa' | 'encargo' | 'subasta' | 'lote' | 'contacto'; t: string; txt: string; vence: number; dat: any; distrito?: string }
export interface Decision { id: string; ev: string; dia: number; vence: number; dat: any }
/** `h`: historia de la que habla · `v`: valores que toca */
export interface Noticia { d: number; t: string; x?: string; k: 'economia' | 'mercado' | 'tuyo' | 'rival' | 'bien' | 'mal' | 'mundo' | 'empresa' | 'politica'; h?: string; v?: string[] }
/** Una historia del mundo: guerra, tecnología nueva o moda. `f`: fase · `df`: cuándo empezó la fase · `fin`: cuándo acaba · `nov`: próxima novedad · `z`: fuerza · `c`: cronología. */
export interface Hecho { id: string; k: 'guerra' | 'auge' | 'moda'; d: string; f: string; dia: number; df: number; fin: number; nov: number; z: number; c: [number, string][]; ref?: number }
export interface Golpeando { k: string; a: number; p: number; t: number }
export interface Portada { t: string; x: string; h?: string; c?: string; sube: string[]; baja: string[]; mal: boolean }
export interface Rumor { t: string; d: number; fin: number }
/** El mundo de fuera: historias en marcha, golpes que aún se notan y lo que mira todo inversor. */
export interface Exterior { hechos: Hecho[]; antes: { k: string; d: string; t: string; dia: number; fin: number }[]; golpes: Golpeando[]; bce: number; vix: number; pmi: number; prima: number; ciclo: number; ipc?: number; rumores: Rumor[]; hist: [d: number, vix: number, miedo: number, bono: number, pmi: number, bce: number][]; portada?: Portada }
export interface Posicion { n: number; coste: number }
/** Compra, venta o dividendo, tal como lo guarda la app de bolsa. */
export interface Operacion { d: number; t: string; k: 'c' | 'v' | 'd'; n: number; p: number; e: number; g?: number; com?: number }
/** Día, valor, lo que costó y lo ya ganado (ventas y dividendos). */
export interface Inversion { h: [number, number, number, number][]; ops: Operacion[]; real: number; div: number; com: number }
export interface Orden { id: string; c: Cuenta; t: string; k: 'compra' | 'venta' | 'tope'; lim: number; e: number; d: number }
export interface Plan { c: Cuenta; t: string; e: number }
export type Fase = 'expansion' | 'desaceleracion' | 'recesion' | 'recuperacion'
export interface Macro {
  fase: Fase; mesesFase: number; pib: number; ipc: number; euribor: number; paro: number; confianza: number; credito: number; vivienda: number; alquiler: number; precios: number; sueldos: number; ads: number; vc: number; eurusd: number; obra: number; liquidez: number
  demanda: Record<Sector, number>; crisis: { id: string; aviso: number; dura: number; fuerza: number; activa: boolean; pistas: number }[]; hist: { d: number; pib: number; ipc: number; euribor: number; paro: number; vivienda: number }[]
}
export interface Bolsa { z: Record<string, number>; s: Record<string, number>; sig: number; x: number[]; q: number[]; p: number[]; ayer: number[]; hist: number[][]; ruido: number[]; dia?: number[][]
  /** Temas (defensa, chips…) · petróleo, en logaritmo sobre el precio de salida · beneficio ya publicado de cada empresa y sus últimos cinco trimestres */
  t: Record<string, number>; br: number; rep: number[]; trim: number[][]
  /** PER medio de los últimos dos años de cada empresa, en logaritmo sobre el de salida */
  med: number[] }
export interface Jugador {
  n: string; origen: string; efectivo: number; empleo: null | { n: string; bruto: number; horas: number; desde: number }
  hab: { ventas: number; tecnica: number; obra: number; finanzas: number; gestion: number }
  energia: number; red: number; credito: number; horas: Record<string, number>; baja: number
  hogar: string; hogarPropio?: string; nivel: number; ropa: string; /** Lo que te pones a diario; «ropa» es lo que llevas hoy. */ diario?: string; looks?: Partial<Record<'finde' | 'noche' | 'deporte', string>>; armario: string[]; /** `km` conducidos · `golpe`: lo que cuesta arreglarlo */ cosas: { id: string; e: number; v: number; d: number; km?: number; golpe?: number; /** Los golpes de la chapa y lo que se ha roto. */ dano?: import('../mundo/dano.ts').Dano; /** Lo roto, con palabras. */ roto?: string }[]
  /** Lo que llevas puesto y lo que conduces ('' es nada; sin elegir, lo mejor que tienes) */
  lleva?: { reloj?: string; coche?: string; bolso?: string; joyas?: string[] }
  /** Quien trabaja para ti: gente, encargos de cada semana, recados en marcha, lo que han hecho y aspirantes */
  casa?: { g: Sirve[]; fijo: Record<string, { on: boolean; tope?: number }>; rec: Encargo[]; parte: Hecho2[]; busca?: { r: string; d: number; l: Sirve[] } }
  aspecto: { piel: number; pelo: number; tono: number; cuerpo: number; sexo?: number; cara?: string; edad?: number; fuerza?: number; guapo?: number }
  /** Lo que entrenas y cómo te cuidas. */ fis?: import('./fisico.ts').Fisico
  fisc: { trabajo: number; ret: number; actividad: number; ahorro: number; retA: number }; deudaHacienda: { e: number; v: number }[]
  /** Fianza entregada en tu casa actual · desde cuándo vives ahí · casa que has pedido y día en que te contestan */
  fianza?: number; desdeCasa?: number; busca?: { id: string; d: number; c: number; p: number }
  /** ánimo y gente cercana (0 a 100) · viaje en curso · planes vividos · negocios a medias con conocidos */
  animo?: number; cercanos?: number; fuera?: { id: string; fin: number }; recuerdos?: { id: string; d: number }[]; tratos?: { x: string; v: number; d: number; fin: number }[]
  gim?: boolean; insolvente: number; buscando: number; paro: number; prestigio: number
}
export interface Estado {
  v: number; semilla: number; rng: number; dia: number; cont: number; j: Jugador; macro: Macro; bolsa: Bolsa
  empresas: Empresa[]; mercados: Record<string, Mercado>; prestamos: Prestamo[]; inmuebles: Inmueble[]; promos: Promocion[]; startups: Startup[]; /** inversiones con plazo */ momentos?: Momento[]
  carteras: Record<Cuenta, Record<string, Posicion>>; inv: Record<Cuenta, Inversion>; sigue: string[]; ordenes: Orden[]; planes: Plan[]; ops: Oportunidad[]; decisiones: Decision[]; noticias: Noticia[]; mundo: Exterior
  /** `racha`: meses seguidos cumpliendo lo que pide la siguiente etapa */
  racha?: number
  /** forma de ser, con quién te llevas, dinero fuera de la bolsa, proyectos y casas de fuera */
  car?: Caracter; modo?: string; rel?: Record<string, Relacion>; /** Gente que has conocido saliendo, y la noche en la que estás. */ contactos?: import('../datos/empresarios.ts').Empresario[]; noche?: import('./salir.ts').Noche; ahorro?: Hucha[]; proy2?: Proy2[]; casas?: CasaMia[]; bienes?: Bien[]
  /** Quién gobierna, qué leyes se votan y cuáles están en vigor */
  pol?: Politica
  etapa: number; hist: { d: number; v: number }[]; meta: string | null; logros: string[]; vistos: Record<string, number>; aviso: { t: string; d: number; x?: string; e?: string; k?: string; h?: number; c?: number; n?: string }[]; auto?: Auto; /** Lo que se ha decidido, con lo que hace falta para volver atrás. */ huellas?: Huella[]
  /** Tu edad, tu pareja, tus hijos, tu salud y quien estuvo antes que tú */
  fam?: Familia
}
