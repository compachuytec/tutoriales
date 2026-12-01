/**
 * Cliente Skylight para el Parent Control Center.
 * Habla con la misma API que chrischall/skylight-mcp v1.8.0.
 * La contraseña y los tokens NUNCA se escriben en el registro ni se devuelven al cliente.
 */

var SKYLIGHT_AUTH_BASE = 'https://app.ourskylight.com';
var SKYLIGHT_API_BASE = 'https://app.ourskylight.com/api';
var SKYLIGHT_API_VERSION = '2026-05-01';
var SKYLIGHT_CLIENT_ID = 'skylight-mobile';
var SKYLIGHT_SCOPE = 'everything';
var SKYLIGHT_REDIRECT = 'https://ourskylight.com/welcome';
var TOKEN_CACHE_KEY = 'SKYLIGHT_ACCESS_TOKEN_V1';
var CACHE_MAX_SEC = 21600;
var TOKEN_SKEW_MS = 60000;
var SKYLIGHT_LOCK_MS = 5000;

function skylightConfigured_() {
  var props = PropertiesService.getScriptProperties();
  var email = props.getProperty('SKYLIGHT_EMAIL');
  var password = props.getProperty('SKYLIGHT_PASSWORD');
  return !!(email && password);
}

function skylightFetch_(url, params) {
  params = params || {};
  params.muteHttpExceptions = true;
  return UrlFetchApp.fetch(url, params);
}

function skylightFrameId_() {
  var id = '';
  try { id = PropertiesService.getScriptProperties().getProperty('SKYLIGHT_FRAME_ID') || ''; } catch (err) { id = ''; }
  id = String(id).replace(/^\s+|\s+$/g, '');
  if (!id || id.indexOf('<') !== -1 || id.indexOf('{{') !== -1) {
    throw new Error('Falta SKYLIGHT_FRAME_ID en las propiedades del script.');
  }
  return id;
}

function skylightAccessToken_() {
  var cache = CacheService.getScriptCache();
  var cached = cache.get(TOKEN_CACHE_KEY);
  if (cached) {
    try {
      var rec = JSON.parse(cached);
      if (rec && rec.accessToken && rec.expiresAt && Number(rec.expiresAt) - TOKEN_SKEW_MS > Date.now()) {
        return rec.accessToken;
      }
    } catch (err) {}
  }
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(SKYLIGHT_LOCK_MS)) {
    throw new Error('Skylight está ocupado. Inténtalo de nuevo en un momento.');
  }
  try {
    cached = cache.get(TOKEN_CACHE_KEY);
    if (cached) {
      try {
        var rec2 = JSON.parse(cached);
        if (rec2 && rec2.accessToken && rec2.expiresAt && Number(rec2.expiresAt) - TOKEN_SKEW_MS > Date.now()) {
          return rec2.accessToken;
        }
      } catch (err2) {}
    }
    var tokens = skylightMintTokens_();
    var ttlSec = Math.max(60, Math.min(CACHE_MAX_SEC, Math.floor((tokens.expiresAt - Date.now() - TOKEN_SKEW_MS) / 1000)));
    cache.put(TOKEN_CACHE_KEY, JSON.stringify({
      accessToken: tokens.accessToken,
      expiresAt: tokens.expiresAt
    }), ttlSec);
    return tokens.accessToken;
  } finally {
    lock.releaseLock();
  }
}

function skylightMintTokens_() {
  var props = PropertiesService.getScriptProperties();
  if (!skylightConfigured_() && !props.getProperty('SKYLIGHT_REFRESH_TOKEN')) {
    throw new Error('Falta conectar Skylight');
  }
  var refresh = props.getProperty('SKYLIGHT_REFRESH_TOKEN');
  if (refresh) {
    try {
      return skylightRefresh_(refresh);
    } catch (err) {
      // Si el refresh falla, se intenta un login completo. No se registra el token ni la contraseña.
    }
  }
  return skylightLogin_();
}

