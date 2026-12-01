/**
 * Parent Control Center — página diaria de la familia.
 * Lee eventos, quehaceres y listas en vivo desde Skylight.
 * El bloque escolar sale de la hoja indicada en SCHOOL_SHEET_ID.
 * No marca quehaceres ni toca puntos.
 * Nada de una casa real va en este archivo: todo sale de las propiedades del script.
 */

var PCC_VERSION = 'v23';

/** Lee una propiedad del script. Un marcador sin rellenar cuenta como vacío. */
function pccProp_(key, fallback) {
  var v = '';
  try { v = PropertiesService.getScriptProperties().getProperty(key) || ''; } catch (e) { v = ''; }
  v = String(v).replace(/^\s+|\s+$/g, '');
  if (!v || v.indexOf('<') !== -1 || v.indexOf('{{') !== -1) return fallback == null ? '' : String(fallback);
  return v;
}

function pccTz_() { return pccProp_('TIMEZONE', 'Etc/UTC'); }
function pccTodoLabel_() { return pccProp_('TODO_LIST_LABEL', 'To-Do List'); }
function pccMissingPrefix_() { return pccProp_('MISSING_LIST_PREFIX', 'Missing Work '); }

var CONFIG_KEYS_ = [
  'TIMEZONE', 'WEATHER_LAT', 'WEATHER_LON', 'WEATHER_PLACE', 'SCHOOL_SHEET_ID',
  'SKYLIGHT_FRAME_ID', 'SKYLIGHT_EMAIL', 'SCRIPT_OWNER_EMAIL', 'PAGE_KEY',
  'FAMILY_EMAILS', 'FAMILY_MEMBERS', 'TODO_LIST_LABEL', 'MISSING_LIST_PREFIX',
  'PAGE_TITLE', 'FAMILY_NAME'
];

function assertNoSecrets_(obj) {
  if (!obj || typeof obj !== 'object') return;
  Object.keys(obj).forEach(function (k) {
    if (/password|token|secret|apikey|api_key|app_password/i.test(k)) {
      throw new Error('instalarConfig no guarda secretos (' + k + ').');
    }
    if (obj[k] && typeof obj[k] === 'object') assertNoSecrets_(obj[k]);
  });
}

/** Copia la config (objeto o JSON) a las propiedades del script. No acepta contraseñas ni tokens. */
function instalarConfig(json) {
  var obj = json;
  if (typeof json === 'string') obj = JSON.parse(json);
  if (!obj || typeof obj !== 'object') return { ok: false, error: 'Pega un objeto JSON.' };
  assertNoSecrets_(obj);
  var flat = aplanarConfig_(obj);
  var props = PropertiesService.getScriptProperties();
  var wrote = [];
  CONFIG_KEYS_.forEach(function (key) {
    if (flat[key] == null || flat[key] === '') return;
    var val = flat[key];
    if (typeof val !== 'string') val = JSON.stringify(val);
    if (val.indexOf('<') !== -1 || val.indexOf('{{') !== -1) return;
    props.setProperty(key, val);
    wrote.push(key);
  });
  return { ok: true, wrote: wrote };
}

function aplanarConfig_(obj) {
  if (obj.TIMEZONE || obj.SKYLIGHT_FRAME_ID || obj.FAMILY_MEMBERS) return obj;
  var out = {};
  var fam = obj.family || {};
  var loc = fam.location || obj.weather || {};
  var sky = obj.skylight || {};
  var school = obj.school || {};
  var page = obj.apps_script || obj.page || {};
  if (fam.timezone || obj.timezone) out.TIMEZONE = fam.timezone || obj.timezone;
  if (fam.name) out.FAMILY_NAME = fam.name;
  if (fam.members) out.FAMILY_MEMBERS = fam.members;
  if (loc.latitude != null && String(loc.latitude) !== '') out.WEATHER_LAT = String(loc.latitude);
  if (loc.longitude != null && String(loc.longitude) !== '') out.WEATHER_LON = String(loc.longitude);
  if (loc.label || loc.place) out.WEATHER_PLACE = loc.label || loc.place;
  if (school.sheet_id) out.SCHOOL_SHEET_ID = school.sheet_id;
  if (sky.frame_id) out.SKYLIGHT_FRAME_ID = sky.frame_id;
  if (sky.email) out.SKYLIGHT_EMAIL = sky.email;
  if (sky.todo_list_label) out.TODO_LIST_LABEL = sky.todo_list_label;
  if (sky.missing_work_prefix) out.MISSING_LIST_PREFIX = sky.missing_work_prefix;
  if (page.owner_email) out.SCRIPT_OWNER_EMAIL = page.owner_email;
  if (page.page_key) out.PAGE_KEY = page.page_key;
  if (page.family_emails) out.FAMILY_EMAILS = page.family_emails;
  if (page.title) out.PAGE_TITLE = page.title;
  return out;
}

function familyRoster_() {
  var raw = pccProp_('FAMILY_MEMBERS', '');
  if (!raw) return [];
  try {
    var arr = JSON.parse(raw);
    return Object.prototype.toString.call(arr) === '[object Array]' ? arr : [];
  } catch (eRo) { return []; }
}

function weatherPoint_() {
  var lat = pccProp_('WEATHER_LAT', '');
  var lon = pccProp_('WEATHER_LON', '');
  var place = pccProp_('WEATHER_PLACE', '');
  if (!lat || !lon || isNaN(Number(lat)) || isNaN(Number(lon))) return null;
  return { lat: Number(lat), lon: Number(lon), place: place || 'tu zona' };
}


/* Funciones que llama la página (google.script.run). Todo lo que regresan pasa por JSON:
   google.script.run no acepta Date, funciones ni valores raros, y si los hay la página recibe null sin error. */
function obtenerSkylight(opts) { return pccSafe_(obtenerSkylightRaw_(opts)); }
function obtenerClima() { return pccSafe_(obtenerClimaRaw_()); }
function obtenerEscuela() { return pccSafe_(obtenerEscuelaRaw_()); }
function obtenerEventos(desde, hasta) { return pccSafe_(obtenerEventosRaw_(desde, hasta)); }
function pccSafe_(obj) {
  var out = JSON.parse(JSON.stringify(obj === undefined ? null : obj));
  if (out && typeof out === 'object' && !Array.isArray(out)) out.serverVersion = PCC_VERSION;
  return out;
}

