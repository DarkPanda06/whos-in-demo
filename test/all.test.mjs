import test from 'node:test'; import assert from 'node:assert/strict';
import { understand } from '../js/understand.mjs'; import { suggest } from '../js/suggest.mjs'; import { REELS } from '../js/places.mjs'; import { Plan, splitByItems } from '../js/plan.mjs';
const [E, M, W] = REELS.map((r) => r.caption);
test('dine-in reel gives the Thursday table and the club next door', () => { const s = suggest(understand(E, 'thursday dinner?')); assert.equal(s.service, 'Dineout'); assert.equal(s.offer, '30% off'); assert.equal(s.when, 'Thursday, 7:30 pm'); assert.equal(s.extra.id, 'low'); assert.equal(s.extra.saves.length, 3); });
test('same reel, note says order in: the delivery offer, not the dine-in one', () => { const s = suggest(understand(E, 'too lazy, order in')); assert.equal(s.service, 'Food'); assert.equal(s.offer, '20% off'); assert.equal(s.total, 60000); });
test('gig reel gives tickets and dinner nearby', () => { const s = suggest(understand(M)); assert.equal(s.service, 'Scenes'); assert.equal(s.share, 49900); assert.equal(s.extra.id, 'fold'); });
test('delivery reel gives a group order', () => { const u = understand(W), s = suggest(u); assert.equal(s.service, 'Food'); assert.deepEqual(u.offer, { type: 'flat', value: 120 }); assert.equal(u.min, 599); assert.equal(u.time, '2 am'); });
for (const [t, want] of [['Bogo burgers on delivery this Sunday from Bun Theory', { kind: 'food', placeName: 'Bun Theory', day: 'sunday' }], ['Sunday brunch buffet at The Glass House, 25% off', { kind: 'dineout', placeName: 'The Glass House', day: 'sunday' }], ['Techno night with a 3 hour DJ set. Entry ₹600. @warehouse.nine', { kind: 'scenes', placeName: 'warehouse nine' }], ['look at this dog', { kind: null, placeName: null, offer: null }]])
  test('new caption: ' + t, () => { const u = understand(t); for (const k in want) assert.deepEqual(u[k], want[k], k); });
test('unknown place never gets an invented offer', () => { const s = suggest(understand('Pasta at Casa Mia tonight, table for 4 people')); assert.equal(s.known, false); assert.equal(s.offer, null); });
test('marked words sit where the caption says they do', () => { for (const c of [E, M, W]) for (const s of understand(c).spans) assert.ok(c.slice(s.start, s.end).trim().length > 1); });
test('chat order split adds up', () => { const s = splitByItems(72000, { a: 22000, b: 24000, c: 20000, d: 18000 }); assert.equal(Object.values(s).reduce((x, y) => x + y), 72000); });
test('silence counts as out, and a missing share releases everyone', () => { const p = new Plan({ id: 'x', need: 2, invited: ['a', 'b', 'c'], sharePaise: 39900 }); p.answer('a', true); p.answer('b', true); assert.equal(p.close(), 'HOLDING'); p.hold('a'); assert.equal(p.settle(), 'RELEASED'); assert.equal(p.takenPaise, 0); });
import { tidy, cityName, spot, ME, home } from '../js/me.mjs';
test('typed names and cities are tidied, and the story uses them', () => { assert.equal(tidy('  riya   sen ', 14), 'Riya Sen'); assert.equal(cityName('bangalore'), 'Bengaluru'); assert.equal(cityName('sonipat'), 'Sonipat'); ME.city = 'Pune'; ME.home = 'pg'; assert.equal(spot(), 'Koregaon Park, Pune'); assert.equal(home().drop, 'your PG door'); ME.city = 'Sonipat'; assert.equal(spot(), 'Sonipat'); });
import { readFileSync, existsSync } from 'node:fs';
const read = (f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
test('numbers in the text files come from the code', () => {
  const t = read('llms-full.txt') + read('agents.txt'), d = suggest(understand(E, 'thursday')), n = suggest(understand(M)), o = suggest(understand(W));
  assert.equal(d.extra.price / 100, 399); assert.equal(n.share / 100, 499); assert.equal(o.total / 400, 180); for (const x of ['₹399', '₹1,596', '₹499', '₹180', '₹720']) assert.ok(t.includes(x), x);
});
test('every page the text files link to exists', () => { for (const f of ['llms.txt', 'llms-full.txt', 'agents.txt', 'sitemap.xml', 'robots.txt']) for (const [, p] of read(f).matchAll(/whos-in-demo\/([\w./-]+\.\w+)/g)) assert.ok(existsSync(new URL('../' + p, import.meta.url)), f + ' > ' + p); });
