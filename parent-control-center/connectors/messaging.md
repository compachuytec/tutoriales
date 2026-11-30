# Resumen: WhatsApp y los planes B

La familia elige. Las dos rutas de WhatsApp y un plan B están documentadas para no quedarse sin resumen.

El mensaje se arma desde la hoja, con la plantilla de `prompts/daily-summary-template.es.md` (inglés al lado). Si el envío falla, **no se dice que salió**. Quien opera recibe el texto completo y este enlace, que abre WhatsApp con el mensaje ya escrito:

https://wa.me/?text={{TEXTO_CODIFICADO}}

`{{TEXTO_CODIFICADO}}` es el resumen pasado por codificación de URL. No es un enlace de una persona.

## A. WhatsApp Web

Sirve para empezar en minutos: vincular un dispositivo, escanear el código, dejar marcada la opción de seguir conectado.

El riesgo: la sesión se desvincula. Un trabajo de la mañana se encuentra la pantalla de escanear y el resumen no sale. La revinculación la hace una persona de la casa en su teléfono. El bot no puede escanear ese código por ella.

El horario puede seguir activo con la sesión caída. No está «en pausa»: no puede enviar. Se dice así.

## B. WhatsApp Cloud API

Token permanente, sin sesión de navegador y sin código QR. Es la ruta estable para un envío diario.

Pide una cuenta de WhatsApp Business, verificación del negocio en Meta, y una plantilla de mensaje aprobada antes de usarla en serio. El nombre del negocio en Meta tiene que coincidir con el nombre legal; si no, la verificación puede rechazarse.

Los códigos SMS de verificación caducan. La ventana típica es 60 minutos. Un reintento necesita un código fresco, usado dentro de esa ventana.

Un token que se muestra una sola vez se guarda en el conector en ese momento. Si se pierde, se genera otro. Este repo no imprime secretos.

Un webhook completa la integración (estados de entrega). No siempre bloquea el envío.

Cuando está en marcha, el mismo resumen puede ir a varios números de la familia. Hay límites según el nivel de la cuenta.

## C. Cómo empezar

1. Web primero, para no amanecer sin resumen.
2. Cloud API en paralelo, como arreglo permanente.
3. O las dos, en ese orden, si la familia lo prefiere.

## D. Otros respaldos

- El enlace de un toque, en el chat de quien opera.
- Correo familiar.
- SMS.
- O, si ese día no hay mensajería: «el resumen está en la página compartida», con `{{SHARED_PAGE_URL}}`.

Ninguno de estos respaldos se anuncia como un envío que no ocurrió.

## English one-tap link

https://wa.me/?text={{ENCODED_TEXT}}
