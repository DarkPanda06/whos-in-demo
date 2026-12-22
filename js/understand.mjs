// Reads a reel caption (and anything the sender typed) and returns plain fields.
// In this demo fixed rules do it, so it works offline and never needs a key.
// In the product a language model would return the same fields. The prompt and shape are in LLM_CONTRACT.
import { PLACES } from './places.mjs';

const RULES = {
  offer: [
    [/\b(\d{1,2})\s?(?:%|percent)(?:\s?(?:off|discount))?/i, (m) => ({ type: 'percent', value: +m[1] })],
    [/\b(?:buy\s?(?:1|one)\s?get\s?(?:1|one)(?:\s?free)?|bogo|b1g1|1\s?\+\s?1)\b/i, () => ({ type: 'bogo' })],
    [/(?:flat\s)?(?:₹|rs\.?\s?)\s?(\d[\d,]*)\s?off/i, (m) => ({ type: 'flat', value: num(m[1]) })],
  ],
  day: [[/\b(mon|tues|wednes|thurs|fri|satur|sun)days?\b/i, (m) => m[1].toLowerCase() + 'day'], [/\b(tonight|today|tomorrow|this weekend)\b/i, (m) => m[1].toLowerCase()]],
  time: [[/\b(\d{1,2}(?::\d{2})?)\s?(am|pm)\b/i, (m) => `${m[1]} ${m[2].toLowerCase()}`]],
  min: [[/\b(?:above|over|min(?:imum)?(?:\sorder)?)\s?(?:₹|rs\.?)?\s?(\d[\d,]*)/i, (m) => num(m[1])]],
  people: [[/\b(\d{1,2})\s?(?:of us|people|friends|pax)\b/i, (m) => +m[1]]],
};
const KIND = {
  dineout: /\b(dine[\s-]?in|table|reserv\w+|eat(?:ing)? out|dinner|lunch|brunch|buffet|rooftop|date night|sit[\s-]?down)\b/gi,
  food: /\b(deliver\w*|order(?:ing)? in|order(?:ing)?|hostel|too lazy|at home|craving|midnight|takeaway)\b/gi,
  scenes: /\b(dj|gig|concert|open mic|stand[\s-]?up|comedy|tickets?|live (?:music|set)|screening|entry|party|line-?up)\b/gi,
};
const num = (s) => +s.replace(/,/g, '');
const words = (t, re) => [...t.matchAll(re)];

function first(text, rules) { for (const [re, f] of rules) { const m = re.exec(text); if (m) return { value: f(m), start: m.index, end: m.index + m[0].length }; } return null; }
function place(text) {
  const low = text.toLowerCase();
  for (const p of Object.values(PLACES)) for (const a of [p.name.toLowerCase(), p.handle]) { const i = low.indexOf(a); if (i >= 0) return { value: p.id, name: p.name, start: i, end: i + a.length }; }
  const m = /(?:\bat|\bfrom|@)\s?([A-Z][\w'&]*(?:\s[A-Z][\w'&]*){0,3})/.exec(text) ?? /@([\w.]{3,})/.exec(text);
  return m ? { value: null, name: m[1].replace(/[._]/g, ' ').trim(), start: m.index + m[0].indexOf(m[1]), end: m.index + m[0].length } : null;
}

export function understand(caption, note = '') {
  const spans = [], out = { place: null, placeName: null, offer: null, day: null, time: null, min: null, people: null };
  const where = place(caption) ?? place(note);
  if (where) { out.place = where.value; out.placeName = where.name; if (place(caption)) spans.push({ ...where, field: 'place' }); }
  for (const k of ['offer', 'day', 'time', 'min', 'people']) {
    const inNote = first(note, RULES[k]), inCap = first(caption, RULES[k]);
    out[k] = (inNote ?? inCap)?.value ?? null; if (inCap) spans.push({ ...inCap, field: k });
  }
  // What the sender says outweighs what the reel says.
  const score = {}; for (const k in KIND) { const c = words(caption, KIND[k]); score[k] = c.length + 3 * words(note, KIND[k]).length; for (const m of c) spans.push({ start: m.index, end: m.index + m[0].length, field: 'kind' }); }
  const best = Object.keys(score).sort((a, b) => score[b] - score[a])[0];
  out.kind = score[best] ? best : (PLACES[out.place]?.usual ?? null);
  out.saidSo = words(note, KIND[out.kind] ?? /$^/g).length > 0;
  out.spans = spans.sort((a, b) => a.start - b.start).reduce((a, s) => (a.length && s.start < a.at(-1).end ? a : [...a, s]), []);
  return out;
}

export const LLM_CONTRACT = {
  prompt: 'Read this reel caption and the note sent with it. Fill the fields. Use null when the text does not say. The note outweighs the caption. Never guess a price or an offer.',
  shape: { place: 'string|null', offer: '{type: percent|bogo|flat, value}|null', day: 'string|null', time: 'string|null', min: 'number|null', people: 'number|null', kind: 'dineout|food|scenes|null' },
};
