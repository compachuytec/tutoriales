# Plantilla del resumen

Se arma a la hora de envío, después de la lectura. Idioma de `family.language`. Si un dato no está, se omite la línea o se escribe «no consta en el expediente». No se rellena con una suposición. Una fecha inferida lleva `[inferido]`.

Las secciones van en este orden. Si una está vacía, no se pone el título.

```
<FAMILY_NAME> — <FECHA>

Clima: <grados C>, <cielo>, viento <km/h y rumbo>. <una línea de abrigo, paraguas o agua si el clima lo pide>

Llevar hoy: <lo que piden los eventos de hoy y de mañana, y los pendientes con fecha de hoy>

Choques: <dos cosas a la misma hora para la misma persona, en los próximos 7 días. Si no hay, se omite>

Vence pronto: <pendientes y Missing Work a 3 días o menos, con su fecha>

<CHILD_1>: <eventos del día, quehaceres, Missing Work con fecha. Notas solo si constan en la hoja, en una frase>
<CHILD_2>: <igual. Sin boletín: sin notas>

Fechas: <lo que sigue en el calendario, con hora de llegada y vestimenta si constan>

Pendientes: <To-Do abiertos, con el prefijo de fecha>

Quehaceres: <los de hoy y los atrasados, por persona>

Página: <SHARED_PAGE_URL>
```

No entran saldos personales, el triaje de la bandeja ni suscripciones. La colegiatura entra en Pendientes solo si la factura ya llegó, con la cifra del comprobante.

Si el bot no está `connected`, este mismo texto se queda en el chat de quien opera. No se dice que el mensaje salió.
