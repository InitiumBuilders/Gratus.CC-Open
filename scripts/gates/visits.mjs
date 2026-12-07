// G57 · COUNTED FOR A DAY.
//
// /trax counts people: each device that opens a page counts once a day. Until v65 a device was named by the same
// salted hash of its address every day, and every day's public file kept that name, so anyone holding the store
// could see on which days one device came back. August, 2026-12-06: "count by day only fam, keep moving".
//
// This proves the count without the tie. A device's first view of a day leaves a marker, named by the day and its
// network hashed with the secret, and one empty object that is the person. Three views from one device are one
// person, two addresses in one IPv6 /64 are one person, and another /64 is another. A day's file holds numbers and
// nothing else, no code is kept under gratus/trax/, and no address is kept anywhere in the store. The same device
// has a new name the next day, and the first view of a later day deletes the earlier markers. A week's people are
// its days' people added up.
//
// Files from before v65 are counted while they wait. The first read turns their codes into a number, says how many
// it could not write, and the next read writes those. A list that a build from before v65 starts again after a
// rollback becomes part of that number at the next view or read, and nobody is lost. A day whose file is there and
// cannot be read, or that the store's list has not caught up with, is never written over. When the store refuses a
// person's object the marker is taken away again, so the device's next view counts it, and two views landing
// together count a device once. A store that answers seven blobs at a time still has every gift counted. A marker
// the store refuses counts the view and not the person. A preview counts in its own place. The reading carries no
// address, no code, no store path and no secret.
//
// The clock is fixed at noon on made-up days, so no run crosses midnight.
//
//   node --import ./scripts/gates/lib/loader.mjs scripts/gates/visits.mjs
import path from 'node:path';
import { createHash, createHmac } from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { __MEM as MEM, __failPut, __failFetch, __hide, __delay, __page } from './lib/blob-stub.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
let fails = 0;
const say = (ok, m) => { if (!ok) fails++; console.log('  ' + (ok ? 'pass  ' : 'FAIL  ') + m); };
function res() {
  const r = { code: 0, body: null, headers: {} };
  r.setHeader = () => {}; r.status = (c) => { r.code = c; return r; };
  r.json = (b) => { r.body = b; return r; }; r.end = () => r;
  return r;
}
const call = async (h, req) => { const r = res(); await h(req, r); return r; };
const beat = (ip, ev) => ({ method: 'POST', headers: { 'x-forwarded-for': ip }, query: {}, body: { ev, n: 1 } });
const view = (ip) => beat(ip, 'view');
const gift = (ip) => beat(ip, 'gift');
const read = () => ({ method: 'GET', headers: { 'x-forwarded-for': '192.0.2.200' }, query: {} });

console.log('G57 - counted for a day');
process.env.BLOB_READ_WRITE_TOKEN = process.env.BLOB_READ_WRITE_TOKEN || 'gate-token';
const SALT = process.env.GRATUS_SALT = process.env.GRATUS_SALT || 'a-secret-that-is-not-in-the-store';
// production, so the counts land under gratus/; the part about previews takes it away and puts it back
process.env.VERCEL_ENV = 'production';
const trax = (await import(pathToFileURL(path.join(root, 'api/trax.js')).href)).default;
const { netFrom } = await import(pathToFileURL(path.join(root, 'api/_net.js')).href);

