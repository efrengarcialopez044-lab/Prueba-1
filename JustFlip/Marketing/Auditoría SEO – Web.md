---
proyecto: JustFlip
tipo: Auditoría SEO
tags: [justflip, marketing, seo]
creado: 2026-12-16
---

# Auditoría SEO – Web de JustFlip

Fuente: `index.html` de la rama `ccr-ef866201-dyvdqp` (10/11/2026), publicada en `justflip-five.vercel.app`. Auditoría hecha sobre el código; no se ha podido abrir la web publicada ni consultar herramientas SEO (Ahrefs no está conectado desde esta sesión), así que los volúmenes de búsqueda son estimaciones cualitativas. Relacionado: [[Plan de marketing – Lanzamiento]], [[Web de JustFlip]].

## Resumen

La base es buena: un H1 claro, título y descripción correctos, Open Graph completo, `lang="es"`, preguntas frecuentes en HTML real y fuentes precargadas. Los problemas grandes están en lo que **falta**:

1. **12 archivos enlazados no existen en el repositorio** (páginas legales, iconos, imagen para compartir, manifest), lo que deja enlaces rotos y vistas previas sin imagen en WhatsApp.
2. **No hay dominio propio** (`vercel.app`), ni `robots.txt`, ni `sitemap.xml`, ni datos estructurados.
3. **Solo hay una página**, sin contenido que capte búsquedas como «retos para hacer con amigos».

Valoración: **base sólida, con fallos críticos fáciles de arreglar antes del 25/12**.

## Palabras clave

Sin datos de volumen; la demanda y la dificultad son estimadas.

| Palabra clave | Dificultad | Oportunidad | Posición | Intención | Contenido recomendado |
|---|---|---|---|---|---|
| justflip | Fácil | Alta | Sin datos | Navegacional | Portada (marca) |
| justflip app | Fácil | Alta | Sin datos | Navegacional | Portada + fichas de tienda |
| retos para hacer con amigos | Moderada | Alta | — | Informativa | Guía «60 retos para tu grupo» |
| retos de fotos para amigos | Fácil | Alta | — | Informativa | Guía de retos de fotos |
| ideas de retos para el grupo de WhatsApp | Fácil | Alta | — | Informativa | Guía + botón de WhatsApp |
| retos de Navidad para amigos | Fácil | Alta (temporal) | — | Informativa | Página de temporada |
| retos de fin de año / Nochevieja | Fácil | Alta (temporal) | — | Informativa | Página de temporada |
| juegos para grupo de amigos por el móvil | Moderada | Media | — | Informativa / comercial | Guía |
| app de retos con amigos | Moderada | Alta | — | Comercial | Portada (H2 / texto) |
| app para hacer fotos con amigos cada día | Moderada | Media | — | Comercial | Portada |
| alternativa a BeReal | Difícil | Media | — | Comercial | Página comparativa honesta |
| app tipo BeReal en España | Moderada | Media | — | Comercial | Página comparativa |
| app de rachas con amigos | Fácil | Media | — | Comercial | Sección de racha |
| qué es hacer flip | Fácil | Media | — | Informativa | Ya está en las preguntas frecuentes |
| retos para el instituto / para clase | Fácil | Media | — | Informativa | Guía + vuelta a clase |
| retos graciosos para amigos | Moderada | Media | — | Informativa | Guía |
| app segura para adolescentes redes sociales | Moderada | Media | — | Informativa (padres) | Página de seguridad |
| red social sin likes | Fácil | Media | — | Informativa | Sección «Por qué JustFlip» |
| retos fotográficos diarios | Fácil | Baja | — | Informativa | Guía |
| app de fotos sin filtros | Moderada | Baja | — | Comercial | Portada |

## Problemas en la página

| Página | Problema | Gravedad | Arreglo |
|---|---|---|---|
| Portada | `og:image` apunta a `assets/og-image.png`, que **no existe** en el repositorio | **Crítica** | Crear la imagen de 1200×630 (logo + lema, lima sobre negro). Sin ella, el enlace en WhatsApp sale sin imagen, y WhatsApp es el canal principal |
| Portada | Enlaces a `privacidad.html`, `terminos.html`, `cookies.html`, `aviso-legal.html`, `seguridad.html`, `normas.html`, `dsa.html` y `ayuda.html`, que **no existen** | **Crítica** | Crear las páginas. Además de SEO, son obligatorias legalmente (RGPD, LSSI) y Apple y Google las exigen para publicar la app |
| Portada | Faltan `icon.svg`, `apple-touch-icon.png` y `site.webmanifest` | Alta | Crearlos (icono de las dos cartas) |
| Portada | El dominio es `justflip-five.vercel.app` | Alta | Comprar y usar un dominio propio (p. ej. `justflip.app` o `justflip.es`) y actualizar `canonical`, `og:url` y el enlace de WhatsApp |
| Portada | El título no incluye lo que es la app | Media | `JustFlip: la app de retos de fotos con tus amigos` (≈ 50 caracteres) |
| Portada | La descripción (≈ 165 caracteres) supera ligeramente el límite | Baja | «Cada día un amigo te pone un reto de foto. Dos minutos, sin filtros, y la racha es del grupo. Gratis en iOS y Android.» |
| Portada | El H1 es solo el lema; ningún H2 dice «app de retos» | Media | Añadir un texto visible como «La app de retos de fotos para tu grupo de amigos» bajo el H1 |
| Portada | Textos de los H2 con `&nbsp;` y saltos raros («Un díaen JustFlip») | Baja | Revisar los espacios entre los `span` del H2 |
| Portada | El vídeo no tiene transcripción ni datos estructurados de vídeo | Baja | Añadir `VideoObject` y una frase-resumen visible |
| Portada | El botón «Próximamente en App Store / Google Play» | Alta (el 25/12) | Cambiarlo por los enlaces reales de las tiendas el día del lanzamiento |