function doGet(e) {
  var denied = accessDenied_(e);
  if (denied) {
    return HtmlService.createHtmlOutput(denied).setTitle('Parent Control Center');
  }
  var raw = HtmlService.createHtmlOutputFromFile('index').getContent();
  var setupJson = JSON.stringify(setupState_(e)).replace(/</g, '\\u003c');
  if (raw.indexOf('__PCC_SETUP_JSON__') === -1) {
    throw new Error('index.html no tiene el marcador de configuración.');
  }
  raw = raw.replace('__PCC_SETUP_JSON__', function () { return setupJson; }); /* función: así un '$' en los datos no se interpreta */
  return HtmlService.createHtmlOutput(raw)
    .setTitle(pccProp_('PAGE_TITLE', 'Parent Control Center'))
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function accessDenied_(e) {
  var props = PropertiesService.getScriptProperties();
  var pageKey = props.getProperty('PAGE_KEY') || '';
  var given = e && e.parameter ? String(e.parameter.k || '') : '';
  if (pageKey && given !== pageKey) return deniedHtml_();
  var allow = props.getProperty('FAMILY_EMAILS') || '';
  if (!allow) return '';
  var email = currentUserEmail_();
  if (!email) return deniedHtml_();
  var list = allow.split(',').map(function (item) { return String(item).replace(/^\s+|\s+$/g, '').toLowerCase(); });
  if (list.indexOf(email) === -1) return deniedHtml_();
  return '';
}

function deniedHtml_() {
  return '<!DOCTYPE html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">' +
    '<title>Parent Control Center</title><body style="font-family:sans-serif;background:#f6f1ea;color:#1c1917;padding:2rem">' +
    '<h1>Parent Control Center</h1><p>Esta página es solo para las cuentas de la familia.</p></body></html>';
}

function currentUserEmail_() {
  var email = '';
  try { email = Session.getActiveUser().getEmail() || ''; } catch (err) { email = ''; }
  return String(email).toLowerCase();
}

function isSetupUser_() {
  var email = currentUserEmail_();
  if (!email) return false;
  var owner = pccProp_('SCRIPT_OWNER_EMAIL', '').toLowerCase();
  if (owner) return email === owner;
  var effective = '';
  try { effective = String(Session.getEffectiveUser().getEmail() || '').toLowerCase(); } catch (err) { effective = ''; }
  return !!(effective && email === effective);
}

function setupState_(e) {
  var today = Utilities.formatDate(new Date(), pccTz_(), 'yyyy-MM-dd');
  var hasCreds = false;
  var savedEmail = '';
  try {
    hasCreds = skylightConfigured_();
    savedEmail = PropertiesService.getScriptProperties().getProperty('SKYLIGHT_EMAIL') || '';
  } catch (err) {
    hasCreds = false;
  }
  var wantSetup = !!(e && e.parameter && String(e.parameter.setup || '') === '1');
  var canSetup = isSetupUser_();
  return {
    today: today,
    todayLabel: formatLongDate_(today),
    hasCreds: hasCreds,
    canSetup: canSetup,
    showForm: canSetup && (!hasCreds || wantSetup),
    emailPrefill: savedEmail,
    weatherPlace: pccProp_('WEATHER_PLACE', ''),
    boot: bootData_(today)
  };
}

function emptyCentro_(today) {
  today = today || Utilities.formatDate(new Date(), pccTz_(), 'yyyy-MM-dd');
  return {
    ok: true,
    title: 'Parent Control Center',
    today: today,
    todayLabel: formatLongDate_(today),
    events: [],
    chores: [],
    todos: [],
    missingLists: [],
    school: { kids: [], missing: [], updatedNote: '' },
    errors: [],
    missingCreds: false,
    schoolError: '',
    skylightError: ''
  };
}

/**
 * Compatibilidad: un solo objeto para toda la página.
 * Siempre devuelve un objeto (no lanza). Carga la escuela aunque falte Skylight.
 */
function obtenerCentro() {
  var out = emptyCentro_();
  try {
    var escuela = obtenerEscuela();
    if (escuela) {
      out.today = escuela.today || out.today;
      out.todayLabel = escuela.todayLabel || out.todayLabel;
      out.school = escuela.school || out.school;
      if (escuela.error) {
        out.schoolError = escuela.error;
        out.errors.push(escuela.error);
      }
    }
  } catch (errSchool) {
    out.schoolError = 'No se pudo leer el caché escolar de la hoja.';
    out.errors.push(out.schoolError);
  }
  try {
    var sky = obtenerSkylight();
    if (sky) {
      out.events = sky.events || [];
      out.chores = sky.chores || [];
      out.todos = sky.todos || [];
      out.missingLists = sky.missingLists || [];
      out.missingCreds = !!sky.missingCreds;
      if (sky.error) {
        out.skylightError = sky.error;
        out.errors.push(sky.error);
      }
    }
  } catch (errSky) {
    out.skylightError = skylightConfigured_() ? 'No se pudieron cargar los datos de Skylight.' : 'Falta conectar Skylight';
    out.missingCreds = !skylightConfigured_();
    out.errors.push(out.skylightError);
  }
  return out;
}

function obtenerEscuelaRaw_(opts) {
  var today = Utilities.formatDate(new Date(), pccTz_(), 'yyyy-MM-dd');
  if (!(opts && opts.fresh)) {
    var hit = pccCacheGet_(ESC_CACHE_KEY);
    if (hit && hit.today === today) { hit.fromCache = true; return hit; }
  }
  var out = {
    ok: true,
    today: today,
    todayLabel: formatLongDate_(today),
    school: { kids: [], missing: [], updatedNote: '' },
    error: ''
  };
  try {
    out.school = loadSchoolCache_();
    pccCachePut_(ESC_CACHE_KEY, out, 300);
  } catch (err) {
    out.ok = false;
    out.error = schoolErrorMessage_(err);
  }
  return out;
}

/** Lo que ya está en caché (sin llamar a Skylight, la hoja ni el clima), para pintar la página al instante.
 *  Skylight viene marcado como viejo y la página lo actualiza enseguida. */
function bootData_(today) {
  var boot = {};
  try {
    var sky = pccCacheGet_(SKY_LAST_KEY);
    if (sky && sky.today === today) boot.sky = pccSafe_(sky);
  } catch (e1) {}
  try {
    var esc = pccCacheGet_(ESC_CACHE_KEY);
    if (esc && esc.today === today) boot.escuela = pccSafe_(esc);
  } catch (e2) {}
  try {
    var w = CacheService.getScriptCache().get('PCC_CLIMA_V3');
    if (w) boot.clima = pccSafe_(JSON.parse(w));
  } catch (e3) {}
  return boot;
}

/** Opcional: en el editor, Activadores (reloj) → Añadir activador → calentarCaches, por tiempo, cada 10 minutos.
 *  Mantiene los cachés llenos para que la primera carga abra al instante. No necesita permisos nuevos. */
function calentarCaches() {
  try { obtenerClimaRaw_(); } catch (e1) {}
  try { obtenerEscuelaRaw_({ fresh: true }); } catch (e2) {}
  try { if (skylightConfigured_()) obtenerSkylightRaw_({ fresh: true }); } catch (e3) {}
}

function obtenerSkylightRaw_(opts) {
  var t0 = Date.now();
  var today = Utilities.formatDate(new Date(), pccTz_(), 'yyyy-MM-dd');
  var range = defaultEventRange_(today);
  var out = {
    ok: true, today: today, todayLabel: formatLongDate_(today),
    events: [], eventsFrom: range.from, eventsTo: range.to,
    chores: [], people: [], todos: [], missingLists: [],
    missingCreds: false, error: '', errors: [], timing: {}
  };
  if (!skylightConfigured_()) {
    out.ok = false; out.missingCreds = true; out.error = 'Falta conectar Skylight';
    return out;
  }
  if (!(opts && opts.fresh)) {
    var hit = pccCacheGet_(SKY_CACHE_KEY);
    if (hit && hit.today === today) { hit.fromCache = true; return hit; }
  }
  var frame = '/frames/' + skylightFrameId_();
  var docs;
  try {
    docs = skylightBatch_([
      { path: frame + '/calendar_events', query: { date_min: range.from, date_max: addDaysYmd_(range.to, 1), timezone: pccTz_(), include: 'categories' } },
      { path: frame + '/chores', query: { after: today, before: today, include_up_for_grabs: 'true', include_late: 'true' } },
      { path: frame + '/categories' },
      { path: frame + '/lists' }
    ]);
  } catch (errTok) {
    out.ok = false;
    out.error = skylightSafeLoginMessage_(errTok) || 'No se pudo conectar con Skylight.';
    out.errors.push(out.error);
    out.timing.total = Date.now() - t0;
    return out;
  }
  out.timing.batch1 = Date.now() - t0;
  var catMap = {};
  if (docs[2] instanceof Error) out.errors.push('No se pudieron cargar las personas de Skylight.');
  else {
    skylightRecords_(docs[2]).forEach(function (c) { map_(catMap, c); });
    out.people = peopleFromCategories_(catMap);
  }
  if (docs[0] instanceof Error) out.errors.push('No se pudieron cargar los eventos de Skylight.');
  else {
    try { out.events = mapEvents_(skylightRecords_(docs[0])); } catch (e0) { out.errors.push('No se pudieron leer los eventos de Skylight.'); }
  }
  if (docs[1] instanceof Error) out.errors.push('No se pudieron cargar los quehaceres de Skylight.');
  else {
    try { out.chores = mapChores_(flattenChoresDoc_(docs[1]), today, catMap); } catch (e1) { out.errors.push('No se pudieron leer los quehaceres de Skylight.'); }
  }
  if (docs[3] instanceof Error) out.errors.push('No se pudieron cargar las listas de Skylight.');
  else {
    try {
      var wanted = skylightRecords_(docs[3]).filter(function (l) {
        var label = String(l.label || '');
        return label.indexOf(pccMissingPrefix_()) === 0 || (String(l.kind || '') === 'to_do' && label === pccTodoLabel_());
      });
      var itemDocs = wanted.length ? skylightBatch_(wanted.map(function (l) { return { path: frame + '/lists/' + l.id + '/list_items' }; })) : [];
      wanted.forEach(function (list, i) {
        if (itemDocs[i] instanceof Error) { out.errors.push('No se pudo leer la lista ' + list.label + '.'); return; }
        var rich = enrichListFromDoc_(list, itemDocs[i]);
        if (String(list.label || '').indexOf(pccMissingPrefix_()) === 0) out.missingLists.push(rich);
        else out.todos = rich.items;
      });
      out.missingLists.sort(function (x, y) { return x.label.localeCompare(y.label, 'es'); });
    } catch (e3) {
      out.errors.push('No se pudieron cargar las listas de Skylight.');
    }
  }
  out.timing.total = Date.now() - t0;
  if (out.errors.length) { out.ok = false; out.error = out.errors.join(' '); }
  else { pccCachePut_(SKY_CACHE_KEY, out, 90); pccCachePut_(SKY_LAST_KEY, out, 1800); }
  return out;
}

function guardarCredencialesSkylight(payload) {
  if (!isSetupUser_()) {
    return { ok: false, error: 'Solo el dueño de la página puede conectar Skylight.' };
  }
  var email = '';
  var password = '';
  if (payload && typeof payload === 'object') {
    email = String(payload.email || '').replace(/^\s+|\s+$/g, '');
    password = String(payload.password || '');
  }
  if (!email || email.indexOf('@') === -1) {
    return { ok: false, error: 'Escribe un correo válido.' };
  }
  if (!password) {
    return { ok: false, error: 'Escribe la contraseña de Skylight.' };
  }
  try {
    var props = PropertiesService.getScriptProperties();
    props.setProperty('SKYLIGHT_EMAIL', email);
    props.setProperty('SKYLIGHT_PASSWORD', password);
    try { props.deleteProperty('SKYLIGHT_REFRESH_TOKEN'); } catch (errDel) {}
    try { CacheService.getScriptCache().remove(TOKEN_CACHE_KEY); } catch (errCache) {}
    skylightAccessToken_();
    return { ok: true };
  } catch (err) {
    return { ok: false, error: skylightSafeLoginMessage_(err) };
  }
}

function schoolErrorMessage_(err) {
  var msg = '';
  try { msg = String((err && err.message) || err || ''); } catch (e) { msg = ''; }
  if (/permission|permiso|access|authorization|autoriz/i.test(msg)) {
    return 'No se pudo abrir la hoja escolar. Revisa que esta cuenta de Google tenga acceso al documento.';
  }
  return 'No se pudo leer el caché escolar de la hoja.';
}

function crearPendiente(payload) {
  if (!skylightConfigured_()) return { ok: false, error: 'Falta conectar Skylight' };
  var texto = '';
  var fecha = '';
  if (payload && typeof payload === 'object') {
    texto = String(payload.texto || payload.label || '').replace(/^\s+|\s+$/g, '');
    fecha = String(payload.fecha || '').replace(/^\s+|\s+$/g, '');
  } else {
    texto = String(payload || '').replace(/^\s+|\s+$/g, '');
  }
  if (!texto) return { ok: false, error: 'Escribe un pendiente.' };
  if (texto.length > 240) return { ok: false, error: 'El texto es demasiado largo.' };
  if (fecha && /^\d{4}-\d{2}-\d{2}$/.test(fecha)) {
    texto = dueLabelPrefix_(fecha) + stripDuePrefix_(texto);
  }
  try {
    var listId = findTodoListId_();
    var doc = skylightRequest_('POST', '/frames/' + skylightFrameId_() + '/lists/' + listId + '/list_items', {
      body: { label: texto }
    });
    var rec = skylightRecords_(doc)[0] || {};
    pccCacheClear_(SKY_CACHE_KEY); pccCacheClear_(SKY_LAST_KEY);
    return { ok: true, item: { id: rec.id, label: rec.label || texto, status: rec.status || 'pending', listId: listId } };
  } catch (err) {
    return { ok: false, error: 'No se pudo guardar en Skylight.' };
  }
}

function marcarPendienteHecho(payload) {
  if (!skylightConfigured_()) return { ok: false, error: 'Falta conectar Skylight' };
  var listId = payload && payload.listId ? String(payload.listId) : '';
  var itemId = payload && payload.itemId ? String(payload.itemId) : String(payload || '');
  if (!itemId) return { ok: false, error: 'Falta el pendiente.' };
  try {
    if (!listId) listId = findListIdForItem_(itemId);
    if (!listId) return { ok: false, error: 'No se encontró la lista de ese pendiente.' };
    skylightRequest_('PATCH', '/frames/' + skylightFrameId_() + '/lists/' + listId + '/list_items/' + itemId, {
      body: { status: 'completed' }
    });
    pccCacheClear_(SKY_CACHE_KEY); pccCacheClear_(SKY_LAST_KEY);
    return { ok: true, itemId: itemId, listId: listId };
  } catch (err) {
    return { ok: false, error: 'No se pudo marcar el pendiente en Skylight.' };
  }
}

function loadUpcomingEvents_(fromYmd, toYmdInclusive) {
  var exclusive = addDaysYmd_(toYmdInclusive, 1);
  var doc = skylightRequest_('GET', '/frames/' + skylightFrameId_() + '/calendar_events', {
    query: {
      date_min: fromYmd,
      date_max: exclusive,
      timezone: pccTz_(),
      include: 'categories'
    }
  });
  return mapEvents_(skylightRecords_(doc));
}

function mapEvents_(records) {
  return records.map(function (ev) {
    var cats = ev.categories || [];
    return {
      id: ev.id,
      title: ev.summary || '',
      startsAt: ev.starts_at || '',
      endsAt: ev.ends_at || '',
      allDay: !!ev.all_day,
      whenLabel: formatEventWhen_(ev),
      startLocal: localStamp_(ev.starts_at, !!ev.all_day),
      endLocal: localStamp_(ev.ends_at, !!ev.all_day),
      description: String(ev.description || '').substring(0, 400),
      location: String(ev.location || '').substring(0, 160),
      people: cats.map(function (c) {
        return { id: c.id, label: trimLabel_(c.label || ''), color: c.color || '#888' };
      }),
      source: ev.source || '',
      calendar: ev.calendar_id ? 'iCloud' : (ev.source === 'caldav' ? 'iCloud' : 'Skylight')
    };
  }).sort(function (a, b) {
    return String(a.startsAt).localeCompare(String(b.startsAt));
  });
}

function loadTodayOverdueChores_(today) {
  var doc = skylightRequest_('GET', '/frames/' + skylightFrameId_() + '/chores', {
    query: {
      after: today,
      before: today,
      include_up_for_grabs: 'true',
      include_late: 'true'
    }
  });
  var cats = loadCategoryMap_();
  var rows = skylightRecords_(doc).filter(function (ch) {
    var st = String(ch.status || '').toLowerCase();
    if (st === 'complete' || st === 'completed' || st === 'done') return false;
    return true;
  }).map(function (ch) {
    var catId = ch.category_id || ((ch.category_ids && ch.category_ids[0]) || '');
    var cat = cats[String(catId)] || {};
    var start = String(ch.start || '');
    var overdue = start && start < today;
    return {
      id: ch.id,
      title: ch.summary || '',
      start: start,
      startTime: ch.start_time || '',
      whenLabel: formatChoreWhen_(ch, overdue, today),
      overdue: overdue,
      personId: String(catId || ''),
      person: trimLabel_(cat.label || (ch.up_for_grabs ? 'Quien pueda' : 'Sin asignar')),
      color: cat.color || '#888'
    };
  });
  rows.sort(function (a, b) {
    if (a.overdue !== b.overdue) return a.overdue ? -1 : 1;
    if (a.person !== b.person) return a.person.localeCompare(b.person, 'es');
    return String(a.startTime || '').localeCompare(String(b.startTime || ''));
  });
  return rows;
}

function loadFamilyLists_() {
  var listsDoc = skylightRequest_('GET', '/frames/' + skylightFrameId_() + '/lists');
  var lists = skylightRecords_(listsDoc);
  var todos = [];
  var missingLists = [];
  lists.forEach(function (list) {
    var label = String(list.label || '');
    var kind = String(list.kind || '');
    if (label.indexOf(pccMissingPrefix_()) === 0) {
      missingLists.push(enrichList_(list));
    } else if (kind === 'to_do' && label === pccTodoLabel_()) {
      todos = enrichList_(list).items;
    }
  });
  missingLists.sort(function (a, b) { return a.label.localeCompare(b.label, 'es'); });
  return { todos: todos, missingLists: missingLists };
}

function enrichList_(list) {
  var itemsDoc = skylightRequest_('GET', '/frames/' + skylightFrameId_() + '/lists/' + list.id + '/list_items');
  var items = skylightRecords_(itemsDoc).map(function (item) {
    return {
      id: item.id,
      listId: list.id,
      label: item.label || '',
      text: stripDuePrefix_(item.label || ''),
      dueYmd: parseItemDue_(item.label || ''),
      status: item.status || 'pending',
      done: String(item.status || '') === 'completed'
    };
  });
  var open = items.filter(function (i) { return !i.done; });
  var done = items.filter(function (i) { return i.done; });
  return {
    id: list.id,
    label: list.label || '',
    color: list.color || '#888',
    kid: String(list.label || '').replace(pccMissingPrefix_(), ''),
    items: open.concat(done)
  };
}

function findTodoListId_() {
  var lists = skylightRecords_(skylightRequest_('GET', '/frames/' + skylightFrameId_() + '/lists'));
  for (var i = 0; i < lists.length; i++) {
    if (lists[i].kind === 'to_do' && String(lists[i].label || '') === pccTodoLabel_()) return lists[i].id;
  }
  throw new Error('No está la lista To-Do List en Skylight.');
}

function findListIdForItem_(itemId) {
  var lists = skylightRecords_(skylightRequest_('GET', '/frames/' + skylightFrameId_() + '/lists'));
  for (var i = 0; i < lists.length; i++) {
    if (String(lists[i].kind) !== 'to_do') continue;
    var items = skylightRecords_(skylightRequest_('GET', '/frames/' + skylightFrameId_() + '/lists/' + lists[i].id + '/list_items'));
    for (var j = 0; j < items.length; j++) {
      if (String(items[j].id) === String(itemId)) return lists[i].id;
    }
  }
  return '';
}

function loadCategoryMap_() {
  var map = {};
  try {
    var doc = skylightRequest_('GET', '/frames/' + skylightFrameId_() + '/categories');
    skylightRecords_(doc).forEach(function (c) {
      map[String(c.id)] = { id: c.id, label: c.label || '', color: c.color || '#888', chart: !!c.selected_for_chore_chart, profile: !!c.linked_to_profile };
    });
  } catch (err) {}
  return map;
}

function loadSchoolCache_() {
  var sheetId = pccProp_('SCHOOL_SHEET_ID', '');
  if (!sheetId) throw new Error('Falta SCHOOL_SHEET_ID');
  var ss = SpreadsheetApp.openById(sheetId);
  var kids = [];
  var missing = [];
  var updatedNote = '';
  var kidsSheet = ss.getSheetByName('Kids');
  if (kidsSheet) {
    var values = kidsSheet.getDataRange().getDisplayValues();
    var current = null;
    for (var r = 1; r < values.length; r++) {
      var kidCol = String(values[r][0] || '').replace(/^\s+|\s+$/g, '');
      var subject = String(values[r][1] || '').replace(/^\s+|\s+$/g, '');
      var grade = String(values[r][2] || '').replace(/^\s+|\s+$/g, '');
      var action = String(values[r][3] || '').replace(/^\s+|\s+$/g, '');
      if (!kidCol && !subject && !grade && !action) continue;
      if (kidCol && !subject && !grade) {
        current = parseKidHeader_(kidCol);
        current.action = action;
        current.grades = [];
        current.lowest = '';
        kids.push(current);
        continue;
      }
      var name = kidCol || (current && current.name) || '';
      if (!current || (kidCol && normalizeName_(kidCol) !== normalizeName_(current.name))) {
        current = { name: prettyKidName_(name), raw: name, gradeLabel: '', teacher: '', action: action, grades: [], lowest: '' };
        kids.push(current);
      }
      if (subject && /next event/i.test(subject)) {
        current.nextEvent = grade || action;
        continue;
      }
      if (subject) {
        current.grades.push({ subject: subject, grade: grade });
        if (/lowest/i.test(grade) || !current.lowest) {
          if (/lowest/i.test(grade)) current.lowest = subject + ' · ' + grade;
        }
      }
      if (action && current && !current.action) current.action = action;
    }
  }
  var hoy = ss.getSheetByName('Today & this week');
  if (hoy) {
    var rows = hoy.getDataRange().getDisplayValues();
    var inMissing = false;
    for (var i = 1; i < rows.length; i++) {
      var section = String(rows[i][0] || '');
      if (/KIDS MISSING WORK/i.test(section) || /TRABAJO FALTANTE/i.test(section)) {
        inMissing = true;
        continue;
      }
      if (section && !/true|false/i.test(section) && !rows[i][1] && !rows[i][2]) {
        inMissing = false;
        continue;
      }
      if (!inMissing) continue;
      var due = String(rows[i][1] || '');
      var who = String(rows[i][2] || '');
      var what = String(rows[i][3] || '');
      var notes = String(rows[i][4] || '');
      if (!what) continue;
      missing.push({ due: due, kid: who, what: what, notes: notes });
    }
  }
  var novedades = ss.getSheetByName('Whats new');
  if (novedades && novedades.getLastRow() >= 2) {
    var last = novedades.getRange(novedades.getLastRow(), 1, 1, 2).getDisplayValues()[0];
    if (last[0] || last[1]) updatedNote = String(last[0] || '') + (last[1] ? ' — ' + last[1] : '');
  }
  var whatsNew = [];
  if (novedades && novedades.getLastRow() >= 2) {
    var wn = novedades.getRange(2, 1, novedades.getLastRow() - 1, 2).getDisplayValues();
    wn.forEach(function (r) {
      if (r[0] || r[1]) whatsNew.push({ date: String(r[0] || ''), text: String(r[1] || '') });
    });
    whatsNew = whatsNew.slice(-12);
  }
  var today = Utilities.formatDate(new Date(), pccTz_(), 'yyyy-MM-dd');
  missing.forEach(function (m) { m.dueYmd = parseSchoolDate_(m.due, today); });
  var schoolDays = [];
  var calSheet = ss.getSheetByName('Calendar');
  if (calSheet && calSheet.getLastRow() >= 2) {
    var crow = calSheet.getRange(2, 1, calSheet.getLastRow() - 1, 4).getDisplayValues();
    crow.forEach(function (r) {
      var title = String(r[2] || '');
      var kind = '';
      if (/no school|no hay clases|sin clases|break|vacaciones/i.test(title)) kind = 'off';
      else if (/half day|early release|medio d[ií]a|salida temprano/i.test(title)) kind = 'half';
      if (!kind) return;
      var parts = String(r[0] || '').split(/\s+[-–]\s+/);
      var a = parseSchoolDate_(parts[0], today);
      var b = parts[1] ? parseSchoolDate_(parts[1], today) : a;
      if (!a) return;
      if (!b || b < a) b = a;
      var guard = 0;
      for (var d = a; d <= b && guard < 40; d = addDaysYmd_(d, 1), guard++) {
        schoolDays.push({ date: d, kind: kind, title: title });
      }
    });
  }
  return { kids: kids, missing: missing, updatedNote: updatedNote, whatsNew: whatsNew, schoolDays: schoolDays };
}

function parseKidHeader_(text) {
  var m = String(text).match(/^([A-Za-zÁÉÍÓÚáéíóúñÑ]+)\s*[—\-]+\s*(.*)$/);
  var name = prettyKidName_(m ? m[1] : text);
  var rest = m ? m[2] : '';
  var gradeLabel = '';
  var teacher = '';
  var gm = rest.match(/(\d+(st|nd|rd|th)\s*grade)/i);
  if (gm) gradeLabel = gm[1];
  var tm = rest.match(/Mrs\.?\s+[^,]+|Mr\.?\s+[^,]+|Ms\.?\s+[^,]+/i);
  if (tm) teacher = tm[0];
  return { name: name, raw: text, gradeLabel: gradeLabel, teacher: teacher, action: '', grades: [], lowest: '' };
}

function prettyKidName_(name) {
  var n = String(name || '').replace(/^\s+|\s+$/g, '');
  if (!n) return n;
  return n.charAt(0).toUpperCase() + n.slice(1).toLowerCase();
}

function normalizeName_(name) {
  return String(name || '').replace(/^\s+|\s+$/g, '').split(/[\s—\-]/)[0].toLowerCase();
}

function addDaysYmd_(ymd, days) {
  var parts = String(ymd).split('-');
  var dt = new Date(Date.UTC(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]) + days));
  return Utilities.formatDate(dt, 'UTC', 'yyyy-MM-dd');
}

