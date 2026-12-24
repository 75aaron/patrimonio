// @ts-nocheck
// Piezas de geometría con las texturas en metros: cajas, cojines, colchas, cortinas y tableros.
import * as THREE from 'three';
const PI = Math.PI;
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeVertices, mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

// Box whose UVs are measured in metres, so tiled textures keep real-world scale on every face.
export function worldBox(w, h, d) {
  const g = new THREE.BoxGeometry(w, h, d);
  const uv = g.attributes.uv;
  // face order: +x, -x, +y, -y, +z, -z (4 verts each)
  const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) {
    for (let v = 0; v < 4; v++) {
      const i = f * 4 + v;
      uv.setXY(i, uv.getX(i) * dims[f][0], uv.getY(i) * dims[f][1]);
    }
  }
  return g;
}

// Axis-aligned box from min/max coordinates
export function box(parent, mat, x0, x1, y0, y1, z0, z1, { cast = true, receive = true, name } = {}) {
  const w = Math.abs(x1 - x0), h = Math.abs(y1 - y0), d = Math.abs(z1 - z0);
  const mesh = new THREE.Mesh(worldBox(w, h, d), mat);
  mesh.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  mesh.castShadow = cast;
  mesh.receiveShadow = receive;
  if (name) mesh.name = name;
  parent.add(mesh);
  return mesh;
}

// Re-project UVs in metres (box projection from the dominant normal axis), so textures keep
// real-world scale on rounded boxes, cylinders and other primitives.
export function metricUV(g) {
  const p = g.attributes.position, n = g.attributes.normal;
  const uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i));
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    if (ay >= ax && ay >= az) { uv[i * 2] = x; uv[i * 2 + 1] = z; }
    else if (ax >= az) { uv[i * 2] = z; uv[i * 2 + 1] = y; }
    else { uv[i * 2] = x; uv[i * 2 + 1] = y; }
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return g;
}

