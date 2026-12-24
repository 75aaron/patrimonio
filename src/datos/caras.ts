// Las 48 caras del juego (Microsoft Rocketbox, licencia MIT). Cada persona conserva la suya en el retrato y en la oficina.
export const CARAS: [string[], string[]] = [
  ['Male_Adult_16', 'Male_Adult_08', 'Business_Male_02', 'Male_Adult_09', 'Business_Male_05', 'Male_Adult_04', 'Male_Adult_12', 'Business_Male_06', 'Male_Adult_02', 'Business_Male_01', 'Male_Adult_03',
    'Business_Male_03', 'Male_Adult_01', 'Male_Adult_10', 'Male_Adult_06', 'Sports_Male_04', 'Medical_Male_01', 'Male_Adult_07', 'Male_Adult_17', 'Male_Adult_20', 'Male_Adult_11', 'Male_Adult_13', 'Male_Adult_14', 'Business_Male_07', 'Business_Male_04', 'Delivery_Male_01'],
  ['Female_Adult_09', 'Business_Female_04', 'Female_Adult_01', 'Business_Female_01', 'Female_Party_02', 'Female_Adult_05', 'Female_Adult_14', 'Female_Adult_08', 'Female_Adult_07', 'Business_Female_02', 'Female_Adult_11',
    'Female_Adult_17', 'Female_Adult_03', 'Female_Party_01', 'Female_Adult_15', 'Sports_Female_02', 'Female_Adult_12', 'Female_Adult_13', 'Medical_Female_01', 'Business_Female_03', 'Female_Adult_02', 'Female_Adult_04'],
]
export const esMujer = (n: string) => /^(Marta|Laia|Núria|Clara|Aina|Júlia|Carla|Sara|Lucía|Fatima|Elena|Paula|Andrea|Valentina|Irene|Noa|Berta|Mireia|Montse|Anna|Rosa|Alba|Ariadna|Carlota|Claudia|Cristina|Gemma|Helena|Inés|Judit|Mar|Meritxell|Ona|Patricia|Queralt|Raquel|Sofía|Teresa|Mònica|Sílvia|Marina|Blanca|Salma|Yasmin|Ioana|Giulia|Chiara|Camila|Daniela|Olena|Aminata|Beatriz) /.test(n)
const huella = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0 }
const FIJAS: Record<string, string> = { 'Wei Chen': 'Male_Adult_09', 'Omar Benali': 'Business_Male_05', 'Fatima Zahra': 'Female_Party_02' }
/** Las primeras caras: las de quienes entraron antes de guardar la suya. */
const ANTES = 11
/** Caras de más de 45 años: una persona de 28 no sale con el pelo blanco. */
export const MAYORES = ['Business_Male_04', 'Business_Male_07', 'Male_Adult_03', 'Male_Adult_13', 'Male_Adult_14', 'Female_Adult_02', 'Business_Female_02', 'Business_Female_03']
/** Cara fija para un nombre. `evita` = caras ya vistas en la misma empresa: quien se presenta nuevo puede tener cualquiera. */
export function caraNombre(n: string, evita?: (string | undefined)[], edad?: number): string { const t0 = CARAS[esMujer(n) ? 1 : 0], t = edad === undefined ? t0 : edad < 42 ? t0.filter(c => !MAYORES.includes(c)) : edad > 49 ? t0.filter(c => MAYORES.includes(c)) : t0, l = evita ? t : t.slice(0, ANTES), i = l.includes(FIJAS[n]) ? l.indexOf(FIJAS[n]) : huella(n) % l.length; for (let k = 0; k < l.length; k++) { const c = l[(i + k) % l.length]; if (!evita?.includes(c)) return c } return l[i] }
const DIARIO = ['smart', 'startup', 'creativo', 'basico', 'blazer', 'discreto', 'camisa', 'corbata', 'chinos', 'rombos', 'cazadora', 'vaquera', 'henley', 'capucha', 'negra', 'cuadros', 'cachemir', 'camel'], MANDO = ['traje', 'gris', 'azul', 'marron', 'camel']
/** Ropa de cada persona según su nombre, su puesto y la semana: nadie va siempre igual. */
export const ropaNombre = (n: string, puesto = '', semana = 0) => puesto === 'obra' || puesto === 'oficial' || puesto === 'peon' ? 'trabajo' : ['director', 'analista', 'financiero', 'abogado', 'compliance'].includes(puesto) ? MANDO[(huella(n) + semana) % MANDO.length] : DIARIO[(huella(n + 'ropa') + semana * 5) % DIARIO.length]
/** La cara del protagonista; las partidas antiguas no la guardaban y se deduce de su pelo y su tono. */
export const caraDe = (a: { sexo?: number; cara?: string; piel: number; pelo: number; tono: number }) => { const l = CARAS[a.sexo === 1 ? 1 : 0]; if (a.cara && l.includes(a.cara)) return a.cara; const osc = a.piel >= 4; return a.sexo === 1 ? osc ? 'Business_Female_01' : l[[0, 1, 5, 7, 8][(a.pelo + a.tono) % 5]] : osc ? 'Male_Adult_12' : l[[0, 1, 2, 3, 8][(a.pelo + a.tono) % 5]] }