function formatLongDate_(ymd) {
  var parts = String(ymd).split('-');
  var dt = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  var months = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
  var days = ['domingo','lunes','martes','miércoles','jueves','viernes','sábado'];
  return days[dt.getDay()] + ', ' + dt.getDate() + ' de ' + months[dt.getMonth()] + ' de ' + dt.getFullYear();
}

function formatShortDateFromIso_(iso) {
  var m = String(iso).match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return '';
  var months = ['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
  return String(Number(m[3])) + ' ' + months[Number(m[2]) - 1];
}

/** Skylight manda UTC ("...Z"). Los de todo el día vienen a medianoche UTC: se usa la fecha tal cual. */
function localStamp_(iso, allDay) {
  var str = String(iso || '');
  if (!str) return '';
  if (allDay || !/[zZ]|[+\-]\d{2}:?\d{2}$/.test(str)) return str.substring(0, 16).replace(/^(\d{4}-\d{2}-\d{2})$/, '$1T00:00');
  var d = new Date(str);
  if (isNaN(d.getTime())) return str.substring(0, 16);
  return Utilities.formatDate(d, pccTz_(), "yyyy-MM-dd'T'HH:mm");
}

function formatEventWhen_(ev) {
  var start = localStamp_(ev.starts_at, !!ev.all_day);
  var m = String(start).match(/^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})/);
  var day = formatShortDateFromIso_(start) || String(start).substring(0, 10);
  if (ev.all_day) return day + ' · todo el día';
  if (m) return day + ' · ' + formatHour_(m[2]);
  return day || start;
}

