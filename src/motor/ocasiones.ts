// Decisiones que trae lo que pasa en el mundo: subirse a una moda, protegerse de una guerra o aprovechar una crisis.
import type { Empresa, Estado, Hecho } from './tipos.ts'
import type { Evento } from './eventos.ts'
import { activas, elige, empresaDe, entre, entero, eur, lim, prob, suma } from './base.ts'
import { NOMBRES, gasta, nuevoProyecto } from './empresa.ts'
import { VALORES, comprar, idx, vender, valorCartera } from './bolsa.ts'
import { notas, tecnico, veredicto } from './indicadores.ts'
import { fichaDe, toca } from './exterior.ts'
import { AUGES, REPRE, type Auge } from '../datos/hechos.ts'
import { negocio } from '../datos/negocios.ts'
const E = (S: Estado, x: any): Empresa => empresaDe(S, x.e)!
const falta = (S: Estado, e: Empresa, v: number) => e.caja < v ? `Faltan ${eur(v - e.caja)} en la caja` : false
const mensual = (e: Empresa) => { const m = e.meses.slice(-6); return m.length ? suma(m, x => x.ventas) / m.length : 0 }
const red = (v: number) => { const p = v < 2000 ? 50 : v < 20000 ? 250 : 1000; return Math.round(v / p) * p }
const nom = (S: Estado, x: any) => { const h = S.mundo.hechos.find(h => h.id === x.h); return h ? fichaDe(h).n : x.n as string }, min = (t: string) => t[0].toLowerCase() + t.slice(1)
const sube = (S: Estado, x: any, v: number, f: number) => { const e = E(S, x); gasta(S, e, v, 'otros'); e.ola = { h: x.h, f, e: v }; S.vistos['ola' + e.id] = S.dia }
export const OCASIONES: Record<string, Evento> = {
  olaModa: { plazo: 16, calla: 2, tit: (S, x) => `${nom(S, x)}: ¿te subes con ${E(S, x)?.n}?`, txt: (S, x) => `${x.enc ? 'Lo que haces encaja de lleno.' : 'No es exactamente lo tuyo, pero puedes adaptar una parte.'} Las modas duran entre cuatro meses y un año, y nadie avisa cuando se acaban.`, op: [
    { t: 'Sacar algo pequeño', d: (S, x) => `${eur(x.v)}. Si se pasa la moda, pierdes poco`, no: (S, x) => falta(S, E(S, x), x.v * 1.21), haz: (S, x) => { sube(S, x, x.v, x.enc ? 1.3 : 1.18); return 'Lo tienes en marcha en dos semanas. Vendrá más gente mientras dure.' } },
    { t: 'Apostar fuerte', d: (S, x) => `${eur(x.v * 3)}. Más ventas ahora y más género si se acaba`, no: (S, x) => falta(S, E(S, x), x.v * 3 * 1.21), haz: (S, x) => { sube(S, x, x.v * 3, x.enc ? 1.65 : 1.38); return 'Todo el equipo a por ello. Ahora hay que vender antes de que se pase.' } },
    { t: 'Seguir a lo tuyo', haz: () => 'No te distraes. Si la moda dura, otros se llevarán esas ventas.' }] },
  olaAuge: { plazo: 20, calla: 3, tit: (S, x) => `Tus clientes preguntan por ${min(nom(S, x))}`, txt: (S, x) => `${(AUGES[x.d] as Auge).que} ${E(S, x)?.n} puede ofrecerlo, pero estas fiebres suelen acabar con una caída fuerte.`, op: [
    { t: 'Añadirlo a lo que vendes', d: (S, x) => eur(x.v), no: (S, x) => falta(S, E(S, x), x.v * 1.21), haz: (S, x) => { sube(S, x, x.v, x.enc ? 1.3 : 1.18); return 'Sale una primera versión y los clientes llaman más.' } },
    { t: 'Girar toda la empresa hacia ello', d: (S, x) => `${eur(x.v * 3)}. Si se pincha, lo notarás mucho`, no: (S, x) => falta(S, E(S, x), x.v * 3 * 1.21), haz: (S, x) => { sube(S, x, x.v * 3, x.enc ? 1.7 : 1.42); return 'Cambias la web, el discurso y medio producto.' } },
    { t: 'Aceptar el dinero de un fondo', d: (S, x) => `${eur(x.f)} por el ${Math.round(x.q * 100)} % si giras hacia ello`, no: (S, x) => E(S, x).forma !== 'sl' ? 'Tendría que ser una SL' : E(S, x).pct < .4 ? 'Ya tienes poca parte' : false, haz: (S, x) => { const e = E(S, x); e.caja += x.f; e.pct *= 1 - x.q; for (const s of e.socios) s.pct *= 1 - x.q; e.socios.push({ n: x.fondo, pct: x.q }); sube(S, x, Math.round(x.f * .3), 1.6); return `Entran ${eur(x.f)}. Querrán crecer muy deprisa.` } },
    { t: 'Dejarlo pasar', haz: () => 'Sigues con lo que sabes hacer.' }] },
  energiaCara: { plazo: 12, calla: 2, tit: (S, x) => `A ${E(S, x)?.n} le sube todo`, txt: () => 'Luz, transporte y embalajes cuestan más por la crisis de la energía.', op: [
    { t: 'Fijar el precio un año', d: (S, x) => `${eur(x.v)} ahora y tus costes no se mueven`, no: (S, x) => falta(S, E(S, x), x.v), haz: (S, x) => { gasta(S, E(S, x), x.v, 'otros'); return 'Firmas un contrato a precio fijo.' } },
    { t: 'Subir tus precios un 6 %', haz: (S, x) => { const e = E(S, x); e.op.precio = +(e.op.precio * 1.06).toFixed(2); e.op.coste *= 1.07; e.satis = lim(e.satis - 5, 0, 100); return 'Mantienes el margen. Algunos clientes protestan.' } },
    { t: 'Ganar menos y no tocar nada', haz: (S, x) => { E(S, x).op.coste *= 1.07; return 'Los clientes no lo notan. Tu cuenta, sí.' } }] },
  barcoParado: { plazo: 8, calla: 1, tit: (S, x) => `El pedido de ${E(S, x)?.n} está atrapado por la guerra`, txt: (S, x) => `Son ${x.u} unidades. Por mar tardarán un mes más.`, op: [
    { t: 'Traerlo en avión', d: (S, x) => `${eur(x.v)} y llega en una semana`, no: (S, x) => falta(S, E(S, x), x.v * 1.21), haz: (S, x) => { const e = E(S, x); gasta(S, e, x.v, 'directos'); for (const p of e.op.pedidos) p.v = Math.min(p.v, S.dia + 7); return 'Llega a tiempo, aunque ganas menos con cada unidad.' } },
    { t: 'Esperar', d: () => 'Llega un mes más tarde', haz: (S, x) => { for (const p of E(S, x).op.pedidos) p.v += entero(S, 24, 36); return 'El barco da la vuelta a África.' } }] },
  encargoPublico: { plazo: 10, calla: 1, tit: (S, x) => `El Govern busca empresas con urgencia por la guerra`, txt: (S, x) => `A ${E(S, x)?.n} le ofrecen ${eur(x.v)} por ${x.q}. Pagan bien, pero tarde y con mucho papeleo.`, op: [
    { t: 'Aceptar el encargo', haz: (S, x) => { const e = E(S, x), p = nuevoProyecto(S, e, x.v, 'Generalitat', .9); p.fin += 25; S.j.prestigio = lim(S.j.prestigio + 2, 0, 100); return 'Firmado. Necesitarás horas o gente para llegar.' } }, { t: 'Decir que no', haz: () => 'Prefieres no depender de la administración.' }] },
  rivalCae: { plazo: 14, calla: 1, tit: (S, x) => `${x.riv} no aguanta la crisis y te ofrece sus clientes`, txt: (S, x) => `Cierra a final de mes. Por ${eur(x.v)}, sus clientes y su nombre pasan a ${E(S, x)?.n}.`, op: [
    { t: 'Comprarlos', no: (S, x) => falta(S, E(S, x), x.v), haz: (S, x) => { const e = E(S, x), r = S.mercados[e.neg].rivales.find(r => r.n === x.riv); if (r) r.activo = false; gasta(S, e, x.v, 'otros'); e.marca = lim(e.marca + 5, 0, 100); if (e.modelo === 'saas' || e.modelo === 'producto') e.op.clientes = Math.round(e.op.clientes * 1.18 + 12); if (e.modelo === 'servicios') e.op.fama = lim(e.op.fama + 9, 0, 100); return 'Un rival menos y una lista de clientes más larga.' } },
    { t: 'Esperar a que cierre', d: () => 'Vendrán algunos sin pagar nada', haz: (S, x) => { const e = E(S, x), r = S.mercados[e.neg].rivales.find(r => r.n === x.riv); if (r) r.activo = false; e.marca = lim(e.marca + 1, 0, 100); return 'Cierra. Unos pocos clientes te encuentran solos.' } }] },
  fiebre: { plazo: 7, calla: 2, tit: (S, x) => `${x.n} ha ganado mucho con ${VALORES[idx[x.t]].n}`, txt: (S, x) => { const t = tecnico(S, idx[x.t]); return `Dice que metas ${eur(x.v)} antes de que sea tarde. ${t.ano > 0 ? `Ha subido un ${Math.round(t.ano * 100)} % en un año.` : 'Todavía no ha subido en el último año.'}` }, op: [
    { t: 'Mirar antes sus números', d: () => 'Es gratis', haz: (S, x) => { if (!S.sigue.includes(x.t)) S.sigue.push(x.t); const n = notas(S, idx[x.t]); return `${n ? veredicto(n) : `Su precio se mueve un ${Math.round(tecnico(S, idx[x.t]).vol * 100)} % al año: puede subir mucho y caer igual.`} Lo tienes en «Siguiendo».` } },
    { t: 'Hacerle caso y comprar', no: (S, x) => S.j.efectivo < x.v + 5 ? 'No te llega' : false, haz: (S, x) => { comprar(S, 'personal', x.t, x.v); if (!S.sigue.includes(x.t)) S.sigue.push(x.t); return `Compras ${eur(x.v)} de ${VALORES[idx[x.t]].n}. Ahora depende de cuánto dure la fiebre.` } },
    { t: 'Pasar', haz: () => 'Cambias de tema.' }] },
  panico: { plazo: 6, calla: 1, tit: () => 'Tu cartera se hunde y todo el mundo vende', txt: (S, x) => { const v = valorCartera(S, 'personal'); return `Tienes ${eur(v)} invertidos. En el banco te dicen que vendas «hasta que se calme».` }, op: [
    { t: 'Venderlo todo', haz: S => { let g = 0; for (const t of Object.keys(S.carteras.personal)) g += vender(S, 'personal', t); return `${g < 0 ? `Pierdes ${eur(-g)}` : `Ganas ${eur(g)}`}. Duermes mejor. Lo difícil será saber cuándo volver.` } },
    { t: 'Aguantar', haz: () => 'No tocas nada. Históricamente es lo que mejor ha salido, si no necesitas el dinero.' },
    { t: 'Comprar más', d: (S, x) => `${eur(x.v)} en el fondo mundial`, no: (S, x) => S.j.efectivo < x.v + 5 || x.v < 50 ? 'No tienes dinero libre' : false, haz: (S, x) => { comprar(S, 'personal', 'IWDA', x.v); return 'Compras cuando los demás venden. Puede bajar más antes de subir.' } }] },
  ataque: { plazo: 4, grave: true, calla: 1, tit: (S, x) => `El ciberataque llega a ${E(S, x)?.n}`, txt: () => 'La web no carga y piden un rescate en bitcoin.', op: [
    { t: 'Pagar a una empresa de seguridad', d: (S, x) => eur(x.v), haz: (S, x) => { gasta(S, E(S, x), x.v, 'otros'); return 'En dos días todo vuelve a funcionar y no se pierde nada.' } },
    { t: 'Recuperarlo tú con las copias', haz: (S, x) => { const e = E(S, x); if (prob(S, .35 + S.j.hab.tecnica / 160)) return 'Las copias estaban bien. Cuatro noches sin dormir.'; if (typeof e.op.clientes === 'number') e.op.clientes *= .86; e.satis = lim(e.satis - 9, 0, 100); return 'Faltaban copias. Pierdes datos y algunos clientes.' } },
    { t: 'Pagar el rescate', d: (S, x) => `${eur(x.v * 1.6)} sin garantías`, haz: (S, x) => { const e = E(S, x); gasta(S, e, x.v * 1.6, 'otros', 0); return prob(S, .6) ? 'Devuelven los datos. La policía dice que no debías pagar.' : (e.satis = lim(e.satis - 8, 0, 100), 'Cobran y no contestan más.') } }] },
}
/** Mira cada semana si algo de lo que pasa en el mundo te pone delante una decisión. */
export function ocasiones(S: Estado, lanza: (S: Estado, ev: string, dat: any) => void) {
  const una = (k: string, dias: number) => { if (S.dia - (S.vistos['oc' + k] ?? -9999) < dias) return false; S.vistos['oc' + k] = S.dia; return true }, mias = activas(S).filter(e => !e.delega && e.modelo !== 'participada'), cr = (id: string) => S.macro.crisis.find(c => c.id === id && c.activa)
  if (S.decisiones.length > 2) return
  for (const h of S.mundo.hechos as Hecho[]) {
    if ((h.f === 'moda' || h.f === 'auge') && S.dia - h.df > 4) for (const e of mias) { const c = toca(h, e); if (!c || e.ola || e.modelo === 'inmo' || e.modelo === 'fondo' || e.estado !== 'activa' || S.dia - e.abre < 60 || S.vistos[`oc${h.id}${e.id}`] || c === 1 && !prob(S, .3)) continue
      S.vistos[`oc${h.id}${e.id}`] = S.dia; const v = red(lim(mensual(e) * entre(S, .7, 1.2), 180, 60000)), base = { e: e.id, h: h.id, d: h.d, n: fichaDe(h).n, enc: c === 2, v }
      if (h.k === 'moda') lanza(S, 'olaModa', base); else { const q = elige(S, [.1, .12, .15, .18]); lanza(S, 'olaAuge', { ...base, q, f: Math.round(lim(mensual(e) * 9 + 60000 * S.macro.vc, 40000, 1.5e6) / 5000) * 5000, fondo: elige(S, ['Un fondo de Madrid', 'Un fondo de Londres', 'Una inversora particular', 'Un fondo del 22@']) }) } return }
    if (h.k === 'guerra' && h.f === 'guerra' && S.dia - h.df > 3 && S.dia - h.df < 60) {
      if (h.d === 'rojo' || h.d === 'taiwan' || h.d === 'golfo') { const e = mias.find(e => e.modelo === 'producto' && e.op.pedidos?.length); if (e && una('barco' + h.id, 9999)) { const u = suma(e.op.pedidos, (p: any) => p.u); return lanza(S, 'barcoParado', { e: e.id, u, v: red(Math.max(120, suma(e.op.pedidos, (p: any) => p.u * p.c) * .28)) }) } }
      const e = mias.find(e => e.modelo === 'servicios' && e.op.fama > 6); if (e && S.dia - h.df > 14 && una('gov' + h.id, 9999)) return lanza(S, 'encargoPublico', { e: e.id, v: red(negocio(e.neg).x.valor * entre(S, 1.8, 3.6)), q: ({ reformas: 'preparar naves y viviendas para refugiados', consultora: 'proteger los ordenadores de los hospitales', agencia: 'una campaña para explicar cómo ahorrar energía' } as Record<string, string>)[e.neg] ?? 'un trabajo urgente' })
    }
    if (h.k === 'auge' && h.f === 'auge' && S.j.efectivo > 600 && S.dia - h.df > 60 && prob(S, .04) && una('fiebre', 420)) { const t = REPRE['t:' + AUGES[h.d].tema]; if (t && tecnico(S, idx[t]).mes > -.05) return lanza(S, 'fiebre', { t, n: elige(S, NOMBRES), v: red(lim(S.j.efectivo * entre(S, .2, .45), 200, 25000)) }) }
  }
  if (cr('energia')) { const e = mias.find(e => e.modelo === 'producto' && e.op.coste > 0 && mensual(e) > 300); if (e && una('luz' + e.id, 400)) return lanza(S, 'energiaCara', { e: e.id, v: red(Math.max(80, mensual(e) * 12 * .022)) }) }
  if (cr('ciber')) { const e = mias.find(e => e.modelo === 'saas' || e.modelo === 'producto' && !e.op.bajo); if (e && una('ciber', 300) && prob(S, .6)) return lanza(S, 'ataque', { e: e.id, v: red(lim(mensual(e) * .5, 600, 18000)) }) }
  if (S.macro.crisis.some(c => c.activa) || S.macro.fase === 'recesion') for (const e of mias) { if (e.modelo === 'inmo' || e.modelo === 'fondo' || mensual(e) < 800) continue; const r = S.mercados[e.neg].rivales.find(r => r.activo && !r.real && r.salud < 38); if (r && prob(S, .12) && una('rival' + e.id, 420)) return lanza(S, 'rivalCae', { e: e.id, riv: r.n, v: red(lim(mensual(e) * 1.4 + r.peso * 350, 900, 90000)) }) }
  if (S.mundo.vix > 31 && valorCartera(S, 'personal') > 800 && una('panico', 500)) lanza(S, 'panico', { v: red(Math.min(S.j.efectivo * .35, 50000)) })
}
