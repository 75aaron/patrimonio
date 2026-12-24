import type { Estado, Mercado } from './tipos.ts'
import { activas, elige, entre, lim, normal, nota, prob, suma } from './base.ts'
import { NEGOCIOS, negocio } from '../datos/negocios.ts'
export const mercadosIniciales = (S: Estado): Record<string, Mercado> => Object.fromEntries(NEGOCIOS.map(n => [n.id, { rivales: n.rivales.map(([a, real, peso, precio, calidad]) => ({ n: a, real, peso, precio, calidad, salud: real ? 80 : entre(S, 40, 70), genio: entre(S, .2, 1), activo: true })), tend: 1, tendMeses: 0, tendN: '', ads: 1 }]))
const NUEVOS = ['Marea', 'Olivera & Co', 'Bruc', 'Sotavent', 'Carrer Nou', 'Atlàntida', 'Forma BCN', 'Quatre Barres', 'Clau', 'Ones', 'Xaloc', 'Nord 41', 'Casa Lluna', 'Punt i Coma']
const fuerza = (S: Estado, nid: string) => { let f = 0; for (const e of activas(S)) if (e.neg === nid) f += e.marca * .5 + (e.modelo === 'producto' ? e.op.ped30 / 45 : e.modelo === 'saas' ? e.op.clientes / 90 : e.modelo === 'servicios' ? e.op.fama * .35 : e.modelo === 'local' ? e.op.tiendas.length * 2.4 + e.satis * .03 : e.modelo === 'industria' ? (e.op.u + e.op.l) * 1.3 : 4); return f }
export const cuota = (S: Estado, nid: string) => { const m = S.mercados[nid], f = fuerza(S, nid), t = suma(m.rivales.filter(r => r.activo), r => r.peso * (.5 + r.salud / 100)); return f / (f + t * 3.2) }
/** Los rivales viven con las mismas reglas: ganan, pierden, reaccionan a ti y también quiebran. */
export function mesRivales(S: Estado) {
  for (const n of NEGOCIOS) {
    const m = S.mercados[n.id], d = S.macro.demanda[n.sector] * m.tend, mio = activas(S).some(e => e.neg === n.id), c = mio ? cuota(S, n.id) : 0, vivos = m.rivales.filter(r => r.activo)
    m.ads += (lim(.72 + vivos.length * .055 + (m.tend - 1) * .5, .8, 1.7) - m.ads) * .2
    for (const q of vivos) {
      q.salud = lim(q.salud + (d - .97) * 13 + (q.calidad - 58) * .02 - (q.precio < .7 && !q.real ? 1.2 : 0) + normal(S, 0, q.real ? 1.4 : 3.4) + (q.real ? (75 - q.salud) * .05 : 0), 0, 100)
      q.calidad = lim(q.calidad + normal(S, .07, .5), 20, 95); q.peso = lim(q.peso * (1 + (q.salud - 55) / 2600), 1, 60)
      if (!q.real && q.salud < 6) { q.activo = false; if (mio) nota(S, 'rival', `${q.n} cierra`, `Un competidor menos en ${n.n.toLowerCase()}.`); continue }
      if (mio && c > .025 && prob(S, .02 + c * .28 * q.genio)) {
        const e = elige(S, activas(S).filter(e => e.neg === n.id)), k = prob(S, .4) ? 'precio' : prob(S, .5) ? 'copia' : prob(S, .5) ? 'gente' : 'ads'
        if (k === 'precio') { q.precio *= entre(S, .84, .93); q.salud -= 3; nota(S, 'rival', `${q.n} baja precios`, `Quiere frenar a ${e.n}.`) }
        else if (k === 'copia') { q.calidad = lim(q.calidad + 5, 0, 96); nota(S, 'rival', `${q.n} copia lo que hace ${e.n}`, 'Su oferta se parece cada vez más a la tuya.') }
        else if (k === 'ads') { m.ads *= 1.12; nota(S, 'rival', `${q.n} dispara su publicidad`, 'Los anuncios de tu sector se encarecen.') }
        else { const p = e.plantilla.filter(p => p.prod > .85).sort((a, b) => a.animo - b.animo)[0]; if (p && !S.decisiones.some(x => x.ev === 'fichaje')) S.decisiones.push({ id: 'd' + ++S.cont, ev: 'fichaje', dia: S.dia, vence: S.dia + 12, dat: { e: e.id, p: p.id, riv: q.n, sube: Math.round(p.sueldo * entre(S, .12, .28) / 100) * 100 } }) }
      } else q.precio += (negocio(n.id).rivales.find(r => r[0] === q.n)?.[3] ?? 1) * .03 - q.precio * .03
    }
    if (vivos.length < 7 && prob(S, .012 * d * (m.tend > 1.2 ? 3 : 1))) { const nn = elige(S, NUEVOS); if (!m.rivales.some(r => r.n === nn)) { m.rivales.push({ n: nn, real: false, peso: entre(S, 2, 6), precio: entre(S, .7, 1.05), calidad: entre(S, 45, 70), salud: entre(S, 50, 80), genio: entre(S, .3, 1), activo: true }); if (mio) nota(S, 'rival', `Nuevo competidor: ${nn}`, `Entra en ${n.n.toLowerCase()} con dinero fresco.`) } }
    if (m.rivales.length > 14) m.rivales = m.rivales.filter(r => r.activo || r.real)
  }
}
