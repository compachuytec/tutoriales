import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { eventEmoji, recommendClothes } from '../prompts/summary-rules.mjs';

assert.match(recommendClothes(40, 42, 0), /abrigo/);
assert.match(recommendClothes(45, 59, 10), /chaqueta/);
assert.match(recommendClothes(65, 66, 0), /suéter|hoodie/);
assert.match(recommendClothes(72, 76, 0), /manga corta/);
assert.equal(recommendClothes(72, 76, 0).startsWith('capas'), false);
assert.match(recommendClothes(62, 75, 0), /^capas:/);
assert.match(recommendClothes(50, 80, 0), /^capas:/);
assert.match(recommendClothes(85, 88, 10), /gorra/);
assert.match(recommendClothes(70, 75, 40), /☔/);
assert.equal(eventEmoji('Piano recital'), '🎹');
assert.equal(eventEmoji('violin lesson'), '🎻');
assert.equal(eventEmoji('soccer practice'), '⚽');
assert.equal(eventEmoji('PBE'), '📖');
assert.equal(eventEmoji('examen de matemáticas'), '📝');
assert.equal(eventEmoji('escuela'), '🏫');
assert.equal(eventEmoji('colegiatura'), '💵');
assert.equal(eventEmoji('fiesta'), '🎉');
assert.equal(eventEmoji('otro'), '📌');

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const src = fs.readFileSync(path.join(here, 'Logic.gs'), 'utf8');
const api = new Function(src + `
return {
  parseRawDate, resolveDate, toRawDate, weekdayOf, weekdayName, isOverdueDate,
  isOverdueChore, splitActions, splitChores, sortMissing, buildHubLists,
  planUpsert, planForget, pruneFamilyEvents, classifyChainLock, pointsBalance,
  gradeLine, orMissing, asSafeCellText, isUnconfirmed, isInferred, taskKey,
  dedupKey, safeColor, sampleTables_, SHEET_DEFS, missingPhrase, tracksGrades,
  isChecked, isNativeDateValue
};
`)();

const today = { y: 2026, m: 11, d: 30 };
assert.equal(api.weekdayOf(2026, 11, 30), 1);

assert.equal(api.parseRawDate('').kind, 'empty');
assert.equal(api.parseRawDate('Pronto').kind, 'soon');
assert.equal(api.parseRawDate('Soon').kind, 'soon');
assert.equal(api.parseRawDate('mar').kind, 'unknown');
assert.equal(api.parseRawDate('viernes').weekday, 5);
assert.equal(api.parseRawDate('miércoles').weekday, 3);
assert.equal(api.parseRawDate('sábado').weekday, 6);
assert.deepEqual(
  ((p) => ({ d: p.d, m: p.m, y: p.y }))(api.parseRawDate('12 ene')),
  { d: 12, m: 1, y: null }
);
assert.deepEqual(
  ((p) => ({ d: p.d, m: p.m, y: p.y }))(api.parseRawDate('12 ene 2027')),
  { d: 12, m: 1, y: 2027 }
);
assert.equal(api.parseRawDate('Jan 12').m, 1);
assert.equal(api.parseRawDate('March 3, 2027').y, 2027);
assert.equal(api.parseRawDate('3 de marzo de 2027').d, 3);
assert.equal(api.parseRawDate('3 mar').m, 3);
assert.equal(api.parseRawDate('31 feb').kind, 'unknown');
assert.equal(api.parseRawDate('29 feb').kind, 'date');
assert.equal(api.parseRawDate('29 feb 2023').kind, 'unknown');
assert.equal(api.parseRawDate('29 feb 2024').kind, 'date');

assert.equal(api.toRawDate(2026, 11, 30, 'es', today), '30 nov');
assert.equal(api.toRawDate(2027, 1, 5, 'es', today), '5 ene 2027');
assert.equal(api.toRawDate(2026, 11, 30, 'en', today, true), '30 Nov 2026');
assert.equal(api.toRawDate(2026, 2, 31, 'es', today), null);
assert.equal(api.weekdayName(2026, 11, 30, 'es'), 'lunes');
assert.equal(typeof api.toRawDate(2026, 11, 30, 'es', today), 'string');

assert.equal(api.isOverdueDate('2 ene', false, today), true);
assert.equal(api.isOverdueDate('2 ene', true, today), false);
assert.equal(api.isOverdueDate('Pronto', false, today), false);
assert.equal(api.isOverdueDate('20 dic', false, today), false);
assert.equal(api.isOverdueChore({ due: 'domingo', recurrence: 'semanal', done: false }, today, 'domingo'), true);
assert.equal(api.isOverdueChore({ due: 'viernes', recurrence: 'semanal', done: false }, today, 'domingo'), false);
assert.equal(api.isOverdueChore({ due: 'domingo', recurrence: 'diaria', done: false }, today, 'domingo'), false);
assert.equal(api.isOverdueChore({ due: 'domingo', recurrence: 'semanal', done: false }, today, 'lunes'), false);

