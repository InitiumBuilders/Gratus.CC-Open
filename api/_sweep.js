// The daily sweep of the markers and day counts kept for daily limits and the daily visit count, shared by
// api/account.js, api/paxt.js, api/signal.js, api/trax.js, api/vibes.js and api/voice.js. Not an endpoint: Vercel
// serves no file in api/ whose name starts with _.
//
// A marker is needed only on its own day. Kept longer, one network's markers would tie what it sent on different
// days together. Markers are kept under <root><day>/..., and the first calls a warm function takes on a new day
// delete every earlier day's folder. A count kept as one file a day, <root><day>.json, goes the same way: voice
// entries and sign-in tries are counted like that, as the rooms made in a day were until v65. A sweep touches
// only folders and files named like a day, so nothing else kept under its root can go.
//
// The day folders are listed folded, so today's markers, which can be many thousands, are never listed one by
// one. An earlier day is deleted a page at a time. One call does at most BUDGET lists, so no single request waits
// on a long sweep; when the budget runs out, the next call on the same function goes on where this one stopped,
// and the sweep counts as done for the day only once every earlier folder is empty. A store that cannot be read
// or written is tried again by the next call.
import { list, del } from '@vercel/blob';

const BUDGET = 8;
const DAY_FILE = /^\d{4}-\d{2}-\d{2}\.json$/;   // <root><day>.json
const DAY_DIR = /^\d{4}-\d{2}-\d{2}\/$/;        // <root><day>/
const DONE = new Map();      // root -> the day its sweep finished
const RUNNING = new Set();   // roots being swept by a call on this function now

/** Delete every marker under root filed under a day before `day` (YYYY-MM-DD). Never throws. */
export async function sweepDays(root, day, token) {
  if (DONE.get(root) === day || RUNNING.has(root)) return;
  RUNNING.add(root);
  try {
    let lists = 0;
    const old = [];
    const files = [];
    let cursor;
    do {
      const r = await list({ prefix: root, mode: 'folded', token, cursor, limit: 1000 });
      lists++;
      for (const f of r.folders || []) { const name = f.slice(root.length); if (DAY_DIR.test(name) && name.slice(0, 10) < day) old.push(f); }
      for (const b of r.blobs || []) { const name = b.pathname.slice(root.length); if (DAY_FILE.test(name) && name.slice(0, 10) < day) files.push(b.url); }
      cursor = r.hasMore ? r.cursor : undefined;
    } while (cursor && lists < BUDGET);
    if (cursor) return;
    for (let i = 0; i < files.length; i += 1000) await del(files.slice(i, i + 1000), { token });
    for (const folder of old) {
      for (;;) {
        if (lists >= BUDGET) return;
        const r = await list({ prefix: folder, token, limit: 1000 });
        lists++;
        if (!r.blobs.length) break;
        await del(r.blobs.map((b) => b.url), { token });
        if (!r.hasMore) break;
      }
    }
    DONE.set(root, day);
  } catch (e) {
    /* the next call tries again */
  } finally {
    RUNNING.delete(root);
  }
}