function skylightStoreRefresh_(refreshToken) {
  if (!refreshToken) return;
  PropertiesService.getScriptProperties().setProperty('SKYLIGHT_REFRESH_TOKEN', refreshToken);
}

function skylightRefresh_(refreshToken) {
  var body = skylightForm_({
    grant_type: 'refresh_token',
    refresh_token: refreshToken,
    client_id: SKYLIGHT_CLIENT_ID
  });
  var res = skylightFetch_(SKYLIGHT_AUTH_BASE + '/oauth/token', {
    method: 'post',
    contentType: 'application/x-www-form-urlencoded',
    payload: body,
    muteHttpExceptions: true,
    followRedirects: true,
    headers: { 'Accept': 'application/json' }
  });
  var tokens = skylightParseTokenResponse_(res);
  if (tokens.refreshToken) skylightStoreRefresh_(tokens.refreshToken);
  return tokens;
}

function skylightLogin_() {
  var props = PropertiesService.getScriptProperties();
  var email = props.getProperty('SKYLIGHT_EMAIL');
  var password = props.getProperty('SKYLIGHT_PASSWORD');
  if (!email || !password) {
    throw new Error('Falta conectar Skylight');
  }
  var jar = {};
  var headers = function (extra) {
    var h = {
      'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36'
    };
    if (extra) Object.keys(extra).forEach(function (k) { h[k] = extra[k]; });
    var cookie = skylightCookieHeader_(jar);
    if (cookie) h['Cookie'] = cookie;
    return h;
  };

  var step1 = skylightFetch_(SKYLIGHT_AUTH_BASE + '/auth/session/new', {
    method: 'get',
    muteHttpExceptions: true,
    followRedirects: false,
    headers: headers()
  });
  var status1 = step1.getResponseCode();
  skylightAbsorbCookies_(jar, step1);
  if (status1 >= 400) {
    throw new Error('No se pudo abrir la página de inicio de Skylight (HTTP ' + status1 + ').');
  }
  if (!jar['_skylight_cloud_session']) {
    throw new Error('Skylight no envió la cookie de sesión (HTTP ' + status1 + ').');
  }
  var html = step1.getContentText() || '';
  var authenticity = skylightExtractCsrf_(html, status1);

  var step2 = skylightFetch_(SKYLIGHT_AUTH_BASE + '/auth/session', {
    method: 'post',
    contentType: 'application/x-www-form-urlencoded',
    payload: skylightForm_({
      authenticity_token: authenticity,
      email: email,
      password: password
    }),
    muteHttpExceptions: true,
    followRedirects: false,
    headers: headers({
      'Origin': SKYLIGHT_AUTH_BASE,
      'Referer': SKYLIGHT_AUTH_BASE + '/auth/session/new'
    })
  });
  skylightAbsorbCookies_(jar, step2);
  skylightAssertSessionSuccess_(step2);

  var pkce = skylightPkcePair_();
  var authorizeUrl = SKYLIGHT_AUTH_BASE + '/oauth/authorize'
    + '?client_id=' + encodeURIComponent(SKYLIGHT_CLIENT_ID)
    + '&response_type=code'
    + '&scope=' + encodeURIComponent(SKYLIGHT_SCOPE)
    + '&redirect_uri=' + encodeURIComponent(SKYLIGHT_REDIRECT)
    + '&code_challenge=' + encodeURIComponent(pkce.challenge)
    + '&code_challenge_method=S256';

  var code = null;
  var nextUrl = authorizeUrl;
  var hops = 0;
  var lastStatus = 0;
  while (nextUrl && hops < 4) {
    var step3 = skylightFetch_(nextUrl, {
      method: 'get',
      muteHttpExceptions: true,
      followRedirects: false,
      headers: headers()
    });
    skylightAbsorbCookies_(jar, step3);
    lastStatus = step3.getResponseCode();
    var loc = skylightLocation_(step3);
    if (lastStatus < 300 || lastStatus >= 400 || !loc) break;
    var dest = skylightAbsUrl_(loc, nextUrl);
    if (dest.indexOf(SKYLIGHT_REDIRECT) === 0) {
      code = skylightQueryParam_(dest, 'code');
      break;
    }
    if (dest.indexOf(SKYLIGHT_AUTH_BASE) !== 0) {
      throw new Error('Skylight login failed: unsafe authorization redirect');
    }
    nextUrl = dest;
    hops++;
  }
  if (!code) {
    throw new Error('Skylight login failed: no se obtuvo código de autorización (HTTP ' + lastStatus + ').');
  }

  var device = Utilities.getUuid();
  var tokenPayload = skylightForm_({
    grant_type: 'authorization_code',
    client_id: SKYLIGHT_CLIENT_ID,
    scope: SKYLIGHT_SCOPE,
    skylight_api_client_device_fingerprint: device,
    skylight_api_client_device_platform: 'web',
    skylight_api_client_device_name: 'unknown',
    skylight_api_client_device_os_version: '10.15.7',
    skylight_api_client_device_app_version: 'unknown',
    skylight_api_client_device_hardware: 'Macintosh',
    source: 'js-mobile',
    redirect_uri: SKYLIGHT_REDIRECT,
    code: code,
    code_verifier: pkce.verifier
  });
  var step4 = skylightFetch_(SKYLIGHT_AUTH_BASE + '/oauth/token', {
    method: 'post',
    contentType: 'application/x-www-form-urlencoded',
    payload: tokenPayload,
    muteHttpExceptions: true,
    followRedirects: true,
    headers: { 'Accept': 'application/json' }
  });
  var tokens = skylightParseTokenResponse_(step4);
  if (tokens.refreshToken) skylightStoreRefresh_(tokens.refreshToken);
  return tokens;
}

