// La escalera de cada oficio: cómo se llama cada escalón, qué cobra y cuántos años hacen falta. Sueldos de Barcelona, en veces el sueldo base del puesto.
import type { Empleado } from '../motor/tipos.ts'
import { PUESTOS } from './negocios.ts'
import { esMujer } from './caras.ts'
/** n: nombre (hombre) · f: nombre (mujer) · sue: sueldo respecto a la base · anos: experiencia habitual · k: cuánto rinde más · manda: puede dirigir un departamento */
export interface Escalon { n: string; f: string; sue: number; anos: number; k: number; manda?: boolean; socio?: boolean }
const nom = (t: string): [string, string] => { const [a, b] = t.split('|'); return [a, b ?? a] }
const E = (t: string, sue: number, anos: number, k: number, o: Partial<Escalon> = {}): Escalon => { const [n, f] = nom(t); return { n, f, sue, anos, k, ...o } }
/** Inversión: la carrera de una gestora o un banco de inversión. */
const INVERSION: Escalon[] = [
  E('Analista en prácticas', .45, 0, .55), E('Analista', .92, 0, .9), E('Analista sénior', 1.2, 2, 1.12), E('Asociado|Asociada', 1.6, 4, 1.34), E('Vicepresidente|Vicepresidenta', 2.2, 7, 1.56, { manda: true }),
  E('Principal', 3, 10, 1.78, { manda: true }), E('Socio|Socia', 4.2, 13, 2.02, { manda: true, socio: true }), E('Socio principal|Socia principal', 6, 17, 2.3, { manda: true, socio: true })]
