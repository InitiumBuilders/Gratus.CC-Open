// G-II · INTEGRITY. What a stranger with nothing but a slug can do.
//
// Everything below was possible on the live site before this gate was written, and each
// line is the thing itself rather than the shape of the source that does it. The handlers
// are called directly with the store held in memory and Giveth answered by a stub, so the
// gate needs no deployment, no token and no network.
//
//   the claim    one POST made anyone the steward of any project. They then read every
//                seed written to it, including the words whose authors had held them
//                back, and answered in the project's own voice. Now a key is only given
//                to somebody who can edit what the project says about itself on Giveth.
//   the confirm  wrote whatever number the caller sent into a document whose whole point
//                is that a real gift happened. Now the author proves the seed is theirs
//                and the number is read from Giveth rather than accepted from a browser.
//   the caps     seed 501 deleted seed 1, silently, in a garden where nothing decays.
//   the keys     travelled in query strings, which are written to every log they pass.
//
// Run me through the loader so @vercel/blob is the in-memory stub:
//   node --import ./scripts/gates/lib/loader.mjs scripts/gates/integrity.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { __MEM as MEM, __giveth } from './lib/blob-stub.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const rd = (p) => fs.readFileSync(path.join(root, p), 'utf8');
let fails = 0;
const say = (ok, msg) => { if (!ok) fails++; console.log('  ' + (ok ? 'pass  ' : 'FAIL  ') + msg); };

function res() {
  const r = { code: 0, body: null, headers: {} };
  r.setHeader = (k, v) => { r.headers[k] = v; };
  r.status = (c) => { r.code = c; return r; };
  r.json = (b) => { r.body = b; return r; };
  r.end = () => r;
  return r;
}
const post = (body, ip) => ({ method: 'POST', headers: ip ? { 'x-forwarded-for': ip } : {}, query: {}, body });
const get = (query) => ({ method: 'GET', headers: {}, query });
const call = async (h, req) => { const r = res(); await h(req, r); return r; };
const store = (needle) => [...MEM.entries()].filter(([k]) => k.includes(needle)).map(([k, v]) => k + ' ' + v).join('\n');

console.log('G-II - integrity');
process.env.BLOB_READ_WRITE_TOKEN = process.env.BLOB_READ_WRITE_TOKEN || 'gate-token';

let trace, goals, vibes;
try {
  trace = (await import(path.join(root, 'api/trace.js'))).default;
  goals = (await import(path.join(root, 'api/goals.js'))).default;
  vibes = (await import(path.join(root, 'api/vibes.js'))).default;
} catch (e) {
  console.log('  could not load a handler: ' + String(e.message).slice(0, 160));
  console.log('G-II integrity: FAIL - nothing was tested');
  process.exit(1);
}

// Giveth's voice for this run. description is what a claim is proved against; the one
// donation is what a confirm is allowed to write.
let DESCRIPTION = 'We plant trees.';
const DONATION = { transactionId: '0xabc123', amount: 5, currency: 'USDC', valueUsd: 5.02, createdAt: '2026-09-01T00:00:00.000Z' };
let reached = 0;
__giveth((sent) => {
  reached++;
  const q = String(sent.query || '');
  if (q.includes('projectBySlug')) return { data: { projectBySlug: { id: '77', title: 'Tree Project', slug: 'tree', description: DESCRIPTION, descriptionSummary: '' } } };
  if (q.includes('donationsByProjectId')) return { data: { donationsByProjectId: { donations: [DONATION] } } };
  return { data: {} };
});

// the store has to be the stub, or every refusal below is a crash wearing a suit
{
  const probe = await call(trace, post({ act: 'plant', project: 'stub-probe', message: 'a word' }, '10.0.0.1'));
  if (probe.code !== 200) {
    console.log('  the in-memory store is not wired (a plant answered ' + probe.code + ')');
    console.log('  run me with:  node --import ./scripts/gates/lib/loader.mjs scripts/gates/integrity.mjs');
    console.log('G-II integrity: FAIL - without the store every answer below is an accident');
    process.exit(1);
  }
}