function formatChoreWhen_(ch, overdue, today) {
  var start = String(ch.start || '');
  var time = ch.start_time || '';
  var day = start === today ? 'hoy' : (formatShortDateFromIso_(start) || start);
  var label = time ? (day + ' · ' + formatHour_(time)) : day;
  return overdue ? ('Atrasado · ' + label) : label;
}

function formatHour_(hhmm) {
  var p = String(hhmm).split(':');
  var h = Number(p[0]);
  var min = p[1] || '00';
  var ampm = h >= 12 ? 'pm' : 'am';
  var h12 = h % 12;
  if (!h12) h12 = 12;
  return h12 + ':' + min + ' ' + ampm;
}

function trimLabel_(s) {
  return String(s || '').replace(/^\s+|\s+$/g, '');
}

/* ---------- Rediseño: calendario por mes, quehaceres por persona, clima ---------- */

function autorizarPermisos(){ UrlFetchApp.fetch('https://app.ourskylight.com'); }

function defaultEventRange_(today) {
  var p = String(today).split('-');
  var first = p[0] + '-' + p[1] + '-01';
  var dow = new Date(Date.UTC(Number(p[0]), Number(p[1]) - 1, 1)).getUTCDay();
  var from = addDaysYmd_(first, -dow);
  var to = addDaysYmd_(from, 41);
  var soon = addDaysYmd_(today, 14);
  if (soon > to) to = soon;
  return { from: from, to: to };
}

