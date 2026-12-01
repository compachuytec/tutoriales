// Self-hosted WhatsApp send API.
// Compatible with TextMeBot-style  (/send.php?recipient=..&apikey=..&text=..)
// and CallMeBot-style               (/whatsapp.php?phone=..&apikey=..&text=..) URLs.

import express from 'express';
import pino from 'pino';
import QRCode from 'qrcode';
import qrcodeTerminal from 'qrcode-terminal';
import crypto from 'node:crypto';
import fs from 'node:fs';
import makeWASocket, {
  useMultiFileAuthState,
  DisconnectReason,
  fetchLatestBaileysVersion,
  fetchLatestWaWebVersion,
} from '@whiskeysockets/baileys';

// ---------- config ----------
const PORT = Number(process.env.PORT || 3000);
const HOST = process.env.HOST || '127.0.0.1'; // local-only by default (patched)
const AUTH_DIR = process.env.AUTH_DIR || './auth';
const WEBHOOK_URL = process.env.WEBHOOK_URL || ''; // optional: incoming messages are POSTed here
const MIN_DELAY_MS = Number(process.env.MIN_DELAY_MS || 1500); // gap between sends, reduces ban risk

// API key: from env, or generated once and saved to apikey.txt
let API_KEY = process.env.API_KEY;
if (!API_KEY) {
  if (fs.existsSync('./apikey.txt')) API_KEY = fs.readFileSync('./apikey.txt', 'utf8').trim();
  else {
    API_KEY = crypto.randomBytes(12).toString('hex');
    fs.writeFileSync('./apikey.txt', API_KEY, { mode: 0o600 });
  }
}

const logger = pino({ level: process.env.LOG_LEVEL || 'warn' });

// ---------- WhatsApp connection ----------
let sock = null;
let status = 'starting'; // starting | qr | connected | disconnected | logged_out
let lastQr = null;
let me = null;

// The version shipped inside Baileys goes stale and WhatsApp answers 405
// client_too_old, which reconnects forever. Ask WhatsApp Web first.
// fetchLatestWaWebVersion() does not throw: on failure it returns the bundled
// version with isLatest false. That bundled tuple is the stale one, so ignore it.
async function resolveWaVersion() {
  try {
    const web = await fetchLatestWaWebVersion();
    if (web && web.isLatest && Array.isArray(web.version)) {
      console.log('WA Web version: ' + web.version.join('.'));
      return web.version;
    }
    const why = web && web.error && (web.error.message || String(web.error));
    console.log('WA Web version not current' + (why ? ': ' + why : '') + '. Trying Baileys version.');
  } catch (err) {
    console.log('fetchLatestWaWebVersion failed: ' + ((err && err.message) || err));
  }
  try {
    const bundled = await fetchLatestBaileysVersion();
    if (bundled && Array.isArray(bundled.version)) {
      console.log('Baileys version: ' + bundled.version.join('.'));
      return bundled.version;
    }
  } catch (err) {
    console.log('fetchLatestBaileysVersion failed: ' + ((err && err.message) || err));
  }
  console.log('Using the version bundled in the library.');
  return undefined;
}

