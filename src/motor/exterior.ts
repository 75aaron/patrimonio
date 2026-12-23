// El mundo de fuera: guerras, tecnologías nuevas, modas, bancos centrales y noticias de empresa.
import type { Empresa, Estado, Exterior, Hecho } from './tipos.ts'
import { elige, entero, entre, fecha, lim, normal, nota, prob, activas } from './base.ts'
import { AUGES, EFCRISIS, EMPRESA, FRENTE, GUERRAS, MODAS, NOMBRE, type Golpe } from '../datos/hechos.ts'
import { CRISIS } from './macro.ts'
import { VALORES, idx, proximasCuentas } from './bolsa.ts'
const n2 = (v: number, d = 2) => v.toLocaleString('es-ES', { minimumFractionDigits: d, maximumFractionDigits: d }), INI = Date.UTC(2027, 0, 4)
/** Día de la partida de una fecha (mes de 0 a 11). */
export const diaDe = (a: number, m: number, d: number) => Math.round((Date.UTC(a, m, d) - INI) / 864e5)
/** Al empezar, la fiebre de la inteligencia artificial ya está en marcha y nadie sabe cuánto durará. */
export function exteriorInicial(S: { rng: number; dia?: number; macro?: Estado['macro'] }): Exterior {
  const hoy = S.dia ?? 0, bce = hoy && S.macro ? Math.max(0, Math.round((S.macro.euribor - .6) * 4) / 4) : 2.75, chat = diaDe(2022, 10, 30)
  return { hechos: [{ id: 'h0', k: 'auge', d: 'ia', f: 'auge', dia: chat, df: chat, fin: hoy + entero(S, 270, 1700), nov: hoy + entero(S, 25, 70), z: 1, c: [[chat, 'ChatGPT se abre al público y empieza la carrera']] }], antes: [], golpes: [], bce, vix: 16.98, pmi: 51.9, prima: 0, ciclo: 0, rumores: [], hist: [] }
}
export const fichaDe = (h: { k: string; d: string }) => h.k === 'guerra' ? GUERRAS[h.d] : h.k === 'auge' ? AUGES[h.d] : MODAS[h.d]
/* ---------- golpes: suben rápido y se van apagando, salvo la parte que se queda ---------- */
export function golpea(S: Estado, l: Golpe[], z = 1) {
  for (const [k, a, p = .3] of l) { S.mundo.golpes.push({ k, a: a * z, p, t: 0 }); if (k.startsWith('v:')) { const i = idx[k.slice(2)]; if (i !== undefined) S.bolsa.q[i] = lim(S.bolsa.q[i] + a * z * p, -1.6, 1.4) }
    if (k === 'z:*' && a * z < -.02) S.bolsa.sig = Math.min(.5, S.bolsa.sig + Math.abs(a * z) * 1.5) }
}
const curva = (t: number, p: number) => t < 0 ? 0 : (1 - Math.exp(-(t + 1) / 1.4)) * (p + (1 - p) * Math.exp(-t / 36))
/** Lo que empujan hoy todos los golpes, por clave. Se llama una vez por sesión de bolsa. */
export function empujones(S: Estado): Record<string, number> { const o: Record<string, number> = {}, W = S.mundo; for (const g of W.golpes) { o[g.k] = (o[g.k] ?? 0) + g.a * (curva(g.t, g.p) - curva(g.t - 1, g.p)); g.t++ } W.golpes = W.golpes.filter(g => g.t < 200); return o }
const frase = (k: string) => NOMBRE[k] ?? VALORES[idx[k.slice(2)]]?.n ?? k
/** Quién suele subir y quién bajar, de más a menos. */
export const ganan = (l: Golpe[]) => l.filter(g => g[1] > 0 && g[0] !== 'prima').sort((a, b) => b[1] - a[1]), pierden = (l: Golpe[]) => l.filter(g => g[1] < 0).sort((a, b) => a[1] - b[1])
export function portada(S: Estado, t: string, x: string, l: Golpe[], mal: boolean, o: { h?: string; c?: string } = {}) { S.mundo.portada = { t, x, ...o, mal, sube: ganan(l).map(g => frase(g[0])).slice(0, 4), baja: pierden(l).map(g => frase(g[0])).slice(0, 4) } }
/** Estalla una crisis: se nota en bolsa ese mismo día. */
export function estallaCrisis(S: Estado, id: string, fuerza: number, callada = false) { const l = EFCRISIS[id] ?? []; golpea(S, l, fuerza); S.vistos.crisis = S.dia; if (!callada) portada(S, CRISIS[id].estalla, CRISIS[id].que, l, true, { c: id }) }
const fuerzaCrisis = (S: Estado, id: string, fuerza: number) => { if (S.macro.crisis.some(c => c.id === id && c.activa)) return; S.macro.crisis = S.macro.crisis.filter(c => c.id !== id); S.macro.crisis.push({ id, aviso: 0, dura: entero(S, ...CRISIS[id].dura), fuerza, activa: true, pistas: 9 }); estallaCrisis(S, id, fuerza * .5, true) }