function skylightParseTokenResponse_(res) {
  var code = res.getResponseCode();
  var text = res.getContentText() || '';
  var json = null;
  try { json = JSON.parse(text); } catch (err) {
    throw new Error('Skylight token request failed (HTTP ' + code + ').');
  }
  if (code === 401 || (json && json.error === 'invalid_grant')) {
    throw new Error('Skylight rechazó el intercambio de token (HTTP ' + code + ').');
  }
  if (code < 200 || code >= 300 || !json || !json.access_token) {
    throw new Error('Skylight no entregó el token de acceso (HTTP ' + code + ').');
  }
  var expiresInSec = (typeof json.expires_in === 'number') ? json.expires_in : 604800;
  return {
    accessToken: json.access_token,
    refreshToken: json.refresh_token || '',
    expiresAt: Date.now() + (expiresInSec * 1000)
  };
}

function skylightRequest_(method, path, opt) {
  opt = opt || {};
  var url = SKYLIGHT_API_BASE + path;
  if (opt.query) {
    var parts = [];
    Object.keys(opt.query).forEach(function (k) {
      if (opt.query[k] === undefined || opt.query[k] === null) return;
      parts.push(encodeURIComponent(k) + '=' + encodeURIComponent(String(opt.query[k])));
    });
    if (parts.length) url += (url.indexOf('?') >= 0 ? '&' : '?') + parts.join('&');
  }
  var params = {
    method: method.toLowerCase(),
    muteHttpExceptions: true,
    followRedirects: true,
    headers: {
      'Authorization': 'Bearer ' + skylightAccessToken_(),
      'skylight-api-version': SKYLIGHT_API_VERSION,
      'Accept': 'application/json'
    }
  };
  if (opt.body !== undefined) {
    params.contentType = 'application/json';
    params.payload = JSON.stringify(opt.body);
  }
  var res = skylightFetch_(url, params);
  var status = res.getResponseCode();
  if (status === 401) {
    CacheService.getScriptCache().remove(TOKEN_CACHE_KEY);
    params.headers.Authorization = 'Bearer ' + skylightAccessToken_();
    res = skylightFetch_(url, params);
    status = res.getResponseCode();
  }
  if (status === 204 || status === 205) return null;
  var text = res.getContentText() || '';
  if (status < 200 || status >= 300) {
    throw new Error('Skylight API HTTP ' + status + ' en ' + method + ' ' + path);
  }
  if (!text) return null;
  try { return JSON.parse(text); } catch (err) {
    throw new Error('Skylight API: respuesta no JSON en ' + method + ' ' + path);
  }
}

