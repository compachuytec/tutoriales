# Calendario y marco

1. El calendario de iCloud nombrado en `icloud.calendar_name`, compartido al marco.
2. `icloud/caldav_client.py` para crear y editar. Contraseña de app solo en `ICLOUD_APP_PASSWORD`.
3. El marco muestra esa copia. Puede tardar horas. No se crea un evento nativo para adelantar la copia. Si al llegar queda en todas las personas, se reasigna la categoría correcta.
4. Si hace falta un alta de urgencia y el cliente no está a mano, se hace en la web del calendario, con su propio inicio de sesión, no en el chat.

La categoría de cada persona y las listas no son eventos. Se crean en el marco. Los pasos están en [../SETUP_AGENT.md](../SETUP_AGENT.md).

## English

iCloud first, shared to the frame. CalDAV helper for writes. The frame may lag. Lists and chores are native to the frame, not calendar events.
