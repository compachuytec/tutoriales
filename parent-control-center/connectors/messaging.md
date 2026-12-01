# WhatsApp

El canal del resumen es el bot de [../whatsapp-bot/README.md](../whatsapp-bot/README.md).

1. `./start.sh` si no está arriba.
2. `GET /status`.
3. Si no es `connected`, no hay envío. Se avisa al operador y se le deja el texto.
4. Si es `connected`, `POST /send.php` al `whatsapp.group_id`.

No hay una segunda vía oficial en este kit. Un enlace para abrir el chat y pegar a mano es el plan B de la persona, no una afirmación de que el mensaje salió.

La librería es no oficial. La sesión cae si el teléfono pasa unos 14 días sin conexión.

## English

Local bot only. Check status, skip the send when it is `qr`, post to the group id from config. Do not claim a failed send.
