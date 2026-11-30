# Escuela, tareas y calificaciones

School, homework, and grades.

Lo que la familia ve, hace y planea junta: las notas actuales si hay boletín (con fecha y fuente), el trabajo faltante del más antiguo al más nuevo, los pendientes que salen de un newsletter (formularios, compras, retos, autorizaciones) y las fechas escolares ya confirmadas. Un correo a un docente se redacta y se queda en borrador.

Skill para pegar: [../prompts/skills/escuela.md](../prompts/skills/escuela.md).

## Reglas

- Gana el informe más nuevo. No se vuelve atrás.
- El enlace puede caducar (fábrica: 14 días). Se avisa, se conservan las cifras, no se adivina.
- Sin boletín: solo eventos y pendientes. «No consta en el expediente» si preguntan por notas.
- «Válida» no se reescribe como «Faltante».
- El faltante más viejo se señala en la página y en el resumen.
- Cada pendiente del boletín es una fila en Para ustedes. No se desmarca ni se duplica.

## Rutina

No tiene reloj propio. Dentro de la pasada de las 06:00 (ver [../routines/daily-chain.md](../routines/daily-chain.md)):

1. Lee la ficha de cada hijo en la hoja.
2. Si sigue calificaciones, abre el informe más nuevo y reemplaza el resumen.
3. Escribe el trabajo faltante, fecha en texto, más antiguo primero.
4. Convierte los pendientes del newsletter en filas de Para ustedes.
5. Pasa las fechas confirmadas al calendario. Las desmentidas no se republican.

Si el módulo está apagado en la config, este bloque se salta.

## Conectores

1. Plataforma `{{SCHOOL_PLATFORM}}`, por el informe del correo o una sesión ya autorizada.
2. Correo del operador, solo para boletines nuevos y newsletters.
3. La hoja, como almacén consolidado.

Respaldos: formulario de la página, reenvío o foto del informe, conservar lo guardado si el enlace murió, parar si el correo limita la tasa. Detalle en [../connectors/school.md](../connectors/school.md).

## English

The family sees current grades when a report exists, missing work oldest first, newsletter to-dos, and confirmed school dates. Mail to a teacher stays a draft until a specific yes.

Routine, inside the 06:00 pass only: read each child row, replace the grade summary with the newest report, write missing work as plain-text dates, turn newsletter to-dos into For you rows, and send confirmed dates to the calendar.

Connectors, in order: the school platform, operator mail for new reports only, then the sheet. Fallbacks: type it on the page, forward or photograph the report, keep saved figures when a link dies, stop when mail rate-limits you. Do not invent a score. Say "not on record".
