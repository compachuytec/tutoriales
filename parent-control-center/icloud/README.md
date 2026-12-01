# iCloud CalDAV

Ayudante para crear, cambiar o borrar eventos, incluidas las series, en el calendario de la familia. El calendario de iCloud es la fuente de verdad. El marco solo lo muestra.

No pongas el Apple ID real en este archivo. Va en `config.yaml` (`icloud.apple_id`) o en `ICLOUD_APPLE_ID`. La contraseña de app va solo en `ICLOUD_APP_PASSWORD`. El cliente no la lee del yaml, no la acepta como argumento y no la imprime.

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

El marco puede tardar en copiar un cambio. No crees un evento nativo de Skylight para tapar el hueco. Está en [../LOGICA.md](../LOGICA.md).
