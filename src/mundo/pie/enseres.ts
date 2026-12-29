// @ts-nocheck
// Mobiliario de las casas y oficinas que se recorren a pie. Cada pieza mira a +z, con la espalda en −z y el suelo en 0.
import * as THREE from 'three'
import { box, rbox, cyl, mesh, metricUV, softBox, piping, pillow, drapedCover, throwOver, pleats, roundedSlab } from './taller.ts'
import { M, brilla, cuadroMat, dibujo, foto, liso, vidrio } from './mats.ts'
import { modelo } from '../modelos.ts'
import { suelto } from '../adorno.ts'
import { JOYAS, RELOJES } from '../../datos/joyas.ts'
const PI = Math.PI
let semilla = 7; export const siembra = (n = 7) => { semilla = n }
const rand = () => { semilla = (semilla * 16807) % 2147483647; return semilla / 2147483647 }
function at(parent, x, z, rot = 0, y = 0) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = rot;
  parent.add(g);
  return g;
}
const lathe = (p, mat, pts, x = 0, y = 0, z = 0, seg = 40, opt) =>
  mesh(p, new THREE.LatheGeometry(pts.map(([r, h]) => new THREE.Vector2(r, h)), seg), mat, x, y, z, opt);
const flat = { cast: false };
// straight bar between two points
function rod(p, mat, a, b, r, seg = 10) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), l = A.distanceTo(B);
  const c = cyl(p, mat, r, r, l, 0, 0, 0, seg);
  c.position.copy(A).add(B).multiplyScalar(0.5);
  c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.sub(A).normalize());
  return c;
}
const ball = (p, mat, r, x, y, z, cast = false) => { const b = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), mat); b.position.set(x, y, z); b.castShadow = cast; p.add(b); return b; };

// ================================================================ seating (local frame: front = +z, floor = 0)
function sofa(p, m, { w = 2.36, d = 0.9, mat = m.boucle, scatter = [], blanket = null } = {}) {
  const arm = 0.16, inner = w - 2 * arm, cw = inner / 2;
  for (const s of [-1, 1]) {
    box(p, m.metalBlack, s * (w / 2 - 0.2) - 0.012, s * (w / 2 - 0.2) + 0.012, 0, 0.012, -d / 2 + 0.1, d / 2 - 0.1);
    for (const z of [-d / 2 + 0.11, d / 2 - 0.11]) box(p, m.metalBlack, s * (w / 2 - 0.2) - 0.012, s * (w / 2 - 0.2) + 0.012, 0, 0.12, z - 0.012, z + 0.012);
  }
  softBox(p, mat, w - 0.01, 0.17, d - 0.02, 0, 0.2, 0, { r: 0.025, n: [6, 3, 6] });
  for (const s of [-1, 1]) {
    softBox(p, mat, arm, 0.46, d, s * (w / 2 - arm / 2), 0.35, 0, { r: 0.055, crown: [0.006, 0.006, 0.004], n: [6, 6, 10] });
    piping(p, mat, 0.38, d - 0.06, s * (w / 2 - 0.004), 0.35, 0, { r: 0.05 }).rotation.z = PI / 2;
  }
  softBox(p, mat, inner + 0.02, 0.6, 0.16, 0, 0.42, -d / 2 + 0.08, { r: 0.06, crown: [0, 0.004, 0.006], n: [10, 6, 4] });
  for (const s of [-1, 1]) {
    const x = (s * cw) / 2, sd = d - 0.17;
    softBox(p, mat, cw - 0.008, 0.17, sd, x, 0.365, 0.085, { r: 0.05, crown: [0.003, 0.02, 0.006], fold: 0.0025, n: [12, 5, 10] });
    piping(p, mat, cw - 0.012, sd - 0.004, x, 0.395, 0.085, { r: 0.05, crown: 0.005 });
    const b = new THREE.Group();
    b.position.set(x, 0.455, -d / 2 + 0.235); b.rotation.x = -0.2; p.add(b);
    softBox(b, mat, cw - 0.03, 0.42, 0.17, 0, 0.2, 0, { r: 0.075, crown: [0.004, 0.008, 0.035], fold: 0.004, n: [12, 8, 6] });
    piping(b, mat, cw - 0.036, 0.414, 0, 0.2, 0.03, { r: 0.07, crown: 0.007, plane: 'xy' });
  }
  scatter.forEach(([fm, x, size = 0.46, tilt = 0]) => {
    const g = new THREE.Group(); g.position.set(x, 0.46, 0.005); g.rotation.set(-0.38, Math.sign(-x) * 0.22, tilt); p.add(g);
    pillow(g, fm, size, size * (size < 0.4 ? 1 : 0.98), 0.16, 0, size / 2, 0, { seed: x * 7 });
  });
  if (blanket) throwOver(p, blanket, [[-w / 2 - 0.02, 0.16], [-w / 2 - 0.022, 0.4], [-w / 2 - 0.005, 0.57], [-w / 2 + 0.06, 0.598], [-w / 2 + 0.14, 0.585], [-w / 2 + 0.2, 0.485], [-w / 2 + 0.42, 0.478]], 0.42, { z: 0.12, seed: 2 });
}

// Tub armchair: one curved upholstered shell, loose seat cushion and a turned oak foot
// Dining chair: tapered oak legs, upholstered seat, curved oak back rail
function chair(p, m, fabric = m.linenSand) {
  const wood = m.woodLight;
  softBox(p, fabric, 0.46, 0.055, 0.44, 0, 0.455, 0.01, { r: 0.024, crown: [0, 0.012, 0], n: [8, 3, 8], key: 'seat', deform: (v) => { v.x *= 1 - 0.13 * (0.22 - v.z) / 0.44; } });
  roundedSlab(p, wood, 0.42, 0.4, 0.03, 0, 0.428, 0.01, { r: 0.05, bevel: 0.004, seg: 4 });
  const leg = (x, z, h, tx, tz, r0 = 0.012, r1 = 0.018) => { const l = cyl(p, wood, r1, r0, h, x + tx * h / 2, h / 2, z + tz * h / 2, 10); l.rotation.set(Math.atan(tz), 0, -Math.atan(tx)); };
  for (const s of [-1, 1]) { leg(s * 0.205, 0.205, 0.43, -s * 0.04, -0.05); leg(s * 0.2, -0.215, 0.77, -s * 0.012, -0.055, 0.011, 0.013); }
  softBox(p, wood, 0.5, 0.17, 0.024, 0, 0.73, -0.232, { r: 0.011, n: [14, 4, 2], key: 'rail', deform: (v) => { const a = v.x / 0.42; v.z += 0.42 * (1 - Math.cos(a)); v.x = 0.42 * Math.sin(a); v.y -= 0.02 * (v.x / 0.25) ** 2; } });
}

// Counter stool: slim black frame, upholstered seat with a low curved back
function stool(p, m, fabric = m.linenSand) {
  softBox(p, fabric, 0.42, 0.07, 0.4, 0, 0.665, 0, { r: 0.03, crown: [0, 0.012, 0], n: [8, 3, 8] });
  piping(p, fabric, 0.42, 0.4, 0, 0.665, 0, { r: 0.035 });
  softBox(p, fabric, 0.46, 0.17, 0.045, 0, 0.835, -0.2, { r: 0.02, crown: [0, 0, 0.004], n: [12, 4, 3], key: 'sback', deform: (v) => { const a = v.x / 0.34; v.z += 0.34 * (1 - Math.cos(a)); v.x = 0.34 * Math.sin(a); } });
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const l = cyl(p, m.metalBlack, 0.009, 0.009, 0.64, sx * 0.19, 0.32, sz * 0.18, 8); l.rotation.set(-sz * 0.05, 0, sx * 0.05); }
  for (const z of [-0.19, 0.19]) box(p, m.metalBlack, -0.198, 0.198, 0.22, 0.235, z - 0.007, z + 0.007);
  for (const x of [-0.2, 0.2]) { box(p, m.metalBlack, x - 0.007, x + 0.007, 0.22, 0.235, -0.19, 0.19); box(p, m.metalBlack, x * 0.92 - 0.007, x * 0.92 + 0.007, 0.63, 0.85, -0.165, -0.151); }
}

function rug(p, mat, w, d) {
  softBox(p, mat, w, 0.016, d, 0, 0.008, 0, { r: 0.007, n: [4, 2, 4] }).castShadow = false;
}

