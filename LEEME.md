# Patrimonio

Simulador de negocios en una Barcelona 3D hecha con datos reales. Funciona sin internet.

- **Jugar:** abre `Patrimonio.app`.
- **Partidas guardadas:** `~/Library/Application Support/Patrimonio` (cada una con copia de la versión anterior).
- **Rehacer la app tras cambiar algo:** `npm run app`.
- **Probar en el navegador:** `npm run dev` (puerto 5188).

## Dónde está cada cosa
- `src/datos/`: precios, impuestos, marcas, negocios, rivales y fuentes. Para vender el juego con nombres inventados basta con cambiar esta carpeta.
- `src/motor/`: la economía. No depende de la pantalla y se puede probar sola.
- `src/mundo/`: la ciudad, las oficinas, las casas y el personaje en 3D.
- `src/ui/`: las pantallas.
- `mac/`: la ventana nativa y el icono.
- `herramientas/`: `calibrar.sh` (supervivencia por negocio), `humo.ts` (partidas enteras sin pantalla), `fundar.ts` (nadie nace en números rojos).

Mapa: © Colaboradores de OpenStreetMap (ODbL).
