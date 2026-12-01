/**
 * Reglas puras de la hoja de ejemplo (fechas en texto, casillas, claves).
 * No usa SpreadsheetApp ni la red: node puede probar este archivo.
 * La página en vivo no pega este archivo. Esa página es Code.gs, Skylight.gs e index.html.
 * Las fechas de la hoja son texto plano. Este archivo no construye
 * valores de fecha para escribir en celdas.
 */

var MARK_UNCONFIRMED_ES = '[sin confirmar]';
var MARK_UNCONFIRMED_EN = '[unconfirmed]';
var MARK_INFERRED_ES = '[inferido]';
var MARK_INFERRED_EN = '[inferred]';

var PHRASE_MISSING_ES = 'no consta en el expediente';
var PHRASE_MISSING_EN = 'not on record';

var WEEKDAYS = {
  domingo: 0, sunday: 0, dom: 0, sun: 0,
  lunes: 1, monday: 1, lun: 1, mon: 1,
  martes: 2, tuesday: 2, tue: 2, tues: 2,
  miercoles: 3, wednesday: 3, mie: 3, wed: 3,
  jueves: 4, thursday: 4, jue: 4, thu: 4, thur: 4, thurs: 4,
  viernes: 5, friday: 5, vie: 5, fri: 5,
  sabado: 6, saturday: 6, sab: 6, sat: 6
};

var MONTHS = {
  ene: 1, enero: 1, jan: 1, january: 1,
  feb: 2, febrero: 2, february: 2,
  mar: 3, marzo: 3, march: 3,
  abr: 4, abril: 4, apr: 4, april: 4,
  may: 5, mayo: 5,
  jun: 6, junio: 6, june: 6,
  jul: 7, julio: 7, july: 7,
  ago: 8, agosto: 8, aug: 8, august: 8,
  sep: 9, sept: 9, septiembre: 9, setiembre: 9, set: 9, september: 9,
  oct: 10, octubre: 10, october: 10,
  nov: 11, noviembre: 11, november: 11,
  dic: 12, diciembre: 12, dec: 12, december: 12
};

var SHEET_DEFS = {
  hoy: {
    name: 'Hoy y esta semana',
    headers: ['Hecho', 'Entrega', 'Quién', 'Qué hay que hacer', 'Notas', 'Sección'],
    dateHeaders: ['Entrega']
  },
  calendario: {
    name: 'Calendario',
    headers: ['Fecha', 'Quién', 'Título', 'Detalle', 'Hora', 'Origen'],
    dateHeaders: ['Fecha']
  },
  ninos: {
    name: 'Niños',
    headers: ['Nombre', 'Grado', 'Docente', 'Sigue calificaciones', 'Color', 'Escuela', 'Informe', 'Estado del enlace', 'Resumen de notas', 'Notas'],
    dateHeaders: ['Informe']
  },
  nuevo: {
    name: 'Qué hay de nuevo',
    headers: ['Fecha', 'Qué cambió'],
    dateHeaders: ['Fecha']
  },
  quehaceres: {
    name: 'Quehaceres y recompensas',
    headers: ['Hecho', 'Entrega o día', 'Quién', 'Quehacer', 'Puntos', 'Recurrencia', 'Notas'],
    dateHeaders: ['Entrega o día']
  },
  catalogo: {
    name: 'Catálogo de recompensas',
    headers: ['Recompensa', 'Costo en puntos', 'Requiere adulto', 'Notas'],
    dateHeaders: []
  },
  movimientos: {
    name: 'Movimientos de puntos',
    headers: ['Fecha', 'Quién', 'Puntos', 'Motivo', 'Tipo', 'Estado'],
    dateHeaders: ['Fecha']
  },
  seguridad: {
    name: 'Seguridad',
    headers: ['Tipo', 'Detalle', 'Quién', 'Visible para', 'Vigente hasta', 'Notas'],
    dateHeaders: ['Vigente hasta']
  },
  ajustes: {
    name: 'Ajustes',
    headers: ['Clave', 'Valor'],
    dateHeaders: []
  },
  bloqueo: {
    name: 'No restaurar',
    headers: ['Clave', 'Motivo'],
    dateHeaders: []
  }
};