const DAY = 86400000;
const T0 = Date.UTC(2031, 2, 10, 12, 0, 0);
const realNow = Date.now;
const on = (k) => { Date.now = () => T0 + k * DAY; };
const dayAt = (k) => new Date(T0 + k * DAY).toISOString().slice(0, 10);
const D0 = dayAt(0), D1 = dayAt(1), D2 = dayAt(2), D3 = dayAt(3);
const LIVE = 'gratus/', PREVIEW = 'gratus/preview/';
const KEY = (d, at = LIVE) => at + 'trax/' + d + '.json';
const docOf = (d, at = LIVE) => { const b = MEM.get(KEY(d, at)); try { return b ? JSON.parse(b) : {}; } catch (e) { return {}; } };
const markers = (d, at = LIVE) => [...MEM.keys()].filter((k) => k.startsWith(at + 'visits/' + d + '/'));
const nameOf = (k) => k.split('/').pop().replace(/\.json$/, '');
// a day's people: its empty objects, and the number its file keeps from before v65
const objects = (d, at = LIVE) => [...MEM.keys()].filter((k) => k.startsWith(at + 'trax/' + d + '/people.'));
const kept = (doc) => (Number(doc.visitors) || 0) + (doc.people && typeof doc.people === 'object' ? Object.keys(doc.people).length : Number(doc.people) || 0);
const peopleOn = (d) => objects(d).length + kept(docOf(d));
const plain = (doc) => !('people' in doc) && Object.keys(doc).length > 1 && Object.entries(doc).every(([k, v]) => (k === 'day' ? typeof v === 'string' : typeof v === 'number'));
// What a marker has to be called: the day and the network, hashed with the secret. The same hash without the secret
// is something anyone could work out for an address they know, so it must never be the name.
const net = (ip) => netFrom({ headers: { 'x-forwarded-for': ip } });
const keyed = (d, ip) => createHmac('sha256', SALT).update('visit\u{b7}' + d + '\u{b7}' + net(ip)).digest('hex').slice(0, 32);
const unkeyed = (d, ip) => createHash('sha256').update('visit\u{b7}' + d + '\u{b7}' + net(ip)).digest('hex').slice(0, 32);
const hasMarker = (d, ip) => markers(d).map(nameOf).includes(keyed(d, ip));

