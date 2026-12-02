# Centro de control familiar

Un kit abierto de Compa ChuyTec. Tecnología sin complicarte.

Una familia lo copia, se lo entrega a un asistente y responde unas preguntas. El asistente no reescribe el código: llena `config.yaml` y conecta las piezas. La página, el marco y el resumen de la mañana quedan de toda la casa.

Cuatro piezas:

1. Un marco Skylight, ligado al calendario de iCloud.
2. Ese calendario de iCloud, que es la fuente de verdad de los eventos.
3. Una página de Google Apps Script para el teléfono.
4. Un bot de WhatsApp en la propia máquina, que manda el resumen al grupo.
5. Opcional: un lector de solo lectura del feed de ClassDojo, para los avisos del aula.

Los datos de tu casa no viven aquí. Aquí hay marcadores (`<CHILD_1>`, `<SKYLIGHT_FRAME_ID>`) y ejemplos ficticios (Kid A, Kid B). La licencia es la MIT del repositorio.

Si vas a montarlo con un asistente, el archivo que tiene que leer es [AGENTS.md](AGENTS.md) y, detrás, [SETUP_AGENT.md](SETUP_AGENT.md).

## Empieza aquí (persona)

1. Copia esta carpeta. Copia `config.example.yaml` a `config.yaml`. No subas `config.yaml`.
2. Crea un asistente y pega `prompts/system-prompt.es.md`. Dile que siga `AGENTS.md`. Responde las preguntas en un solo mensaje. Las contraseñas no se pegan en el chat: la de Skylight va en el formulario de la página, la de Apple en `ICLOUD_APP_PASSWORD`, la del bot se queda en `apikey.txt`.
3. En el teléfono, vincula WhatsApp (Ajustes, Dispositivos vinculados) cuando el asistente te muestre el QR.
4. Abre la página. El pie tiene que decir `página v23 · servidor v23`.
5. Al día siguiente, sobre la hora que elegiste (fábrica 06:30), el resumen llega al grupo.

El detalle de cada pieza, la lógica y los atascos están enlazados abajo. No hace falta leerlos para contestar las preguntas: el asistente sí.

## Qué hace falta

- Marco Skylight, y acceso a su API o a su conector.
- El calendario de iCloud compartido con ese marco, más una contraseña de app para CalDAV.
- Una cuenta de Google para Apps Script. La aplicación web se ejecuta como quien entra. La primera vez se autoriza con `autorizarPermisos`. Un activador cada 10 minutos mantiene el caché (`calentarCaches`).
- Clima por Open-Meteo, sin clave. Si falla, api.weather.gov.
- Node.js 18 o más reciente para el bot, un teléfono para el QR y un grupo de WhatsApp.
- Un asistente o un programador de tareas que haga la lectura (fábrica 06:00) y el resumen (fábrica 06:30).

El bot usa una librería no oficial de WhatsApp Web. La sesión se cae si el teléfono pasa unos 14 días sin conexión. No mandes el resumen si el estado es `qr`: avisa a quien opera.

## Mapa

```
parent-control-center/
  README.md
  AGENTS.md
  SETUP_AGENT.md
  LOGICA.md
  PROBLEMAS.md
  ARQUITECTURA.md
  config.example.yaml
  apps-script/          página (Code.gs, Skylight.gs, index.html)
  icloud/               CalDAV
  classdojo/            lector de solo lectura del feed de un padre
  whatsapp-bot/         bot local
  skylight-mcp/         arranque del conector, con .env local
  prompts/              instrucciones y plantilla del resumen
  routines/daily-chain.md
  modules/              reglas por tema
  connectors/
  sheet/                caché escolar de ejemplo
```

| Tema | Dónde |
|---|---|
| Preguntas, config y verificación | [SETUP_AGENT.md](SETUP_AGENT.md) |
| Qué va al calendario, al quehacer, al pendiente o a Missing Work | [LOGICA.md](LOGICA.md) |
| Resumen de las 06:30 | [prompts/daily-summary-template.es.md](prompts/daily-summary-template.es.md) |
| Página | [apps-script/README.md](apps-script/README.md) |
| iCloud | [icloud/README.md](icloud/README.md) |
| ClassDojo | [classdojo/README.md](classdojo/README.md) |
| WhatsApp | [whatsapp-bot/README.md](whatsapp-bot/README.md) |
| Atascos | [PROBLEMAS.md](PROBLEMAS.md) |
| Dibujo y seguridad | [ARQUITECTURA.md](ARQUITECTURA.md) |
| Privacidad | [PRIVACY.md](PRIVACY.md) |

## Tres reglas

- El calendario de iCloud manda. El marco lo refleja y puede ir un rato detrás. No se mantienen dos listas a mano.
- En pendientes y Missing Work la fecha va en el texto: `📅 3 dic · Texto`. Sin esa forma, la página no muestra la urgencia.
- Una serie se edita entera. Si al editarla el `DTSTART` queda después de hoy, el día de hoy desaparece.

## Marcadores

La tabla completa está en [SETUP_AGENT.md](SETUP_AGENT.md). Los que más se buscan:

| Hueco | Qué es |
|---|---|
| `<FAMILY_NAME>`, `<PARENT_1>`, `<CHILD_1>` | Cómo llama la casa a cada quien |
| `<TIMEZONE>`, `<WEATHER_PLACE>`, `<WEATHER_LAT>`, `<WEATHER_LON>` | Zona y clima |
| `<SCHOOL_NAME>`, `<SCHOOL_SHEET_ID>`, `<TEACHER_1_EMAIL>` | Escuela y hoja |
| `<SKYLIGHT_FRAME_ID>`, `<SKYLIGHT_EMAIL>` | Marco. La contraseña no va en el yaml |
| `<ICLOUD_APPLE_ID>`, `<ICLOUD_CALENDAR_NAME>`, `<ICLOUD_CALENDAR_URL>` | Calendario. La contraseña de app va en el entorno |
| `<WHATSAPP_GROUP_NAME>`, `<WHATSAPP_GROUP_ID>` | Grupo. El id se copia de `/groups` |
| `<CLASSDOJO_EMAIL>`, `<CHILD_NAME>`, `<CLASS_NAME>`, `<TEACHER>` | ClassDojo. La contraseña va en el entorno |
| `<SHARED_PAGE_URL>`, `<PAGE_KEY>`, `<SCRIPT_OWNER_EMAIL>` | Página |
| `<OWNER_ALERT_RECIPIENT>` | A quién avisar si el bot pide QR |

## English quick start

Copy the folder and `config.example.yaml` to `config.yaml`. Do not commit `config.yaml`. Paste `prompts/system-prompt.en.md` into an assistant and tell it to follow `AGENTS.md` (the long guide is in Spanish: `SETUP_AGENT.md`). Answer the questions. Type the Skylight password in the page form, the Apple app password into `ICLOUD_APP_PASSWORD`, and leave the WhatsApp key in `apikey.txt`. Scan the QR when asked. The page footer must read `página v23 · servidor v23`. The morning note lands in the family group at the send time (default 06:30). iCloud is the source of truth for events. Full English notes are in [README.en.md](README.en.md).
