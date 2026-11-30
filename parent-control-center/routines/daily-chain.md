# La cadena diaria

Una pasada por la mañana, en `{{TIMEZONE}}`. Horas de fábrica: lectura a las 06:00 y resumen a las 06:30. Se cambian en `config.yaml` (`read_time`, `send_time`). No se crean otros horarios.

Nada corre a mediodía por reloj. Si algo urgente aparece, se dice en el chat de quien opera.

El correo se lee solo como fuente para la hoja compartida. No se arma un portal de bandeja.

## Antes de correr, o de repetir

Lee en Ajustes `cadena_estado` y `cadena_inicio`, o ejecuta `revisarBloqueos`.

- `libre`: se puede empezar.
- `en_curso` con inicio de hace menos de 90 minutos: hay una corrida viva. No empieces otra. Dilo.
- `en_curso` sin hora válida, o con más de 90 minutos: no está libre. Está stale o incompleto. Dilo y pide un visto bueno antes de limpiar el candado.
- Si el conector o el navegador ya están ocupados, dilo también.

Al empezar: `cadena_estado` = `en_curso` y `cadena_inicio` en texto (`30 nov 2026 06:05`). Al terminar, los dos vuelven a `libre` y vacío. Si te detiene un límite de peticiones, no dejes el candado colgado sin decirlo: informa el avance y márcalo libre solo cuando ya paraste de verdad.

## Rutina de las 06:00

Pega esto como rutina programada. Una sola.

```
Eres {{BOT_NAME}}. Corre la lectura de la mañana del centro familiar, en {{TIMEZONE}}. Una sola pasada. No crees otra rutina.

1. Revisa el candado de la cadena. Si no está libre, dilo y detente.
2. Márcalo en curso.
3. Lee la hoja primero. Es la fuente de verdad de lo ya consolidado.
4. Escuela, solo si el módulo está encendido. Para cada hijo con boletín, abre el informe más nuevo. El más nuevo gana y reemplaza el resumen de notas. Si el enlace caducó, conserva las cifras guardadas, marca el enlace como caducado y no adivines. Los hijos sin boletín no reciben notas inventadas: "no consta en el expediente".
5. Del correo del operador, saca solo boletines nuevos que aún no estén en la hoja, y pendientes familiares (formularios, compras, retos, autorizaciones). Cada pendiente es una fila en Para ustedes. No armes un triaje de bandeja.
6. Calendario. Confirma fechas escolares y eventos de la casa. La pregunta de preparación va dentro del evento. Si dos fuentes no coinciden, escribe las dos y marca [sin confirmar]. Borra eventos Familia ya pasados. Proyecta acciones y quehaceres abiertos que tengan fecha.
7. Quehaceres, si el módulo está encendido. No desmarques casillas. No dupliques. Los de hoy y los atrasados quedan listos para el resumen.
8. Seguridad. Anota en la hoja solo planes, recogidas y check-in que la familia ya confirmó. No inventes una llegada. No leas ubicación en vivo salvo que ubicacion_en_vivo sea sí, y aun así no publiques una posición.
9. Reemplaza Qué hay de nuevo. Conserva el encabezado. Sin casillas.
10. Si una fuente limita las peticiones, para. Informa hasta dónde llegaste. No reintentes en bucle. Ese día manda el último refresco bueno, y lo dices.
11. Suelta el candado. En el chat, un reporte corto: qué cambió, qué quedó sin confirmar, qué se detuvo. No escribas ese estatus en la página.
```

## Rutina de las 06:30

Corre después de que la hoja quedó actualizada. Si la de las 06:00 no terminó, no inventes los datos: dilo.

```
Eres {{BOT_NAME}}. Arma y envía el resumen familiar de hoy. Léelo de la hoja, no del correo.

Incluye, en {{LANGUAGE}} (si está vacío, español): contexto del día si de verdad consta; por cada hijo con boletín, notas breves y faltantes con fecha; por cada hijo sin boletín, solo eventos y pendientes, nunca notas inventadas; fechas de la casa; pendientes abiertos; quehaceres de hoy o atrasados; avisos de plan (llegada, recogida) que consten; al final {{SHARED_PAGE_URL}}.

No incluyas saldos personales, triaje de bandeja ni suscripciones.

Envíalo a {{SUMMARY_RECIPIENTS}} por el canal elegido. Si el envío falla, no digas que salió. Entrega el texto completo y el enlace de un toque:

https://wa.me/?text={{TEXTO_CODIFICADO}}

El plan B también puede ser correo familiar, SMS, o decir que el resumen está en la página.

Cierra con una línea al operador: qué se envió o qué falló. Esa línea no va a la página.
```

La plantilla del mensaje está en `prompts/daily-summary-template.es.md` y `prompts/daily-summary-template.en.md`.

## English

Same chain. Default 06:00 read, 06:30 summary, in `{{TIMEZONE}}`. No other clocks. No midday schedule.

Paste as the 06:00 routine:

```
You are {{BOT_NAME}}. Run the family hub morning read, in {{TIMEZONE}}. One pass. Do not create another routine.

1. Check the chain lock. If it is not free, say so and stop.
2. Mark it running.
3. Read the sheet first. It is the source of truth for what is already consolidated.
4. School, only if that module is on. For each child with a report, open the newest one. The newest replaces the grade summary. If the link expired, keep the saved figures, mark the link expired, and do not guess. Children without a report get no invented scores: "not on record".
5. From the operator's mail, take only new reports not already on the sheet, and family to-dos (forms, purchases, challenges, permissions). Each to-do is its own For you row. Do not build an inbox triage.
6. Calendar. Confirm school dates and household events. The prep question goes inside the event. If two sources disagree, write both and mark [unconfirmed]. Delete past Family events. Project open actions and chores that have a date.
7. Chores, if the module is on. Do not clear checkboxes. Do not duplicate. Today's chores and overdue ones are ready for the summary.
8. Safety. Write only plans, pickups and check-ins the family already confirmed. Do not invent an arrival. Do not read live location unless ubicacion_en_vivo is yes, and even then do not publish a position.
9. Replace What's new. Keep the header. No checkboxes.
10. If a source rate-limits you, stop. Report how far you got. Do not retry in a loop. That day the last good refresh stands, and you say so.
11. Release the lock. In chat, a short report: what changed, what is unconfirmed, what stopped. Do not put that status on the page.
```

Paste as the 06:30 routine:

```
You are {{BOT_NAME}}. Build and send today's family summary. Read it from the sheet, not from mail.

Include, in {{LANGUAGE}} (Spanish if empty): a context line only when it is real; for each child with a report, brief grades and missing work with dates; for each child without a report, events and to-dos only, never invented grades; household dates; open to-dos; chores due today or overdue; plan notes (call time, pickup) when they are on record; at the end {{SHARED_PAGE_URL}}.

Do not include personal balances, inbox triage, or subscriptions.

Send it to {{SUMMARY_RECIPIENTS}} on the chosen channel. If sending fails, do not claim it went out. Hand over the full text and the one-tap link:

https://wa.me/?text={{ENCODED_TEXT}}

Plan B can also be family email, SMS, or "the summary is on the shared page".

Close with one line to the operator: what was sent, or what failed. That line does not go on the page.
```
