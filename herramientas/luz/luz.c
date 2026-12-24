// Calcula la luz de las casas y oficinas que se recorren a pie (herramienta: no viaja con el juego). Lee los triángulos que
// exporta la página de obra y escribe una rejilla con la claridad que llega a cada punto, con color y dirección.
//   clang -O3 -ffast-math -o luz luz.c -lpthread -lm
//   luz escena.bin salida.bin rayos pasadas  ox oy oz paso nx ny nz  solx soly solz solE r g b  cieloE r g b horizonte  lamparas.txt
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
#include <stdint.h>
#include <pthread.h>
typedef struct { float x, y, z; } v3;
static inline v3 V(float x, float y, float z) { v3 r = { x, y, z }; return r; }
static inline v3 add(v3 a, v3 b) { return V(a.x + b.x, a.y + b.y, a.z + b.z); }
static inline v3 sub(v3 a, v3 b) { return V(a.x - b.x, a.y - b.y, a.z - b.z); }
static inline v3 mul(v3 a, float k) { return V(a.x * k, a.y * k, a.z * k); }
static inline v3 had(v3 a, v3 b) { return V(a.x * b.x, a.y * b.y, a.z * b.z); }
static inline float dot(v3 a, v3 b) { return a.x * b.x + a.y * b.y + a.z * b.z; }
static inline v3 cross(v3 a, v3 b) { return V(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x); }
static inline v3 norm(v3 a) { return mul(a, 1.f / sqrtf(dot(a, a) + 1e-20f)); }
static inline float lum(v3 a) { return .2126f * a.x + .7152f * a.y + .0722f * a.z; }
typedef struct { v3 a, e1, e2, n; v3 col; float op; } Tri;
typedef struct { float lo[3]; int left; float hi[3]; int count; } Node;
static Tri *T; static int NT; static Node *N; static int NN = 0; static int *idx; static v3 *cen; static float (*tb)[6];

