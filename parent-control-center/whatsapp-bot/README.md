# Bot de WhatsApp, en tu máquina

Un API pequeño para mandar el resumen de la mañana al grupo. Se vincula como WhatsApp Web (un QR) y habla por URL, al estilo de los servicios de envío que usan `send.php`.

No es la API oficial. WhatsApp puede cerrar la sesión, sobre todo si el número manda spam. Úsalo solo con el grupo que espera el mensaje. Si el teléfono pasa unos 14 días sin conexión, la sesión se desvincula y hay que escanear otra vez.

## Seguridad, ya aplicada en el código

- Escucha en `127.0.0.1`, no en todas las interfaces. `start.sh` fuerza ese host.
- La clave se guarda en `apikey.txt` con modo 600. El arranque no la imprime. Quien la tenga puede escribir como ese teléfono.
- `auth/` es la sesión. `qr.png`, `server.log` y `server.pid` tampoco se suben. Están en `.gitignore`.

No abras el puerto a internet salvo que sepas qué túnel estás usando. Si lo haces, la clave sigue siendo secreta.

## Instalar y arrancar

Hace falta Node.js 18 o más reciente. Si `npm install` pide una versión mayor, usa 20.

```bash
npm install
./start.sh
```

El QR sale en la terminal. También en `http://127.0.0.1:3000/`. En el teléfono: WhatsApp, Ajustes, Dispositivos vinculados, Vincular un dispositivo.

`./qr.sh` regenera `qr.png` desde esa página, por si hay que pasarlo a la persona que tiene el teléfono. Bórralo cuando ya escanearon.

`./stop.sh` detiene el proceso. `./start.sh` no arranca otro si el pid sigue vivo.

Se escanea una vez. La sesión queda en `auth/`.

Al arrancar, el servidor pide la versión vigente de WhatsApp Web (`fetchLatestWaWebVersion`) y se la pasa al socket. Si esa consulta no viene marcada como vigente, prueba `fetchLatestBaileysVersion`. Así no se queda en el bucle `405` / `client_too_old` de una versión empaquetada vieja. `start.sh` copia `auth/` a `auth.backup/` una sola vez, en esta máquina. No hace falta volver a escanear el QR por ese arreglo. El detalle está en [../PROBLEMAS.md](../PROBLEMAS.md).

## Estado, grupos y envío

| Qué | Cómo |
|---|---|
| Estado | `GET /status` → `starting`, `qr`, `connected`, `disconnected` o `logged_out` |
| Grupos | `GET /groups?apikey=LA_CLAVE` → id y nombre. El id se copia a `whatsapp.group_id`. No se inventa |
| Texto | `GET o POST /send.php` con `recipient`, `apikey`, `text` |
| El otro estilo | `/whatsapp.php` con `phone` en lugar de `recipient` |
| JSON | `POST /send` con `{"apikey","recipient","text"}` |
| Imagen | `file` = URL de la imagen, `text` = pie |
| PDF | `document` = URL, `filename` opcional |

El número de un destinatario individual lleva código de país. Para el resumen de la casa el destinatario es el id del grupo, no un teléfono.

Si `/status` es `qr`, no envíes. Avisa a `whatsapp.alert_recipient`. El resumen de las 06:30 hace exactamente eso. Ver [../routines/daily-chain.md](../routines/daily-chain.md).

`logged_out`: borra `auth/` en esa máquina y vincula de nuevo.

## Variables

| Variable | Fábrica | Qué es |
|---|---|---|
| `HOST` | `127.0.0.1` | Dónde escucha |
| `PORT` | `3000` | Puerto |
| `API_KEY` | se genera y se guarda | Si la pones, no se crea otra |
| `AUTH_DIR` | `./auth` | Sesión |
| `WEBHOOK_URL` | vacío | A dónde se reenvían los mensajes que entran |
| `MIN_DELAY_MS` | `1500` | Pausa entre envíos |
| `LOG_LEVEL` | `warn` | Registro |

Los mensajes que entran, si hay webhook, salen como JSON: `from`, `name`, `text`, `participant`, `id`, `timestamp`.

## English

Self-hosted send API. `./start.sh` binds to `127.0.0.1` and does not print the API key (`apikey.txt`, mode 600). Link a device from WhatsApp settings. `GET /status`, `GET /groups`, `POST /send.php`. If status is `qr`, do not send. Unofficial library. The session drops after about 14 days with the phone offline.
