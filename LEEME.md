# Patrimonio

Simulador de negocios en una Barcelona 3D hecha con datos reales. Funciona sin internet, en el Mac y en el móvil.

- **Jugar en cualquier sitio:** https://75aaron.github.io/patrimonio/ (Mac, móvil o tableta; en el móvil, menú de compartir → «Añadir a pantalla de inicio»). Después de abrirlo una vez, funciona sin conexión.
- **Jugar con la app del Mac:** abre `Patrimonio.app`.
- **Partidas guardadas:** cada aparato guarda las suyas. En la app del Mac, en `~/Library/Application Support/Patrimonio` (con copia de la versión anterior); en el enlace, dentro del navegador. Para tener las mismas en todos: Partida → «Sincronizar mis partidas» y, en el otro aparato, «Tengo un código». También se pueden pasar en un archivo.
- **Publicar una versión nueva:** haz commit y `npm run publicar`. Pasa las pruebas, compila, sube el resultado a la rama `gh-pages` y espera a que el enlace la sirva. Quien tenga el juego abierto ve el aviso «Hay una versión nueva».
- **Rehacer la app tras cambiar algo:** `npm run app`.
- **Probar en el navegador:** `npm run dev` (puerto 5188).
- **Qué es real y qué no:** los precios y las cuentas de partida son reales. Todo lo que pasa después (guerras, noticias, crisis) lo inventa el juego.

## Dónde está cada cosa
- `src/datos/`: precios, impuestos, marcas, negocios, rivales y fuentes. Para vender el juego con nombres inventados basta con cambiar esta carpeta.
- `src/motor/`: la economía. No depende de la pantalla y se puede probar sola.
- `src/mundo/`: la ciudad, las oficinas, las casas y el personaje en 3D. En `src/mundo/pie/` está lo que se recorre andando: los planos (`planos.ts` para oficinas y casas, `locales.ts` para los negocios a pie de calle, `lugares.ts` para el banco, la notaría, el almacén, la relojería y la galería), los muebles (`enseres.ts`), los materiales (`mats.ts`) y el paseo (`paseo.ts`).
- `src/ui/`: las pantallas. `forma.ts` decide si es ordenador, móvil de pie o tumbado; `web.ts`, lo que solo hace falta en el enlace.
- `mac/`: la ventana nativa y el icono.
- `servidor/`: la sincronización entre aparatos (Cloudflare Workers y D1, plan gratuito). `npm run servidor` publica los cambios; la parte del juego está en `src/ui/nube.ts`. Del código de cada jugador solo se guarda la huella.
- `public/`: personas, muebles, materiales, luz y fotos, ya preparados para el juego.
- `herramientas/`: pruebas de la economía sin pantalla.
  - `humo.ts` juega partidas enteras; `acciones.ts` prueba cada botón; `fundar.ts` comprueba que nadie nace en números rojos.
  - `planes.ts` compara ideas y públicos; `calibrar.sh` mide cuántas empresas sobreviven.
  - `mundo.ts` mide si la bolsa, las guerras y las crisis se comportan como en la realidad; `ocasiones.ts` fuerza cada historia y cada decisión.
  - `vida.ts` prueba lo nuevo: contratar, relaciones, ocio, inversiones y casas.
  - `luz/` calcula la luz de los interiores y `pie/` son las páginas para verlos y fotografiarlos.
  - `antigua.ts` abre una partida de una versión anterior y la sigue jugando.
  - `estado.ts` fabrica una partida avanzada; `fotos.html`, `gente.html`, `muebles.html` y `sala.html` sirven para ver y fotografiar las piezas 3D.

## Créditos
- Mapa: © Colaboradores de OpenStreetMap (ODbL).
- Personas y movimientos: Microsoft Rocketbox (MIT).
- Muebles, materiales, luz, calles y paisajes: Poly Haven (CC0).
- [Audi e-tron GT](https://sketchfab.com/3d-models/audi-e-tron-gt-made-with-blender-a48a8c4ac4474c47b8ddf5bba754db40) © gbarzu, CC BY 4.0, adaptado.
- [Porsche 911 (930) Turbo de 1975](https://sketchfab.com/3d-models/free-1975-porsche-911-930-turbo-8568d9d14a994b9cae59499f0dbed21e) © Karol Miklas (Lionsharp Studios), CC BY 4.0, adaptado.
- Cuadros: Cleveland Museum of Art, acceso abierto (CC0).
- Histórico de bolsa: Yahoo Finance. Cotizaciones de partida: CNBC.
