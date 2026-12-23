// The same rules, with no page around them: a group order and two plans taken inside a chat.
import { FRIENDS, REELS } from './places.mjs'; import { understand } from './understand.mjs'; import { suggest } from './suggest.mjs'; import { Plan, splitByItems } from './plan.mjs'; import { face, faces } from './ui.mjs'; import { home } from './me.mjs';
const $ = (s) => document.querySelector(s), rs = (p) => '₹' + (p / 100).toLocaleString('en-IN', { minimumFractionDigits: p % 100 ? 2 : 0, maximumFractionDigits: 2 });
const MENU = { arjun: ['spicy noodles', 22000], meera: ['chilli paneer', 24000], dev: ['fried rice', 20000], me: ['dumplings', 18000] };
const TABS = [['a whatsapp group', 'takes a food order', 'Depends on what WhatsApp allows for bots in groups.'], ['an instagram group', 'reads the reel', 'Depends on Meta opening group chats to services like this.'], ['an agent, like muse', 'asks for you', 'Muse already connects to Swiggy Food, Instamart and Dineout in India. Asking friends would be new.']];
let G, run = [], cur = 0, seen = false;
const at = (s, f) => run.push(setTimeout(f, s * 1000));
const say = (w, t) => put(`<div class="m ${w === 'me' ? 'me' : ''}">${w === 'me' ? '' : face(w)}<p>${t}</p></div>`), card = (h) => put(`<div class="m sw">${h}</div>`);
function put(h) { const t = $('#thread'), old = [...t.children], y0 = old.map((c) => c.offsetTop); t.insertAdjacentHTML('beforeend', h); const n = t.lastElementChild; old.forEach((c, i) => G.fromTo(c, { y: y0[i] - c.offsetTop }, { y: 0, duration: .45, ease: 'power3.out' })); G.fromTo(n, { y: 34, opacity: 0, scale: .92 }, { y: 0, opacity: 1, scale: 1, duration: .5, ease: 'back.out(1.6)', transformOrigin: n.classList.contains('me') ? '100% 100%' : '0% 100%' }); while (t.children.length > 14) t.firstElementChild.remove(); return n; }
const tap = (n, f) => n.querySelector('.pill').addEventListener('click', (e) => { e.target.remove(); f(); }, { once: true });

const PLAY = [
  () => { // group order
    const items = {}; let box; const p = suggest(understand(REELS[2].caption));
    const draw = () => { const sum = Object.keys(items).reduce((a, w) => a + MENU[w][1], 0), off = sum >= 59900 ? 12000 : 0, n = Object.keys(items); const sh = n.length ? splitByItems(sum - off, Object.fromEntries(n.map((w) => [w, MENU[w][1]]))) : {}; const h = `<div class="ans" style="align-items:flex-start"><img src="assets/${p.img}.webp" alt=""><div><b>${p.title}</b><small>${off ? '₹120 off is on' : `₹${Math.max(0, 599 - sum / 100)} more for ₹120 off`}. Closes in 8 min</small><div class="ledger">${n.map((w) => `<div><span>${w === 'me' ? 'You' : FRIENDS[w].name}, ${MENU[w][0]}</span><i></i><span>${rs(sh[w])}</span></div>`).join('')}</div>${items.me ? '' : '<button class="pill">add my dumplings</button>'}</div></div>`; if (!box) box = card(h); else box.innerHTML = h; if (!items.me) tap(box, add); };
    const add = () => { if (items.me) return; items.me = 1; draw(); const sum = Object.keys(items).reduce((a, w) => a + MENU[w][1], 0) - 12000; at(.9, () => card(`<div class="ans"><div><b>sent. ${rs(sum)}, ${Object.keys(items).length} payments</b><small>One rider to ${home().drop}. Arjun didn’t pay for anyone.</small></div></div>`)); };
    at(.3, () => say('arjun', 'anyone ordering?')); at(1.3, () => { items.arjun = 1; draw(); }); at(2.6, () => say('meera', 'chilli paneer')); at(3, () => { items.meera = 1; draw(); }); at(4.2, () => say('dev', 'fried rice for me')); at(4.6, () => { items.dev = 1; draw(); });
  },
  () => plan(() => { put(`<div class="m pic2 me"><img src="assets/c_burger.webp" alt="Reel about burgers"></div>`); at(.8, () => say('me', 'thursday??')); }, 1.9),
  () => plan(() => { say('me', 'send my saved burger place to swiggy and ask my friends for thursday'); }, 1.5),
];
function plan(open, wait) {
  const s = suggest(understand(REELS[0].caption, 'thursday dinner')), P = new Plan({ id: 'c', need: 4, invited: Object.keys(FRIENDS), sharePaise: 0 }); let box; at(.3, open);
  const draw = () => { const v = P.groupView(), h = `<div class="ans"><img src="assets/${s.img}.webp" alt=""><div><b>${s.title}</b><small>${s.offer}, ${s.when}</small><small style="display:flex;gap:9px;align-items:center;min-height:30px">${faces(v.names)} ${v.inCount} in, ${v.need} needed</small>${P.answers.me ? '' : '<button class="pill">i’m in</button>'}</div></div>`; if (!box) box = card(h); else box.innerHTML = h; if (!P.answers.me) tap(box, () => { P.answer('me', true); draw(); end(); }); };
  const end = () => { if (P.standing().length < 4 || P.status !== 'ASKING') return; at(.9, () => { P.close(); card(`<div class="ans"><div><b>table for 4, ${s.when.toLowerCase()}</b><small>${s.extra.title} is next door with a ${s.extra.line.split('. ')[0]}. Arjun, Meera and Zoya saved it. Add it?</small></div></div>`); }); };
  at(wait, draw); ['meera', 'arjun', 'zoya'].forEach((w, i) => at(wait + 1 + i * .9, () => { P.answer(w, true); draw(); end(); }));
}
function show(i) { cur = i; run.forEach(clearTimeout); run = []; $('#thread').innerHTML = ''; [...$('#tabs').children].forEach((b, k) => { b.classList.toggle('on', k === i); b.setAttribute('aria-selected', k === i); b.tabIndex = k === i ? 0 : -1; }); $('#chatnote').textContent = TABS[i][2] + ' This one is a sample.'; PLAY[i](); }
export function startChat(gsap, ST) {
  G = gsap;
  $('#tabs').innerHTML = TABS.map(([a, b], i) => `<button type="button" role="tab" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}"><span>${a}</span><span>${b}</span></button>`).join('');
  const btns = [...$('#tabs').children];
  btns.forEach((b, i) => {
    b.addEventListener('click', () => show(i));
    b.addEventListener('keydown', (e) => {
      const d = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0;
      if (!d) return; e.preventDefault(); const n = (i + d + btns.length) % btns.length; btns[n].focus(); show(n);
    });
  });
  $('#replay')?.addEventListener('click', () => { seen = true; show(cur); });
  ST.create({ trigger: '#chat', start: 'top 60%', onEnter: () => { if (!seen) { seen = true; show(0); } } });
}
