/* Álbum y visor. Todo sale de contenido.js */
(() => {
  const { $ } = WEB;
  const edicion = CONTENIDO.modoEdicion;
  const album = $('album');
  const crea = (tag, clase, texto) => {
    const n = document.createElement(tag);
    if (clase) n.className = clase;
    if (texto) n.textContent = texto;
    return n;
  };

  // Posición de cada recuerdo según cuántos haya en la página: [x, y, ancho, giro]
  const SITIOS = {
    1: [['10%', '8%', '80%', -2]],
    2: [['5%', '4%', '55%', -3], ['41%', '43%', '54%', 2.5]],
    3: [['4%', '3%', '47%', -4], ['49%', '27%', '46%', 3], ['7%', '53%', '45%', -1.5]]
  };
  const SITIOS_CAPTURA = {
    1: [['20%', '6%', '60%', -1]],
    2: [['6%', '6%', '42%', -2], ['52%', '22%', '42%', 1.5]],
    3: [['4%', '5%', '38%', -2], ['55%', '9%', '38%', 2], ['30%', '48%', '36%', -1]]
  };
  const SITIOS_VIDEO = {
    1: [['20%', '8%', '58%', -1]],
    2: [['5%', '4%', '52%', -2], ['44%', '28%', '52%', 1.5]],
    3: [['5%', '3%', '41%', -2], ['54%', '9%', '41%', 2], ['28%', '46%', '41%', -1]]
  };
  // La tira de fotomatón ocupa la izquierda y lo demás se coloca a su lado
  const SITIOS_TIRA = {
    1: [['37%', '4%', '26%', -1]],
    2: [['6%', '4%', '26%', -1.5], ['37%', '22%', '58%', 2.5]],
    3: [['6%', '4%', '25%', -1.5], ['38%', '4%', '55%', 2], ['40%', '48%', '53%', -2]]
  };
  const visibles = [];
  // Los vídeos con versión corta se mueven en la página, sin sonido, solo mientras se ven
  const mueveSolo = new IntersectionObserver((es) => es.forEach(({ target, isIntersecting }) => {
    target.dataset.toca = isIntersecting ? '1' : '';
    if (isIntersecting) target.play().catch(() => {}); else target.pause();
  }), { threshold: 0.4 });
  const paginas = CONTENIDO.album
    .map((p) => p.recuerdos.filter((r) => r.archivo || edicion).slice(0, 3))
    .filter((p) => p.length);

  for (const recuerdos of paginas) {
    const pagina = crea('div', 'pagina');
    const todos = (tipo) => recuerdos.every((r) => r.tipo === tipo);
    const plano = recuerdos[0].tipo === 'tira' ? SITIOS_TIRA : todos('captura') ? SITIOS_CAPTURA : todos('video') ? SITIOS_VIDEO : SITIOS;
    const sitios = plano[recuerdos.length];
    recuerdos.forEach((r, i) => pagina.append(recuerdo(r, sitios[i])));
    album.append(pagina);
  }

  function recuerdo(r, [x, y, w, g]) {
    const lleno = Boolean(r.archivo);
    const nodo = crea(lleno ? 'button' : 'div', `recuerdo recuerdo--${r.tipo}`);
    nodo.style.cssText = `--x:${x};--y:${y};--w:${w};--g:${g}deg`;
    const marco = crea('span', 'recuerdo__marco');
    if (lleno) {
      nodo.type = 'button';
      nodo.setAttribute('aria-label', `Ampliar: ${r.pie || r.alt || 'recuerdo'}`);
      const medio = crea(r.tipo === 'video' ? 'video' : 'img');
      if (r.tipo === 'video') {
        medio.muted = true; medio.playsInline = true; medio.preload = 'metadata';
        medio.loop = true;
        if (r.previa) nodo.classList.add('alto');
        medio.dataset.src = `${r.previa || r.archivo}#t=0.1`; // en iPhone hace que se vea el primer fotograma
        if (r.previa && !WEB.calma) mueveSolo.observe(medio);
      } else {
        medio.loading = 'lazy'; medio.decoding = 'async'; medio.alt = r.alt || r.pie || ''; medio.src = r.archivo;
      }
      medio.addEventListener('error', () => {
        visibles.splice(visibles.indexOf(r), 1);
        if (!edicion) return nodo.remove();
        medio.replaceWith(crea('span', 'hueco', `No encuentro ${r.archivo}`));
        nodo.disabled = true;
      });
      marco.append(medio);
      if (r.tipo === 'video') {
        const play = crea('span', 'recuerdo__play');
        play.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z"/></svg>';
        marco.append(play);
      }
      visibles.push(r);
      nodo.addEventListener('click', () => abre(visibles.indexOf(r)));
    } else {
      marco.append(crea('span', 'hueco', r.hueco || 'Hueco libre'));
    }
    nodo.append(marco);
    if (r.pie || r.fecha) {
      const pie = crea('span', 'recuerdo__pie', r.pie);
      if (r.fecha) pie.append(r.pie ? ' ' : '', crea('span', 'recuerdo__fecha', r.fecha));
      nodo.append(pie);
    }
    return nodo;
  }

  if (!paginas.length) { $('recuerdos').hidden = true; return; }

  // Los vídeos se descargan al acercarse al álbum, no al entrar
  new IntersectionObserver(([e], ojo) => {
    if (!e.isIntersecting) return;
    ojo.disconnect();
    album.querySelectorAll('video').forEach((v) => { v.src = v.dataset.src; if (v.dataset.toca) v.play().catch(() => {}); });
  }, { rootMargin: '150% 0px' }).observe(album);

  /* ── Pasar páginas ── */
  const hojas = [...album.children];
  const paso = () => (hojas[1] ? hojas[1].offsetLeft - hojas[0].offsetLeft : album.clientWidth);
  const mueve = (n) => album.scrollBy({ left: n * paso(), behavior: WEB.calma ? 'instant' : 'smooth' });
  $('pag-ant').addEventListener('click', () => mueve(-1));
  $('pag-sig').addEventListener('click', () => mueve(1));
  const cuenta = () => {
    const fin = album.scrollLeft + album.clientWidth >= album.scrollWidth - 4;
    const n = fin ? hojas.length : Math.round(album.scrollLeft / paso()) + 1;
    const texto = `${n} de ${hojas.length}`;
    if ($('pag-num').textContent !== texto) $('pag-num').textContent = texto;
    $('pag-ant').disabled = album.scrollLeft < 4;
    $('pag-sig').disabled = fin;
  };
  album.addEventListener('scroll', cuenta, { passive: true });
  addEventListener('resize', cuenta);
  cuenta();
  const ojo = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('vista'); ojo.unobserve(e.target); }
  }), { threshold: 0.3 });
  hojas.forEach((h) => ojo.observe(h));

  /* ── Visor ── */
  const visor = $('visor');
  let i = 0;
  function abre(n) {
    i = (n + visibles.length) % visibles.length;
    const r = visibles[i];
    const medio = crea(r.tipo === 'video' ? 'video' : 'img');
    if (r.tipo === 'video') {
      medio.controls = true; medio.playsInline = true; medio.autoplay = true;
      medio.addEventListener('play', () => $('audio').pause());
    } else medio.alt = r.alt || r.pie || '';
    medio.src = r.archivo;
    $('visor-medio').replaceChildren(medio);
    $('visor-pie').textContent = [r.pie, r.fecha].filter(Boolean).join(' ');
    $('visor-ant').hidden = $('visor-sig').hidden = visibles.length < 2;
    if (!visor.open) visor.showModal();
  }
  $('visor-ant').addEventListener('click', () => abre(i - 1));
  $('visor-sig').addEventListener('click', () => abre(i + 1));
  visor.addEventListener('close', () => $('visor-medio').replaceChildren());
  visor.addEventListener('keydown', (e) => {
    if (e.target.matches('video')) return;
    if (e.key === 'ArrowLeft') abre(i - 1);
    if (e.key === 'ArrowRight') abre(i + 1);
  });
  let x0 = null;
  visor.addEventListener('touchstart', (e) => { x0 = e.touches.length === 1 && !e.target.matches('video') ? e.touches[0].clientX : null; }, { passive: true });
  visor.addEventListener('touchend', (e) => {
    if (x0 === null) return;
    const d = e.changedTouches[0].clientX - x0;
    if (Math.abs(d) > 50) abre(i + (d < 0 ? 1 : -1));
  });
})();