// the devices: documentation addresses, never anybody's
const A = '203.0.113.7';
const B1 = '2001:db8:1:2::10', B2 = '2001:db8:1:2:ffff::99';   // one /64
const C = '2001:db8:1:3::10';                                   // the next /64
const D = '198.51.100.20', E = '198.51.100.21', F = '198.51.100.22';
const G = '198.51.100.23', H = '198.51.100.24', I = '198.51.100.25';
const ADDRESSES = [A, B1, B2, C, D, E, F, G, H, I, '2001:db8:1:2', '2001:db8:1:3'];
const addressKept = () => [...MEM.entries()].some(([k, v]) => ADDRESSES.some((a) => k.includes(a) || String(v).includes(a)));
const codeKept = () => [...MEM.entries()].some(([k, v]) => /^gratus\/(preview\/)?trax\//.test(k) && (/[0-9a-f]{12,}/.test(k) || /[0-9a-f]{12,}/.test(String(v))));
const leaks = (s) => ADDRESSES.some((a) => s.includes(a)) || s.includes(SALT) || /gratus\/|memory:|[0-9a-f]{32}/.test(s);

on(0);
const r0 = await call(trax, beat(A, 'people'));
say(r0.code === 400 && MEM.size === 0, 'a beat cannot count a person: only a device\'s first view of the day does  (' + r0.code + ')');

// day 0: one device opens three pages, two addresses in one /64 open one each, another /64 opens one
for (let i = 0; i < 3; i++) await call(trax, view(A));
const d0a = docOf(D0);
say(d0a.view === 3 && objects(D0).length === 1 && peopleOn(D0) === 1, 'three views from one device are one person that day  (views ' + d0a.view + ', people ' + peopleOn(D0) + ')');
await call(trax, view(B1)); await call(trax, view(B2)); await call(trax, view(C));
const d0 = docOf(D0);
say(d0.view === 6 && peopleOn(D0) === 3, 'two addresses in one /64 are one person, and another /64 is another  (people ' + peopleOn(D0) + ')');
say(plain(d0), 'the day\'s file holds numbers and nothing else  (' + JSON.stringify(d0).slice(0, 140) + ')');
say(objects(D0).every((k) => MEM.get(k) === '{}'), 'each person is an empty object  (' + objects(D0).length + ')');
say(!codeKept(), 'no code is kept anywhere under gratus/trax/');
say(!addressKept(), 'no address is kept anywhere in the store');
const names0 = markers(D0).map(nameOf).sort();
const want0 = [keyed(D0, A), keyed(D0, B1), keyed(D0, C)].sort();
say(names0.length === 3 && names0.join() === want0.join(), 'the day keeps one marker for each person, named by the day and the network hashed with the secret  (' + names0.length + ')');
say(![A, B1, C].some((ip) => names0.includes(unkeyed(D0, ip))), 'and never by the same hash without the secret');

// day 1: the same devices come back, and one more
on(1);
await call(trax, view(A));
const names1 = markers(D1).map(nameOf);
say(names1.length === 1 && names1[0] === keyed(D1, A) && !names0.includes(names1[0]), 'the same device has a new name the next day');
say(markers(D0).length === 0, 'the first view of a later day deletes the earlier day\'s markers  (' + markers(D0).length + ' left)');
await call(trax, view(D)); await call(trax, view(B2)); await call(trax, view(C)); await call(trax, view(A));
const d1 = docOf(D1);
say(peopleOn(D1) === 4 && d1.view === 5, 'the next day counts its own people  (people ' + peopleOn(D1) + ', views ' + d1.view + ')');
const r1 = await call(trax, read());
const w1 = (r1.body && r1.body.windows) || {};
say(r1.code === 200 && (w1.today || {}).people === 4 && (w1.week || {}).people === 7, 'a week\'s people are its days\' people added up  (today ' + (w1.today || {}).people + ', week ' + (w1.week || {}).people + ')');
say(!!r1.body && r1.body.partial === undefined && r1.body.stillHashed === undefined, 'a reading that opened every day says nothing is partial and nothing is left to turn');
const nm = Object.keys((r1.body && r1.body.notMeasured) || {}).join(' · ');
say(/came back/i.test(nm), 'the reading says it cannot tell whether someone came back  (' + nm + ')');
say(!leaks(JSON.stringify(r1.body || {})), 'the reading carries no address, no code, no store path and no secret');

// files from before v65: thirty days that each kept two codes and five views
const OLD = [];
for (let i = 1; i <= 30; i++) {
  const d = dayAt(-i);
  OLD.push(d);
  MEM.set(KEY(d), JSON.stringify({ day: d, view: 5, secs: 60, gift: 0, plant: 0, seed: 0, days: 0, people: { a1b2c3d4e5f6: 1, f6e5d4c3b2a1: 1 } }));
}
// this time the store refuses to take the oldest one back
__failPut((p) => p === KEY(OLD[29]));
const r2 = await call(trax, read());
__failPut(null);
const w2 = (r2.body && r2.body.windows) || {};
// the month from day 1 holds days 1 and 0 and the 28 old days after day -29
say((w2.month || {}).people === 63 && (w2.all || {}).people === 67, 'files from before v65 are counted while they wait  (month ' + (w2.month || {}).people + ' of 63, all ' + (w2.all || {}).people + ' of 67)');
const turned = OLD.slice(0, 29).filter((d) => plain(docOf(d)) && docOf(d).visitors === 2).length;
say(turned === 29 && !plain(docOf(OLD[29])) && (r2.body || {}).stillHashed === 1, 'the first read turns every file it can into a number, and says how many are left  (' + turned + ' of 29, stillHashed ' + (r2.body || {}).stillHashed + ')');
const r2b = await call(trax, read());
const w2b = (r2b.body && r2b.body.windows) || {};
const left = OLD.filter((d) => !(plain(docOf(d)) && docOf(d).visitors === 2)).length;
say(left === 0 && (r2b.body || {}).stillHashed === undefined && !codeKept(), 'the next read turns the one that was refused, and no code is left  (' + left + ' left)');
say((w2b.month || {}).people === 63 && (w2b.all || {}).people === 67, 'and the counts are the same as before  (month ' + (w2b.month || {}).people + ', all ' + (w2b.all || {}).people + ')');
say(OLD.every((d) => docOf(d).view === 5 && docOf(d).secs === 60 && docOf(d).day === d), 'everything else they held is kept');

// the day v65 lands: today's file was written before it, with three codes
on(2);
MEM.set(KEY(D2), JSON.stringify({ day: D2, view: 7, secs: 0, gift: 0, plant: 0, seed: 0, days: 0, people: { c0ffee000001: 1, c0ffee000002: 1, c0ffee000003: 1 } }));
await call(trax, read());
const d2r = docOf(D2);
say(plain(d2r) && d2r.visitors === 3 && d2r.view === 7, 'on the day it lands, a read turns today\'s codes into a number too  (' + JSON.stringify(d2r).slice(0, 140) + ')');
await call(trax, view(E));
const d2 = docOf(D2);
say(peopleOn(D2) === 4 && d2.view === 8 && plain(d2), 'and today goes on counting from there  (people ' + peopleOn(D2) + ', views ' + d2.view + ')');
say(markers(D1).length === 0, 'and the day before\'s markers go with its first view');

// a store that answers in pages
__page(7);
for (let i = 0; i < 25; i++) await call(trax, gift(E));
const r3 = await call(trax, read());
__page(null);
const w3 = (r3.body && r3.body.windows) || {};
// every person so far: 3 on day 0, 4 on day 1, two on each of the 30 old days, 4 on day 2
say((w3.today || {}).gifts === 25 && (w3.all || {}).gifts === 25 && (w3.all || {}).people === 71 && (r3.body || {}).partial === undefined, 'a store that answers seven blobs at a time still has every gift and every person counted  (gifts ' + (w3.today || {}).gifts + ', people ' + (w3.all || {}).people + ')');

// a marker the store refuses
__failPut((p) => p.startsWith('gratus/visits/'));
const r4 = await call(trax, view(F));
__failPut(null);
const d2b = docOf(D2);
say(r4.code === 200 && d2b.view === 9 && peopleOn(D2) === 4, 'a marker the store refuses counts the view and not the person  (views ' + d2b.view + ', people ' + peopleOn(D2) + ')');
// the control for that: the same device, with the store answering, is counted
await call(trax, view(F));
say(peopleOn(D2) === 5, 'the control: with the store answering, that device is counted  (people ' + peopleOn(D2) + ')');

// day 3: a rollback to a build from before v65, which adds its view and a code of its own and keeps what it read
on(3);
await call(trax, view(A));
const older = (doc, code) => JSON.stringify({ ...doc, view: (doc.view || 0) + 1, people: { ...(doc.people || {}), [code]: 1 } });
MEM.set(KEY(D3), older(docOf(D3), 'c0ffee000004'));
await call(trax, view(B1));
const d3a = docOf(D3);
say(plain(d3a) && d3a.visitors === 1 && d3a.view === 3 && peopleOn(D3) === 3, 'after a rollback, the next view turns the old build\'s list into the number, and nobody is lost  (visitors ' + d3a.visitors + ', views ' + d3a.view + ', people ' + peopleOn(D3) + ')');
MEM.set(KEY(D3), older(docOf(D3), 'c0ffee000005'));
const r5 = await call(trax, read());
const w5 = ((r5.body && r5.body.windows) || {}).today || {};
const d3b = docOf(D3);
say(plain(d3b) && d3b.visitors === 2 && w5.people === 4 && w5.views === 4, 'and so does the next read  (visitors ' + d3b.visitors + ', people ' + w5.people + ', views ' + w5.views + ')');

// a day that is there and cannot be read: the connection drops, then the store answers with an error
const k3 = MEM.get(KEY(D3));
__failFetch((p) => (p === KEY(D3) ? 'throw' : null));
const r6 = await call(trax, view(H));
say(r6.code === 503 && MEM.get(KEY(D3)) === k3 && peopleOn(D3) === 5, 'a day whose file cannot be read is never written over: the view is turned away, and the person still counts  (' + r6.code + ', people ' + peopleOn(D3) + ')');
__failFetch((p) => (p === KEY(D3) ? 'status' : null));
const r7 = await call(trax, view(C));
__failFetch(null);
say(r7.code === 503 && MEM.get(KEY(D3)) === k3 && peopleOn(D3) === 6, 'the same when the store answers with an error  (' + r7.code + ', people ' + peopleOn(D3) + ')');
// a day the store's list has not caught up with
__hide((p) => p === KEY(D3));
const r8 = await call(trax, view(D));
__hide(null);
say(r8.code === 503 && MEM.get(KEY(D3)) === k3 && peopleOn(D3) === 7, 'a day the list has not caught up with is never written over  (' + r8.code + ', people ' + peopleOn(D3) + ')');
const r9 = await call(trax, view(D));
say(r9.code === 200 && docOf(D3).view === 5 && peopleOn(D3) === 7, 'the control: with the store answering, the next view is added and the device is not counted twice  (views ' + docOf(D3).view + ', people ' + peopleOn(D3) + ')');

// the store refuses the person's object
__failPut((p) => p.includes('/people.'));
const r10 = await call(trax, view(I));
__failPut(null);
say(r10.code === 200 && peopleOn(D3) === 7 && !hasMarker(D3, I), 'when the store refuses the person\'s object, the marker is taken away again  (people ' + peopleOn(D3) + ', marker ' + (hasMarker(D3, I) ? 'kept' : 'gone') + ')');
await call(trax, view(I));
say(peopleOn(D3) === 8 && hasMarker(D3, I), 'so the device\'s next view counts it  (people ' + peopleOn(D3) + ')');

// two views from one device at once, each store call a little slow, as a real round trip is
__delay(() => 20);
await Promise.all([call(trax, view(G)), call(trax, view(G))]);
__delay(null);
say(peopleOn(D3) === 9 && hasMarker(D3, G) && objects(D3).length === 7, 'two views landing together count a device once  (people ' + peopleOn(D3) + ')');

// a reading that cannot open one day
const k2 = MEM.get(KEY(D2));
__failFetch((p) => (p === KEY(D2) ? 'status' : null));
const r11 = await call(trax, read());
__failFetch(null);
say((r11.body || {}).partial === true && (r11.body || {}).stillHashed === 1 && MEM.get(KEY(D2)) === k2, 'a reading that cannot open a day says its counts are a floor, counts that day as not yet turned, and writes nothing over it  (partial ' + (r11.body || {}).partial + ', stillHashed ' + (r11.body || {}).stillHashed + ')');
const r12 = await call(trax, read());
say((r12.body || {}).partial === undefined && (r12.body || {}).stillHashed === undefined, 'the control: a reading that opens every day says neither');
say(!leaks(JSON.stringify(r11.body || {})) && !leaks(JSON.stringify(r12.body || {})), 'neither reading carries an address, a code, a store path or the secret');
say(!addressKept() && !codeKept(), 'still no address in the store and no code under gratus/trax/');

// a preview: the same code, without VERCEL_ENV set to production
const live = () => JSON.stringify([...MEM.entries()].filter(([k]) => k.startsWith(LIVE) && !k.startsWith(PREVIEW)).sort());
const liveBefore = live();
delete process.env.VERCEL_ENV;
await call(trax, view(E)); await call(trax, gift(E));
const r13 = await call(trax, read());
process.env.VERCEL_ENV = 'production';
const wp = ((r13.body && r13.body.windows) || {}).today || {};
say(live() === liveBefore, 'a preview adds nothing to the live counts and leaves no live marker');
say(docOf(D3, PREVIEW).view === 1 && markers(D3, PREVIEW).length === 1 && objects(D3, PREVIEW).length === 1, 'it counts in its own place, under gratus/preview/');
say(wp.views === 1 && wp.gifts === 1 && wp.people === 1, 'and reads only its own counts  (views ' + wp.views + ', gifts ' + wp.gifts + ', people ' + wp.people + ')');
say(!addressKept() && !codeKept(), 'and keeps no address and no code either');

Date.now = realNow;
console.log('G57 counted for a day: ' + (fails ? 'FAIL · ' + fails : 'PASS'));
process.exit(fails ? 1 : 0);
