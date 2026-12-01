# Morning note template

Spanish is the default send. The shape is fixed in `daily-summary-template.es.md`. This page is the same rules in English.

Short. One `•` per idea. WhatsApp *bold* headings. No paragraphs, no long links, no Skylight points. Omit an empty Casa, Clashes, Due soon, or Coming up heading. A kid with nothing still appears, with `• Nada hoy`. Never invent a grade, an item to bring, or an amount.

```
👨‍👩‍👧‍👦 *Familia <APELLIDO> · {weekday} {d} {month}*
🌤️ {high/low °F, condition, rain %}
👕 *Ropa:* {short recommendation}

🧒 *<KID_1>*
• {emoji} {event} {time}
• 🎒 Llevar: {item}
• 📝 Missing Work: {N}
• 🧹 {chore}
• 🧹 {chore} (atrasado)

🏠 *Casa*
⚠️ *Choques*
⏰ *Vence pronto*
📅 *Próximos días*
```

Clothes use °F at about 7:30 and about 15:00. Under 45: heavy coat, hat, gloves. 45–59: jacket and long pants. 60–69: light sweater or hoodie. 70–79: short sleeves. 80 or more: light clothes, cap, water. Rain at or above 40% adds a raincoat or umbrella. A 15°F gap, or two different bands, starts with "capas". Uniforms and other clothes an event asks for go under that kid as `🎒 Llevar`, only when an event, note, or to-do says so.

Per kid: today's events with time, bring-line only if stated, missing-work count only if above zero, a short new grade note only when the sheet has one, today's open chores plus overdue ones with 🧹 and `(atrasado)`. Chores with no kid go under Casa. Clashes cover 7 days. Due soon is 3 days. Coming up is 7 days, at most 5 bullets.

Event emoji: 🎹 piano, 🎻 violin, ⚽ soccer, 📖 Bible or PBE, 📝 exam, 🏫 school, 💵 payment, 🎉 party, otherwise 📌. Thresholds live in `summary-rules.mjs`.