// ================================================================ bedrooms
// Bed with head at −z: upholstered base, mattress with piping, duvet hanging in folds, turned-down sheet, pillows and a throw
function bed(p, m, { w = 1.5, l = 2.0, head = m.linenSand, cover = m.linenWhite, throwMat = m.linenTaupe, accent = m.linenSage, headH = 0.86, channels = 0 } = {}) {
  const Z0 = -l / 2, Z1 = l / 2;
  box(p, m.metalBlack, -w / 2 + 0.12, w / 2 - 0.12, 0, 0.09, Z0 + 0.1, Z1 - 0.12);
  softBox(p, head, w - 0.03, 0.21, l - 0.03, 0, 0.195, 0.0, { r: 0.03, n: [6, 3, 6] });
  softBox(p, m.linenWhite, w - 0.01, 0.23, l - 0.03, 0, 0.41, 0.01, { r: 0.05, crown: [0, 0.006, 0], n: [8, 4, 8] });
  for (const y of [0.34, 0.485]) piping(p, m.linenWhite, w - 0.008, l - 0.028, 0, y, 0.01, { r: 0.05, rad: 0.005 });
  drapedCover(p, cover, w, Z0 + 0.66, Z1, 0.555, { drop: 0.33, foot: 0.31, puff: 0.022, gap: 0.022, seed: w > 1.2 ? 7.5 : 4.5, nu: w > 1.2 ? 40 : 32, nv: 36 });
  drapedCover(p, m.linenWhite, w, Z0 + 0.6, Z0 + 0.9, 0.582, { drop: 0.3, puff: 0.014, gap: 0.034, seed: w > 1.2 ? 7.5 : 4.5, nu: w > 1.2 ? 40 : 32, nv: 8 });
  drapedCover(p, throwMat, w, Z1 - 0.62, Z1 - 0.14, 0.586, { drop: 0.36, puff: 0.018, gap: 0.04, folds: 1.05, seed: w > 1.2 ? 7.5 : 4.5, nu: w > 1.2 ? 40 : 32, nv: 14 });
  const lean = (mat, x, z, pw, ph, t, a, ry = 0, seed = 1) => { const g = new THREE.Group(); g.position.set(x, 0.535, Z0 + z); g.rotation.set(-a, ry, 0); p.add(g); pillow(g, mat, pw, ph, t, 0, ph / 2 - 0.01, 0, { seed, chop: 0.03 }); };
  if (w > 1.2) {
    const pw = w / 2 - 0.05;
    for (const s of [-1, 1]) { lean(m.linenWhite, s * (pw / 2 + 0.02), 0.13, pw, 0.44, 0.17, 0.32, 0, 1 + s); lean(m.linenSand, s * (pw / 2 + 0.015), 0.27, pw - 0.06, 0.4, 0.15, 0.42, 0, 4 + s); }
    lean(accent, 0, 0.4, 0.62, 0.28, 0.13, 0.55, 0.03, 7);
  } else {
    lean(m.linenWhite, 0, 0.13, w - 0.18, 0.42, 0.16, 0.32, 0, 2);
    lean(accent, 0.02, 0.28, 0.48, 0.3, 0.13, 0.48, 0.05, 5);
  }
  if (channels) {
    const cw = (w + 0.12) / channels;
    for (let i = 0; i < channels; i++) softBox(p, head, cw - 0.002, headH - 0.06, 0.09, -(w + 0.12) / 2 + cw * (i + 0.5), headH / 2 + 0.03, Z0 - 0.045, { r: 0.03, crown: [0, 0, 0.014], n: [5, 6, 4] });
  } else {
    softBox(p, head, w + 0.1, headH - 0.08, 0.085, 0, headH / 2 + 0.04, Z0 - 0.043, { r: 0.03, crown: [0, 0.002, 0.008], n: [10, 6, 4] });
    piping(p, head, w + 0.096, headH - 0.084, 0, headH / 2 + 0.04, Z0 - 0.02, { r: 0.035, plane: 'xy' });
  }
}

// table lamp: travertine foot, thin brass stem, opal globe
function globeLamp(p, m, h = 0.32) {
  cyl(p, m.travertine, 0.055, 0.055, 0.04, 0, 0.02, 0, 32);
  cyl(p, m.brass, 0.005, 0.005, h - 0.12, 0, h / 2 - 0.02, 0, 8);
  cyl(p, m.brass, 0.02, 0.02, 0.012, 0, h - 0.14, 0, 20);
  ball(p, m.lampShade, 0.08, 0, h - 0.06, 0, true);
}

// floating bedside table, back against the wall at −z
function nightstand(p, m, { w = 0.46, d = 0.36, lamp = true, wood = m.oakFlat } = {}) {
  roundedSlab(p, wood, w, d, 0.02, 0, 0.48, d / 2, { r: 0.012, bevel: 0.002, seg: 3 });
  box(p, wood, -w / 2, w / 2, 0.26, 0.28, 0, d);
  for (const s of [-1, 1]) box(p, wood, s * (w / 2 - 0.009) - 0.009, s * (w / 2 - 0.009) + 0.009, 0.28, 0.46, 0, d);
  box(p, m.metalBlack, -w / 2 + 0.018, w / 2 - 0.018, 0.28, 0.46, 0.01, d - 0.03);
  box(p, wood, -w / 2 + 0.021, w / 2 - 0.021, 0.283, 0.435, d - 0.02, d - 0.002);
  if (lamp) globeLamp(at(p, -w * 0.2, d * 0.42, 0, 0.48), m);
  books(p, m, w * 0.2, 0.48, d * 0.55, 2);
}

// Handleless wardrobe up to the ceiling: every door is a separate panel with a 3 mm joint and a recessed vertical grip
function wardrobe(p, m, w, d = 0.55, { h = 2.62, n = null, mat = m.oakUp } = {}) {
  n = n ?? Math.max(2, Math.round(w / 0.5));
  box(p, m.metalBlack, -w / 2 + 0.01, w / 2 - 0.01, 0, h, -d / 2, d / 2 - 0.024);
  box(p, m.lacquer, -w / 2, w / 2, h, 2.7, -d / 2, d / 2 - 0.004);
  for (const s of [-1, 1]) box(p, mat, s * (w / 2 - 0.009) - 0.009, s * (w / 2 - 0.009) + 0.009, 0, h, -d / 2, d / 2);
  const cw = (w - 0.036) / n, x0 = -w / 2 + 0.018;
  for (let i = 0; i < n; i++) {
    const a = x0 + i * cw + 0.0015, b = x0 + (i + 1) * cw - 0.0015, left = i % 2 === 0, grip = i === n - 1 && n % 2 ? 0 : 0.016;
    box(p, mat, a + (left ? 0 : grip), b - (left ? grip : 0), 0.07, h - 0.004, d / 2 - 0.02, d / 2);
  }
  for (let i = 1; i < n; i += 2) { const x = x0 + i * cw; box(p, m.bronze, x - 0.012, x + 0.012, 0.07, h - 0.004, d / 2 - 0.026, d / 2 - 0.018, flat); }
  box(p, m.metalBlack, -w / 2 + 0.018, w / 2 - 0.018, 0, 0.066, d / 2 - 0.06, d / 2 - 0.05);
}

const BOOK_COLS = [0x24262a, 0xb7a488, 0x6d3327, 0xe6e0d4, 0x46554d, 0x8b8f92];
function books(p, m, x, y, z, n = 3, rot = 0.2) {
  const bookMats = BOOK_COLS.map((c) => liso(typeof c === 'number' ? '#' + c.toString(16).padStart(6, '0') : c, .75));
  let yy = y;
  for (let i = 0; i < n; i++) {
    const w = 0.2 + rand() * 0.06, d = 0.14 + rand() * 0.05, t = 0.025 + rand() * 0.015;
    // cloth covers and spine around a slightly smaller block of pages
    const c = bookMats[Math.floor(rand() * bookMats.length)], b = at(p, x, z, rot + (rand() - 0.5) * 0.3, yy);
    box(b, c, -w / 2, w / 2, 0, 0.003, -d / 2, d / 2); box(b, c, -w / 2, w / 2, t - 0.003, t, -d / 2, d / 2); box(b, c, -w / 2, w / 2, 0.003, t - 0.003, -d / 2, -d / 2 + 0.003);
    box(b, m.paper, -w / 2 + 0.004, w / 2 - 0.004, 0.003, t - 0.003, -d / 2 + 0.003, d / 2 - 0.005);
    yy += t;
  }
}


function pendantCopper(p, m, x, z, y = 1.75) {
  cyl(p, m.metalBlack, 0.003, 0.003, 2.7 - y, x, (2.7 + y) / 2, z, 6);
  cyl(p, m.metalBlack, 0.045, 0.045, 0.02, x, 2.69, z, 20);
  if (!m.copperDS) { m.copperDS = m.copper.clone(); m.copperDS.side = THREE.DoubleSide; }
  lathe(p, m.copperDS, [[0.125, -0.002], [0.127, 0.0], [0.122, 0.05], [0.098, 0.12], [0.06, 0.18], [0.03, 0.21], [0.014, 0.22]], x, y - 0.22, z, 48);
  ball(p, m.lampGlow, 0.04, x, y - 0.17, z);
}
// slim cylinder pendant beside a bed
function pendantTube(p, m, x, z, y) {
  cyl(p, m.metalBlack, 0.0025, 0.0025, 2.7 - y - 0.2, x, (2.9 + y) / 2, z, 6);
  cyl(p, m.bronze, 0.03, 0.03, 0.2, x, y + 0.1, z, 24);
  cyl(p, m.lampGlow, 0.025, 0.025, 0.004, x, y - 0.002, z, 20).castShadow = false;
}
function setting(p, m) {
  lathe(p, m.ceramic, [[0, 0.004], [0.08, 0.004], [0.135, 0.017], [0.134, 0.02], [0.078, 0.008], [0, 0.007]], 0, 0, 0, 40);
  lathe(p, m.gilt, [[0.1335, 0.0195], [0.136, 0.0185], [0.136, 0.0165], [0.1345, 0.0165]], 0, 0, 0, 40);
  rbox(p, m.linenTaupe, 0.07, 0.012, 0.17, 0, 0.015, 0, 0.005, 2);
  lathe(p, m.glassRail, [[0.03, 0.002], [0.004, 0.006], [0.004, 0.09], [0.034, 0.12], [0.038, 0.16], [0.031, 0.205]], 0.13, 0, -0.17, 24, flat);
  for (const [x, l] of [[-0.165, 0.19], [0.165, 0.2]]) rbox(p, m.gilt, 0.012, 0.004, l, x, 0.003, 0.01, 0.0015, 1);
}
// conical planter with soil; the plant itself is one of the detailed models
function planter(p, m, r, h, mat = m.plantPot) {
  lathe(p, mat, [[0, 0], [r * 0.72, 0], [r * 0.76, 0.012], [r, h * 0.97], [r, h], [r * 0.93, h], [r * 0.92, h * 0.93], [0, h * 0.93]], 0, 0, 0, 56);
  cyl(p, m.soil, r * 0.92, r * 0.92, 0.01, 0, h * 0.93, 0, 28);
}