function skylightRecords_(doc) {
  if (!doc) return [];
  if (Object.prototype.toString.call(doc) === '[object Array]') return doc;
  var rows = doc.data;
  if (!rows) return [];
  if (Object.prototype.toString.call(rows) !== '[object Array]') rows = [rows];
  var cats = {};
  (doc.included || []).forEach(function (inc) {
    if (inc && inc.type === 'category') {
      cats[inc.id] = {
        id: inc.id,
        label: inc.attributes && inc.attributes.label,
        color: inc.attributes && inc.attributes.color
      };
    }
  });
  return rows.map(function (row) {
    var flat = {};
    var attrs = row.attributes || row;
    Object.keys(attrs).forEach(function (k) { flat[k] = attrs[k]; });
    flat.id = row.id || attrs.id;
    flat.type = row.type || attrs.type;
    var rel = row.relationships && row.relationships.categories && row.relationships.categories.data;
    if (rel && Object.prototype.toString.call(rel) === '[object Array]') {
      flat.categories = rel.map(function (ref) { return cats[ref.id] || { id: ref.id }; });
    }
    return flat;
  });
}

function skylightForm_(obj) {
  return Object.keys(obj).map(function (k) {
    return encodeURIComponent(k) + '=' + encodeURIComponent(obj[k] == null ? '' : String(obj[k]));
  }).join('&');
}

function skylightPkcePair_() {
  var seed = Utilities.getUuid() + Utilities.getUuid();
  var verifierBytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, seed, Utilities.Charset.UTF_8);
  var verifier = skylightB64Url_(verifierBytes);
  var challenge = skylightB64Url_(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, verifier, Utilities.Charset.UTF_8));
  return { verifier: verifier, challenge: challenge };
}

function skylightB64Url_(bytes) {
  return Utilities.base64EncodeWebSafe(bytes).replace(/=+$/, '');
}

