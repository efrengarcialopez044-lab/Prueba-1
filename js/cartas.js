/* Los sobres se abren; la tinta aparece a medida que se lee */
(() => {
  const { $, espera } = WEB;
  for (const sobre of document.querySelectorAll('.sobre')) {
    const carta = $(sobre.dataset.abre);
    const hoja = carta.querySelector('.hoja');
    const parrafos = [...hoja.children];
    let turno = 0;

    // Cola: si entran varios párrafos a la vez, van saliendo uno detrás de otro
    const ojo = new IntersectionObserver((es) => {
      es.filter((e) => e.isIntersecting).forEach((e) => {
        const ahora = performance.now();
        turno = Math.max(turno, ahora);
        setTimeout(() => e.target.classList.add('tinta'), turno - ahora);
        turno += 650;
        ojo.unobserve(e.target);
      });
    }, { root: carta, rootMargin: '0px 0px -8% 0px' });

    sobre.addEventListener('click', async () => {
      if (sobre.classList.contains('abierto')) return;
      sobre.classList.add('abierto');
      await espera(1150);
      carta.showModal();
      hoja.focus({ preventScroll: true });
      carta.scrollTop = 0;
      turno = performance.now() + (WEB.calma ? 0 : 700);
      parrafos.filter((p) => !p.classList.contains('tinta')).forEach((p) => ojo.observe(p));
    });
    carta.addEventListener('close', () => sobre.classList.remove('abierto'));
  }
})();