function vase(p, m, x, z, y, h = 0.3, mat = m.ceramic) {
  lathe(p, mat, [[0, 0], [0.06, 0], [0.09, h * 0.3], [0.08, h * 0.7], [0.04, h * 0.92], [0.045, h], [0.035, h]], x, y, z, 32);
}

// ================================================================ bathroom fittings (back against the wall at −z)
function toilet(p, m) {
  // rimless wall-hung bowl, tapering towards the wall and the floor
  const shape = (v) => { const f = Math.min(1, Math.max(0, (v.z + 0.26) / 0.52)), k = Math.min(1, Math.max(0, (v.y + 0.15) / 0.3)); v.x *= (1 - 0.25 * f * f) * (0.62 + 0.38 * k); v.z = v.z * (0.72 + 0.28 * k) - (1 - k) * 0.06; };
  softBox(p, m.ceramic, 0.36, 0.3, 0.52, 0, 0.26, 0.262, { r: 0.09, n: [10, 7, 12], key: 'wc', deform: shape });
  softBox(p, m.ceramic, 0.365, 0.026, 0.45, 0, 0.424, 0.285, { r: 0.012, n: [10, 2, 12], key: 'lid', deform: (v) => { const f = Math.min(1, Math.max(0, (v.z + 0.225) / 0.45)); v.x *= 1 - 0.24 * f * f; } });
  box(p, m.metalBlack, -0.115, 0.115, 0.94, 1.03, 0.0, 0.006);
  for (const x of [-0.05, 0.05]) box(p, m.steel, x - 0.045, x + 0.045, 0.945, 1.025, 0.006, 0.009, flat);
}

// floating vanity: fluted oak front, stone top with an inset basin, wall-mounted tap, lit mirror
function vanity(p, m, w = 1.0, d = 0.45, { mirrorH = 0.8 } = {}) {
  box(p, m.metalBlack, -w / 2 + 0.01, w / 2 - 0.01, 0.42, 0.69, 0, d - 0.03); box(p, m.metalBlack, -w / 2 + 0.01, w / 2 - 0.01, 0.69, 0.78, d - 0.045, d - 0.03);
  for (const s of [-1, 1]) box(p, m.oakUp, s * (w / 2 - 0.009) - 0.009, s * (w / 2 - 0.009) + 0.009, 0.41, 0.8, 0, d - 0.012);
  const n = Math.round((w - 0.036) / 0.03), fw = (w - 0.036) / n;
  for (let i = 0; i < n; i++) { const x = -w / 2 + 0.018 + fw * (i + 0.5); cyl(p, m.oakUp, fw * 0.46, fw * 0.46, 0.35, x, 0.6, d - 0.03, 8); }
  const bw = Math.min(0.6, w - 0.24), b0 = 0.1, b1 = d - 0.05, T = 0.82;
  for (const [a, b, c, e] of [[-w / 2, -bw / 2, 0, d], [bw / 2, w / 2, 0, d], [-bw / 2, bw / 2, 0, b0], [-bw / 2, bw / 2, b1, d]]) box(p, m.travertine, a, b, T - 0.04, T, c, e);
  box(p, m.travertine, -bw / 2, bw / 2, T - 0.12, T - 0.105, b0, b1);
  for (const [a, b, c, e] of [[-bw / 2, -bw / 2 + 0.008, b0, b1], [bw / 2 - 0.008, bw / 2, b0, b1], [-bw / 2, bw / 2, b0, b0 + 0.008], [-bw / 2, bw / 2, b1 - 0.008, b1]]) box(p, m.travertine, a, b, T - 0.11, T - 0.038, c, e);
  box(p, m.metalBlack, -bw / 2 + 0.03, bw / 2 - 0.03, T - 0.105, T - 0.103, b0 + 0.02, b0 + 0.032, flat); // slot drain
  // tap from the wall
  box(p, m.metalBlack, -0.1, 0.1, 1.0, 1.05, 0, 0.006);
  cyl(p, m.metalBlack, 0.011, 0.011, 0.19, -0.05, 1.025, 0.1, 12).rotation.x = PI / 2;
  cyl(p, m.metalBlack, 0.011, 0.011, 0.03, -0.05, 1.012, 0.184, 12);
  cyl(p, m.metalBlack, 0.016, 0.016, 0.045, 0.055, 1.025, 0.025, 16).rotation.x = PI / 2;
  box(p, m.metalBlack, 0.05, 0.06, 1.025, 1.07, 0.036, 0.046);
  // mirror with a light behind it
  const y0 = 1.2;
  roundedSlab(p, m.mirror, w - 0.02, mirrorH, 0.012, 0, y0 + mirrorH / 2, 0.034, { r: 0.05, bevel: 0.002 }).rotation.x = PI / 2;
  box(p, m.lampGlow, -w / 2 + 0.04, w / 2 - 0.04, y0 + 0.03, y0 + mirrorH - 0.03, 0.004, 0.012, flat);
  // soap, cup, folded towel
  cyl(p, m.ceramic, 0.028, 0.028, 0.12, w / 2 - 0.09, T + 0.06, 0.13, 20); cyl(p, m.metalBlack, 0.006, 0.006, 0.05, w / 2 - 0.09, T + 0.14, 0.13, 8); box(p, m.metalBlack, w / 2 - 0.095, w / 2 - 0.085, T + 0.16, T + 0.168, 0.125, 0.175);
  softBox(p, m.linenWhite, 0.1, 0.05, 0.22, -w / 2 + 0.07, T + 0.025, 0.2, { r: 0.018, n: [4, 3, 5] });
}

function rainShower(p, m, x, z, wallX, side) {
  // ceiling rain head, and on the wall a thermostatic bar with a hand shower
  roundedSlab(p, m.metalBlack, 0.3, 0.3, 0.012, x, 2.2, z, { r: 0.03, bevel: 0.002 });
  cyl(p, m.metalBlack, 0.01, 0.01, 0.5, x, 2.45, z, 10);
  const w = at(p, wallX, z, side > 0 ? PI / 2 : -PI / 2);
  box(w, m.metalBlack, -0.13, 0.13, 1.05, 1.09, 0.02, 0.055); for (const q of [-0.13, 0.13]) cyl(w, m.metalBlack, 0.022, 0.022, 0.035, q, 1.07, 0.037, 16).rotation.z = PI / 2;
  cyl(w, m.metalBlack, 0.008, 0.008, 0.75, 0.0, 1.47, 0.045, 10); box(w, m.metalBlack, -0.012, 0.012, 1.68, 1.72, 0.0, 0.07);
  const hs = cyl(w, m.metalBlack, 0.022, 0.014, 0.2, 0.0, 1.74, 0.11, 14); hs.rotation.x = 1.0;
}
function towelLadder(p, m, w = 0.5) {
  for (const x of [-w / 2, w / 2]) box(p, m.metalBlack, x - 0.008, x + 0.008, 0.55, 1.75, 0.045, 0.061);
  for (const y of [0.6, 0.78, 0.96, 1.14, 1.32, 1.5, 1.68]) box(p, m.metalBlack, -w / 2, w / 2, y - 0.008, y + 0.008, 0.045, 0.061);
  for (const x of [-w / 2, w / 2]) for (const y of [0.65, 1.62]) box(p, m.metalBlack, x - 0.006, x + 0.006, y, y + 0.012, 0, 0.05);
  throwOver(p, m.linenWhite, [[0.03, 0.88], [0.03, 1.1], [0.034, 1.33], [0.053, 1.348], [0.074, 1.33], [0.08, 1.05], [0.082, 0.72]], w * 0.72, { axis: 'z', seed: 4 });
}

// ================================================================ outdoor
function lounger(p, m) {
  // powder-coated frame with a thick two-part cushion; length along x (2.02 m), backrest at −x
  for (const z of [-0.27, 0.27]) {
    box(p, m.metalBlack, -1.0, 1.0, 0.22, 0.25, z - 0.02, z + 0.02);
    for (const x of [-0.8, 0.86]) box(p, m.metalBlack, x - 0.02, x + 0.02, 0, 0.22, z - 0.02, z + 0.02);
  }
  for (let x = -0.95; x <= 0.96; x += 0.095) box(p, m.teak, x - 0.035, x + 0.035, 0.25, 0.265, -0.29, 0.29);
  softBox(p, m.outdoorWhite, 1.3, 0.09, 0.58, 0.35, 0.31, 0, { r: 0.035, crown: [0, 0.012, 0.004], fold: 0.002, n: [12, 4, 8] });
  piping(p, m.outdoorWhite, 1.3, 0.58, 0.35, 0.31, 0, { r: 0.04, crown: 0.003 });
  const back = new THREE.Group();
  back.position.set(-0.3, 0.3, 0); back.rotation.z = -0.62; p.add(back);
  box(back, m.metalBlack, -0.72, 0.0, -0.035, -0.015, -0.29, 0.29);
  softBox(back, m.outdoorWhite, 0.7, 0.09, 0.58, -0.35, 0.03, 0, { r: 0.035, crown: [0, 0.012, 0.004], n: [10, 4, 8] });
  piping(back, m.outdoorWhite, 0.7, 0.58, -0.35, 0.03, 0, { r: 0.04, crown: 0.003 });
  softBox(back, m.linenSand, 0.16, 0.09, 0.44, -0.58, 0.105, 0, { r: 0.04, crown: [0, 0.012, 0], n: [5, 4, 8] });
}

