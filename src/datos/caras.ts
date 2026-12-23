// Las 22 caras del juego (Microsoft Rocketbox, licencia MIT). Cada persona conserva la suya en el retrato y en la oficina.
export const CARAS: [string[], string[]] = [
  ['Male_Adult_16', 'Male_Adult_08', 'Business_Male_02', 'Male_Adult_09', 'Business_Male_05', 'Male_Adult_04', 'Male_Adult_12', 'Business_Male_06', 'Male_Adult_02', 'Business_Male_01', 'Male_Adult_03'],
  ['Female_Adult_09', 'Business_Female_04', 'Female_Adult_01', 'Business_Female_01', 'Female_Party_02', 'Female_Adult_05', 'Female_Adult_14', 'Female_Adult_08', 'Female_Adult_07', 'Business_Female_02', 'Female_Adult_11'],
]
export const esMujer = (n: string) => /^(Marta|Laia|Núria|Clara|Aina|Júlia|Carla|Sara|Lucía|Fatima|Elena|Paula|Andrea|Valentina|Irene|Noa|Berta|Mireia|Montse|Anna|Rosa) /.test(n)
const huella = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0 }
const FIJAS: Record<string, string> = { 'Wei Chen': 'Male_Adult_09', 'Omar Benali': 'Business_Male_05', 'Fatima Zahra': 'Female_Party_02' }
/** Cara fija para un nombre. `evita` = caras ya vistas en la misma empresa. */
export function caraNombre(n: string, evita: (string | undefined)[] = []): string { const l = CARAS[esMujer(n) ? 1 : 0], i = FIJAS[n] ? l.indexOf(FIJAS[n]) : huella(n) % l.length; for (let k = 0; k < l.length; k++) { const c = l[(i + k) % l.length]; if (!evita.includes(c)) return c } return l[i] }
/** Ropa de diario según el nombre y el puesto. */
export const ropaNombre = (n: string, puesto = '') => puesto === 'obra' || puesto === 'oficial' || puesto === 'peon' ? 'trabajo' : puesto === 'director' ? 'traje' : ['smart', 'startup', 'creativo', 'basico', 'blazer', 'discreto'][huella(n + 'ropa') % 6]
/** La cara del protagonista; las partidas antiguas no la guardaban y se deduce de su pelo y su tono. */
export const caraDe = (a: { sexo?: number; cara?: string; piel: number; pelo: number; tono: number }) => { const l = CARAS[a.sexo === 1 ? 1 : 0]; if (a.cara && l.includes(a.cara)) return a.cara; const osc = a.piel >= 4; return a.sexo === 1 ? osc ? 'Business_Female_01' : l[[0, 1, 5, 7, 8][(a.pelo + a.tono) % 5]] : osc ? 'Male_Adult_12' : l[[0, 1, 2, 3, 8][(a.pelo + a.tono) % 5]] }
