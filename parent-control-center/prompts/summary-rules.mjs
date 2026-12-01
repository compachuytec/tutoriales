/**
 * Reglas puras del resumen de WhatsApp. Sin red y sin datos de una casa.
 * La plantilla en prosa es daily-summary-template.es.md. Esto fija los umbrales.
 */

const BANDS = [
  { max: 45, text: 'abrigo grueso, gorro y guantes 🧤' },
  { max: 60, text: 'chaqueta 🧥 y pantalón largo' },
  { max: 70, text: 'suéter ligero o hoodie' },
  { max: 80, text: 'manga corta' },
  { max: Infinity, text: 'ropa ligera, gorra 🧢 y agua' },
];

function bandText(f) {
  const n = Number(f);
  for (const band of BANDS) {
    if (n < band.max) return band.text;
  }
  return BANDS[BANDS.length - 1].text;
}

/** Ropa para ~7:30 y para la tarde (sobre las 15:00), en °F. */
export function recommendClothes(morningF, afternoonF, rainPct) {
  const morning = bandText(morningF);
  const afternoon = bandText(afternoonF);
  const gap = Math.abs(Number(afternoonF) - Number(morningF)) >= 15 || morning !== afternoon;
  let text = gap ? `capas: ${morning} por la mañana, ${afternoon} por la tarde` : afternoon;
  if (Number(rainPct) >= 40) text += '. ☔ impermeable o paraguas';
  return text;
}

const EVENT_EMOJIS = [
  [/piano/i, '🎹'],
  [/viol[ií]n|violin/i, '🎻'],
  [/soccer|f[uú]tbol|futbol/i, '⚽'],
  [/bible|biblia|\bpbe\b/i, '📖'],
  [/exam|examen|prueba/i, '📝'],
  [/pago|pagar|colegiatura|tuition/i, '💵'],
  [/fiesta|cumple|party/i, '🎉'],
  [/school|escuela|colegio/i, '🏫'],
];

export function eventEmoji(title) {
  const text = String(title || '');
  for (const [pattern, emoji] of EVENT_EMOJIS) {
    if (pattern.test(text)) return emoji;
  }
  return '📌';
}