const RBOX_CACHE = new Map();
export function rbox(parent, mat, w, h, d, x, y, z, r = 0.04, seg = 3) {
  const rr = Math.min(r, w / 2, h / 2, d / 2);
  const key = [w, h, d, rr, seg].map((v) => v.toFixed(3)).join(',');
  let g = RBOX_CACHE.get(key);
  if (!g) { g = metricUV(new RoundedBoxGeometry(w, h, d, seg, rr)); RBOX_CACHE.set(key, g); }
  const mesh = new THREE.Mesh(g, mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

export function cyl(parent, mat, rTop, rBot, h, x, y, z, seg = 24) {
  const mesh = new THREE.Mesh(metricUV(new THREE.CylinderGeometry(rTop, rBot, h, seg)), mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

// Horizontal plane over [x0,x1]x[z0,z1] at height y, UVs in metres
export function planeXZ(parent, mat, x0, x1, z0, z1, y, { receive = true } = {}) {
  const w = x1 - x0, d = z1 - z0;
  const g = new THREE.PlaneGeometry(w, d);
  g.rotateX(-Math.PI / 2);
  const uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, x0 + uv.getX(i) * w, -(z0 + (1 - uv.getY(i)) * d));
  const mesh = new THREE.Mesh(g, mat);
  mesh.position.set((x0 + x1) / 2, y, (z0 + z1) / 2);
  mesh.receiveShadow = receive;
  parent.add(mesh);
  return mesh;
}

// Horizontal polygon (array of [x,z]) with optional holes, UVs in metres
export function shapeXZ(parent, mat, pts, y, holes = []) {
  const s = new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, -z)));
  for (const h of holes) s.holes.push(new THREE.Path(h.map(([x, z]) => new THREE.Vector2(x, -z))));
  const g = new THREE.ShapeGeometry(s);
  g.rotateX(-Math.PI / 2);
  const mesh = new THREE.Mesh(g, mat);
  mesh.position.y = y;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

export function rectPts(x0, x1, z0, z1) {
  return [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
}

// Organic foliage blob: smooth-shaded, noise-displaced sphere with planar UVs in metres-ish
export function blobGeometry(detail = 3, amt = 0.16, seed = 1) {
  let g = new THREE.IcosahedronGeometry(1, detail);
  g.deleteAttribute('normal');
  g.deleteAttribute('uv');
  g = mergeVertices(g);
  const p = g.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const n = 1 + Math.sin(v.x * 5.1 + v.y * 3.3 + seed) * Math.cos(v.z * 4.7 - v.y * 2.1) * amt
      + Math.sin(v.x * 11.3 - v.z * 9.1 + seed * 2.0) * amt * 0.35;
    v.multiplyScalar(n);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  const uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    uv[i * 2] = (Math.atan2(v.z, v.x) / Math.PI + 1) * 2.0;
    uv[i * 2 + 1] = v.y * 1.2;
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return g;
}

// Generic mesh helper: geometry gets metric UVs, shadows on
export function mesh(parent, geo, mat, x = 0, y = 0, z = 0, { cast = true, receive = true, uv = true } = {}) {
  if (uv) metricUV(geo);
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = cast; m.receiveShadow = receive;
  parent.add(m);
  return m;
}

/**
 * Merge every static mesh below `root` into one mesh per material (+ shadow flags).
 * Cuts thousands of draw calls down to a few dozen. Meshes with userData.keep stay as they are.
 */
export function mergeStatic(root) {
  root.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(root.matrixWorld).invert();
  const buckets = new Map();
  const remove = [];
  root.traverse((o) => {
    if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || o.userData.keep || Array.isArray(o.material)) return;
    if (o.material.transparent && o.material.opacity < 1 && !o.userData.mergeTransparent) return;
    let anc = o.parent, skip = false;
    while (anc && anc !== root) { if (anc.userData.keep) { skip = true; break; } anc = anc.parent; }
    if (skip) return;
    const key = o.material.uuid + '|' + (o.castShadow ? 1 : 0) + (o.receiveShadow ? 1 : 0) + '|' + o.renderOrder;
    let b = buckets.get(key);
    if (!b) { b = { mat: o.material, cast: o.castShadow, receive: o.receiveShadow, order: o.renderOrder, geos: [] }; buckets.set(key, b); }
    let g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    for (const name of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(name)) g.deleteAttribute(name);
    if (!g.attributes.normal) g.computeVertexNormals();
    if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    g.morphAttributes = {};
    const mtx = new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld);
    g.applyMatrix4(mtx);
    if (o.material.userData.worldUV) metricUV(g);
    b.geos.push(g);
    remove.push(o);
  });
  for (const o of remove) o.parent.remove(o);
  const merged = [];
  for (const b of buckets.values()) {
    const g = mergeGeometries(b.geos, false);
    for (const x of b.geos) x.dispose();
    if (!g) continue;
    const m = new THREE.Mesh(g, b.mat);
    m.castShadow = b.cast; m.receiveShadow = b.receive; m.renderOrder = b.order;
    root.add(m);
    merged.push(m);
  }
  return merged;
}
// Upholstery and cloth: cushions with crowned faces and sewn piping, pillows, duvets that hang over the edge of the bed,
// throws, curtains and curved shells. Everything is plain geometry, modest in triangles, with textures in real metres.

const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

