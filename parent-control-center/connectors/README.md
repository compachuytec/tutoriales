# Conectores y respaldos

Cada módulo declara un orden. Si el primero no está, se baja al siguiente. No se insiste en bucle cuando una fuente limita las peticiones: se para, se dice hasta dónde se llegó, y ese día vale el último refresco bueno.

El bot no pide contraseñas en el chat. El inicio de sesión ocurre en la pantalla del producto.

| Módulo | Preferido | Si no está | Detalle |
|---|---|---|---|
| Escuela | Plataforma escolar, por el informe del correo o una sesión ya autorizada | La hoja, o una carga a mano | [school.md](school.md) |
| Calendario | El calendario al que ya está ligado el marco | La hoja y la página | [calendar-and-frame.md](calendar-and-frame.md) |
| Quehaceres | La hoja y la página | Un recordatorio en el chat | Abajo |
| Seguridad | El calendario y la página | El plan escrito en Para ustedes | Abajo |
| Resumen | WhatsApp Cloud API o Web, lo que la familia eligió | Texto en el chat y enlace de un toque | [messaging.md](messaging.md) |

## Quehaceres

1. Hoja y página. Funcionan solas. Los puntos empiezan apagados: con `puntos: no` solo hay casillas.
2. Si el marco tiene listas de tareas y hay una ruta decente (el calendario sincronizado, el navegador con sesión segura, o una API con token), se puede reflejar ahí el quehacer del día. No es obligatorio.
3. El resumen de las 06:30 recuerda los de hoy y los atrasados.

Si el marco o el mensaje fallan, queda la página. Quien opera puede anotar un quehacer desde «Agregar un quehacer». El bot no desmarca una casilla.

## Seguridad

1. Calendario compartido y página: hora de llegada, quién recoge a quién, plan B si dos cosas se pisan. Con eso el módulo está completo.
2. Mensajería para un check-in de una línea: «Ya llegué», «Ya me recogieron».
3. Solo si la familia lo enciende a propósito: la app de ubicación que ya usen (la compartición del teléfono, Apple o Google). El bot no instala un rastreador y no muestra un mapa en la página.

Si no hay consentimiento de ubicación, no falta nada. El estado válido es plan y contactos.

Si no hubo check-in y la familia tenía ese acuerdo, el bot recuerda el acuerdo en el chat de quien opera. No alarma en público ni inventa un incidente.

## Lo que no se conecta al núcleo

Bandeja personal como producto, pagos personales, suscripciones, finanzas, proyectos de trabajo. Si un cargo escolar o un trámite de la casa debe hacerse, entra como fila de Para ustedes, con la cifra solo si el comprobante la trae. Si no, un guion, no un monto inventado.
