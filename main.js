/* JustFlip · interacción. Sin dependencias. */
(() => {
  'use strict';

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- Nav: fondo al hacer scroll y menú en móvil ---------------------- */
  const nav = $('#nav');
  if (nav) {
    const onScroll = () => nav.classList.toggle('is-stuck', window.scrollY > 12);
    onScroll();
    addEventListener('scroll', onScroll, { passive: true });

    const toggle = $('.nav__toggle', nav);
    if (toggle) {
      const setOpen = (open) => {
        nav.classList.toggle('is-open', open);
        toggle.setAttribute('aria-expanded', String(open));
        toggle.setAttribute('aria-label', open ? 'Cerrar el menú' : 'Abrir el menú');
      };
      toggle.addEventListener('click', () => setOpen(!nav.classList.contains('is-open')));
      $$('.nav__links a', nav).forEach((a) => a.addEventListener('click', () => setOpen(false)));
      addEventListener('keydown', (e) => { if (e.key === 'Escape') setOpen(false); });
    }
  }

  /* ---- Demo del hero: haces la foto y las de tus amigos se giran ------- */
  const board = $('#demo');
  if (board) {
    const shutter = $('#shutter', board);
    const replay = $('#replay', board);
    const num = $('[data-timer]', board);
    const bar = $('[data-timer-bar]', board);
    const streak = $('[data-streak]', board);
    const status = $('#demo-status', board);

    const TOTAL = 120;   // dos minutos, como en la app
    const AUTO_AT = 112; // si nadie pulsa, la demo se enseña sola a los 8 s
    let left = TOTAL;
    let tick = null;
    let touched = false;
    let onScreen = true;
    let streakTimer = null;

    const fmt = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
    const paint = () => {
      num.textContent = fmt(left);
      bar.style.transform = `scaleX(${left / TOTAL})`;
    };
    const stop = () => { clearInterval(tick); tick = null; };
    const flip = () => {
      if (board.dataset.state === 'done') return;
      stop();
      board.dataset.state = 'done';
      shutter.disabled = true;
      status.textContent = 'Has hecho flip. Las fotos de Marco, Lucía, Pablo e Inés se han dado la vuelta y el chat de hoy está abierto.';
      streakTimer = setTimeout(() => { streak.textContent = '13'; }, reduceMotion ? 0 : 2400);
    };
    const start = () => {
      stop();
      tick = setInterval(() => {
        if (document.hidden || !onScreen) return;
        left = Math.max(0, left - 1);
        paint();
        if (left <= AUTO_AT && !touched) flip();
        if (left === 0) stop();
      }, 1000);
    };
    const reset = () => {
      clearTimeout(streakTimer);
      touched = true; // después de repetir, ya no se enseña sola
      board.dataset.state = 'idle';
      shutter.disabled = false;
      streak.textContent = '12';
      status.textContent = '';
      left = TOTAL;
      paint();
      start();
      shutter.focus({ preventScroll: true });
    };

    shutter.addEventListener('click', () => { touched = true; flip(); });
    replay.addEventListener('click', reset);

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; }, { threshold: 0.35 }).observe(board);
    }
    paint();
    start();
  }

  /* ---- Un día en JustFlip: qué momento está activo --------------------- */
  const moments = $$('.moment');
  if (moments.length && 'IntersectionObserver' in window) {
    const wide = matchMedia('(min-width: 960px)');
    const setActive = (active) => {
      moments.forEach((m) => {
        const on = m === active;
        m.classList.toggle('is-active', on);
        if (wide.matches) m.classList.toggle('is-live', on);
      });
    };
    // En escritorio manda el texto que cruza el centro de la pantalla.
    const textWatcher = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) setActive(entry.target.closest('.moment'));
      });
    }, { rootMargin: '-45% 0px -45% 0px' });
    // En móvil cada móvil se anima cuando entra en pantalla.
    const phoneWatcher = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!wide.matches) entry.target.closest('.moment').classList.toggle('is-live', entry.isIntersecting);
      });
    }, { threshold: 0.55 });

    moments.forEach((m) => {
      textWatcher.observe($('.moment__text', m));
      phoneWatcher.observe($('.moment__phone', m));
    });
    setActive(moments[0]);
  }

  /* ---- Aparición al hacer scroll --------------------------------------- */
  const revealables = $$('[data-reveal]');
  if (revealables.length) {
    if ('IntersectionObserver' in window && !reduceMotion) {
      const seen = new Map();
      revealables.forEach((el) => { // escalonar hermanos
        const n = seen.get(el.parentElement) || 0;
        el.style.setProperty('--d', `${Math.min(n, 5) * 0.07}s`);
        seen.set(el.parentElement, n + 1);
      });
      const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.1 });
      revealables.forEach((el) => io.observe(el));
    } else {
      revealables.forEach((el) => el.classList.add('in'));
    }
  }

  /* ---- Racha de grupo: solo sube si están todos ------------------------ */
  const streakBox = $('#streak');
  if (streakBox) {
    const cards = $$('.chipcard', streakBox);
    const numEl = $('[data-streak-num]', streakBox);
    const msg = $('[data-streak-msg]', streakBox);
    const update = () => {
      const missing = cards
        .filter((c) => c.getAttribute('aria-pressed') !== 'true')
        .map((c) => $('span', c).textContent);
      const all = missing.length === 0;
      const next = all ? '13' : '12';
      if (numEl.textContent !== next) {
        numEl.textContent = next;
        numEl.classList.remove('bump');
        if (all) { void numEl.offsetWidth; numEl.classList.add('bump'); }
      }
      if (all) msg.textContent = 'Todos habéis hecho flip. La racha sube.';
      else if (missing.length === 1 && missing[0] === 'Tú') msg.textContent = 'Faltas tú. Toca tu carta.';
      else if (missing.length === 1) msg.textContent = `Falta ${missing[0]}. La racha no sube.`;
      else msg.textContent = `Faltan ${missing.length}. La racha no sube.`;
    };
    cards.forEach((card) => card.addEventListener('click', () => {
      card.setAttribute('aria-pressed', card.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
      update();
    }));
  }

  /* ---- Vídeo ----------------------------------------------------------- */
  const film = $('.film__frame');
  if (film) {
    const video = $('video', film);
    const play = $('.film__play', film);
    play.addEventListener('click', () => {
      film.classList.add('is-playing');
      video.controls = true;
      video.play().catch(() => {});
      video.focus({ preventScroll: true });
    });
    video.addEventListener('ended', () => {
      film.classList.remove('is-playing');
      video.controls = false;
      video.load(); // vuelve al póster
    });
  }

  /* ---- Compartir con el grupo ------------------------------------------ */
  const toastEl = $('#toast');
  let toastTimer = null;
  const toast = (message) => {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-on'), 2600);
  };

  const isLive = /^https?:$/.test(location.protocol) && !/^(localhost|127\.|0\.0\.0\.0|\[::1\])/.test(location.hostname);
  const shareUrl = isLive ? new URL('./', location.href).href : 'https://justflip-five.vercel.app/';
  const shareText = 'Te reto a hacer flip. JustFlip llega en Navidad: una foto real al día y el reto lo pone un amigo.';

  const wa = $('[data-wa]');
  if (wa) wa.href = `https://wa.me/?text=${encodeURIComponent(`${shareText} ${shareUrl}`)}`;

  // Con menú nativo de compartir (móvil) se abre; si no, el enlace baja al cierre,
  // donde están WhatsApp y «Copiar enlace».
  $$('[data-share]').forEach((el) => el.addEventListener('click', (e) => {
    if (!navigator.share) return;
    e.preventDefault();
    navigator.share({ title: 'JustFlip', text: shareText, url: shareUrl }).catch((err) => {
      // Si el navegador no deja compartir (no es que la persona lo cancele), baja al cierre.
      if (err && err.name !== 'AbortError') $('#pronto')?.scrollIntoView();
    });
  }));

  const copyBtn = $('[data-copy]');
  if (copyBtn && navigator.clipboard) {
    const label = $('[data-copy-label]', copyBtn);
    copyBtn.hidden = false;
    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(shareUrl);
        label.textContent = '¡Copiado!';
        toast('Enlace copiado. Pégalo en el grupo.');
        setTimeout(() => { label.textContent = 'Copiar enlace'; }, 2200);
      } catch {
        toast('No se ha podido copiar. Mantén pulsado el enlace para copiarlo.');
      }
    });
  }

  /* ---- Fechas reales: hoy en la pantalla de bloqueo y en el diario ----- */
  const today = new Date();
  $$('[data-today]').forEach((el) => {
    el.textContent = new Intl.DateTimeFormat('es-ES', { weekday: 'long', day: 'numeric', month: 'long' }).format(today);
  });
  $$('[data-diary]').forEach((diary) => {
    const days = $$('.d b', diary);
    days.forEach((b, i) => {
      const date = new Date(today);
      date.setDate(today.getDate() - (days.length - 1 - i));
      b.textContent = date.getDate();
    });
  });
  $$('[data-year]').forEach((el) => { el.textContent = today.getFullYear(); });
})();