// Texture coordinates in metres, one projection per triangle: no smeared fabric where a surface turns.
export function faceUV(g0) {
  const g = g0.index ? g0.toNonIndexed() : g0;
  const p = g.attributes.position, n = g.attributes.normal, uv = new Float32Array(p.count * 2);
  for (let t = 0; t < p.count; t += 3) {
    let ax = 0, ay = 0, az = 0;
    for (let k = t; k < t + 3; k++) { ax += n.getX(k); ay += n.getY(k); az += n.getZ(k); }
    ax = Math.abs(ax); ay = Math.abs(ay); az = Math.abs(az);
    for (let k = t; k < t + 3; k++) {
      const x = p.getX(k), y = p.getY(k), z = p.getZ(k);
      if (ay >= ax && ay >= az) { uv[k * 2] = x; uv[k * 2 + 1] = z; } else if (ax >= az) { uv[k * 2] = z; uv[k * 2 + 1] = y; } else { uv[k * 2] = x; uv[k * 2 + 1] = y; }
    }
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return g;
}
function finish(g) {
  g.deleteAttribute('uv');
  if (g.attributes.normal) g.deleteAttribute('normal');
  const w = mergeVertices(g, 1e-5);
  w.computeVertexNormals();
  return faceUV(w);
}
function add(parent, g, mat, x = 0, y = 0, z = 0) {
  const me = new THREE.Mesh(g, mat);
  me.position.set(x, y, z);
  me.castShadow = me.receiveShadow = true;
  parent.add(me);
  return me;
}
const bulge = (t) => Math.pow(Math.max(0, 1 - t * t), 0.65);

const CACHE = new Map();
const cached = (key, make) => { let g = CACHE.get(key); if (!g) CACHE.set(key, (g = make())); return g; };

/**
 * Soft box: rounded edges (r), each pair of faces swelling by crown = [x, y, z] metres, faint creases (fold).
 * deform(v) can bend or taper it afterwards.
 */
export function softBox(parent, mat, w, h, d, x, y, z, { r = 0.04, crown = [0, 0, 0], fold = 0, n = [8, 4, 8], deform = null, key = '' } = {}) {
  const g = cached(['sb', w, h, d, r, crown, fold, n, key].join('|'), () => {
    const b = new THREE.BoxGeometry(2, 2, 2, ...n), p = b.attributes.position;
    const hx = w / 2, hy = h / 2, hz = d / 2, rr = Math.min(r, hx, hy, hz) * 0.999;
    const v = new THREE.Vector3(), q = new THREE.Vector3(), s = (t) => Math.sin((t * PI) / 2);
    for (let i = 0; i < p.count; i++) {
      v.set(s(p.getX(i)) * hx, s(p.getY(i)) * hy, s(p.getZ(i)) * hz);
      q.set(clamp(v.x, -hx + rr, hx - rr), clamp(v.y, -hy + rr, hy - rr), clamp(v.z, -hz + rr, hz - rr));
      v.sub(q);
      if (v.lengthSq() > 1e-12) v.normalize().multiplyScalar(rr);
      v.add(q);
      const tx = v.x / hx, ty = v.y / hy, tz = v.z / hz, bx = bulge(tx), by = bulge(ty), bz = bulge(tz);
      const c = fold ? fold * (Math.sin(v.x * 21 + v.z * 9 + w * 40) + Math.sin(v.z * 17 - v.x * 12 + d * 31)) : 0;
      v.x += crown[0] * tx * by * bz;
      v.y += crown[1] * ty * bx * bz + c * bx * bz * Math.abs(ty);
      v.z += crown[2] * tz * bx * by + (crown[2] > crown[1] ? c * bx * by * Math.abs(tz) : 0);
      if (deform) deform(v);
      p.setXYZ(i, v.x, v.y, v.z);
    }
    return finish(b);
  });
  return add(parent, g, mat, x, y, z);
}

// Sewn piping round a cushion, lying in the plane of two axes ('xz' for seats, 'xy' for back cushions)
export function piping(parent, mat, w, d, x, y, z, { r = 0.04, crown = 0, rad = 0.0045, plane = 'xz', seg = 44 } = {}) {
  const g = cached(['pi', w, d, r, crown, rad, plane, seg].join('|'), () => {
    const pts = [], hx = w / 2, hz = d / 2;
    for (const [cx, cz, a0] of [[hx - r, hz - r, 0], [-hx + r, hz - r, PI / 2], [-hx + r, -hz + r, PI], [hx - r, -hz + r, PI * 1.5]]) {
      for (let k = 0; k <= 3; k++) { const a = a0 + (k / 3) * (PI / 2); pts.push([cx + Math.cos(a) * r, cz + Math.sin(a) * r]); }
      const next = a0 === 0 ? [0, 1] : a0 === PI / 2 ? [-1, 0] : a0 === PI ? [0, -1] : [1, 0];
      pts.push([next[0] * hx, next[1] * hz]);
    }
    const v3 = pts.map(([a, b]) => {
      const u = a + (crown * a) / hx * bulge(b / hz), t = b + (crown * b) / hz * bulge(a / hx);
      return plane === 'xz' ? new THREE.Vector3(u, 0, t) : new THREE.Vector3(u, t, 0);
    });
    return faceUV(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(v3, true, 'catmullrom', 0.2), seg, rad, 4, true));
  });
  const me = add(parent, g, mat, x, y, z);
  me.castShadow = false;
  return me;
}