/** Eventos de un rango (para cambiar de mes en el calendario). Máximo 75 días. */
function obtenerEventosRaw_(desde, hasta) {
  var re = /^\d{4}-\d{2}-\d{2}$/;
  desde = String(desde || ''); hasta = String(hasta || '');
  if (!re.test(desde) || !re.test(hasta) || hasta < desde) return { ok: false, error: 'Rango inválido.', events: [] };
  if (addDaysYmd_(desde, 75) < hasta) return { ok: false, error: 'Rango demasiado largo.', events: [] };
  if (!skylightConfigured_()) return { ok: false, missingCreds: true, error: 'Falta conectar Skylight', events: [] };
  try {
    return { ok: true, from: desde, to: hasta, events: loadUpcomingEvents_(desde, hasta) };
  } catch (err) {
    return { ok: false, error: 'No se pudieron cargar los eventos de Skylight.', events: [] };
  }
}

function peopleFromCategories_(catMap) {
  var byName = {};
  familyRoster_().forEach(function (m, i) {
    var key = trimLabel_(m.name || '').toLowerCase();
    if (!key) return;
    byName[key] = {
      rank: (typeof m.rank === 'number') ? m.rank : i,
      kid: String(m.role || '').toLowerCase() === 'child'
    };
  });
  var out = [];
  Object.keys(catMap).forEach(function (k) {
    var c = catMap[k];
    if (!c.chart) return;
    var label = trimLabel_(c.label);
    var meta = byName[label.toLowerCase()] || { rank: 50, kid: false };
    out.push({ id: String(c.id), label: label, color: c.color, kid: meta.kid, rank: meta.rank });
  });
  out.sort(function (a, b) { return a.rank - b.rank || a.label.localeCompare(b.label, 'es'); });
  return out;
}

