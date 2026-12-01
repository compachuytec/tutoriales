# Cuando algo no cuadra

## El marco va detrás de iCloud

Skylight copia el calendario de iCloud a su propio ritmo. Un evento creado por CalDAV puede tardar horas en verse. Si está en iCloud y no en el marco, no crees un duplicado nativo. Dilo en el resumen («aún no llega al marco») y vuelve a mirar en la siguiente pasada. Cuando aparezcan los dos, borra el nativo y deja la copia de iCloud.

Al llegar, esa copia a veces queda asignada a toda la familia. En cuanto se vea, reasigna la categoría de la persona que corresponde. No la dejes en todas.

## Una serie se queda sin el día de hoy

Editaste la serie y moviste `DTSTART` a mañana, o recreaste el evento empezando «hoy» a una hora que ya no incluye la ocurrencia de esta mañana. La ocurrencia de hoy desaparece.

Corrige la serie completa y devuelve `DTSTART` al inicio original (un día anterior o igual a hoy). Compruébalo con `series_includes_today` en `icloud/caldav_client.py` antes de guardar. No arregles el hueco creando un evento suelto de un solo día si la serie sigue viva: al rato tendrás dos.

## La página se queda en «Cargando» o se vence el tiempo

La página espera 25 segundos y luego muestra un error con Reintentar. Revisa, en este orden:

1. El pie de la página. Tiene que decir `página v23 · servidor v23` (el mismo número en los dos). Si el servidor dice «¿viejo?» o un número distinto, el despliegue no tomó el código nuevo: Implementar, Administrar implementaciones, editar, Versión nueva.
2. En el editor, ejecuta `diagnosticoPagina`. El registro dice cuánto tardó Skylight, el clima y la escuela, sin imprimir contraseñas.
3. Falta `SKYLIGHT_FRAME_ID`, la ubicación del clima, o `SCHOOL_SHEET_ID`: la sección correspondiente lo dice en claro. Rellena la config y corre `instalarConfig`. No edites el código.
4. El activador `calentarCaches` cada 10 minutos no está, o la cuenta que lo creó no autorizó `autorizarPermisos`. Sin ese activador la primera visita del día espera a Skylight en vivo y es fácil que se venza.
5. El marco responde 401: la sesión caducó. El dueño vuelve a entrar con `?setup=1`. El script no escribe la contraseña en el registro.

## El bot pide QR otra vez

`/status` devuelve `qr` cuando no hay sesión, o `logged_out` cuando WhatsApp cerró el vínculo.

- `qr`: no mandes el resumen. Avisa al operador por el canal de `whatsapp.alert_recipient` (o en el chat, si el bot no puede). La persona abre WhatsApp, Dispositivos vinculados, Vincular, y escanea el QR de `http://127.0.0.1:3000/` o el `qr.png` que regenera `qr.sh`.
- `logged_out`: para el bot, borra la carpeta `auth/` (solo en esa máquina) y vuelve a vincular.
- El teléfono apagado o sin datos unos 14 días desvincula la sesión. No es un fallo del resumen: hay que escanear de nuevo.
- Esta librería no es la API oficial. WhatsApp puede cerrar la sesión. El resumen no se afirma como enviado si `/status` no estaba en `connected` o si el POST no respondió bien.

## El bot entra en bucle con 405

El registro repite `405` o `client_too_old` y vuelve a conectar cada pocos segundos. La versión de WhatsApp Web que trae empaquetada Baileys 7.0.0-rc quedó vieja. WhatsApp la rechaza y el cliente reintenta sin cambiarla.

El arranque de `server.js` pide primero `fetchLatestWaWebVersion()` y le pasa esa versión a `makeWASocket`. Si esa consulta no trae una versión vigente (`isLatest`), prueba `fetchLatestBaileysVersion()`. La versión empaquetada, cuando `isLatest` es falso, no se usa: es la que causa el 405.

Antes de probar el cambio, copia la carpeta `auth/` a un respaldo local (`auth.backup/`). `start.sh` hace esa copia una vez si el respaldo no existe. No se sube a git. Con la sesión ya vinculada no hace falta escanear el QR otra vez: el arreglo es la versión, no un vínculo nuevo. Si el estado pasa a `logged_out`, ahí sí se vuelve a escanear, como en la sección anterior.

## Skylight MCP no ve la contraseña

`skylight-mcp` lee dotenv en el directorio desde el que lo arrancan. Si `npx` se lanza desde otra carpeta, no ve el `.env` de este proyecto y la contraseña falta.

Usa `skylight-mcp/run.sh`. Entra en su carpeta. Si `SKYLIGHT_PASSWORD` está vacía y ahí hay `.env`, lo carga. Si quien lo llama está en otro directorio que ya tiene `.env`, y aquí no hay, crea un enlace simbólico hacia ese archivo. El archivo va con `chmod 600`. No lo subas. La contraseña de la página, la del formulario, es otra: esta es solo la del conector.

## Acentos rotos al pegar en Apps Script

El editor a veces guarda el pegado con la codificación equivocada. Se nota en «miércoles», en «📅» o en los nombres de sección.

Súbelos como archivo (UTF-8) en lugar de pegar, o después de pegar busca en `Code.gs` la palabra `miércoles` y en `index.html` el carácter `📅`. Si ves `miÃ©rcoles` o un cuadro, el archivo se corrompió: vuelve a subirlo en UTF-8 y publica una versión nueva. No «arregles» los textos a mano en el código de la página: la fuente es esta carpeta.
