/* Entrada, fundido entre capítulos, hito kilométrico, índice y música */
(() => {
  const $ = (id) => document.getElementById(id);
  const raiz = document.documentElement;
  const cuerpo = document.body;
  const calma = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const espera = (ms) => new Promise((r) => setTimeout(r, calma ? 0 : ms));

  window.WEB = { $, calma, espera, alDesplazar: [] };

  /* ── Entrada ── */
  history.scrollRestoration = 'manual';
  scrollTo(0, 0);
  raiz.classList.add('cerrado');
  cuerpo.classList.add('portada');

  $('empezar').addEventListener('click', async () => {
    if (!raiz.classList.contains('cerrado')) return irA('historia');
    cuerpo.classList.add('saliendo');
    await espera(700);
    const luz = $('fogonazo');
    if (!calma) {
      await luz.animate(
        [{ opacity: 0, transform: 'translateX(100%)' }, { opacity: 1, transform: 'none' }],
        { duration: 1300, easing: 'cubic-bezier(.6,0,.3,1)', fill: 'forwards' }
      ).finished;
    }
    raiz.classList.remove('cerrado');
    irA('historia', true);
    await espera(250);
    if (!calma) luz.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 1900, easing: 'ease-out', fill: 'forwards' });
    cuerpo.classList.remove('saliendo');
  });

  function irA(id, seco) {
    const destino = $(id);
    destino.scrollIntoView({ behavior: seco || calma ? 'instant' : 'smooth' });
    destino.focus({ preventScroll: true });
  }
  $('otra-vez').addEventListener('click', () => irA('historia', true));

  /* ── Desplazamiento: una sola lectura por fotograma ── */
  const capitulos = [...document.querySelectorAll('main > section')];
  let pedido = false;
  const kilometros = (y) => {
    const total = raiz.scrollHeight - innerHeight;
    return Math.max(0, Math.min(500, Math.round(500 * (1 - y / total))));
  };
  let actual = capitulos[0];

  function pinta() {
    pedido = false;
    const km = kilometros(scrollY);
    $('km').textContent = km;
    const medio = innerHeight * 0.55;
    const enPantalla = capitulos.filter((c) => !c.hidden);
    actual = enPantalla.findLast((c) => c.getBoundingClientRect().top <= medio) || enPantalla[0];
    // Dentro de la historia, algunos momentos traen su propio tono
    const momento = [...actual.querySelectorAll('.etapa[data-tono]')].findLast((m) => m.getBoundingClientRect().top <= medio);
    const { tono } = (momento || actual).dataset;
    if (cuerpo.dataset.tono !== tono) cuerpo.dataset.tono = tono;
    cuerpo.classList.toggle('portada', actual.id === 'inicio');
    WEB.alDesplazar.forEach((f) => f());
  }
  const pide = () => { if (!pedido) { pedido = true; requestAnimationFrame(pinta); } };
  addEventListener('scroll', pide, { passive: true });
  addEventListener('resize', pide);
  addEventListener('load', pide);
  WEB.pide = pide;

  /* ── Índice ── */
  const indice = $('indice');
  $('hito').addEventListener('click', () => {
    const km = kilometros(scrollY);
    $('indice-km').textContent = km ? `Quedan ${km} km.` : 'Ya has llegado.';
    const visibles = capitulos.filter((c) => c.dataset.capitulo && !c.hidden);
    const aqui = visibles.findLast((c) => c.getBoundingClientRect().top <= innerHeight * 0.55);
    $('indice-lista').replaceChildren(...visibles.map((c) => {
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.href = `#${c.id}`;
      const nombre = document.createElement('span');
      nombre.textContent = c.dataset.capitulo;
      const punto = document.createElement('span');
      punto.textContent = `km ${kilometros(c.getBoundingClientRect().top + scrollY)}`;
      a.append(nombre, punto);
      if (c === aqui) a.setAttribute('aria-current', 'true');
      a.addEventListener('click', (e) => { e.preventDefault(); indice.close(); irA(c.id, true); });
      li.append(a);
      return li;
    }));
    indice.showModal();
  });
  document.querySelectorAll('[data-cerrar]').forEach((b) => b.addEventListener('click', () => b.closest('dialog').close()));

  /* ── Música: solo suena si ella la pone ── */
  const { archivo, titulo } = CONTENIDO.musica;
  if (archivo) {
    const audio = $('audio');
    const boton = $('musica');
    audio.src = archivo;
    audio.volume = 0.7;
    boton.hidden = false;
    if (titulo) $('musica-titulo').textContent = titulo;
    $('volumen-caja').hidden = false;
    $('volumen').addEventListener('input', (e) => { audio.volume = e.target.value; });
    boton.addEventListener('click', () => (audio.paused ? audio.play().catch(() => {}) : audio.pause()));
    const refresca = () => {
      boton.dataset.suena = String(!audio.paused);
      $('musica-texto').textContent = audio.paused ? 'Poner música' : 'Pausar música';
    };
    audio.addEventListener('play', refresca);
    audio.addEventListener('pause', refresca);
    audio.addEventListener('error', () => {
      if (CONTENIDO.modoEdicion) $('musica-titulo').textContent = `No encuentro ${archivo}`;
      else boton.hidden = true;
    });
  }

  /* ── Nuestra canción: el disco del final. Con archivo propio o, si no lo hay, con SoundCloud ── */
  const { cancion } = CONTENIDO;
  if (cancion.archivo || cancion.soundcloud) {
    const disco = $('disco');
    const accion = $('cancion-accion');
    const inicio = cancion.desde * 1000;
    let tema = null;
    let suena = false;
    let colocada = false;
    let quiere = false; // la ha tocado antes de que cargue
    let aviso;
    $('cancion').hidden = false;
    if (cancion.titulo) { $('cancion-titulo').textContent = cancion.titulo; $('cancion-titulo').hidden = false; }

    const pinta = (si) => {
      suena = si;
      disco.setAttribute('aria-pressed', String(si));
      accion.textContent = si ? 'Tócalo para pararla' : 'Toca el disco';
    };
    const conArchivo = () => {
      const pista = new Audio();
      const alPrincipio = () => { pista.currentTime = cancion.desde; };
      pista.preload = 'none'; // se descarga al acercarse, no al entrar
      pista.src = cancion.archivo;
      pista.addEventListener('loadedmetadata', alPrincipio, { once: true });
      pista.addEventListener('play', () => { clearTimeout(aviso); pinta(true); });
      pista.addEventListener('pause', () => pinta(false));
      pista.addEventListener('ended', alPrincipio);
      pista.addEventListener('error', () => { tema = null; if (cancion.soundcloud) vigila(); else $('cancion').hidden = true; });
      new IntersectionObserver(([e], ojo) => { if (e.isIntersecting) { ojo.disconnect(); pista.preload = 'auto'; } }, { rootMargin: '200% 0px' }).observe($('cancion'));
      tema = { play: () => pista.play().catch(() => {}), pause: () => pista.pause(), setVolume: () => {} };
    };
    const pon = () => {
      $('audio').pause();
      if (!colocada && inicio) tema.setVolume(0); // que no se oiga el principio antes del salto
      tema.play();
      // Algunos móviles no dejan arrancarla desde fuera del reproductor
      clearTimeout(aviso);
      aviso = setTimeout(() => { if (!suena && !cancion.archivo) { tema.setVolume(100); accion.textContent = 'Dale al play aquí abajo'; } }, 5000);
    };
    const sinConexion = () => { quiere = false; accion.textContent = 'Necesita internet para sonar'; };

    const carga = () => {
      const api = document.createElement('script');
      api.src = 'https://w.soundcloud.com/player/api.js';
      api.onerror = () => { api.remove(); if (quiere) sinConexion(); };
      api.onload = () => {
        const marco = document.createElement('iframe');
        marco.title = 'Reproductor de SoundCloud';
        marco.allow = 'autoplay; encrypted-media';
        marco.src = `https://w.soundcloud.com/player/?url=${encodeURIComponent(cancion.soundcloud)}&color=%23dfa03a&inverse=true&auto_play=false&show_user=true`;
        $('cancion-fuente').replaceChildren(marco);
        const w = SC.Widget(marco);
        const { READY, PLAY, PAUSE, FINISH, ERROR, PLAY_PROGRESS } = SC.Widget.Events;
        w.bind(READY, () => { tema = w; if (quiere) pon(); });
        w.bind(PLAY, () => { clearTimeout(aviso); pinta(true); });
        w.bind(PAUSE, () => pinta(false));
        w.bind(FINISH, () => { pinta(false); colocada = false; });
        w.bind(ERROR, sinConexion);
        w.bind(PLAY_PROGRESS, ({ currentPosition }) => {
          if (colocada) return;
          if (!inicio || currentPosition >= inicio) { colocada = true; w.setVolume(100); } else w.seekTo(inicio);
        });
      };
      document.head.append(api);
    };
    const vigila = () => new IntersectionObserver(([e], ojo) => { if (e.isIntersecting) { ojo.disconnect(); carga(); } }, { rootMargin: '150% 0px' }).observe($('cancion'));
    if (cancion.archivo) conArchivo(); else vigila();

    disco.addEventListener('click', () => {
      if (suena) { tema.pause(); return; }
      if (tema) { pon(); return; }
      quiere = true;
      if (navigator.onLine === false) { sinConexion(); return; }
      accion.textContent = 'Poniendo el disco…';
      if (!document.querySelector('script[src*="soundcloud"]')) carga();
    });
    document.addEventListener('play', (e) => { if (!e.target.muted && suena) tema.pause(); }, true);
    document.addEventListener('visibilitychange', () => { if (document.hidden && suena) tema.pause(); });
  }
  pide();
})();
