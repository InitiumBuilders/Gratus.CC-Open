// GRATUS TRAX · what is actually happening, counted honestly.
//
// Every number this endpoint returns is one it counted. Nothing is estimated, nothing is
// projected, and a thing that has not been measured says so rather than showing a zero
// that looks like a measurement.
//
// WHAT IS COUNTED, AND WHAT IS NOT
//   view     a page opened. Bucketed by day.
//   people   the devices that opened a page that day, each one once. A device is known for
//            one day only, so people over several days are each day's people added up, and
//            a device that comes back on another day is counted again.
//   secs     seconds a page was actually open and visible. This is where "hours" comes
//            from, and it is site time, not time spent growing: nobody can measure the
//            latter and this file will not pretend to.
//   gift     a gift was wrapped. No emoji, no words, no recipient, no giver. One count.
//   plant    a gift was received and planted.
//   seed     a seed was planted with a gift to a project.
//   days     days of care added. This is the real "growing" number.
//
// HOW A DEVICE IS COUNTED ONCE A DAY, AND FOR THAT DAY ONLY
//   A device's first view of a day writes a marker under gratus/visits/<day>/, named by a
//   hash of the day and the device's network (the /64 on IPv6) made with a secret that
//   never leaves here, the same rule the daily limits use. The marker is written once: the
//   store refuses a second write to its name, and that refusal means the device was
//   already counted today. The view that wrote the marker then leaves one empty object,
//   gratus/trax/<day>/people.1.<chance>.json, and a day's people are those objects counted,
//   so views landing together can never lose a person. When that object cannot be written,
//   the marker is deleted again so a later view can count the device. The first views of a
//   later day delete the earlier days' markers, so nothing kept ties one day to another.
//   One case still misses a device for its day: the store keeps the marker, its answer is
//   lost on the way back, and the store's client asks again and is told the marker is
//   already there. That takes a dropped connection at the wrong moment, and it can only
//   make the count lower.
//
//   Until v65 each day's document kept a hash of every device's address under people, and
//   that hash was the same every day. Those hashes become a number, kept as visitors: the
//   first read of the counts after v65 lands does it for every day there is, and a view of
//   today does it for today. On the day this changed, a device seen both before and after
//   the change counts twice. A build from before v65 that writes here again, after a
//   rollback, starts a people list beside visitors and takes nothing away, and the next
//   view or read turns that list into visitors too.
//
// HOW A COUNT IS KEPT, AND WHY IT IS KEPT TWO WAYS
//   Views and seconds go into one document per day, read, changed and written back. Two
//   beats whose reads and writes overlap can lose one, so under a burst those two are a
//   floor; that is written down rather than hidden. A day whose document is there and
//   cannot be read is never written over, and neither is one the store's list has not
//   caught up with: the write that would start a new day is refused when the day is
//   already there, and that beat changes nothing.
//
//   People, gifts, plantings, seeds and days of care cannot be lost that way, because
//   losing one of those is losing the only record that it happened. Each writes its own
//   small object whose NAME carries the count, so nothing is read, nothing is changed, and
//   nothing can be overwritten. Adding them up is reading a list of names.
//
// WHAT NEVER ARRIVES HERE
//   Journal text. Names. Emojis. Links. Anything that could identify a person or say what
//   they wrote. A beat is a word from a fixed list and a small number.
import { put, list, del } from '@vercel/blob';
import { createHash } from 'node:crypto';
import { dayName } from './_net.js';
import { sweepDays } from './_sweep.js';