// ── 1 · the claim ──
const SLUG = 'gate-claim-' + Math.random().toString(36).slice(2, 8);
const c1 = await call(trace, post({ act: 'claim', project: SLUG }, '10.0.0.2'));
say(c1.code === 200 && !c1.body.key && !!c1.body.code, 'a claim hands back a code to prove, never a key  (got ' + c1.code + ')');
say(!store(SLUG).includes('"claim":{'), 'no steward was written by asking');

const guessKey = 'not-the-key';
const readGuess = await call(trace, post({ act: 'read', project: SLUG, key: guessKey }, '10.0.0.2'));
say(!readGuess.body.steward, 'a guessed key does not read as the project');

const c2 = await call(trace, post({ act: 'claim-prove', project: SLUG, secret: 'made-up' }, '10.0.0.2'));
say(c2.code === 403 && !c2.body.key, 'a proof with the wrong secret is refused  (got ' + c2.code + ')');

const c3 = await call(trace, post({ act: 'claim-prove', project: SLUG, secret: c1.body.secret }, '10.0.0.2'));
say(c3.code === 409 && !c3.body.key, 'the right secret is still refused while the code is not on the page  (got ' + c3.code + ')');

// somebody watching the description and copying the code out of it gains nothing
DESCRIPTION = 'We plant trees. ' + c1.body.code;
const c4 = await call(trace, post({ act: 'claim-prove', project: SLUG, secret: 'made-up' }, '10.9.9.9'));
say(c4.code === 403 && !c4.body.key, 'reading the code off the page is not enough to claim  (got ' + c4.code + ')');

const c5 = await call(trace, post({ act: 'claim-prove', project: SLUG, secret: c1.body.secret }, '10.0.0.2'));
say(c5.code === 200 && !!c5.body.key, 'the code on the project page finishes the claim  (got ' + c5.code + ')');
const STEWARD = c5.body.key;

const c6 = await call(trace, post({ act: 'claim', project: SLUG }, '10.0.0.3'));
say(c6.code === 409, 'a claimed project cannot be claimed again  (got ' + c6.code + ')');

// ── 2 · the words a donor held back ──
const held = await call(trace, post({ act: 'plant', project: SLUG, message: 'the private reason I gave', name: 'a donor' }, '10.0.0.4'));
const SEED = held.body.seed.id;
const MINE = held.body.mine;
const openRead = await call(trace, get({ project: SLUG }));
say(!JSON.stringify(openRead.body).includes('the private reason'), 'an open read carries no unpublished words');
const strangerRead = await call(trace, post({ act: 'read', project: SLUG, key: 'still-not-the-key' }, '10.0.0.5'));
say(!JSON.stringify(strangerRead.body).includes('the private reason'), 'a stranger with a key that is wrong reads nothing either');
const stewardRead = await call(trace, post({ act: 'read', project: SLUG, key: STEWARD }, '10.0.0.2'));
say(JSON.stringify(stewardRead.body).includes('the private reason'), 'the proved steward does read it');

// ── 3 · the money ──
const forged = await call(trace, post({ act: 'confirm', project: SLUG, seed: SEED, amount: '1000000', currency: 'USD', usd: 1000000, tx: '0xabc123' }, '10.0.0.6'));
say(forged.code === 403, 'a confirm without the author key is refused  (got ' + forged.code + ')');
say(!store(SLUG).includes('1000000'), 'the forged amount was not written');

const wrongTx = await call(trace, post({ act: 'confirm', project: SLUG, seed: SEED, tx: '0xnotagift', key: MINE }, '10.0.0.4'));
say(wrongTx.code === 200 && wrongTx.body.confirmed === false, 'a transaction Giveth does not have confirms nothing  (got ' + wrongTx.code + ')');

const real = await call(trace, post({ act: 'confirm', project: SLUG, seed: SEED, amount: '1000000', usd: 1000000, tx: '0xabc123', key: MINE }, '10.0.0.4'));
say(real.code === 200 && real.body.confirmed === true, 'the author confirms a real gift  (got ' + real.code + ')');
say(real.body.seed.confirmed && Number(real.body.seed.confirmed.usd) === 5.02, 'the amount written is the one Giveth holds, not the one sent  (' + JSON.stringify(real.body.seed.confirmed && real.body.seed.confirmed.usd) + ')');
say(!store(SLUG).includes('1000000'), 'the amount the caller sent never reached the document');

