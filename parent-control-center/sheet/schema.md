# La hoja escolar

Español primero. The English names of the tabs are in the tables.

Título sugerido: `<FAMILY_NAME> — Centro familiar`.

La hoja no es el calendario. El calendario de iCloud es la fuente de verdad de los eventos. Esta hoja es el caché que la página lee para notas, faltantes, novedades y días sin clase. Un cambio de datos no pide un despliegue nuevo. Solo se vuelve a desplegar la página cuando cambia su código. Si la URL cambia, se actualiza `apps_script.page_url`.

Pestañas que lee `loadSchoolCache_` en `apps-script/Code.gs`. El ejemplo ficticio (Kid A, Kid B) está en `school-cache.sample.csv`.

| Pestaña | Columnas, por posición |
|---|---|
| `Kids` | 1 nombre o encabezado, 2 materia, 3 nota, 4 acción. «next event» en la materia no es una nota |
| `Today & this week` | Al llegar a `KIDS MISSING WORK` o `TRABAJO FALTANTE`, las filas siguientes son faltantes: 2 entrega, 3 quién, 4 qué, 5 notas, hasta la próxima sección |
| `Whats new` | 1 fecha, 2 texto. La página muestra las últimas 12 |
| `Calendar` | 1 día o rango con guion, 3 título. «no school», «sin clases», «break» o «vacaciones» = sin clases. «half day», «medio día» o «salida temprano» = medio día |

## Lo que esta hoja ya no manda

Las secciones de más abajo describen el cuaderno de ejemplo del kit (casillas, claves, «no restaurar»). Siguen sirviendo si la familia anota ahí un borrador. La página en vivo no las usa para los pendientes ni para los eventos: eso está en el marco y en iCloud. No las trates como una segunda agenda.

Compártela solo con las cuentas de la familia. Quien marca casillas necesita edición.

No hay pestaña de buzón, de pagos personales ni de suscripciones.

## Fechas: texto plano

Todas las fechas se escriben como texto, nunca como valor de fecha de la hoja.

Bien: `12 ene`, `Jan 12`, `5 ene 2027`.
Mal: una fecha nativa, aunque se vea parecida. En la página ese valor puede mostrarse **un día antes**.

El código pone formato de texto plano en esas columnas antes de escribir, y escribe una cadena. Si al leer encuentra una fecha nativa, no la "corrige" restando un día: avisa para reescribirla.

No se adivina el día de la semana. Si hace falta, se calcula a partir de una fecha ya validada (día, mes y año).

Si el año no va escrito, se entiende el año en curso de la zona de la hoja. No se pasa solo al año siguiente. Si la fuente trae un enero del año que viene y hoy es diciembre, el bot escribe el año: `5 ene 2027`.

`Pronto` / `Soon` se usa cuando no hay fecha, siempre igual, para que la clave no cambie.

`mar` solo, sin día, no se interpreta: puede ser marzo o martes. Se escribe `3 mar` o `martes`.

## Casillas

La columna Hecho es una casilla de verdad. Una actualización **no la desmarca** y **no duplica** la fila.

Todavía no hay un id estable de fila. Se empareja por la clave. Si quien + qué coinciden en una sola fila y solo cambió la fecha, se corrige la fecha en esa fila y se conserva la casilla. Si hay dos filas parecidas, no se elige en silencio: se deja constancia y se marca `[sin confirmar]`.

Borrar desde la página quita la fila, y la mañana puede volver a crearla si la fuente sigue vigente.

«Quitar y no restaurar» la borra y anota la clave en `No restaurar`. El refresco no la revive. El correo original puede quedarse en la bandeja.

## Claves

| Fila | Clave |
|---|---|
| Acción en Para ustedes | Entrega + Quién + Qué hay que hacer |
| Trabajo faltante | Entrega + Quién + Qué hay que hacer |
| Evento | Fecha + Quién + Título + Hora |
| Quehacer | Entrega o día + Quién + Quehacer |

La hora entra en la clave del evento a propósito. Si dos fuentes dan dos horas, las dos filas pueden existir y las dos llevan `[sin confirmar]`. Una clave sin hora se comería el conflicto.

Mayúsculas, acentos y espacios de más no crean otra clave.

## Atrasado

Una acción o un quehacer abierto, con fecha ya pasada, se muestra en **Atrasado**, arriba de la página, y no se repite en Para ustedes. No hace falta una sección guardada en la hoja: la página lo calcula.

`Pronto` no se vuelve atrasado por sí solo. Un quehacer `diaria` tampoco: cada día empieza de nuevo. Uno `semanal` con un día de la semana (la semana empieza en domingo, salvo `{{WEEK_START}}`) queda atrasado si ese día de esta semana ya pasó y sigue sin marcar.

El trabajo faltante no se muda de su sección. Se ordena del más antiguo al más nuevo, y el primero con fecha se señala. No se recategoriza una tarea «Válida» como «Faltante».

## Qué hay de nuevo

Columnas: `Fecha | Qué cambió`. Cada mañana se **reemplazan** las filas de datos y se **conserva** el encabezado. Lista plana, sin casillas.

## Calendario frente a acciones

Un evento que pide preparación (cumpleaños, fiesta, acto escolar, viaje) es una fila de calendario:

- Fecha en texto.
- Quién: `Familia` o el hijo.
- Detalle: `Calendario: <título>, <hora>. <pregunta de preparación>`.

La pregunta vive en el evento, no como acción suelta. Un evento no es una acción.

Las acciones y los quehaceres con fecha también se proyectan en el calendario ese día (`Origen`: `accion` o `quehacer`). `Pronto` y los días sueltos no se proyectan como fecha.