/** Quehaceres de hoy (hechos y pendientes) más los atrasados abiertos. Solo lectura. */
function loadChoresDay_(today, cats) {
  var doc = skylightRequest_('GET', '/frames/' + skylightFrameId_() + '/chores', {
    query: { after: today, before: today, include_up_for_grabs: 'true', include_late: 'true' }
  });
  return mapChores_(flattenChoresDoc_(doc), today, cats || loadCategoryMap_());
}

function mapChores_(records, today, cats) {
  var rows = [];
  records.forEach(function (ch) {
    var st = String(ch.status || '').toLowerCase();
    var done = st === 'complete' || st === 'completed' || st === 'done';
    var start = String(ch.start || '');
    var overdue = !done && start && start < today;
    if (overdue && ch.recurring_until && String(ch.recurring_until) < today && start < addDaysYmd_(today, -30)) return;
    if (!done && !overdue && start && start > today) return;
    var catIds = ch.category_ids || (ch.category_id ? [ch.category_id] : []);
    if (!catIds.length) catIds = [''];
    catIds.forEach(function (catId) {
      var cat = cats[String(catId)] || {};
      rows.push({
        id: ch.id,
        title: trimLabel_(ch.summary || ''),
        start: start,
        startTime: ch.start_time || '',
        timeLabel: ch.start_time ? formatHour_(ch.start_time) : '',
        whenLabel: formatChoreWhen_(ch, overdue, today),
        overdue: !!overdue,
        done: done,
        recurring: !!ch.recurring,
        recurrence: recurrenceLabel_(ch),
        points: ch.reward_points || null,
        routine: !!ch.routine,
        personId: String(catId || ''),
        person: trimLabel_(cat.label || (ch.up_for_grabs ? 'Quien pueda' : 'Sin asignar')),
        color: cat.color || '#9CA3AF'
      });
    });
  });
  rows.sort(function (a, b) {
    if (a.person !== b.person) return a.person.localeCompare(b.person, 'es');
    if (a.overdue !== b.overdue) return a.overdue ? -1 : 1;
    return String(a.startTime || '99').localeCompare(String(b.startTime || '99'));
  });
  return rows;
}

function recurrenceLabel_(ch) {
  if (!ch.recurring) return 'Una vez';
  var rule = '';
  (ch.recurrence_set || []).forEach(function (line) { if (/^RRULE:/.test(line)) rule = line.substring(6); });
  if (!rule) return 'Se repite';
  var parts = {};
  rule.split(';').forEach(function (kv) { var x = kv.split('='); parts[x[0]] = x[1] || ''; });
  var interval = Number(parts.INTERVAL || 1);
  var names = { MO: 'lun', TU: 'mar', WE: 'mié', TH: 'jue', FR: 'vie', SA: 'sáb', SU: 'dom' };
  if (parts.FREQ === 'DAILY') return interval > 1 ? ('Cada ' + interval + ' días') : 'Todos los días';
  if (parts.FREQ === 'WEEKLY') {
    var days = parts.BYDAY ? parts.BYDAY.split(',') : [];
    var prefix = interval > 1 ? ('Cada ' + interval + ' semanas: ') : '';
    if (days.length === 7) return prefix + 'Todos los días';
    if (days.length === 5 && ['MO','TU','WE','TH','FR'].every(function (d) { return days.indexOf(d) >= 0; })) return prefix + 'Lun a vie';
    if (!days.length) return prefix || 'Cada semana';
    var order = ['SU','MO','TU','WE','TH','FR','SA'];
    days.sort(function (a, b) { return order.indexOf(a) - order.indexOf(b); });
    var labels = days.map(function (d) { return names[d] || d; });
    var txt = labels.length === 1 ? ('Cada ' + labels[0]) : (labels.slice(0, -1).join(', ') + ' y ' + labels[labels.length - 1]);
    return prefix + txt.charAt(0).toUpperCase() + txt.slice(1);
  }
  if (parts.FREQ === 'MONTHLY') return interval > 1 ? ('Cada ' + interval + ' meses') : 'Cada mes';
  return 'Se repite';
}

/** Fechas de la hoja en texto ("Dec 5", "Thu Nov 19", "5 dic") al año escolar actual. */
function parseSchoolDate_(text, today) {
  var t = String(text || '').toLowerCase();
  var iso = t.match(/(\d{4})-(\d{2})-(\d{2})/);
  if (iso) return iso[0];
  var months = { jan: 1, ene: 1, feb: 2, mar: 3, apr: 4, abr: 4, may: 5, jun: 6, jul: 7, aug: 8, ago: 8, sep: 9, oct: 10, nov: 11, dec: 12, dic: 12 };
  var m = t.match(/([a-záéíóú]{3})[a-záéíóú]*\.?\s+(\d{1,2})\b/);
  var mon = 0, day = 0;
  if (m && months[m[1]]) { mon = months[m[1]]; day = Number(m[2]); }
  else {
    var m2 = t.match(/\b(\d{1,2})\s+(?:de\s+)?([a-záéíóú]{3})/);
    if (m2 && months[m2[2]]) { mon = months[m2[2]]; day = Number(m2[1]); }
  }
  if (!mon || !day) return '';
  var ty = Number(String(today).substring(0, 4));
  var tm = Number(String(today).substring(5, 7));
  var fall = tm >= 7 ? ty : ty - 1;
  var year = mon >= 7 ? fall : fall + 1;
  return year + '-' + (mon < 10 ? '0' : '') + mon + '-' + (day < 10 ? '0' : '') + day;
}

/** Clima en °C y km/h, hoy + 7 días, en la ubicación de la config. Primero Open-Meteo; si falla, api.weather.gov.
 *  Caché 30 min; si las dos fuentes fallan, devuelve el último clima bueno (hasta 12 h) marcado como viejo. */
function obtenerClimaRaw_() {
  if (!weatherPoint_()) return { ok: false, error: 'Falta la ubicación del clima (WEATHER_LAT y WEATHER_LON).' };
  var cache = CacheService.getScriptCache();
  var hit = cache.get('PCC_CLIMA_V3');
  if (hit) { try { return JSON.parse(hit); } catch (e) {} }
  var errors = [];
  var out = null;
  try { out = climaOpenMeteo_(); } catch (e1) { errors.push('open-meteo: ' + shortErr_(e1)); }
  if (!out) { try { out = climaNws_(); } catch (e2) { errors.push('nws: ' + shortErr_(e2)); } }
  if (out) {
    var txt = JSON.stringify(out);
    cache.put('PCC_CLIMA_V3', txt, 1800);
    cache.put('PCC_CLIMA_LAST_V3', txt, 43200);
    return out;
  }
  var last = cache.get('PCC_CLIMA_LAST_V3');
  if (last) { try { var old = JSON.parse(last); old.stale = true; return old; } catch (e3) {} }
  console.warn('Clima no disponible: ' + errors.join(' | '));
  return { ok: false, error: 'No se pudo leer el clima.', detail: errors.join(' | ') };
}

function shortErr_(e) { return String((e && e.message) || e || '').substring(0, 120); }

/** Grados (0–360) a punto cardinal en español. */
function windDirLabel_(deg) {
  if (deg === null || deg === undefined || isNaN(Number(deg))) return '';
  var names = ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'];
  return names[Math.round(((Number(deg) % 360) + 360) % 360 / 45) % 8];
}

