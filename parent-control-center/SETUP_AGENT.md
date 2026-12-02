# Montaje, para el asistente

Hazlo en este orden. Después de cada bloque, un reporte corto: qué quedó y qué falta. No edites `Code.gs`, `Skylight.gs`, `index.html`, `server.js`, `caldav_client.py` ni `classdojo_reader.py`. Si falta un dato, va en `config.yaml` o en una propiedad del script.

La lógica de cada mañana está en [LOGICA.md](LOGICA.md). Los atascos, en [PROBLEMAS.md](PROBLEMAS.md). El dibujo y la seguridad, en [ARQUITECTURA.md](ARQUITECTURA.md).

## 1. Pregunta una sola vez

Si el hueco ya está relleno en `config.yaml`, no lo preguntes. Si no:

- Cómo se llama la familia, cada adulto y cada niño. Quién opera el asistente (un adulto). En los ejemplos de esta carpeta los niños se llaman Kid A y Kid B: pide los nombres reales y guárdalos solo en `config.yaml`.
- Papel de cada uno: adulto o niño. Grado de cada niño, si se siguen calificaciones, color si quieren uno.
- Escuela, plataforma (FACTS/RenWeb, PowerSchool, Google Classroom u otra) y el correo de cada docente. El correo del docente no se usa para escribirle sin un visto bueno.
- Qué conectores hay que conectar: Skylight, Google (Gmail, Drive, Hojas), iCloud CalDAV, WhatsApp, ClassDojo. Si uno no va, déjalo en `false` en `connectors` y no lo inventes.
- Si ClassDojo va: el correo del padre o la madre (`classdojo.email` / `<CLASSDOJO_EMAIL>`), el niño o la niña por cada clase o docente (`class_child_map`) y un `default_child` si hace falta. La contraseña la exporta la persona a `CLASSDOJO_PASSWORD`. No la pegues en `config.yaml` ni en `classdojo/config.json` que se vaya a subir.
- Id del marco Skylight y el correo con el que el marco inicia sesión. La contraseña no se pide en el chat: el dueño la escribe en la página.
- Apple ID del calendario, nombre del calendario compartido con el marco, y la URL CalDAV de ese calendario si la prueba de conexión la enseña en la lista de nombres y hace falta desambiguar. La contraseña de app la crea la persona en su Apple ID y la exporta ella a `ICLOUD_APP_PASSWORD`. No la pegues en `config.yaml`.
- Nombre del grupo de WhatsApp. El id se copia después de `/groups`, no se adivina.
- Lugar del clima (un nombre corto) y sus coordenadas. Zona horaria IANA de la casa.
- Hora de lectura y hora del resumen. Fábrica: 06:00 y 06:30. Si dicen «usa las de fábrica», deja esas.
- Correo del dueño del script, y si quieren una clave de página (`PAGE_KEY`) y una lista de cuentas (`FAMILY_EMAILS`).

## 2. Dónde se anota cada respuesta

Un solo archivo: `config.yaml`, copiado de `config.example.yaml`.

| Pregunta | Clave |
|---|---|
| Familia | `family.name` |
| Zona | `family.timezone` y `icloud.timezone` (las dos iguales) |
| Idioma, inicio de semana | `family.language`, `family.week_start` |
| Clima | `family.location.label`, `latitude`, `longitude` |
| Personas | `family.members` (`id`, `name`, `role`, `rank`, `operator`, `email`, y en niños `grade`, `teacher`, `teacher_email`, `school`, `color`) |
| Escuela | `school.name`, `school.platform`, `school.sheet_id` |
| Marco | `skylight.frame_id`, `skylight.email` |
| Nombres de listas | `skylight.todo_list_label`, `skylight.missing_work_prefix`, `skylight.missing_work_chore` (fábrica ya puesta) |
| iCloud | `icloud.apple_id`, `icloud.calendar_name`, `icloud.calendar_url`, `icloud.caldav_url` |
| Página | `apps_script.owner_email`, `page_url`, `page_key`, `family_emails`, `title` |
| WhatsApp | `whatsapp.group_name`, `group_id`, `alert_recipient`, `host`, `port` |
| Horas | `summary.read_time`, `summary.send_time` |
| Conectores | `connectors.*` |

