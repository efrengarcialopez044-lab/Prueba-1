/* Los dos hilos de «Nuestra historia» */
(() => {
  const { $, calma, alDesplazar } = WEB;
  /* Lejos en el Mundial, se rozan en Piñeira, se trenzan en agosto, se separan y vuelven */
  const seccion = $('historia');
  const svg = seccion.querySelector('.hilos');
  const [hiloA, hiloB] = svg.querySelectorAll('.hilo');
  const etapas = [...seccion.querySelectorAll('.etapa')];

  const curva = (pts) => pts.slice(1).reduce((d, [x, y], i) => {
    const [px, py] = pts[i];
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
        case 'roza':
          a.push([eje - 12, y1 + 20], [eje - 8, y2]);
          b.push([eje + 10, y1 + 20], [eje + 8, y2]);
          break;
        case 'casi':
          a.push([eje - 4, y1 + 20], [eje - 4, y2 - 20], [w * 0.035, y2 + innerHeight * 0.2]);
          b.push([eje + 4, y1 + 20], [eje + 4, y2 + 10], [w * 0.965, y2 + innerHeight * 0.2]);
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
          a.push([o, y1 - 40], [o, y2 + 40]);
          b.push([w - o, y1 - 40], [w - o, y2 + 40]);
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

  function avanza() {
    const s = seccion.getBoundingClientRect();
    if (s.bottom < 0 || s.top > innerHeight) return;
    const hasta = calma ? s.height : innerHeight * 0.72 - s.top;
    svg.style.clipPath = `inset(0 0 ${Math.max(0, s.height - hasta)}px 0)`;
  }

  /* ── Fotos opcionales junto a cada momento ── */
  for (const el of etapas) {
    const archivo = CONTENIDO.historia[el.dataset.foto];
    if (!archivo) continue;
    const img = new Image();
    img.className = 'etapa__foto';
    img.loading = 'lazy';
    img.alt = '';
    img.src = archivo;
    img.addEventListener('error', () => img.remove());
    el.append(img);
  }

  const traza = () => { trazaHilos(); avanza(); };
  new ResizeObserver(traza).observe(seccion);
  document.fonts.ready.then(traza);
  alDesplazar.push(avanza);
})();