// Scatter cushion / pillow standing in the XY plane, thin at the seams and full in the middle, corners pulled out
export function pillow(parent, mat, w, h, t, x, y, z, { chop = 0.04, seed = 1, n = 10 } = {}) {
  const g = cached(['pw', w, h, t, chop, seed, n].join('|'), () => {
    const pos = [], idx = [], N = n + 1;
    for (const s of [1, -1]) for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) {
      const u = Math.sin(((2 * i) / n - 1) * PI / 2), v = Math.sin(((2 * j) / n - 1) * PI / 2);
      const px = (w / 2) * u * (1 - 0.055 * (1 - v * v) * Math.abs(u) ** 3), py = (h / 2) * v * (1 - 0.055 * (1 - u * u) * Math.abs(v) ** 3);
      const f = Math.pow(Math.max(0, (1 - u * u) * (1 - v * v)), 0.42);
      const crease = 1 + 0.05 * Math.sin(u * 5 + seed * 2) * Math.sin(v * 6 + seed);
      const dent = chop * Math.exp(-((u / 0.34) ** 2)) * Math.max(0, v) ** 2;
      pos.push(px, py - dent, s * (t / 2) * f * crease * (1 - (dent / Math.max(0.001, chop)) * 0.25));
    }
    for (let k = 0; k < 2; k++) for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const a = k * N * N + j * N + i, b = a + 1, c = a + N, d = c + 1;
      k ? idx.push(a, c, b, b, c, d) : idx.push(a, b, c, b, d, c);
    }
    const q = new THREE.BufferGeometry();
    q.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    q.setIndex(idx);
    return finish(q);
  });
  return add(parent, g, mat, x, y, z);
}

/**
 * Cloth lying over a bed: flat and slightly puffed on top, turning over the edges and hanging down in soft folds.
 * w = width of the bed, z0…z1 = the stretch it covers, drop = hang at the sides, foot = hang over the end (0 = none).
 */
export function drapedCover(parent, mat, w, z0, z1, y, { drop = 0.25, foot = 0, puff = 0.012, gap = 0.012, folds = 1, seed = 1, nu = 30, nv = 26 } = {}) {
  const r = 0.045, half = w / 2, A = half + drop, L = z1 - z0, pos = [], idx = [];
  const wrap = (a, h) => { // arc length from the middle → [out, down]
    const s = Math.sign(a), q = Math.abs(a) - (h - r);
    if (q <= 0) return [a, 0];
    const arc = (PI / 2) * r;
    if (q < arc) { const t = q / r; return [s * (h - r + Math.sin(t) * r), r - Math.cos(t) * r]; }
    return [s * h, r + (q - arc)];
  };
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const tu = (2 * i) / nu - 1, a = A * Math.sign(tu) * Math.abs(tu) ** 0.8, b = (foot ? L + foot : L) * (j / nv);
    let [px, dx] = wrap(a, half + gap);
    let pz = z0 + b, dz = 0;
    if (foot) { const [o, dn] = wrap(b, L + gap); pz = z0 + o; dz = dn; }
    const side = Math.sign(a), hx = clamp(dx / Math.max(0.01, drop), 0, 1), hz = clamp(dz / Math.max(0.01, foot || 1), 0, 1);
    px += side * hx * folds * (0.012 + 0.013 * Math.sin(pz * 17 + seed) + 0.007 * Math.sin(pz * 41 + seed * 3));
    pz += hz * folds * (0.012 + 0.012 * Math.sin(px * 15 + seed) + 0.006 * Math.sin(px * 37 + seed * 2));
    const flat = 1 - clamp((dx + dz) / 0.05, 0, 1);
    const u = px / half, soft = puff * flat * (0.55 + 0.45 * Math.sin(px * 7.3 + seed) * Math.sin(b * 6.1 + seed * 1.7) + 0.18 * Math.sin(px * 19 + b * 13)) * bulge(clamp(u, -1, 1));
    pos.push(px, y + soft - Math.max(dx, dz), pz);
  }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return add(parent, faceUV(g), mat);
}