const hub = api.buildHubLists({
  today: today,
  weekStart: 'domingo',
  actions: [
    { due: '2 ene', who: '{{CHILD_1}}', what: 'Formulario', notes: '', done: false, section: 'Para ustedes' },
    { due: 'Pronto', who: '{{CHILD_2}}', what: 'Material', notes: '', done: false, section: 'Para ustedes' },
    { due: '2 ene', who: 'Familia', what: 'Merienda', notes: '', done: true, section: 'Para ustedes' },
    { due: '3 feb', who: '{{CHILD_1}}', what: 'Ensayo', notes: '0', done: false, section: 'Trabajo faltante' },
    { due: '28 mar', who: '{{CHILD_1}}', what: 'Lámina', notes: '', done: false, section: 'Trabajo faltante' }
  ],
  chores: [
    { due: 'domingo', who: '{{CHILD_2}}', what: 'Basura', recurrence: 'semanal', done: false }
  ]
});
assert.equal(hub.overdueActions.length, 1);
assert.equal(hub.overdueActions[0].what, 'Formulario');
assert.ok(hub.actions.every((row) => row.what !== 'Formulario'));
assert.equal(hub.actions.find((row) => row.what === 'Merienda').done, true);
assert.equal(hub.missing[0].what, 'Ensayo');
assert.equal(hub.missing[0].oldest, true);
assert.equal(hub.missing[1].oldest, false);
assert.ok(hub.overdueActions.every((row) => row.what !== 'Ensayo'));
assert.equal(hub.overdueChores.length, 1);

const existing = [
  { key: api.taskKey('2 ene', '{{CHILD_1}}', 'Formulario'), whoWhat: api.dedupKey(['{{CHILD_1}}', 'Formulario']), done: true }
];
const update = api.planUpsert(existing, {
  key: api.taskKey('2 ene', '{{child_1}}', ' formulario '),
  whoWhat: api.dedupKey(['{{CHILD_1}}', 'Formulario'])
}, { mode: 'task', blocked: [] });
assert.equal(update.action, 'update');
assert.equal(update.keepDone, true);

const moved = api.planUpsert(existing, {
  key: api.taskKey('5 ene', '{{CHILD_1}}', 'Formulario'),
  whoWhat: api.dedupKey(['{{CHILD_1}}', 'Formulario'])
}, { mode: 'task', blocked: [] });
assert.equal(moved.action, 'update-date');
assert.equal(moved.keepDone, true);

const ambiguous = api.planUpsert([
  { key: 'a', whoWhat: api.dedupKey(['{{CHILD_1}}', 'Formulario']) },
  { key: 'b', whoWhat: api.dedupKey(['{{CHILD_1}}', 'Formulario']) }
], {
  key: 'c',
  whoWhat: api.dedupKey(['{{CHILD_1}}', 'Formulario'])
}, { mode: 'task' });
assert.equal(ambiguous.action, 'insert');

const blocked = api.planUpsert([], { key: 'bloqueada', whoWhat: 'x' }, { mode: 'task', blocked: ['bloqueada'] });
assert.equal(blocked.action, 'skip-blocked');

const hours = api.planUpsert([], { key: 'otra-hora' }, { mode: 'event' });
assert.equal(hours.action, 'insert');

const events = [
  { due: '2 ene', who: 'Familia', origin: 'evento' },
  { due: '20 dic', who: 'Familia', origin: 'evento' },
  { due: '2 ene', who: 'Familia', origin: 'accion' },
  { due: '2 ene', who: '{{CHILD_1}}', origin: 'evento' },
  { due: 'Pronto', who: 'Familia', origin: 'evento' }
];
assert.deepEqual(api.pruneFamilyEvents(events, today).removeIndexes, [0]);

assert.equal(api.classifyChainLock('libre', '', null, 90).libre, true);
const running = api.classifyChainLock('en_curso', '30 nov 2026 06:00', { y: 2026, m: 11, d: 30, hh: 6, mm: 20 }, 90);
assert.equal(running.libre, false);
assert.equal(running.stale, false);
const stale = api.classifyChainLock('en_curso', '30 nov 2026 06:00', { y: 2026, m: 11, d: 30, hh: 8, mm: 0 }, 90);
assert.equal(stale.estado, 'stale');
assert.equal(stale.libre, false);
assert.equal(api.classifyChainLock('en_curso', '30 nov 06:00', { y: 2026, m: 11, d: 30, hh: 12, mm: 0 }, 90).stale, false);

