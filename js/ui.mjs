import { FRIENDS } from './places.mjs';
export const face = (id, big = '') => `<span class="fc ${big}" style="background:${FRIENDS[id].c}33"><img src="assets/f_${FRIENDS[id].face ?? id}.webp" alt="${esc(FRIENDS[id].name)}"></span>`;
export const faces = (l) => `<span class="faces">${l.map((i) => face(i)).join('')}</span>`;
export const rs = (p) => '₹' + (p / 100).toLocaleString('en-IN', { maximumFractionDigits: 2 });
export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