const TOKEN = process.env.BLOB_READ_WRITE_TOKEN;
// gratus/ in production and gratus/preview/ everywhere else, read from VERCEL_ENV at every
// call, so a preview never adds to the live counts or leaves a live marker, the rule
// api/vibes.js and api/paxt.js keep
const base = () => (process.env.VERCEL_ENV === 'production' ? 'gratus/' : 'gratus/preview/');
const ROOT = () => base() + 'trax/';
const KEY = (day) => ROOT() + day + '.json';
// a day's markers, one for each device that opened a page. They sit outside ROOT, so reading
// the counts never lists them.
const VISITS = () => base() + 'visits/';
const sha = (s) => createHash('sha256').update(String(s)).digest('hex');
const SALT = process.env.GRATUS_SALT || sha('gratus/trax/' + String(TOKEN)).slice(0, 32);
const EVENTS = ['view', 'secs', 'gift', 'plant', 'seed', 'days'];
// the ones where losing a count means losing the only record that it happened
const EXACT = new Set(['gift', 'plant', 'seed', 'days']);
// what is counted from the names of objects: those, and people, whose object only the view
// that wrote a device's marker leaves (no beat can name it)
const NAMED = new Set([...EXACT, 'people']);
const ONE = (day, ev, n) => ROOT() + day + '/' + ev + '.' + n + '.' + Math.random().toString(36).slice(2, 10) + '.json';
const dayOf = (d) => d.toISOString().slice(0, 10);
const today = () => dayOf(new Date(Date.now()));
const CAP = { view: 400, secs: 43200, gift: 200, plant: 200, seed: 200, days: 400 };
// documents from before v65 are written back this many at a time; a read starts no more of
// them once it has run CONVERT_MS, and stops waiting on any one write after CONVERT_WAIT
const CONVERT = 24;
const CONVERT_MS = 8000;
const CONVERT_WAIT = 3000;
// a store that keeps answering with another page is stopped here
const PAGES = 100;
const WRITE = { access: 'public', token: TOKEN, contentType: 'application/json', addRandomSuffix: false, allowOverwrite: true, cacheControlMaxAge: 0 };
// the first write of a day's document, which the store refuses when the day is already there
const START = { ...WRITE, allowOverwrite: false };

async function fetchDoc(url) {
  try {
    const r = await fetch(url + '?t=' + Date.now(), { cache: 'no-store' });
    if (!r.ok) return null;
    return await r.json();
  } catch (e) { return null; }
}
// A day's document: null when there is none yet, undefined when it is there and could not be
// read, which is never taken for a blank day.
async function readDay(day) {
  const key = KEY(day);
  let blobs;
  try { ({ blobs } = await list({ prefix: key, token: TOKEN })); } catch (e) { return undefined; }
  const b = (blobs || []).find((x) => x.pathname === key);
  if (!b) return null;
  return (await fetchDoc(b.url)) || undefined;
}
const blank = (day) => ({ day, view: 0, secs: 0, gift: 0, plant: 0, seed: 0, days: 0 });
// Until v65 a document kept a hash for each device under people. Only how many is kept, as
// visitors, with whatever a build from before v65 has started there again since.
const coded = (doc) => !!doc && doc.people !== undefined && doc.people !== null;
const codes = (p) => (p && typeof p === 'object' ? Object.keys(p).length : Math.max(0, Math.floor(Number(p) || 0)));
const visitorsOf = (doc) => Math.max(0, Math.floor(Number(doc && doc.visitors) || 0)) + (coded(doc) ? codes(doc.people) : 0);
// a document as it was read, but for its hashes, which become a number
const plainOf = (doc) => { const out = { ...doc, visitors: visitorsOf(doc) }; delete out.people; return out; };

// The marker for a device's first view of the day: where it is when this view wrote it, and
// null when it was there already or the store refused it for any other reason, so a store
// that stumbles never adds a person.
async function firstToday(day, req) {
  const name = VISITS() + day + '/' + dayName(SALT, 'visit', day, req) + '.json';
  try {
    const r = await put(name, '{}', { access: 'public', token: TOKEN, contentType: 'application/json', addRandomSuffix: false, allowOverwrite: false });
    return (r && r.url) || name;
  } catch (e) { return null; }
}