Se borran los eventos `Familia` ya pasados. No se borra lo que no se puede leer como fecha, ni las proyecciones de acciones (esas se renuevan con lo que sigue abierto).

Citas personales que la casa no quiere en el centro no se copian.

## Pestañas

| ES | EN | Contenido |
|---|---|---|
| Hoy y esta semana | Today & this week | Para ustedes + Trabajo faltante |
| Calendario | Calendar | Eventos, y la proyección de acciones y quehaceres |
| Niños | Kids | Ficha, y el resumen del informe más nuevo |
| Qué hay de nuevo | What's new | Cambios de esta mañana |
| Quehaceres y recompensas | Chores & rewards | Quehaceres |
| Catálogo de recompensas | Rewards catalog | Opcional. Los puntos empiezan apagados |
| Movimientos de puntos | Points ledger | Ganancias y canjes |
| Seguridad | Safety | Contactos, planes, acuerdos, check-in. Visible para la familia |
| Ajustes | Settings | Idioma, semana, puntos, ubicación, candado de la cadena |
| No restaurar | Do not restore | Claves que la mañana no revive |

Ajustes y No restaurar no se pintan como secciones de la página. No son un portal privado: evitan que la página se llene de estatus técnico, y cumplen la regla de olvidar.

### Hoy y esta semana

`Hecho | Entrega | Quién | Qué hay que hacer | Notas | Sección`

Sección: `Para ustedes` o `Trabajo faltante`.

Cada pendiente que salga de un boletín docente es su propia fila en Para ustedes (enviar, comprar, llenar, terminar un reto). Quién es el hijo de ese docente, o `Familia` si es de todos. Entrega es la del boletín, o `Pronto`.

### Calendario

`Fecha | Quién | Título | Detalle | Hora | Origen`

Origen: `evento`, `accion` o `quehacer`.

### Niños

`Nombre | Grado | Docente | Sigue calificaciones | Color | Escuela | Informe | Estado del enlace | Resumen de notas | Notas`

Si no hay grado, docente o nota: `no consta en el expediente`. Un hijo sin boletín se sigue por eventos y pendientes, y el resumen de notas queda en esa frase aunque alguien haya tecleado un número.

El informe más nuevo **reemplaza** `Resumen de notas`, `Informe` y `Estado del enlace`. No se vuelve a un informe viejo.

Estado del enlace: `vigente`, `caducado` o `no aplica`. Si caducó (en plataformas tipo FACTS/RenWeb, el plazo de fábrica es 14 días, configurable), se conservan las cifras guardadas y se dice que el enlace caducó. No se adivina alrededor del enlace muerto.

Colores de ejemplo, cambiables: `#3B82F6`, `#8B5CF6`, `#22C55E`, `#F97316`, y `#0D9488` para Familia.

### Quehaceres

`Hecho | Entrega o día | Quién | Quehacer | Puntos | Recurrencia | Notas`

Recurrencia: `ninguna`, `diaria`, `semanal`.

### Catálogo y movimientos

Catálogo: `Recompensa | Costo en puntos | Requiere adulto | Notas`.

Movimientos: `Fecha | Quién | Puntos | Motivo | Tipo | Estado`.

Tipo: `ganado` o `canjeado`. Estado: `confirmado` o `pendiente`.

Anotar puntos es un toque de la familia, una vez por quehacer, cuando ya está marcado. El canje queda pendiente hasta que un adulto confirma. El bot no entrega la recompensa solo. Un canje pendiente aparta los puntos.

### Seguridad

`Tipo | Detalle | Quién | Visible para | Vigente hasta | Notas`

Tipo: `contacto`, `recogida`, `acuerdo`, `check-in`, `plan`.

Un check-in es una frase («Ya llegué», «Ya me recogieron») y una hora en texto. No es una coordenada. La ubicación en vivo, en Ajustes, nace en `no`.

### Ajustes

| Clave | Valor de fábrica |
|---|---|
| nombre_familia | `{{FAMILY_NAME}}` |
| idioma | `es` |
| semana_empieza | `domingo` |
| puntos | `no` |
| ubicacion_en_vivo | `no` |
| color_familia | `#0D9488` |
| cadena_estado | `libre` |
| cadena_inicio | vacío |

`cadena_estado` vale `libre` o `en_curso`. `cadena_inicio` es texto, por ejemplo `30 nov 2026 06:00`. Si lleva más de 90 minutos en curso, está stale: no está libre, y no se limpia en silencio. La página no muestra esta fila.

## Marcadores en el texto

- `[sin confirmar]` / `[unconfirmed]` cuando dos fuentes no coinciden. Se muestran las dos.
- `[inferido]` / `[inferred]` cuando una fecha o una cifra no venía impresa.

## Funciones que escriben con estas reglas

En Apps Script, para no pisar casillas a mano:

- `registrarAccionDesdeBot`
- `registrarTrabajoFaltanteDesdeBot`
- `registrarEventoDesdeBot`
- `registrarQuehacerDesdeBot`
- `actualizarFichaDesdeBot` (el informe nuevo reemplaza la ficha; lo que no mandes, no se borra)
- `reemplazarQueHayDeNuevo`
- `podarEventosFamiliaPasados`
- `proyectarAbiertosEnCalendario`
- `revisarBloqueos`, `marcarCadenaEnCurso`, `marcarCadenaLibre`

Si el bot escribe celdas por el conector de Sheets, sigue este mismo contrato. La columna Hecho de una fila existente no se toca.

El menú **Centro familiar** de la hoja prepara las pestañas y, si están vacías, puede cargar `sample-sheet.csv` en forma de filas de ejemplo. Esas filas son marcadores. Se borran cuando entra la vida real.