assert.equal(api.pointsBalance([
  { who: '{{CHILD_1}}', points: 5, type: 'ganado', status: 'confirmado' },
  { who: '{{CHILD_1}}', points: 3, type: 'canjeado', status: 'pendiente' },
  { who: '{{CHILD_1}}', points: 9, type: 'ganado', status: 'pendiente' }
], '{{child_1}}'), 2);

assert.equal(api.gradeLine({ track: 'no', grades: '100' }, 'es'), 'no consta en el expediente');
assert.equal(api.gradeLine({ track: 'sí', grades: '' }, 'en'), 'not on record');
assert.equal(api.gradeLine({ track: 'sí', grades: 'Lectura 90' }, 'es'), 'Lectura 90');
assert.equal(api.orMissing('', 'es'), api.missingPhrase('es'));
assert.equal(api.tracksGrades('sí'), true);
assert.equal(api.isChecked('TRUE'), true);
assert.equal(api.isChecked('FALSE'), false);
assert.equal(api.isNativeDateValue(new Date('2026-11-30T00:00:00Z')), true);
assert.equal(api.isUnconfirmed('confirmar con el docente'), false);
assert.equal(api.isUnconfirmed('sigue [sin confirmar]'), true);
assert.equal(api.isInferred('fecha [inferido]'), true);
assert.equal(api.asSafeCellText('12 ene'), '12 ene');
assert.equal(api.asSafeCellText('=1+1').charAt(0), "'");
assert.equal(api.safeColor('blue', '#0D9488'), '#0D9488');
assert.equal(api.safeColor('#3B82F6'), '#3B82F6');
assert.equal(api.planForget([{ key: 'a' }, { key: 'b' }, { key: 'a' }], 'a').removeIndexes.length, 2);

const tables = api.sampleTables_();
const joined = JSON.stringify(tables);
assert.equal(joined.includes(String.fromCharCode(64)), false);
assert.equal(/https?:/i.test(joined), false);
assert.ok(joined.includes('{{CHILD_1}}'));
assert.ok(joined.includes('no consta en el expediente'));
assert.ok(joined.includes('[sin confirmar]'));
assert.ok(tables.find((table) => table.id === 'hoy').rows.some((row) => row[0] === 'TRUE'));

function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = '';
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (ch === '"') quoted = false;
      else cell += ch;
      continue;
    }
    if (ch === '"') quoted = true;
    else if (ch === ',') { row.push(cell); cell = ''; }
    else if (ch === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; }
    else if (ch !== '\r') cell += ch;
  }
  if (cell.length || row.length) { row.push(cell); rows.push(row); }
  return rows;
}

const csv = fs.readFileSync(path.join(root, 'sheet', 'sample-sheet.csv'), 'utf8');
const parsed = parseCsv(csv);
let section = '';
const found = {};
parsed.forEach((cols) => {
  const line = cols.join(',');
  if (line.startsWith('# Pestaña:')) {
    section = line.slice('# Pestaña:'.length).trim();
    found[section] = [];
    return;
  }
  if (!section || line.startsWith('#') || !cols.some(Boolean)) return;
  found[section].push(cols);
});
tables.forEach((table) => {
  const name = api.SHEET_DEFS[table.id].name;
  const block = found[name];
  assert.ok(block, 'falta la pestaña ' + name);
  assert.deepEqual(block[0], api.SHEET_DEFS[table.id].headers);
  assert.deepEqual(block.slice(1), table.rows);
});

const email = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/;
const groupId = /\d{5,}@g\.us/;
const icloudAccount = /icloud\.com\/\d{3,}/;
const deploymentUrl = /script\.google\.com\/macros\/s\//;
const longHex = /[0-9a-f]{32,}/i;
const phone = /(?:\+\d{8,}|(?:\d{3}[-. ]\d{3}[-. ]\d{4}))/g;
function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'logic.test.mjs' || entry.name === 'node_modules' || entry.name === '.venv' || entry.name === 'auth') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else {
      const text = fs.readFileSync(full, 'utf8');
      assert.equal(email.test(text), false, full);
      assert.equal(groupId.test(text), false, full);
      assert.equal(icloudAccount.test(text), false, full);
      assert.equal(deploymentUrl.test(text), false, full);
      assert.equal(longHex.test(text), false, full);
      const phones = text.match(phone) || [];
      assert.deepEqual(phones.filter((hit) => !hit.includes('555')), [], full);
    }
  }
}
walk(root);

console.log('logic ok');