// a confirm cannot be written while Giveth is unreachable
const HAD = reached;
__giveth(null);
const blind = await call(trace, post({ act: 'confirm', project: SLUG, seed: SEED, tx: '0xdeadbeef', key: MINE }, '10.0.0.4'));
say(blind.code === 503, 'with Giveth unreachable a confirm writes nothing  (got ' + blind.code + ')');
say(!store(SLUG).includes('0xdeadbeef'), 'and the unverified transaction is not in the document');
__giveth((sent) => {
  reached++;
  const q = String(sent.query || '');
  if (q.includes('projectBySlug')) return { data: { projectBySlug: { id: '77', title: 'Tree Project', slug: 'tree', description: DESCRIPTION, descriptionSummary: '' } } };
  if (q.includes('donationsByProjectId')) return { data: { donationsByProjectId: { donations: [DONATION] } } };
  return { data: {} };
});
say(reached > 0 && HAD > 0, 'Giveth was actually asked  (' + HAD + ' calls before the blind test)');

// ── 4 · one caller cannot spend everybody's allowance ──
const RS = 'gate-rate-' + Math.random().toString(36).slice(2, 8);
let refusedAt = 0;
for (let i = 0; i < 20 && !refusedAt; i++) {
  const r = await call(trace, post({ act: 'plant', project: RS, message: 'seed number ' + i, name: 'one person' }, '10.1.1.1'));
  if (r.code === 429) refusedAt = i;
}
say(refusedAt > 0 && refusedAt < 20, 'one caller is stopped before the day is  (at ' + refusedAt + ')');
const other = await call(trace, post({ act: 'plant', project: RS, message: 'someone else entirely', name: 'another' }, '10.2.2.2'));
say(other.code === 200, 'and the next person can still plant  (got ' + other.code + ')');

// ── 5 · nothing anyone wrote is deleted to make room ──
const OS = 'gate-full-' + Math.random().toString(36).slice(2, 8);
const many = [];
for (let i = 0; i < 500; i++) {
  many.push({ id: 'old' + i, project: OS, title: 't', message: i === 0 ? 'THE VERY FIRST WORDS' : 'seed ' + i, name: 'n', emoji: '🌱', bloom: '🌻', tx: null, confirmed: null, first: i === 0, public: false, mine: 'x', at: new Date(Date.now() - (500 - i) * 3600000).toISOString(), status: 'dormant', water: null, thread: [] });
}
MEM.set('gratus/trace/' + OS + '.json', JSON.stringify({ claim: null, seeds: many }));
const over = await call(trace, post({ act: 'plant', project: OS, message: 'the five hundred and first', name: 'last' }, '10.3.3.3'));
say(over.code === 200, 'the five hundred and first seed is accepted  (got ' + over.code + ')');
const live = MEM.get('gratus/trace/' + OS + '.json') || '';
say(!live.includes('THE VERY FIRST WORDS'), 'the live document rolled over');
say(store(OS).includes('THE VERY FIRST WORDS'), 'and the first words are still in the store, on a page of their own');

// the same for the public stream
const gmany = [];
for (let i = 0; i < 500; i++) gmany.push({ id: 'g' + i, text: i === 0 ? 'THE FIRST THING ANYONE GREW TOWARD' : 'goal ' + i, name: 'n', emoji: '🌱', at: new Date(Date.now() - (500 - i) * 3600000).toISOString() });
MEM.set('gratus/goals/feed.json', JSON.stringify({ goals: gmany }));
const gover = await call(goals, post({ text: 'one more', name: 'last' }, '10.4.4.4'));
say(gover.code === 200, 'the stream takes the five hundred and first line  (got ' + gover.code + ')');
say(!(MEM.get('gratus/goals/feed.json') || '').includes('THE FIRST THING ANYONE GREW'), 'the live feed rolled over');
say(store('gratus/goals/').includes('THE FIRST THING ANYONE GREW'), 'and the first line is still in the store');

