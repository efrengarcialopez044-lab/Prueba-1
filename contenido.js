/* ─────────────────────────────────────────────────────────────
   AQUÍ SE EDITA LA WEB. No hace falta tocar ningún otro archivo
   para poner fotos, vídeos, lugares o música.
   ───────────────────────────────────────────────────────────── */

window.CONTENIDO = {

  // true  → se ven los huecos vacíos, con el nombre de lo que falta.
  // false → los huecos vacíos desaparecen. PONLO EN false ANTES DE ENVIÁRSELA.
  modoEdicion: true,

  // Nombres que se leen en el mapa del vuelo
  lugares: {
    salida: "Madrid-Barajas",
    llegada: "Monforte"
  },

  // Una foto opcional junto a cada momento de la historia: "fotos/pineira.jpg"
  historia: {
    mundial: "",
    pineira: "",
    agosto: "",
    noviembre: "",
    diciembre: ""
  },

  // Música opcional. Mete el archivo en /musica. Nunca suena sola.
  musica: {
    archivo: "",   // "musica/nuestra-cancion.mp3"
    titulo: ""     // "Título, de quien sea"
  },

  /* El álbum. Cada bloque es una página, con 1, 2 o 3 recuerdos.
       archivo → "fotos/playa.jpg" o "videos/risa.mp4"
       tipo    → "foto" (Polaroid), "captura" (conversación) o "video"
       pie     → lo que va escrito a mano debajo
       fecha   → solo si la sabes. Si no, déjala vacía
       alt     → qué se ve en la imagen, por si no carga
       hueco   → recordatorio para ti; ella nunca lo ve                  */
  album: [
    { recuerdos: [
      { archivo: "", tipo: "foto", pie: "", fecha: "", alt: "", hueco: "Vuestra foto favorita" }
    ]},
    { recuerdos: [
      { archivo: "", tipo: "foto", pie: "", fecha: "", alt: "", hueco: "Una foto de agosto" },
      { archivo: "", tipo: "foto", pie: "", fecha: "", alt: "", hueco: "Otra de los primeros días" }
    ]},
    { recuerdos: [
      { archivo: "", tipo: "captura", pie: "", fecha: "", alt: "", hueco: "Captura de una conversación" },
      { archivo: "", tipo: "captura", pie: "", fecha: "", alt: "", hueco: "Otra captura" }
    ]},
    { recuerdos: [
      { archivo: "", tipo: "video", pie: "", fecha: "", alt: "", hueco: "Un vídeo" }
    ]},
    { recuerdos: [
      { archivo: "", tipo: "foto", pie: "", fecha: "", alt: "", hueco: "El reencuentro de diciembre" },
      { archivo: "", tipo: "foto", pie: "", fecha: "", alt: "", hueco: "Una foto cualquiera" },
      { archivo: "", tipo: "foto", pie: "", fecha: "", alt: "", hueco: "Una en la que salga riéndose" }
    ]}
  ]
};
