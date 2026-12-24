// Estar en un sitio: lo que haces de pie en tu oficina o en tu casa. Gestos pequeños, con efecto y con límite, porque el día no da para todo.
import type { Empleado, Empresa, Estado } from './tipos.ts'
import { eur, lim, suma } from './base.ts'
import { define } from './relaciones.ts'
import { gasta } from './empresa.ts'
import { mercado } from './fichajes.ts'
import { rasgo } from '../datos/estudios.ts'
import { animo } from './ocio.ts'
import { calidadLocal, precioRel } from './local.ts'
import { negocio } from '../datos/negocios.ts'
export interface Dicho { bien: boolean; t: string }
const si = (t: string): Dicho => ({ bien: true, t }), no = (t: string): Dicho => ({ bien: false, t })
const faltan = (S: Estado, k: string, dias: number) => Math.max(0, dias - (S.dia - (S.vistos[k] ?? -9999)))
const cansa = (S: Estado, v: number) => { S.j.energia = lim(S.j.energia + v, 0, 100) }, alegra = (S: Estado, v: number) => { S.j.animo = lim(animo(S) + v, 0, 100) }
const di = (S: Estado, p: Empleado, l: string[]) => l[(p.id * 7 + S.dia * 3) % l.length]
export function cafe(S: Estado): Dicho { const n = S.vistos.cafeD === S.dia ? S.vistos.cafeN ?? 0 : 0; if (n >= 2) return no('Ya llevas dos hoy. Otro y no duermes.'); S.vistos.cafeD = S.dia; S.vistos.cafeN = n + 1; cansa(S, n ? .6 : 1.4); return si(n ? 'El segundo del día.' : 'Café recién hecho. Empieza el día de verdad.') }
export function descansa(S: Estado): Dicho { if (S.vistos.siesta === S.dia) return no('Hoy ya has descansado.'); S.vistos.siesta = S.dia; cansa(S, 3.5); return si(S.j.energia < 40 ? 'Media hora con los ojos cerrados. Te hacía falta.' : 'Un rato sin mirar el móvil.') }
export function disfruta(S: Estado, que: 'fuego' | 'bar' | 'tele' | 'coche' | 'vitrina', n = ''): Dicho { const k = 'est' + que; if (faltan(S, k, que === 'coche' ? 3 : 1)) return no(que === 'coche' ? `Ya lo has sacado esta semana.` : 'Por hoy ya está bien.'); S.vistos[k] = S.dia; alegra(S, que === 'coche' ? 2.2 : .8); return si({ fuego: 'El fuego, un libro y nada más.', bar: 'Una copa, y que esperen los correos.', tele: 'Las noticias, sin prisa.', coche: `Una vuelta por la Arrabassada con el ${n}.`, vitrina: 'Cada pieza recuerda un año.' }[que]) }
/* ---------- lo que piensan los clientes ---------- */
/** Un cliente cuenta lo que nota: precio, calidad, espera y local. Pista de verdad de lo que falla. */
export function opina(S: Estado, e: Empresa, k: number): string {
  const x = negocio(e.neg).x, r = precioRel(S, e), c = calidadLocal(S, e), o = e.op, T: [number, string[]][] = [
    [(r - 1.08) * 4, ['Está bien, pero para lo que cuesta esperaba más.', 'La semana pasada pagué menos en otro sitio.', 'Lo miro dos veces antes de pedir. Es caro.']],
    [(o.colas ?? 0) * 1.6, ['Llevo un buen rato esperando. Hace falta más gente atendiendo.', 'Vengo cuando no hay cola. O sea, casi nunca.']],
    [(52 - c) / 40, ['Se nota que habéis ahorrado donde no tocaba.', 'Vengo porque me pilla cerca, la verdad.', 'He probado otros mejores en esta calle.']],
    [(48 - o.interior) / 40, ['Al local le hace falta una mano de pintura.', 'Todo esto necesita una reforma, ¿no?']],
    [(.93 - r) * 3, ['A este precio, vengo cada semana.', 'No sé cómo os salen las cuentas, pero por mí perfecto.']],
    [(c - 64) / 60, ['Es de lo mejor del barrio. Se lo digo a todo el mundo.', 'Se nota que cuidáis los detalles.']],
    [.06, x.cuota ? ['Me apunté por un amigo. De momento, bien.', 'Bien. Si abrierais antes, mejor.'] : ['Todo bien, gracias.', 'Primera vez que entro. Ya os diré.', 'Vengo a menudo, me pilla de camino.']],
  ].sort((a: any, b: any) => b[0] - a[0]) as any, l = T[k % 3 === 2 && T[1][0] > .05 ? 1 : 0][1]; return l[(k * 5 + S.dia) % l.length]
}
/* ---------- hablar con alguien del equipo ---------- */
export const saluda = (S: Estado, e: Empresa, p: Empleado): string => { const k = p.sueldo / Math.max(1, mercado(S, e, p.puesto, p.anos ?? 4)); return p.animo > 74 ? di(S, p, ['Aquí se trabaja a gusto. Gracias por pasarte.', 'Buen día. Tengo algo casi listo para enseñarte.', 'Le hablo de esta empresa a todo el mundo.']) : p.animo > 54 ? di(S, p, ['Todo en orden. Mucho lío, pero en orden.', 'Bien. Si cierro esto hoy, mañana respiramos.', 'Tirando, como siempre. ¿Necesitas algo?']) : k < .93 ? di(S, p, ['No te voy a engañar: he mirado lo que pagan fuera.', 'Con lo que cobro, el alquiler se me come el mes.']) : p.animo > 34 ? di(S, p, ['Voy tirando. Hay semanas que pesan.', 'Últimamente cuesta llegar al viernes.', 'Bien… bueno, regular.']) : di(S, p, ['Así no voy a aguantar mucho más.', 'Prefiero no hablar ahora.']) }
export const TRATOS = [{ id: 'escucha', t: 'Preguntar cómo está de verdad', x: 'Sube el ánimo y descubres cómo es.' }, { id: 'felicita', t: 'Reconocer su trabajo', x: 'Si es verdad, vale más que un bonus.' }, { id: 'exige', t: 'Pedirle más', x: 'Puede funcionar. O no.' }] as const
export const quedaHablar = (S: Estado, e: Empresa, id: number) => faltan(S, 'hb' + e.id + id, 6)
export function trata(S: Estado, e: Empresa, id: number, modo: string): Dicho {
  const p = e.plantilla.find(x => x.id === id); if (!p) return no('Ya no trabaja aquí.'); const q = quedaHablar(S, e, id); if (q) return no(`Hablasteis hace poco. Déjale trabajar ${q} ${q === 1 ? 'día' : 'días'} más.`)
  S.vistos['hb' + e.id + id] = S.dia; cansa(S, -.5); const sube = (v: number) => { p.animo = lim(p.animo + v, 0, 100) }
  if (modo === 'escucha') { sube(4); define(S, { trato: 1.5 }); const r = p.ras ?? [], v = p.vis ?? 0; if (r.length && v < 2) { p.vis = v + 1; p.sabido = true; const R = rasgo(r[Math.min(v, r.length - 1)]); return si(R ? `Os sentáis diez minutos. ${R.n}: ${R.x[0].toLowerCase()}${R.x.slice(1)}` : 'Os sentáis diez minutos. Se va con mejor cara.') } return si('Os sentáis diez minutos. Se va con mejor cara.') }
  if (modo === 'felicita') { const b = p.prod >= .95; sube(b ? 7 : 2.5); define(S, { trato: 1, palabra: b ? .5 : -1.5 }); return si(b ? 'Sonríe. Sabe que te has fijado.' : 'Lo agradece, aunque sabe que no era para tanto.') }
  const flojo = p.prod < .95; define(S, { trato: -2.5 }); if (flojo) { p.prod = lim(p.prod + .03, .3, 2); sube(-4); return si('No le gusta, pero toma nota. Rendirá algo más.') } sube(-10); return no('Es de quien más rinde. Se lo toma mal, y con razón.')
}
/* ---------- reunir a todo el equipo ---------- */
export const REUNION = [{ id: 'escucha', t: 'Preguntar qué les frena', x: 'Sube el ánimo de todos. Te lleva la tarde.' }, { id: 'cuentas', t: 'Enseñar las cuentas', x: 'Con transparencia. Si van mal, también.' }, { id: 'aprieta', t: 'Pedir un último empujón', x: 'Rinden más unas semanas y lo pagan en ánimo.' }, { id: 'celebra', t: 'Celebrar el mes', x: 'Comida para todos a cuenta de la empresa.' }] as const
export const quedaReunion = (S: Estado, e: Empresa) => faltan(S, 'reu' + e.id, 10)
export function reune(S: Estado, e: Empresa, modo: string): Dicho {
  const n = e.plantilla.length; if (!n) return no('Todavía no hay a quién reunir.'); const q = quedaReunion(S, e); if (q) return no(`Os reunisteis hace poco. Vuelve en ${q} ${q === 1 ? 'día' : 'días'}.`)
  const u = e.meses[e.meses.length - 1], gana = (u?.neto ?? 0) > 0, todos = (v: number) => { for (const p of e.plantilla) p.animo = lim(p.animo + v, 0, 100) }
  if (modo === 'celebra') { const c = 32 * S.macro.precios * (n + 1); if (e.caja < c * 1.1) return no(`Harían falta ${eur(c * 1.1)} en la caja.`); gasta(S, e, c, 'otros', .1); todos(gana ? 8 : 3); define(S, { trato: 2, fama: 1 }) }
  else if (modo === 'aprieta') { for (const p of e.plantilla) p.prod = lim(p.prod * 1.02, .3, 2); todos(-6); define(S, { trato: -4, riesgo: 1 }) }
  else if (modo === 'cuentas') { todos(gana ? 4 : -1); define(S, { palabra: gana ? 3 : 6 }) } else { todos(5); define(S, { trato: 3 }); cansa(S, -1.5) }
  S.vistos['reu' + e.id] = S.dia; cansa(S, -1); const peor = [...e.plantilla].sort((a, b) => a.animo - b.animo)[0], media = suma(e.plantilla, p => p.animo) / n
  return si({ escucha: `Hablan todos. ${media < 45 ? 'El cansancio se nota.' : 'Salen dos ideas buenas.'} Quien peor lo lleva es ${peor.n}.`, cuentas: gana ? `Enseñas el beneficio del mes, ${eur(u!.neto)}. Se quedan más tranquilos.` : 'Les cuentas que el mes ha ido mal. Agradecen que no lo escondas.', aprieta: 'Nadie protesta en voz alta. Se irán más tarde esta semana.', celebra: gana ? 'Arroz, risas y un brindis. Mañana se notará.' : 'Se agradece, aunque alguno piensa en las cuentas.' }[modo] ?? '')
}