function climaOpenMeteo_() {
  var point = weatherPoint_();
  if (!point) throw new Error('sin ubicación');
  var url = 'https://api.open-meteo.com/v1/forecast?latitude=' + point.lat + '&longitude=' + point.lon +
    '&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m,wind_direction_10m' +
    '&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max,wind_direction_10m_dominant' +
    '&temperature_unit=celsius&wind_speed_unit=kmh&timezone=' + encodeURIComponent(pccTz_()) + '&forecast_days=8';
  var res = UrlFetchApp.fetch(url, { muteHttpExceptions: true, followRedirects: true });
  var code = res.getResponseCode();
  if (code !== 200) throw new Error('HTTP ' + code);
  var j = JSON.parse(res.getContentText());
  if (!j || !j.current || !j.daily || !j.daily.time) throw new Error('respuesta sin datos');
  var d = j.daily;
  return {
    ok: true, source: 'Open-Meteo', place: point.place, units: 'C',
    now: {
      temp: Math.round(j.current.temperature_2m), feels: Math.round(j.current.apparent_temperature), code: j.current.weather_code,
      wind: Math.round(j.current.wind_speed_10m), windDir: windDirLabel_(j.current.wind_direction_10m)
    },
    days: d.time.map(function (day, i) {
      return {
        date: day, code: d.weather_code[i],
        max: Math.round(d.temperature_2m_max[i]), min: Math.round(d.temperature_2m_min[i]),
        rain: d.precipitation_probability_max[i] || 0,
        wind: Math.round((d.wind_speed_10m_max || [])[i] || 0), windDir: windDirLabel_((d.wind_direction_10m_dominant || [])[i])
      };
    })
  };
}

function fToC_(f) { return Math.round((Number(f) - 32) * 5 / 9); }
/** "5 to 15 mph" -> km/h del valor mayor. */
function mphTextToKmh_(txt) {
  var nums = String(txt || '').match(/\d+/g) || ['0'];
  return Math.round(Math.max.apply(null, nums.map(Number)) * 1.609);
}
function nwsDirEs_(d) { return String(d || '').replace(/W/g, 'O'); }

function climaNws_() {
  var point = weatherPoint_();
  if (!point) throw new Error('sin ubicación');
  var cache = CacheService.getScriptCache();
  var hdr = { 'Accept': 'application/geo+json', 'User-Agent': 'ParentControlCenter (family page)' };
  var nwsKey = 'PCC_NWS_' + point.lat + '_' + point.lon;
  var pts = cache.get(nwsKey);
  if (!pts) {
    var r = UrlFetchApp.fetch('https://api.weather.gov/points/' + point.lat + ',' + point.lon, { muteHttpExceptions: true, headers: hdr });
    if (r.getResponseCode() !== 200) throw new Error('points HTTP ' + r.getResponseCode());
    var pj = JSON.parse(r.getContentText()).properties;
    pts = JSON.stringify({ f: pj.forecast, h: pj.forecastHourly });
    cache.put(nwsKey, pts, 21600);
  }
  var p = JSON.parse(pts);
  var rs = UrlFetchApp.fetchAll([
    { url: p.f, muteHttpExceptions: true, headers: hdr },
    { url: p.h, muteHttpExceptions: true, headers: hdr }
  ]);
  if (rs[0].getResponseCode() !== 200) throw new Error('forecast HTTP ' + rs[0].getResponseCode());
  var periods = JSON.parse(rs[0].getContentText()).properties.periods || [];
  var hourly = rs[1].getResponseCode() === 200 ? (JSON.parse(rs[1].getContentText()).properties.periods || []) : [];
  var byDay = {}, order = [];
  periods.forEach(function (pe) {
    var day = String(pe.startTime).substring(0, 10);
    if (!byDay[day]) { byDay[day] = { date: day, max: null, min: null, rain: 0, code: null, wind: 0, windDir: '' }; order.push(day); }
    var x = byDay[day], t = pe.temperatureUnit === 'C' ? Math.round(pe.temperature) : fToC_(pe.temperature);
    if (pe.isDaytime) { x.max = t; x.code = nwsCode_(pe.shortForecast); } else { x.min = t; if (x.code === null) x.code = nwsCode_(pe.shortForecast); }
    var pr = pe.probabilityOfPrecipitation && pe.probabilityOfPrecipitation.value;
    if (pr && pr > x.rain) x.rain = pr;
    var w = mphTextToKmh_(pe.windSpeed);
    if (w >= x.wind) { x.wind = w; x.windDir = nwsDirEs_(pe.windDirection); }
  });
  var days = order.slice(0, 8).map(function (day) { var x = byDay[day]; if (x.max === null) x.max = x.min; if (x.min === null) x.min = x.max; return x; });
  if (!days.length) throw new Error('sin periodos');
  var h0 = hourly[0] || periods[0];
  var nowC = h0.temperatureUnit === 'C' ? Math.round(h0.temperature) : fToC_(h0.temperature);
  return {
    ok: true, source: 'NWS', place: point.place, units: 'C',
    now: { temp: nowC, feels: nowC, code: nwsCode_(h0.shortForecast), wind: mphTextToKmh_(h0.windSpeed), windDir: nwsDirEs_(h0.windDirection) },
    days: days
  };
}

function nwsCode_(txt) {
  var t = String(txt || '').toLowerCase();
  if (/thunder/.test(t)) return 95;
  if (/snow|sleet|flurr/.test(t)) return 73;
  if (/freezing/.test(t)) return 66;
  if (/shower/.test(t)) return 80;
  if (/rain|drizzle/.test(t)) return 63;
  if (/fog|haze|smoke/.test(t)) return 45;
  if (/mostly cloudy|overcast|^cloudy/.test(t)) return 3;
  if (/partly/.test(t)) return 2;
  if (/mostly sunny|mostly clear/.test(t)) return 1;
  return 0;
}

/* ---------- Formato de fecha en To-Dos y Missing Work ----------
 * Formato fijo al inicio del texto:  "📅 3 dic · Texto"  (año opcional: "📅 3 ene 2027 · Texto").
 * El año se omite cuando cae en el año escolar actual (jul–jun).
 */
