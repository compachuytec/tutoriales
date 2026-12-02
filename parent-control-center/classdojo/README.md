# ClassDojo (solo lectura)

Ayudante para leer el feed de un padre o una madre en ClassDojo: publicaciones del aula y mensajes del canal. No hay una API pública oficial. El enfoque sigue a [classdojo-attachment-downloader](https://github.com/hammady/classdojo-attachment-downloader): inicio de sesión en `https://home.classdojo.com/api/session`, luego `storyFeed` y los mensajes del canal.

Este cliente **solo lee**. No da like, no comenta y no envía mensajes.

La contraseña vive solo en la variable de entorno `CLASSDOJO_PASSWORD`. El correo va en `config.json` (`login`) o en `CLASSDOJO_EMAIL`. El archivo relleno, `state.json` y `attachments/` no se suben.

## Preparar

```bash
python3 -m venv .venv
. .venv/bin/activate
pip install -r requirements.txt
cp config.example.json config.json
```

Rellena `config.json`. En `class_child_map`, cada clave es un nombre de clase o de docente, y el valor es el niño o la niña de esa clase. `default_child` se usa cuando un aviso del aula no coincide con el mapa. Un aviso de toda la escuela, si no coincide, se deja sin asignar.

La contraseña no va en ese archivo:

```bash
export CLASSDOJO_PASSWORD='...'
# opcional:
# export CLASSDOJO_EMAIL='<CLASSDOJO_EMAIL>'
# export CLASSDOJO_TZ='<TIMEZONE>'
```

Si `timezone` sigue en el marcador, el cliente usa `Etc/UTC`. Rellena la zona de la casa antes de fiarte de las fechas.

## Uso

```bash
# Ventana de 14 días, solo lo que aún no está en state.json
python3 classdojo_reader.py --days 14

# Primera pasada, cuatro semanas atrás (el asistente añade solo lo que todavía viene)
python3 classdojo_reader.py --days 28 --no-state

# Después de revisar esa ventana, marca todo lo de esas cuatro semanas como visto
python3 classdojo_reader.py --days 28 --seed

# No bajes archivos
python3 classdojo_reader.py --days 14 --no-download
```

Salida JSON en stdout: `status`, `count`, `items`. Cada elemento trae `date`, `teacher`, `class`, `child`, `text` y `attachments`. Los archivos (salvo video) se guardan en `attachments/<fecha>/` si no pasas `--no-download`.

Códigos de salida:

- `0` bien
- `2` el inicio de sesión está bloqueado o pide verificación (el JSON trae el motivo; no se imprime la contraseña)
- `3` otro error (falta la contraseña, el correo o el feed falló)

Si ClassDojo pide un código al correo o al teléfono, este script no puede seguir en ese momento. Hay que completar esa prueba en el navegador y volver a intentar.

## Desde el asistente

Si `connectors.classdojo` está en verdadero, la rutina de la mañana corre este cliente en modo solo lectura. Añade solo elementos **nuevos**. Lo que ya pasó no se agrega al calendario ni a las listas. La primera vez se revisan 28 días y, de esa ventana, solo lo que todavía viene. Las reglas de a dónde va cada cosa están en [../LOGICA.md](../LOGICA.md). El recorte operativo está en [../routines/daily-chain.md](../routines/daily-chain.md).

## English

Read-only parent feed client, based on [classdojo-attachment-downloader](https://github.com/hammady/classdojo-attachment-downloader). Password in `CLASSDOJO_PASSWORD` only. Copy `config.example.json` to `config.json` and fill `<CLASSDOJO_EMAIL>`, `<TIMEZONE>`, `<CHILD_NAME>`, `<CLASS_NAME>` and `<TEACHER>`. Exit code 2 means login is blocked or needs a verification code. The morning routine adds new, still-upcoming items only; the first pass looks back 28 days. Do not commit `config.json`, `state.json`, or `attachments/`.
