# Escuela: conectores

Orden de preferencia.

1. **La plataforma** (`{{SCHOOL_PLATFORM}}`). Ejemplos de producto: FACTS/RenWeb, PowerSchool, Google Classroom, u otra que la familia nombre. El camino normal es el informe que llega al correo del operador, o una sesión que esa persona ya autorizó en el navegador. No se pide la contraseña en el chat.
2. **El correo** (Gmail u otro del operador) como red de seguridad para boletines **nuevos** y newsletters de docentes. El cuerpo a veces trae solo un enlace: hay que abrir el informe. No se construye un portal de bandeja.
3. **La hoja**, como almacén ya consolidado. La página y el resumen leen de aquí, no vuelven a interpretar el correo si la hoja ya tiene el informe.

## Reglas de la fuente

- Gana el informe más reciente de cada hijo. Un informe nuevo reemplaza el resumen de notas. No se vuelve a uno anterior.
- En plataformas del tipo FACTS/RenWeb el enlace suele vivir unos días. El plazo de fábrica es 14 días desde el envío (`report_link_ttl_days`). Si caducó, se conservan las cifras guardadas, se marca `caducado` y se avisa. No se adivina.
- Si la plataforma dice «Válida» y no «Faltante», no se recategoriza.
- Hijo sin boletín: no se le inventan notas. Eventos y pendientes sí.
- Toda fecha se valida. Si el calendario maestro, un newsletter y una confirmación posterior no coinciden, gana la confirmación más reciente. Una fecha desmentida no se vuelve a publicar.
- El trabajo faltante más antiguo se señala siempre.

## Si la fuente no está

- Alguien de la casa agrega la acción en la página, o escribe la nota en la hoja.
- Quien opera reenvía el boletín o sube una foto del informe.
- Enlace caducado: se espera el siguiente informe, con las cifras viejas todavía visibles y etiquetadas como guardadas.
- Correo limitado por tasa: se para, se dice el avance, se usa el último refresco bueno. No hay reintento en bucle.

Un borrador de correo a un docente se redacta y se queda en borrador hasta un visto bueno explícito para enviarlo. El bot no lo manda solo.
