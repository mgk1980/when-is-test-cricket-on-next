// Builds tests.ics, a calendar feed of upcoming Test matches, from
// data/schedule.json plus the broadcasters and corrections in hand-edits.js.
// Each Test becomes one calendar entry per day (five for men's Tests, four
// for women's), each lasting seven hours from the scheduled start time.
//
// Run: node scripts/build-calendar.mjs

import { readFile, writeFile } from 'node:fs/promises';
import vm from 'node:vm';

const SCHEDULE = 'data/schedule.json';
const EDITS = 'hand-edits.js';
const OUT = 'tests.ics';
const DOMAIN = 'whenistestcricketonnext.com';
const DAY_MS = 24 * 60 * 60 * 1000;
const PLAY_MS = 7 * 60 * 60 * 1000;
const KEEP_PAST_MS = 14 * DAY_MS;

const SHORT_NAMES = {
  'Afghanistan': 'AFG', 'Australia': 'AUS', 'Bangladesh': 'BAN', 'England': 'ENG',
  'India': 'IND', 'Ireland': 'IRE', 'New Zealand': 'NZ', 'Pakistan': 'PAK',
  'South Africa': 'SA', 'Sri Lanka': 'SL', 'West Indies': 'WI', 'Zimbabwe': 'ZIM'
};
const shortName = (t) => { const p = t.replace(/\s*\(w\)$/, ''); return SHORT_NAMES[p] || p; };

async function loadHandEdits() {
  const ctx = {};
  vm.runInNewContext(await readFile(EDITS, 'utf8'), ctx);
  return ctx.HAND_EDITS || [];
}

// Same matching rules as the page.
function applyHandEdits(m, edits) {
  m = { ...m };
  const startMs = new Date(m.start).getTime();
  for (const e of edits) {
    if (e.home !== m.home || e.away !== m.away) continue;
    if (Math.abs(new Date(e.date + 'T12:00:00Z').getTime() - startMs) > 2 * DAY_MS) continue;
    if (e.hide) return null;
    if (e.start) m.start = e.start;
    if (e.watch) m.watch = e.watch;
    if (e.broadcaster) m.broadcaster = e.broadcaster;
  }
  if (/^TBC(,\s*TBC)?$/i.test(m.venue || '')) m.venue = 'TBC';
  return m;
}

// "The Ashes (2nd Test)" -> "2nd Test"; one-off or unnumbered -> "Test".
function testLabel(m) {
  const hit = /\((\d+(?:st|nd|rd|th) Test)\)/i.exec(m.series || '');
  return hit ? hit[1] : 'Test';
}

function watchLine(m) {
  if (m.watch) {
    const parts = [];
    if (m.watch.home) parts.push(shortName(m.home) + ': ' + m.watch.home);
    if (m.watch.away) parts.push(shortName(m.away) + ': ' + m.watch.away);
    if (m.watch.uk) parts.push('UK/Ire: ' + m.watch.uk);
    return parts.join(' · ');
  }
  return m.broadcaster || 'Not yet confirmed';
}

const stamp = (ms) => new Date(ms).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
const esc = (s) => String(s ?? '').replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');

// RFC 5545: lines over 75 octets are folded with CRLF + space.
function fold(line) {
  const bytes = Buffer.from(line, 'utf8');
  if (bytes.length <= 75) return line;
  const out = [];
  let cur = '';
  for (const ch of line) {
    const limit = out.length ? 74 : 75;
    if (Buffer.byteLength(cur + ch, 'utf8') > limit) { out.push(cur); cur = ''; }
    cur += ch;
  }
  out.push(cur);
  return out.join('\r\n ');
}

async function main() {
  const now = Date.now();
  const { matches = [] } = JSON.parse(await readFile(SCHEDULE, 'utf8'));
  const edits = await loadHandEdits();

  const tests = matches
    .map((m) => applyHandEdits(m, edits))
    .filter((m) => m && new Date(m.start).getTime() > now - KEEP_PAST_MS)
    .sort((a, b) => new Date(a.start) - new Date(b.start));

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//' + DOMAIN + '//Test cricket calendar//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'X-WR-CALNAME:Test cricket',
    'X-WR-CALDESC:Every upcoming Test match\\, from ' + DOMAIN,
    'REFRESH-INTERVAL;VALUE=DURATION:PT6H',
    'X-PUBLISHED-TTL:PT6H'
  ];

  for (const m of tests) {
    const startMs = new Date(m.start).getTime();
    if (Number.isNaN(startMs)) continue;
    const days = /\(w\)$/.test(m.home) ? 4 : 5;
    const desc = [
      m.series && 'Series: ' + m.series,
      m.venue && 'Venue: ' + m.venue,
      'Watch on: ' + watchLine(m),
      '',
      'https://' + DOMAIN + '/'
    ].filter((x) => x !== undefined && x !== false && x !== null).join('\n');

    for (let d = 1; d <= days; d++) {
      const s = startMs + (d - 1) * DAY_MS;
      lines.push(
        'BEGIN:VEVENT',
        'UID:' + m.id + '-day' + d + '@' + DOMAIN,
        'DTSTAMP:' + stamp(now),
        'DTSTART:' + stamp(s),
        'DTEND:' + stamp(s + PLAY_MS),
        'SUMMARY:' + esc(m.home + ' v ' + m.away + ' – ' + testLabel(m) + ', day ' + d),
        'LOCATION:' + esc(m.venue || ''),
        'DESCRIPTION:' + esc(desc),
        'URL:https://' + DOMAIN + '/',
        'TRANSP:TRANSPARENT',
        'END:VEVENT'
      );
    }
  }
  lines.push('END:VCALENDAR');

  const text = lines.map(fold).join('\r\n') + '\r\n';
  // Only rewrite when something other than the timestamps has changed,
  // so the hourly job doesn't make a new commit every time it runs.
  const strip = (t) => t.replace(/^DTSTAMP:.*$/gm, '');
  const old = await readFile(OUT, 'utf8').catch(() => '');
  if (strip(old) === strip(text)) {
    console.log(`${OUT} unchanged (${tests.length} Tests)`);
    return;
  }
  await writeFile(OUT, text);
  console.log(`Wrote ${OUT}: ${tests.length} Tests`);
}

main().catch((e) => { console.error(e); process.exit(1); });
