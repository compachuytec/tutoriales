# iCloud CalDAV

Ayudante para crear, cambiar o borrar eventos, incluidas las series, en el calendario de la familia. El calendario de iCloud es la fuente de verdad. El marco solo lo muestra.

Las lecturas y las escrituras van por aquí, con el paquete `caldav`. No uses el teléfono del operador para crear o cambiar eventos.

No pongas el Apple ID real en este archivo. Va en `config.yaml` (`icloud.apple_id`) o en `ICLOUD_APPLE_ID`. La contraseña es una de app, con la forma `xxxx-xxxx-xxxx-xxxx`, creada en account.apple.com, Sign-In and Security, App-Specific Passwords. Vive solo en `ICLOUD_APP_PASSWORD`. El cliente no la lee del yaml, no la acepta como argumento y no la imprime. Si cambia la contraseña de la cuenta de Apple, todas las de app quedan revocadas: hay que crear otra.

## Preparar

```bash
python3 -m venv .venv
. .venv/bin/activate
pip install -r requirements.txt
```

Copia `../config.example.yaml` a `../config.yaml` y rellena `icloud`. La URL base de fábrica es `https://caldav.icloud.com/`. `calendar_url` es la URL de ese calendario, no la de la cuenta de otra persona. Si la dejas en el marcador, el cliente busca por `calendar_name`.

## Probar (solo lectura)

```bash
python caldav_client.py
```

`connection: OK` y `family_calendar: OK`. Imprime los nombres de los calendarios, no el Apple ID y no la URL.

## Desde el asistente

Importa `connect`, `get_family_calendar`, `list_events`, `create_event`, `update_event`, `delete_event`.

Al editar una serie completa, no muevas `DTSTART` a después de hoy: la ocurrencia de hoy desaparece. `series_includes_today(starts_at, today)` devuelve falso en ese caso. Crear una serie que de verdad empieza más adelante sí puede tener un inicio futuro.

La zona sale de `icloud.timezone`. Si el marcador sigue vacío, el cliente usa `Etc/UTC` y el resultado no va a coincidir con la casa: rellena la zona antes de escribir eventos.

El marco copia a su ritmo. Un evento creado aquí puede tardar horas en verse, y al llegar a veces queda asignado a toda la familia. No crees un nativo para tapar el hueco. Cuando aparezca, reasigna la categoría de la persona correcta. Está en [../LOGICA.md](../LOGICA.md) y en [../PROBLEMAS.md](../PROBLEMAS.md).
