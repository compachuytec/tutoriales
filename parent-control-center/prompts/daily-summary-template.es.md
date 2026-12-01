# Plantilla del resumen

Se arma a la hora de envío, después de la lectura. Sale en español. Es corto: viñetas `•`, títulos en *negrita* de WhatsApp, un dato por viñeta. Sin párrafos, sin enlaces largos, sin la página, sin puntos de Skylight.

Si una sección de abajo (Casa, Choques, Vence pronto, Próximos días) no tiene nada, no se escribe el título. Un niño sin nada igual aparece, con `• Nada hoy`. No inventes notas, objetos ni montos. Una fecha inferida lleva `[inferido]`.

`<APELLIDO>` es `family.name`. `<KID_1>` es el nombre de esa persona en la config (el mismo hueco que `<CHILD_1>`). El emoji del niño es 🧒, salvo que su ficha traiga `emoji`.

```
👨‍👩‍👧‍👦 *Familia <APELLIDO> · {día} {d} {mes}*
🌤️ {máx/mín °F, condición, lluvia %}
👕 *Ropa:* {recomendación corta}

🧒 *<KID_1>*
• {emoji} {evento} {hora}
• 🎒 Llevar: {objeto}
• 📝 Missing Work: {N}
• 🧹 {quehacer}
• 🧹 {quehacer} (atrasado)

🏠 *Casa*
• 🧹 {quehacer de nadie}

⚠️ *Choques*
• {persona}: {A} y {B} a la {hora}

⏰ *Vence pronto*
• {fecha}: {qué}

📅 *Próximos días*
• {día}: {qué}
```

## Clima y ropa

La línea 🌤️ lleva máxima y mínima del día en °F, la condición y el porcentaje de lluvia. La página sigue en Celsius; aquí se convierte.

Justo debajo, siempre, `👕 *Ropa:*`. Mira la temperatura de las 7:30 y la de la tarde (sobre las 15:00), hora de la casa. Los umbrales están en `summary-rules.mjs` (`recommendClothes`):

- menos de 45°F: abrigo grueso, gorro y guantes 🧤
- 45–59°F: chaqueta 🧥 y pantalón largo
- 60–69°F: suéter ligero o hoodie
- 70–79°F: manga corta (si la mañana es más fresca, capas)
- 80°F o más: ropa ligera, gorra 🧢 y agua
- lluvia de 40% o más: suma ☔ impermeable o paraguas
- si la mañana y la tarde no caen en la misma franja, o se separan 15°F o más: la frase empieza por «capas»

La ropa especial que pide un evento (uniforme, ropa de concierto, ropa de deporte) no va en esta línea. Va en ese niño como `🎒 Llevar`, y solo si el evento, la nota o un pendiente lo dice.

## Cada niño

Un bloque por persona con `role: child`, en el orden de `rank`. Dentro, solo lo de hoy, una viñeta por idea:

- Eventos de hoy, con la hora. Emoji: 🎹 piano, 🎻 violín, ⚽ fútbol, 📖 Biblia o PBE, 📝 examen, 🏫 escuela, 💵 pago, 🎉 fiesta. Si no encaja, 📌.
- `🎒 Llevar` solo si está escrito en el evento, la nota o un pendiente.
- `📝 Missing Work: N` solo si N es mayor que cero.
- Nota de calificación, una viñeta corta, solo si la hoja trae algo nuevo para ese niño. Nunca una nota inventada.
- Quehaceres de hoy y los atrasados que siguen abiertos, con 🧹. El atrasado lleva `(atrasado)`. Los hechos no entran.

Sin viñetas: `• Nada hoy`.

## Después de los niños

- `🏠 *Casa*`: quehaceres de hoy o atrasados que no son de un niño.
- `⚠️ *Choques*`: dos cosas a la misma hora para la misma persona, en los próximos 7 días.
- `⏰ *Vence pronto*`: pendientes y Missing Work de los próximos 3 días.
- `📅 *Próximos días*`: lo que sigue en 7 días, como máximo 5 viñetas.

No entran saldos, la bandeja ni suscripciones. La colegiatura entra en Vence pronto o en el niño como 💵 solo si la factura ya llegó, con la cifra del comprobante.

Si el bot no está `connected`, este mismo texto se queda en el chat de quien opera. No se dice que el mensaje salió.
