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

  /* ── Nuestra canción: el disco del final ── */
  const { cancion } = CONTENIDO;
  if (cancion.archivo) {
    const tema = new Audio();
    const disco = $('disco');
    tema.preload = 'none';
    tema.src = cancion.archivo;
    $('cancion').hidden = false;
    if (cancion.titulo) { $('cancion-titulo').textContent = cancion.titulo; $('cancion-titulo').hidden = false; }
    const alPrincipio = () => { tema.currentTime = cancion.desde; };
    tema.addEventListener('loadedmetadata', alPrincipio, { once: true });
    disco.addEventListener('click', () => {
      if (tema.paused) { $('audio').pause(); tema.play().catch(() => {}); } else tema.pause();
    });
    const gira = () => {
      disco.setAttribute('aria-pressed', String(!tema.paused));
      $('cancion-accion').textContent = tema.paused ? 'Toca el disco' : 'Tócalo para pararla';
    };
    tema.addEventListener('play', gira);
    tema.addEventListener('pause', gira);
    tema.addEventListener('ended', alPrincipio);
    tema.addEventListener('error', () => { $('cancion').hidden = true; });
    document.addEventListener('play', (e) => { if (!e.target.muted) tema.pause(); }, true);
    document.addEventListener('visibilitychange', () => { if (document.hidden) tema.pause(); });
  }
  pide();
})();