// ── 6 · rooms cannot be minted all day ──
let madeRefused = 0;
for (let i = 0; i < 12 && !madeRefused; i++) {
  const r = await call(vibes, post({ act: 'make', name: 'room ' + i }, '10.5.5.5'));
  if (r.code === 429) madeRefused = i;
}
say(madeRefused > 0 && madeRefused < 12, 'one caller stops being able to open rooms  (at ' + madeRefused + ')');

// ── 7 · what the source must not do ──
const traceSrc = rd('api/trace.js');
say(!/req\.query\.(key|secret|ids)/.test(traceSrc), 'no key, secret or seed id is read out of a query string');
const anyQueryKey = ['api/trace.js', 'api/vibes.js', 'api/voice.js', 'api/goals.js']
  .filter((f) => /req\.query\.(key|secret|keeper|mine)/.test(rd(f)));
say(!anyQueryKey.length, 'no handler takes a secret in a URL' + (anyQueryKey.length ? ' (' + anyQueryKey.join(', ') + ')' : ''));

const sw = rd('sw.js');
say(/pathname\.startsWith\('\/api\//.test(sw), 'the service worker leaves the API alone');

const voiceSrc = rd('api/voice.js');
say(/process\.env\.GRATUS_SALT/.test(voiceSrc), 'the voice counters are salted from the environment');
say(!/gratus-voice'\)/.test(voiceSrc), 'and not from a constant written in a public file');
const saltless = ['api/trace.js', 'api/goals.js', 'api/vibes.js', 'api/voice.js'].filter((f) => /whoOf/.test(rd(f)) && !/GRATUS_SALT/.test(rd(f)));
say(!saltless.length, 'every counter that hashes a caller uses the secret salt' + (saltless.length ? ' (' + saltless.join(', ') + ')' : ''));

say(/&#39;/.test(rd('assets/js/ui.js')), 'esc escapes the single quote as well as the double');

const vj = JSON.parse(rd('vercel.json'));
const all = (vj.headers || []).find((h) => h.source === '/(.*)');
const csp = ((all && all.headers) || []).find((h) => h.key === 'Content-Security-Policy');
say(!!csp, 'there is a content policy');
say(!!csp && /script-src 'self'(;|$)/.test(csp.value), "and scripts come from this origin only");
say(!!csp && /object-src 'none'/.test(csp.value) && /base-uri 'self'/.test(csp.value), 'and the old escapes are closed');
// Every page in the tree, not a list written once. Two pages added later carried their
// scripts inside them and the browser refused to run either, live, because this list did
// not know about them.
const pages = fs.readdirSync(root).filter((f) => f.endsWith('.html'))
  .concat(fs.existsSync(path.join(root, 'guides')) ? fs.readdirSync(path.join(root, 'guides')).map((f) => 'guides/' + f).filter((f) => f.endsWith('.html')) : []);
const inline = pages.filter((f) => /<script(?![^>]*\bsrc=)[^>]*>[\s\S]*?\S/.test(rd(f)));
say(!inline.length, pages.length + ' pages, none carrying an inline script' + (inline.length ? ' (' + inline.join(', ') + ')' : ''));

// ── 8 · a project that does not exist, and a slug in the wrong case ──
// Giveth's real words for both, copied from the live API on 2026-09-19:
//   {"errors":[{"message":"Project not found."}],"data":null}
// It is case sensitive, and fifty of fifty projects sampled from its own list carry a
// capital, so a handler that lower cases a slug before asking can never find anything.
__giveth((sent) => {
  const vars = sent.variables || {};
  if (vars.slug && vars.slug !== 'Tree-Project') return { errors: [{ message: 'Project not found.' }], data: null };
  const q = String(sent.query || '');
  if (q.includes('projectBySlug')) return { data: { projectBySlug: { id: '77', title: 'Tree Project', slug: 'Tree-Project', description: 'nothing here yet', descriptionSummary: '' } } };
  return { data: { donationsByProjectId: { donations: [] } } };
});
const missing = await call(trace, post({ act: 'claim', project: 'no-such-project-at-all' }, '10.7.7.1'));
say(missing.code === 404, 'a project Giveth does not have is a 404 and not an outage  (got ' + missing.code + ')');
say(!/unreachable|could not be reached/i.test(String(missing.body && missing.body.error)), 'and the person is told the truth about it  (' + String(missing.body && missing.body.error).slice(0, 60) + ')');

const cased = await call(trace, post({ act: 'claim', project: 'Tree-Project' }, '10.7.7.2'));
say(cased.code === 200 && !!cased.body.code, 'a slug is carried to Giveth in the case it was written in  (got ' + cased.code + ')');
const flattened = await call(trace, post({ act: 'claim', project: 'tree-project' }, '10.7.7.3'));
say(flattened.code === 404, 'and the lower cased spelling is the one Giveth refuses  (got ' + flattened.code + ')');

// ── 8 · every daily limit counts a network, under a name that lasts one day ──
// A phone on IPv6 holds a whole /64 and can take a new address in it for every call, so a limit counted by address
// let one phone past it. These limits count the network now. Each has a control: a second /64 is let in.
const v6 = (net, i) => '2001:db8:' + net + '::' + i.toString(16);
const lines6 = [];
for (let i = 1; i <= 9; i++) lines6.push((await call(goals, post({ text: 'a line from one phone ' + i, name: 'one phone' }, v6('3:3', i)))).code);
const linesOther = await call(goals, post({ text: 'a line from a second network', name: 'another' }, v6('3:4', 1)));
say(lines6.slice(0, 8).every((c) => c === 200) && lines6[8] === 429 && linesOther.code === 200,
  'goals: eight lines from eight addresses in one /64, the ninth refused, another /64 let in  (' + lines6.join(' ') + ', ' + linesOther.code + ')');
const P6 = 'gate-six-' + Math.random().toString(36).slice(2, 8);
const seeds6 = [];
for (let i = 1; i <= 13; i++) seeds6.push((await call(trace, post({ act: 'plant', project: P6, message: 'seed ' + i, name: 'one phone' }, v6('3:5', i)))).code);
const seedsOther = await call(trace, post({ act: 'plant', project: P6, message: 'a seed from a second network', name: 'another' }, v6('3:6', 1)));
say(seeds6.slice(0, 12).every((c) => c === 200) && seeds6[12] === 429 && seedsOther.code === 200,
  'seeds: twelve from twelve addresses in one /64, the thirteenth refused, another /64 let in  (' + seeds6[12] + ', ' + seedsOther.code + ')');
// voice: the day's document names each network by the day, and the first call deletes every earlier day's document
MEM.set('gratus/voice/2026-01-01.json', JSON.stringify({ total: 3, who: { '0123456789abcdef': 3 } }));
process.env.ELEVENLABS_API_KEY = process.env.ELEVENLABS_API_KEY || 'a-gate-value-not-a-key';
const voice = (await import(path.join(root, 'api/voice.js'))).default;
const speak = (ip) => call(voice, { method: 'POST', headers: { origin: 'https://www.gratus.cc', 'x-gratus': 'voice', 'content-type': 'audio/webm', 'x-forwarded-for': ip }, query: {}, body: Buffer.from('not really audio') });
const spoken = [];
for (let i = 1; i <= 41; i++) spoken.push((await speak(v6('3:7', i))).code);
const spokenOther = await speak(v6('3:8', 1));
say(spoken.slice(0, 40).every((c) => c === 502) && spoken[40] === 429 && spokenOther.code === 502,
  'voice: forty from forty addresses in one /64 are counted (the transcriber is out of reach here, so each ends 502), the forty-first is held back, another /64 is not  (' + spoken[40] + ', ' + spokenOther.code + ')');
const vWho = Object.keys((JSON.parse(MEM.get('gratus/voice/' + new Date().toISOString().slice(0, 10) + '.json') || '{}').who) || {});
say(!MEM.has('gratus/voice/2026-01-01.json') && vWho.length === 2 && vWho.every((k) => /^[0-9a-f]{32}$/.test(k)),
  'and the day\'s voice document holds one name for each network, while the earlier day\'s document is gone  (' + vWho.length + ' names)');

console.log('G-II integrity: ' + (fails ? 'FAIL - ' + fails : 'PASS'));
process.exit(fails ? 1 : 0);
