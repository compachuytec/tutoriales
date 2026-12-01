# Seguridad

El detalle está en [../ARQUITECTURA.md](../ARQUITECTURA.md). En corto:

- Contraseñas fuera del chat y fuera de git.
- Bot en `127.0.0.1`, clave en `apikey.txt` modo 600, sin imprimirla. Sesión en `auth/`, que no se sube.
- Librería no oficial. Unos 14 días con el teléfono apagado desvinculan la sesión.
- `qr` significa no enviar.
- Sin ubicación en vivo y sin mapa.
- El correo no se convierte en un buzón.

## English

Passwords stay out of git and out of the chat. The bot binds to localhost and does not print its key. No live location. See ARQUITECTURA.md.
