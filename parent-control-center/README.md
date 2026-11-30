# Centro de control familiar

Un kit abierto de Compa ChuyTec. Tecnología sin complicarte.

Sirve para que una familia copie esta carpeta, la pegue en un Grok Bot y lleve junta la escuela, el calendario, los quehaceres, la seguridad cotidiana y el resumen del día.

La estrella polar es una sola: **solo lo familiar**. Lo que toda la casa puede **ver**, **hacer** y **planear** junta, para que nada se caiga por una grieta y todas las personas se mantengan al día. La página, la hoja, el calendario de pared (si hay) y el resumen son de todas. No es un tablero secreto de un solo adulto.

Los datos de tu casa no viven aquí. Aquí hay marcadores (`{{PARENT_1}}`, `{{CHILD_1}}`, `{{SCHOOL_NAME}}`) y ejemplos ficticios. La licencia es la MIT del repositorio (archivo `LICENSE`).

English quick start is below. The full English guide is [README.en.md](README.en.md).

## Empieza aquí

Hazlo en este orden. Después de cada paso, un reporte corto alcanza: qué quedó listo y qué falta.

1. **Copia y config privada.** Copia esta carpeta. Copia `config.example.yaml` a `config.yaml` en el mismo sitio. `config.yaml` está en `.gitignore`: no lo subas. Rellena los marcadores. Si un dato no lo sabes, déjalo vacío. El bot dirá «no consta en el expediente», nunca un grado o una nota inventados.
2. **La hoja.** Crea una hoja de Google en blanco. Título sugerido: `{{FAMILY_NAME}} — Centro familiar`. En los ajustes del archivo, pon la zona horaria de la casa (`{{TIMEZONE}}`). Compártela solo con las cuentas de la familia. Quien marque casillas necesita permiso de edición.
3. **La página.** Sigue [apps-script/README.md](apps-script/README.md). Pega las plantillas, ejecuta «Preparar pestañas» y despliega la aplicación web. Guarda el enlace en `{{SHARED_PAGE_URL}}` dentro de `config.yaml`. El acceso de fábrica es restringido. Abrirlo a cualquiera con el enlace es una decisión consciente, no el punto de partida.
4. **El marco de pared, si hay uno.** Mira en la app del marco a qué calendario está ligado (Google, Apple iCloud, Outlook u otro). No le pidas al bot la contraseña del marco, ni la escribas en el chat. Conecta ese calendario y crea **un** evento de prueba. Cuando se vea en el marco, recién ahí se vuelca el resto.
5. **Fuentes, no un buzón.** Conecta el correo de `{{PARENT_1}}` y, si aplica, la plataforma escolar (`{{SCHOOL_PLATFORM}}`: FACTS/RenWeb, PowerSchool, Google Classroom u otra). Sirven para alimentar la hoja. No para armar un portal de bandeja.
6. **El resumen.** Elige canal: WhatsApp Web para salir mañana, la Cloud API si quieren algo estable, o las dos. Anota destinatarios en `{{SUMMARY_RECIPIENTS}}`. Prueba un envío. Deja escrito el plan B: si no sale, el bot entrega el texto completo y un enlace para mandarlo a mano. No dice que se envió si no se envió.
7. **El bot.** Crea un Grok Bot. Pega todo `prompts/system-prompt.es.md` en las instrucciones. Si el producto permite skills, pega también cada archivo de `prompts/skills/`. Crea dos rutinas con el texto de `routines/daily-chain.md`: lectura a las 06:00 y resumen a las 06:30, en `{{TIMEZONE}}`. Esas horas se cambian en `config.yaml` si la casa madruga distinto. No crees más relojes.
8. **Primera corrida.** Contrasta la hoja con el informe y los boletines más nuevos. Si dos fuentes no coinciden, gana la confirmación más reciente y el bot dice qué cambió. Si una hora no está cerrada, se muestran las dos y se marca sin confirmar.
9. **Cada mañana, una pasada.** Si algo urgente aparece a mediodía, se habla en el chat con quien opera. No se inventa una segunda corrida programada. Antes de repetir una corrida a mano, el bot revisa si ya hay una en curso.

A partir de ahí, la familia usa la página en el teléfono: casillas, «Agregar una acción», calendario, quehaceres y el plan del día. Quien no tiene cuenta en el bot no se queda afuera.

Puedes abrir `apps-script/index.html` en el navegador para ver el ejemplo con marcadores, antes de conectar tu hoja.

