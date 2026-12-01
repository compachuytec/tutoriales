# Resumen diario

Después de la lectura. Plantilla `prompts/daily-summary-template.es.md`.

Forma corta, por niño, viñetas `•`, *negrita* de WhatsApp. Sin párrafos, sin enlaces, sin puntos. Orden: título, clima en °F, ropa, cada niño, Casa, Choques, Vence pronto, Próximos días. Lo vacío de esas cuatro últimas no se escribe. Un niño sin nada lleva `• Nada hoy`. Los umbrales de ropa y los emoji de evento están en `summary-rules.mjs`.

Arranca el bot si está caído. Si `/status` no es `connected` (en particular si es `qr`), no envíes y avisa al operador. No afirmes un envío que el POST no confirmó.