La página no lee el yaml. Cuando el yaml ya no tiene marcadores `<...>`, corre en el editor de Apps Script `instalarConfig` con el mismo objeto (sin campos de contraseña). Esa función escribe solo las claves de la página y se salta los huecos. La contraseña de Skylight no entra por ahí.

## 3. Skylight

Hace falta un marco y acceso a su API (la misma que usa el cliente de `Skylight.gs`, o el conector MCP si el asistente lo tiene).

1. En la app del marco, liga el calendario de iCloud de `icloud.calendar_name`. No pidas la contraseña del marco en el chat.
2. Crea una categoría por persona de `family.members`, con el mismo `name`, y márcala para el cuadro de quehaceres. Una por miembro, adultos incluidos.
3. Crea la lista de pendientes con el nombre `skylight.todo_list_label` (fábrica `To-Do List`, tipo to_do).
4. Por cada niño, crea la lista `Missing Work ` + su nombre (el prefijo es `skylight.missing_work_prefix`, con el espacio). Ejemplo de forma, no de una persona real: `Missing Work Kid A`.
5. Por cada niño, crea el quehacer diario `skylight.missing_work_chore` (fábrica «Terminar mi Missing Work») en su categoría.
6. Anota `skylight.frame_id`. No lo dejes en el código.

Verificación: con las propiedades ya cargadas, `diagnosticoPagina` lista personas, quehaceres y listas sin error. Los nombres coinciden con `family.members`.

## 4. iCloud CalDAV

El calendario se comparte al marco. El ayudante es `icloud/caldav_client.py`.

1. La persona crea una contraseña de app en account.apple.com, Sign-In and Security, App-Specific Passwords. Tiene la forma `xxxx-xxxx-xxxx-xxxx`. La deja en el entorno: `ICLOUD_APP_PASSWORD`. No uses la contraseña normal de Apple. Si esa contraseña de la cuenta cambia, las de app se revocan y hay que crear otra. El cliente no la imprime.
2. En esta carpeta: `python3 -m venv icloud/.venv`, activa, `pip install -r icloud/requirements.txt`.
3. `ICLOUD_APP_PASSWORD` en el entorno, y `python icloud/caldav_client.py`. Tiene que imprimir `connection: OK` y `family_calendar: OK`. No imprime el Apple ID ni la URL.
4. A partir de ahí el asistente importa `create_event`, `update_event`, `delete_event` y `list_events`. Al editar una serie, llama `series_includes_today` antes de guardar. Ver [LOGICA.md](LOGICA.md).

Verificación: un evento de prueba, con un título obvio tipo «Prueba PCC», aparece en iCloud y, cuando el marco alcanza a copiarlo, en Skylight. Puede tardar horas. Si llega asignado a toda la familia, reasigna la categoría correcta y luego bórralo. Si el marco tarda, no crees un nativo: es el desfase de [PROBLEMAS.md](PROBLEMAS.md).

Para el conector MCP del asistente, si hace falta, sigue [skylight-mcp/README.md](skylight-mcp/README.md). La contraseña va en `.env` con `chmod 600`, y se arranca con `run.sh`. No es la misma casilla que el formulario de la página.

## 5. Google: hoja y página

Hace falta una cuenta de Google. La página se ejecuta como el usuario que entra. Cada persona que la abre autoriza una vez. El activador de caché corre con la cuenta que lo crea, y esa cuenta tiene que poder abrir la hoja.

1. Crea una hoja en blanco. Zona horaria del archivo: la de `family.timezone`. Compártela con las cuentas de la familia. El id va en `school.sheet_id`.
2. Pestañas que la página lee, por posición de columna (hay un ejemplo ficticio en `sheet/school-cache.sample.csv`):
   - `Kids`: nombre (o «Kid A — 3rd grade Ms. Example»), materia, nota, acción. Una fila «next event» en la materia guarda el próximo evento y no es una nota.
   - `Today & this week`: al llegar a una fila `KIDS MISSING WORK` o `TRABAJO FALTANTE`, las filas siguientes son faltantes (entrega, quién, qué, notas) hasta la próxima sección.
   - `Whats new`: fecha y texto. La página enseña las últimas 12.
   - `Calendar`: la tercera columna es el título. Si dice no school, sin clases, break o vacaciones, el día es sin clases. Si dice half day, medio día o salida temprano, es medio día. La primera columna puede ser un día o un rango separado por un guion.
