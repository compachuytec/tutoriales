# Calendario y actividades familiares

Calendar and family activities.

Una sola agenda: escuela, cumpleaños, fiestas, viajes, actividades, hora de llegada y vestimenta si consta. La pregunta de preparación va en el evento, no en una lista paralela de encargos. Las acciones y los quehaceres se ven el día de su entrega. En la página se filtra por Todos, Familia o cada hijo. Si hay marco, muestra lo mismo.

Skill: [../prompts/skills/calendario.md](../prompts/skills/calendario.md).

## Reglas

- La semana empieza en domingo, salvo `{{WEEK_START}}`.
- Fechas en texto plano.
- Solo lo que merece estar a la vista de la casa.
- Clave: fecha + quién + título + hora.
- Se borran los eventos Familia ya pasados.
- Dos horas o dos actividades que chocan: se muestran las dos, con `[sin confirmar]` si la fuente no está cerrada.

## Rutina

Dentro de las 06:00, no en otro horario:

1. Confirma el calendario ligado al marco, si hay marco y el dato está vacío. Sin contraseña.
2. Escribe o actualiza eventos con la pregunta en el detalle.
3. Proyecta acciones y quehaceres abiertos que tengan fecha.
4. Quita eventos Familia pasados.
5. Si el marco es nuevo para el bot, un solo evento de prueba antes del volcado.

## Conectores

1. El calendario al que ya está ligado el marco (`{{FRAME_LINKED_CALENDAR}}`).
2. Google Calendar o el calendario de Apple conectado al bot, aunque no haya marco.
3. La pestaña Calendario, siempre.

Respaldos: solo hoja y página; un alta puntual en la web del marco con su propio inicio de sesión; API solo con token u OAuth. Apple se promete después del evento de prueba. Detalle en [../connectors/calendar-and-frame.md](../connectors/calendar-and-frame.md).

## English

One household agenda. Prep questions live on the event. Actions and chores show on their due date. The page filters by All, Family, or a child. The frame, if any, is a screen of the same data.

Routine, inside 06:00: confirm the linked calendar without asking for a password, write events with the question in the detail, project dated actions and chores, delete past Family events, and send one test event before a full import.

Connectors, in order: the frame's calendar, then Google or Apple even without a frame, then the sheet tab. Fallbacks: sheet and page only, a one-off add through the frame's own login, or an API with a real token. Do not type the frame password in chat.