async function connect() {
  const { state, saveCreds } = await useMultiFileAuthState(AUTH_DIR);
  const version = await resolveWaVersion();

  sock = makeWASocket({
    ...(version ? { version } : {}),
    auth: state,
    logger,
    browser: ['MyWhatsAppBot', 'Chrome', '1.0'],
    markOnlineOnConnect: false,
  });

  sock.ev.on('creds.update', saveCreds);

  sock.ev.on('connection.update', ({ connection, lastDisconnect, qr }) => {
    if (qr) {
      status = 'qr';
      lastQr = qr;
      console.log('\nScan this QR in WhatsApp > Settings > Linked devices > Link a device');
      console.log(`(or open http://localhost:${PORT}/ in a browser)\n`);
      qrcodeTerminal.generate(qr, { small: true });
    }
    if (connection === 'open') {
      status = 'connected';
      lastQr = null;
      me = sock.user?.id;
      console.log(`✅ Connected as ${me}`);
    }
    if (connection === 'close') {
      const code = lastDisconnect?.error?.output?.statusCode;
      if (code === DisconnectReason.loggedOut) {
        status = 'logged_out';
        console.log('❌ Logged out. Delete the ./auth folder and restart to link again.');
      } else {
        status = 'disconnected';
        console.log(`Connection closed (${code ?? 'unknown'}), reconnecting in 3s...`);
        setTimeout(connect, 3000);
      }
    }
  });

  // incoming messages -> webhook
  sock.ev.on('messages.upsert', async ({ messages, type }) => {
    if (type !== 'notify' || !WEBHOOK_URL) return;
    for (const m of messages) {
      if (m.key.fromMe) continue;
      const text =
        m.message?.conversation ||
        m.message?.extendedTextMessage?.text ||
        m.message?.imageMessage?.caption ||
        m.message?.documentMessage?.caption || '';
      const payload = {
        from: m.key.remoteJid,
        participant: m.key.participant || null, // sender inside a group
        name: m.pushName || null,
        text,
        id: m.key.id,
        timestamp: Number(m.messageTimestamp),
      };
      try {
        await fetch(WEBHOOK_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      } catch (e) {
        console.log('Webhook error:', e.message);
      }
    }
  });
}

// ---------- helpers ----------
// A phone with country code becomes a WhatsApp user id. Group ids pass through.
function toJid(recipient) {
  const r = String(recipient || '').trim();
  if (!r) throw new Error('recipient/phone is required');
  if (r.includes('@')) return r; // already a JID, including a group id
  const digits = r.replace(/[^\d]/g, '');
  if (digits.length < 7) throw new Error('invalid phone number (include country code)');
  return `${digits}@s.whatsapp.net`;
}

// simple queue so messages go out one at a time with a delay
let queue = Promise.resolve();
function enqueue(fn) {
  const run = queue.then(fn);
  queue = run.catch(() => {}).then(() => new Promise(r => setTimeout(r, MIN_DELAY_MS)));
  return run;
}

async function sendMessage({ recipient, text, file, document, filename }) {
  if (status !== 'connected') throw new Error(`WhatsApp not connected (status: ${status})`);
  const jid = toJid(recipient);

  if (!jid.endsWith('@g.us')) {
    const [res] = await sock.onWhatsApp(jid);
    if (!res?.exists) throw new Error('that number is not on WhatsApp');
  }

  let content;
  if (file) content = { image: { url: file }, caption: text || undefined };
  else if (document) {
    const name = filename || decodeURIComponent(new URL(document).pathname.split('/').pop() || 'document.pdf');
    content = { document: { url: document }, mimetype: 'application/pdf', fileName: name, caption: text || undefined };
  } else if (text) content = { text };
  else throw new Error('nothing to send: provide text, file (image URL) or document (PDF URL)');

  return enqueue(() => sock.sendMessage(jid, content));
}

// ---------- HTTP API ----------
const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

function checkKey(req, res) {
  const key = req.query.apikey ?? req.body?.apikey;
  if (key !== API_KEY) {
    res.status(401).send('Invalid apikey');
    return false;
  }
  return true;
}

async function handleSend(req, res) {
  if (!checkKey(req, res)) return;
  const p = { ...req.query, ...req.body };
  try {
    const sent = await sendMessage({
      recipient: p.recipient ?? p.phone,
      text: p.text,
      file: p.file,
      document: p.document,
      filename: p.filename,
    });
    res.send(`Message sent to ${p.recipient ?? p.phone} (id ${sent?.key?.id})`);
  } catch (e) {
    res.status(400).send(`Error: ${e.message}`);
  }
}

app.all('/send.php', handleSend);     // TextMeBot style
app.all('/whatsapp.php', handleSend); // CallMeBot style
app.all('/send', handleSend);

// list groups so you can get their ids (use as recipient)
app.get('/groups', async (req, res) => {
  if (!checkKey(req, res)) return;
  if (status !== 'connected') return res.status(400).send('Not connected');
  const groups = await sock.groupFetchAllParticipating();
  res.json(Object.values(groups).map(g => ({ id: g.id, name: g.subject })));
});

app.get('/status', (req, res) => res.json({ status, me }));

// status page with QR code
app.get('/', async (req, res) => {
  let body;
  if (status === 'qr' && lastQr) {
    const img = await QRCode.toDataURL(lastQr, { width: 300 });
    body = `<h2>Link your WhatsApp</h2>
      <p>WhatsApp → Settings → Linked devices → Link a device, then scan:</p>
      <img src="${img}" alt="QR"><p><small>Page refreshes automatically.</small></p>`;
  } else if (status === 'connected') {
    body = `<h2>✅ Connected</h2><p>Linked as <b>${me}</b></p>
      <p>Test (replace the number):</p>
      <code>http://localhost:${PORT}/send.php?recipient=+15555550100&amp;apikey=YOUR_KEY&amp;text=Hello</code>
      <p><small>Your API key is in <code>apikey.txt</code>.</small></p>`;
  } else {
    body = `<h2>Status: ${status}</h2><p>Waiting…</p>`;
  }
  res.send(`<!doctype html><html><head><meta charset="utf-8"><title>WhatsApp Bot</title>
    <meta http-equiv="refresh" content="5">
    <style>body{font-family:system-ui,sans-serif;max-width:640px;margin:40px auto;padding:0 16px}
    code{background:#f2f2f2;padding:4px 6px;border-radius:4px;word-break:break-all}</style>
    </head><body>${body}</body></html>`);
});

app.listen(PORT, HOST, () => {
  console.log(`API listening on http://${HOST}:${PORT}`);
  console.log('API key saved in apikey.txt (not printed)');
});

connect().catch(e => {
  console.error('Failed to start WhatsApp connection:', e);
  process.exit(1);
});
