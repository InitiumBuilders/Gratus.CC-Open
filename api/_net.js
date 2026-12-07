// Who is calling, as far as a daily limit or the daily visit count needs to know: the network a call comes from,
// and a name for it that lasts one day. Shared by the files in api/ that count callers. Not an endpoint: Vercel serves no file in api/
// whose name starts with _.
import { createHmac } from 'node:crypto';

/** The network a caller speaks from. An IPv4 address is itself. An IPv6 address is its /64, because one home or
    one phone is handed a whole /64 and can take a new address inside it whenever it likes. */
export function netOf(raw) {
  let s = String(raw || '').trim().toLowerCase();
  const v4port = /^(\d{1,3}(?:\.\d{1,3}){3}):\d+$/.exec(s);
  if (v4port) return v4port[1];
  s = s.replace(/^\[([^\]]*)\](?::\d+)?$/, '$1');
  const zone = s.indexOf('%');
  if (zone >= 0) s = s.slice(0, zone);
  if (!s.includes(':')) return s;
  const mapped = /^::ffff:(\d{1,3}(?:\.\d{1,3}){3})$/.exec(s);
  if (mapped) return mapped[1];
  const halves = s.split('::');
  if (halves.length > 2) return s;
  const left = halves[0] ? halves[0].split(':') : [];
  const right = halves.length === 2 && halves[1] ? halves[1].split(':') : [];
  const fill = halves.length === 2 ? 8 - left.length - right.length : 0;
  if (fill < 0) return s;
  const groups = [...left, ...Array(fill).fill('0'), ...right];
  if (groups.length !== 8 || groups.some((g) => !/^[0-9a-f]{1,4}$/.test(g))) return s;
  return groups.slice(0, 4).map((g) => parseInt(g, 16).toString(16)).join(':') + '::/64';
}

/** The network a request comes from, read from the first address in x-forwarded-for. */
export const netFrom = (req) => netOf(String(req.headers['x-forwarded-for'] || req.headers['x-real-ip'] || '').split(',')[0]);

/** A caller's name in one day's count: keyed with the secret, made from what is counted, the day and the network.
    The same connection gets a new name every day, so no count ties one day to another, and a phone on IPv6 that
    takes a new address for every call is still one connection. */
export const dayName = (secret, what, day, req) => createHmac('sha256', secret).update(what + '\u00b7' + day + '\u00b7' + netFrom(req)).digest('hex').slice(0, 32);