const SUE = [.45, .84, 1, 1.27, 1.62, 2.2], ANOS = [0, 0, 2, 5, 8, 12], KA = [.55, .86, 1, 1.14, 1.2, 1.26]
const cinco = (...t: string[]): Escalon[] => t.map((x, i) => E(x, SUE[i], ANOS[i], KA[i], { manda: i > 3 }))
const DESPACHO = (a: string, b: string): Escalon[] => cinco(`${a} en prácticas|${b} en prácticas`, `${a} júnior|${b} júnior`, `${a}|${b}`, `${a} sénior|${b} sénior`, 'Gerente', 'Socio del despacho|Socia del despacho').map((x, i) => i === 5 ? { ...x, socio: true } : x)
export const ESCALAS: Record<string, Escalon[]> = {
  analista: INVERSION,
  programador: cinco('Programador en prácticas|Programadora en prácticas', 'Programador júnior|Programadora júnior', 'Programador|Programadora', 'Programador sénior|Programadora sénior', 'Responsable técnico|Responsable técnica', 'Director de tecnología|Directora de tecnología'),
  marketing: cinco('Prácticas de marketing', 'Técnico júnior de marketing|Técnica júnior de marketing', 'Técnico de marketing|Técnica de marketing', 'Especialista sénior de marketing', 'Responsable de marketing', 'Director de marketing|Directora de marketing'),
  comercial: cinco('Prácticas comerciales', 'Comercial júnior', 'Comercial', 'Comercial sénior', 'Responsable de ventas', 'Director comercial|Directora comercial'),
  soporte: cinco('Prácticas de atención', 'Agente júnior', 'Agente de atención', 'Agente sénior', 'Responsable de atención', 'Director de clientes|Directora de clientes'),
  almacen: cinco('Prácticas de logística', 'Mozo de almacén|Moza de almacén', 'Almacén y envíos', 'Especialista en logística', 'Jefe de almacén|Jefa de almacén', 'Director de operaciones|Directora de operaciones'),
  oficial: cinco('Aprendiz de obra', 'Peón', 'Oficial de obra', 'Oficial de primera', 'Encargado de obra|Encargada de obra', 'Jefe de obra|Jefa de obra'),
  instalador: cinco('Aprendiz de instalación', 'Ayudante de instalación', 'Instalador|Instaladora', 'Instalador de primera|Instaladora de primera', 'Jefe de equipo|Jefa de equipo', 'Director técnico|Directora técnica'),
  cocina: cinco('Prácticas de cocina', 'Ayudante de cocina', 'Cocinero|Cocinera', 'Jefe de partida|Jefa de partida', 'Segundo de cocina|Segunda de cocina', 'Jefe de cocina|Jefa de cocina'),
  sala: cinco('Prácticas de sala', 'Ayudante de sala', 'Camarero|Camarera', 'Jefe de rango|Jefa de rango', 'Maître', 'Director de sala|Directora de sala'),
  asesor: DESPACHO('Asesor', 'Asesora'), consultor: DESPACHO('Consultor', 'Consultora'), abogado: cinco('Prácticas de derecho', 'Abogado júnior|Abogada júnior', 'Abogado|Abogada', 'Abogado sénior|Abogada sénior', 'Responsable legal', 'Director jurídico|Directora jurídica'),
  arquitecto: cinco('Prácticas de arquitectura', 'Arquitecto júnior|Arquitecta júnior', 'Arquitecto|Arquitecta', 'Arquitecto sénior|Arquitecta sénior', 'Jefe de proyecto|Jefa de proyecto', 'Director de proyectos|Directora de proyectos'),
  creativo: cinco('Prácticas de audiovisual', 'Ayudante de producción', 'Realizador|Realizadora', 'Realizador sénior|Realizadora sénior', 'Director creativo|Directora creativa', 'Productor ejecutivo|Productora ejecutiva'),
  compliance: cinco('Prácticas de cumplimiento', 'Técnico júnior de cumplimiento|Técnica júnior de cumplimiento', 'Técnico de cumplimiento|Técnica de cumplimiento', 'Especialista sénior de riesgos', 'Responsable de cumplimiento', 'Director de riesgos|Directora de riesgos'),
  financiero: cinco('Prácticas de contabilidad', 'Administrativo contable|Administrativa contable', 'Controller', 'Controller sénior', 'Responsable de finanzas', 'Director financiero|Directora financiera'),
  rrhh: cinco('Prácticas de personas', 'Técnico júnior de personas|Técnica júnior de personas', 'Técnico de personas|Técnica de personas', 'Especialista sénior de personas', 'Responsable de personas', 'Director de personas|Directora de personas'),
  disenador: cinco('Prácticas de diseño', 'Diseñador júnior|Diseñadora júnior', 'Diseñador de producto|Diseñadora de producto', 'Diseñador sénior|Diseñadora sénior', 'Responsable de producto', 'Director de producto|Directora de producto'),
  gestor: cinco('Prácticas de gestión', 'Ayudante de gestión', 'Gestor de inmuebles|Gestora de inmuebles', 'Gestor sénior|Gestora sénior', 'Responsable de obra y cartera', 'Director inmobiliario|Directora inmobiliaria'),
}
const GEN: Record<string, Escalon[]> = {}
/** Los oficios sin nombres propios usan los generales. */
export const escala = (puesto: string): Escalon[] => ESCALAS[puesto] ?? (GEN[puesto] ??= puesto === 'director' || puesto === 'encargado' ? [E(PUESTOS[puesto].n, 1, 4, 1)] : cinco(...['en prácticas', 'júnior', '', 'sénior', 'responsable', 'dirección'].map(x => x ? `${PUESTOS[puesto].n}, ${x}` : PUESTOS[puesto].n)))
/** Escalón que se supone a quien entró antes de que hubiera escalera. */
export const base = (puesto: string) => puesto === 'analista' ? 1 : escala(puesto).length > 2 ? 2 : 0
export const catDe = (p: Pick<Empleado, 'puesto' | 'cat' | 'beca'>) => p.beca ? 0 : Math.min(p.cat ?? base(p.puesto), escala(p.puesto).length - 1)
export const escalon = (p: Pick<Empleado, 'puesto' | 'cat' | 'beca'>) => escala(p.puesto)[catDe(p)]
/** El cargo tal como sale en su tarjeta. */
export const cargo = (p: Pick<Empleado, 'puesto' | 'cat' | 'beca' | 'n'>) => { const x = escalon(p); return p.beca && p.puesto !== 'analista' && !ESCALAS[p.puesto] ? `${PUESTOS[p.puesto].n}, en prácticas` : esMujer(p.n) ? x.f : x.n }
export const rinde = (p: Pick<Empleado, 'puesto' | 'cat' | 'beca'>) => p.beca || p.cat !== undefined && p.cat !== base(p.puesto) ? escalon(p).k / escala(p.puesto)[base(p.puesto)].k : 1
export const vale = (p: Pick<Empleado, 'puesto' | 'cat' | 'beca'>) => escalon(p).sue
