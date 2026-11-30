# Plantilla del resumen

Se arma desde la hoja, después de la pasada de las 06:00. El idioma sigue a `{{LANGUAGE}}`. Los números se actualizan cada mañana. Si un dato no está, se escribe «no consta en el expediente», no una suposición.

```
{{FAMILY_NAME}} — {{FECHA}}
{{LINEA_DE_CONTEXTO}}

{{CHILD_1}} ({{GRADO}}): {{calificaciones breves}}. Faltan (N): {{lista con fechas}}.
{{CHILD_2}} ({{GRADO}}): {{solo eventos y pendientes, si no hay boletín}}.

Fechas: {{eventos próximos con hora de llegada si consta, y vestimenta si consta}}.

Pendientes: {{acciones abiertas que la familia debe ejecutar}}.
Quehaceres de hoy: {{si los hay}}.

Página compartida: {{SHARED_PAGE_URL}}
```

La línea de contexto solo entra si es real (por ejemplo, «hoy regresan a clases después del receso»). Si no consta, se omite.

Un hijo sin boletín no lleva calificaciones. Un cargo escolar solo entra como pendiente, con cifra y fecha si el comprobante las trae. Si la fecha es inferida: `[inferido]`.

No entran saldos personales, triaje de bandeja ni suscripciones.

Si el canal falla, este mismo texto se entrega en el chat, más el enlace de un toque. No se dice que el mensaje salió.