## Contenido que falta

| Tema | Por qué | Formato | Prioridad | Esfuerzo |
|---|---|---|---|---|
| «60 retos para hacer con tus amigos» | Búsqueda informativa con demanda y poca competencia de calidad; el contenido ya existe (la lista de retos de la app) | Guía en `/retos` con un botón «Retad en JustFlip» | **Alta** | Media jornada |
| «Retos de Navidad y Nochevieja para tu grupo» | Pico de búsqueda justo en el lanzamiento | Página de temporada en `/retos/navidad` | **Alta** | 1–2 h |
| «Retos para la vuelta a clase» | Coincide con el gran empujón del 08/01 | Página en `/retos/clase` | Alta | 1–2 h |
| Página de seguridad para padres | Responde las dudas de los padres y da credibilidad | `/seguridad` (ya enlazada, falta crearla) | Alta | Media jornada |
| «JustFlip vs. BeReal» | Quien busca alternativas está listo para descargar | Comparativa honesta | Media | Media jornada |
| Página de ayuda / preguntas frecuentes | Ya enlazada como `ayuda.html` | Ampliar las preguntas de la portada | Media | 1–2 h |

## Técnico

| Comprobación | Estado | Detalles |
|---|---|---|
| HTTPS | Correcto | Vercel lo da por defecto |
| `lang` y móvil | Correcto | `lang="es"`, `viewport` bien configurado |
| Título y descripción | Aviso | Correctos, se pueden mejorar (ver arriba) |
| H1 único | Correcto | Uno, con el lema |
| Canonical | Aviso | Apunta a `vercel.app`; cambiar cuando haya dominio propio |
| Open Graph / Twitter | **Error** | Etiquetas correctas, pero la imagen no existe |
| `robots.txt` | **Error** | No existe |
| `sitemap.xml` | **Error** | No existe |
| Datos estructurados | **Error** | Ninguno. Añadir `Organization`, `WebSite`, `MobileApplication` (cuando esté en tiendas) y `FAQPage` |
| Enlaces rotos | **Error** | 12 archivos enlazados no existen |
| Vídeo | Correcto | `preload="none"` y póster: no frena la carga |
| Fuentes | Correcto | woff2 precargadas; Bricolage pesa 77 KB (se podría recortar a los caracteres usados) |
| Peso | Aviso | CSS 52 KB sin minificar; vídeo 3,4 MB solo al pulsar |
| Preguntas frecuentes | Correcto | `<details>`/`<summary>`, texto indexable |

## Competencia (cualitativo)

| Aspecto | JustFlip | BeReal | Locket |
|---|---|---|---|
| Marca buscada en España | Nueva | Alta | Media |
| Contenido en la web | 1 página | Varias páginas y blog | Web mínima |
| Ventaja para JustFlip | Retos entre amigos y racha de grupo: ninguno de los dos los tiene | — | — |
| Dónde ganar | Búsquedas de **retos e ideas para amigos**, que ellos no cubren | | |

No compensa competir por «BeReal» o «Locket»: conviene ganar las búsquedas de **retos**, que encajan con el producto y tienen poca competencia.

## Plan de acción

### Esta semana (antes del 25/12)

1. **Crear `og-image.png`** (1200×630) para que el enlace se vea bien en WhatsApp. Impacto alto, 30 minutos.
2. **Crear las páginas legales** (privacidad, términos, cookies, aviso legal) y las de seguridad, normas y ayuda. Impacto alto (también legal y para las tiendas), 1 jornada. Requiere un adulto para los datos del responsable.
3. **Añadir `robots.txt` y `sitemap.xml`**. Impacto medio, 15 minutos.
4. **Añadir datos estructurados** `Organization` + `WebSite` + `FAQPage`. Impacto medio, 1 hora.
5. **Ajustar el título y la descripción**. Impacto medio, 10 minutos.
6. **Crear los iconos y el manifest**. Impacto medio, 30 minutos.
7. **El 25/12:** poner los enlaces reales de las tiendas y añadir `MobileApplication`.

### Este trimestre

1. **Dominio propio** y redirección desde `vercel.app`. Impacto alto.
2. **Sección `/retos`**: guía principal de 60 retos + páginas de temporada (Navidad, clase, San Valentín, verano). Cada reto con un botón «Retad en JustFlip». Impacto alto, varios días.
3. **Comparativa honesta JustFlip vs. BeReal**. Impacto medio.
4. **Enlaces de prensa local y blogs de apps** a raíz del lanzamiento. Impacto medio.
5. **Fichas de App Store y Google Play** con las mismas palabras clave (ASO): título «JustFlip: retos con amigos», subtítulo y capturas con el flip de cartas. Impacto alto en descargas.
