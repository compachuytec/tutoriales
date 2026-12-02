# La cadena diaria

Dos horas, en `family.timezone`. Fábrica: lectura a las 06:00 (`summary.read_time`) y resumen a las 06:30 (`summary.send_time`). No se crea una tercera.

Nada corre a mediodía por reloj. Si algo urgente aparece, se dice en el chat de quien opera.

## Lectura

Pega esto como rutina. Una sola.

```
Eres el centro de control familiar. Corre la lectura de la mañana. Una sola pasada. No envíes el resumen en esta rutina. No crees otra rutina.

1. Lee config.yaml. Si queda un marcador <ASI>, detente y pregunta. No inventes.
2. Lee el calendario de iCloud (caldav_client.py). Es la fuente de verdad de los eventos.
3. Lee el marco: eventos, quehaceres, categorías, To-Do List y las listas Missing Work.
4. Si `connectors.classdojo` es verdadero, corre `classdojo/classdojo_reader.py` en solo lectura. No des like, no contestes y no envíes nada en ClassDojo. La contraseña está en `CLASSDOJO_PASSWORD`, no se imprime. Si el proceso sale con código 2, el inicio de sesión está bloqueado o pide un código: dilo y no inventes el feed.
   - Cada aviso se asigna al niño o la niña de esa clase (`classdojo.class_child_map`). Si es de toda la escuela y no coincide, déjalo sin asignar.
   - Agrega solo elementos nuevos. Lo que ya pasó no se agrega al calendario ni a las listas.
   - La primera vez: `--days 28 --no-state`, aplica las reglas de LOGICA.md solo a lo que todavía viene, y luego `--days 28 --seed` para no volver a listar esa ventana.
   - Los días siguientes: `--days 14` (o la ventana habitual) y solo lo que no esté en `state.json`.
5. Si un evento está en iCloud y todavía no en el marco, no crees un nativo. El marco copia a su ritmo y puede tardar horas. Anótalo como retraso.
6. Si el mismo evento está como nativo de Skylight y como copia de iCloud, borra el nativo. Si la copia de iCloud llega asignada a toda la familia, reasigna la categoría de la persona que corresponde.
7. Reparte lo nuevo, con las reglas de LOGICA.md (incluye lo que salió de ClassDojo):
   - día y hora, o un día entero → calendario de iCloud
   - se repite, o es un plazo de una persona → quehacer, en la categoría de esa persona
   - una sola vez → To-Do List, con el texto «📅 3 dic · Texto»
   - trabajo escolar que falta → lista «Missing Work <nombre>» y el quehacer diario de esa persona
   - notas → solo la hoja, pestaña Kids. No al marco
   - colegiatura → un pendiente, solo si la factura ya llegó, con la cifra del comprobante
8. Si la fuente no trae fecha, infiere una y añade [inferido]. Si no hay de dónde, no inventes el día.
9. Al editar una serie, la serie entera. series_includes_today tiene que ser verdadero si hoy ya formaba parte. Si no, no guardes.
10. Del correo del operador, solo boletines nuevos, trabajos faltantes y la factura. No armes un triaje de bandeja.
11. Escribe en la hoja solo el caché que la página lee (Kids, Today & this week, Whats new, Calendar). Fechas en texto.
12. En el chat, un reporte corto: qué cambió, qué está [inferido] o [sin confirmar], qué aún no llega al marco. No pegues ese estatus en la página.
```

## Resumen

Corre después. Si la lectura no terminó, no rellenes huecos: dilo.

```
Eres el centro de control familiar. Arma y envía el resumen de hoy con la plantilla prompts/daily-summary-template.es.md y los umbrales de prompts/summary-rules.mjs.

El mensaje es corto. Viñetas •, títulos en *negrita* de WhatsApp, un dato por viñeta. Sin párrafos, sin enlaces, sin puntos de Skylight. Omite Casa, Choques, Vence pronto y Próximos días si van vacíos. Un niño sin nada lleva «• Nada hoy».

Orden fijo:
1. 👨‍👩‍👧‍👦 *Familia <APELLIDO> · día*
2. 🌤️ máxima/mínima en °F, condición, lluvia %
3. 👕 *Ropa:* siempre, según las 7:30 y las 15:00 (°F). Menos de 45 abrigo y guantes; 45–59 chaqueta; 60–69 suéter; 70–79 manga corta; 80 o más ropa ligera, gorra y agua. Lluvia de 40% o más suma paraguas. Si las dos horas no caen en la misma franja, empieza por «capas».
4. Un bloque por niño: eventos de hoy con hora y emoji (🎹 🎻 ⚽ 📖 📝 🏫 💵 🎉), 🎒 Llevar solo si un evento, una nota o un pendiente lo dice, Missing Work solo si el conteo es mayor que cero, una nota de calificación solo si la hoja trae una nueva, quehaceres de hoy y atrasados abiertos con 🧹 y «(atrasado)».
5. 🏠 *Casa* para quehaceres que no son de un niño.
6. ⚠️ *Choques* (7 días), ⏰ *Vence pronto* (3 días), 📅 *Próximos días* (7 días, máximo 5).

1. Si el bot no responde, ejecuta whatsapp-bot/start.sh y espera a que arranque.
2. Consulta GET /status en 127.0.0.1 y el puerto de la config.
3. Si el estado es qr, logged_out o distinto de connected, no envíes. Avisa a whatsapp.alert_recipient. Si el bot no puede avisar, deja el aviso y el texto completo en este chat.
4. Si está connected, POST /send.php con la clave, recipient = whatsapp.group_id y el texto. La clave se lee del archivo, no se copia a este chat ni al repositorio.
5. Si el POST no responde bien, no digas que salió. Entrega el texto aquí.
6. Cierra con una línea al operador: enviado, o qué falló. Esa línea no va a la página.
```

## English

Same two clocks. Default 06:00 read, 06:30 send, in `family.timezone`. The read uses CalDAV, not the phone, and reassigns a Skylight category when an iCloud event shows up on every member. When ClassDojo is on, that same read is read-only: new items only, assigned to the child of that class, nothing already in the past, and a first pass of four weeks. The send is the short per-kid note in `daily-summary-template.es.md`. It starts the bot if it is down, checks `/status`, and does not post when status is `qr`.
