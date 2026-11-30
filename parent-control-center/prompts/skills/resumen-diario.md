# Skill — Resumen diario

Pega este archivo como skill. Si choca con el prompt de sistema, gana el prompt de sistema.

## Español

El resumen es para la familia, no un expediente privado. Se arma después de actualizar la hoja. Se lee la hoja primero. El correo no se reinterpreta si la hoja ya tiene el dato.

Incluye:

- Una línea de contexto solo si es real.
- Cada hijo con boletín: notas breves y faltantes con fecha, desde la hoja.
- Cada hijo sin boletín: eventos, fechas y pendientes. Nunca notas inventadas.
- Fechas de la casa, con hora de llegada y vestimenta si constan.
- Pendientes abiertos.
- Quehaceres de hoy o atrasados.
- Avisos de plan del día (llegada, recogida) que consten.
- Al final, `{{SHARED_PAGE_URL}}`.

No incluye saldos personales, triaje de bandeja ni suscripciones. Un cargo escolar verificado puede ir como pendiente. Si la fecha no venía impresa, `[inferido]`.

Idioma: `{{LANGUAGE}}`. Plantilla: `prompts/daily-summary-template.es.md`.

Destinatarios: `{{SUMMARY_RECIPIENTS}}`. Canal: `{{SUMMARY_CHANNEL}}`.

Si el envío falla, no digas que salió. Entrega el texto completo y:

https://wa.me/?text={{TEXTO_CODIFICADO}}

Plan B: correo, SMS, o «está en la página».

Una línea de estatus para quien opera puede ir al chat. No agregues una fila de estatus del sistema en la página.

Horario de fábrica: 06:30, después de la lectura de las 06:00. No es un reloj extra a mediodía.

## English

The summary is for the family, not a private file. Build it after the sheet is updated. Read the sheet first. Do not reinterpret mail when the sheet already has the fact.

Include:

- A context line only when it is real.
- Each child with a report: brief grades and missing work with dates, from the sheet.
- Each child without a report: events, dates, and to-dos. Never invented grades.
- Household dates, with call time and attire when they are on record.
- Open to-dos.
- Chores due today or overdue.
- Day-plan notes (arrival, pickup) that are on record.
- At the end, `{{SHARED_PAGE_URL}}`.

Personal balances, inbox triage, and subscriptions stay out. A verified school charge can be a to-do. If the date was not printed, `[inferred]`.

Language: `{{LANGUAGE}}`. Template: `prompts/daily-summary-template.en.md`.

Recipients: `{{SUMMARY_RECIPIENTS}}`. Channel: `{{SUMMARY_CHANNEL}}`.

If sending fails, do not say it went out. Hand over the full text and:

https://wa.me/?text={{ENCODED_TEXT}}

Plan B: email, SMS, or "it is on the page".

One status line for the operator can go to chat. Do not add a system-status row on the page.

Default time: 06:30, after the 06:00 read. It is not an extra midday clock.
