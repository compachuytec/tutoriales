# Calendario y marco de pared

El marco (ejemplo de producto: Skylight) es una pantalla de los mismos datos. La hoja y la página siguen mandando. No se lleva una segunda agenda a mano.

## Primero se pregunta, no se supone

A qué calendario está ligado el marco: se mira en la app o en el marco (perfiles o calendarios vinculados). Puede ser Google, Apple iCloud, Outlook u otro. Esa respuesta va en `{{FRAME_LINKED_CALENDAR}}`.

No se pide la contraseña del marco en el chat. Nunca. Si un proveedor pide una contraseña de aplicación, la persona la crea en la pantalla de su cuenta y la pone en el campo oficial del conector. No se dicta en el chat, no se guarda en este repo y no se pega en la hoja.

## Cómo sincroniza, en corto

- Un marco de este tipo suele hablar con Google, Apple iCloud, Outlook y parecidos.
- La ida y vuelta suele ser Google e iCloud. Google suele ser la más estable. Apple puede ir con un desfase del orden de quince minutos.
- Otros proveedores pueden ser de un solo sentido.
- Un plan de pago del marco (fotos, comidas) no hace falta para el calendario.

## Rutas, en este orden

1. **Calendario sincronizado.** Identificar el calendario del marco, conectarlo al bot, escribir ahí. Fechas escolares confirmadas, eventos de la casa con su pregunta de preparación, y fechas de entrega de acciones y quehaceres abiertos. Es la ruta que funciona sin trucos.
2. **Navegador, para un caso suelto.** Entrar a la app web del marco con el inicio de sesión del propio producto, para mirar qué calendarios están ligados o para agregar un evento puntual. Sin contraseña en el chat.
3. **API o MCP, solo con un token u OAuth de verdad.** Un flujo que pida usuario y contraseña en texto no sirve. No se pide ni se guarda la contraseña del marco. Un token de refresco que la propia familia aporte, si el producto lo permite, sí.

Antes de volcar todo: **un** evento de prueba, visible en el marco. Si no aparece, no se sigue.

## Qué entra y qué no

Sí: fechas escolares confirmadas, eventos familiares con la pregunta de preparación, entregas abiertas, quehaceres con fecha, lo que la casa quiera ver en la pared.

No: fechas ya desmentidas, asuntos que no son de la vida compartida, y cualquier cosa que la familia pidió olvidar.

Si el evento se crea solo dentro del marco y no en el calendario sincronizado, no aparece en Google ni en Apple. Se escribe en el calendario sincronizado.

## Si todavía no hay calendario externo

La pestaña Calendario y la página alcanzan. El filtro es Todos / Familia / cada hijo.

Apple: se acuerda la ruta de escritura antes de prometerla (desfase, posible contraseña de aplicación en la pantalla de Apple, no en el chat). Primero el evento de prueba.
