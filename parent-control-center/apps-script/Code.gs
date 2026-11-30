/**
 * Página compartida y escrituras seguras del Centro familiar.
 * La hoja es la fuente de verdad. Esta página la lee en vivo.
 * Las casillas de la familia no se pisan al actualizar una fila.
 * Las fechas se escriben como texto plano.
 */

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('Centro familiar')
    .addItem('Preparar pestañas', 'inicializarCentro')
    .addItem('Cargar filas de ejemplo', 'cargarEjemplos')
    .addToUi();
}

function doGet(e) {
  var denied = accessDenied_(e);
  if (denied) {
    return HtmlService.createHtmlOutput(denied).setTitle('Centro familiar');
  }
  return HtmlService.createHtmlOutputFromFile('index')
    .setTitle('Centro familiar')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

function accessDenied_(e) {
  var props = PropertiesService.getScriptProperties();
  var pageKey = props.getProperty('PAGE_KEY') || '';
  var given = e && e.parameter ? String(e.parameter.k || '') : '';
  if (pageKey && given !== pageKey) return deniedHtml_();
  var allow = props.getProperty('FAMILY_EMAILS') || '';
  if (!allow) return '';
  var email = '';
  try {
    email = Session.getActiveUser().getEmail() || '';
  } catch (err) {
    email = '';
  }
  if (!email) return deniedHtml_();
  var list = allow.split(',').map(function (item) { return normalizeKeyPart(item); });
  if (list.indexOf(normalizeKeyPart(email)) === -1) return deniedHtml_();
  return '';
}

function deniedHtml_() {
  return '<!DOCTYPE html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">' +
    '<title>Centro familiar</title><body style="font-family:sans-serif;background:#f4efe6;color:#1c1917;padding:2rem">' +
    '<h1>Centro familiar</h1><p>Esta página es solo para las cuentas de la familia.</p>' +
    '<p>Family hub. This page is only for the family accounts.</p></body></html>';
}

function obtenerCentro() {
  try {
    var ss = hubSheet_();
    var tz = ss.getSpreadsheetTimeZone() || 'Etc/UTC';
    var today = todayParts_(tz);
    var settings = settingsMap_(ss);
    var lang = normalizeKeyPart(settings.idioma) === 'en' ? 'en' : 'es';
    var kids = readKids_(ss, lang);
    var hoy = readTable_(ss, SHEET_DEFS.hoy);
    if (hoy.missing) return fail_('FALTA_PESTANA');
    var actions = hoy.rows.map(mapHoy_);
    var choreRows = readChores_(ss);
    var lists = buildHubLists({
      today: today,
      actions: actions,
      chores: choreRows,
      weekStart: settings.semana_empieza || 'domingo'
    });
    var ledger = readLedger_(ss);
    var props = PropertiesService.getScriptProperties();
    var guarded = !!(props.getProperty('PAGE_KEY') || props.getProperty('FAMILY_EMAILS'));
    return {
      ok: true,
      demo: false,
      warn: guarded ? '' : 'sin_clave',
      today: today,
      todayLabel: heading_(today, lang),
      config: {
        familyName: settings.nombre_familia || '{{FAMILY_NAME}}',
        language: lang,
        liveLocation: yesNo(settings.ubicacion_en_vivo, false),
        weekStart: settings.semana_empieza || 'domingo',
        pointsEnabled: yesNo(settings.puntos, false),
        familyColor: safeColor(settings.color_familia, '#0D9488')
      },
      kids: kids,
      overdueActions: lists.overdueActions,
      actions: lists.actions,
      missing: lists.missing,
      calendar: readEvents_(ss),
      whatsNew: readWhatsNew_(ss),
      overdueChores: lists.overdueChores,
      chores: lists.chores,
      rewards: readRewards_(ss),
      ledger: ledger,
      balances: balancesFor_(ledger, kids),
      safety: readSafety_(ss),
      nativeDateWarning: hasNativeDate_(actions.concat(choreRows).concat(readEvents_(ss)))
    };
  } catch (err) {
    if (String(err && err.message) === 'NO_SHEET') return fail_('NO_SHEET');
    console.error(err && err.message ? err.message : 'ERROR');
    return fail_('ERROR');
  }
}

function agregarAccion(payload) {
  payload = payload || {};
  var who = cleanText(payload.who, 80);
  var what = cleanText(payload.what, 280);
  if (!who || !what) return fail_('FALTA_DATO');
  return upsertHoy_({
    due: cleanText(payload.due, 40) || 'Pronto',
    who: who,
    what: what,
    notes: cleanText(payload.notes || '', 500),
    section: 'Para ustedes'
  });
}

function editarAccion(payload) {
  return withLock_(function () {
    payload = payload || {};
    var ss = hubSheet_();
    var sheet = ss.getSheetByName(SHEET_DEFS.hoy.name);
    if (!sheet) return fail_('FALTA_PESTANA');
    var rows = readTable_(ss, SHEET_DEFS.hoy).rows.map(mapHoy_);
    var found = findKey_(rows, payload.key);
    if (!found) return fail_('NO_ENCUENTRO');
    if (isMissingSection(found.section)) return fail_('SOLO_PARA_USTEDES');
    var due = cleanText(payload.due || found.due, 40) || 'Pronto';
    var who = cleanText(payload.who || found.who, 80);
    var what = cleanText(payload.what || found.what, 280);
    var notes = cleanText(payload.notes != null ? payload.notes : found.notes, 500);
    if (!who || !what) return fail_('FALTA_DATO');
    var nextKey = taskKey(due, who, what);
    if (blockedKeys_(ss).indexOf(nextKey) !== -1) return fail_('BLOQUEADO');
    for (var i = 0; i < rows.length; i++) {
      if (rows[i].key === nextKey && rows[i].row !== found.row) return fail_('YA_EXISTE');
    }
    writeMapped_(sheet, SHEET_DEFS.hoy, found.row, {
      'Entrega': due,
      'Quién': who,
      'Qué hay que hacer': what,
      'Notas': notes,
      'Sección': 'Para ustedes'
    });
    return { ok: true };
  });
}

function borrarAccion(payload) {
  return withLock_(function () {
    var ss = hubSheet_();
    var sheet = ss.getSheetByName(SHEET_DEFS.hoy.name);
    if (!sheet) return fail_('FALTA_PESTANA');
    var rows = readTable_(ss, SHEET_DEFS.hoy).rows.map(mapHoy_);
    var found = findKey_(rows, payload && payload.key);
    if (!found) return fail_('NO_ENCUENTRO');
    if (isMissingSection(found.section)) return fail_('SOLO_PARA_USTEDES');
    sheet.deleteRow(found.row);
    return { ok: true };
  });
}

function olvidarItem(payload) {
  return withLock_(function () {
    payload = payload || {};
    var key = String(payload.key || '');
    if (!key) return fail_('FALTA_DATO');
    var ss = hubSheet_();
    var block = ss.getSheetByName(SHEET_DEFS.bloqueo.name);
    if (!block) return fail_('FALTA_PESTANA');
    if (blockedKeys_(ss).indexOf(key) === -1) {
      appendRow_(block, SHEET_DEFS.bloqueo, {
        'Clave': key,
        'Motivo': cleanText(payload.reason || 'La familia pidió no restaurarlo.', 200)
      });
    }
    var kind = payload.tab === 'quehacer' ? 'quehacer' : (payload.tab === 'calendario' ? 'calendario' : 'hoy');
    deleteMatching_(ss, kind, key);
    return { ok: true };
  });
}

function marcarHecho(payload) {
  return withLock_(function () {
    payload = payload || {};
    var chore = payload.tab === 'quehacer';
    var def = chore ? SHEET_DEFS.quehaceres : SHEET_DEFS.hoy;
    var ss = hubSheet_();
    var sheet = ss.getSheetByName(def.name);
    if (!sheet) return fail_('FALTA_PESTANA');
    var rows = chore ? readChores_(ss) : readTable_(ss, def).rows.map(mapHoy_);
    var found = findKey_(rows, payload.key);
    if (!found) return fail_('NO_ENCUENTRO');
    var cell = sheet.getRange(found.row, 1);
    cell.setDataValidation(SpreadsheetApp.newDataValidation().requireCheckbox().build());
    cell.setValue(!!payload.done);
    return { ok: true };
  });
}

function agregarQuehacer(payload) {
  return withLock_(function () {
    return guardarQuehacer_(payload || {});
  });
}

function anotarPuntos(payload) {
  return withLock_(function () {
    payload = payload || {};
    var ss = hubSheet_();
    var found = findKey_(readChores_(ss), payload.key);
    if (!found) return fail_('NO_ENCUENTRO');
    if (!found.done) return fail_('PRIMERO_HECHO');
    var points = Number(found.points) || 0;
    if (points <= 0) return fail_('SIN_PUNTOS');
    var ledger = readLedger_(ss);
    for (var i = 0; i < ledger.length; i++) {
      if (normalizeKeyPart(ledger[i].who) === normalizeKeyPart(found.who) &&
          normalizeKeyPart(ledger[i].reason) === normalizeKeyPart(found.what) &&
          (normalizeKeyPart(ledger[i].type) === 'ganado' || normalizeKeyPart(ledger[i].type) === 'earned')) {
        return { ok: true, action: 'ya_anotado' };
      }
    }
    var sheet = ss.getSheetByName(SHEET_DEFS.movimientos.name);
    if (!sheet) return fail_('FALTA_PESTANA');
    var today = todayParts_(ss.getSpreadsheetTimeZone() || 'Etc/UTC');
    appendRow_(sheet, SHEET_DEFS.movimientos, {
      'Fecha': toRawDate(today.y, today.m, today.d, 'es', today, false),
      'Quién': found.who,
      'Puntos': String(points),
      'Motivo': found.what,
      'Tipo': 'ganado',
      'Estado': 'confirmado'
    });
    return { ok: true, action: 'insert' };
  });
}

function pedirCanje(payload) {
  return withLock_(function () {
    payload = payload || {};
    var who = cleanText(payload.who, 80);
    if (!who) return fail_('FALTA_DATO');
    var ss = hubSheet_();
    var reward = null;
    readRewards_(ss).forEach(function (item) {
      if (normalizeKeyPart(item.name) === normalizeKeyPart(payload.reward)) reward = item;
    });
    if (!reward) return fail_('NO_ENCUENTRO');
    if (pointsBalance(readLedger_(ss), who) < reward.cost) return fail_('PUNTOS_INSUFICIENTES');
    var sheet = ss.getSheetByName(SHEET_DEFS.movimientos.name);
    if (!sheet) return fail_('FALTA_PESTANA');
    var today = todayParts_(ss.getSpreadsheetTimeZone() || 'Etc/UTC');
    appendRow_(sheet, SHEET_DEFS.movimientos, {
      'Fecha': toRawDate(today.y, today.m, today.d, 'es', today, false),
      'Quién': who,
      'Puntos': String(reward.cost),
      'Motivo': reward.name,
      'Tipo': 'canjeado',
      'Estado': 'pendiente'
    });
    return { ok: true, action: 'pendiente' };
  });
}

function confirmarCanje(payload) {
  return withLock_(function () {
    payload = payload || {};
    var ss = hubSheet_();
    var sheet = ss.getSheetByName(SHEET_DEFS.movimientos.name);
    if (!sheet) return fail_('FALTA_PESTANA');
    var found = null;
    readLedger_(ss).forEach(function (row) {
      if (String(row.row) === String(payload.row)) found = row;
    });
    if (!found) return fail_('NO_ENCUENTRO');
    var type = normalizeKeyPart(found.type);
    if (type !== 'canjeado' && type !== 'redeemed') return fail_('NO_ES_CANJE');
    writeMapped_(sheet, SHEET_DEFS.movimientos, found.row, { 'Estado': 'confirmado' });
    return { ok: true };
  });
}

function registrarCheckin(payload) {
  return withLock_(function () {
    payload = payload || {};
    var who = cleanText(payload.who, 80);
    var phrase = normalizeKeyPart(payload.phrase);
    var phrases = {
      'ya llegue': 'Ya llegué',
      'ya me recogieron': 'Ya me recogieron',
      'i arrived': 'I arrived',
      'i was picked up': 'I was picked up'
    };
    if (!who || !phrases[phrase]) return fail_('FALTA_DATO');
    var ss = hubSheet_();
    var sheet = ss.getSheetByName(SHEET_DEFS.seguridad.name);
    if (!sheet) return fail_('FALTA_PESTANA');
    var now = nowParts_(ss.getSpreadsheetTimeZone() || 'Etc/UTC');
    var when = toRawDate(now.y, now.m, now.d, 'es', null, true) + ' ' + two_(now.hh) + ':' + two_(now.mm);
    appendRow_(sheet, SHEET_DEFS.seguridad, {
      'Tipo': 'check-in',
      'Detalle': phrases[phrase] + ' — ' + when,
      'Quién': who,
      'Visible para': 'Familia',
      'Vigente hasta': toRawDate(now.y, now.m, now.d, 'es', now, false),
      'Notas': 'Check-in voluntario. No es una ubicación.'
    });
    return { ok: true };
  });
}

function registrarAccionDesdeBot(obj) {
  obj = obj || {};
  var who = cleanText(obj.who, 80);
  var what = cleanText(obj.what, 280);
  if (!who || !what) return fail_('FALTA_DATO');
  return upsertHoy_({
    due: cleanText(obj.due, 40) || 'Pronto',
    who: who,
    what: what,
    notes: cleanText(obj.notes || '', 500),
    section: 'Para ustedes'
  });
}

function registrarTrabajoFaltanteDesdeBot(obj) {
  obj = obj || {};
  var who = cleanText(obj.who, 80);
  var what = cleanText(obj.what, 280);
  if (!who || !what) return fail_('FALTA_DATO');
  return upsertHoy_({
    due: cleanText(obj.due, 40) || 'Pronto',
    who: who,
    what: what,
    notes: cleanText(obj.notes || '', 500),
    section: 'Trabajo faltante'
  });
}

function registrarEventoDesdeBot(obj) {
  return withLock_(function () {
    return guardarEvento_(obj || {});
  });
}

function registrarQuehacerDesdeBot(obj) {
  return agregarQuehacer(obj || {});
}

function actualizarFichaDesdeBot(obj) {
  return withLock_(function () {
    obj = obj || {};
    var name = cleanText(obj.name, 80);
    if (!name) return fail_('FALTA_DATO');
    var ss = hubSheet_();
    var sheet = ss.getSheetByName(SHEET_DEFS.ninos.name);
    if (!sheet) return fail_('FALTA_PESTANA');
    var found = null;
    readTable_(ss, SHEET_DEFS.ninos).rows.forEach(function (row) {
      if (normalizeKeyPart(row['Nombre']) === normalizeKeyPart(name)) found = row;
    });
    var values = {};
    if (obj.grade != null) values['Grado'] = cleanText(obj.grade, 80);
    if (obj.teacher != null) values['Docente'] = cleanText(obj.teacher, 80);
    if (obj.track != null) values['Sigue calificaciones'] = cleanText(obj.track, 12);
    if (obj.school != null) values['Escuela'] = cleanText(obj.school, 120);
    if (obj.color != null) values['Color'] = safeColor(obj.color, '#3B82F6');
    if (obj.report != null) values['Informe'] = cleanText(obj.report, 40);
    if (obj.linkStatus != null) values['Estado del enlace'] = cleanText(obj.linkStatus, 40);
    if (obj.grades != null) values['Resumen de notas'] = cleanText(obj.grades, 500);
    if (!found) {
      appendRow_(sheet, SHEET_DEFS.ninos, Object.assign({
        'Nombre': name,
        'Grado': '',
        'Docente': '',
        'Sigue calificaciones': 'no',
        'Color': '#3B82F6',
        'Escuela': '',
        'Informe': '',
        'Estado del enlace': '',
        'Resumen de notas': '',
        'Notas': ''
      }, values));
      return { ok: true, action: 'insert' };
    }
    writeMapped_(sheet, SHEET_DEFS.ninos, found.row, values);
    return { ok: true, action: 'update' };
  });
}

function reemplazarQueHayDeNuevo(filas) {
  return withLock_(function () {
    var ss = hubSheet_();
    var sheet = ss.getSheetByName(SHEET_DEFS.nuevo.name);
    if (!sheet) return fail_('FALTA_PESTANA');
    var last = sheet.getLastRow();
    if (last > 1) sheet.getRange(2, 1, last - 1, SHEET_DEFS.nuevo.headers.length).clearContent();
    (filas || []).forEach(function (item) {
      appendRow_(sheet, SHEET_DEFS.nuevo, {
        'Fecha': cleanText(item.date || item.fecha || '', 40),
        'Qué cambió': cleanText(item.change || item.cambio || '', 500)
      });
    });
    return { ok: true, count: (filas || []).length };
  });
}

function podarEventosFamiliaPasados() {
  return withLock_(function () {
    var ss = hubSheet_();
    var sheet = ss.getSheetByName(SHEET_DEFS.calendario.name);
    if (!sheet) return fail_('FALTA_PESTANA');
    var today = todayParts_(ss.getSpreadsheetTimeZone() || 'Etc/UTC');
    var events = readEvents_(ss);
    var plan = pruneFamilyEvents(events, today);
    var rows = plan.removeIndexes.map(function (index) { return events[index].row; });
    rows.sort(function (a, b) { return b - a; });
    rows.forEach(function (rowNumber) { sheet.deleteRow(rowNumber); });
    return { ok: true, removed: rows.length };
  });
}

function proyectarAbiertosEnCalendario() {
  return withLock_(function () {
    var ss = hubSheet_();
    var today = todayParts_(ss.getSpreadsheetTimeZone() || 'Etc/UTC');
    var settings = settingsMap_(ss);
    var hoy = readTable_(ss, SHEET_DEFS.hoy).rows.map(mapHoy_);
    var lists = buildHubLists({
      today: today,
      actions: hoy,
      chores: readChores_(ss),
      weekStart: settings.semana_empieza || 'domingo'
    });
    var wanted = [];
    function addProj(row, origin) {
      if (!row || row.done) return;
      var due = cleanText(row.due, 40);
      var who = cleanText(row.who, 80);
      var title = cleanText(row.what, 180);
      if (!due || !who || !title) return;
      if (parseRawDate(due).kind !== 'date') return;
      wanted.push({
        due: due,
        who: who,
        title: title,
        detail: origin === 'quehacer' ? 'Proyección de un quehacer.' : 'Proyección de una acción.',
        time: '',
        origin: origin
      });
    }
    lists.overdueActions.concat(lists.actions).forEach(function (row) { addProj(row, 'accion'); });
    lists.missing.forEach(function (row) { addProj(row, 'accion'); });
    lists.overdueChores.concat(lists.chores).forEach(function (row) { addProj(row, 'quehacer'); });
    var wantedKeys = {};
    wanted.forEach(function (item) {
      wantedKeys[eventKey(item.due, item.who, item.title, item.time)] = true;
    });
    var sheet = ss.getSheetByName(SHEET_DEFS.calendario.name);
    if (!sheet) return fail_('FALTA_PESTANA');
    var removeRows = [];
    readEvents_(ss).forEach(function (event) {
      var origin = normalizeKeyPart(event.origin);
      if (origin !== 'accion' && origin !== 'quehacer') return;
      if (!wantedKeys[event.key]) removeRows.push(event.row);
    });
    removeRows.sort(function (a, b) { return b - a; });
    removeRows.forEach(function (rowNumber) { sheet.deleteRow(rowNumber); });
    wanted.forEach(function (item) { guardarEvento_(item); });
    return { ok: true, projected: wanted.length, removed: removeRows.length };
  });
}

function revisarBloqueos() {
  try {
    var ss = hubSheet_();
    var settings = settingsMap_(ss);
    var now = nowParts_(ss.getSpreadsheetTimeZone() || 'Etc/UTC');
    var result = classifyChainLock(settings.cadena_estado, settings.cadena_inicio, now, 90);
    result.ok = true;
    return result;
  } catch (err) {
    if (String(err && err.message) === 'NO_SHEET') return fail_('NO_SHEET');
    return fail_('ERROR');
  }
}

function marcarCadenaEnCurso() {
  return setChain_('en_curso', true);
}

function marcarCadenaLibre() {
  return setChain_('libre', false);
}

function inicializarCentro() {
  var ss = hubSheet_();
  var warnings = [];
  Object.keys(SHEET_DEFS).forEach(function (id) {
    var result = ensureSheet_(ss, SHEET_DEFS[id]);
    if (result.warning) warnings.push(result.warning);
  });
  seedSettings_(ss);
  dropDefaultEmpty_(ss);
  try {
    var text = warnings.length
      ? 'Pestañas listas. Revisa encabezados: ' + warnings.join(', ')
      : 'Pestañas listas.';
    ss.toast(text, 'Centro familiar', 6);
  } catch (err) {
    // El editor a veces no tiene interfaz. La función igual deja la hoja lista.
  }
  return { ok: true, warnings: warnings };
}

function cargarEjemplos() {
  var ss = hubSheet_();
  var loaded = [];
  var skipped = [];
  sampleTables_().forEach(function (block) {
    var def = SHEET_DEFS[block.id];
    var sheet = ss.getSheetByName(def.name);
    if (!sheet || sheet.getLastRow() > 1) {
      skipped.push(def.name);
      return;
    }
    block.rows.forEach(function (values) {
      var mapped = {};
      def.headers.forEach(function (header, index) { mapped[header] = values[index]; });
      appendRow_(sheet, def, mapped);
    });
    loaded.push(def.name);
  });
  try {
    ss.toast(
      'Ejemplos en: ' + (loaded.join(', ') || 'ninguna') + '. Sin cambios: ' + (skipped.join(', ') || 'ninguna') + '.',
      'Centro familiar',
      8
    );
  } catch (err2) {}
  return { ok: true, loaded: loaded, skipped: skipped };
}

function upsertHoy_(fields) {
  return withLock_(function () {
    var ss = hubSheet_();
    var sheet = ss.getSheetByName(SHEET_DEFS.hoy.name);
    if (!sheet) return fail_('FALTA_PESTANA');
    var existing = readTable_(ss, SHEET_DEFS.hoy).rows.map(mapHoy_);
    var plan = planUpsert(existing, {
      key: taskKey(fields.due, fields.who, fields.what),
      whoWhat: whoWhatKey(fields.who, fields.what)
    }, { mode: 'task', blocked: blockedKeys_(ss) });
    if (plan.action === 'skip-blocked') return { ok: true, action: 'skip-blocked' };
    var values = {
      'Entrega': fields.due,
      'Quién': fields.who,
      'Qué hay que hacer': fields.what,
      'Notas': fields.notes || '',
      'Sección': fields.section || 'Para ustedes'
    };
    if (plan.action === 'insert') {
      appendRow_(sheet, SHEET_DEFS.hoy, values);
      return { ok: true, action: 'insert' };
    }
    writeMapped_(sheet, SHEET_DEFS.hoy, existing[plan.index].row, values);
    return { ok: true, action: plan.action };
  });
}

function guardarQuehacer_(fields) {
  var who = cleanText(fields.who, 80);
  var what = cleanText(fields.what, 200);
  var due = cleanText(fields.due, 40) || 'Pronto';
  if (!who || !what) return fail_('FALTA_DATO');
  var ss = hubSheet_();
  var sheet = ss.getSheetByName(SHEET_DEFS.quehaceres.name);
  if (!sheet) return fail_('FALTA_PESTANA');
  var existing = readChores_(ss);
  var plan = planUpsert(existing, {
    key: taskKey(due, who, what),
    whoWhat: whoWhatKey(who, what)
  }, { mode: 'chore', blocked: blockedKeys_(ss) });
  if (plan.action === 'skip-blocked') return { ok: true, action: 'skip-blocked' };
  var values = {
    'Entrega o día': due,
    'Quién': who,
    'Quehacer': what,
    'Puntos': String(Math.max(0, Math.round(Number(fields.points) || 0))),
    'Recurrencia': cleanText(fields.recurrence || 'ninguna', 20),
    'Notas': cleanText(fields.notes || '', 400)
  };
  if (plan.action === 'insert') {
    appendRow_(sheet, SHEET_DEFS.quehaceres, values);
    return { ok: true, action: 'insert' };
  }
  writeMapped_(sheet, SHEET_DEFS.quehaceres, existing[plan.index].row, values);
  return { ok: true, action: plan.action };
}

function guardarEvento_(obj) {
  var due = cleanText(obj.due, 40);
  var who = cleanText(obj.who, 80);
  var title = cleanText(obj.title, 180);
  var time = cleanText(obj.time || '', 20);
  var detail = cleanText(obj.detail || '', 500);
  var origin = cleanText(obj.origin || 'evento', 20);
  if (!due || !who || !title) return fail_('FALTA_DATO');
  var ss = hubSheet_();
  var sheet = ss.getSheetByName(SHEET_DEFS.calendario.name);
  if (!sheet) return fail_('FALTA_PESTANA');
  var existing = readEvents_(ss);
  var plan = planUpsert(existing, { key: eventKey(due, who, title, time) }, {
    mode: 'event',
    blocked: blockedKeys_(ss)
  });
  if (plan.action === 'skip-blocked') return { ok: true, action: 'skip-blocked' };
  var values = {
    'Fecha': due,
    'Quién': who,
    'Título': title,
    'Detalle': detail,
    'Hora': time,
    'Origen': origin
  };
  if (plan.action === 'insert') {
    appendRow_(sheet, SHEET_DEFS.calendario, values);
    return { ok: true, action: 'insert' };
  }
  writeMapped_(sheet, SHEET_DEFS.calendario, existing[plan.index].row, values);
  return { ok: true, action: plan.action };
}

function setChain_(estado, stamp) {
  return withLock_(function () {
    var ss = hubSheet_();
    var start = '';
    if (stamp) {
      var now = nowParts_(ss.getSpreadsheetTimeZone() || 'Etc/UTC');
      start = toRawDate(now.y, now.m, now.d, 'es', null, true) + ' ' + two_(now.hh) + ':' + two_(now.mm);
    }
    writeSetting_(ss, 'cadena_estado', estado);
    writeSetting_(ss, 'cadena_inicio', start);
    return { ok: true, estado: estado, inicio: start };
  });
}

function hubSheet_() {
  var active = SpreadsheetApp.getActiveSpreadsheet();
  if (active) return active;
  var id = PropertiesService.getScriptProperties().getProperty('SHEET_ID');
  if (id) return SpreadsheetApp.openById(id);
  throw new Error('NO_SHEET');
}

function withLock_(fn) {
  var lock = LockService.getDocumentLock();
  if (!lock.tryLock(15000)) return fail_('OCUPADO');
  try {
    return fn();
  } catch (err) {
    console.error(err && err.message ? err.message : 'ERROR');
    return fail_('ERROR');
  } finally {
    lock.releaseLock();
  }
}

function readTable_(ss, def) {
  var sheet = ss.getSheetByName(def.name);
  if (!sheet) return { missing: true, rows: [] };
  var last = sheet.getLastRow();
  if (last < 2) return { missing: false, rows: [] };
  var values = sheet.getRange(2, 1, last - 1, def.headers.length).getValues();
  var rows = [];
  for (var r = 0; r < values.length; r++) {
    var obj = { row: r + 2, nativeDate: false };
    var empty = true;
    for (var c = 0; c < def.headers.length; c++) {
      var value = values[r][c];
      if (isNativeDateValue(value)) {
        obj[def.headers[c]] = '';
        obj.nativeDate = true;
        empty = false;
      } else if (value !== '' && value != null && value !== false) {
        obj[def.headers[c]] = value;
        empty = false;
      } else {
        obj[def.headers[c]] = value === false ? false : '';
      }
    }
    if (!empty) rows.push(obj);
  }
  return { missing: false, rows: rows };
}

function mapHoy_(obj) {
  var due = String(obj['Entrega'] == null ? '' : obj['Entrega']);
  var who = String(obj['Quién'] == null ? '' : obj['Quién']);
  var what = String(obj['Qué hay que hacer'] == null ? '' : obj['Qué hay que hacer']);
  return {
    row: obj.row,
    done: isChecked(obj['Hecho']),
    due: due,
    who: who,
    what: what,
    notes: String(obj['Notas'] == null ? '' : obj['Notas']),
    section: String(obj['Sección'] || 'Para ustedes'),
    nativeDate: !!obj.nativeDate,
    key: taskKey(due, who, what),
    whoWhat: whoWhatKey(who, what)
  };
}

function readKids_(ss, lang) {
  var table = readTable_(ss, SHEET_DEFS.ninos);
  if (table.missing) return [];
  return table.rows.map(function (row) {
    var name = String(row['Nombre'] || '').trim();
    if (!name) return null;
    var trackRaw = row['Sigue calificaciones'];
    return {
      name: name,
      grade: orMissing(row['Grado'], lang),
      teacher: orMissing(row['Docente'], lang),
      track: String(trackRaw || ''),
      tracks: tracksGrades(trackRaw),
      color: safeColor(row['Color'], '#3B82F6'),
      school: orMissing(row['Escuela'], lang),
      report: String(row['Informe'] || ''),
      linkStatus: String(row['Estado del enlace'] || ''),
      grades: gradeLine({ track: trackRaw, grades: row['Resumen de notas'] }, lang),
      notes: String(row['Notas'] || ''),
      nativeDate: !!row.nativeDate
    };
  }).filter(function (kid) { return !!kid; });
}

function readChores_(ss) {
  var table = readTable_(ss, SHEET_DEFS.quehaceres);
  if (table.missing) return [];
  return table.rows.map(function (row) {
    var due = String(row['Entrega o día'] || '');
    var who = String(row['Quién'] || '');
    var what = String(row['Quehacer'] || '');
    return {
      row: row.row,
      done: isChecked(row['Hecho']),
      due: due,
      who: who,
      what: what,
      points: Number(row['Puntos']) || 0,
      recurrence: String(row['Recurrencia'] || ''),
      notes: String(row['Notas'] || ''),
      key: taskKey(due, who, what),
      whoWhat: whoWhatKey(who, what),
      nativeDate: !!row.nativeDate
    };
  });
}

function readEvents_(ss) {
  var table = readTable_(ss, SHEET_DEFS.calendario);
  if (table.missing) return [];
  return table.rows.map(function (row) {
    var detail = String(row['Detalle'] || '');
    var due = String(row['Fecha'] || '');
    var who = String(row['Quién'] || '');
    var title = String(row['Título'] || '');
    var time = String(row['Hora'] || '');
    return {
      row: row.row,
      due: due,
      who: who,
      title: title,
      detail: detail,
      time: time,
      origin: String(row['Origen'] || 'evento'),
      unconfirmed: isUnconfirmed(detail),
      inferred: isInferred(detail),
      nativeDate: !!row.nativeDate,
      key: eventKey(due, who, title, time)
    };
  });
}

function readWhatsNew_(ss) {
  var table = readTable_(ss, SHEET_DEFS.nuevo);
  if (table.missing) return [];
  return table.rows.map(function (row) {
    return {
      date: String(row['Fecha'] || ''),
      change: String(row['Qué cambió'] || '')
    };
  });
}

function readRewards_(ss) {
  var table = readTable_(ss, SHEET_DEFS.catalogo);
  if (table.missing) return [];
  return table.rows.map(function (row) {
    return {
      row: row.row,
      name: String(row['Recompensa'] || ''),
      cost: Number(row['Costo en puntos']) || 0,
      needsAdult: yesNo(row['Requiere adulto'], true),
      notes: String(row['Notas'] || '')
    };
  }).filter(function (item) { return item.name; });
}

function readLedger_(ss) {
  var table = readTable_(ss, SHEET_DEFS.movimientos);
  if (table.missing) return [];
  return table.rows.map(function (row) {
    return {
      row: row.row,
      date: String(row['Fecha'] || ''),
      who: String(row['Quién'] || ''),
      points: Number(row['Puntos']) || 0,
      reason: String(row['Motivo'] || ''),
      type: String(row['Tipo'] || ''),
      status: String(row['Estado'] || '')
    };
  });
}

function readSafety_(ss) {
  var table = readTable_(ss, SHEET_DEFS.seguridad);
  if (table.missing) return [];
  return table.rows.map(function (row) {
    return {
      row: row.row,
      type: String(row['Tipo'] || ''),
      detail: String(row['Detalle'] || ''),
      who: String(row['Quién'] || ''),
      visibleTo: String(row['Visible para'] || ''),
      until: String(row['Vigente hasta'] || ''),
      notes: String(row['Notas'] || '')
    };
  }).filter(function (row) { return row.type || row.detail; });
}

function settingsMap_(ss) {
  var table = readTable_(ss, SHEET_DEFS.ajustes);
  var map = {};
  if (table.missing) return map;
  table.rows.forEach(function (row) {
    var key = normalizeKeyPart(row['Clave']);
    if (key) map[key] = String(row['Valor'] == null ? '' : row['Valor']);
  });
  return map;
}

function blockedKeys_(ss) {
  var table = readTable_(ss, SHEET_DEFS.bloqueo);
  if (table.missing) return [];
  return table.rows.map(function (row) {
    return String(row['Clave'] || '');
  }).filter(Boolean);
}

function balancesFor_(ledger, kids) {
  var names = (kids || []).map(function (kid) { return kid.name; });
  names.push('Familia');
  var seen = {};
  var balances = [];
  names.forEach(function (name) {
    var key = normalizeKeyPart(name);
    if (!name || seen[key]) return;
    seen[key] = true;
    balances.push({ who: name, points: pointsBalance(ledger, name) });
  });
  return balances;
}

function hasNativeDate_(rows) {
  for (var i = 0; i < rows.length; i++) {
    if (rows[i].nativeDate) return true;
  }
  return false;
}

function findKey_(rows, key) {
  for (var i = 0; i < rows.length; i++) {
    if (rows[i].key === key) return rows[i];
  }
  return null;
}

function deleteMatching_(ss, kind, key) {
  var def = kind === 'quehacer' ? SHEET_DEFS.quehaceres : (kind === 'calendario' ? SHEET_DEFS.calendario : SHEET_DEFS.hoy);
  var sheet = ss.getSheetByName(def.name);
  if (!sheet) return;
  var rows = kind === 'quehacer' ? readChores_(ss) : (kind === 'calendario' ? readEvents_(ss) : readTable_(ss, def).rows.map(mapHoy_));
  var hits = [];
  rows.forEach(function (row) {
    if (row.key === key) hits.push(row.row);
  });
  hits.sort(function (a, b) { return b - a; });
  hits.forEach(function (rowNumber) { sheet.deleteRow(rowNumber); });
}

function appendRow_(sheet, def, values) {
  var rowNumber = Math.max(sheet.getLastRow(), 1) + 1;
  def.headers.forEach(function (header, index) {
    var cell = sheet.getRange(rowNumber, index + 1);
    if (header === 'Hecho') {
      cell.setDataValidation(SpreadsheetApp.newDataValidation().requireCheckbox().build());
      cell.setValue(isChecked(values[header]));
      return;
    }
    if (def.dateHeaders.indexOf(header) !== -1) cell.setNumberFormat(formatoTextoPlano_());
    var raw = values[header] == null ? '' : values[header];
    cell.setValue(asSafeCellText(raw));
  });
  return rowNumber;
}

function writeMapped_(sheet, def, rowNumber, values) {
  def.headers.forEach(function (header, index) {
    if (header === 'Hecho') return;
    if (!Object.prototype.hasOwnProperty.call(values, header)) return;
    var cell = sheet.getRange(rowNumber, index + 1);
    if (def.dateHeaders.indexOf(header) !== -1) cell.setNumberFormat(formatoTextoPlano_());
    cell.setValue(asSafeCellText(values[header]));
  });
}

function writeSetting_(ss, key, value) {
  var sheet = ss.getSheetByName(SHEET_DEFS.ajustes.name);
  if (!sheet) throw new Error('FALTA_PESTANA');
  var table = readTable_(ss, SHEET_DEFS.ajustes);
  for (var i = 0; i < table.rows.length; i++) {
    if (normalizeKeyPart(table.rows[i]['Clave']) === normalizeKeyPart(key)) {
      writeMapped_(sheet, SHEET_DEFS.ajustes, table.rows[i].row, { 'Valor': value });
      return;
    }
  }
  appendRow_(sheet, SHEET_DEFS.ajustes, { 'Clave': key, 'Valor': value });
}

function ensureSheet_(ss, def) {
  var sheet = ss.getSheetByName(def.name);
  if (!sheet) sheet = ss.insertSheet(def.name);
  var width = def.headers.length;
  var current = sheet.getRange(1, 1, 1, width).getValues()[0];
  var blank = true;
  for (var i = 0; i < current.length; i++) {
    if (current[i] !== '' && current[i] != null) blank = false;
  }
  var same = def.headers.every(function (header, index) { return current[index] === header; });
  if (blank || (!same && sheet.getLastRow() <= 1)) {
    sheet.getRange(1, 1, 1, width).setValues([def.headers]);
    sheet.getRange(1, 1, 1, width).setFontWeight('bold');
    sheet.setFrozenRows(1);
    same = true;
  }
  formatColumns_(sheet, def);
  return { warning: same ? '' : def.name };
}

function formatColumns_(sheet, def) {
  var height = Math.min(500, sheet.getMaxRows() - 1);
  if (height < 1) return;
  def.headers.forEach(function (header, index) {
    var range = sheet.getRange(2, index + 1, height, 1);
    if (header === 'Hecho') {
      range.setDataValidation(SpreadsheetApp.newDataValidation().requireCheckbox().build());
    }
    if (def.dateHeaders.indexOf(header) !== -1) range.setNumberFormat(formatoTextoPlano_());
  });
  if (def.name === SHEET_DEFS.hoy.name) {
    var column = def.headers.indexOf('Sección') + 1;
    var rule = SpreadsheetApp.newDataValidation()
      .requireValueInList(['Para ustedes', 'Trabajo faltante'], true)
      .setAllowInvalid(true)
      .build();
    sheet.getRange(2, column, height, 1).setDataValidation(rule);
  }
}

function seedSettings_(ss) {
  var map = settingsMap_(ss);
  DEFAULT_SETTINGS.forEach(function (pair) {
    if (Object.prototype.hasOwnProperty.call(map, normalizeKeyPart(pair[0]))) return;
    writeSetting_(ss, pair[0], pair[1]);
    map[normalizeKeyPart(pair[0])] = String(pair[1]);
  });
}

function dropDefaultEmpty_(ss) {
  ['Sheet1', 'Hoja 1'].forEach(function (name) {
    var sheet = ss.getSheetByName(name);
    if (sheet && ss.getSheets().length > 1 && sheet.getLastRow() === 0) ss.deleteSheet(sheet);
  });
}

function todayParts_(tz) {
  var formatted = Utilities.formatDate(new Date(), tz, 'yyyy-MM-dd');
  var bits = formatted.split('-');
  return { y: Number(bits[0]), m: Number(bits[1]), d: Number(bits[2]) };
}

function nowParts_(tz) {
  var formatted = Utilities.formatDate(new Date(), tz, 'yyyy-MM-dd HH:mm');
  var bits = formatted.split(' ');
  var date = bits[0].split('-');
  var time = bits[1].split(':');
  return {
    y: Number(date[0]),
    m: Number(date[1]),
    d: Number(date[2]),
    hh: Number(time[0]),
    mm: Number(time[1])
  };
}

function heading_(today, lang) {
  var name = weekdayName(today.y, today.m, today.d, lang) || '';
  var raw = toRawDate(today.y, today.m, today.d, lang, null, true) || '';
  return (name + ' ' + raw).trim();
}

function two_(number) {
  return (number < 10 ? '0' : '') + number;
}

function formatoTextoPlano_() {
  // Código de formato de Google Sheets para texto plano.
  return String.fromCharCode(64);
}

function fail_(code) {
  var both = {
    NO_SHEET: ['No encuentro la hoja de esta familia.', 'I cannot find this family sheet.'],
    FALTA_PESTANA: ['Falta una pestaña. En el menú Centro familiar, elige Preparar pestañas.', 'A tab is missing. In the Family hub menu, choose Prepare tabs.'],
    FALTA_DATO: ['Falta quién o qué hay que hacer.', 'Who, or what to do, is missing.'],
    NO_ENCUENTRO: ['Esa fila ya no está.', 'That row is no longer there.'],
    SOLO_PARA_USTEDES: ['Eso se edita en Para ustedes.', 'Edit that under For you.'],
    YA_EXISTE: ['Ya hay una fila igual. No la dupliqué.', 'An identical row already exists. I did not duplicate it.'],
    BLOQUEADO: ['La familia pidió no restaurar esto.', 'The family asked not to restore this.'],
    OCUPADO: ['La hoja está ocupada. No reintenté en bucle.', 'The sheet is busy. I did not retry in a loop.'],
    PRIMERO_HECHO: ['Marca el quehacer como hecho antes de anotar puntos.', 'Mark the chore done before recording points.'],
    SIN_PUNTOS: ['Ese quehacer no tiene puntos.', 'That chore has no points.'],
    PUNTOS_INSUFICIENTES: ['No alcanzan los puntos confirmados.', 'There are not enough confirmed points.'],
    NO_ES_CANJE: ['Eso no es un canje.', 'That is not a redemption.'],
    ERROR: ['No pude completar eso.', 'I could not finish that.']
  };
  var pair = both[code] || both.ERROR;
  return { ok: false, code: code || 'ERROR', es: pair[0], en: pair[1] };
}