3. Las fechas de esa hoja van en texto (`3 dic`, `Dec 5`), nunca como fecha nativa: la página puede mostrar el día anterior. Detalle en [sheet/schema.md](sheet/schema.md).
4. Apps Script, proyecto nuevo. Pega `apps-script/Code.gs`. Crea `Skylight.gs` y pega ese archivo. Crea un HTML llamado `index` y pega `index.html`. Si ves el manifiesto, sustituye `appsscript.json`. El manifiesto trae `Etc/UTC` a propósito: la zona que manda es la propiedad `TIMEZONE`.
5. Guarda en UTF-8. Si al pegar se rompen los acentos, sigue [PROBLEMAS.md](PROBLEMAS.md).
6. Ejecuta `autorizarPermisos` y acepta los permisos (hoja, salidas a la red, correo de la cuenta para saber quién entra).
7. Ejecuta `instalarConfig` con el objeto de la config, sin secretos.
8. Activadores: añade `calentarCaches`, por tiempo, temporizador de minutos, cada 10 minutos.
9. Implementar. La primera vez, implementación nueva, aplicación web. Ejecutar como: usuario que accede a la aplicación web. Quién tiene acceso: solo yo, para probar. Para la familia, la opción más estrecha que igual los deje entrar.
10. Cada cambio de código: Implementar, Administrar implementaciones, el lápiz, Versión, Nueva versión, Implementar. No crees otra implementación si quieres conservar la URL. Guarda esa URL en `apps_script.page_url`.
11. El dueño abre la URL con `?setup=1` y escribe el correo y la contraseña de Skylight en el formulario. El servidor prueba el acceso y no devuelve la contraseña.

Verificación: el pie dice `página v23 · servidor v23`. `diagnosticoPagina` en el registro no muestra error de credenciales. El orden de la página es Hoy, las tarjetas, Qué hay de nuevo, el calendario, los pendientes, Missing Work, las calificaciones y, al final, los quehaceres. El clima (Celsius, viento, siete días) carga. Si el servidor no coincide con la página, la versión nueva no quedó publicada.

Gmail y Drive no los usa la página. Los usa el asistente en la lectura de la mañana: Gmail solo para boletines, faltantes y la factura; Drive si el boletín llega como archivo. No armes un portal de bandeja.

## 6. ClassDojo

Si `connectors.classdojo` es falso, salta este bloque.

1. En `classdojo/`: `python3 -m venv .venv`, actívalo, `pip install -r requirements.txt`.
2. Copia `config.example.json` a `config.json` (está en `.gitignore`) y rellena el correo, la zona, `default_child` y `class_child_map`. También puedes dejar el correo en `config.yaml` (`classdojo.email`) o en `CLASSDOJO_EMAIL`.
3. La contraseña solo en `CLASSDOJO_PASSWORD`. No la imprimas.
4. Prueba: `python3 classdojo_reader.py --days 1 --no-download --no-state`. Si el proceso sale con código 2, ClassDojo bloqueó el inicio de sesión o pide un código: la persona lo completa en el navegador y se reintenta. No se dan likes ni se responde desde aquí.

El detalle está en [classdojo/README.md](classdojo/README.md).

## 7. WhatsApp

Hace falta Node.js 18 o más reciente (si `npm install` pide una mayor, usa 20), un teléfono para el QR y un grupo.