function umbrellaCantilever(p, m) {
  // base at the origin, canopy offset towards +x
  box(p, m.metalBlack, -0.5, 0.5, 0, 0.08, -0.08, 0.08);
  box(p, m.metalBlack, -0.08, 0.08, 0, 0.08, -0.5, 0.5);
  cyl(p, m.metalBlack, 0.04, 0.045, 2.6, 0, 1.3, 0, 12);
  const arm = box(p, m.metalBlack, 0, 1.3, -0.025, 0.025, -0.025, 0.025);
  arm.position.set(0, 2.62, 0);
  arm.rotation.z = -0.08;
  cyl(p, m.metalBlack, 0.015, 0.015, 0.5, 1.25, 2.3, 0, 8);
  const can = new THREE.Mesh(new THREE.ConeGeometry(1.6, 0.42, 4, 3, true), m.umbrella);
  can.rotation.y = PI / 4;
  can.position.set(1.25, 2.44, 0);
  can.castShadow = true;
  can.receiveShadow = true;
  p.add(can);
}


// outdoor lounge seat: open aluminium frame, teak arm tops, deep cushions
function gardenSofa(p, m, w = 2.0, d = 0.85) {
  const F = m.metalBlack;
  for (const s of [-1, 1]) {
    const x = s * (w / 2 - 0.02);
    for (const z of [-d / 2 + 0.02, d / 2 - 0.02]) box(p, F, x - 0.02, x + 0.02, 0, 0.6, z - 0.02, z + 0.02);
    box(p, F, x - 0.02, x + 0.02, 0.56, 0.6, -d / 2, d / 2); box(p, m.teak, x - 0.04, x + 0.04, 0.6, 0.622, -d / 2, d / 2);
  }
  for (const z of [-d / 2 + 0.02, d / 2 - 0.02]) box(p, F, -w / 2, w / 2, 0.2, 0.25, z - 0.02, z + 0.02);
  box(p, F, -w / 2, w / 2, 0.62, 0.66, -d / 2, -d / 2 + 0.04);
  for (let x = -w / 2 + 0.12; x < w / 2 - 0.06; x += 0.12) box(p, F, x - 0.008, x + 0.008, 0.25, 0.63, -d / 2 + 0.012, -d / 2 + 0.028);
  box(p, F, -w / 2 + 0.03, w / 2 - 0.03, 0.235, 0.25, -d / 2 + 0.03, d / 2 - 0.03);
  const n = w > 1.2 ? 2 : 1, cw = (w - 0.1) / n;
  for (let i = 0; i < n; i++) {
    const x = -w / 2 + 0.05 + cw * (i + 0.5);
    softBox(p, m.outdoorWhite, cw - 0.01, 0.15, d - 0.08, x, 0.33, 0.02, { r: 0.045, crown: [0.002, 0.018, 0.005], fold: 0.002, n: [10, 4, 10] });
    piping(p, m.outdoorWhite, cw - 0.014, d - 0.084, x, 0.345, 0.02, { r: 0.045, crown: 0.004 });
    const b = new THREE.Group(); b.position.set(x, 0.41, -d / 2 + 0.17); b.rotation.x = -0.2; p.add(b);
    softBox(b, m.outdoorWhite, cw - 0.03, 0.4, 0.15, 0, 0.19, 0, { r: 0.065, crown: [0.003, 0.006, 0.028], fold: 0.003, n: [10, 7, 5] });
  }
}


// ================================================================ piezas nuevas
export { at, sofa, chair, stool, rug, bed, globeLamp, nightstand, wardrobe, books, pendantCopper, pendantTube, setting, planter, vase, toilet, vanity, rainShower, towelLadder, lounger, umbrellaCantilever, gardenSofa, rod, lathe, ball }
const g3 = () => new THREE.Group()
/** Modelo escaneado colocado en su sitio. */
export const mod = (p, id, x, z, ry = 0, y = 0, o = {}) => { const g = modelo(id, o); g.position.set(x, y, z); g.rotation.y = ry; g.userData.keep = true; p.add(g); return g }
export const plano = (p, mat, w, h, x, y, z, rx = 0, ry = 0) => { const q = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); q.position.set(x, y, z); q.rotation.set(rx, ry, 0); q.receiveShadow = true; q.userData.keep = true; p.add(q); return q }
/** Cuadro con marco fino, paspartú y lienzo. */
export function cuadro(p, id, w, prop, { marco = M.gilt, paspartu = 0, luz = false } = {}) {
  const h = w / prop, a = w / 2 + paspartu, b = h / 2 + paspartu, F = .024
  box(p, M.metalBlack, -a, a, -b, b, 0, .014); if (paspartu) box(p, M.paper, -a, a, -b, b, .014, .02)
  for (const [x0, x1, y0, y1] of [[-a - F, a + F, b, b + F], [-a - F, a + F, -b - F, -b], [-a - F, -a, -b, b], [a, a + F, -b, b]]) box(p, marco, x0, x1, y0, y1, 0, .042)
  plano(p, cuadroMat(id), w, h, 0, 0, .0225)
  if (luz) { const y = b + .12, l = Math.min(.6, w * .4); rod(p, M.gilt, [0, b + .02, .01], [0, y, .15], .005); const t = cyl(p, M.gilt, .012, .012, l, 0, y, .155, 16); t.rotation.z = PI / 2; box(p, M.lampGlow, -l / 2 + .01, l / 2 - .01, y - .0135, y - .011, .148, .162, { cast: false }) }
}
export const PROP = { monet: 2.151, hammershoi: 1.13, mondrian: 1.008, arboles: 1.231, vallotton: 1.763, church: 1.602, corot: 1.328, turner: 1.218 }

