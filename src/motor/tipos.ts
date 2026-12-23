import type { Modelo, Sector } from '../datos/negocios.ts'
import type { Hueco } from '../datos/marcas.ts'
export type Cuenta = 'personal' | string
export interface Empleado { id: number; n: string; puesto: string; sueldo: number; prod: number; animo: number; desde: number; sabido: boolean }
export interface MesEmpresa { d: number; ventas: number; directos: number; personal: number; marketing: number; local: number; otros: number; intereses: number; neto: number; caja: number; kpi: number }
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
}
export interface Prestamo { id: string; a: Cuenta; n: string; pend: number; ini: number; tin: number; cuota: number; meses: number; aval: boolean; inm?: string; impagos: number }
export interface Inmueble {
  id: string; de: Cuenta; dir: string; distrito: string; m2: number; estado: number; compra: number; gastos: number; dia: number; ajuste: number; sol: [number, number]
  uso: 'vacio' | 'alquilado' | 'obra' | 'venta' | 'vivienda'; renta: number; anuncio?: { tipo: 'venta' | 'alquiler'; precio: number; desde: number }
  obra?: { fin: number; nivel: 'lavado' | 'integral' | 'lujo'; coste: number }; impago?: number
}
export interface Promocion { id: string; de: Cuenta; dir: string; distrito: string; viv: number; m2: number; suelo: number; fase: 'licencia' | 'preventa' | 'obra' | 'entrega'; hasta: number; pre: number; vendidas: number; cobrado: number; credito: number; gastado: number; precioM2: number; costeM2: number; inicio: number }
export interface Startup { id: string; n: string; que: string; pct: number; puesto: number; val: number; dia: number; salud: number; caja: number; estado: 'viva' | 'muerta' | 'vendida'; ult: string }
export interface Rival { n: string; real: boolean; peso: number; precio: number; calidad: number; salud: number; genio: number; activo: boolean }
export interface Mercado { rivales: Rival[]; tend: number; tendMeses: number; tendN: string; ads: number }
export interface Oportunidad { id: string; tipo: 'piso' | 'solar' | 'startup' | 'empresa' | 'encargo' | 'subasta' | 'lote' | 'contacto'; t: string; txt: string; vence: number; dat: any; distrito?: string }
export interface Decision { id: string; ev: string; dia: number; vence: number; dat: any }
export interface Noticia { d: number; t: string; x?: string; k: 'economia' | 'mercado' | 'tuyo' | 'rival' | 'bien' | 'mal' }
export interface Posicion { n: number; coste: number }
export type Fase = 'expansion' | 'desaceleracion' | 'recesion' | 'recuperacion'
export interface Macro {
  fase: Fase; mesesFase: number; pib: number; ipc: number; euribor: number; paro: number; confianza: number; credito: number; vivienda: number; alquiler: number; precios: number; sueldos: number; ads: number; vc: number; eurusd: number; obra: number; liquidez: number
  demanda: Record<Sector, number>; crisis: { id: string; aviso: number; dura: number; fuerza: number; activa: boolean; pistas: number }[]; hist: { d: number; pib: number; ipc: number; euribor: number; paro: number; vivienda: number }[]
}
export interface Bolsa { z: Record<string, number>; s: Record<string, number>; sig: number; x: number[]; q: number[]; p: number[]; ayer: number[]; hist: number[][]; ruido: number[] }
export interface Jugador {
  n: string; origen: string; efectivo: number; empleo: null | { n: string; bruto: number; horas: number; desde: number }
  hab: { ventas: number; tecnica: number; obra: number; finanzas: number; gestion: number }
  energia: number; red: number; credito: number; horas: Record<string, number>; baja: number
  hogar: string; hogarPropio?: string; nivel: number; ropa: string; armario: string[]; cosas: { id: string; e: number; v: number; d: number }[]
  aspecto: { piel: number; pelo: number; tono: number; cuerpo: number; sexo?: number }
  fisc: { trabajo: number; ret: number; actividad: number; ahorro: number; retA: number }; deudaHacienda: { e: number; v: number }[]
  insolvente: number; buscando: number; paro: number; prestigio: number
}
export interface Estado {
  v: number; semilla: number; rng: number; dia: number; cont: number; j: Jugador; macro: Macro; bolsa: Bolsa
  empresas: Empresa[]; mercados: Record<string, Mercado>; prestamos: Prestamo[]; inmuebles: Inmueble[]; promos: Promocion[]; startups: Startup[]
  carteras: Record<Cuenta, Record<string, Posicion>>; ops: Oportunidad[]; decisiones: Decision[]; noticias: Noticia[]
  etapa: number; hist: { d: number; v: number }[]; meta: string | null; logros: string[]; vistos: Record<string, number>; aviso: { t: string; d: number }[]
}
