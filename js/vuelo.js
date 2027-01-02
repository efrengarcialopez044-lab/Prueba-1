/* El vuelo Monforte–Barajas: satélite y relieve reales en WebGL, y un jet encima */
(() => {
  const { $, calma } = WEB;
  const seccion = $('kilometros');
  const lienzo = $('tierra');
  const jet = $('jet');

  /* Todo en km desde el centro del mapa (este, norte). El mapa cubre 490 x 385 */
  const MAPA = [490, 385];
  const A = [-165.24, 112.83];   // Monforte
  const B = [163.86, -114.85];   // Barajas
  const [dx, dy] = [B[0] - A[0], B[1] - A[1]];
  const tramo = Math.hypot(dx, dy);
  const nx = [-dy / tramo, dx / tramo];
  const COMBA = 26;              // curvatura de la ruta
  const ruta = (u) => [A[0] + dx * u + nx[0] * COMBA * 4 * u * (1 - u), A[1] + dy * u + nx[1] * COMBA * 4 * u * (1 - u)];
  const VISION = Math.tan((38 * Math.PI) / 360);

  $('lugar-a').textContent = CONTENIDO.lugares.salida;
  $('lugar-b').textContent = CONTENIDO.lugares.llegada;

  /* ── Cámara ── */
  const mezcla = (a, b, t) => a + (b - a) * t;
  const suave = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  let w = 0, h = 0;

  function camara(p) {
    const ancho = w >= 900;
    const u = suave(0.06, 0.74, p);
    const aleja = suave(0.74, 0.95, p);
    const sube = suave(0.06, 0.3, p) * (1 - suave(0.55, 0.74, p));
    const [x, y] = ruta(u);
    const cerca = mezcla(ancho ? 62 : 70, ancho ? 108 : 118, sube);
    // Al final, la distancia justa para que quepa la ruta entera, a lo ancho y a lo alto
    const lejos = Math.max(Math.abs(dx) / 0.68 / (2 * VISION * (w / h)), Math.abs(dy) / 0.43 / (2 * VISION));
    return {
      u, aleja,
      foco: [mezcla(x, (A[0] + B[0]) / 2, aleja), mezcla(y, (A[1] + B[1]) / 2, aleja)],
      dist: mezcla(cerca, lejos, aleja),
      lado: ancho ? mezcla(0.7, 0.5, suave(0.06, 0.2, p)) : 0.5, // en ordenador deja sitio al título
      giro: mezcla(mezcla(0.62, 0.86, sube), 0.22, aleja),
      alto: mezcla(ancho ? 0.6 : 0.62, ancho ? 0.4 : 0.35, aleja) // altura en pantalla del foco (0 arriba)
    };
  }
  /** Punto del suelo → píxel de pantalla. Es la inversa exacta de lo que hace el shader */
  function proyecta([x, y], c) {
    const s = Math.sin(c.giro), k = Math.cos(c.giro);
    const px = x - c.foco[0];
    const py = y - c.foco[1];
    const z = py * s + c.dist;
    const f = h / (2 * VISION * z);
    return [w * c.lado + px * f, h * c.alto - py * k * f];
  }

  /* ── WebGL ── */
  const VERT = `#version 300 es
in vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`;
  const FRAG = `#version 300 es
precision highp float;
uniform vec2 R; uniform float alto, lado, vision, dist, giro, u, t, aleja, hay;
uniform vec2 foco, A, D, N; uniform float L, comba;
uniform vec2 sombra; uniform vec2 rumbo; uniform float tam;
uniform sampler2D mapa, nubes, silueta;
out vec4 o;
const vec3 NOCHE = vec3(.071,.043,.027);
void main(){
  vec2 q = vec2(gl_FragCoord.x - R.x*lado, gl_FragCoord.y - R.y*(1.-alto)) / (R.y*.5) * vision;
  float s = sin(giro), k = cos(giro);
  vec3 ojo = vec3(foco.x, foco.y - dist*s, dist*k);
  vec3 r = vec3(q.x, s + q.y*k, -k + q.y*s);
  vec3 cielo = mix(vec3(.80,.47,.22), vec3(.16,.11,.10), smoothstep(-.02,.42,r.z));
  if (r.z > -.012) { o = vec4(cielo, 1.); return; }
  float a = -ojo.z / r.z;
  vec2 g = ojo.xy + r.xy*a;
  vec2 uv = g / vec2(490.,385.) + .5; uv.y = 1. - uv.y;
  vec3 c = texture(mapa, uv).rgb * 1.32;
  vec2 b = min(uv, 1.-uv);
  float dentro = smoothstep(0., .15, b.x) * smoothstep(0., .17, b.y);

  // nubes, a 9 km del suelo, con su sombra
  vec2 nv = vec2(t*.0016, t*.0006);
  float cerca = 1. - aleja*.75;
  float som = texture(nubes, (g + vec2(-7.,3.))/260. + nv).a;
  c *= 1. - som*.5*cerca;

  // ruta: parábola sobre la cuerda A-B
  vec2 v = g - A; float e = dot(v, D)/L; float l = dot(v, N);
  float curva = comba*4.*e*(1.-e);
  float pend = comba*4.*(1.-2.*e)/L;
  float d = abs(l - curva) / sqrt(1. + pend*pend);
  float px = max(length(vec2(dFdx(d), dFdy(d))), 1e-4);
  float en = step(0., e)*step(e, 1.);
  float hecha = step(e, u);
  float linea = (1. - smoothstep(.8, 2.2, d/px/R.y*900.)) * en;
  float halo = exp(-d/px/R.y*900./7.) * en;
  float guion = step(.5, fract(e*46.));
  c = mix(c, vec3(1.,.93,.80), linea*(1.-hecha)*guion*.6);
  c += vec3(1.,.60,.20)*halo*hecha*.45;
  c = mix(c, vec3(1.,.84,.52), linea*hecha);

  // sombra del jet
  vec2 j = g - sombra; vec2 ju = vec2(dot(j, vec2(rumbo.y,-rumbo.x)), dot(j, rumbo))/tam + .5; ju.y = 1.-ju.y;
  if (ju.x>0.&&ju.x<1.&&ju.y>0.&&ju.y<1.) c *= 1. - texture(silueta, ju).a*.62;

  float gn = (9. - ojo.z)/r.z;
  if (gn > 0.) { vec2 gg = ojo.xy + r.xy*gn; vec4 n = texture(nubes, gg/260. + nv); 
    c = mix(c, n.rgb*vec3(1.,.93,.86), n.a*.8*cerca); }

  float lejos = 1. - exp(-max(0., a - dist*1.12)/(150.+dist*.5));
  vec3 fondo = mix(cielo*.9, NOCHE, aleja);
  c = mix(c, fondo, lejos*.85*(1.-aleja));
  c = mix(mix(cielo*.8, NOCHE, max(aleja, .0)), c, dentro);
  vec2 vv = gl_FragCoord.xy/R - .5;
  c *= 1. - dot(vv,vv)*mix(.75,.5,aleja);
  // por abajo se funde a negro para que se lea el texto
  c = mix(c, NOCHE, smoothstep(.46, .16, gl_FragCoord.y/R.y)*aleja*.94);
  o = vec4(mix(NOCHE, c, hay), 1.);
}`;

  let gl = null, U = {}, texturas = {}, listo = 0;
  function arranca() {
    gl = lienzo.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
    if (!gl) return;
    const prog = gl.createProgram();
    for (const [tipo, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
      const s = gl.createShader(tipo);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s));
      gl.attachShader(prog, s);
    }
    gl.linkProgram(prog);
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const p = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(p);
    gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
    U = new Proxy({}, { get: (o, n) => (n in o ? o[n] : (o[n] = gl.getUniformLocation(prog, n))) });
    gl.uniform2f(U.A, ...A);
    gl.uniform2f(U.D, dx / tramo, dy / tramo);
    gl.uniform2f(U.N, ...nx);
    gl.uniform1f(U.L, tramo);
    gl.uniform1f(U.comba, COMBA);
    gl.uniform1f(U.vision, VISION);
    const max = gl.getParameter(gl.MAX_TEXTURE_SIZE);
    const grande = innerWidth >= 900 && max >= 4900;
    carga('nubes', 1, 'recursos/nubes.webp', true);
    carga('silueta', 2, 'recursos/jet-sombra.webp');
    if (grande) carga('mapa', 0, 'recursos/mapa-4k.avif', false, 'recursos/mapa-4k.webp');
    else carga('mapa', 0, 'recursos/mapa.avif', false, 'recursos/mapa.webp');
  }

  async function carga(nombre, unidad, src, repite, reserva) {
    const t = texturas[nombre] = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + unidad);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
    gl.uniform1i(U[nombre], unidad);
    const trae = async (ruta) => { const i = new Image(); i.src = ruta; await i.decode(); return i; };
    try {
      // AVIF pesa menos; los móviles antiguos que no lo entienden usan el WebP
      const foto = await trae(src).catch((e) => { if (reserva) return trae(reserva); throw e; });
      // Descomprimir aparte evita un tirón al llegar al capítulo
      const img = await createImageBitmap(foto, { premultiplyAlpha: 'none' }).catch(() => foto);
      gl.activeTexture(gl.TEXTURE0 + unidad);
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      const borde = repite ? gl.REPEAT : gl.CLAMP_TO_EDGE;
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, borde);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, borde);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.generateMipmap(gl.TEXTURE_2D);
      const an = gl.getExtension('EXT_texture_filter_anisotropic');
      if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 8);
      if (nombre === 'mapa') { listo = performance.now(); if (calma) pinta(listo + 2000); }
      if (img.close) img.close();
    } catch { /* sin esta imagen el vuelo sigue funcionando */ }
  }

  /* Si el móvil no llega a unos 45 fotogramas por segundo, baja la resolución del mapa */
  let nitidez = 1;
  const rotulos = {};
  function mide() {
    w = lienzo.clientWidth;
    h = lienzo.clientHeight;
    const dpr = Math.max(0.75, Math.min(devicePixelRatio, 2) * nitidez);
    for (const id of ['lugar-a', 'lugar-b']) rotulos[id] = [$(id).offsetWidth, $(id).offsetHeight];
    lienzo.width = Math.round(w * dpr);
    lienzo.height = Math.round(h * dpr);
  }

  /* ── Un fotograma ── */
  let visible = false, previo = 0, suma = 0, cuenta = 0, ultimoY = -1, movido = 0, par = false;
  function pinta(ahora) {
    const caja = seccion.getBoundingClientRect();
    const p = calma ? 1 : Math.max(0, Math.min(1, -caja.top / (caja.height - innerHeight)));
    const c = camara(p);
    const aqui = ruta(c.u);
    const luego = ruta(c.u + 0.01);
    const m = Math.hypot(luego[0] - aqui[0], luego[1] - aqui[1]);
    const rumbo = [(luego[0] - aqui[0]) / m, (luego[1] - aqui[1]) / m];
    const vuela = suave(0.03, 0.16, p) * (1 - c.aleja * 0.8);
    const tam = mezcla(w >= 900 ? 34 : 24, w >= 900 ? 42 : 60, c.aleja);

    if (gl && !gl.isContextLost()) {
      gl.viewport(0, 0, lienzo.width, lienzo.height);
      gl.uniform2f(U.R, lienzo.width, lienzo.height);
      gl.uniform1f(U.alto, c.alto);
      gl.uniform1f(U.lado, c.lado);
      gl.uniform1f(U.dist, c.dist);
      gl.uniform1f(U.giro, c.giro);
      gl.uniform1f(U.u, c.u);
      gl.uniform1f(U.t, calma ? 0 : ahora / 1000);
      gl.uniform1f(U.aleja, c.aleja);
      gl.uniform1f(U.hay, listo ? Math.min(1, (ahora - listo) / 900) : 0);
      gl.uniform2f(U.foco, ...c.foco);
      gl.uniform2f(U.sombra, aqui[0] + 9 * vuela + 2, aqui[1] - 3 * vuela - 2);
      gl.uniform2f(U.rumbo, ...rumbo);
      gl.uniform1f(U.tam, tam);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    // El jet va en HTML, para que se vea a resolución completa
    const [jx, jy] = proyecta(aqui, c);
    const escala = mezcla(1, w >= 900 ? 0.3 : 0.32, c.aleja) * mezcla(0.82, 1, vuela);
    const aire = calma ? 0 : Math.sin(ahora / 1700) * 5 * vuela;
    const alabeo = calma ? 0 : Math.sin(ahora / 2300) * 1.1 * vuela;
    jet.style.transform = `translate(${jx}px,${jy - h * 0.085 * vuela + aire}px) translate(-50%,-50%) rotate(${55 + alabeo}deg) scale(${-escala},${escala})`; // la foto mira al noroeste: se voltea y se gira hacia el sureste;

    for (const [id, punto, ver] of [['lugar-a', A, Math.max(suave(w >= 900 ? 0.17 : 0.12, w >= 900 ? 0.21 : 0.16, p) * (1 - suave(0.24, 0.3, p)), c.aleja)], ['lugar-b', B, Math.max(suave(0.66, 0.72, p) * (1 - c.aleja), c.aleja)]]) {
      const [x, y] = proyecta(punto, c);
      const el = $(id);
      // En pleno vuelo los rótulos se levantan para que el jet no los tape
      const sube = id === 'lugar-a' ? (w >= 900 ? 0 : 0.15) : (w >= 900 ? 0.31 : 0.2);
      const sale = 40 + h * sube * (1 - c.aleja) + (id === 'lugar-b' ? 34 * c.aleja : 0);
      const [ancho, alto] = rotulos[id];
      const izq = Math.max(0, x + ancho - (w - 14));
      el.style.opacity = ver;
      el.style.transform = `translate(${x - izq}px,${y - sale - alto + 4}px)`;
      el.style.setProperty('--ancla', `${izq}px`);
      el.style.setProperty('--palo', `${sale - 12}px`);
    }
    const salida = 1 - suave(0.07, 0.17, p);
    $('salida').style.opacity = salida;
    $('salida').style.transform = `translateY(${(1 - salida) * -40}px)`;
    $('frase').style.opacity = suave(0.84, 0.95, p);
  }
  function bucle(t) {
    if (!visible) return;
    requestAnimationFrame(bucle);
    if (document.querySelector('dialog[open]')) { previo = 0; return; }
    if (previo && listo && t - listo > 1500) {
      suma += Math.min(100, t - previo);
      if (++cuenta === 24) {
        if (suma / cuenta > 22 && nitidez > 0.45) { nitidez *= 0.8; mide(); }
        suma = cuenta = 0;
      }
    }
    previo = t;
    // Quieta la página, basta con la mitad de fotogramas para nubes y vaivén
    if (scrollY === ultimoY && t - movido > 600 && (par = !par)) return;
    if (scrollY !== ultimoY) { ultimoY = scrollY; movido = t; }
    pinta(t);
  }

  mide();
  addEventListener('resize', () => { mide(); if (calma) pinta(1e9); });
  // El mapa se descarga cuando se acerca el capítulo, no al abrir la web
  new IntersectionObserver(([e], ojo) => {
    if (!e.isIntersecting) return;
    ojo.disconnect();
    mide();
    arranca();
    pinta(performance.now());
  }, { rootMargin: '250% 0px' }).observe(seccion);
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible && !calma) { previo = 0; mide(); requestAnimationFrame(bucle); }
  }).observe(seccion);
})();
