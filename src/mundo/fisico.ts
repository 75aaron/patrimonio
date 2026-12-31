// El cuerpo que se entrena y la cara que se cuida, sobre las mismas personas escaneadas.
import * as T from 'three'
interface M0 { j: any; geo: Record<string, T.BufferGeometry>; inv: T.Matrix4[]; bind: T.Matrix4 }
const lim = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x)), cam = (x: number, c: number, s: number) => Math.exp(-(((x - c) / s) ** 2))
/** De 0–100 a los saltos con los que se rehace el cuerpo: −1 dejado, 0 normal, 5 a tope. */
export const nivelFuerza = (f?: number) => f === undefined ? 0 : f < 18 ? -1 : lim(Math.round((f - 34) / 12.5), 0, 5)
export const nivelGuapo = (g: number | undefined, mujer: boolean) => g === undefined ? mujer ? 3 : 1 : lim(Math.round((g - 20) / 14), 0, 5)
/** Copia de un cuerpo con más (o menos) músculo. Crece alrededor de cada hueso, así la ropa se tensa con él y nada se cruza. */
export function fornido<M extends M0>(M: M, niv: number, mujer: boolean): M {
  if (!niv) return M
  const P = M.geo.ropa.attributes.position as T.BufferAttribute, SI = M.geo.ropa.attributes.skinIndex as T.BufferAttribute, SW = M.geo.ropa.attributes.skinWeight as T.BufferAttribute, n = P.count, q = new Float32Array(P.array as Float32Array), k = niv > 0 ? niv / 5 : 0, dej = niv < 0 ? 1 : 0, H = M.j.h.map((h: any) => h.n as string), punto = (s: string) => { const i = H.indexOf(s); return i < 0 ? null : new T.Vector3().setFromMatrixPosition(M.inv[i].clone().invert()) }
  const seg = (a: string, b: string) => { const A = punto(a), B = punto(b); return A && B ? { A, d: B.clone().sub(A), l: B.distanceToSquared(A) } : null }, S = mujer ? .68 : 1
  type Z = { t: 'b' | 'a' | 'm' | 'g' | 'c' | 't'; s?: ReturnType<typeof seg>; l: number }
  const Z: (Z | null)[] = H.map((h: string) => { const l = h.includes('_L_') ? 'L' : 'R', sg = l === 'L' ? 1 : -1; return /UpperArm/.test(h) ? { t: 'b', s: seg(h, `Bip01_${l}_Forearm`), l: sg } : /Forearm/.test(h) ? { t: 'a', s: seg(h, `Bip01_${l}_Hand`), l: sg } : /Thigh/.test(h) ? { t: 'm', s: seg(h, `Bip01_${l}_Calf`), l: sg } : /Calf/.test(h) ? { t: 'g', s: seg(h, `Bip01_${l}_Foot`), l: sg } : /Clavicle/.test(h) ? { t: 'c', l: sg } : /Spine|Pelvis/.test(h) ? { t: 't', l: 0 } : null }) as any
  const hom = punto('Bip01_L_UpperArm'), pel = punto('Bip01_Pelvis'); if (!hom || !pel) return M
  const yh = hom.y, yp = pel.y, lado = Math.sign(hom.x) || 1
  /* El centro del tronco a cada altura sale de la propia malla: la columna está más atrás. */
  const N = 48, mi = new Float32Array(N).fill(1e9), ma = new Float32Array(N).fill(-1e9), al = (u: number) => lim(Math.floor((u - yp + 14) / (yh - yp + 30) * N), 0, N - 1)
  for (let i = 0; i < n; i++) { let w = 0; for (let c = 0; c < 4; c++) if (Z[SI.getComponent(i, c)]?.t === 't') w += SW.getComponent(i, c); if (w < .7) continue; const b = al(q[i * 3 + 2]), f = -q[i * 3 + 1]; if (f < mi[b]) mi[b] = f; if (f > ma[b]) ma[b] = f }
  const ce = new Float32Array(N); let u0 = 0; for (let i = 0; i < N; i++) if (ma[i] > mi[i]) u0 = (ma[i] + mi[i]) / 2; for (let i = N - 1; i >= 0; i--) { if (ma[i] > mi[i]) u0 = (ma[i] + mi[i]) / 2; ce[i] = u0 } const cs = ce.map((_, i) => { let s = 0, c = 0; for (let j = Math.max(0, i - 4); j <= Math.min(N - 1, i + 4); j++) { s += ce[j]; c++ } return s / c })
  for (let i = 0; i < n; i++) {
    const x = q[i * 3], f = -q[i * 3 + 1], u = q[i * 3 + 2]; let dx = 0, df = 0, du = 0
    for (let c = 0; c < 4; c++) {
      const w = SW.getComponent(i, c), z = w > .004 ? Z[SI.getComponent(i, c)] : null; if (!z) continue
      if (z.t === 't' || z.t === 'c') {
        const h = (u - yp) / (yh - yp), m = cs[al(u)], del = f - m, an = z.t === 'c' ? 1 : lim((h - .15) / .2, 0, 1)
        const sx = k * (mujer ? .05 : .17) * cam(h, .8, .24) * an - k * (mujer ? .085 : .07) * cam(h, .22, .2) + dej * .13 * cam(h, .18, .26), sf = del > 0 ? k * (mujer ? 0 : .25) * cam(h, .82, .15) - k * .1 * cam(h, .2, .22) + dej * .42 * cam(h, .2, .22) : k * (mujer ? .04 : .14) * cam(h, .8, .2)
        dx += w * x * sx; df += w * del * sf; if (z.t === 'c') { du += w * k * S * 2.4 * lim((h - .95) / .14, 0, 1) * lim(1.35 - Math.abs(x) / Math.abs(hom.x), 0, 1) }
      } else if (z.s) {
        const { A, d, l } = z.s, t = ((x - A.x) * d.x + (u - A.y) * d.y + (f - A.z) * d.z) / l, rx = x - A.x - d.x * t, ru = u - A.y - d.y * t, rf = f - A.z - d.z * t
        const g = z.t === 'b' ? k * S * (.4 * cam(t, .1, .2) + .56 * cam(t, .5, .22)) + dej * .07 : z.t === 'a' ? k * S * .4 * cam(t, .22, .24) : z.t === 'm' ? k * (mujer ? .09 : .19) * cam(t, .34, .3) + dej * .08 * cam(t, .2, .4) : k * (mujer ? .1 : .22) * cam(t, .27, .22)
        dx += w * rx * g; du += w * ru * g; df += w * rf * g
      }
    }
    q[i * 3] = x + dx; q[i * 3 + 1] = -(f + df); q[i * 3 + 2] = u + du
  }
  /* La luz sigue al músculo: se corrige cada normal con lo que ha girado la malla. */
  const nor = relieve(M, P.array as Float32Array, q, n)
  const pos = new T.BufferAttribute(q, 3), geo: Record<string, T.BufferGeometry> = {}; for (const g in M.geo) { if (g === 'piel' || g === 'resto') continue; const o = M.geo[g], e = new T.BufferGeometry(); for (const a in o.attributes) e.setAttribute(a, o.attributes[a]); e.setAttribute('position', pos); e.setAttribute('normal', nor); e.setIndex(o.index); e.boundingSphere = o.boundingSphere; geo[g] = e }
  const an = 1 + k * (mujer ? .06 : .17); return { ...M, geo, j: { ...M.j, sola: undefined, h: M.j.h.map((h: any) => /UpperArm/.test(h.n) ? { ...h, p: h.p.map((v: number) => v * an) } : h) } }
}
function relieve(M: M0, a: Float32Array, b: Float32Array, n: number) {
  const id = new Int32Array(n), m = new Map<string, number>(); for (let i = 0; i < n; i++) { const k = `${Math.round(a[i * 3] * 40)},${Math.round(a[i * 3 + 1] * 40)},${Math.round(a[i * 3 + 2] * 40)}`; let v = m.get(k); if (v === undefined) m.set(k, v = i); id[i] = v }
  const cara = (p: Float32Array) => { const N = new Float32Array(n * 3); for (const g of ['ropa', 'cara', 'equipo']) { const S = M.geo[g]?.index?.array; if (!S) continue; for (let t = 0; t < S.length; t += 3) { const i = S[t] * 3, j = S[t + 1] * 3, k = S[t + 2] * 3, ax = p[j] - p[i], ay = p[j + 1] - p[i + 1], az = p[j + 2] - p[i + 2], bx = p[k] - p[i], by = p[k + 1] - p[i + 1], bz = p[k + 2] - p[i + 2], x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx; for (const v of [S[t], S[t + 1], S[t + 2]]) { const o = id[v] * 3; N[o] += x; N[o + 1] += y; N[o + 2] += z } } } return N }
  const A = cara(a), B = cara(b), V = M.geo.ropa.attributes.normal, r = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const o = id[i] * 3, la = Math.hypot(A[o], A[o + 1], A[o + 2]) || 1, lb = Math.hypot(B[o], B[o + 1], B[o + 2]) || 1; let x = V.getX(i) + (B[o] / lb - A[o] / la) * 1.5, y = V.getY(i) + (B[o + 1] / lb - A[o + 1] / la) * 1.5, z = V.getZ(i) + (B[o + 2] / lb - A[o + 2] / la) * 1.5; const l = Math.hypot(x, y, z) || 1; r[i * 3] = x / l; r[i * 3 + 1] = y / l; r[i * 3 + 2] = z / l }
  return new T.BufferAttribute(r, 3)
}
/** Cuida una cara: piel pareja, ojos descansados, cejas y labios con más color y mejor perfil. */
export function embellece(m: T.MeshPhysicalMaterial, niv: number, mujer: boolean, tono: T.Color) {
  if (!niv) return; const antes = m.onBeforeCompile, clave = m.customProgramCacheKey.bind(m), g = niv / 5, uG = { value: g }, uTn = { value: tono }
  m.roughness -= .05 * g; m.normalScale.multiplyScalar(1 - .22 * g); m.sheen += .12 * g
  m.onBeforeCompile = (s, r) => { antes.call(m, s, r); s.uniforms.uG = uG; s.uniforms.uTn = uTn
    s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
    { vec2 u=vec2(abs(uv.x-.5),1.-uv.y); float g=${g.toFixed(2)}; if(u.y<.62&&u.x<.26&&u.y>.2){ float sg=sign(position.x), me=exp(-(pow((u.x-.125)/.05,2.)+pow((u.y-.42)/.04,2.))), po=exp(-(pow((u.x-.12)/.035,2.)+pow((u.y-.335)/.026,2.))), an=exp(-(pow((u.x-.165)/.035,2.)+pow((u.y-.465)/.03,2.))), ba=exp(-(pow(u.x/.034,2.)+pow((u.y-.5)/.028,2.))), la=exp(-(pow(u.x/.034,2.)+pow((u.y-.41)/.016,2.)));
      transformed+=vec3(sg*(-me*${mujer ? '.38' : '.4'}+po*${mujer ? '.16' : '.26'}+an*${mujer ? '-.16' : '.42'}),-po*.12-ba*${mujer ? '.12' : '.42'}-la*${mujer ? '.14' : '.03'}+me*.08,po*.06)*g; } }`)
    s.fragmentShader = s.fragmentShader.replace('#include <map_pars_fragment>', '#include <map_pars_fragment>\nuniform float uG; uniform vec3 uTn;').replace('#include <map_fragment>', `#include <map_fragment>
    { vec2 u=vec2(abs(vMapUv.x-.5),1.-vMapUv.y); vec3 c=diffuseColor.rgb,W=vec3(.3,.59,.11); float te=log2(float(textureSize(map,0).x)/220.); vec3 b=textureLod(map,vMapUv,max(te,0.)).rgb; float L=dot(c,W),B=dot(b,W),P=dot(uTn,W);
      float cara=1.-smoothstep(.8,1.06,length(vec2(u.x/.2,(u.y-.36)/.19))), cro=distance(c/(L+.004),uTn/(P+.004)), esp=cara*(1.-smoothstep(.1,.32,abs(L-B)/(B+.01)))*(1.-smoothstep(.22,.5,cro))*smoothstep(.3,.55,L/P);
      vec3 q=mix(c,b+(c-b)*.35,esp*uG*.85); float R=dot(q,W);
      float oj=exp(-(pow((u.x-.07)/.042,2.)+pow((u.y-.31)/.013,2.)))*smoothstep(.35,.6,L/P); q=mix(q,max(q,uTn*vec3(1.02,.99,.96)),oj*uG*.55);
      q=mix(vec3(dot(q,W)),q,1.+.1*uG*esp); q*=1.+.07*uG*esp;
      float osc=1.-smoothstep(.42,.78,R/P), ce=exp(-pow(length(vec2((u.x-.08)/.052,(u.y-.247)/.015)),4.)); q*=1.-ce*osc*uG*.34;
      float la=exp(-pow(length(vec2(u.x/.052,(u.y-.408)/.021)),6.))*smoothstep(.0,.12,(c.r-c.g)/(c.r+.01)-(uTn.r-uTn.g)/(uTn.r+.01)); ${mujer ? `q=mix(q,q*vec3(1.1,.66,.7),la*uG*.62);
      float ru=exp(-(pow((u.x-.128)/.042,2.)+pow((u.y-.35)/.03,2.))); q=mix(q,q*vec3(1.09,.84,.83),ru*esp*uG*.6); q*=1.-.09*uG*esp*exp(-(pow((u.x-.14)/.04,2.)+pow((u.y-.405)/.022,2.)));
      float an=length(vec2((u.x-.071)/.036,(u.y-.281)/.019)), li=exp(-pow((an-.96)/.3,2.)); q*=1.-li*osc*uG*.55; float so=exp(-(pow((u.x-.074)/.036,2.)+pow((u.y-.263)/.0095,2.))); q*=1.-so*vec3(.16,.25,.24)*uG;` : `q=mix(q,q*vec3(1.05,.86,.86),la*uG*.4); q*=1.-.2*uG*exp(-(pow((u.x-.135)/.045,2.)+pow((u.y-.41)/.024,2.)))*esp; q*=1.-.24*uG*exp(-pow((u.y-.525)/.03,2.))*smoothstep(.19,.12,u.x);`}
      diffuseColor.rgb=q; }`)
  }
  m.customProgramCacheKey = () => clave() + 'gua' + mujer + niv
}
/** Pelo sano: más brillo y menos polvo. */
export function lustra(m: T.MeshPhysicalMaterial, niv: number) { const g = niv / 5; m.roughness -= .2 * g; m.specularIntensity += .3 * g; m.sheen += .25 * g; m.color.setScalar(1 + .07 * g) }
