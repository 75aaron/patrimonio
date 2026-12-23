# Patrimonio

Simulador de negocios en una Barcelona 3D hecha con datos reales. Funciona sin internet, en el Mac y en el móvil.

- **Jugar en cualquier sitio:** https://75aaron.github.io/patrimonio/ (Mac, móvil o tableta; en el móvil, menú de compartir → «Añadir a pantalla de inicio»). Después de abrirlo una vez, funciona sin conexión.
- **Jugar con la app del Mac:** abre `Patrimonio.app`.
- **Partidas guardadas:** cada aparato guarda las suyas. En la app del Mac, en `~/Library/Application Support/Patrimonio` (con copia de la versión anterior); en el enlace, dentro del navegador. Para pasarlas: Partida → «Llevarme esta partida» y, en el otro, «Traer una partida».
- **Publicar una versión nueva:** haz commit y `npm run publicar`. Pasa las pruebas, compila, sube el resultado a la rama `gh-pages` y espera a que el enlace la sirva. Quien tenga el juego abierto ve el aviso «Hay una versión nueva».
- **Rehacer la app tras cambiar algo:** `npm run app`.
- **Probar en el navegador:** `npm run dev` (puerto 5188).
- **Qué es real y qué no:** los precios y las cuentas de partida son reales. Todo lo que pasa después (guerras, noticias, crisis) lo inventa el juego.

## Dónde está cada cosa
- `src/datos/`: precios, impuestos, marcas, negocios, rivales y fuentes. Para vender el juego con nombres inventados basta con cambiar esta carpeta.
- `src/motor/`: la economía. No depende de la pantalla y se puede probar sola.
- `src/mundo/`: la ciudad, las oficinas, las casas y el personaje en 3D.
- `src/ui/`: las pantallas. `forma.ts` decide si es ordenador, móvil de pie o tumbado; `web.ts`, lo que solo hace falta en el enlace.
- `mac/`: la ventana nativa y el icono.
- `public/`: personas, muebles, materiales, luz y fotos, ya preparados para el juego.
- `herramientas/`: pruebas de la economía sin pantalla.
  - `humo.ts` juega partidas enteras; `acciones.ts` prueba cada botón; `fundar.ts` comprueba que nadie nace en números rojos.
  - `planes.ts` compara ideas y públicos; `calibrar.sh` mide cuántas empresas sobreviven.
  - `mundo.ts` mide si la bolsa, las guerras y las crisis se comportan como en la realidad; `ocasiones.ts` fuerza cada historia y cada decisión.
  - `antigua.ts` abre una partida de una versión anterior y la sigue jugando.
  - `estado.ts` fabrica una partida avanzada; `fotos.html`, `gente.html`, `muebles.html` y `sala.html` sirven para ver y fotografiar las piezas 3D.

## Créditos
- Mapa: © Colaboradores de OpenStreetMap (ODbL).
- Personas y movimientos: Microsoft Rocketbox (MIT).
- Muebles, materiales y luz: Poly Haven (CC0).
- Histórico de bolsa: Yahoo Finance. Cotizaciones de partida: CNBC.
