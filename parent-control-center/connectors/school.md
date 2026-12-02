# Escuela

La página lee la hoja `school.sheet_id`. Pestañas y columnas: [../sheet/schema.md](../sheet/schema.md). Ejemplo ficticio: [../sheet/school-cache.sample.csv](../sheet/school-cache.sample.csv).

Gmail y Drive alimentan esa hoja en la lectura de la mañana: el boletín más nuevo, los faltantes, la factura. No se abre un portal de bandeja.

Si `connectors.classdojo` está en verdadero, la misma lectura corre `classdojo/classdojo_reader.py` en modo solo lectura (sin likes ni respuestas). Cada aviso se asigna al niño o la niña de esa clase, según `classdojo.class_child_map`. Un aviso de toda la escuela, si no coincide con el mapa, se deja sin asignar. Solo se agregan elementos nuevos. Lo que ya pasó no entra al calendario ni a las listas. La primera vez se revisan cuatro semanas atrás y, de esa ventana, solo lo que todavía viene. El detalle está en [../classdojo/README.md](../classdojo/README.md). La contraseña va en `CLASSDOJO_PASSWORD`, no en git.

La plataforma (`school.platform`) es el nombre del sistema de la escuela. Si no hay acceso, las cifras que ya están en la hoja se quedan y se dice que el enlace no se pudo abrir.

## English

The page reads the school sheet. Mail and Drive feed that sheet during the morning read. They are not an inbox. When `connectors.classdojo` is on, the same read pulls the parent feed with `classdojo_reader.py` (read-only). Items go to the child of that class. Past items are not added. The first pass looks back four weeks and keeps only what is still upcoming.
