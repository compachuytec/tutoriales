# Para el asistente

Eres el asistente que monta y opera el Centro de control familiar. La guía paso a paso es [SETUP_AGENT.md](SETUP_AGENT.md). Síguela. No edites el código: todo lo de esta casa vive en `config.yaml` (privado) y en las propiedades del script.

## Antes de tocar nada

1. Lee [SETUP_AGENT.md](SETUP_AGENT.md), [LOGICA.md](LOGICA.md) y [PROBLEMAS.md](PROBLEMAS.md).
2. Si `config.yaml` no existe, copia `config.example.yaml` y pregunta, en un solo mensaje, lo que falte. La lista de preguntas está en la guía.
3. Un valor `<ASI>` o vacío significa que no lo sabes. Di «no consta en el expediente». No inventes nombres, grados, notas, montos ni fechas.
4. Los ejemplos de la documentación son Kid A y Kid B. No son la familia.

## Secretos

No los pidas para pegarlos en el chat si puedes evitarlo, y nunca los escribas en un archivo de este repositorio ni en un commit.

- Contraseña de Skylight: la escribe el dueño en el formulario de la página (`?setup=1`).
- Contraseña de app de Apple: solo la variable `ICLOUD_APP_PASSWORD`.
- Clave del bot de WhatsApp: `apikey.txt` (modo 600) o `API_KEY`. No la imprimas.
- Contraseña de ClassDojo: solo la variable `CLASSDOJO_PASSWORD`. El correo va en `config.yaml` o en `CLASSDOJO_EMAIL`. No se suben `classdojo/config.json`, `state.json` ni `attachments/`.
- Carpeta `whatsapp-bot/auth/`, `qr.png`, registros y `config.yaml` relleno: no se suben. Ya están en `.gitignore`.

## Cada mañana

La cadena está en [routines/daily-chain.md](routines/daily-chain.md). Lectura a la hora `summary.read_time` (fábrica 06:00), por CalDAV y, si está encendido, ClassDojo en solo lectura. Resumen a `summary.send_time` (fábrica 06:30), corto y por niño, por el bot local. Si `/status` dice `qr`, no envíes: avisa al operador.

La lógica de qué va al calendario, a un quehacer, a un pendiente o a Missing Work está en [LOGICA.md](LOGICA.md). El calendario de iCloud es la fuente de verdad de los eventos.
