# La página

Es lo que la familia abre en el teléfono. Lee el marco en vivo y el caché escolar de la hoja. No reorganiza el calendario: eso lo hace el asistente, con las reglas de [../LOGICA.md](../LOGICA.md).

Puedes abrir `index.html` en el navegador para ver la cáscara. Sin el servidor, las secciones se quedan cargando. El pie de una página ya desplegada dice `página v23 · servidor v23`. Si los números no coinciden, falta publicar una versión nueva.

## Qué se ve

El filtro de arriba (Todos, Familia, cada persona) manda sobre el resto. Familia esconde a quien en la config tiene `role: child`.

- **Hoy.** Clima en °C, con viento y siete días. Qué llevar (hoy, mañana y pendientes con fecha). Vence en 3 días. Choques de horario a 7 días, misma persona. Missing Work por niño. Es el mismo recorte que el resumen de la mañana.
- **Tarjetas.** Pendientes abiertos, Trabajos faltantes, Próximo evento. Se tocan y se abre la lista.
- **Qué hay de nuevo.** Pestaña `Whats new`.
- **Calendario.** Semana o mes. Sin clases y medio día. Pendientes con fecha en punteado ★. ⚠️ si no está cerrado. Otros meses piden `obtenerEventos`.
- **Pendientes y Missing Work.** Se crean y se cierran en vivo. La fecha queda como `📅 3 dic · Texto`.
- **Calificaciones.** Solo aquí, desde la pestaña `Kids`. No van al marco.
- **Quehaceres.** Al final de la página, después de Calificaciones. Por persona, con la ficha de filtro como selector. Hecho, pendiente, atrasado, hora, recurrencia, puntos si los hay, progreso. Solo lectura: se marcan en el marco.

Si faltan las credenciales de Skylight, la escuela sigue cargando y el marco dice «Falta conectar Skylight». El formulario «Conectar Skylight» se ve si faltan, o con `?setup=1`, y solo para el dueño (`apps_script.owner_email`, o la cuenta que desplegó).

## Cómo montarla

El paso a paso, incluido el activador de 10 minutos y «Administrar implementaciones, Versión nueva», está en [../SETUP_AGENT.md](../SETUP_AGENT.md). En corto:

1. Pega `Code.gs`, crea `Skylight.gs`, crea el HTML `index`. Manifiesto: `appsscript.json`. Ejecutar como el usuario que entra. Acceso inicial: solo el dueño.
2. `autorizarPermisos`, luego `instalarConfig` con la config ya rellena, sin secretos.
3. Activador de reloj: `calentarCaches`, cada 10 minutos.
4. Despliega. Cada cambio de código es una versión nueva de la misma implementación, no una URL distinta.
5. El dueño guarda Skylight en el formulario. `diagnosticoPagina` en el editor comprueba los tiempos. No imprime contraseñas.

Propiedades que escribe `instalarConfig`: `TIMEZONE`, `WEATHER_LAT`, `WEATHER_LON`, `WEATHER_PLACE`, `SCHOOL_SHEET_ID`, `SKYLIGHT_FRAME_ID`, `SKYLIGHT_EMAIL`, `SCRIPT_OWNER_EMAIL`, `PAGE_KEY`, `FAMILY_EMAILS`, `FAMILY_MEMBERS`, `TODO_LIST_LABEL`, `MISSING_LIST_PREFIX`, `PAGE_TITLE`, `FAMILY_NAME`.

`PAGE_KEY` obliga a abrir con `?k=`. `FAMILY_EMAILS` es una lista separada por comas. Si Google no dice qué cuenta entró, deja la lista vacía y usa la clave.

La contraseña y el token de Skylight los guarda el propio script. No van en git.

## Caché

Lecturas de Skylight en paralelo, datos embebidos en la primera respuesta, escuela 5 minutos, reintento en la página a los 25 segundos. El activador de 10 minutos existe para que la primera visita no espere el marco en frío. Si se queda en «Cargando», [../PROBLEMAS.md](../PROBLEMAS.md).

## Probar las reglas de la hoja de ejemplo

`node logic.test.mjs`

Eso no llama a Skylight. Revisa el ayudante de fechas en texto y que esta carpeta no traiga datos personales.
