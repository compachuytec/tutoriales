# La página compartida

Es la cara del centro en el teléfono. Lee la hoja en vivo. Escuela, calendario, quehaceres y el plan del día van juntos. No es solo un tablero escolar, y no muestra pagos personales ni la bandeja.

Puedes abrir `index.html` en el navegador para recorrer el ejemplo con marcadores. Esa vista no toca tu hoja. El aviso de arriba lo dice.

## Qué puede hacer una persona de la casa

- Marcar casillas.
- Agregar una acción, editarla o borrarla en Para ustedes.
- Quitar un asunto y pedir que la mañana no lo restaure.
- Filtrar el calendario: Todos, Familia, o un hijo.
- Ver Atrasado arriba, sin repetirlo en Para ustedes.
- Ver Qué hay de nuevo, sin casillas.
- Marcar quehaceres. Si los puntos están encendidos, anotarlos y pedir un canje. Un adulto confirma el canje.
- Dejar un check-in: «Ya llegué» o «Ya me recogieron». No hay mapa.

El texto nace en español. El botón EN cambia la interfaz. Los datos se quedan como la familia los escribió.

## Cómo montarla

1. Crea la hoja en blanco y pon la zona horaria de la casa en los ajustes del archivo. La página usa esa zona para saber qué es «hoy».
2. En la hoja: Extensiones, Apps Script.
3. Borra el contenido de ejemplo. Pega `Code.gs`. Crea un archivo `Logic.gs` y pega ese. Crea un archivo HTML llamado `index` y pega `index.html`.
4. Si el editor muestra el manifiesto (`appsscript.json`), puedes sustituirlo por el de esta carpeta. Deja el acceso de la aplicación web en solo tú, hasta que decidas otra cosa. La zona `Etc/UTC` del manifiesto es un valor neutro: la que manda para «hoy» es la zona de la hoja.
5. Guarda. Recarga la hoja. Menú **Centro familiar**, **Preparar pestañas**.
6. Opcional: **Cargar filas de ejemplo**. Si una pestaña ya tiene filas, no se toca. Borra los ejemplos cuando empieces de verdad.
7. Implementar, Nueva implementación, Aplicación web. Ejecutar como: yo (la cuenta de la familia). Quién tiene acceso: empieza por solo tú, para probar. Para el resto de la casa, elige la opción más estrecha que igual los deje entrar.

El script solo pide permiso para esta hoja, para el menú y, si armas una lista de cuentas, para saber qué cuenta abre la página. No pide el correo.

## Antes de compartir el enlace

En el editor: Configuración del proyecto, Propiedades del script.

- `PAGE_KEY`: una frase larga que inventes tú. El enlace que circula en casa lleva `?k=` y esa frase. No la publiques. No la pongas en git.
- `FAMILY_EMAILS`: opcional, correos separados por coma. Solo funciona si Google le dice al script qué cuenta entró. En cuentas personales a veces no lo dice. Si la página niega la entrada por eso, deja esta propiedad vacía y usa la clave.
- `SHEET_ID`: solo si el script no está atado a la hoja. Lo normal es crearlo desde Extensiones, y entonces no hace falta.

Si no hay clave ni lista de cuentas, la página abre y muestra un aviso para que no la compartas todavía.

«Cualquiera con el enlace» en el despliegue es un relajo consciente. La clave evita que un enlace suelto baste, pero no sustituye el criterio: el enlace se manda a la familia, no se pone en una red abierta.

Guarda la URL en `{{SHARED_PAGE_URL}}`. Si vuelves a desplegar y la URL cambia, actualízala en la config, en el resumen y donde más se muestre.

## Qué no hay que hacer

- No crees un activador de reloj a las 06:00. La cadena la corre el bot. Dos corredores se pisan.
- No pidas contraseñas en el chat.
- No reconstruyas la página desde cero en cada conversación. La fuente del código es esta carpeta. Se itera sobre estos archivos.
- No escribas fechas nativas en la hoja. Ver [../sheet/schema.md](../sheet/schema.md).

## Probar las reglas sin la hoja

En esta carpeta, con Node:

`node logic.test.mjs`

Eso revisa fechas en texto, casillas que no se pisan, atrasados sin duplicar, el candado de la cadena y que el ejemplo no traiga datos personales.