/* ---------- lo que hace cada historia en cada fase ---------- */
const flip = (l: Golpe[], f: number): Golpe[] => l.map(([k, a]) => [k, -a * f, .5])
/** A qué afecta una historia ahora mismo. */
export function efectos(h: Hecho): Golpe[] {
  if (h.k === 'guerra') { const g = GUERRAS[h.d].golpes; return h.f === 'guerra' ? g : h.f === 'tension' ? g.map(([k, a]) => [k, a * .16, .2]) : flip(g, .3) }
  if (h.k === 'moda') return h.f === 'moda' ? MODAS[h.d].golpes ?? [] : h.f === 'cae' ? flip(MODAS[h.d].golpes ?? [], .5) : []
  const a = AUGES[h.d], t = 't:' + a.tema, m = (l: Golpe[] | undefined, f: number): Golpe[] => (l ?? []).map(([k, x, p]) => [k, x * f, p])
  return h.f === 'avance' ? [[t, .13, .5]] : h.f === 'auge' ? [[t, .2, .5], ...m(a.gana, .35), ...m(a.pierde, 1)] : [[t, h.d === 'ia' ? -.32 : -.42, .75], ...m(a.gana, -.5), ...m(a.pierde, -.6)]
}
function fase(S: Estado, h: Hecho, f: string, t: string, x: string | undefined, dura: [number, number], k: 'mundo' | 'mercado' = 'mundo') { h.f = f; h.df = S.dia; h.fin = S.dia + entero(S, ...dura); h.nov = S.dia + entero(S, 22, 45); h.c.push([S.dia, t]); const l = efectos(h); golpea(S, l, h.z); nota(S, k, t, x, { h: h.id, v: l.filter(g => g[0].startsWith('v:')).map(g => g[0].slice(2)) }); return l }
const nace = (S: Estado, k: Hecho['k'], d: string): Hecho => { const h: Hecho = { id: 'h' + ++S.cont, k, d, f: '', dia: S.dia, df: S.dia, fin: 0, nov: 0, z: +entre(S, .7, 1.25).toFixed(2), c: [] }; S.mundo.hechos.push(h); return h }
function acaba(S: Estado, h: Hecho, t?: string, x?: string) { const W = S.mundo; if (t) { h.c.push([S.dia, t]); nota(S, h.k === 'moda' ? 'mercado' : 'mundo', t, x, { h: h.id }) } W.hechos = W.hechos.filter(q => q !== h); W.antes.unshift({ k: h.k, d: h.d, t: t ?? '', dia: h.dia, fin: S.dia }); if (W.antes.length > 24) W.antes.length = 24; for (const e of S.empresas) if (e.ola?.h === h.id) e.ola = undefined }
function sigue(S: Estado, h: Hecho) {
  if (h.k === 'guerra') { const g = GUERRAS[h.d]
    if (h.f === 'tension') { if (prob(S, .5)) { golpea(S, flip(g.golpes, .13), h.z); acaba(S, h, g.calma, 'Los mercados devuelven parte de lo que se habían movido.') } else { const l = fase(S, h, 'guerra', g.estalla.t, g.estalla.x, [80, 480]); if (g.crisis && prob(S, .6)) fuerzaCrisis(S, g.crisis[0], g.crisis[1] * h.z); S.macro.confianza -= 5 * h.z; portada(S, g.estalla.t, g.estalla.x, l, true, { h: h.id }) } }
    else if (h.f === 'guerra') { const l = fase(S, h, 'tregua', g.tregua, 'Las bolsas respiran, aunque nadie se fía todavía.', [50, 130]); if (g.crisis) for (const c of S.macro.crisis) if (c.id === g.crisis[0]) c.dura = Math.min(c.dura, entero(S, 1, 4)); portada(S, g.tregua, 'Las bolsas respiran, aunque nadie se fía todavía.', l, false, { h: h.id }) }
    else if (prob(S, .16)) { const l = fase(S, h, 'guerra', `Se rompe la tregua: ${g.n.toLowerCase()}`, g.estalla.x, [60, 240]); if (g.crisis && prob(S, .5)) fuerzaCrisis(S, g.crisis[0], g.crisis[1] * h.z * .8); portada(S, 'Se rompe la tregua', g.estalla.x, l, true, { h: h.id }) } else acaba(S, h, `Termina: ${g.n.toLowerCase()}`, 'La tregua aguanta y el comercio vuelve a la normalidad.') }
  else if (h.k === 'auge') { const a = AUGES[h.d]
    if (h.f === 'avance') { if (prob(S, .42)) { golpea(S, [['t:' + a.tema, -.17, .7]], h.z); acaba(S, h, a.humo, 'Quien compró por la noticia pierde dinero.') } else { const l = fase(S, h, 'auge', a.auge.t, a.auge.x, [190, 560]); portada(S, a.auge.t, a.auge.x, l, false, { h: h.id }) } }
    else if (h.f === 'auge') { if (prob(S, h.d === 'ia' ? .64 : .74)) { const l = fase(S, h, 'pinchazo', a.pinchazo.t, a.pinchazo.x, [90, 240]); if (h.d === 'ia') fuerzaCrisis(S, 'ia', h.z * .85); portada(S, a.pinchazo.t, a.pinchazo.x, l, true, { h: h.id }) } else acaba(S, h, a.madurez, 'Sin pinchazo: los beneficios han ido llegando.') }
    else { golpea(S, [['t:' + a.tema, .1, .8]]); acaba(S, h, a.madurez, 'Quedan menos empresas, pero las que quedan ganan dinero.') } }
  else { const m = MODAS[h.d]; if (h.f === 'asoma') { if (prob(S, .22)) acaba(S, h, `Se queda en nada: ${m.n[0].toLowerCase()}${m.n.slice(1)}`); else fase(S, h, 'moda', `Se pone de moda: ${m.n[0].toLowerCase()}${m.n.slice(1)}`, m.x, [130, 380], 'mercado') }
    else if (h.f === 'moda') { fase(S, h, 'cae', m.cae, 'Quien llegó tarde se queda con género sin vender.', [50, 110], 'mercado'); for (const e of activas(S)) if (e.ola?.h === h.id) { const v = Math.round(e.ola.e * .4); e.caja -= v; e.mes.otros += v; nota(S, 'mal', `A ${e.n} le sobra género de la moda`, `Lo liquidas y pierdes ${n2(v, 0)} €.`); e.ola = undefined } }
    else acaba(S, h) }
}
const DUDA = ['Los inversores empiezan a dudar', 'Varios fondos venden y recogen beneficios', 'Un informe avisa de que los precios no se sostienen']
function novedad(S: Estado, h: Hecho) {
  h.nov = S.dia + entero(S, 24, 52); const di = (t: string, l: Golpe[]) => { h.c.push([S.dia, t]); golpea(S, l, h.z); nota(S, 'mundo', t, fichaDe(h).n, { h: h.id }) }
  if (h.k === 'guerra' && h.f === 'guerra') { const g = GUERRAS[h.d].golpes; prob(S, .46) ? di(elige(S, FRENTE.sube), g.map(([k, a]) => [k, a * .2, .2])) : di(elige(S, FRENTE.baja), g.map(([k, a]) => [k, -a * .16, .3])) }
  else if (h.k === 'auge') { const a = AUGES[h.d], t = 't:' + a.tema, dudas = h.fin - S.dia < 110; if (h.f === 'auge') { if (!prob(S, dudas ? .3 : .84)) di(h.d === 'ia' && dudas ? CRISIS.ia.pistas[h.ref = Math.min(2, (h.ref ?? -1) + 1)] : elige(S, DUDA), [[t, -.08, .4]]); else di(elige(S, a.hitos), [[t, h.d === 'ia' ? .045 : .085, .6], ...(a.gana ?? []).map(([k]): Golpe => [k, .035, .5])]); } else if (h.f === 'pinchazo') di('Siguen cayendo las empresas del sector', [[t, -.1, .7]]) }
}
const quien = (S: Estado, L: string[], k: string) => { const usado = new Set([...S.mundo.hechos, ...S.mundo.antes.slice(0, 9)].filter(h => h.k === k).map(h => h.d)), l = L.filter(d => !usado.has(d)); return l.length ? elige(S, l) : null }
function nacen(S: Estado) {
  const H = S.mundo.hechos, n = (k: string) => H.filter(h => h.k === k).length
  if (!n('guerra') && prob(S, .055 / 30.4)) { const L = Object.keys(GUERRAS), u = quien(S, L, 'guerra'); if (u && prob(S, Math.min(1, GUERRAS[u].peso))) { const h = nace(S, 'guerra', u); fase(S, h, 'tension', GUERRAS[u].tension.t, GUERRAS[u].tension.x, [18, 75]) } }
  if (n('auge') < 3 && prob(S, .07 / 30.4)) { const u = quien(S, Object.keys(AUGES).filter(k => k !== 'ia'), 'auge'); if (u) { const h = nace(S, 'auge', u); fase(S, h, 'avance', AUGES[u].avance.t, AUGES[u].avance.x, [45, 150]) } }
  if (n('moda') < 4 && prob(S, .2 / 30.4)) { const u = quien(S, Object.keys(MODAS), 'moda'); if (u) { const h = nace(S, 'moda', u); fase(S, h, 'asoma', MODAS[u].asoma, 'Puede quedarse en nada o ser la próxima moda.', [25, 70], 'mercado') } }
}
/* ---------- noticias de empresa ---------- */
const PROPIO = VALORES.map((v, i) => ({ v, i })).filter(x => !x.v.etf)
function empresas(S: Estado) {
  for (const q of [...S.mundo.rumores]) if (q.fin <= S.dia) { S.mundo.rumores = S.mundo.rumores.filter(x => x !== q); const n = VALORES[idx[q.t]].n; if (prob(S, .42)) { golpea(S, [['v:' + q.t, .17, 1]]); nota(S, 'empresa', `Se confirma: lanzan una oferta para comprar ${n}`, 'Pagan más de lo que valía en bolsa.', { v: [q.t] }) } else { golpea(S, [['v:' + q.t, -.09, .9]]); nota(S, 'empresa', `Nadie va a comprar ${n}`, 'El rumor era falso y la acción cae.', { v: [q.t] }) } }
  const dw = fecha(S.dia).getUTCDay(); if (dw === 0 || dw === 6 || !prob(S, .14)) return
  const mias = PROPIO.filter(x => S.sigue.includes(x.v.t) || Object.values(S.carteras).some(c => c[x.v.t])), { v, i } = mias.length && prob(S, .4) ? elige(S, mias) : elige(S, PROPIO)
  if (v.cap && v.cap < 4e10 && !S.mundo.rumores.length && prob(S, .16)) { S.mundo.rumores.push({ t: v.t, d: S.dia, fin: S.dia + entero(S, 12, 45) }); golpea(S, [['v:' + v.t, .09, 1]]); nota(S, 'empresa', `${v.n} se dispara: dicen que alguien quiere comprarla`, 'Ni la empresa ni nadie lo confirma.', { v: [v.t] }); return }
  const bien = prob(S, .5 + lim(S.bolsa.q[i] - S.bolsa.x[i], -.4, .4) * .5), s = EMPRESA[v.s], l = [...(s ? (bien ? s.b : s.m) : []), ...(prob(S, .5) ? bien ? EMPRESA.todas.b : EMPRESA.todas.m : [])], a = entre(S, .025, .05 + v.vol * .09) * (bien ? 1 : -1.1)
  golpea(S, [['v:' + v.t, a, .75]]); nota(S, 'empresa', `${v.n} ${elige(S, l)}`, `${a > 0 ? 'La acción sube' : 'La acción cae'} con la noticia.`, { v: [v.t] })
}
/* ---------- calendario: lo que mueve el mercado con fecha fija ---------- */
const jueves = (a: number, m: number, n: number) => { if (n > 0) { const d = new Date(Date.UTC(a, m, 1)).getUTCDay(); return diaDe(a, m, 1 + (11 - d) % 7 + (n - 1) * 7) } const u = new Date(Date.UTC(a, m + 1, 0)); return diaDe(a, m, u.getUTCDate() - (u.getUTCDay() + 3) % 7) }
/** Las ocho reuniones del BCE. Las de 2027 son las oficiales; las demás siguen el mismo patrón. */
export const reunionesBCE = (a: number) => ([[1, 1], [2, 3], [3, -1], [5, 2], [6, 4], [8, 2], [9, -1], [11, 3]] as const).map(([m, n]) => jueves(a, m, n))
const martesEEUU = (a: number) => { const d = new Date(Date.UTC(a, 10, 1)).getUTCDay(); return diaDe(a, 10, 1 + (8 - d) % 7 + 1) }
export const bceEsperado = (S: Estado) => lim(Math.round((S.macro.euribor - .55 - S.mundo.bce) * .8 * 4) / 4, -.5, .5)
export interface Cita { d: number; t: string; x: string; ic: string; v?: string }
export function calendario(S: Estado, dias = 60): Cita[] {
  const o: Cita[] = [], a0 = fecha(S.dia).getUTCFullYear(), con = (d: number, t: string, x: string, ic: string, v?: string) => { if (d > S.dia && d <= S.dia + dias) o.push({ d, t, x, ic, v }) }, esp = bceEsperado(S)
  for (const a of [a0, a0 + 1]) {
    let primera = true; for (const d of reunionesBCE(a)) if (d > S.dia) { con(d, 'Reunión del BCE', primera && a === a0 || a > a0 && o.every(c => c.ic !== 'banco') ? esp > 0 ? `Se espera que suba los tipos al ${n2(S.mundo.bce + esp)} %.` : esp < 0 ? `Se espera que baje los tipos al ${n2(S.mundo.bce + esp)} %.` : `Se espera que los deje en el ${n2(S.mundo.bce)} %.` : 'Decide cuánto cuesta el dinero.', 'banco'); primera = false }
    for (let m = 0; m < 12; m++) { const d = diaDe(a, m, 1); con(d, 'Dato de inflación', S.mundo.ipc !== undefined && d - S.dia < 32 ? `Se espera un ${n2(S.mundo.ipc, 1)} %. Si sale más alta, suelen caer las bolsas.` : 'Lo que han subido los precios en un año.', 'sube') }
    for (const m of [0, 3, 6, 9]) con(diaDe(a, m, 30), 'Dato de crecimiento de España', 'Cuánto creció la economía en el trimestre.', 'inversiones')
    con(diaDe(a, 5, 6), 'Reunión de países petroleros', 'Deciden cuánto petróleo sacan.', 'gota'); con(diaDe(a, 11, 5), 'Reunión de países petroleros', 'Deciden cuánto petróleo sacan.', 'gota')
    if (a === 2027) { con(diaDe(2027, 3, 11), 'Elecciones en Francia, primera vuelta', 'Francia es la segunda economía del euro.', 'mundo'); con(diaDe(2027, 3, 25), 'Elecciones en Francia, segunda vuelta', 'El resultado puede mover toda la bolsa europea.', 'mundo') }
    if (a % 4 === 0) con(martesEEUU(a), 'Elecciones en Estados Unidos', 'Suelen mover las bolsas de todo el mundo.', 'mundo')
  }
  for (const t of new Set([...Object.values(S.carteras).flatMap(c => Object.keys(c)), ...S.sigue])) { const i = idx[t]; if (i !== undefined && !VALORES[i].etf) con(proximasCuentas(S, i), `${VALORES[i].n} presenta resultados`, 'La acción puede moverse mucho ese día.', 'cuentas', t) }
  return o.sort((a, b) => a.d - b.d)
}
function agenda(S: Estado) {
  const f = fecha(S.dia), a = f.getUTCFullYear(), m = f.getUTCMonth(), D = f.getUTCDate(), W = S.mundo, M = S.macro
  if (f.getUTCDay() === 4 && reunionesBCE(a).includes(S.dia)) { const e = bceEsperado(S), q = prob(S, .11) ? .25 : prob(S, .12) ? -.25 : 0, v = lim(e + q, -.5, .5), sor = v - e; W.bce = Math.max(0, W.bce + v)
    if (sor) { const s = sor / .25; golpea(S, [['z:*', -.017 * s, .5], ['s:banca', .025 * s, .5], ['s:inmobiliario', -.035 * s, .5], ['s:tecnologia', -.018 * s, .4], ['t:limpia', -.03 * s, .5]]); M.euribor = lim(M.euribor + .16 * s, .05, 8) }
    nota(S, 'economia', v ? `El BCE ${v > 0 ? 'sube' : 'baja'} los tipos al ${n2(W.bce)} %` : `El BCE deja los tipos en el ${n2(W.bce)} %`, sor ? `Nadie lo esperaba. ${sor > 0 ? 'Caen las bolsas y sube el euríbor.' : 'Suben las bolsas y baja el euríbor.'}` : 'Es lo que esperaba el mercado.') }
  if ([0, 3, 6, 9].includes(m) && D === 30) { const g = M.pib / 4 + normal(S, 0, .12); nota(S, 'economia', g < 0 ? `La economía española cae un ${n2(-g, 1)} % en el trimestre` : `La economía española crece un ${n2(g, 1)} % en el trimestre`, g < 0 ? 'Dos trimestres seguidos así son una recesión.' : undefined); golpea(S, [['z:ES', (g - M.pib / 4) * .06, .5]]) }
  if (m === 5 && D === 6 || m === 11 && D === 5) { const q = r3(S), caro = S.bolsa.br > .15; const s = q === 0 && !caro ? .09 : q === 2 || caro && q === 0 ? -.09 : 0; nota(S, 'economia', s > 0 ? 'Los países petroleros sacarán menos petróleo' : s < 0 ? 'Los países petroleros sacarán más petróleo' : 'Los países petroleros no cambian nada', s ? `El Brent ${s > 0 ? 'sube' : 'baja'}.` : undefined); if (s) golpea(S, [['m:brent', s, .4]]) }
  if (S.dia === diaDe(2027, 3, 25)) { const k = r3(S); golpea(S, k === 0 ? [['z:EU', .025, .5], ['z:ES', .02, .5]] : k === 1 ? [['z:EU', -.05, .3], ['z:ES', -.035, .3], ['prima', .35, .3], ['s:banca', -.05, .3]] : []); nota(S, 'mundo', 'Francia elige presidente', k === 0 ? 'Los inversores lo reciben con alivio y suben las bolsas.' : k === 1 ? 'El resultado siembra dudas y caen los bancos europeos.' : 'La bolsa apenas se mueve.') }
  if (a % 4 === 0 && S.dia === martesEEUU(a)) { const k = r3(S); golpea(S, k === 0 ? [['z:US', .035, .5], ['z:*', .01, .5]] : k === 1 ? [['z:US', -.035, .3], ['t:china', -.06, .4]] : []); nota(S, 'mundo', 'Estados Unidos elige presidente', k === 0 ? 'La bolsa sube al despejarse la duda.' : k === 1 ? 'La bolsa teme nuevos aranceles y cae.' : 'La bolsa ya lo esperaba.') }
}
const r3 = (S: Estado) => entero(S, 0, 2)
/** Un día en el mundo. */
export function exteriorDia(S: Estado) { for (const h of [...S.mundo.hechos]) if (S.dia >= h.fin) sigue(S, h); else if (S.dia >= h.nov) novedad(S, h); if (S.dia > 40) nacen(S); agenda(S); empresas(S) }
/* ---------- lo que nota tu negocio ---------- */
const parte = (h: Hecho, f: number) => h.k === 'auge' ? h.f === 'auge' ? f : h.f === 'pinchazo' ? 1 - (f - 1) * .45 : 1 : h.k === 'moda' ? h.f === 'moda' ? f : h.f === 'asoma' ? 1 + (f - 1) * .12 : 1 - (f - 1) * .35 : 1
/** Demanda extra (o de menos) que las historias dan a un tipo de negocio. */
export const empuje = (S: Estado, neg: string) => { let k = 1; for (const h of S.mundo.hechos) { const f = (fichaDe(h) as { negs?: Record<string, number> }).negs?.[neg]; if (f) k *= 1 + (parte(h, f) - 1) * .7 } return k }
export const toca = (h: Hecho, e: Empresa) => { const x = fichaDe(h) as { negs?: Record<string, number>; ideas?: string[] }; return !x.negs?.[e.neg] ? 0 : x.ideas?.includes(e.plan?.idea ?? '') ? 2 : 1 }
/** Lo que nota una empresa concreta: si su idea encaja o si se ha subido a la ola, más. */
export function empujeDe(S: Estado, e: Empresa) { let k = 1; for (const h of S.mundo.hechos) { const f = (fichaDe(h) as { negs?: Record<string, number> }).negs?.[e.neg]; if (!f) continue; if (toca(h, e) === 2) k *= 1 + (parte(h, f) - 1) * .55; if (e.ola?.h === h.id) k *= ['auge', 'moda'].includes(h.f) ? e.ola.f : 1 / Math.sqrt(e.ola.f) } return k }
/** Las modas y tecnologías mueven la demanda de cada mercado poco a poco. */
export function mercadosMes(S: Estado) { for (const n in S.mercados) { const m = S.mercados[n]; if (m.tendMeses > 0) continue; m.tend += (empuje(S, n) - m.tend) * .5; const h = S.mundo.hechos.find(h => h.k !== 'guerra' && ['auge', 'moda', 'pinchazo', 'cae'].includes(h.f) && ((fichaDe(h) as { negs?: Record<string, number> }).negs?.[n] ?? 0) > 1.15); m.tendN = h ? fichaDe(h).n : '' } }
/** Se llama cada día 1, después de la economía: estallan crisis, sale la inflación y se mueven los mercados. */
export function mundoMes(S: Estado, estallan: { id: string; fuerza: number }[]) {
  for (const c of estallan) estallaCrisis(S, c.id, c.fuerza)
  const W = S.mundo, M = S.macro, h = M.hist, ant = h[h.length - 2]?.ipc ?? M.ipc
  if (W.ipc !== undefined) { const s = Math.round((M.ipc - W.ipc) * 10) / 10; nota(S, 'economia', `La inflación ${M.ipc - ant > .05 ? 'sube' : M.ipc - ant < -.05 ? 'baja' : 'sigue'} ${M.ipc - ant > .05 || M.ipc - ant < -.05 ? 'al' : 'en el'} ${n2(M.ipc, 1)} %`, Math.abs(s) < .1 ? 'Justo lo que se esperaba.' : `Se esperaba un ${n2(W.ipc, 1)} %. ${s > 0 ? 'Mala noticia para la bolsa y los pisos.' : 'Buena noticia para la bolsa y los pisos.'}`); if (Math.abs(s) >= .1) golpea(S, [['z:*', -.045 * s, .4], ['s:inmobiliario', -.07 * s, .4], ['s:tecnologia', -.03 * s, .4]]) }
  W.ipc = +lim(M.ipc + (2.1 - M.ipc) * .09 + (M.crisis.some(c => c.activa && c.id === 'energia') ? .35 : 0), -.6, 11).toFixed(1); mercadosMes(S)
}
