// Página de obra: hoja con todos los cuerpos y fotos del ropero y de las caras. No viaja con el juego.
import * as T from 'three'
import { HDRLoader } from 'three/examples/jsm/loaders/HDRLoader.js'
import { CUERPO, animaPersona, figura, pariente } from '../../src/mundo/gente.ts'
import { CARAS } from '../../src/datos/caras.ts'
import { ROPA } from '../../src/datos/marcas.ts'
import { Acabado } from '../../src/mundo/acabado.ts'
const r = new T.WebGLRenderer({ antialias: true, alpha: true, stencil: true, preserveDrawingBuffer: true }); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; r.toneMapping = T.ACESFilmicToneMapping; r.setClearColor(0, 0)
const pm = new T.PMREMGenerator(r), env = pm.fromEquirectangular(await new HDRLoader().loadAsync('/pub/luz/estudio.hdr')).texture, ac = new Acabado(), zz = (n: number) => new Promise(f => setTimeout(f, n))
const esc = () => { const s = new T.Scene(); s.environment = env; s.environmentIntensity = .95; const l = new T.DirectionalLight('#fff3e4', 2.6); l.position.set(-2.4, 3.6, 3.4); l.castShadow = true; l.shadow.mapSize.set(2048, 2048); l.shadow.bias = -.0005; l.shadow.normalBias = .012; Object.assign(l.shadow.camera, { left: -2.4, right: 2.4, top: 2.6, bottom: -2.6, near: .1, far: 14 }); const c = new T.DirectionalLight('#cfe0ff', 1.5); c.position.set(3, 2.6, -3); s.add(l, l.target, c); return s }
const cv = r.domElement, mide = async (w: number, h: number, k = .88) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d')!; x.imageSmoothingQuality = 'high'; x.drawImage(cv, 0, 0, w, h); return c.toDataURL('image/webp', k) }
async function listo(g: T.Group, s: T.Scene) { for (let i = 0; i < 200 && !g.userData.mez; i++) await zz(40); for (let i = 0; i < 18; i++) animaPersona(g, i * .066 + .5, 0); g.userData.par?.forEach((p: any) => p.b.position.copy(p.y)); s.updateMatrixWorld(true) }
const W = window as any
/** Cuerpo entero. */
W.cuerpo = async (cuerpo: string, cara = cuerpo, ropa = '', gesto = 'respira', w = 220, h = 440) => { const s = esc(), g = figura(cara, cuerpo, { gesto: gesto as any }, ropa), cam = new T.PerspectiveCamera(18, .5, .1, 30); s.add(g); await listo(g, s); cam.position.set(1.45, 1.27, 5.95); cam.lookAt(0, .935, 0); r.setSize(w * 2, h * 2); ac.render(r, s, cam, { ex: .86, ao: .8, radio: .18, brillo: .04, vi: 0, alfa: true } as any); return mide(w, h) }
W.cara = async (id: string, n = 288, edad?: number) => { const s = esc(), g = edad && edad < 13 ? pariente({ cara: id, sexo: /Female/.test(id) ? 1 : 0, edad: 10 }, { gesto: 'quieto' }) : figura(id, id, { gesto: 'quieto', edad }), cam = new T.PerspectiveCamera(17, 1, .1, 20); s.add(g); await listo(g, s); const h = g.userData.hs?.get('Bip01_Head'), p = new T.Vector3(); h.getWorldPosition(p); cam.position.set(p.x + .36, p.y + .06, p.z + 1.5); cam.lookAt(p.x, p.y + .005, p.z); r.setSize(576, 576); ac.render(r, s, cam, { ex: .84, ao: .7, radio: .12, brillo: .04, vi: 0, alfa: true } as any); return mide(n, n) }
W.CARAS = CARAS; W.ROPA = ROPA; W.CUERPO = CUERPO; W.listo = true
