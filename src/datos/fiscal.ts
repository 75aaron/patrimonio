// Impuestos y cotizaciones de España y Cataluña para 2027. Cada cifra tiene su fuente en fuentes.ts
type Tramo = [desde: number, tipo: number]
const escala = (base: number, t: Tramo[]) => {
  let c = 0
  for (let i = 0; i < t.length; i++) { const a = t[i][0], b = t[i + 1]?.[0] ?? Infinity; if (base > a) c += (Math.min(base, b) - a) * t[i][1] }
  return c
}
const IRPF_ESTADO: Tramo[] = [[0, .095], [12450, .12], [20200, .15], [35200, .185], [60000, .225], [300000, .245]]
const IRPF_CAT: Tramo[] = [[0, .095], [12500, .125], [22000, .16], [33000, .19], [53000, .215], [90000, .235], [120000, .245], [175000, .255]]
const AHORRO: Tramo[] = [[0, .19], [6000, .21], [50000, .23], [200000, .27], [300000, .30]]
const PATRIMONIO_CAT: Tramo[] = [[0, .0021], [167129, .00315], [334253, .00525], [668500, .00945], [1337000, .01365], [2673999, .01785], [5347998, .02205], [10695996, .0275], [20000000, .0348]]
export const MINIMO_PERSONAL = 5550
export const SMI = 18004
/** IRPF anual sobre rendimientos del trabajo o de la actividad (ya sin Seguridad Social). */
export const irpf = (rend: number, trabajo = true) => {
  let red = trabajo ? 2000 : 0
  if (trabajo && rend < 19747) red += rend < 14852 ? 7302 : Math.max(0, 7302 - 1.5 * (rend - 14852))
  const b = Math.max(0, rend - red)
  return Math.max(0, escala(b, IRPF_ESTADO) + escala(b, IRPF_CAT) - escala(Math.min(b, MINIMO_PERSONAL), IRPF_ESTADO) - escala(Math.min(b, MINIMO_PERSONAL), IRPF_CAT))
}
export const irpfAhorro = (b: number) => b > 0 ? escala(b, AHORRO) : 0
export const impPatrimonio = (b: number) => b > 500000 ? escala(b - 500000, PATRIMONIO_CAT) : 0
export const SS_TRABAJADOR = .065
export const SS_EMPRESA = { oficina: .322, obra: .374 }
export const netoMensual = (bruto: number) => { const r = bruto * (1 - SS_TRABAJADOR); return (r - irpf(r)) / 12 }
const RETA: Tramo[] = [[0, 206.53], [670, 227.19], [900, 268.5], [1166.7, 300.51], [1300, 303.61], [1700, 361.44], [1850, 382.09], [2030, 402.75], [2330, 428.56], [2760, 454.38], [3190, 480.2], [3620, 506.01], [4050, 547.32], [6000, 609.28]]
export const TARIFA_PLANA = 80
/** Cuota mensual de autónomo según rendimiento neto mensual; los primeros 12 meses, tarifa plana. */
export const cuotaAutonomo = (netoMes: number, meses: number) => {
  if (meses < 12) return TARIFA_PLANA
  let q = RETA[0][1]; for (const [d, c] of RETA) if (netoMes > d) q = c
  return q
}
/** Impuesto de Sociedades 2027 (los tipos de las pymes siguen bajando hasta 2029). */
export const sociedades = (base: number, ventasAnio: number, ejercicioConBeneficio: number, anio: number) => {
  if (base <= 0) return 0
  if (ejercicioConBeneficio <= 2) return base * .15
  if (ventasAnio < 1e6) return Math.min(base, 50000) * .17 + Math.max(0, base - 50000) * .20
  if (ventasAnio < 10e6) return base * (anio <= 2027 ? .22 : anio === 2028 ? .21 : .20)
  return base * .25
}
export const IVA = .21
/** Impuesto de Transmisiones en Cataluña; 20 % para grandes tenedores. */
export const itp = (precio: number, granTenedor: boolean) => granTenedor ? precio * .2 : escala(precio, [[0, .1], [600000, .11], [900000, .12], [1500000, .13]])
export const AJD_OBRA_NUEVA = .015
export const TASA_TOBIN = .002