var DUE_MONTHS_ES = ['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
var DUE_PREFIX_RE = /^\s*📅\s*(\d{1,2})\s+([a-záéíóú]{3})[a-záéíóú]*\.?(?:\s+(\d{4}))?\s*[·•\-—]\s*/i;

function dueLabelPrefix_(ymd) {
  var p = String(ymd).split('-');
  var y = Number(p[0]), m = Number(p[1]), d = Number(p[2]);
  var today = Utilities.formatDate(new Date(), pccTz_(), 'yyyy-MM-dd');
  var guess = parseSchoolDate_(d + ' ' + DUE_MONTHS_ES[m - 1], today);
  var yearTxt = guess && guess.substring(0, 4) === String(y) ? '' : (' ' + y);
  return '📅 ' + d + ' ' + DUE_MONTHS_ES[m - 1] + yearTxt + ' · ';
}

function stripDuePrefix_(label) {
  return String(label || '').replace(DUE_PREFIX_RE, '');
}

function parseItemDue_(label) {
  var str = String(label || '');
  var today = Utilities.formatDate(new Date(), pccTz_(), 'yyyy-MM-dd');
  var m = str.match(DUE_PREFIX_RE);
  if (m) {
    var ymd = parseSchoolDate_(m[1] + ' ' + m[2], today);
    if (ymd && m[3]) ymd = m[3] + ymd.substring(4);
    return ymd;
  }
  return '';
}

/* ---------- v21: lecturas de Skylight en paralelo y caché corto ---------- */

var SKY_CACHE_KEY = 'PCC_SKY_V22';
var SKY_LAST_KEY = 'PCC_SKY_LAST_V23';
var ESC_CACHE_KEY = 'PCC_ESC_V23';

/** Varias lecturas GET de Skylight en una sola ronda (UrlFetchApp.fetchAll). Devuelve un doc o un Error por petición. */
function skylightBatch_(reqs) {
  var token = skylightAccessToken_();
  function build(tok) {
    return reqs.map(function (r) {
      var url = SKYLIGHT_API_BASE + r.path;
      if (r.query) {
        var parts = [];
        Object.keys(r.query).forEach(function (k) {
          if (r.query[k] === undefined || r.query[k] === null) return;
          parts.push(encodeURIComponent(k) + '=' + encodeURIComponent(String(r.query[k])));
        });
        if (parts.length) url += '?' + parts.join('&');
      }
      return {
        url: url, method: 'get', muteHttpExceptions: true, followRedirects: true,
        headers: { 'Authorization': 'Bearer ' + tok, 'skylight-api-version': SKYLIGHT_API_VERSION, 'Accept': 'application/json' }
      };
    });
  }
  var res = UrlFetchApp.fetchAll(build(token));
  if (res.some(function (x) { return x.getResponseCode() === 401; })) {
    CacheService.getScriptCache().remove(TOKEN_CACHE_KEY);
    res = UrlFetchApp.fetchAll(build(skylightAccessToken_()));
  }
  return res.map(function (x, i) {
    var code = x.getResponseCode();
    if (code === 204) return null;
    if (code < 200 || code >= 300) return new Error('Skylight API HTTP ' + code + ' en ' + reqs[i].path);
    var text = x.getContentText() || '';
    if (!text) return null;
    try { return JSON.parse(text); } catch (e) { return new Error('Skylight API: respuesta no JSON en ' + reqs[i].path); }
  });
}

function map_(catMap, c) {
  catMap[String(c.id)] = { id: c.id, label: c.label || '', color: c.color || '#888', chart: !!c.selected_for_chore_chart, profile: !!c.linked_to_profile };
}

/** Los quehaceres traen la persona en relationships.category (no hay atributo category_id). */
function flattenChoresDoc_(doc) {
  if (!doc) return [];
  if (Object.prototype.toString.call(doc) === '[object Array]') return doc;
  var rows = doc.data || [];
  if (Object.prototype.toString.call(rows) !== '[object Array]') rows = [rows];
  return rows.map(function (row) {
    var flat = {};
    var attrs = row.attributes || row;
    Object.keys(attrs).forEach(function (k) { flat[k] = attrs[k]; });
    flat.id = row.id || attrs.id;
    var rel = row.relationships || {};
    [['category', 'category_id', 'category_ids'], ['completed_category', 'completed_category_id', 'completed_category_ids']].forEach(function (r) {
      var d = rel[r[0]] && rel[r[0]].data;
      if (!d) return;
      if (Object.prototype.toString.call(d) === '[object Array]') {
        if (d.length === 1) flat[r[1]] = String(d[0].id);
        else if (d.length) flat[r[2]] = d.map(function (x) { return String(x.id); });
      } else if (d.id) flat[r[1]] = String(d.id);
    });
    return flat;
  });
}

function enrichListFromDoc_(list, itemsDoc) {
  var items = skylightRecords_(itemsDoc).map(function (item) {
    return {
      id: item.id, listId: list.id, label: item.label || '',
      text: stripDuePrefix_(item.label || ''), dueYmd: parseItemDue_(item.label || ''),
      status: item.status || 'pending', done: String(item.status || '') === 'completed'
    };
  });
  var open = items.filter(function (i) { return !i.done; });
  var done = items.filter(function (i) { return i.done; });
  return { id: list.id, label: list.label || '', color: list.color || '#888', kid: String(list.label || '').replace(pccMissingPrefix_(), ''), items: open.concat(done) };
}

/** Caché por trozos (CacheService limita 100 KB por valor). */
function pccCachePut_(key, obj, ttl) {
  try {
    var txt = JSON.stringify(obj), size = 90000, n = Math.ceil(txt.length / size);
    if (n > 8) return;
    var map = {};
    for (var i = 0; i < n; i++) map[key + '_' + i] = txt.substring(i * size, (i + 1) * size);
    map[key + '_n'] = String(n);
    CacheService.getScriptCache().putAll(map, ttl);
  } catch (e) {}
}
function pccCacheGet_(key) {
  try {
    var c = CacheService.getScriptCache(), n = Number(c.get(key + '_n') || 0);
    if (!n) return null;
    var keys = [];
    for (var i = 0; i < n; i++) keys.push(key + '_' + i);
    var got = c.getAll(keys), txt = '';
    for (var j = 0; j < n; j++) { if (got[keys[j]] == null) return null; txt += got[keys[j]]; }
    return JSON.parse(txt);
  } catch (e) { return null; }
}
function pccCacheClear_(key) { try { CacheService.getScriptCache().remove(key + '_n'); } catch (e) {} }

/** Para correr desde el editor: mide cada paso y lo deja en el registro. No muestra credenciales. */
function diagnosticoPagina() {
  var t = Date.now();
  var r = obtenerSkylight({ fresh: true });
  console.log('obtenerSkylight: ' + (Date.now() - t) + ' ms · timing=' + JSON.stringify(r.timing) + ' · eventos=' + r.events.length + ' · quehaceres=' + r.chores.length +
    ' · personas=' + r.people.length + ' · todos=' + r.todos.length + ' · listas MW=' + r.missingLists.length + ' · error=' + (r.error || 'ninguno'));
  var sinPersona = r.chores.filter(function (c) { return !c.personId || c.person === 'Sin asignar'; }).length;
  var porPersona = {};
  r.chores.forEach(function (c) { porPersona[c.person] = (porPersona[c.person] || 0) + 1; });
  console.log('Versión servidor: ' + r.serverVersion + ' · quehaceres sin persona: ' + sinPersona + ' · por persona=' + JSON.stringify(porPersona));
  var r2 = obtenerSkylight(null);
  var por2 = {};
  r2.chores.forEach(function (c) { por2[c.person] = (por2[c.person] || 0) + 1; });
  console.log('Como la página (con caché=' + !!r2.fromCache + '): por persona=' + JSON.stringify(por2));
  try {
    var raw = skylightRequest_('GET', '/frames/' + skylightFrameId_() + '/chores', { query: { after: r.today, before: r.today, include_up_for_grabs: 'true', include_late: 'true' } });
    var row = (raw && raw.data && raw.data[0]) || {};
    console.log('Quehacer crudo: relaciones=' + JSON.stringify(row.relationships || {}).substring(0, 300) + ' · ids de personas=' + r.people.map(function (p) { return p.id; }).join(','));
  } catch (eRaw) { console.log('Quehacer crudo: ' + shortErr_(eRaw)); }
  t = Date.now();
  CacheService.getScriptCache().remove('PCC_CLIMA_V3');
  var w = obtenerClima();
  console.log('obtenerClima: ' + (Date.now() - t) + ' ms · ok=' + w.ok + ' · fuente=' + (w.source || '-') + ' · ahora ' + (w.now ? w.now.temp + '°C, viento ' + w.now.wind + ' km/h ' + w.now.windDir : '-') + ' · días=' + (w.days ? w.days.length : 0) + ' · ' + (w.detail || ''));
  t = Date.now();
  var e = obtenerEscuela();
  console.log('obtenerEscuela: ' + (Date.now() - t) + ' ms · error=' + (e.error || 'ninguno'));
}
