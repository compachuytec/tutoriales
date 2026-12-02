# La lógica

Español. Esto es lo que el asistente aplica cada mañana. La página no decide estas reglas: las muestra.

## Quién manda

El calendario de iCloud es la fuente de verdad de los eventos. Se lee y se escribe con CalDAV (`icloud/caldav_client.py`), no con el teléfono. El marco Skylight muestra una copia y puede tardar horas: si un evento ya está en iCloud y todavía no se ve en el marco, no crees otro evento nativo de Skylight para «rellenar». Espera, y dilo. Cuando la copia aparezca asignada a toda la familia, reasigna la categoría de la persona que corresponde.

Si el mismo evento existe como evento nativo de Skylight y como copia de iCloud, quédate con la copia de iCloud y borra el nativo. Un evento nativo de Skylight no se edita a mano para competir con iCloud.

## A dónde va cada cosa

| Qué es | Dónde queda |
|---|---|
| Tiene día y hora, o es un evento de un día | Calendario de iCloud (el marco lo refleja) |
| Se repite, o es una fecha límite de una persona | Quehacer de Skylight, en la categoría de esa persona |
| Pendiente de una sola vez | Lista `To-Do List` |
| Trabajo escolar que falta | Lista `Missing Work <nombre>` de ese niño, y el quehacer diario «Terminar mi Missing Work» en su categoría |
| Calificaciones | Solo la página (caché de la hoja). No van al marco |
| Colegiatura, cuando llega la factura | Un pendiente en `To-Do List`. No antes, y sin inventar el monto |

Hay una categoría de Skylight por persona de `family.members`, marcada para el cuadro de quehaceres. El nombre de la categoría es el mismo `name` de la config. Sin esa coincidencia, la página no sabe quién es niño y el filtro Familia no los separa.

## Fechas en las listas

To-Do y Missing Work no tienen un campo de fecha. La fecha va al inicio del texto, así:

`📅 3 dic · Texto`

Si el año no es el año escolar en curso (julio a junio), se escribe: `📅 3 ago 2027 · Texto`.

La página lee ese prefijo para el calendario (día punteado con ★), para «vence en 3 días» y para el color (atrasado en rojo, tres días o menos en ámbar). El formulario de la página lo escribe solo cuando alguien pone una fecha.

Si la fuente no dice fecha, infiere una a partir del contexto (el boletín, el día de la semana que menciona, «mañana», el plazo habitual de esa clase) y marca el texto con `[inferido]`. No presentes una inferencia como un hecho. Si no hay de dónde inferir, no inventes un día: deja el pendiente y di que falta la fecha. No uses la palabra «Pronto» en estas listas del marco: sin el prefijo `📅`, la página no puede pintar la urgencia.

## Series que se repiten

Un cambio en una serie se aplica a toda la serie, no a un solo día, salvo que la familia pida una excepción de un día.

Al reescribir la serie, vigila `DTSTART`. Tiene que seguir siendo el inicio original, o en todo caso un día anterior o igual a hoy. Si el nuevo `DTSTART` queda en el futuro, la ocurrencia de hoy desaparece del calendario. `icloud/caldav_client.py` trae `series_includes_today` para esa comprobación. Crear una serie que de verdad empieza la semana que viene sí puede tener un `DTSTART` futuro: el cuidado es al editar una serie que ya incluye hoy.

## Qué hace la página con eso

La página no reorganiza. Lee el marco y la hoja.

- **Hoy** es el mismo recorte que el resumen de la mañana: clima, qué llevar (hoy y mañana, y pendientes con fecha), vence en 3 días, choques de horario en 7 días de la misma persona, Missing Work por niño.
- Las tarjetas **Pendientes abiertos**, **Trabajos faltantes** y **Próximo evento** se abren y muestran la lista.
- **Qué hay de nuevo** sale de la pestaña `Whats new` de la hoja.
- El calendario (semana o mes) tiene fichas de persona. Sin clases y medio día salen de la pestaña `Calendar`. Los pendientes con fecha van punteados. Lo no cerrado lleva ⚠️.
- Las calificaciones salen de la pestaña `Kids`. No se copian al marco.
- Los quehaceres van al final de la página, después de Calificaciones. Se agrupan por persona. La ficha de arriba elige a quién ves. En la página son de solo lectura: se marcan en el marco.
- El clima va en grados Celsius, con viento y siete días. Primero Open-Meteo. Si falla, api.weather.gov. La ubicación sale de la config.

## Caché de la página

Para que la primera abertura no se quede en «Cargando»:

- Las lecturas de Skylight van juntas, en paralelo (`skylightBatch_`).
- `doGet` embebe el último caché del día (`boot`) para pintar al instante, y la página refresca enseguida.
- La escuela se guarda 5 minutos (300 segundos).
- Skylight fresco, 90 segundos. El último bueno, 30 minutos.
- El clima, 30 minutos. Si las dos fuentes fallan, se muestra el último bueno (hasta 12 horas) marcado como viejo.
- Si una llamada tarda más de 25 segundos, la página suelta el aviso y ofrece Reintentar.
- El activador `calentarCaches`, cada 10 minutos, mantiene esos cachés llenos.

## La mañana, en corto

A la hora de lectura el asistente lee iCloud, el marco, la hoja, el correo del operador (solo boletines, trabajos faltantes y la factura de colegiatura) y, si está encendido, ClassDojo en solo lectura. Los avisos de ClassDojo se asignan al niño o la niña de esa clase; un aviso de toda la escuela sin coincidencia se deja sin asignar. Solo entra lo nuevo, y lo que ya pasó no se agrega. Aplica la tabla de arriba. No envía todavía.

A la hora del resumen arma el mensaje de [prompts/daily-summary-template.es.md](prompts/daily-summary-template.es.md) y lo manda al grupo por el bot. El detalle operativo está en [routines/daily-chain.md](routines/daily-chain.md).