var DEFAULT_SETTINGS = [
  ['nombre_familia', '{{FAMILY_NAME}}'],
  ['idioma', 'es'],
  ['semana_empieza', 'domingo'],
  ['puntos', 'no'],
  ['ubicacion_en_vivo', 'no'],
  ['color_familia', '#0D9488'],
  ['cadena_estado', 'libre'],
  ['cadena_inicio', '']
];

function stripAccents(value) {
  return String(value == null ? '' : value)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function normalizeKeyPart(value) {
  return stripAccents(value).toLowerCase().replace(/\s+/g, ' ').trim();
}

function dedupKey(parts) {
  return (parts || []).map(normalizeKeyPart).join('|');
}

function taskKey(due, who, what) {
  return dedupKey([due, who, what]);
}

function whoWhatKey(who, what) {
  return dedupKey([who, what]);
}

function eventKey(due, who, title, time) {
  return dedupKey([due, who, title, time]);
}

function isChecked(value) {
  if (value === true) return true;
  var n = normalizeKeyPart(value);
  return n === 'true' || n === 'si' || n === 'yes' || n === 'hecho' || n === 'done' || n === 'x';
}

function isMissingSection(section) {
  var n = normalizeKeyPart(section);
  return n.indexOf('faltante') !== -1 || n.indexOf('missing') !== -1;
}

function missingPhrase(lang) {
  return lang === 'en' ? PHRASE_MISSING_EN : PHRASE_MISSING_ES;
}

function orMissing(value, lang) {
  var text = String(value == null ? '' : value).trim();
  if (!text) return missingPhrase(lang);
  var n = normalizeKeyPart(text);
  if (n === normalizeKeyPart(PHRASE_MISSING_ES) || n === 'not on record') {
    return missingPhrase(lang);
  }
  return text;
}

function tracksGrades(value) {
  var n = normalizeKeyPart(value);
  return n === 'si' || n === 'yes' || n === 'true' || n === '1';
}

function gradeLine(kid, lang) {
  if (!tracksGrades(kid && kid.track)) return missingPhrase(lang);
  return orMissing(kid.grades, lang);
}

function parseRawDate(text) {
  var raw = String(text == null ? '' : text).trim();
  if (!raw) return { kind: 'empty', text: '' };
  var n = normalizeKeyPart(raw);
  if (n === 'pronto' || n === 'soon') return { kind: 'soon', text: raw };
  if (Object.prototype.hasOwnProperty.call(WEEKDAYS, n)) {
    return { kind: 'weekday', weekday: WEEKDAYS[n], text: raw };
  }
  var parsed = matchDate_(n);
  if (!parsed || !isCalendarDay_(parsed.y, parsed.m, parsed.d)) {
    return { kind: 'unknown', text: raw };
  }
  return { kind: 'date', y: parsed.y, m: parsed.m, d: parsed.d, text: raw };
}

function matchDate_(n) {
  var found;
  found = n.match(/^(\d{1,2})\s+de\s+([a-z]+)(?:\s+de\s+(\d{4}))?$/);
  if (found && MONTHS[found[2]]) {
    return { d: Number(found[1]), m: MONTHS[found[2]], y: found[3] ? Number(found[3]) : null };
  }
  found = n.match(/^(\d{1,2})\s+([a-z]+)\.?(?:\s+(\d{4}))?$/);
  if (found && MONTHS[found[2]]) {
    return { d: Number(found[1]), m: MONTHS[found[2]], y: found[3] ? Number(found[3]) : null };
  }
  found = n.match(/^([a-z]+)\.?\s+(\d{1,2})(?:,)?(?:\s+(\d{4}))?$/);
  if (found && MONTHS[found[1]]) {
    return { d: Number(found[2]), m: MONTHS[found[1]], y: found[3] ? Number(found[3]) : null };
  }
  return null;
}

function weekdayOf(y, m, d) {
  if (!y || m < 1 || m > 12 || d < 1 || d > 31) return null;
  var dt = new Date(Date.UTC(y, m - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) return null;
  return dt.getUTCDay();
}

function isCalendarDay_(y, m, d) {
  if (m < 1 || m > 12 || d < 1 || d > 31) return false;
  if (y == null) return weekdayOf(2024, m, d) !== null;
  return weekdayOf(y, m, d) !== null;
}

function resolveDate(parsed, today) {
  if (!parsed || parsed.kind !== 'date' || !today) return null;
  var y = parsed.y == null ? today.y : parsed.y;
  if (weekdayOf(y, parsed.m, parsed.d) === null) return null;
  return { y: y, m: parsed.m, d: parsed.d };
}

function compareYmd(a, b) {
  if (a.y !== b.y) return a.y < b.y ? -1 : 1;
  if (a.m !== b.m) return a.m < b.m ? -1 : 1;
  if (a.d !== b.d) return a.d < b.d ? -1 : 1;
  return 0;
}

function toRawDate(y, m, d, lang, today, forceYear) {
  if (weekdayOf(y, m, d) === null) return null;
  var es = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  var en = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var month = (lang === 'en' ? en : es)[m - 1];
  var text = d + ' ' + month;
  if (forceYear || !today || today.y !== y) text += ' ' + y;
  return text;
}

function weekdayName(y, m, d, lang) {
  var index = weekdayOf(y, m, d);
  if (index === null) return null;
  var es = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  var en = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  return (lang === 'en' ? en : es)[index];
}

function weekStartIndex(weekStart) {
  var n = normalizeKeyPart(weekStart || 'domingo');
  if (n === 'monday' || n === 'lunes') return 1;
  return 0;
}

function indexInWeek(weekday, start) {
  return (weekday - start + 7) % 7;
}

function isOverdueDate(dueText, done, today) {
  if (done || !today) return false;
  var parsed = parseRawDate(dueText);
  if (parsed.kind !== 'date') return false;
  var resolved = resolveDate(parsed, today);
  if (!resolved) return false;
  return compareYmd(resolved, today) < 0;
}

function isOverdueChore(row, today, weekStart) {
  if (!row || row.done || !today) return false;
  var recurrence = normalizeKeyPart(row.recurrence || '');
  if (recurrence === 'diaria' || recurrence === 'daily') return false;
  var parsed = parseRawDate(row.due);
  if (parsed.kind === 'date') return isOverdueDate(row.due, false, today);
  var weekly = recurrence === 'semanal' || recurrence === 'weekly' || recurrence === '';
  if (parsed.kind !== 'weekday' || !weekly) return false;
  var todayWeekday = weekdayOf(today.y, today.m, today.d);
  if (todayWeekday === null) return false;
  var start = weekStartIndex(weekStart);
  return indexInWeek(parsed.weekday, start) < indexInWeek(todayWeekday, start);
}

function hasLabel(text, label) {
  var haystack = normalizeKeyPart(text || '');
  var needle = normalizeKeyPart(label);
  if (!needle) return false;
  var from = 0;
  while (from < haystack.length) {
    var at = haystack.indexOf(needle, from);
    if (at === -1) return false;
    var before = at === 0 ? '' : haystack.charAt(at - 1);
    var after = haystack.charAt(at + needle.length) || '';
    if (!/[a-z0-9]/.test(before) && !/[a-z0-9]/.test(after)) return true;
    from = at + needle.length;
  }
  return false;
}

function isUnconfirmed(text) {
  return hasLabel(text, 'sin confirmar') || hasLabel(text, 'unconfirmed');
}

function isInferred(text) {
  return hasLabel(text, 'inferido') || hasLabel(text, 'inferred');
}

function decorateNotes(row) {
  var notes = row && (row.notes || row.detail) || '';
  return {
    unconfirmed: isUnconfirmed(notes),
    inferred: isInferred(notes)
  };
}

function splitActions(rows, today) {
  var overdue = [];
  var open = [];
  (rows || []).forEach(function (row) {
    var flags = decorateNotes(row);
    var copy = Object.assign({}, row, flags);
    copy.overdue = isOverdueDate(row.due, row.done, today);
    if (copy.overdue) overdue.push(copy);
    else open.push(copy);
  });
  return { overdue: overdue, open: open };
}

function splitChores(rows, today, weekStart) {
  var overdue = [];
  var open = [];
  (rows || []).forEach(function (row) {
    var copy = Object.assign({}, row);
    copy.overdue = isOverdueChore(row, today, weekStart);
    if (copy.overdue) overdue.push(copy);
    else open.push(copy);
  });
  return { overdue: overdue, open: open };
}

function dueRank(due, today) {
  var parsed = parseRawDate(due);
  if (parsed.kind === 'date') {
    var resolved = resolveDate(parsed, today);
    if (!resolved) return 50000000;
    return resolved.y * 10000 + resolved.m * 100 + resolved.d;
  }
  if (parsed.kind === 'soon') return 80000000;
  return 90000000;
}

function sortMissing(rows, today) {
  var list = (rows || []).map(function (row, index) {
    var flags = decorateNotes(row);
    return Object.assign({}, row, flags, {
      _index: index,
      overdue: isOverdueDate(row.due, row.done, today)
    });
  });
  list.sort(function (a, b) {
    var delta = dueRank(a.due, today) - dueRank(b.due, today);
    if (delta) return delta;
    return a._index - b._index;
  });
  var flagged = false;
  return list.map(function (row) {
    var oldest = false;
    if (!flagged && !row.done && parseRawDate(row.due).kind === 'date') {
      oldest = true;
      flagged = true;
    }
    return {
      due: row.due,
      who: row.who,
      what: row.what,
      notes: row.notes,
      done: row.done,
      section: row.section,
      key: row.key,
      row: row.row,
      overdue: row.overdue,
      oldest: oldest,
      unconfirmed: row.unconfirmed,
      inferred: row.inferred,
      nativeDate: row.nativeDate
    };
  });
}

function buildHubLists(input) {
  var today = input.today;
  var para = [];
  var missing = [];
  (input.actions || []).forEach(function (row) {
    if (isMissingSection(row.section)) missing.push(row);
    else para.push(row);
  });
  var actions = splitActions(para, today);
  var chores = splitChores(input.chores || [], today, input.weekStart || 'domingo');
  return {
    overdueActions: actions.overdue,
    actions: actions.open,
    missing: sortMissing(missing, today),
    overdueChores: chores.overdue,
    chores: chores.open
  };
}

function planUpsert(existing, incoming, opts) {
  var options = opts || {};
  var mode = options.mode || 'task';
  var blocked = options.blocked || [];
  var key = incoming.key;
  if (blocked.indexOf(key) !== -1) return { action: 'skip-blocked', key: key };
  var match = -1;
  for (var i = 0; i < existing.length; i++) {
    if (existing[i].key === key) {
      match = i;
      break;
    }
  }
  if (match !== -1) return { action: 'update', index: match, keepDone: true, key: key };
  if (mode === 'task' || mode === 'chore') {
    var loose = [];
    for (var j = 0; j < existing.length; j++) {
      if (existing[j].whoWhat && existing[j].whoWhat === incoming.whoWhat) loose.push(j);
    }
    if (loose.length === 1) return { action: 'update-date', index: loose[0], keepDone: true, key: key };
  }
  return { action: 'insert', keepDone: false, done: false, key: key };
}

function planForget(existing, key) {
  var remove = [];
  (existing || []).forEach(function (row, index) {
    if (row.key === key) remove.push(index);
  });
  return { blockKey: key, removeIndexes: remove };
}

function pruneFamilyEvents(rows, today) {
  var remove = [];
  (rows || []).forEach(function (row, index) {
    var who = normalizeKeyPart(row.who);
    if (who !== 'familia' && who !== 'family') return;
    var origin = normalizeKeyPart(row.origin || 'evento');
    if (origin !== 'evento' && origin !== 'event') return;
    if (parseRawDate(row.due).kind !== 'date') return;
    var resolved = resolveDate(parseRawDate(row.due), today);
    if (!resolved) return;
    if (compareYmd(resolved, today) < 0) remove.push(index);
  });
  return { removeIndexes: remove };
}

function safeColor(hex, fallback) {
  var backup = fallback || '#0D9488';
  return /^#[0-9A-Fa-f]{6}$/.test(String(hex || '')) ? String(hex) : backup;
}

function parseRawDateTime(text) {
  var raw = String(text || '').trim();
  var n = normalizeKeyPart(raw);
  var found = n.match(/^(\d{1,2})\s+([a-z]+)\.?(?:\s+(\d{4}))?\s+(\d{1,2}):(\d{2})$/);
  if (!found || !MONTHS[found[2]]) return null;
  var hour = Number(found[4]);
  var minute = Number(found[5]);
  if (hour > 23 || minute > 59) return null;
  var dateText = found[1] + ' ' + found[2] + (found[3] ? ' ' + found[3] : '');
  var datePart = parseRawDate(dateText);
  if (datePart.kind !== 'date') return null;
  return { y: datePart.y, m: datePart.m, d: datePart.d, hh: hour, mm: minute };
}

function minutesOf(parts) {
  return Date.UTC(parts.y, parts.m - 1, parts.d, parts.hh || 0, parts.mm || 0) / 60000;
}

function classifyChainLock(estado, inicioText, nowParts, staleMinutes) {
  var state = normalizeKeyPart(estado || '');
  if (!state || state === 'libre' || state === 'free' || state === 'idle') {
    return { estado: 'libre', libre: true, stale: false };
  }
  if (state !== 'en_curso' && state !== 'running' && state !== 'en curso') {
    return { estado: 'desconocido', libre: false, stale: false };
  }
  var start = parseRawDateTime(inicioText || '');
  if (!start || start.y == null || !nowParts) {
    return { estado: 'en_curso', libre: false, stale: false };
  }
  var age = minutesOf(nowParts) - minutesOf(start);
  var limit = staleMinutes == null ? 90 : staleMinutes;
  if (age > limit) return { estado: 'stale', libre: false, stale: true, minutos: age };
  return { estado: 'en_curso', libre: false, stale: false, minutos: age };
}

function pointsBalance(ledger, who) {
  var wanted = normalizeKeyPart(who);
  var balance = 0;
  (ledger || []).forEach(function (row) {
    if (normalizeKeyPart(row.who) !== wanted) return;
    var points = Number(row.points);
    if (!isFinite(points)) return;
    var type = normalizeKeyPart(row.type);
    var status = normalizeKeyPart(row.status);
    var earned = type === 'ganado' || type === 'earned';
    var spent = type === 'canjeado' || type === 'redeemed';
    var confirmed = status === 'confirmado' || status === 'confirmed';
    var pending = status === 'pendiente' || status === 'pending';
    if (earned && confirmed) balance += points;
    if (spent && (confirmed || pending)) balance -= points;
  });
  return balance;
}

function asSafeCellText(text) {
  var value = String(text == null ? '' : text);
  var first = value.charAt(0);
  if (first === '=' || first === '+' || first === '-' || first.charCodeAt(0) === 64) {
    return "'" + value;
  }
  return value;
}

function isNativeDateValue(value) {
  return Object.prototype.toString.call(value) === '[object Date]';
}

function cleanText(value, maxLen) {
  var text = String(value == null ? '' : value).replace(/\s+/g, ' ').trim();
  var limit = maxLen || 500;
  if (text.length > limit) text = text.slice(0, limit);
  return text;
}

function yesNo(value, fallback) {
  var n = normalizeKeyPart(value);
  if (n === 'si' || n === 'yes' || n === 'true' || n === '1') return true;
  if (n === 'no' || n === 'false' || n === '0') return false;
  return fallback;
}

function sampleTables_() {
  return [
    {
      id: 'hoy',
      rows: [
        ['FALSE', '2 ene', '{{CHILD_1}}', 'Entregar el formulario de la excursión', 'Ejemplo. Sale de un boletín docente.', 'Para ustedes'],
        ['FALSE', 'Pronto', '{{CHILD_2}}', 'Comprar el material del reto de clase', 'Ejemplo. Sin fecha, la clave usa Pronto.', 'Para ustedes'],
        ['TRUE', '20 mar', 'Familia', 'Preparar la merienda de la salida', 'Ejemplo ya marcado. El refresco no lo destilda.', 'Para ustedes'],
        ['FALSE', '3 feb', '{{CHILD_1}}', 'Ensayo de ciencias', 'Ejemplo de trabajo faltante. El informe marca 0.', 'Trabajo faltante'],
        ['FALSE', '28 mar', '{{CHILD_1}}', 'Lámina de historia', 'Ejemplo más nuevo.', 'Trabajo faltante']
      ]
    },
    {
      id: 'calendario',
      rows: [
        ['20 mar', 'Familia', 'Fiesta de cumpleaños', 'Calendario: Fiesta de cumpleaños, 16:00. ¿Qué preparamos de comer?', '16:00', 'evento'],
        ['4 mar', '{{CHILD_1}}', 'Concierto escolar', 'Calendario: Concierto escolar, 18:30. Llegada 18:00. Vestimenta: no consta en el expediente. [sin confirmar]', '18:30', 'evento'],
        ['4 mar', '{{CHILD_1}}', 'Concierto escolar', 'Calendario: Concierto escolar, 19:00. La otra fuente no coincide. [sin confirmar]', '19:00', 'evento'],
        ['2 ene', '{{CHILD_1}}', 'Entregar el formulario de la excursión', 'Proyección de una acción abierta.', '', 'accion']
      ]
    },
    {
      id: 'ninos',
      rows: [
        ['{{CHILD_1}}', '{{CHILD_1_GRADE}}', '{{TEACHER_1}}', 'sí', '#3B82F6', '{{SCHOOL_NAME}}', '15 ene', 'vigente', 'Lectura 90; Matemáticas 85', 'Ejemplo con boletín.'],
        ['{{CHILD_2}}', 'no consta en el expediente', 'no consta en el expediente', 'no', '#8B5CF6', '{{SCHOOL_NAME}}', '', 'no aplica', 'no consta en el expediente', 'Ejemplo sin boletín.']
      ]
    },
    {
      id: 'nuevo',
      rows: [
        ['15 mar', '{{CHILD_1}}: el informe nuevo sustituye al anterior.'],
        ['15 mar', 'El concierto del 4 mar tiene dos horas. Sin confirmar.']
      ]
    },
    {
      id: 'quehaceres',
      rows: [
        ['FALSE', 'diaria', '{{CHILD_1}}', 'Poner la mesa', '1', 'diaria', 'Ejemplo. La mesa queda lista.'],
        ['FALSE', 'domingo', '{{CHILD_2}}', 'Sacar la basura', '2', 'semanal', 'Ejemplo semanal.'],
        ['FALSE', 'diaria', 'Familia', 'Cuidar la mascota', '1', 'diaria', 'Ejemplo de toda la casa.']
      ]
    },
    {
      id: 'catalogo',
      rows: [
        ['Elegir la película familiar', '10', 'sí', 'Un adulto confirma el canje.'],
        ['Salida al parque', '8', 'sí', 'Ejemplo genérico.'],
        ['Media hora extra de juego', '5', 'sí', 'Ejemplo genérico.']
      ]
    },
    {
      id: 'movimientos',
      rows: [
        ['15 mar', '{{CHILD_1}}', '1', 'Poner la mesa', 'ganado', 'confirmado']
      ]
    },
    {
      id: 'seguridad',
      rows: [
        ['contacto', '{{EMERGENCY_CONTACT_1}}', '{{PARENT_1}}', 'Familia', '', 'Ejemplo. El dato real solo vive en la hoja de la familia.'],
        ['recogida', 'Recoger a {{CHILD_1}} a las 17:00. Plan B: {{PARENT_2}}.', '{{CHILD_1}}', 'Familia', '20 mar', 'Ejemplo de plan. No es un mapa.'],
        ['acuerdo', 'La ubicación en vivo está apagada. Compartimos planes y check-in.', 'Familia', 'Familia', '', 'Valor por defecto.']
      ]
    },
    {
      id: 'ajustes',
      rows: DEFAULT_SETTINGS.map(function (pair) { return [pair[0], pair[1]]; })
    }
  ];
}
