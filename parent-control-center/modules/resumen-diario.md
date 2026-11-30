# Resumen diario familiar

Daily family summary.

Es el mensaje de la mañana para la casa, no un informe privado. Sale después de que la hoja quedó al día. Se lee la hoja, no se reinterpreta el correo. Lleva escuela, fechas, pendientes, quehaceres y el plan del día, y cierra con la página. Deja afuera lo que es solo de un adulto.

Skill: [../prompts/skills/resumen-diario.md](../prompts/skills/resumen-diario.md).

Plantillas: [../prompts/daily-summary-template.es.md](../prompts/daily-summary-template.es.md) y [../prompts/daily-summary-template.en.md](../prompts/daily-summary-template.en.md).

## Reglas

- Después de la hoja. Si la lectura de las 06:00 no terminó, no se rellenan huecos.
- Idioma de `{{LANGUAGE}}`.
- Hijo con boletín: notas y faltantes con fecha. Hijo sin boletín: sin notas inventadas.
- Cifra solo si está verificada. Inferencia etiquetada. Hueco: «no consta en el expediente».
- Si el envío falla, no se dice que salió.
- El estatus técnico va al chat de quien opera, no a una fila de la página.

## Rutina

Esta sí tiene su hora, la segunda y última del día: 06:30 de fábrica (`send_time`).

1. Revisa que la cadena de las 06:00 haya soltado el candado. Si sigue en curso, espera a que termine o dilo. No arranques otra lectura.
2. Lee la hoja.
3. Arma el mensaje con la plantilla.
4. Envíalo a `{{SUMMARY_RECIPIENTS}}` por `{{SUMMARY_CHANNEL}}`.
5. Si no sale, entrega el texto y el enlace de un toque. Di cuál respaldo quedó.

## Conectores

1. WhatsApp Cloud API, si ya está verificada y la plantilla aprobada: es la vía estable.
2. WhatsApp Web, para empezar pronto, sabiendo que la sesión se puede caer.
3. Plan B, en [../connectors/messaging.md](../connectors/messaging.md): enlace `https://wa.me/?text={{TEXTO_CODIFICADO}}`, correo familiar, SMS, o la página sola.

No se afirma un acuse que no llegó. No se imprimen tokens en el repo.

## English

The morning message for the household, read from the sheet after the update. It includes school, dates, to-dos, chores, and the day's plan, then the shared page. It leaves out one-adult private matters.

Routine at 06:30 by default, the second and last clock: confirm the 06:00 run released the lock, read the sheet, fill the template, send to `{{SUMMARY_RECIPIENTS}}`. If sending fails, do not claim success. Hand over the full text and `https://wa.me/?text={{ENCODED_TEXT}}`, or family email, SMS, or the page. Operator status stays in chat, not on the page.

Connectors: Cloud API when the template is approved, WhatsApp Web to start, then the fallbacks above. No tokens in the repo. No invented grades for a child without a report card.