/** Lo que se ve en una pantalla. Cada una lleva algo distinto y creíble. */
const col = ['#2e7d6b', '#c08a3e', '#5b7ea3', '#a8553a', '#7a6ea3']
const curva = (c, x, y, w, h, s, color, llena) => { let v = .3 + (s % 5) * .06, q = s * 7919 + 13; const r = () => (q = (q * 16807) % 2147483647) / 2147483647, P = []; for (let i = 0; i <= 60; i++) { v = Math.max(.04, Math.min(.96, v + (r() - .44) * .085)); P.push([x + w * i / 60, y + h - v * h]) } c.beginPath(); P.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.strokeStyle = color; c.lineWidth = 4; c.stroke(); if (llena) { c.lineTo(x + w, y + h); c.lineTo(x, y + h); c.closePath(); c.globalAlpha = .16; c.fillStyle = color; c.fill(); c.globalAlpha = 1 } }
export const pantallaMat = (k, titulo = 'Panel') => dibujo('pan' + k + titulo, 1024, 576, c => {
  const o = k % 5 === 1, F = o ? '#14181c' : '#f6f6f3', T = o ? '#e4e8ea' : '#1d2225', G = o ? '#242b31' : '#e7e7e2', S = o ? '#87929a' : '#74797c'; c.fillStyle = F; c.fillRect(0, 0, 1024, 576); let q = k * 977 + 31; const r = () => (q = (q * 16807) % 2147483647) / 2147483647, t = (s, x, y, z = 18, f = T, w = 500) => { c.fillStyle = f; c.font = `${w} ${z}px Archivo, system-ui, sans-serif`; c.fillText(s, x, y) }
  if (k % 5 === 1) { c.fillStyle = '#0f1316'; c.fillRect(0, 0, 210, 576); for (let i = 0; i < 15; i++) t(['src', '  app.ts', '  pagos.ts', '  pedidos.ts', '  usuarios.ts', 'test', '  pagos.test.ts', 'api', '  rutas.ts', '  sesion.ts', 'package.json', 'README.md', 'tsconfig.json', '.env.example', 'docs'][i], 20, 40 + i * 26, 16, i === 2 ? '#fff' : S); const K = ['#c08a3e', '#6fb3a0', '#9cb4cf', '#e4e8ea', '#7f8b93', '#cf8a78']; for (let i = 0; i < 21; i++) { t(String(i + 18), 222, 36 + i * 26, 15, '#4b565e'); let x = 266 + [0, 0, 24, 24, 48, 48, 72, 48, 24, 0][i % 10]; for (let j = 0; j < 2 + r() * 5; j++) { const w = 24 + r() * 96; c.fillStyle = K[r() * 6 | 0]; c.globalAlpha = .85; c.fillRect(x, 26 + i * 26, w, 9); x += w + 10; if (x > 900) break } c.globalAlpha = 1 } return }
  if (k % 5 === 2) { t(titulo + ' · previsión', 28, 44, 24, T, 650); for (let i = 0; i < 9; i++) for (let j = 0; j < 15; j++) { const x = 28 + i * 108, y = 70 + j * 32; c.strokeStyle = '#dcdcd6'; c.lineWidth = 1; c.strokeRect(x, y, 108, 32); if (!j) { c.fillStyle = '#eceae2'; c.fillRect(x, y, 108, 32); t(i ? ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago'][i - 1] : 'Partida', x + 10, y + 22, 16, T, 600) } else if (!i) t(['Ventas', 'Costes', 'Margen', 'Equipo', 'Local', 'Marketing', 'Software', 'Gestoría', 'Otros', 'Resultado', 'Caja', 'IVA', 'Deuda', 'Neto'][j - 1], x + 10, y + 22, 15, T); else t((r() * 48 + 2).toFixed(1).replace('.', ',') + (j % 5 === 2 ? '' : ' k'), x + 24, y + 22, 15, j === 10 ? col[0] : S) } return }
  if (k % 5 === 3) { c.fillStyle = G; c.fillRect(0, 0, 300, 576); for (let i = 0; i < 9; i++) { if (i === 1) { c.fillStyle = '#fff'; c.fillRect(0, 18 + i * 62, 300, 62) } t(['Banc Sabadell', 'Marta Vila', 'Gestoría Soler', 'Proveedor', 'Jordi Puig', 'Ajuntament', 'Cliente nuevo', 'Reserva sala', 'Laia Serra'][i], 22, 44 + i * 62, 17, T, 600); c.fillStyle = '#c4c4be'; c.fillRect(22, 56 + i * 62, 120 + r() * 120, 7) } t('Propuesta para el viernes', 336, 56, 25, T, 650); t('Marta Vila  ·  hace 12 min', 336, 88, 16, S); for (let i = 0; i < 11; i++) { c.fillStyle = '#c9c9c3'; c.fillRect(336, 126 + i * 30, 380 + r() * 260, 8) } c.fillStyle = col[0]; c.fillRect(336, 480, 130, 42); t('Responder', 356, 507, 17, '#fff', 600); return }
  t(titulo, 34, 54, 27, T, 650); t('Últimos 12 meses', 34, 82, 16, S); [['Ingresos', '+12,4 %'], ['Clientes', '+318'], ['Margen', '34 %'], ['Caja', '7,2 meses']].forEach(([a, b], i) => { c.fillStyle = k % 5 ? G : '#fff'; c.fillRect(34 + i * 244, 108, 224, 92); t(a, 52 + i * 244, 138, 16, S); t(b, 52 + i * 244, 178, 29, i === 0 ? col[0] : T, 600) })
  if (k % 5 === 4) { for (let i = 0; i < 12; i++) { const h = 60 + r() * 220; c.fillStyle = i > 8 ? col[1] : col[2]; c.fillRect(44 + i * 80, 540 - h, 50, h) } } else { c.strokeStyle = G; c.lineWidth = 2; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(34, 240 + i * 74); c.lineTo(990, 240 + i * 74); c.stroke() } curva(c, 34, 230, 956, 310, k + 3, col[0], true); curva(c, 34, 270, 956, 260, k + 9, col[1]) }
}, { brillo: 1.05 })
export function monitor(p, k = 0, w = .61, titulo) { const h = w * .565, y = .14; box(p, M.plastico, -.11, .11, 0, .012, -.1, .08); box(p, M.aluminio, -.025, .025, .01, y + h * .55, -.045, -.03); rbox(p, M.plastico, w, h, .022, 0, y + h / 2, -.01, .006, 2); plano(p, pantallaMat(k, titulo), w - .014, h - .014, 0, y + h / 2, .0025) }
export function portatil(p, k = 0) { rbox(p, M.aluminio, .315, .012, .22, 0, .006, 0, .005, 2); const t = dibujo('teclas', 300, 130, c => { c.fillStyle = '#8f9396'; c.fillRect(0, 0, 300, 130); c.fillStyle = '#1b1c1e'; for (let j = 0; j < 5; j++) for (let i = 0; i < 14; i++) c.fillRect(3 + i * 21.2, 4 + j * 25, 18, 21) }); plano(p, t, .27, .105, 0, .0125, -.035, -PI / 2); const s = at(p, 0, -.108, 0, .008); s.rotation.x = -.32; rbox(s, M.aluminio, .315, .21, .006, 0, .105, 0, .003, 2); plano(s, pantallaMat(k), .3, .19, 0, .108, .0035) }
export function teclado(p) { rbox(p, M.plasticoClaro, .42, .014, .125, 0, .007, 0, .005, 2); plano(p, dibujo('teclado', 640, 180, c => { c.fillStyle = '#c9ccca'; c.fillRect(0, 0, 640, 180); c.fillStyle = '#f3f3f0'; for (let j = 0; j < 5; j++) for (let i = 0; i < 18; i++) c.fillRect(6 + i * 35, 6 + j * 34, 30, 29) }), .4, .11, 0, .0146, 0, -PI / 2) }
export function raton(p) { const q = ball(p, M.plasticoClaro, .032, 0, .012, 0, true); q.scale.set(.95, .55, 1.6) }
export function taza(p, mat = M.ceramic) { lathe(p, mat, [[0, 0], [.036, 0], [.041, .01], [.041, .092], [.037, .092], [.036, .012], [0, .012]], 0, 0, 0, 28); const a = new THREE.Mesh(new THREE.TorusGeometry(.024, .005, 8, 20, PI * 1.1), mat); a.position.set(.041, .048, 0); a.rotation.z = -PI / 2 - .15; a.castShadow = true; p.add(a); cyl(p, liso('#2b1a10', .3), .036, .036, .001, 0, .078, 0, 24) }
export function papeles(p, n = 3) { for (let i = 0; i < n; i++) { const q = at(p, (rand() - .5) * .05, (rand() - .5) * .04, (rand() - .5) * .3, i * .002); box(q, M.paper, -.105, .105, 0, .0016, -.1485, .1485, { cast: false }) } }

/** Mesa de trabajo con patas de acero, bandeja de cables y su equipo encima. */
export function mesa(p, { w = 1.6, d = .8, tablero = M.oakFlat, patas = M.metalBlack, k = 0, doble = false, equipo = true, titulo, lampara = false, vacia = false } = {}) {
  roundedSlab(p, tablero, w, d, .028, 0, .74, 0, { r: .015, bevel: .003, seg: 3 })
  for (const s of [-1, 1]) { const x = s * (w / 2 - .12); box(p, patas, x - .02, x + .02, .04, .712, -.03, .03); box(p, patas, x - .02, x + .02, 0, .04, -d / 2 + .06, d / 2 - .06); box(p, patas, x - .02, x + .02, .68, .712, -d / 2 + .08, d / 2 - .08) }
  box(p, patas, -w / 2 + .14, w / 2 - .14, .66, .7, -.02, .02); box(p, M.plastico, -w / 2 + .3, w / 2 - .3, .56, .565, -d / 2 + .08, -d / 2 + .22, { cast: false })
  if (vacia) return
  const e = at(p, 0, 0, 0, .74); if (equipo) { monitor(at(e, doble ? -.32 : 0, -d * .26, doble ? .16 : 0), k, .61, titulo); if (doble) monitor(at(e, .32, -d * .26, -.16), k + 1, .61, titulo); teclado(at(e, 0, d * .12)); raton(at(e, .29, d * .13)) } else portatil(at(e, 0, d * .02), k)
  taza(at(e, w / 2 - .22, d * .05, 1), [M.ceramic, M.potDark, liso('#7d8f86', .3)][k % 3]); if (k % 2) papeles(at(e, -w / 2 + .3, d * .1, .2)); else { box(at(e, -w / 2 + .28, d * .1, -.15), liso(['#2f4a42', '#7a3b2c', '#1f2d3d'][k % 3], .7), -.075, .075, 0, .014, -.105, .105) }
  if (k % 3 === 1) mod(e, 'potted_plant_04', -w / 2 + .2, -d * .28, k, 0, { esc: .75 }); if (lampara) flexo(at(e, -w / 2 + .22, -d * .25, .5))
}
export function flexo(p) { cyl(p, M.metalBlack, .085, .09, .016, 0, .008, 0, 32); rod(p, M.metalBlack, [0, .01, 0], [-.05, .34, -.04], .006); rod(p, M.metalBlack, [-.05, .34, -.04], [.16, .52, .06], .006); const c = at(p, .17, .06, 0, .5); lathe(c, M.metalBlack, [[.018, .05], [.03, .045], [.07, -.03], [.066, -.03], [.028, .038]], 0, 0, 0, 32); ball(c, M.lampGlow, .024, 0, -.008, 0) }
/** Silla de trabajo: asiento tapizado, respaldo de malla con curva, brazos y base de cinco radios. */
export function sillaTrabajo(p, tela = M.lanaGris) {
  for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2 + .3, x = Math.cos(a), z = Math.sin(a); const b = rbox(p, M.aluminio, .3, .024, .042, x * .16, .078, z * .16, .009, 2); b.rotation.y = -a; for (const s of [-1, 1]) { const r = cyl(p, M.plastico, .027, .027, .02, x * .3 - z * s * .014, .027, z * .3 + x * s * .014, 18); r.rotation.set(PI / 2, 0, 0); r.rotation.order = 'YXZ'; r.rotation.y = -a } }
  cyl(p, M.chrome, .018, .024, .28, 0, .22, 0, 18); rbox(p, M.plastico, .24, .05, .2, 0, .385, 0, .02, 2)
  softBox(p, tela, .5, .075, .49, 0, .455, .02, { r: .034, crown: [0, .012, 0], n: [10, 4, 10], key: 'asiento', deform: v => { v.y -= .025 * Math.max(0, v.z / .25) ** 3; v.x *= 1 - .08 * Math.max(0, -v.z / .25) } })
  const malla = foto('knitted_fleece', .25, { tinte: '#3b4044', liso: true, doble: true }), G = new THREE.CylinderGeometry(.42, .42, .56, 18, 8, true, PI - .56, 1.12), q = G.attributes.position; for (let i = 0; i < q.count; i++) { const y = q.getY(i) / .28; q.setZ(i, q.getZ(i) + .42 + .05 * (1 - y * y) - .035 * y); q.setX(i, q.getX(i) * (1 - .1 * y)) } G.computeVertexNormals(); mesh(p, G, malla, 0, .84, -.215)
  const cu = (pts, r) => mesh(p, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(a => new THREE.Vector3(...a))), 40, r, 8), M.plastico); cu([[-.225, .56, -.16], [-.23, .84, -.1], [-.2, 1.1, -.16], [-.12, 1.125, -.215], [.12, 1.125, -.215], [.2, 1.1, -.16], [.23, .84, -.1], [.225, .56, -.16], [.1, .555, -.22], [-.1, .555, -.22], [-.225, .56, -.16]], .0125); cu([[0, .38, -.1], [0, .42, -.26], [0, .62, -.265], [0, .84, -.225]], .02)
  for (const s of [-1, 1]) { cu([[s * .2, .4, .02], [s * .29, .43, 0], [s * .295, .66, -.01]], .012); softBox(p, M.plastico, .075, .026, .25, s * .295, .67, .02, { r: .012, n: [4, 2, 8] }) }
}
/** Sillón de dirección de cuero. */
export function sillonDir(p, tela = M.cueroNegro) { for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2 + .3; const b = rbox(p, M.chrome, .32, .022, .04, Math.cos(a) * .17, .078, Math.sin(a) * .17, .008, 2); b.rotation.y = -a; ball(p, M.plastico, .028, Math.cos(a) * .32, .03, Math.sin(a) * .32, true) } cyl(p, M.chrome, .02, .026, .28, 0, .23, 0, 18); for (let i = 0; i < 5; i++) softBox(p, tela, .5, .09, .108, 0, .47, -.2 + i * .1, { r: .03, crown: [0, .008, .004], n: [8, 4, 4] }); const b = at(p, 0, -.225, 0, .5); b.rotation.x = -.16; for (let i = 0; i < 7; i++) softBox(b, tela, .48 - (i > 4 ? .02 * (i - 4) : 0), .108, .08, 0, .05 + i * .102, -.01, { r: .03, crown: [0, .004, .01], n: [8, 4, 4] }); for (const s of [-1, 1]) { rod(p, M.chrome, [s * .25, .44, .1], [s * .3, .66, .12], .01); rod(p, M.chrome, [s * .25, .5, -.22], [s * .3, .66, -.12], .01); softBox(p, tela, .06, .035, .3, s * .3, .675, .0, { r: .015, n: [4, 3, 6] }) } }
/** Silla de reuniones, patín de acero. */
export function sillaPatin(p, tela = M.cueroNegro) { softBox(p, tela, .46, .06, .45, 0, .455, .01, { r: .026, crown: [0, .008, 0], n: [8, 3, 8] }); const b = at(p, 0, -.2, 0, .47); b.rotation.x = -.14; softBox(b, tela, .45, .4, .05, 0, .25, 0, { r: .024, crown: [0, 0, .008], n: [8, 8, 3] }); for (const s of [-1, 1]) mesh(p, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[s * .235, .62, -.26], [s * .235, .45, -.2], [s * .235, .44, .15], [s * .235, .4, .22], [s * .235, .03, .23], [s * .235, .012, .18], [s * .235, .012, -.2]].map(a => new THREE.Vector3(...a)), false, 'catmullrom', .15), 50, .0115, 8), M.chrome) }
/** Mesa de reuniones con canto suave. */
export function mesaJunta(p, w = 3.2, d = 1.2, tablero = M.woodDark) { roundedSlab(p, tablero, w, d, .034, 0, .745, 0, { r: Math.min(.5, d * .42), bevel: .006, seg: 14 }); for (const s of [-1, 1]) { rbox(p, M.metalBlack, .07, .66, d * .5, s * w * .3, .37, 0, .02, 2); rbox(p, M.metalBlack, .5, .03, d * .62, s * w * .3, .015, 0, .01, 2) } box(p, M.metalBlack, -w * .3, w * .3, .64, .69, -.03, .03); roundedSlab(p, M.plastico, .3, .13, .006, 0, .751, 0, { r: .02, bevel: .001 }); cyl(p, M.plastico, .06, .065, .03, w * .16, .765, 0, 32) }
/** Televisor o pantalla de sala. */
export function tele(p, w = 1.45, k = null, titulo) { const h = w * .5625; rbox(p, M.plastico, w, h, .03, 0, 0, .03, .006, 2); plano(p, k === null ? M.tvScreen : pantallaMat(k, titulo), w - .016, h - .016, 0, 0, .0462) }
/** Letras corpóreas: el nombre de la empresa en la pared. */
export function rotulo(p, texto, alto = .3, color = '#1c1d1f', brillo = 0) { const cv = document.createElement('canvas'), c0 = cv.getContext('2d'), f = '650 200px Archivo, system-ui, sans-serif'; c0.font = f; const w = Math.ceil(c0.measureText(texto).width) + 40; cv.width = w; cv.height = 280; const c = cv.getContext('2d'); c.font = f; c.fillStyle = '#fff'; c.textBaseline = 'middle'; c.fillText(texto, 20, 146); const t = new THREE.CanvasTexture(cv); t.anisotropy = 8; const W = alto * w / 280 * 1.4, H = alto * 1.4, m = new THREE.MeshStandardMaterial({ color, roughness: .35, metalness: color === '#b8935a' ? 1 : .2, alphaMap: t, alphaTest: .5, side: THREE.DoubleSide }); m.userData.propio = true; if (brillo) { m.emissive.set('#ffe9c9'); m.emissiveIntensity = brillo } for (let i = 0; i < 9; i++) { const q = plano(p, m, W, H, 0, 0, .006 + i * .003); q.castShadow = i === 8 } return W }
/** Mostrador de recepción acanalado. */
export function mostrador(p, w = 2.6) { const d = .72; box(p, M.metalBlack, -w / 2 + .04, w / 2 - .04, 0, .08, -d / 2 + .05, d / 2 - .05); box(p, M.oakUp, -w / 2, w / 2, .08, 1.06, -d / 2 + .3, d / 2 - .03); for (let x = -w / 2 + .018; x < w / 2; x += .036) cyl(p, M.oakUp, .0165, .0165, .98, x, .57, d / 2 - .03, 8); for (const s of [-1, 1]) for (let z = -d / 2 + .02; z < d / 2; z += .036) cyl(p, M.oakUp, .0165, .0165, .98, s * w / 2, .57, z, 8); roundedSlab(p, M.marbleTop, w + .08, .36, .04, 0, 1.11, d / 2 - .19, { r: .02, bevel: .004 }); box(p, M.oakFlat, -w / 2, w / 2, .72, .75, -d / 2, d / 2 - .32); box(p, M.ledStrip, -w / 2 + .05, w / 2 - .05, .085, .092, d / 2 + .0, d / 2 + .006, { cast: false }); monitor(at(p, -w * .22, -.02, PI, .75), 3, .55); portatil(at(p, w * .2, -.12, PI, .75), 0); mod(p, 'potted_plant_04', w * .4, d / 2 - .2, 1, 1.11, { esc: .8 }) }
/** Cocina en línea contra la pared: columnas, fregadero, horno y estante con luz. */
export function cocina(p, w = 3, { alto = 2.5, columnas = 1, frente = M.oakUp, encimera = M.marbleTop, horno = true } = {}) {
  const d = .6, x0 = -w / 2, T = .92, colW = .6 * columnas, F = (a, b, y0, y1, m = frente) => box(p, m, a + .0015, b - .0015, y0 + .0015, y1 - .0015, d - .02, d)
  if (columnas) { box(p, M.metalBlack, x0, x0 + colW, 0, alto, 0, d - .021); box(p, frente, x0 - .018, x0, 0, alto, 0, d); for (let i = 0; i < columnas; i++) { const a = x0 + i * .6, b = a + .6; if (i || columnas < 2) { F(a, b, .08, .72); box(p, M.blackGlass, a + .004, b - .004, .73, 1.33, d - .02, d); box(p, M.blackGlass, a + .004, b - .004, 1.335, 1.76, d - .02, d); for (const y of [1.255, 1.69]) { box(p, M.steel, a + .05, b - .05, y, y + .014, d + .028, d + .04); for (const x of [a + .08, b - .08]) box(p, M.steel, x - .006, x + .006, y + .002, y + .012, d, d + .03) } F(a, b, 1.77, alto) } else { F(a, b, .08, .86); F(a, b, .86, alto) } } }
  const a0 = x0 + colW, b0 = w / 2; box(p, M.metalBlack, a0, b0, 0, .88, .02, d - .05); const n = Math.max(1, Math.round((b0 - a0) / .6)), cw = (b0 - a0) / n; for (let i = 0; i < n; i++) if (i % 3 === 2 || i === 0) for (const [y0, y1] of [[.1, .46], [.46, .66], [.66, .85]]) F(a0 + i * cw, a0 + (i + 1) * cw, y0, y1); else F(a0 + i * cw, a0 + (i + 1) * cw, .1, .85); box(p, frente, b0, b0 + .018, 0, .9, 0, d)
  const s0 = a0 + (b0 - a0) * .5 - .28, s1 = s0 + .56; for (const [a, b, c, e] of [[a0, s0, 0, d + .02], [s1, b0 + .018, 0, d + .02], [s0, s1, 0, .11], [s0, s1, .5, d + .02]]) box(p, encimera, a, b, .9, T, c, e); box(p, M.steel, s0, s1, .72, .725, .11, .5); for (const [a, b, c, e] of [[s0 - .006, s0, .11, .5], [s1, s1 + .006, .11, .5], [s0, s1, .104, .11], [s0, s1, .5, .506]]) box(p, M.steel, a, b, .72, .901, c, e)
  mesh(p, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, 0, 0], [0, .2, 0], [0, .31, .03], [0, .345, .1], [0, .31, .17], [0, .25, .18]].map(q => new THREE.Vector3(...q))), 28, .012, 10), M.metalBlack, (s0 + s1) / 2, T, .06)
  if (horno) { const hx = Math.min(b0 - .4, s1 + .5); box(p, M.blackGlass, hx - .3, hx + .3, T, T + .004, .06, .54, { cast: false }) } box(p, encimera, a0, b0, T, 1.5, 0, .014); roundedSlab(p, M.oakFlat, b0 - a0, .24, .032, (a0 + b0) / 2, 1.62, .12, { r: .006, bevel: .002, seg: 2 }); box(p, M.ledStrip, a0 + .05, b0 - .05, 1.582, 1.587, .03, .045, { cast: false })
  vase(p, M, a0 + .2, .12, 1.62, .2); vase(p, M, a0 + .36, .12, 1.62, .14, M.potDark); for (let i = 0; i < 4; i++) cyl(p, M.ceramic, .09, .075, .012, a0 + .75, 1.63 + i * .013, .12, 28); for (let i = 0; i < 4; i++) cyl(p, M.glassRail, .032, .028, .1, b0 - .2 - (i % 2) * .08, 1.672, .08 + (i > 1) * .08, 16); mod(p, 'wooden_cutting_board', a0 + .3, .1, 0, T, { esc: 1 }).rotation.x = -1.4
}
/** Isla con encimera de mármol en cascada. */
export function isla(p, w = 2.2, d = .95, { frente = M.oakUp, encimera = M.marbleTop, placa = true } = {}) { box(p, encimera, -w / 2, w / 2, .89, .93, -d / 2, d / 2); for (const s of [-1, 1]) box(p, encimera, s * w / 2 - (s > 0 ? .04 : 0), s * w / 2 + (s < 0 ? .04 : 0), 0, .89, -d / 2, d / 2); box(p, M.metalBlack, -w / 2 + .04, w / 2 - .04, 0, .88, -d / 2 + .05, d / 2 - .34); box(p, frente, -w / 2 + .04, w / 2 - .04, 0, .885, d / 2 - .34, d / 2 - .32); const n = Math.round((w - .08) / .6), c = (w - .08) / n; for (let i = 0; i < n; i++) for (const [a, b] of [[.1, .46], [.46, .66], [.66, .85]]) box(p, frente, -w / 2 + .04 + i * c + .0015, -w / 2 + .04 + (i + 1) * c - .0015, a, b - .003, -d / 2 + .03, -d / 2 + .05); if (placa) box(p, M.blackGlass, -.4, .4, .93, .934, -d / 2 + .08, -d / 2 + .56, { cast: false }); mod(p, 'wooden_bowl_01', w * .3, .1, 0, .93); for (let i = 0; i < 5; i++) mod(p, 'lemon', w * .3 + Math.cos(i * 1.25) * .06, .1 + Math.sin(i * 1.25) * .06, i, .985, { esc: .9 }) }
/** Estantería de pared a pared con libros y objetos. */
export function estanteria(p, w = 2.4, h = 2.3, { d = .32, mat = M.oakUp, cols = 3, filas = 6, fondo = true, objetos = true } = {}) {
  const t = .022, cw = (w - t) / cols, fh = (h - t) / filas; for (let i = 0; i <= cols; i++) box(p, mat, -w / 2 + i * cw, -w / 2 + i * cw + t, 0, h, 0, d); for (let j = 0; j <= filas; j++) box(p, mat, -w / 2, w / 2, j * fh, j * fh + t, 0, d); if (fondo) box(p, mat, -w / 2, w / 2, 0, h, 0, .008)
  if (!objetos) return; const C = ['#24262a', '#b7a488', '#6d3327', '#e6e0d4', '#46554d', '#8b8f92', '#2b4257', '#a56a3a']
  for (let i = 0; i < cols; i++) for (let j = 0; j < filas; j++) { const x = -w / 2 + i * cw + t, y = j * fh + t, k = rand(); if (k < .66) { let u = x + .01; const fin = x + cw * (.45 + rand() * .5); while (u < fin) { const a = .016 + rand() * .028, al = Math.min(fh - .05, .17 + rand() * .12), pr = .13 + rand() * .07; if (u + a > x + cw - .03) break; const b = box(p, liso(C[rand() * 8 | 0], .75), u, u + a, y, y + al, d - .04 - pr, d - .04); u += a + .0012 } } else if (k < .75) books(p, M, x + cw / 2, y, d / 2, 3); else if (k < .83) mod(p, 'potted_plant_04', x + cw / 2, d / 2, rand() * 6, y, { esc: .8 }); else if (k < .9) mod(p, ['ceramic_vase_01', 'brass_vase_04', 'ceramic_vase_03'][rand() * 3 | 0], x + cw / 2, d / 2, 0, y, { esc: .6 }); else if (k < .95) mod(p, 'standing_picture_frame_02', x + cw / 2, d / 2, PI / 2, y) }
}
/** Cristalera de oficina: vidrio de suelo a techo con perfil negro fino. */
export function cristalera(p, w, h, { puerta = null, marcos = 0 } = {}) { const t = .035, P = (a, b, y0, y1) => box(p, M.metalBlack, a, b, y0, y1, -t / 2, t / 2), pd = puerta === null ? null : [puerta - .45, puerta + .45]; P(-w / 2, w / 2, h - t, h); for (const x of [-w / 2, w / 2 - t]) P(x, x + t, 0, h); const T = pd ? [[-w / 2, pd[0]], [pd[1], w / 2]] : [[-w / 2, w / 2]]; for (const [a, b] of T) { if (b - a < .06) continue; P(a, b, 0, t); const n = marcos || Math.max(1, Math.round((b - a) / 1.25)); for (let i = 1; i < n; i++) P(a + (b - a) * i / n - .008, a + (b - a) * i / n + .008, 0, h); box(p, M.glass, a, b, t, h - t, -.005, .005, { cast: false, receive: false }) } if (pd) { P(pd[0] - .02, pd[0], 0, h); P(pd[1], pd[1] + .02, 0, h); box(p, M.glass, pd[0], pd[1], 2.16, h - t, -.005, .005, { cast: false, receive: false }); P(pd[0], pd[1], 2.13, 2.16); const g = at(p, pd[0], 0, -1.45); box(g, M.glass, .02, .88, .02, 2.12, -.005, .005, { cast: false, receive: false }); for (const [a, b, c, e] of [[0, .02, 0, 2.12], [.86, .88, 0, 2.12], [0, .88, 0, .02], [0, .88, 2.1, 2.12]]) box(g, M.metalBlack, a, b, c, e, -.012, .012); for (const s of [-1, 1]) box(g, M.metalBlack, .8, .815, .85, 1.25, s * .035 - .008, s * .035 + .008) } }
/** Mesa de centro de mármol con bandeja. */
export function centro(p, w = 1.1, d = .65, tapa = M.marbleTop) { roundedSlab(p, tapa, w, d, .03, 0, .34, 0, { r: .1, bevel: .004, seg: 8 }); for (const s of [-1, 1]) for (const q of [-1, 1]) cyl(p, M.metalBlack, .012, .012, .31, s * (w / 2 - .12), .155, q * (d / 2 - .1), 12); books(p, M, -.18, .34, .05, 3); vase(p, M, .22, -.05, .34, .18) }
/** Mueble bajo de televisión. */
export function muebleTele(p, w = 2.2, k = null) { rbox(p, M.oakUp, w, .36, .4, 0, .3, .2, .004, 1); for (let i = 1; i < 4; i++) box(p, M.metalBlack, -w / 2 + w * i / 4 - .002, -w / 2 + w * i / 4 + .002, .125, .475, .398, .4015, { cast: false }); for (const s of [-1, 1]) box(p, M.metalBlack, s * (w / 2 - .25) - .015, s * (w / 2 - .25) + .015, 0, .12, .08, .32); tele(at(p, 0, .1, 0, 1.18), 1.5, k); vase(p, M, -w * .4, .2, .48, .26); books(p, M, w * .38, .48, .2, 3) }
/** Mesa de comedor. */
export function comedor(p, w = 2, d = .95, n = 6, { tapa = M.woodLight, tela = M.linenSand, puesta = false } = {}) { roundedSlab(p, tapa, w, d, .034, 0, .75, 0, { r: .05, bevel: .005 }); for (const s of [-1, 1]) for (const q of [-1, 1]) { const l = cyl(p, tapa, .03, .02, .72, s * (w / 2 - .14), .36, q * (d / 2 - .12), 14); l.rotation.set(q * -.04, 0, s * .04) } const f = n / 2; for (let i = 0; i < f; i++) for (const q of [-1, 1]) { const x = (i - (f - 1) / 2) * (w / f) * .96; chair(at(p, x, q * (d / 2 + .16), q > 0 ? PI : 0), M, tela); if (puesta) setting(at(p, x, q * (d / 2 - .2), q > 0 ? 0 : PI, .751), M) } vase(p, M, 0, 0, .75, .26) }
/** Chimenea moderna empotrada. */
export function chimenea(p, w = 1.3) { box(p, M.metalBlack, -w / 2, w / 2, .32, .86, .0, .02); box(p, M.blackGlass, -w / 2 + .03, w / 2 - .03, .35, .83, .02, .024); const f = dibujo('fuego', 512, 160, c => { const g = c.createLinearGradient(0, 160, 0, 0); g.addColorStop(0, '#ffb458'); g.addColorStop(.3, '#f0641e'); g.addColorStop(.75, '#3a0d04'); g.addColorStop(1, '#000'); c.fillStyle = '#000'; c.fillRect(0, 0, 512, 160); c.fillStyle = g; for (let i = 0; i < 26; i++) { const x = i * 20, h = 50 + (i * 37 % 80); c.beginPath(); c.moveTo(x - 16, 160); c.quadraticCurveTo(x - 10, 160 - h * .5, x + 3, 160 - h); c.quadraticCurveTo(x + 12, 160 - h * .4, x + 20, 160); c.fill() } }, { brillo: 3.4 }); plano(p, f, w - .1, .26, 0, .5, .0255) }
/** Un reloj o una joya tuya, tal cual es, sobre su almohadilla. */
export function tuyo(p, id) {
  const re = !!RELOJES[id], g = suelto(id), c = at(p, 0, 0, 0, .03); g.scale.setScalar(.001); g.traverse(o => { if (o.isMesh) o.castShadow = true })
  if (re) { softBox(p, M.cueroNegro, .058, .04, .052, 0, .03, 0, { r: .017, n: [6, 4, 6] }); c.rotation.x = -.3; g.rotation.x = -PI / 2; c.add(g); return }
  const cu = JOYAS[id]?.en === 'cuello'; softBox(p, M.terciopelo, cu ? .17 : .07, .024, cu ? .17 : .07, 0, .012, 0, { r: .01, n: [5, 3, 5] }); g.rotation.x = cu ? -PI / 2 : -.7; g.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(g), k = b.getCenter(new THREE.Vector3()); g.position.set(-k.x, .026 - b.min.y, -k.z); p.add(g)
}
/** Vitrina de cristal con luz para relojes y joyas. */
export function vitrina(p, w = 1.2, n = 0) { box(p, M.robleNegro, -w / 2, w / 2, 0, .86, -.22, .22); for (const s of [-1, 1]) for (const q of [-1, 1]) box(p, M.brass, s * w / 2 - .008, s * w / 2 + .008, .86, 1.22, q * .22 - .008, q * .22 + .008); for (const [a, b, c, e] of [[-w / 2, w / 2, -.222, -.218], [-w / 2, w / 2, .218, .222]]) box(p, M.glass, a, b, .87, 1.21, c, e, { cast: false, receive: false }); for (const s of [-1, 1]) box(p, M.glass, s * w / 2 - .002, s * w / 2 + .002, .87, 1.21, -.22, .22, { cast: false, receive: false }); box(p, M.glass, -w / 2, w / 2, 1.215, 1.22, -.22, .22, { cast: false, receive: false }); box(p, M.linenCharcoal, -w / 2 + .01, w / 2 - .01, .86, .872, -.21, .21); box(p, M.ledStrip, -w / 2 + .02, w / 2 - .02, 1.205, 1.212, -.212, -.204, { cast: false }) }
/** Reloj sobre su cojín. */
export function relojito(p, tono = '#b9bdc0', esfera = '#10151b') { softBox(p, M.cueroNegro, .075, .06, .075, 0, .03, 0, { r: .028, n: [6, 4, 6] }); const c = at(p, 0, 0, 0, .066); c.rotation.x = -.35; const me = liso(tono, .2, 1); cyl(c, me, .0205, .0205, .009, 0, 0, 0, 36); cyl(c, liso(esfera, .2), .0175, .0175, .0012, 0, .005, 0, 36); for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; box(at(c, Math.sin(a) * .0145, Math.cos(a) * -.0145, -a), me, -.0007, .0007, .0055, .0062, -.0018, .0018, { cast: false }) } box(at(c, 0, 0, .9), me, -.0006, .0006, .0062, .0066, -.012, .002, { cast: false }); box(at(c, 0, 0, -.8), me, -.0008, .0008, .0062, .0066, -.0085, .002, { cast: false }); for (const s of [-1, 1]) { const q = softBox(p, me, .019, .008, .04, 0, .056, s * .036, { r: .003, n: [3, 2, 5] }); q.rotation.x = s * .9 } }
/** Collar en su busto. */
export function collar(p, tono = '#b8935a', gema = '#f2f6f8') { lathe(p, M.terciopelo, [[0, 0], [.05, 0], [.055, .01], [.03, .05], [.045, .1], [.075, .16], [.03, .2], [.028, .25], [0, .255]], 0, 0, 0, 28); const me = liso(tono, .2, 1), ge = liso(gema, .03, .1); for (let i = 0; i < 22; i++) { const a = i / 21 * PI - PI; const x = Math.cos(a) * .062, y = .165 + Math.sin(a) * .045; ball(p, i % 2 ? me : ge, .0042, x, y, .038 + Math.abs(Math.sin(a)) * .026, true) } ball(p, ge, .0085, 0, .113, .064, true) }
/** Caja fuerte abierta: dentro, lo que tengas de verdad. */
export function cajaFuerte(p, { lingotes = 0, fajos = 0 } = {}) { const A = liso('#33373b', .45, .7); box(p, A, -.32, .32, 0, .04, -.25, .25); box(p, A, -.32, .32, .76, .8, -.25, .25); for (const s of [-1, 1]) box(p, A, s * .32 - (s > 0 ? .04 : 0), s * .32 + (s < 0 ? .04 : 0), .04, .76, -.25, .25); box(p, A, -.32, .32, 0, .8, -.25, -.22); box(p, M.linenCharcoal, -.28, .28, .4, .415, -.22, .2); box(p, M.ledStrip, -.27, .27, .75, .755, -.2, -.19, { cast: false }); const d = at(p, -.32, .25, -1.9); box(d, A, 0, .64, .01, .79, 0, .06); const r = cyl(d, M.chrome, .07, .07, .02, .36, .42, .075, 30); r.rotation.x = PI / 2; for (let i = 0; i < 3; i++) { const a = i / 3 * PI * 2, h = cyl(d, M.chrome, .008, .008, .2, .36, .42, .1, 10); h.rotation.z = a }
  const o = liso('#d9a441', .24, 1), nL = Math.min(18, lingotes); for (let i = 0; i < nL; i++) { const f = i / 6 | 0; const b = rbox(p, o, .052, .02, .115, -.2 + (i % 6) * .066, .426 + f * .021, -.05, .004, 2); b.rotation.y = f % 2 ? .03 : 0 } const bi = dibujo('billete', 256, 128, c => { c.fillStyle = '#e8c98a'; c.fillRect(0, 0, 256, 128); c.fillStyle = '#c98f4a'; c.fillRect(10, 10, 90, 108); c.fillStyle = '#8b5a2b'; c.font = '700 50px system-ui'; c.fillText('50', 160, 60); c.strokeStyle = '#a56a3a'; c.strokeRect(6, 6, 244, 116) }), nF = Math.min(30, fajos); for (let i = 0; i < nF; i++) { const x = -.19 + (i % 5) * .095, y = .04 + (i / 10 | 0) * .017, z = (i % 10 > 4 ? .08 : -.08); const b = box(p, bi, x - .04, x + .04, y, y + .015, z - .068, z + .068), u = b.geometry.attributes.uv; for (let q = 0; q < u.count; q++) u.setXY(q, u.getX(q) / .08, u.getY(q) / .136) } }
