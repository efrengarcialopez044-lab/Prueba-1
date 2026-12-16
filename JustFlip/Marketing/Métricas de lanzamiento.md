---
proyecto: JustFlip
tipo: Métricas
tags: [justflip, marketing, metricas]
creado: 2026-12-16
---

# Métricas de lanzamiento – JustFlip

Aún no hay datos (lanzamiento el 25/12/2026). Este documento fija qué se mide y cómo se revisa cada semana. Relacionado: [[Plan de marketing – Lanzamiento]], [[Racha]], [[Grupos]].

## North Star: grupos activos semanales

**Definición:** grupos con **3 o más miembros** que han hecho flip el **día del reto al menos 4 de los últimos 7 días**.

Por qué esta y no las descargas: es la que mejor refleja que el producto funciona (un grupo picado con su racha) y JustFlip no aporta nada a una persona sola. Además, se mueve con cosas que el equipo controla: invitaciones, el aviso del reto y las rachas.

**Objetivos al 05/02/2027:** 300 como objetivo seguro y 500 como objetivo ambicioso.

## Métricas de salud (L1)

| Etapa | Métrica | Definición | Objetivo |
|---|---|---|---|
| **Captación** | Descargas | App Store Connect + Google Play Console, por semana | 3.000 acumuladas al 05/02 |
| **Captación** | Origen | % por canal: TikTok, IG, WhatsApp, embajadores, creadores (enlaces con UTM y códigos de invitación) | Saber qué canal trae grupos, no solo descargas |
| **Activación** | Activación en 24 h | % de usuarios nuevos que entran o crean un grupo y suben su **primer flip** en 24 h | ≥ 60 % |
| **Activación** | Grupo viable | % de grupos creados que llegan a 3+ miembros en 48 h | ≥ 50 % |
| **Uso** | Participación diaria | % de miembros que hacen flip el día del reto | ≥ 70 % |
| **Uso** | Flips a tiempo | % de flips dentro de los 2 minutos frente a «tarde» | Seguimiento, sin objetivo fijo |
| **Retención** | D1 / D7 / D30 por usuario | % que vuelve a hacer flip | D1 ≥ 60 %, D7 ≥ 40 %, D30 ≥ 25 % |
| **Retención** | Supervivencia de rachas | % de grupos con racha de 7 días o más | ≥ 35 % |
| **Viralidad** | Invitaciones por usuario | Invitaciones enviadas ÷ usuarios nuevos | ≥ 2 |
| **Satisfacción** | Valoración en las tiendas | Nota media y opiniones | ≥ 4,5 |
| **Seguridad** | Denuncias | Denuncias por cada 1.000 flips | Alerta si se dispara |

Los ingresos no se miden por ahora: la app es gratis en esta fase.

## Métricas de detalle (L2)

- **Embudo:** descarga → registro → crea o se une a un grupo → primer flip → grupo con 3+ → racha de 3 días → racha de 7 días.
- **Por tipo de grupo:** tamaño (3–4, 5–8, 9+), si tiene uno o dos retadores, zona horaria.
- **Por reto:** retos de la lista o escritos por el retador; uso del «paso» semanal; retos denunciados.
- **Técnicas:** fallos y tiempo de subida de la foto, notificaciones entregadas, errores de la validación con IA.

## Eventos que la app tiene que registrar

`registro`, `grupo_creado`, `invitacion_enviada`, `miembro_unido`, `aviso_reto_recibido`, `aviso_reto_abierto`, `flip_subido` (a_tiempo/tarde), `flip_validado` (ok/rechazado, por retador o IA), `chat_abierto`, `racha_actualizada`, `racha_rota`, `paso_usado`, `denuncia`.

Cada evento con: `user_id`, `group_id`, fecha y hora local y UTC, plataforma, `canal_origen` cuando exista.

## Alertas

| Alerta | Umbral | Qué hacer |
|---|---|---|
| Activación en 24 h | < 40 % dos días seguidos | Revisar el arranque y el flujo de invitación |
| Participación diaria | < 50 % | Revisar la hora del aviso y que las notificaciones lleguen |
| Fallos al subir foto | > 2 % | Avisar a desarrollo (rompe rachas de forma injusta) |
| Validación IA rechazada | > 15 % | Revisar si la IA es demasiado estricta |
| Denuncias | Pico × 3 respecto a la media | Revisión manual |

## Plantilla de revisión semanal (lunes, 20 minutos)

```markdown
## Semana del __/__ al __/__

**En una frase:** …

| Métrica | Esta semana | Anterior | Cambio | Objetivo | Estado |
|---|---|---|---|---|---|
| Grupos activos (North Star) | | | | 300 | 🟢🟡🔴 |
| Descargas (semana / acumulado) | | | | 3.000 acum. | |
| Activación 24 h | | | | ≥ 60 % | |
| Participación diaria | | | | ≥ 70 % | |
| D7 | | | | ≥ 40 % | |
| Grupos con racha ≥ 7 | | | | ≥ 35 % | |
| Invitaciones por usuario | | | | ≥ 2 | |
| Mejor vídeo (visitas) | | | | ≥ 10.000 | |

**Qué ha funcionado:** …
**Qué preocupa:** …
**Contexto** (festivos, cambios en la app, vídeos que han funcionado): …
**3 acciones para esta semana:**
1. …
2. …
3. …
```

## Contexto para comparar semanas

- **S1–S2 (Navidad, Nochevieja, Reyes):** vacaciones. Los grupos de clase están dispersos y la participación puede ser irregular.
- **S3 (vuelta a clase, 08/01):** la primera semana «normal». Úsala como referencia de partida.
- En las primeras semanas habrá pocos datos: mira tendencias y no saques conclusiones de cambios pequeños.