## Qué hace cada módulo

| Módulo | Para qué | Dónde está |
|---|---|---|
| Escuela, tareas y calificaciones | Notas si hay boletín, trabajo faltante, pendientes que salen de un boletín docente | [modules/escuela.md](modules/escuela.md) |
| Calendario y actividades | Una sola agenda de la casa, también en el marco si existe | [modules/calendario.md](modules/calendario.md) |
| Quehaceres y recompensas | Lista compartida. Los puntos son opcionales y empiezan apagados | [modules/quehaceres.md](modules/quehaceres.md) |
| Seguridad y ubicación | Planes, recogidas, contactos y check-in. Ubicación en vivo apagada | [modules/seguridad.md](modules/seguridad.md) |
| Resumen diario | El mensaje de la mañana, leído desde la hoja | [modules/resumen-diario.md](modules/resumen-diario.md) |

Cada módulo trae una skill para pegar, los pasos que corren dentro de la cadena (no un horario suelto) y los conectores con un plan B.

## Mapa

```
parent-control-center/
  README.md
  README.en.md
  LICENSE
  PRIVACY.md
  config.example.yaml
  .gitignore
  prompts/
    system-prompt.es.md
    system-prompt.en.md
    daily-summary-template.es.md
    daily-summary-template.en.md
    skills/
      escuela.md
      calendario.md
      quehaceres.md
      seguridad.md
      resumen-diario.md
  sheet/
    schema.md
    sample-sheet.csv
  apps-script/
    Code.gs
    Logic.gs
    index.html
    appsscript.json
    README.md
  routines/
    daily-chain.md
  connectors/
    README.md
    school.md
    calendar-and-frame.md
    messaging.md
  modules/
    escuela.md
    calendario.md
    quehaceres.md
    seguridad.md
    resumen-diario.md
```

## Tres reglas que evitan líos

- **La hoja manda.** La página la lee en vivo. El marco es una pantalla de los mismos datos, no una segunda lista que se edita a mano.
- **Las fechas van en texto.** `12 ene`, no una fecha nativa de la hoja. Si no, la página puede mostrar el día anterior. El detalle está en [sheet/schema.md](sheet/schema.md).
- **La casilla de la familia no se pisa.** Si alguien marcó hecho, el refresco de la mañana no lo desmarca ni duplica la fila.

Más cuidado con los datos: [PRIVACY.md](PRIVACY.md).

## English quick start

1. Copy this folder. Copy `config.example.yaml` to `config.yaml`. Do not commit `config.yaml`. Fill the placeholders. Leave unknown facts empty. The bot says "not on record" instead of inventing a grade or a score.
2. Create a blank Google Sheet titled `{{FAMILY_NAME}} — Family hub`. Set the file timezone to `{{TIMEZONE}}`. Share it only with the family. People who check boxes need edit access.
3. Follow [apps-script/README.md](apps-script/README.md). Paste the templates, run "Preparar pestañas", deploy the web app, and save the link as `{{SHARED_PAGE_URL}}`. Access starts restricted.
4. If there is a wall calendar frame, see which calendar it syncs (Google, Apple iCloud, Outlook, or another). Never put the frame password in the chat. Connect that calendar, create one test event, and confirm it shows on the frame before importing the rest.
5. Connect `{{PARENT_1}}`'s mail and, if you use one, the school platform, as sources for the sheet. Not as a private inbox.
6. Pick a summary channel: WhatsApp Web to start, the Cloud API for a stable daily send, or both. List `{{SUMMARY_RECIPIENTS}}`. Test one send. Keep plan B: full text plus a manual send link. The bot does not claim a send that failed.
7. Paste `prompts/system-prompt.en.md` (or the Spanish prompt) into a new Grok Bot. Add each file in `prompts/skills/` if the product has skills. Schedule the two routines in `routines/daily-chain.md` at 06:00 and 06:30 in `{{TIMEZONE}}`. Change those times in `config.yaml` if you want. Do not add more clocks.
8. Run it once. The newest report or newsletter wins. If two sources disagree, show both and mark them unconfirmed.
9. Then one morning pass. Midday urgency goes to the operator chat. It does not become a new scheduled job. Before a manual rerun, check that a run is not already in progress.

Open `apps-script/index.html` in a browser to click through the placeholder example before your sheet is connected. The full English guide is [README.en.md](README.en.md).
