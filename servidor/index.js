// Guarda las partidas de Patrimonio para seguirlas en otro aparato. Quien tiene el código de una casa ve sus partidas y ninguna más.
const LETRAS = '0123456789ABCDEFGHJKMNPQRSTVWXYZ', CASAS = 60, POR_CASA = 20, TOPE = 600e3, DIA = 864e5
const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'authorization,x-base,x-meta,content-type', 'access-control-allow-methods': 'GET,PUT,POST,DELETE', 'access-control-expose-headers': 'x-rev', 'access-control-max-age': '86400', 'cache-control': 'no-store' }
const da = (o, status = 200, mas = {}) => new Response(typeof o === 'string' ? o : JSON.stringify(o), { status, headers: { 'content-type': typeof o === 'string' ? 'text/plain' : 'application/json', ...CORS, ...mas } })
const huella = async c => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('patrimonio:' + c)))].map(b => b.toString(16).padStart(2, '0')).join('')
const META = 'id,rev,n,dia,etapa,v,t,borrada'
/** Los datos que enseña la lista de partidas, comprobados uno a uno. */
function meta(r) {
  try { const m = JSON.parse(decodeURIComponent(r.headers.get('x-meta') ?? '')); if (typeof m.n !== 'string' || !m.n || m.n.length > 60 || ![m.dia, m.etapa, m.v].every(Number.isFinite) || m.dia < 0 || m.etapa < 0 || m.etapa > 9) return null; return { n: m.n, dia: Math.trunc(m.dia), etapa: Math.trunc(m.etapa), v: m.v, t: Number.isSafeInteger(m.t) && m.t > 0 ? Math.min(m.t, Date.now()) : Date.now() } } catch { return null }
}
async function atiende(r, env) {
  const u = new URL(r.url), ip = r.headers.get('cf-connecting-ip') ?? 'local', pasa = async (l, k = ip) => !l || (await l.limit({ key: k })).success, bd = env.BD, t = Date.now()
  if (r.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS })
  if (!await pasa(env.TODAS)) return da({ error: 'despacio' }, 429)
  if (u.pathname === '/casa' && r.method === 'POST') {
    if (!await pasa(env.NUEVAS)) return da({ error: 'despacio' }, 429)
    await bd.prepare('delete from casas where creada < ? and h not in (select casa from partidas)').bind(t - DIA).run()
    const c = [...crypto.getRandomValues(new Uint8Array(12))].map(b => LETRAS[b & 31]).join('')
    const q = await bd.prepare('insert into casas (h,creada) select ?,? where (select count(*) from casas) < ?').bind(await huella(c), t, CASAS).run()
    return q.meta.changes ? da({ codigo: c }) : da({ error: 'lleno' }, 503)
  }
  const c = (r.headers.get('authorization') ?? '').replace(/^Bearer /, ''), casa = /^[0-9A-Z]{12}$/.test(c) ? await huella(c) : ''
  if (!casa || !await bd.prepare('select 1 from casas where h=?').bind(casa).first()) return await pasa(env.MALAS) ? da({ error: 'codigo' }, 401) : da({ error: 'despacio' }, 429)
  if (u.pathname === '/partidas' && r.method === 'GET') return da((await bd.prepare(`select ${META} from partidas where casa=?`).bind(casa).all()).results)
  const id = u.pathname.match(/^\/partidas\/(p[\w-]{1,40})$/)?.[1]; if (!id) return da({ error: 'ruta' }, 404)
  const base = Number(r.headers.get('x-base') ?? 0), choca = async () => { const x = await bd.prepare(`select ${META} from partidas where casa=? and id=?`).bind(casa, id).first(); return x ? da(x, 409) : da({ error: 'no está' }, 404) }
  if (r.method === 'GET') { const x = await bd.prepare('select rev,datos from partidas where casa=? and id=? and borrada=0').bind(casa, id).first(); return x ? da(x.datos, 200, { 'x-rev': String(x.rev) }) : da({ error: 'no está' }, 404) }
  if (r.method === 'PUT') {
    const m = meta(r); if (!m || !Number.isSafeInteger(base) || base < 0) return da({ error: 'datos' }, 400)
    if (Number(r.headers.get('content-length') ?? 0) > TOPE) return da({ error: 'grande' }, 413); const x = await r.text(); if (x.length > TOPE) return da({ error: 'grande' }, 413); if (!/^[gj]/.test(x)) return da({ error: 'datos' }, 400)
    // solo se escribe si nadie ha guardado otra cosa desde la última vez que este aparato miró
    const q = base ? await bd.prepare('update partidas set rev=rev+1,n=?,dia=?,etapa=?,v=?,t=?,borrada=0,datos=? where casa=? and id=? and rev=? returning rev').bind(m.n, m.dia, m.etapa, m.v, m.t, x, casa, id, base).first()
      : await bd.prepare('insert into partidas (casa,id,rev,n,dia,etapa,v,t,borrada,datos) select ?,?,1,?,?,?,?,?,0,? where (select count(*) from partidas where casa=? and borrada=0) < ? on conflict do nothing returning rev').bind(casa, id, m.n, m.dia, m.etapa, m.v, m.t, x, casa, POR_CASA).first()
    if (q) return da({ rev: q.rev }); const s = await choca(); return s.status === 404 && !base ? da({ error: 'muchas' }, 507) : s
  }
  if (r.method === 'DELETE') {
    const q = await bd.prepare("update partidas set rev=rev+1,borrada=1,t=?,datos='' where casa=? and id=? and rev=? returning rev").bind(t, casa, id, base).first(); return q ? da({ rev: q.rev }) : choca()
  }
  return da({ error: 'ruta' }, 404)
}
export default { fetch: (r, env) => atiende(r, env).catch(e => { console.error(e); return da({ error: 'servidor' }, 500) }) }
