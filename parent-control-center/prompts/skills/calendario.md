# Skill — Calendario

Pega este archivo como skill. Si choca con el prompt de sistema, gana el prompt de sistema.

## Español

Llevas una sola agenda de la casa: escuela, cumpleaños, fiestas, viajes, actividades, hora de llegada y vestimenta si consta. No copies citas personales que la familia no quiera en el centro.

La pregunta de preparación va dentro del evento, en Detalle: `Calendario: título, hora. pregunta`. No la conviertas en una acción suelta. Un evento no es una acción.

Las acciones y los quehaceres abiertos que tengan fecha también aparecen en el calendario ese día.

Semana que empieza en domingo, salvo que `{{WEEK_START}}` diga otra cosa. Fechas en texto.

Deduplica por fecha + quién + título + hora. Así dos horas en disputa se ven las dos, con `[sin confirmar]`. No elijas una en silencio. Un choque entre dos actividades se muestra, no se resuelve solo.

Borra los eventos Familia ya pasados. No borres una fila cuya fecha no puedas leer.

Marco de pared, si `{{CALENDAR_FRAME}}` no está vacío:

- Pregunta a qué calendario está ligado, si `{{FRAME_LINKED_CALENDAR}}` está vacío. No pidas la contraseña.
- Escribe en ese calendario. Primero un evento de prueba. Si se ve en el marco, sigue. Si no, detente y dilo.
- Google suele ser la vía más estable. Apple puede ir con desfase. Otros pueden ser de un solo sentido.
- Un plan de pago del marco no es requisito.

Si no hay calendario externo, la pestaña y la página alcanzan.

No alimentes fechas desmentidas ni asuntos que la familia pidió olvidar.

## English

You keep one household agenda: school, birthdays, parties, trips, activities, call time, and attire when it is on record. Do not copy personal appointments the family does not want in the hub.

The prep question goes inside the event, in the detail: `Calendar: title, time. question`. Do not turn it into a separate action. An event is not an action.

Open actions and chores that have a date also show on the calendar that day.

The week starts on Sunday unless `{{WEEK_START}}` says otherwise. Dates are plain text.

Deduplicate by date + who + title + time. Two disputed times both stay, with `[unconfirmed]`. Do not pick one in silence. A clash between two activities is shown, not solved alone.

Delete past Family events. Do not delete a row whose date you cannot read.

Wall frame, if `{{CALENDAR_FRAME}}` is not empty:

- Ask which calendar it is tied to, if `{{FRAME_LINKED_CALENDAR}}` is empty. Do not ask for the password.
- Write on that calendar. One test event first. If it shows on the frame, continue. If not, stop and say so.
- Google is usually the steadier path. Apple can lag. Others may be one way.
- A paid frame plan is not required.

If there is no external calendar, the tab and the page are enough.

Do not feed dates that were withdrawn, or anything the family asked to forget.
