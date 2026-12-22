// One reel, drawn the same way on the pick screen and full size on the phone. All sizes follow its width.
import { esc } from './ui.mjs'; import { spot } from './me.mjs';
const I = { heart: '<path d="M12 20.300S3.300 15 3.300 8.900A4.700 4.700 0 0 1 12 6.500a4.700 4.700 0 0 1 8.700 2.400C20.700 15 12 20.300 12 20.300Z"/>', talk: '<path d="M20.500 12a8.500 8.500 0 1 0-3.300 6.700l3.300.9-.9-3.200a8.400 8.400 0 0 0 .9-4.400Z"/>', plane: '<path d="M21 3 10.500 13.500M21 3l-6.500 18-4-7.500L3 9.500Z"/>', cam: '<path d="M4 7.500h3.500L9 5h6l1.500 2.500H20V19H4Z"/><circle cx="12" cy="13" r="3.500"/>', save: '<path d="M6 3.500h12v17l-6-5-6 5Z"/>' };
const svg = (n) => `<svg viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;
export const LOOK = {
  ember: { toy: 'burger', a: '#ffcf5e', b: '#c8421a', big: '30% off<br>thursdays', likes: '12.4K', talks: '318' },
  mic: { toy: 'mic', a: '#ff7a55', b: '#5a0f35', big: 'open mic<br>friday', likes: '8,902', talks: '146' },
  wok: { toy: 'ramen', a: '#ffd98a', b: '#c25a08', big: '₹120 off<br>tonight', likes: '21.7K', talks: '540' },
  own: { toy: 'popcorn', a: '#9fd0ff', b: '#3a4fc0', big: '', likes: '1,204', talks: '32' },
};
export function reelView(id, caption, { live = false } = {}) {
  const l = LOOK[id], who = caption.match(/@(\w+)/)?.[1] ?? 'your_reel', text = caption.replace(/\s*@\w+/, ''), im = `<img src="assets/o_${l.toy}.webp" alt="">`;
  return `<div class="rl" style="--a:${l.a};--b:${l.b}"><div class="shot">${im.replace('<img', '<img class="far"')}${im.replace('<img', '<img class="near"')}${im.replace('<img', '<img class="star"')}</div>
  <div class="ui"><div class="rtop"><b>Reels</b>${svg('cam')}</div>${l.big ? `<p class="onv">${l.big}</p>` : ''}
  <div class="rail"><span>${svg('heart')}${l.likes}</span><span>${svg('talk')}${l.talks}</span>${live ? `<button class="share" data-a="share" aria-label="Share this reel">${svg('plane')}</button>` : `<span>${svg('plane')}</span>`}<span>${svg('save')}</span></div>
  <div class="meta"><div class="acc"><i>${im}</i><b>${esc(who)}</b><em>Follow</em></div><p class="capt">${esc(text)}</p>${spot() && id !== 'own' ? `<p class="aud">${esc(spot())}</p>` : ''}<p class="aud">♪ original audio, ${esc(who)}</p></div><div class="prog"><i></i></div></div></div>`;
}
