// La empresa de inversión: que se pueda invertir desde el primer día, que gane quien trabaja bien y que nada se rompa.
import { nuevaPartida, avanzar, ponAlDia } from '../src/motor/motor.ts'
import { fundar, contratar, candidatos, cerrar, repartir, aportar } from '../src/motor/empresa.ts'
import { cajaDe, comprar, valorCartera, vender } from '../src/motor/bolsa.ts'
import { valorEmpresa, patrimonio } from '../src/motor/valor.ts'
import { decide, EVENTOS, venderEmpresa } from '../src/motor/eventos.ts'
import { invertirStartup, comprarEmpresa } from '../src/motor/fondo.ts'
import * as M from '../src/motor/mesa.ts'
import { ESTRATEGIAS, INVERSORES } from '../src/datos/estrategias.ts'
import { mudar } from '../src/motor/acciones.ts'
import { entrevista, promociona, siguiente } from '../src/motor/fichajes.ts'
import type { Empresa, Estado } from '../src/motor/tipos.ts'
let mal = 0; const ok = (c: any, t: string) => { if (!c) { mal++; console.log('MAL', t) } }
const nan = (o: any, r = '', v = new Set()): string[] => { if (typeof o === 'number') return Number.isFinite(o) ? [] : [r]; if (!o || typeof o !== 'object' || v.has(o)) return []; v.add(o); return Object.entries(o).flatMap(([k, x]) => nan(x, r + '.' + k, v)) }
const nueva = (sem: number, dinero = 420000) => { const S = nuevaPartida({ nombre: 'P', origen: 'analista', semilla: sem }); S.j.efectivo = dinero; S.j.empleo = null; const e = fundar(S, 'gestora', 'Roca Capital', 'sl', 330000) as Empresa; ok(typeof e !== 'string', 'fundar'); return { S, e } }
const pasa = (S: Estado, n: number, cada?: () => void) => { for (let i = 0; i < n; i++) { avanzar(S); for (const x of [...S.decisiones]) { const E = EVENTOS[x.ev]; E.tit(S, x.dat); E.txt(S, x.dat); E.op.forEach(o => o.d?.(S, x.dat)); const l = E.op.map((o, k) => ({ k, no: o.no?.(S, x.dat) })).filter(o => !o.no); decide(S, x, ['ofertaCompra', 'sinCaja', 'chivatazo', 'inversor', 'socio'].includes(x.ev) ? E.calla : l[S.dia % l.length]?.k ?? E.calla) } cada?.() } }
{ // el primer día, en trámite, con el dinero de la casa
  const { S, e } = nueva(1); ok(e.estado === 'tramite', 'empieza en trámite'); const c = e.id + ':p', hay = cajaDe(S, c); ok(hay === e.caja && hay > 100000, 'caja propia ' + hay); ok(comprar(S, c, 'IWDA', 20000), 'compra en trámite'); ok(Math.abs(e.caja - hay + 20000) < 1, 'sale de la caja'); ok(cajaDe(S, e.id) === 0, 'los clientes siguen a cero')
  M.nuevosTratos(S, e, 6); const t = M.mesa(e).tratos.sort((a, b) => a.min - b.min)[0]; ok(M.estudia(S, e, t.id) === true, 'estudia'); pasa(S, 70); ok(e.op.mesa.tratos.find((x: any) => x.id === t.id)?.inf || e.op.mesa.pos.length || !e.op.mesa.tratos.some((x: any) => x.id === t.id), 'informe listo'); const u = M.mesa(e).tratos.find(x => x.min < e.caja); if (u) ok(M.invierte(S, e, u.id, u.min) === true, 'invierte'); pasa(S, 500); ok(e.estado === 'activa', 'la CNMV da permiso'); ok(!nan(S).length, 'NaN ' + nan(S).slice(0, 3)); vender(S, c, 'IWDA'); ok(!S.carteras[c]?.IWDA, 'vende')
  ok(M.semilla(S, e, 5000) === true && e.op.aum >= 4999, 'semilla'); pasa(S, 40); ok(M.sacaSemilla(e) === true, 'saca semilla'); const s = S.ops.find(o => o.tipo === 'startup' && o.dat.min < e.caja); if (s) { ok(invertirStartup(S, s, s.dat.min, c), 'startup con la empresa'); ok(S.startups[0].de === e.id, 'es de la empresa') }
  aportar(S, e, 1); e.caja += 3e6; const q = S.ops.find(o => o.tipo === 'empresa'); if (q) { const r = comprarEmpresa(S, q, false, c); ok(r === '', 'compra empresa: ' + r); const h = S.empresas[S.empresas.length - 1]; ok(h.matriz === e.id, 'cuelga de la gestora'); const v = patrimonio(S); ok(v > 0, 'patrimonio'); const a = e.caja; repartir(S, h, 1000); ok(e.caja > a, 'el dividendo sube a la matriz') }
  pasa(S, 60); const antes = S.j.efectivo; cerrar(S, e, 'cierre'); ok(S.j.efectivo > antes, 'al cerrar se recupera lo invertido'); ok(!S.carteras[c], 'sin restos'); pasa(S, 40); ok(!nan(S).length, 'NaN al cerrar')
}
{ const { S, e } = nueva(7); comprar(S, e.id + ':p', 'IWDA', 50000); const T = ponAlDia(JSON.parse(JSON.stringify(S))); pasa(T, 30); ok(valorCartera(T, e.id + ':p') > 30000, 'se guarda y se carga'); venderEmpresa(T, T.empresas[0], 1e5); pasa(T, 20); ok(!nan(T).length, 'NaN al vender') }
// una casa bien llevada y otra mal llevada, diez años
const juega = (sem: number, listo: boolean, anios = 10) => {
  const { S, e } = nueva(sem), L: string[] = []; let y = 0, ascensos = 0; e.sueldoPropio = 24000
  pasa(S, 365 * anios, () => {
    if (e.estado !== 'activa' && e.estado !== 'tramite') return; const m = M.mesa(e); S.j.energia = Math.max(S.j.energia, 45); if (S.dia % 5) return
    for (const x of m.enc.filter(x => !x.si)) if (M.puede(S, e, M.tipoEnc(x.t))) M.acepta(S, e, x.id)
    for (const t of m.tratos) if (t.he === undefined && (!listo || m.tratos.filter(t => t.he !== undefined && !t.inf).length < 1 + e.plantilla.length / 2)) listo ? M.estudia(S, e, t.id) : 0
    for (const t of [...m.tratos]) { const bien = listo ? t.inf?.v === 'bien' && !t.inf.pega || t.inf?.v === 'justo' && !t.inf.pega && S.dia % 3 === 0 : true; if (t.inf && listo && t.reb === undefined) M.regatea(S, e, t.id); if (!bien) continue; const f = m.fondos.find(f => f.fase === 'invirtiendo' && f.est === t.est), v = f ? Math.min(t.pide, M.topeEn(e, f.id)) : Math.min(t.pide, e.caja * .2); if (v >= t.min && (f || e.caja - v > 70000)) M.invierte(S, e, t.id, v, f?.id ?? 'casa') }
    const an = e.plantilla.filter(p => p.puesto === 'analista'), ing = e.meses.slice(-6).reduce((a, x) => a + x.ventas, 0) / Math.max(1, Math.min(6, e.meses.length)), gas = e.meses.slice(-3).reduce((a, x) => a + x.personal + x.otros + x.local, 0) / 3
    if (S.dia % 30 === 0) { if (e.plantilla.length < 24 && e.caja > gas * 9 + 40000 && (ing > gas * 1.1 || an.length < 2)) { const p = !e.plantilla.some(p => p.puesto === 'compliance') && an.length > 1 ? 'compliance' : an.length > 2 && !e.plantilla.some(p => p.puesto === 'comercial') ? 'comercial' : 'analista'; if (e.plantilla.length + 2 > 6 && e.local === 'casa') mudar(S, e, 'estudio'); if (e.plantilla.length > 7 && e.local === 'estudio') mudar(S, e, 'planta'); contratar(S, e, { ...candidatos(S, e, p)[0], ...(p === 'analista' ? { cat: Math.min(5, 1 + Math.floor(S.dia / 700)) } : {}) }) }
      for (const p of e.plantilla) { const q = siguiente(S, e, p); if (q && !q.no && p.prom && promociona(S, e, p.id) === true) ascensos++ }
      if (e.estado === 'activa' && listo) { for (const i of INVERSORES) if (M.nota100(S, e) > i.pide - 12) M.visita(S, e, i.id); const f = m.fondos.find(f => f.fase === 'captando'); if (!f && M.nota100(S, e) > 24 && m.fondos.filter(f => f.fase === 'invirtiendo').length < 3) { const o = [...ESTRATEGIAS].filter(x => ['buyout', 'capital', 'inmo', 'deuda'].includes(x.id))[S.dia % 4], obj = [2e6, 6e6, 2e7, 6e7, 2e8].filter(v => v * .02 < e.caja * .25).pop(); if (obj) M.creaFondo(S, e, o.id, obj, obj * .02) } if (f) for (const i of INVERSORES) M.pideDinero(S, e, i.id, f.id) } }
    if (S.dia - y > 365) { y = S.dia; L.push(`${(S.dia / 365) | 0}: caja ${(e.caja / 1e3) | 0}k val ${(valorEmpresa(S, e) / 1e3) | 0}k nota ${M.nota100(S, e) | 0} gest ${(M.gestionado(e) / 1e6).toFixed(1)}M eq ${e.plantilla.length} pos ${m.pos.filter(p => p.ok === 'viva').length} ing/m ${(ing / 1e3).toFixed(1)}k`) }
  }); ok(!nan(S).length, `NaN sem ${sem} ` + nan(S).slice(0, 4)); return { S, e, L, ascensos }
}
const lento = process.argv[2] === 'largo', fin: Record<string, number[]> = { bien: [], mal: [] }
for (const s of lento ? [11, 12, 13, 14, 15, 16] : [11, 12]) for (const b of [true, false]) { const { S, e, L, ascensos } = juega(s, b, lento ? 12 : 7); fin[b ? 'bien' : 'mal'].push(Math.round(valorEmpresa(S, e) / 1e3)); console.log(b ? 'lista' : 'torpe', s, e.estado, 'valor', Math.round(valorEmpresa(S, e) / 1e3) + 'k', 'ascensos', ascensos, 'fondos', (e.op.mesa?.fondos ?? []).map((f: any) => `${f.est}:${f.fase}:${(f.comp / 1e6).toFixed(1)}M:${f.llam ? (f.dev / f.llam).toFixed(2) : '-'}`).join(' '), 'kb', Math.round(JSON.stringify(S).length / 1024)); if (lento) for (const l of L) console.log('   ', l) }
console.log('listas', fin.bien.join(' '), '· torpes', fin.mal.join(' ')); void entrevista
console.log(mal ? `FALLOS ${mal}` : 'todo bien'); process.exitCode = mal ? 1 : 0