static void build(int me, int s, int e) {
  Node *n = &N[me]; float cl[3] = { 1e9f, 1e9f, 1e9f }, ch[3] = { -1e9f, -1e9f, -1e9f };
  for (int k = 0; k < 3; k++) { n->lo[k] = 1e9f; n->hi[k] = -1e9f; }
  for (int i = s; i < e; i++) { float *b = tb[idx[i]]; float *c = &cen[idx[i]].x; for (int k = 0; k < 3; k++) { n->lo[k] = fminf(n->lo[k], b[k]); n->hi[k] = fmaxf(n->hi[k], b[k + 3]); cl[k] = fminf(cl[k], c[k]); ch[k] = fmaxf(ch[k], c[k]); } }
  if (e - s <= 4) { n->left = s; n->count = e - s; return; }
  int bestA = -1, bestB = 0; float best = 1e30f; enum { B = 16 };
  for (int a = 0; a < 3; a++) {
    float w = ch[a] - cl[a]; if (w < 1e-6f) continue;
    int cnt[B] = { 0 }; float lo[B][3], hi[B][3]; for (int b = 0; b < B; b++) for (int k = 0; k < 3; k++) { lo[b][k] = 1e9f; hi[b][k] = -1e9f; }
    for (int i = s; i < e; i++) { int b = (int)((((float *)&cen[idx[i]])[a] - cl[a]) / w * B); if (b > B - 1) b = B - 1; cnt[b]++; float *t = tb[idx[i]]; for (int k = 0; k < 3; k++) { lo[b][k] = fminf(lo[b][k], t[k]); hi[b][k] = fmaxf(hi[b][k], t[k + 3]); } }
    float ra[B]; int rc[B]; float l[3] = { 1e9f, 1e9f, 1e9f }, h[3] = { -1e9f, -1e9f, -1e9f }; int c = 0;
    for (int b = B - 1; b > 0; b--) { for (int k = 0; k < 3; k++) { l[k] = fminf(l[k], lo[b][k]); h[k] = fmaxf(h[k], hi[b][k]); } c += cnt[b]; rc[b] = c; float x = h[0] - l[0], y = h[1] - l[1], z = h[2] - l[2]; ra[b] = c ? x * y + y * z + z * x : 0; }
    for (int k = 0; k < 3; k++) { l[k] = 1e9f; h[k] = -1e9f; } c = 0;
    for (int b = 0; b < B - 1; b++) { for (int k = 0; k < 3; k++) { l[k] = fminf(l[k], lo[b][k]); h[k] = fmaxf(h[k], hi[b][k]); } c += cnt[b]; if (!c || !rc[b + 1]) continue; float x = h[0] - l[0], y = h[1] - l[1], z = h[2] - l[2]; float cost = (x * y + y * z + z * x) * c + ra[b + 1] * rc[b + 1]; if (cost < best) { best = cost; bestA = a; bestB = b; } }
  }
  int m;
  if (bestA < 0) m = (s + e) / 2;
  else { float w = ch[bestA] - cl[bestA]; int i = s, j = e - 1; while (i <= j) { int b = (int)((((float *)&cen[idx[i]])[bestA] - cl[bestA]) / w * B); if (b > B - 1) b = B - 1; if (b <= bestB) i++; else { int t = idx[i]; idx[i] = idx[j]; idx[j--] = t; } } m = i; if (m == s || m == e) m = (s + e) / 2; }
  int l = NN; NN += 2; n->left = l; n->count = 0; build(l, s, m); build(l + 1, m, e);
}
static inline uint32_t rng(uint32_t *s) { uint32_t x = *s; x ^= x << 13; x ^= x >> 17; x ^= x << 5; return *s = x; }
static inline float rf(uint32_t *s) { return (rng(s) >> 8) * (1.f / 16777216.f); }
static inline float box(const Node *n, v3 o, v3 inv, float tm) {
  float a = (n->lo[0] - o.x) * inv.x, b = (n->hi[0] - o.x) * inv.x, t0 = fminf(a, b), t1 = fmaxf(a, b);
  a = (n->lo[1] - o.y) * inv.y; b = (n->hi[1] - o.y) * inv.y; t0 = fmaxf(t0, fminf(a, b)); t1 = fminf(t1, fmaxf(a, b));
  a = (n->lo[2] - o.z) * inv.z; b = (n->hi[2] - o.z) * inv.z; t0 = fmaxf(t0, fminf(a, b)); t1 = fminf(t1, fmaxf(a, b));
  return (t1 >= fmaxf(t0, 0.f) && t0 < tm) ? t0 : 1e30f;
}
/** nearest hit (or any, for shadow rays); thin foliage lets part of the rays through */
static int trace(v3 o, v3 d, float tmax, int any, uint32_t *seed, float *tOut) {
  v3 inv = V(1.f / (fabsf(d.x) < 1e-9f ? 1e-9f : d.x), 1.f / (fabsf(d.y) < 1e-9f ? 1e-9f : d.y), 1.f / (fabsf(d.z) < 1e-9f ? 1e-9f : d.z));
  int st[96], sp = 0, hit = -1; st[sp++] = 0;
  while (sp) {
    const Node *n = &N[st[--sp]];
    if (box(n, o, inv, tmax) > 1e29f) continue;
    if (n->count) {
      for (int i = n->left; i < n->left + n->count; i++) {
        const Tri *t = &T[idx[i]]; v3 p = cross(d, t->e2); float det = dot(t->e1, p); if (fabsf(det) < 1e-12f) continue;
        float id = 1.f / det; v3 s = sub(o, t->a); float u = dot(s, p) * id; if (u < 0 || u > 1) continue; v3 q = cross(s, t->e1); float v = dot(d, q) * id; if (v < 0 || u + v > 1) continue;
        float tt = dot(t->e2, q) * id; if (tt < 1e-4f || tt >= tmax) continue;
        if (t->op < .99f && rf(seed) > t->op) continue;
        tmax = tt; hit = idx[i]; if (any) return hit;
      }
    } else {
      float a = box(&N[n->left], o, inv, tmax), b = box(&N[n->left + 1], o, inv, tmax);
      if (a < b) { if (b < 1e29f) st[sp++] = n->left + 1; if (a < 1e29f) st[sp++] = n->left; } else { if (a < 1e29f) st[sp++] = n->left; if (b < 1e29f) st[sp++] = n->left + 1; }
    }
  }
  *tOut = tmax; return hit;
}
// ---- grids: L0 colour, L1 direction (of the light's weight), share of sky, validity
typedef struct { float o[3], s; int n[3]; float *c; float *w; int8_t *ok; } Grid; // c: 7 floats per point (r g b, dx dy dz, sky)
static Grid G[2]; static int NG;
static v3 sunD, sunC, skyC; static float horizK;
static v3 sky(v3 d) {
  float h = fmaxf(d.y, 0.f), c = fmaxf(dot(d, sunD), 0.f);
  float k = .72f + horizK * powf(1.f - h, 3.f) + .5f * powf(c, 6.f) + 1.2f * powf(c, 40.f);
  v3 col = V(skyC.x * (1 + .35f * powf(1 - h, 3)), skyC.y * (1 + .14f * powf(1 - h, 3)), skyC.z); // paler towards the horizon
  return mul(col, k / 3.14159f);
}
static float evalE(const float *c, v3 n, v3 *out) { // light that a surface facing n receives
  float len = sqrtf(c[3] * c[3] + c[4] * c[4] + c[5] * c[5]) + 1e-6f, r = fminf(len, .98f);
  float q = .5f + .5f * (c[3] * n.x + c[4] * n.y + c[5] * n.z) / len, p = 1 + 2 * r, a = (1 - r) / (1 + r), k = a + (1 - a) * (p + 1) * powf(fmaxf(q, 0), p);
  *out = V(c[0] * k, c[1] * k, c[2] * k); return k;
}
static int sample(v3 p, float *c) {
  for (int g = 0; g < NG; g++) {
    Grid *q = &G[g]; float f[3] = { (p.x - q->o[0]) / q->s - .5f, (p.y - q->o[1]) / q->s - .5f, (p.z - q->o[2]) / q->s - .5f }; int b[3], in = 1;
    for (int k = 0; k < 3; k++) { if (f[k] < 0 || f[k] > q->n[k] - 1.001f) in = 0; b[k] = (int)floorf(f[k]); f[k] -= b[k]; }
    if (!in) continue;
    memset(c, 0, 7 * sizeof(float));
    for (int i = 0; i < 8; i++) { int x = b[0] + (i & 1), y = b[1] + ((i >> 1) & 1), z = b[2] + (i >> 2); float w = ((i & 1) ? f[0] : 1 - f[0]) * (((i >> 1) & 1) ? f[1] : 1 - f[1]) * ((i >> 2) ? f[2] : 1 - f[2]); float *s = q->c + 7 * (size_t)((z * q->n[1] + y) * q->n[0] + x); for (int k = 0; k < 7; k++) c[k] += w * s[k]; }
    return 1;
  }
  return 0;
}
// ---- lámparas: posición, dirección, color, apertura (0 = en todas direcciones) y tamaño
typedef struct { v3 p, d, c; float k, r; } Lamp; static Lamp LA[512]; static int NL;
static inline v3 uni(const Lamp *l, v3 H, v3 *dir, float *dist) { v3 q = sub(l->p, H); float d2 = dot(q, q) + l->r * l->r + .004f, d = sqrtf(d2); *dist = d; *dir = mul(q, 1 / d); float k = l->k > 0 ? powf(fmaxf(0, -dot(*dir, l->d)), l->k) : 1; return mul(l->c, k / d2); }
static v3 direct(v3 H, v3 n, uint32_t *s) { // una lámpara al azar, según lo que puede aportar
  float w[512], tot = 0; v3 dd; float di; for (int i = 0; i < NL; i++) { v3 e = uni(&LA[i], H, &dd, &di); w[i] = lum(e) * fmaxf(0, dot(n, dd)); tot += w[i]; } if (tot < 1e-7f) return V(0, 0, 0);
  float u = rf(s) * tot; int i = 0; while (i < NL - 1 && u > w[i]) u -= w[i++]; if (w[i] <= 0) return V(0, 0, 0); Lamp L = LA[i]; L.p = add(L.p, mul(V(rf(s) - .5f, rf(s) - .5f, rf(s) - .5f), 2 * L.r)); v3 e = uni(&LA[i], H, &dd, &di), q = sub(L.p, H); float d = sqrtf(dot(q, q)), t; if (trace(H, mul(q, 1 / d), d - .03f, 1, s, &t) >= 0) return V(0, 0, 0); return mul(e, fmaxf(0, dot(n, dd)) * tot / w[i]);
}
static int RAYS, PASS; static Grid *cur; static float *dst; static int nextZ; static pthread_mutex_t mx = PTHREAD_MUTEX_INITIALIZER;
static void *work(void *a) {
  Grid *g = cur; const float GA = 2.39996323f;
  for (;;) {
    pthread_mutex_lock(&mx); int z = nextZ++; pthread_mutex_unlock(&mx); if (z >= g->n[2]) return 0;
    for (int y = 0; y < g->n[1]; y++) for (int x = 0; x < g->n[0]; x++) {
      size_t id = (size_t)(z * g->n[1] + y) * g->n[0] + x; uint32_t s = (uint32_t)(id * 2654435761u) ^ (0x9e3779b9u * (PASS + 1)) ^ 0x51ab3c7du; if (!s) s = 1; for (int k = 0; k < 4; k++) rng(&s);
      v3 P = V(g->o[0] + (x + .5f) * g->s, g->o[1] + (y + .5f) * g->s, g->o[2] + (z + .5f) * g->s);
      float acc[7] = { 0 }, d1 = 0; v3 L1 = V(0, 0, 0); float ph = rf(&s) * 6.2831853f, off = rf(&s); int back = 0, up = 0, seen = 0;
      if (PASS && !g->ok[id]) { memset(dst + 7 * id, 0, 7 * sizeof(float)); continue; }
      int R = RAYS, base = RAYS; for (int turn = 0; turn < 2; turn++) { if (turn) { if (acc[0] + acc[1] + acc[2] > 3 * .12f * RAYS || back > RAYS * .3f) break; ph = rf(&s) * 6.2831853f; off = rf(&s); base = RAYS * (acc[0] + acc[1] + acc[2] < 3 * .03f * RAYS ? 14 : 5); R += base; }
      for (int r = 0; r < base; r++) {
        float cy = 1 - 2 * (r + off) / base, sr = sqrtf(fmaxf(0, 1 - cy * cy)), th = r * GA + ph; v3 d = V(cosf(th) * sr, cy, sinf(th) * sr); float t; int h = trace(P, d, 1e4f, 0, &s, &t); v3 L;
        if (d.y > 0) up++;
        if (h < 0) { if (d.y > -.02f) { L = sky(d); seen++; } else L = mul(V(.05f * sunC.x, .06f * sunC.y, .03f * sunC.z), sunD.y / 3.14159f); }
        else {
          Tri *q = &T[h]; v3 n = q->n; if (dot(n, d) > 0) { if (q->op > .99f && t < 1.5f) back++; n = mul(n, -1); }
          v3 H = add(P, mul(d, t)), E = V(0, 0, 0); float cs = dot(n, sunD);
          if (cs > 0) { v3 j = norm(add(sunD, mul(V(rf(&s) - .5f, rf(&s) - .5f, rf(&s) - .5f), .012f))); float tt; if (trace(add(H, mul(n, .004f)), j, 1e4f, 1, &s, &tt) < 0) E = mul(sunC, cs); }
          if (NL) E = add(E, direct(add(H, mul(n, .004f)), n, &s));
          if (PASS) { float c[7]; v3 e; if (sample(add(H, mul(n, .16f)), c)) evalE(c, n, &e); else e = mul(skyC, .8f * (.5f + .5f * n.y)); E = add(E, e); }
          L = mul(had(q->col, E), 1 / 3.14159f);
        }
        float l = lum(L); acc[0] += L.x; acc[1] += L.y; acc[2] += L.z; d1 += l; L1 = add(L1, mul(d, l));
      } }
      if (NL) { float K = 4 * 3.14159f; for (int i = 0; i < NL; i++) { v3 dd; float di; v3 e = uni(&LA[i], P, &dd, &di); if (lum(e) < 2e-4f) continue; int vis = 0; for (int j = 0; j < 6; j++) { v3 q = sub(add(LA[i].p, mul(V(rf(&s) - .5f, rf(&s) - .5f, rf(&s) - .5f), 2 * LA[i].r)), add(P, mul(V(rf(&s) - .5f, rf(&s) - .5f, rf(&s) - .5f), g->s * .7f))); float d = sqrtf(dot(q, q)), t; if (trace(P, mul(q, 1 / d), d - .03f, 1, &s, &t) < 0) vis++; } if (!vis) continue; e = mul(e, vis / 6.f * R / K); float l = lum(e); acc[0] += e.x; acc[1] += e.y; acc[2] += e.z; d1 += l; L1 = add(L1, mul(dd, l)); } }
      float k = 3.14159f / R; float *o = dst + 7 * id;
      o[0] = acc[0] * k; o[1] = acc[1] * k; o[2] = acc[2] * k; float q = d1 > 1e-9f ? 1 / d1 : 0; o[3] = L1.x * q; o[4] = L1.y * q; o[5] = L1.z * q; o[6] = up ? (float)seen / up : 0; if (o[6] > 1) o[6] = 1;
      if (!PASS) g->ok[id] = back < R * .3f;
    }
  }
}
static void fill(Grid *g) { // points inside walls take the light of their darkest neighbours: nothing leaks through a wall
  size_t n = (size_t)g->n[0] * g->n[1] * g->n[2]; int8_t *ok = malloc(n); memcpy(ok, g->ok, n); int8_t *nx = malloc(n);
  for (int it = 0; it < 5; it++) {
    memcpy(nx, ok, n);
    for (int z = 0; z < g->n[2]; z++) for (int y = 0; y < g->n[1]; y++) for (int x = 0; x < g->n[0]; x++) {
      size_t id = (size_t)(z * g->n[1] + y) * g->n[0] + x; if (ok[id]) continue; float s[7] = { 0 }, w = 0;
      for (int c = -1; c <= 1; c++) for (int b = -1; b <= 1; b++) for (int a = -1; a <= 1; a++) { int X = x + a, Y = y + b, Z = z + c; if (X < 0 || Y < 0 || Z < 0 || X >= g->n[0] || Y >= g->n[1] || Z >= g->n[2]) continue; size_t j = (size_t)(Z * g->n[1] + Y) * g->n[0] + X; if (!ok[j]) continue; float *q = g->c + 7 * j, l = lum(V(q[0], q[1], q[2])), k = 1 / ((l + .02f) * (l + .02f) * (abs(a) + abs(b) + abs(c))); for (int i = 0; i < 7; i++) s[i] += q[i] * k; w += k; }
      if (w > 0) { for (int i = 0; i < 7; i++) g->c[7 * id + i] = s[i] / w; nx[id] = 1; }
    }
    memcpy(ok, nx, n);
  }
  free(ok); free(nx);
}
static void run(Grid *g, int rays, int pass) {
  size_t n = (size_t)g->n[0] * g->n[1] * g->n[2]; dst = malloc(n * 7 * sizeof(float)); cur = g; RAYS = rays; PASS = pass; nextZ = 0; pthread_t t[8];
  for (int i = 0; i < 7; i++) pthread_create(&t[i], 0, work, 0); for (int i = 0; i < 7; i++) pthread_join(t[i], 0);
  float *old = g->c; g->c = dst; free(old); fill(g);
}
int main(int argc, char **argv) {
  FILE *f = fopen(argv[1], "rb"); int rays = atoi(argv[3]), passes = atoi(argv[4]); float A[24] = { 0 }; for (int i = 5; i < argc && i < 24; i++) A[i] = atof(argv[i]);
  sunD = norm(V(A[12], A[13], A[14])); sunC = mul(V(A[16], A[17], A[18]), A[15]); skyC = mul(V(A[20], A[21], A[22]), A[19]); horizK = A[23];
  if (argc > 24) { FILE *q = fopen(argv[24], "r"); Lamp *l = LA; while (NL < 512 && fscanf(q, "%f %f %f %f %f %f %f %f %f %f %f", &l->p.x, &l->p.y, &l->p.z, &l->d.x, &l->d.y, &l->d.z, &l->c.x, &l->c.y, &l->c.z, &l->k, &l->r) == 11) { l->d = norm(l->d); NL++; l++; } fclose(q); }
  fseek(f, 0, SEEK_END); long sz = ftell(f); rewind(f); int M = sz / 56; float *raw = malloc(sz); if (fread(raw, 1, sz, f) != (size_t)sz) return 1; fclose(f);
  T = malloc(M * sizeof(Tri)); cen = malloc(M * sizeof(v3)); tb = malloc(M * 24);
  for (int i = 0; i < M; i++) { float *r = raw + 14 * i; Tri *t = &T[NT]; t->a = V(r[0], r[1], r[2]); v3 b = V(r[3], r[4], r[5]), c = V(r[6], r[7], r[8]); t->e1 = sub(b, t->a); t->e2 = sub(c, t->a); v3 n = cross(t->e1, t->e2); if (dot(n, n) < 1e-16f) continue; t->n = norm(n); t->col = V(r[9], r[10], r[11]); t->op = r[12];
    float *q = tb[NT]; for (int k = 0; k < 3; k++) { q[k] = fminf(r[k], fminf(r[3 + k], r[6 + k])) - 1e-5f; q[k + 3] = fmaxf(r[k], fmaxf(r[3 + k], r[6 + k])) + 1e-5f; } cen[NT] = V((q[0] + q[3]) / 2, (q[1] + q[4]) / 2, (q[2] + q[5]) / 2); NT++; }
  free(raw); N = malloc(sizeof(Node) * 2 * (NT + 1)); idx = malloc(NT * 4); for (int i = 0; i < NT; i++) idx[i] = i; NN = 1; build(0, 0, NT);
  NG = 1; for (int k = 0; k < 3; k++) { G[0].o[k] = A[5 + k]; G[0].n[k] = (int)A[9 + k]; } G[0].s = A[8]; size_t n = (size_t)G[0].n[0] * G[0].n[1] * G[0].n[2]; G[0].c = calloc(n * 7, 4); G[0].ok = malloc(n);
  for (int p = 0; p < passes; p++) run(&G[0], p == passes - 1 ? rays : rays / 3, p);
  f = fopen(argv[2], "wb"); fwrite(G[0].c, 28, n, f); fwrite(G[0].ok, 1, n, f); fclose(f); fprintf(stderr, "%d triangulos %d lamparas %zu puntos\n", NT, NL, n); return 0;
}
