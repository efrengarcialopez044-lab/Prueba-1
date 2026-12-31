/* ─────────────────────────────────────────────────────────────
   AQUÍ SE EDITA LA WEB. No hace falta tocar ningún otro archivo
   para poner fotos, vídeos, lugares o música.
   ───────────────────────────────────────────────────────────── */

window.CONTENIDO = {

  // true  → se ven los huecos vacíos, con el nombre de lo que falta.
  // false → los huecos vacíos desaparecen. PONLO EN false ANTES DE ENVIÁRSELA.
  modoEdicion: false,

  // Nombres que se leen en el mapa del vuelo
  lugares: {
    salida: "Madrid-Barajas",
    llegada: "Monforte"
  },

  // Una foto junto a cada momento de la historia. Vacía = sin foto
  historia: {
    mundial: "",
    pineira: "",
    agosto: "fotos/risas.webp",
    noviembre: "",
    navidad: "fotos/reencuentro.webp"
  },

  // Música opcional. Mete el archivo en /musica. Nunca suena sola.
  musica: {
    archivo: "",   // "musica/nuestra-cancion.mp3"
    titulo: ""     // "Título, de quien sea"
  },

  // Vuestra canción: un disco al final de la web. Suena solo al tocarlo.
  // Con archivo suena sin internet. Sin archivo, usa el reproductor oficial de SoundCloud.
  cancion: {
    archivo: "musica/dale.m4a", // ya cortada: empieza en el «daaale»
    soundcloud: "https://soundcloud.com/rai-beatz-904811834/mvrk-daale-rai-extended-111",
    titulo: "DAALE, de mvrk",
    desde: 0       // segundo en el que empieza vuestra parte
  },

  /* El álbum. Cada bloque es una página, con 1, 2 o 3 recuerdos.
       archivo → "fotos/playa.jpg" o "videos/risa.mp4"
       tipo    → "foto" (Polaroid), "tira" (fotomatón), "captura" (conversación) o "video"
       previa  → solo vídeos: versión corta y sin sonido que se mueve en la página (opcional)
       pie     → lo que va escrito a mano debajo
       fecha   → solo si la sabes. Si no, déjala vacía
       alt     → qué se ve en la imagen, por si no carga
       hueco   → recordatorio para ti; ella nunca lo ve                  */
  album: [
    { recuerdos: [
      { archivo: "fotos/tira.webp", tipo: "tira", pie: "", fecha: "", alt: "Tira de cuatro fotos de los dos, del 3 de agosto de 2026" },
      { archivo: "fotos/abrazo.webp", tipo: "foto", pie: "", fecha: "", alt: "Ella mira a la cámara mientras le abraza" }
    ]},
    { recuerdos: [
      { archivo: "videos/noche-1.mp4", previa: "videos/noche-1-mini.mp4", tipo: "video", pie: "", fecha: "", alt: "Vídeo de los dos de noche mirando a la cámara" },
      { archivo: "videos/noche-2.mp4", previa: "videos/noche-2-mini.mp4", tipo: "video", pie: "", fecha: "", alt: "Vídeo de los dos de noche, riéndose" }
    ]},
    { recuerdos: [
      { archivo: "fotos/movida.webp", tipo: "foto", pie: "", fecha: "", alt: "Los dos riéndose, en una foto movida" }
    ]},
    { recuerdos: [
      { archivo: "videos/noche-3.mp4", previa: "videos/noche-3-mini.mp4", tipo: "video", pie: "", fecha: "", alt: "Vídeo de los dos con la cabeza apoyada" },
      { archivo: "videos/noche-4.mp4", previa: "videos/noche-4-mini.mp4", tipo: "video", pie: "", fecha: "", alt: "Vídeo de los dos haciendo gestos a la cámara" },
      { archivo: "videos/noche-5.mp4", previa: "videos/noche-5-mini.mp4", tipo: "video", pie: "", fecha: "", alt: "Vídeo de los dos de noche" }
    ]},
    { recuerdos: [
      { archivo: "videos/otra-noche.mp4", previa: "videos/otra-noche-mini.mp4", tipo: "video", pie: "", fecha: "", alt: "Vídeo de los dos otra noche, con el pelo suelto" }
    ]}
  ]
};