/** Armario vestidor abierto con ropa colgada. */
export function vestidor(p, w = 2, prendas = 10) { const d = .56, h = 2.3; box(p, M.oakUp, -w / 2, w / 2, 0, h, 0, .012); for (const x of [-w / 2, 0, w / 2]) box(p, M.oakUp, x - .01, x + .01, 0, h, 0, d); for (const y of [0, .42, 2.02, h - .02]) box(p, M.oakFlat, -w / 2, w / 2, y, y + .02, 0, d); for (const s of [-1, 1]) box(p, M.ledStrip, s * w / 4 - w / 4 + .03, s * w / 4 + w / 4 - .03, 2.012, 2.018, d - .03, d - .02, { cast: false }); for (const s of [-1, 1]) { const x0 = s * w / 4 - w / 4 + .06, n = Math.round(prendas / 2), r = cyl(p, M.brass, .011, .011, w / 2 - .02, s * w / 4, 1.9, d / 2, 12); r.rotation.z = PI / 2; for (let i = 0; i < n; i++) { const x = x0 + (w / 2 - .12) * (i + .5) / n, c = ['#23262b', '#f0ede6', '#3a4a5f', '#8a7a66', '#6d3327', '#1f2d3d', '#c9bca6', '#4d5a4a'][(i * 3 + (s > 0 ? 2 : 0)) % 8], L = .72 + (i * 7 % 3) * .12; softBox(p, liso(c, .92), .036, L, .4, x, 1.83 - L / 2, d / 2, { r: .017, n: [3, 8, 6], key: 'pr' + i, deform: v => { const y = v.y / (L / 2); v.z *= y > .86 ? 1 - (y - .86) * 3.6 : .96 + .04 * Math.sin(v.y * 9 + i); v.x += .004 * Math.sin(v.z * 22 + i) } }); rod(p, M.brass, [x, 1.9, d / 2], [x, 1.83, d / 2], .002, 6) } } for (let i = 0; i < 5; i++) { const x = -w / 2 + .18 + i * (w - .3) / 4; for (const s of [-1, 1]) softBox(p, liso(['#1b1712', '#5a3a22', '#e9e6df', '#20242a', '#7b5a3c'][i], .5), .085, .08, .27, x + s * .05, .062, .32, { r: .035, n: [5, 4, 8], key: 'zap', deform: v => { v.y *= v.z > .02 ? .72 : 1; v.y -= v.z > .02 ? .011 : 0 } }) } for (let i = 0; i < 3; i++) rbox(p, liso(['#d9cdb8', '#2d3338', '#8a7a66'][i], .7), .34, .16, .3, -w / 2 + .3 + i * (w - .6) / 2, 2.125, .28, .01, 2) }