// Strip of cloth following a path [[a, y], …] (a runs along `axis`), as wide as `width`, with light ripples: throws over an arm or a chair
export function throwOver(parent, mat, path, width, { axis = 'x', x = 0, z = 0, seed = 1, nw = 12 } = {}) {
  const curve = new THREE.CatmullRomCurve3(path.map(([a, y]) => new THREE.Vector3(a, y, 0)), false, 'catmullrom', 0.35);
  const nl = 26, pos = [], idx = [];
  for (let j = 0; j <= nl; j++) {
    const c = curve.getPointAt(j / nl), t = curve.getTangentAt(j / nl), loose = Math.abs(j / nl - 0.5) * 2;
    for (let i = 0; i <= nw; i++) {
      const s = (i / nw - 0.5) * width * (1 - 0.05 * Math.sin(j * 0.5 + seed)), k = 0.007 * loose * Math.sin((i / nw) * PI * 5 + seed + j * 0.12);
      const a = c.x - t.y * k, y = c.y + t.x * k;
      axis === 'x' ? pos.push(x + a, y, z + s) : pos.push(x + s, y, z + a);
    }
  }
  for (let j = 0; j < nl; j++) for (let i = 0; i < nw; i++) { const a = j * (nw + 1) + i, b = a + 1, c = a + nw + 1, d = c + 1; idx.push(a, b, c, b, d, c, a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  // both faces are drawn: give each its own normals
  const h = g.toNonIndexed();
  h.computeVertexNormals();
  return add(parent, faceUV(h), mat);
}

// Pleated curtain hanging from y = h to the floor, w wide, gathered in even folds that loosen towards the hem
export function pleats(parent, mat, w, h, folds, { depth = 0.045, seed = 1 } = {}) {
  const nu = folds * 8, nv = 5, pos = [], idx = [], uv = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const u = i / nu, v = j / nv, ph = u * folds * PI * 2, loose = 0.75 + 0.4 * v;
    pos.push((u - 0.5) * w + Math.sin(ph * 2) * 0.006, h * (1 - v), Math.sin(ph + 0.35 * Math.sin(u * 9 + seed)) * depth * loose + 0.01 * v * Math.sin(u * 13 + seed));
    uv.push(u * w * 1.8, h * (1 - v));
  }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return add(parent, g, mat);
}

// Slab with rounded corners in plan and a softened edge (tables, seats). Lies flat, top at y.
export function roundedSlab(parent, mat, w, d, t, x, y, z, { r = 0.06, bevel = 0.006, seg = 6 } = {}) {
  const g = cached(['rs', w, d, t, r, bevel, seg].join('|'), () => {
    const hx = w / 2 - bevel, hz = d / 2 - bevel, q = Math.min(r, hx, hz), s = new THREE.Shape();
    s.moveTo(-hx + q, -hz); s.lineTo(hx - q, -hz); s.absarc(hx - q, -hz + q, q, -PI / 2, 0); s.lineTo(hx, hz - q); s.absarc(hx - q, hz - q, q, 0, PI / 2);
    s.lineTo(-hx + q, hz); s.absarc(-hx + q, hz - q, q, PI / 2, PI); s.lineTo(-hx, -hz + q); s.absarc(-hx + q, -hz + q, q, PI, PI * 1.5);
    const e = new THREE.ExtrudeGeometry(s, { depth: Math.max(0.001, t - 2 * bevel), bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: seg });
    e.rotateX(-PI / 2);
    e.translate(0, -t + bevel, 0);
    return faceUV(e);
  });
  return add(parent, g, mat, x, y, z);
}
