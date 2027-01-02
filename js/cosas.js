/* Pequeñas cosas (aspersor, llamada, mudanza y «lo soy») y la sudadera de la despedida */
(() => {
  const { $, calma, espera } = WEB;
  const azar = (a, b) => a + Math.random() * (b - a);
  const vibra = (p) => { if (!calma) navigator.vibrate?.(p); }; // solo Android
  // Un gesto pequeño, una vez, para que se note que se puede tocar
  const asoma = (nodo, gesto) => new IntersectionObserver(([e], ojo) => {
    if (!e.isIntersecting) return;
    ojo.disconnect();
    if (!calma) setTimeout(gesto, 700);
  }, { threshold: 0.8 }).observe(nodo);

  /* ── Aspersor: riega mientras se ve y salpica la pantalla ── */
  const lienzo = $('agua');
  const c = lienzo.getContext('2d');
  const BOQUILLA = 0.24; // altura de la boquilla en la foto del aspersor
  let chorro = [], gotas = [], riega = false, salpica = 0, activo = false, antes = 0;

  if (!calma) new IntersectionObserver(([e]) => {
    riega = e.isIntersecting;
    if (!riega || activo) return;
    const dpr = Math.min(devicePixelRatio, 2);
    lienzo.width = innerWidth * dpr;
    lienzo.height = innerHeight * dpr;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    activo = true;
    antes = performance.now();
    salpica = antes + 2600;
    requestAnimationFrame(llueve);
  }, { threshold: 0.35 }).observe($('cabezal'));

  function llueve(t) {
    const dt = Math.min(0.04, (t - antes) / 1000);
    antes = t;
    c.clearRect(0, 0, innerWidth, innerHeight);
    if (riega) {
      const r = $('cabezal').getBoundingClientRect();
      const giro = Math.sin(t / 260) * 0.75;
      for (let i = 0; i < 9; i++) {
        const ang = -Math.PI / 2 + giro + azar(-0.13, 0.13);
        const v = azar(420, 860);
        chorro.push({ x: r.left + r.width / 2, y: r.top + r.height * BOQUILLA, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, r: azar(1, 2.6) });
      }
      if (t < salpica && gotas.length < 80) for (let i = 0; i < 2; i++) {
        gotas.push({ x: azar(0, innerWidth), y: azar(-20, innerHeight * 0.95), r: azar(3, 11), v: 0, espera: azar(0.3, 3), vida: azar(3, 5.5) });
      }
    }

    c.strokeStyle = 'rgba(255,252,244,.75)';
    c.lineCap = 'round';
    for (const p of chorro) {
      p.vy += 1100 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      c.lineWidth = p.r;
      c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x - p.vx * 0.014, p.y - p.vy * 0.014); c.stroke();
    }
    chorro = chorro.filter((p) => p.y < innerHeight + 30);

    for (const g of gotas) {
      if (!riega) g.vida = Math.min(g.vida, 0.9); // al dejar atrás el aspersor se seca, para poder leer
      g.vida -= dt; g.espera -= dt;
      if (g.espera < 0 && g.r > 5) { g.v = Math.min(g.v + 260 * dt, 330); g.y += g.v * dt; g.x += Math.sin(g.y / 23) * 0.35; }
      const alfa = Math.min(1, g.vida / 0.8);
      const estira = 1 + g.v / 420;
      if (g.v > 20) {
        const largo = Math.min(90, g.v * 0.35);
        const e = c.createLinearGradient(0, g.y - largo, 0, g.y);
        e.addColorStop(0, 'rgba(255,255,255,0)'); e.addColorStop(1, `rgba(255,255,255,${0.2 * alfa})`);
        c.fillStyle = e; c.fillRect(g.x - g.r * 0.5, g.y - largo, g.r, largo);
      }
      const luz = c.createRadialGradient(g.x, g.y + g.r * 0.4, 0, g.x, g.y, g.r * 1.15);
      luz.addColorStop(0, `rgba(255,255,255,${0.42 * alfa})`);
      luz.addColorStop(0.7, `rgba(255,255,255,${0.1 * alfa})`);
      luz.addColorStop(1, `rgba(60,36,16,${0.4 * alfa})`);
      c.fillStyle = luz;
      c.beginPath(); c.ellipse(g.x, g.y, g.r, g.r * estira, 0, 0, 7); c.fill();
      c.fillStyle = `rgba(255,255,255,${0.9 * alfa})`;
      c.beginPath(); c.arc(g.x - g.r * 0.35, g.y - g.r * 0.4, g.r * 0.17, 0, 7); c.fill();
    }
    gotas = gotas.filter((g) => g.vida > 0 && g.y < innerHeight + 30);
    if (riega || chorro.length || gotas.length) requestAnimationFrame(llueve);
    else { activo = false; c.clearRect(0, 0, innerWidth, innerHeight); }
  }

  /* ── La llamada ── */
  const movil = $('movil');
  new IntersectionObserver(([e], ojo) => {
    if (e.isIntersecting) { movil.classList.add('suena'); vibra([350, 180, 350]); ojo.disconnect(); }
  }, { threshold: 0.6 }).observe(movil);
  $('llamada-botones').addEventListener('click', async (e) => {
    const que = e.target.dataset.llamada;
    if (!que) return;
    movil.classList.remove('suena');
    const estado = $('llamada-estado');
    if (que === 'colgar') {
      estado.textContent = 'Ni se te ocurra colgarle.';
      void movil.offsetWidth;
      movil.classList.add('suena');
      return;
    }
    $('llamada-botones').hidden = true;
    $('llamada-botones').style.display = 'none';
    estado.textContent = 'Que no ibas a salir más.';
    await espera(2600);
    estado.textContent = 'Que no ibas a salir más. Menos mal que no fue así, hubiese sido una ruina.';
  });

  /* ── La sudadera ── */
  const tela = $('rimel');
  const r = tela.getContext('2d');
  function mancha(x, y, x2 = x, y2 = y, fina = 1) {
    const pasos = Math.max(1, Math.hypot(x2 - x, y2 - y) / (3 * fina));
    for (let i = 0; i < pasos; i++) {
      const px = x + ((x2 - x) * i) / pasos + azar(-2, 2) * fina;
      const py = y + ((y2 - y) * i) / pasos + azar(-2, 2) * fina;
      const radio = azar(0.008, 0.021) * tela.clientWidth * fina;
      const g = r.createRadialGradient(px, py, 0, px, py, radio);
      g.addColorStop(0, 'rgba(24,15,12,.3)'); g.addColorStop(1, 'rgba(24,15,12,0)');
      r.fillStyle = g; r.fillRect(px - radio, py - radio, radio * 2, radio * 2);
    }
  }
  // La mancha original: pequeñita, justo encima del logo
  function original() {
    const w = tela.clientWidth, h = tela.clientHeight;
    mancha(w * 0.602, h * 0.19, w * 0.628, h * 0.195, 0.45);
    mancha(w * 0.614, h * 0.192, w * 0.617, h * 0.208, 0.4);
  }
  let ancho = 0;
  new ResizeObserver(() => {
    if (tela.clientWidth === ancho) return;
    ancho = tela.clientWidth;
    const dpr = Math.min(devicePixelRatio, 2);
    tela.width = ancho * dpr; tela.height = tela.clientHeight * dpr;
    r.setTransform(dpr, 0, 0, dpr, 0, 0);
    original();
  }).observe(tela);
  let ultimo = null;
  const donde = (e) => { const b = tela.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  tela.addEventListener('pointerdown', (e) => { ultimo = donde(e); mancha(...ultimo, ultimo[0] + 9, ultimo[1] + 3); });
  tela.addEventListener('pointermove', (e) => { if (!ultimo) return; const p = donde(e); mancha(...ultimo, ...p); ultimo = p; });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach((n) => tela.addEventListener(n, () => { ultimo = null; }));

  // Cada toque, otro restregón: empieza cerca de la mancha y va bajando por el pecho
  const SITIOS = [[0.6, 0.25], [0.43, 0.31], [0.55, 0.42], [0.36, 0.5], [0.62, 0.56], [0.47, 0.66], [0.39, 0.38], [0.58, 0.72]];
  let restregones = 0;
  $('manchar').addEventListener('click', () => {
    const [sx, sy] = SITIOS[restregones++ % SITIOS.length];
    const w = tela.clientWidth, h = tela.clientHeight;
    const x = w * (sx + azar(-0.03, 0.03)), y = h * (sy + azar(-0.03, 0.03));
    const ang = azar(-1.9, 1.1), largo = w * azar(0.05, 0.12), grueso = azar(1, 1.7);
    const punto = (v) => [x + Math.cos(ang) * largo * v, y + Math.sin(ang) * largo * v + Math.sin(v * 5) * w * 0.008];
    let n = 0;
    const pasos = calma ? 1 : 16;
    (function frota() {
      mancha(...punto(n / pasos), ...punto((n + 1) / pasos), grueso * (1 - 0.55 * (n / pasos)));
      if (++n < pasos) return requestAnimationFrame(frota);
      for (let i = 0; i < 3; i++) { // motitas sueltas alrededor
        const px = x + azar(-0.07, 0.12) * w, py = y + azar(-0.09, 0.09) * h;
        mancha(px, py, px + azar(-3, 3), py + azar(-3, 3), azar(0.2, 0.45));
      }
    })();
  });

  /* ── La mudanza ── */
  $('caja').addEventListener('click', () => {
    $('caja').setAttribute('aria-expanded', String($('caja').getAttribute('aria-expanded') !== 'true'));
  });

  asoma($('caja'), () => {
    if ($('caja').getAttribute('aria-expanded') === 'true') return;
    for (const t of $('caja').querySelectorAll('.caja__tapa')) t.animate(
      [{ transform: 'none' }, { transform: 'rotateX(38deg)', offset: 0.45 }, { transform: 'none' }], { duration: 900, easing: 'ease-in-out' });
  });

  /* ── El perro: tres ladridos, con la boca al compás del sonido ── */
  const perro = $('perro');
  const bicho = perro.querySelector('.perro__bicho');
  const ladrido = new Audio();
  ladrido.preload = 'none';
  ladrido.src = 'recursos/ladrido.mp3';
  const LADRIDOS = [25, 265, 550]; // ms en los que empieza cada uno
  let ladrando = false;
  async function ladra() {
    if (ladrando) return;
    ladrando = true;
    ladrido.currentTime = 0;
    await ladrido.play().catch(() => {});
    vibra([90, 150, 90, 195, 130]);
    if (!calma) for (const ms of LADRIDOS) {
      bicho.animate(
        [{ transform: 'none' }, { transform: 'translateY(-3.500%) scale(1.045) rotate(-1.500deg)', offset: 0.3 }, { transform: 'none' }],
        { duration: 230, delay: ms, easing: 'ease-out' });
    }
    for (const ms of LADRIDOS) [[0, 1], [35, 2], [130, 1], [175, 0]].forEach(([mas, boca]) => setTimeout(() => { bicho.dataset.boca = boca; }, ms + mas));
    setTimeout(() => { ladrando = false; }, 950);
  }
  perro.addEventListener('click', ladra);
  asoma(perro, () => {
    if (!ladrando) bicho.animate([{ transform: 'none' }, { transform: 'rotate(4deg)', offset: 0.3 }, { transform: 'rotate(4deg)', offset: 0.7 }, { transform: 'none' }], { duration: 1500, easing: 'ease-in-out' });
  });
  new IntersectionObserver(([e], ojo) => { if (e.isIntersecting) { ladrido.preload = 'auto'; ojo.disconnect(); } }).observe(perro);

  /* ── Lo soy ── */
  let veces = 1;
  $('mejor').addEventListener('click', () => {
    veces++;
    if (veces < 7) $('mejor-lista').textContent += ' Lo soy.';
    else {
      $('mejor-lista').textContent += ' Bueno, esa conversación la dejamos para otro día.';
      $('mejor').hidden = true;
    }
  });
})();
