/* Los dos hilos de «Nuestra historia» */
(() => {
  const { $, calma, alDesplazar } = WEB;
  /* Lejos en el Mundial, se acercan al 3 de agosto, se separan y en Navidad son una guirnalda */
  const seccion = $('historia');
  const svg = seccion.querySelector('.hilos');
  const [hiloA, hiloB] = svg.querySelectorAll('.hilo');
  const etapas = [...seccion.querySelectorAll('.etapa')];

  // Un punto con cuarta posición es un tramo colgado: [x, y, , caída]
  const curva = (pts) => pts.slice(1).reduce((d, [x, y, , cae], i) => {
    const [px, py] = pts[i];
    if (cae) return `${d}Q${(px + x) / 2} ${(py + y) / 2 + cae * 2} ${x} ${y}`;
    const m = (y - py) / 2;
    return `${d}C${px} ${py + m} ${x} ${y - m} ${x} ${y}`;
  }, `M${pts[0]}`);

  function trazaHilos() {
    const w = seccion.clientWidth;
    const h = seccion.clientHeight;
    const caja = seccion.getBoundingClientRect();
    const a = [[w * 0.06, 0]];
    const finTitulo = seccion.querySelector('.titulo').getBoundingClientRect().bottom - caja.top;
    const b = [[w * 0.97, 0], [w * 0.97, finTitulo]]; // baja por el margen para no tachar el título
    for (const el of etapas) {
      const r = el.getBoundingClientRect();
      const y1 = r.top - caja.top;
      const y2 = y1 + r.height;
      const eje = r.left - Math.max(30, w * 0.045); // canal a la izquierda del texto
      switch (el.dataset.hilos) {
        case 'cruza': { // cada uno por su camino, hasta el «pero...»
          const o = Math.max(14, w * 0.035);
          a.push([o, y1 - 40], [o, y2 - 10]);
          b.push([w - o, y1 - 40], [w - o, y2 - 10]);
          break;
        }
        case 'calendario': {
          const cal = $('calendario').getBoundingClientRect();
          const cx = cal.left + cal.width / 2;
          const t = el.querySelector('.agosto__texto').getBoundingClientRect();
          const abajo = cal.bottom - caja.top;
          const x = innerWidth < 900 ? t.left - 26 : cx;
          a.push([cx - 5, y1 + 30], [cx - 5, abajo - 30]);
          b.push([cx + 5, y1 + 30], [cx + 5, abajo - 30]);
          const de = innerWidth < 900 ? t.top - caja.top : abajo + 20;
          const n = 6, alto = Math.max(120, y2 - de);
          for (let i = 0; i <= n; i++) {
            const s = i % 2 ? 8 : -8;
            a.push([x + s, de + (alto * i) / n]);
            b.push([x - s, de + (alto * i) / n]);
          }
          break;
        }
        case 'navidad': guirnalda(w, y1, y2, eje, a, b); break;
        case 'casi':
          a.push([eje - 4, y1 + 20], [eje - 4, y1 + el.querySelector('p').offsetHeight + 40], [Math.max(14, w * 0.035), y2]);
          b.push([eje + 4, y1 + 20], [eje + 4, y1 + el.querySelector('p').offsetHeight + 80], [w - Math.max(14, w * 0.035), y2]);
          break;
        case 'trenza': {
          const n = 5;
          for (let i = 0; i <= n; i++) {
            const s = i % 2 ? 9 : -9;
            const y = y1 + (r.height * i) / n;
            a.push([eje + s, y]);
            b.push([eje - s, y]);
          }
          break;
        }
        case 'lejos': {
          const o = Math.max(14, w * 0.035);
          const fin = el.lastElementChild.getBoundingClientRect().bottom - caja.top + 40;
          a.push([o, y1 - 40], [o, fin]);
          b.push([w - o, y1 - 40], [w - o, fin]);
          break;
        }
        default:
          a.push([eje - 3, y1 + 20], [eje - 3, y2]);
          b.push([eje + 3, y1 + 20], [eje + 3, y2]);
      }
    }
    a.push([a.at(-1)[0], h]);
    b.push([b.at(-1)[0], h]);
    hiloA.setAttribute('d', curva(a));
    hiloB.setAttribute('d', curva(b));
  }

  /* ── La guirnalda: cada hilo cruza la pantalla y acaba en el lado del otro ── */
  const luces = $('luces');
  let bombillas = [];
  function guirnalda(w, y1, y2, eje, a, b) {
    luces.replaceChildren();
    bombillas = [];
    const o = Math.max(14, w * 0.035);
    const cuelga = (pts, x0, x1, y, tramos, desfase) => {
      const caida = Math.min(74, 26 + w / tramos / 7);
      pts.push([x0, y]);
      for (let t = 0; t < tramos; t++) {
        const xa = x0 + ((x1 - x0) * t) / tramos;
        const xb = x0 + ((x1 - x0) * (t + 1)) / tramos;
        pts.push([xb, y, 0, caida]);
        const n = Math.max(4, Math.round(Math.abs(xb - xa) / 52));
        for (let i = 0; i < n; i++) {
          const s = (i + 0.5) / n;
          bombilla(xa + (xb - xa) * s, y + 4 * caida * s * (1 - s), (i + t + desfase) % 3 === 1 ? 'rojo' : 'ambar');
        }
      }
    };
    cuelga(a, o, w - o, y1 + 10, w < 700 ? 2 : 4, 0);
    cuelga(b, w - o, o, y1 + 125, w < 700 ? 1 : 3, 1);
    const m = (y1 + y2) / 2 + 120;
    a.push([w - o, y1 + 200], [w - o, m], [eje - 3, y2 + 90], [eje - 3, y2 + 200]);
    b.push([o, y1 + 240], [eje + 3, m], [eje + 3, y2 + 90], [eje + 3, y2 + 200]);
  }
  function bombilla(x, y, color) {
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.setAttribute('class', `bombilla bombilla--${color}`);
    g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${((x * 7) % 17) - 8})`);
    g.innerHTML = `<circle class="halo" cy="15" r="46" fill="url(#halo-${color})"/><rect x="-3.500" y="-2" width="7" height="8" rx="1.500" fill="#2c2117"/><path class="cristal" d="M-3.500 6C-9 13-6 22 0 27 6 22 9 13 3.500 6z"/>`;
    luces.append(g);
    bombillas.push([g, y]);
  }

  function avanza() {
    const s = seccion.getBoundingClientRect();
    if (s.bottom < 0 || s.top > innerHeight) return;
    const hasta = calma ? s.height : innerHeight * 0.72 - s.top;
    svg.style.clipPath = `inset(0 0 ${Math.max(0, s.height - hasta)}px 0)`;
    for (const [g, y] of bombillas) g.classList.toggle('encendida', hasta > y + 60);
  }

  /* ── Fotos junto a cada momento ── */
  for (const el of etapas) {
    const archivo = CONTENIDO.historia[el.dataset.foto];
    if (archivo) {
      const img = new Image();
      img.className = 'etapa__foto';
      img.loading = 'lazy';
      img.alt = '';
      img.src = archivo;
      img.addEventListener('error', () => img.remove());
      el.append(img);
    } else if (CONTENIDO.modoEdicion && el.dataset.hueco) {
      const hueco = document.createElement('div');
      hueco.className = 'etapa__foto hueco';
      hueco.textContent = el.dataset.hueco;
      el.append(hueco);
    }
  }

  /* ── En los meses malos solo se enciende la frase que se lee ── */
  const lee = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle('leyendo', e.isIntersecting)),
    { rootMargin: '-28% 0px -30% 0px' });
  seccion.querySelectorAll('.etapa[data-tono=apagado] p').forEach((p) => lee.observe(p));

  /* ── 3 de agosto: un boli lo rodea ── */
  const calendario = $('calendario');
  const trazo = $('trazo');
  const boli = $('boli');
  const texto = seccion.querySelector('.agosto__texto');
  const PUNTA = [0.06, 0.94]; // dónde está la punta en la imagen del boli
  texto.classList.add('espera');

  function rodea() { // vuelta y media a mano alrededor del 3
    const dia = calendario.querySelector('.dia3');
    const cx = dia.offsetLeft + dia.offsetWidth / 2;
    const cy = dia.offsetTop + dia.offsetHeight / 2;
    const rx = dia.offsetHeight * 0.52, ry = dia.offsetHeight * 0.46;
    calendario.style.setProperty('--sx', `${cx}px`);
    calendario.style.setProperty('--sy', `${cy}px`);
    let d = '';
    for (let i = 0; i <= 60; i++) {
      const v = i / 60;
      const ang = -2.1 - v * Math.PI * 3.55;
      const k = 1.02 + 0.13 * v + 0.05 * Math.sin(v * 9);
      d += `${i ? 'L' : 'M'}${(cx + Math.cos(ang) * rx * k + 3 * v).toFixed(1)} ${(cy + Math.sin(ang) * ry * k - 2 * v).toFixed(1)}`;
    }
    trazo.setAttribute('d', d);
    const largo = trazo.getTotalLength();
    trazo.style.strokeDasharray = largo;
    return largo;
  }
  const acaba = () => { trazo.style.strokeDashoffset = 0; calendario.classList.add('marcado'); texto.classList.remove('espera'); };

  let marcado = false;
  trazo.style.strokeDashoffset = 9999;
  new ResizeObserver(() => {
    const largo = rodea();
    trazo.style.strokeDashoffset = marcado ? 0 : largo;
  }).observe(calendario);

  new IntersectionObserver(async ([e], ojo) => {
    if (!e.isIntersecting || marcado) return;
    marcado = true;
    ojo.disconnect();
    const largo = rodea();
    if (calma) return acaba();
    trazo.style.strokeDashoffset = largo;
    await Promise.race([boli.decode().catch(() => {}), new Promise((r) => setTimeout(r, 1500))]);
    const lado = boli.offsetWidth;
    const pon = (x, y, alza) => { boli.style.transform = `translate(${x - lado * PUNTA[0] + alza * 0.5}px,${y - lado * PUNTA[1] - alza}px) rotate(${alza * 0.03}deg)`; };
    const suave = (v) => v * v * (3 - 2 * v);
    const ENTRA = 900, DIBUJA = 1700, SALE = 1000;
    const p0 = trazo.getPointAtLength(0), p1 = trazo.getPointAtLength(largo);
    let inicio = 0;
    requestAnimationFrame(function paso(t) {
      inicio ||= t;
      const ms = t - inicio;
      if (ms < ENTRA) {
        const v = suave(ms / ENTRA);
        boli.style.opacity = Math.min(1, v * 2.5);
        pon(p0.x, p0.y, (1 - v) * 260);
      } else if (ms < ENTRA + DIBUJA) {
        const s = largo * suave((ms - ENTRA) / DIBUJA);
        const p = trazo.getPointAtLength(s);
        trazo.style.strokeDashoffset = largo - s;
        pon(p.x, p.y, 0);
      } else if (ms < ENTRA + DIBUJA + SALE) {
        if (!calendario.classList.contains('marcado')) acaba();
        const v = suave((ms - ENTRA - DIBUJA) / SALE);
        boli.style.opacity = Math.min(1, (1 - v) * 2.5);
        pon(p1.x, p1.y, v * 260);
      } else return boli.remove();
      requestAnimationFrame(paso);
    });
  }, { threshold: 0.65 }).observe(calendario);

  const traza = () => { trazaHilos(); avanza(); };
  new ResizeObserver(traza).observe(seccion);
  document.fonts.ready.then(traza);
  alDesplazar.push(avanza);
})();
