# Hola, niña fresa

Web estática, sin dependencias ni compilación. Para verla en el ordenador, `python3 -m http.server` en esta carpeta y abre http://localhost:8000 (el mapa del vuelo no carga abriendo el archivo directamente).

## Poner fotos, vídeos y música

1. Mete los archivos en `fotos/`, `videos/` o `musica/`. Nombres sencillos, sin tildes ni espacios: `playa.jpg`.
2. Escribe cada uno en `contenido.js`. Es el único archivo que hay que editar.
3. Cuando esté todo, pon `modoEdicion: false`: los huecos vacíos desaparecen.

Los vídeos pueden llevar una `previa`: una copia de unos segundos, pequeña y sin sonido, que se mueve en el álbum. Al tocarla se abre el vídeo entero con sonido. Es opcional.

Formatos: fotos en JPG, PNG o WebP; vídeos en MP4 (H.264). Las fotos HEIC y muchos MOV del iPhone no se ven en Android.
Para que cargue rápido, mejor fotos de menos de 500 KB y vídeos de menos de 15 MB.

## Publicar en Vercel

Importa el repositorio en vercel.com y pulsa Deploy. No hay que configurar nada.
La web pide a los buscadores que no la indexen, pero cualquiera con el enlace puede abrirla.

## Archivos

- `contenido.js`: fotos, lugares y música
- `index.html`: textos y cartas
- `css/base.css`: colores, tipografía y elementos comunes. `css/capitulos.css`: cada capítulo
- `js/recorrido.js`: entrada, kilómetros, índice y música
- `js/historia.js`: hilos de la historia, boli del 3 de agosto y guirnalda. `js/vuelo.js`: vuelo Barajas–Monforte. `js/album.js`: álbum y visor
- `js/cartas.js`: sobres. `js/cosas.js`: aspersor, llamada, mudanza, perro y la sudadera de la despedida

Tipografías con licencia SIL OFL: Sorts Mill Goudy y Nothing You Could Do.

El mapa usa datos Copernicus Sentinel-2 y Terrain Tiles; el avión es «Learjet 75» de vikramadityavoleti (Sketchfab, CC BY 4.0). Los créditos están en el índice de la web y deben mantenerse.
El perro es «Sam, German Sheperd Dog» de Martina Rathgens (Flickr, CC BY 2.0), recortado y modificado; el ladrido, «Blaffende hond2» de zeshoog (Freesound, a través de ESC-10, CC BY 3.0).