function skylightExtractCsrf_(html, status) {
  var form = html.match(/<[^>]*\bname\s*=\s*["']authenticity_token["'][^>]*\bvalue\s*=\s*["']([^"']+)["']/i)
    || html.match(/<[^>]*\bvalue\s*=\s*["']([^"']+)["'][^>]*\bname\s*=\s*["']authenticity_token["']/i);
  if (form) return form[1];
  var meta = html.match(/<meta[^>]*\bname\s*=\s*["']csrf-token["'][^>]*\bcontent\s*=\s*["']([^"']+)["']/i)
    || html.match(/<meta[^>]*\bcontent\s*=\s*["']([^"']+)["'][^>]*\bname\s*=\s*["']csrf-token["']/i);
  if (meta) return meta[1];
  throw new Error('Skylight login failed: no authenticity_token (HTTP ' + status + ').');
}

/**
 * getHeaders() only keeps the last value of a repeated header. Step 1 of
 * Skylight login sets both _skylight_cloud_session and __cf_bm; if only the
 * last one is kept, POST /auth/session redirects to /auth/session/new even
 * with the correct password. getAllHeaders() returns duplicates as arrays.
 */
function skylightHeaderMap_(res) {
  if (res && typeof res.getAllHeaders === 'function') {
    try { return res.getAllHeaders() || {}; } catch (err) {}
  }
  return (res && res.getHeaders && res.getHeaders()) || {};
}

function skylightHeaderValues_(headers, name) {
  var want = String(name).toLowerCase();
  var out = [];
  Object.keys(headers).forEach(function (key) {
    if (String(key).toLowerCase() !== want) return;
    var val = headers[key];
    if (Object.prototype.toString.call(val) === '[object Array]') {
      val.forEach(function (item) { if (item != null && item !== '') out.push(String(item)); });
    } else if (val != null && val !== '') {
      out.push(String(val));
    }
  });
  return out;
}

function skylightAbsorbCookies_(jar, res) {
  var list = skylightHeaderValues_(skylightHeaderMap_(res), 'Set-Cookie');
  list.forEach(function (item) {
    var part = String(item).split(';')[0];
    var eq = part.indexOf('=');
    if (eq <= 0) return;
    var name = part.substring(0, eq).trim();
    var value = part.substring(eq + 1);
    if (value === '' || /deleted/i.test(value)) delete jar[name];
    else jar[name] = value;
  });
}

function skylightCookieHeader_(jar) {
  return Object.keys(jar).map(function (k) { return k + '=' + jar[k]; }).join('; ');
}

function skylightLocation_(res) {
  var vals = skylightHeaderValues_(skylightHeaderMap_(res), 'Location');
  return vals.length ? vals[0] : '';
}

function skylightRedirectPath_(res, requestUrl) {
  var status = res.getResponseCode();
  var loc = skylightLocation_(res);
  if (status < 300 || status >= 400 || !loc) return '';
  var dest = skylightAbsUrl_(loc, requestUrl);
  if (dest.indexOf(SKYLIGHT_AUTH_BASE) !== 0) {
    throw new Error('Skylight login failed: unsafe redirect (HTTP ' + status + ').');
  }
  var path = dest.substring(SKYLIGHT_AUTH_BASE.length) || '/';
  var cut = path.search(/[?#]/);
  if (cut >= 0) path = path.substring(0, cut);
  return path;
}

function skylightAssertSessionSuccess_(res) {
  var status = res.getResponseCode();
  var path = skylightRedirectPath_(res, SKYLIGHT_AUTH_BASE + '/auth/session');
  if (path === '/auth/session/success') return;
  if (path.indexOf('/auth/mfa_challenge') === 0) {
    throw new Error('Skylight pidió un código de verificación. Este inicio de sesión automático no puede completarlo.');
  }
  if (status === 401 || path.indexOf('/auth/session/new') === 0) {
    throw new Error('Correo o contraseña rechazados por Skylight (HTTP ' + status + ').');
  }
  if (status >= 400) {
    throw new Error('Skylight no completó el inicio de sesión (HTTP ' + status + ').');
  }
  var body = '';
  try { body = res.getContentText() || ''; } catch (err) { body = ''; }
  if (!path && /\bname\s*=\s*["']password["']/i.test(body)) {
    throw new Error('Correo o contraseña rechazados por Skylight (HTTP ' + status + ').');
  }
  throw new Error('Skylight no completó el inicio de sesión (HTTP ' + status + ').');
}

function skylightSafeLoginMessage_(err) {
  var msg = '';
  try { msg = String((err && err.message) || err || ''); } catch (e) { msg = ''; }
  try {
    var pw = PropertiesService.getScriptProperties().getProperty('SKYLIGHT_PASSWORD');
    if (pw && msg.indexOf(pw) !== -1) msg = msg.split(pw).join('***');
  } catch (e2) {}
  if (!msg) return 'No se pudo iniciar sesión en Skylight.';
  return msg;
}

function skylightAbsUrl_(loc, base) {
  if (/^https?:\/\//i.test(loc)) return loc;
  if (loc.charAt(0) === '/') return SKYLIGHT_AUTH_BASE + loc;
  return String(base).replace(/\/[^\/]*$/, '/') + loc;
}

function skylightQueryParam_(url, name) {
  var q = url.split('?')[1] || '';
  var pairs = q.split('&');
  for (var i = 0; i < pairs.length; i++) {
    var p = pairs[i].split('=');
    if (decodeURIComponent(p[0] || '') === name) return decodeURIComponent((p[1] || '').replace(/\+/g, ' '));
  }
  return '';
}
