# Arquitectura y seguridad

## Cómo se conecta

```mermaid
flowchart LR
  subgraph fuentes [Fuentes]
    icloud[Calendario iCloud]
    mail[Correo del operador]
    sheet[Hoja escolar]
    meteo[Open-Meteo y respaldo NWS]
  end
  subgraph casa [En casa]
    caldav[caldav_client.py]
    marco[Marco Skylight]
    page[Página Apps Script]
    asistente[Asistente 06:00 y 06:30]
    bot[Bot WhatsApp en 127.0.0.1]
  end
  grupo[Grupo familiar]

  icloud --> caldav
  caldav --> icloud
  icloud --> marco
  marco --> page
  sheet --> page
  meteo --> page
  mail --> asistente
  icloud --> asistente
  marco --> asistente
  sheet --> asistente
  asistente --> bot
  bot --> grupo
  page --> familia[Familia en el teléfono]
```

iCloud manda en los eventos. El marco los muestra y, además, guarda quehaceres y listas, que no viven en iCloud. La página lee el marco, la hoja (notas, faltantes del caché, novedades, días sin clase) y el clima. El asistente es quien ordena y quien, a la hora del resumen, hace POST al bot. El bot solo habla con el grupo.

## Seguridad

La página, el marco y el resumen son de toda la casa. No son un buzón ni un mapa.

- El bot escucha en `127.0.0.1` (la variable `HOST` puede cambiarlo; `start.sh` lo deja en local). No lo abras a internet sin un túnel que tú controles, y no publiques la clave.
- La clave se crea una vez, se guarda en `apikey.txt` con modo 600 y no se imprime en el arranque ni en el registro.
- La carpeta `auth/` es la sesión de WhatsApp. Quien la copia puede escribir como ese teléfono. No se sube a git. `qr.png`, `server.log` y `server.pid` tampoco.
- La librería es un cliente no oficial de WhatsApp Web. Puede desvincularse, y un teléfono apagado unos 14 días pierde la sesión. Manda solo al grupo que espera el resumen. No sirve para listas masivas.
- La contraseña de Skylight y el token de refresco viven en las propiedades del script. El registro y la página no los devuelven. Si un error llegara a incluir la contraseña, el código la sustituye por `***`.
- La contraseña de app de Apple solo entra por `ICLOUD_APP_PASSWORD`. El cliente se niega a recibirla como argumento y se niega a arrancar si `config.yaml` trae una clave de contraseña. La prueba de conexión no imprime el Apple ID ni la URL del calendario.
- La contraseña de ClassDojo solo entra por `CLASSDOJO_PASSWORD`. El lector no la imprime. `classdojo/config.json` relleno, `state.json` y `attachments/` no se suben.
- `instalarConfig` rechaza cualquier campo cuyo nombre hable de contraseña, token o clave.
- La página, de fábrica, se ejecuta como el usuario que entra y el acceso del manifiesto es solo el dueño. Abrirla a más cuentas es una decisión. `PAGE_KEY` y `FAMILY_EMAILS` son el cerrojo extra: sin la clave, o con una cuenta que no está en la lista, la página no abre.
- El inicio automático de Skylight no puede completar un segundo factor. Si la cuenta pide un código, hay que entrar a mano.
- La ubicación en vivo está apagada. Este centro no trae un mapa ni publica dónde está un menor.
- El correo del operador se lee para boletines, trabajos faltantes y la factura de colegiatura. No se construye un portal de bandeja.