/** Una cuna de madera con barrotes y alguien durmiendo dentro. */
export function cuna() {
  const g = new THREE.Group(), m = M.lacquer, W = 1.2, D = .62; for (const x of [-1, 1]) { rbox(g, m, .045, .98, D, x * W / 2, .49, 0, .012, 2) } rbox(g, m, W, .035, D - .04, 0, .3, 0, .01, 2); for (const z of [-1, 1]) { const zz = z * (D / 2 - .02); rbox(g, m, W, .04, .032, 0, .9, zz, .012, 2); rbox(g, m, W, .04, .032, 0, .34, zz, .012, 2); for (let i = 1; i < 14; i++) cyl(g, m, .009, .009, .54, -W / 2 + i * W / 14, .62, zz, 8) }
  rbox(g, M.linenWhite, W - .08, .11, D - .1, 0, .375, 0, .03, 3); rbox(g, M.linenSage, .62, .1, .42, -.16, .455, 0, .045, 4); const c = new THREE.Mesh(new THREE.SphereGeometry(.082, 28, 20), new THREE.MeshPhysicalMaterial({ color: '#dba98a', roughness: .6 })); c.scale.set(1, .92, .9); c.position.set(.26, .475, 0); c.castShadow = true; g.add(c); const pelo = new THREE.Mesh(new THREE.SphereGeometry(.086, 24, 14, 0, Math.PI * 2, 0, 1.25), new THREE.MeshStandardMaterial({ color: '#4a3524', roughness: .95 })); pelo.position.copy(c.position); pelo.rotation.z = -1.2; g.add(pelo); return g
}