// Every blob under a prefix. The store answers with at most 1000 at a time and a cursor for
// the rest.
async function listAll(prefix) {
  const blobs = [];
  let cursor;
  let pages = 0;
  do {
    const r = await list({ prefix, token: TOKEN, cursor, limit: 1000 });
    pages++;
    blobs.push(...(r.blobs || []));
    cursor = r.hasMore ? r.cursor : undefined;
  } while (cursor && pages < PAGES);
  return { blobs, whole: !cursor };
}

function since(n) {
  const out = [];
  const now = Date.now();
  for (let i = 0; i < n; i++) out.push(dayOf(new Date(now - i * 86400000)));
  return out;
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (!TOKEN) { res.status(503).json({ error: 'trax is not connected yet' }); return; }
  try {
    if (req.method === 'POST') {
      const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
      const ev = String(body.ev || '');
      if (!EVENTS.includes(ev)) { res.status(400).json({ error: 'not an event' }); return; }
      let n = Math.floor(Number(body.n) || 1);
      if (!Number.isFinite(n) || n < 1) n = 1;
      n = Math.min(n, CAP[ev]);
      const day = today();
      if (EXACT.has(ev)) {
        // its own object, its count in the name. Nothing to read, nothing to overwrite.
        await put(ONE(day, ev, n), '{}', WRITE);
        res.status(200).json({ ok: true, exact: true });
        return;
      }
      if (ev === 'view') {
        // a device's first view of the day: its marker, then its object, so it is counted once
        // and no write landing beside it can take it away
        const marker = await firstToday(day, req);
        if (marker) {
          try { await put(ONE(day, 'people', 1), '{}', WRITE); }
          catch (e) { try { await del(marker, { token: TOKEN }); } catch (e2) { /* then it waits for tomorrow */ } }
        }
        // the first views of a day delete the markers of the days before it
        await sweepDays(VISITS(), day, TOKEN);
      }
      const read = await readDay(day);
      if (read === undefined) { res.status(503).json({ error: 'today could not be read, so this was not added' }); return; }
      // a document from before v65 loses its hashes here
      const doc = plainOf(read || blank(day));
      doc[ev] = (Number(doc[ev]) || 0) + n;
      try {
        await put(KEY(day), JSON.stringify(doc), read ? WRITE : START);
      } catch (e) {
        if (read) throw e;
        // the day was there after all, and the list had not caught up: nothing is written over it
        res.status(503).json({ error: 'today could not be read, so this was not added' });
        return;
      }
      res.status(200).json({ ok: true });
      return;
    }
    if (req.method !== 'GET') { res.status(405).json({ error: 'GET or POST' }); return; }

    // The whole history, one document per day, each read from the address the list gave.
    // Reading every day there has ever been is fine while this is young and is written down
    // here as the thing to change when it is not: roll a month into one document and keep
    // the days beside it.
    const root = ROOT();
    const { blobs, whole } = await listAll(root);
    const at = {};
    // people and the exact events, counted from their names alone: no fetch, no race, no rounding
    const named = {};
    for (const b of blobs) {
      if (!b.pathname.startsWith(root)) continue;
      const rest = b.pathname.slice(root.length);
      const doc = rest.match(/^(\d{4}-\d{2}-\d{2})\.json$/);
      if (doc) { at[doc[1]] = b.url; continue; }
      const m = rest.match(/^(\d{4}-\d{2}-\d{2})\/([a-z]+)\.(\d+)\./);
      if (!m) continue;
      const [, d, ev, n] = m;
      if (!NAMED.has(ev)) continue;
      named[d] = named[d] || {};
      named[d][ev] = (named[d][ev] || 0) + Number(n);
    }
    const days = [...new Set([...Object.keys(at), ...Object.keys(named)])].sort();
    const docs = {};
    // a day whose document could not be opened counts as blank in this reading, is never
    // written, and makes the reading say its counts are a floor
    const unread = [];
    await Promise.all(days.map(async (d) => {
      const got = at[d] ? await fetchDoc(at[d]) : null;
      if (at[d] && !got) unread.push(d);
      docs[d] = got || blank(d);
    }));

    // Documents from before v65 kept a hash for each device. Every one is written back with
    // those hashes turned into a number, exactly as it was read but for that, CONVERT at a
    // time until none is left, today's included: a view landing beside today's write can be
    // lost, the loss this file already accepts for views. A read that has run CONVERT_MS
    // starts no more, a write that fails is tried again by a later read, and the answer
    // counts what is left, with any document this read could not open, as stillHashed.
    const t0 = Date.now();
    const waiting = days.filter((d) => coded(docs[d]));
    let plain = 0;
    for (let i = 0; i < waiting.length && Date.now() - t0 < CONVERT_MS; i += CONVERT) {
      await Promise.all(waiting.slice(i, i + CONVERT).map(async (d) => {
        try {
          await put(KEY(d), JSON.stringify(plainOf(docs[d])), { ...WRITE, abortSignal: AbortSignal.timeout(CONVERT_WAIT) });
          plain++;
        } catch (e) { /* a later read tries again */ }
      }));
    }
    const stillHashed = waiting.length - plain + unread.length;

    for (const d of days) {
      const e = named[d] || {};
      for (const ev of EXACT) if (e[ev]) docs[d][ev] = e[ev];
    }

    const sum = (span, k) => span.reduce((t, d) => t + (Number((docs[d] || {})[k]) || 0), 0);
    // a device is known for one day only, so people over several days are each day's added up
    const people = (span) => span.reduce((t, d) => t + (docs[d] ? visitorsOf(docs[d]) + ((named[d] || {}).people || 0) : 0), 0);
    const win = { today: since(1), week: since(7), month: since(30), year: since(365), all: days };
    const out = { counted: days.length, since: days[0] || null, windows: {} };
    // a listing cut short, or a day whose document could not be read, leaves every count here a floor
    if (!whole || unread.length) out.partial = true;
    // documents from before v65 still keeping a hash for each device, or not opened by this read
    if (stillHashed > 0) out.stillHashed = stillHashed;
    for (const [name, span] of Object.entries(win)) {
      out.windows[name] = {
        views: sum(span, 'view'),
        people: people(span),
        hours: Math.round(sum(span, 'secs') / 360) / 10,
        gifts: sum(span, 'gift'),
        planted: sum(span, 'plant'),
        seeds: sum(span, 'seed'),
        days: sum(span, 'days'),
      };
    }
    // A gift that was wrapped and not yet planted is a gift out there growing. It is a
    // floor rather than an exact number: a gift can be planted on a device that never
    // reports, and this counts what it has seen.
    out.growing = Math.max(0, out.windows.all.gifts - out.windows.all.planted);
    // Accounts are counted from the names of their records, so nothing anybody wrote is
    // read to produce this number and no account is opened to be added up. It is a
    // lifetime figure and does not belong in the windows above it.
    try {
      const acct = await list({ prefix: 'gratus/acct/', token: TOKEN });
      out.accounts = acct.blobs.filter((b) => /\/acct\/[0-9a-f]+\.json$/.test(b.pathname)).length;
      out.accountsMore = acct.hasMore === true;
    } catch (e) { out.accounts = null; }
    out.notMeasured = {
      'Who the accounts are': 'accounts are counted, and an email address is never stored, so there is nothing here anybody could be asked for',
      'Hours anything has been growing': 'time in the app is counted; time spent thinking about somebody is not',
      'Whether someone came back': 'people are counted one day at a time, by a code that changes every day, so nothing here can tell whether someone came back',
    };
    out.daily = days.slice(-30).map((d) => ({ day: d, views: (docs[d] || {}).view || 0, gifts: (docs[d] || {}).gift || 0 }));
    res.status(200).json(out);
  } catch (e) {
    res.status(500).json({ error: 'trax could not be reached', detail: String(e.message || e).slice(0, 120) });
  }
}