1. En `whatsapp-bot/`: `npm install`.
2. `./start.sh`. Escucha en `127.0.0.1:3000`. La clave queda en `apikey.txt` con modo 600 y no se imprime. No la leas en voz alta en un registro que se vaya a guardar.
3. En el teléfono: WhatsApp, Ajustes, Dispositivos vinculados, Vincular un dispositivo. Escanea el QR de la terminal, de `http://127.0.0.1:3000/` o de `qr.png` (`./qr.sh` lo regenera). `qr.png` no se sube.
4. `curl -s http://127.0.0.1:3000/status` tiene que decir `connected`. Si dice `qr`, no envíes nada.
5. `GET /groups?apikey=...` devuelve id y nombre. Copia el id del grupo cuyo nombre es `whatsapp.group_name` a `whatsapp.group_id`.
6. Prueba un POST al grupo con un texto tipo «Prueba PCC» y bórralo del chat si estorba. Rutas de envío (aceptan GET o POST, query o JSON):
   - `/send.php` con `recipient`, `apikey`, `text` (estilo TextMeBot).
   - `/whatsapp.php` con `phone`, `apikey`, `text` (estilo CallMeBot).
   - `/send` igual, cómodo para JSON.
   - Imagen: `file` con una URL. PDF: `document` con una URL y `filename` opcional.
7. `./stop.sh` lo detiene. `./start.sh` no duplica el proceso si el pid sigue vivo.
8. Opcional: `WEBHOOK_URL` recibe los mensajes entrantes. `MIN_DELAY_MS` (fábrica 1500) separa los envíos. `PORT` fábrica 3000.

El teléfono no puede estar apagado semanas: a unos 14 días sin conexión, WhatsApp desvincula la sesión. La librería es no oficial. Detalle en [whatsapp-bot/README.md](whatsapp-bot/README.md) y en [ARQUITECTURA.md](ARQUITECTURA.md).

Verificación: `/status` es `connected`, `/groups` muestra el grupo, un envío de prueba llega.

## 8. Las dos rutinas

Créalas en el asistente, en `family.timezone`. No añadas una tercera. El texto para pegar está en [routines/daily-chain.md](routines/daily-chain.md). La plantilla del mensaje, en [prompts/daily-summary-template.es.md](prompts/daily-summary-template.es.md).

- Lectura (`summary.read_time`, fábrica 06:00): lee, ordena, no envía. Si ClassDojo está encendido, esa pasada es de solo lectura: solo lo nuevo, asignado al niño o la niña de esa clase, sin agregar lo que ya pasó. La primera vez se revisan cuatro semanas.
- Resumen (`summary.send_time`, fábrica 06:30): texto corto, por niño, como la plantilla. Si el bot está caído, `./start.sh`. Si `/status` es `qr` o no está `connected`, no envíes y avisa a `whatsapp.alert_recipient` o al operador. Si está conectado, POST a `/send.php` con el `group_id`. Si el POST falla, no digas que salió: entrega el texto en el chat del operador.

## 9. Lista final

- [ ] `config.yaml` relleno, sin marcadores `<...>`, y no está en git.
- [ ] `instalarConfig` hecho. `diagnosticoPagina` sin error.
- [ ] Categorías, `To-Do List`, listas `Missing Work <niño>` y el quehacer diario existen en el marco.
- [ ] Calendario iCloud compartido al marco. `caldav_client.py` imprime `family_calendar: OK`. El evento de prueba se borró.
- [ ] Hoja con las cuatro pestañas, fechas en texto, id en la config.
- [ ] Página desplegada como el usuario que entra. Activador de 10 minutos. Pie `página v23 · servidor v23`.
- [ ] Formulario de Skylight guardado por el dueño. La contraseña no está en el yaml ni en el chat.
- [ ] Bot en `127.0.0.1`, `/status` connected, grupo anotado, envío de prueba hecho.
- [ ] Dos rutinas, 06:00 y 06:30 (o las horas que eligieron), con la plantilla del resumen. Si ClassDojo está encendido, la de la mañana lo lee en solo lectura.
- [ ] Si ClassDojo va: `classdojo_reader.py --days 1 --no-download --no-state` responde, `CLASSDOJO_PASSWORD` no está en git, y `classdojo/config.json`, `state.json` y `attachments/` tampoco.
- [ ] `ICLOUD_APP_PASSWORD`, `CLASSDOJO_PASSWORD`, `apikey.txt`, `auth/` y `skylight-mcp/.env` fuera de git.
