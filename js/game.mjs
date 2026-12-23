// The game. One scene at a time, one thing to tap at a time, and an arrow that points at it.
import { FRIENDS, PLACES, REELS } from './places.mjs'; import { understand } from './understand.mjs'; import { suggest, offerText, TOOLS } from './suggest.mjs'; import { Plan } from './plan.mjs'; import { face, faces, rs, esc } from './ui.mjs'; import { reelView } from './reel.mjs'; import { ME, LOOKS, AREA, HOME, tidy, cityName, spot, home } from './me.mjs';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], ALL = Object.keys(FRIENDS).filter((f) => f !== 'me');
const STEPS = ['pick', 'send', 'choose', 'ask', 'pay', 'go'], names = (l) => l.map((f) => FRIENDS[f].name).join(', ').replace(/, ([^,]*)$/, ' and $1');
// the three kinds of plans, and the reel that starts each one
const CASES = { dinner: { name: 'dinner out', reel: 0, toy: 'burger' }, night: { name: 'a night out', reel: 1, toy: 'mic' }, order: { name: 'order in', reel: 2, toy: 'ramen' } }, CASE_OF = ['dinner', 'night', 'order'], DONE = new Set();
const caseNow = () => S.plan.kind === 'food' ? 'order' : S.plan.kind === 'scenes' || (S.club && PLACES[S.club.id].event) ? 'night' : 'dinner';
const TOY = { ember: 'burger', low: 'disco', mic: 'mic', fold: 'gyoza', wok: 'ramen' };
const GLOW = ['#cfe6ff', '#ffe3c4', '#ffe3c4', '#e3f0ff', '#ffe0f2', '#e2f6e4', '#fc8019'];
const MAP = '<svg viewBox="0 0 900 1000" aria-hidden="true"><path d="M-10 770C150 700 230 830 380 800S640 770 910 860V1010H-10Z" fill="#a9d8f5"/><path d="M560 60 800 20 850 260 620 300Z" fill="#c5e6b5"/><rect x="60" y="430" width="150" height="120" rx="26" fill="#c5e6b5"/><g fill="#eadfce"><rect x="280" y="90" width="110" height="80" rx="10"/><rect x="100" y="150" width="120" height="130" rx="10"/><rect x="290" y="470" width="80" height="110" rx="10"/><rect x="330" y="372" width="66" height="52" rx="10"/><rect x="480" y="410" width="60" height="44" rx="10"/><rect x="560" y="430" width="120" height="80" rx="10"/><rect x="740" y="380" width="100" height="130" rx="10"/><rect x="380" y="610" width="140" height="80" rx="10"/><rect x="750" y="620" width="90" height="100" rx="10"/></g><g stroke="#fff" fill="none" stroke-linecap="round"><g stroke-width="22"><path d="M-20 350 920 330M240-20 260 780M560 320 580 790M-20 600 920 560"/></g><g stroke-width="11"><path d="M420-20 440 780M720 270 700 800M-20 220 560 210M260 450 920 440M260 700 720 690M80 340 60 730"/></g></g></svg>';
let G, el, S = {}, T = [], target = null, side = 'right', keep = () => {};
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const later = (s, f) => T.push(setTimeout(f, s * 1000)), stop = () => { T.forEach(clearTimeout); T = []; coach(null); };

export function startGame(gsap, ST, keepInView) {
  G = gsap; el = $('#scene'); keep = keepInView; $('#play').addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) ACT[b.dataset.a]?.(b.dataset.v, b); });
  $('#play').addEventListener('submit', (e) => { e.preventDefault(); if (e.target.dataset.q) return ANSWER[e.target.dataset.q]($('.line', el).value); const v = $('.note', el).value.trim() || $('.note', el).placeholder; S = { cap: v, own: true, id: 'own' }; reelInPhone(); read(); });
  gsap.ticker.add(follow); ST.create({ trigger: '#play', start: 'top 45%', once: true, onEnter: () => { if (!el.firstChild) who(); } }); paint(0);
}

/* ---------- the arrow ---------- */
function coach(t, text, where = 'right') { const c = $('#coach'); $$('.aim').forEach((x) => x.classList.remove('aim')); target = t && (typeof t === 'string' ? $(t, el) : t); if (!target) { G.killTweensOf(c); c.style.opacity = 0; return; } side = where; target.classList.add('aim'); $('p', c).textContent = text; $('#hint').textContent = `Next: ${text}`; G.fromTo(c, { opacity: 0, scale: .6 }, { opacity: 1, scale: 1, duration: .5, ease: 'back.out(2.2)', delay: .25, overwrite: true }); }
function follow(time) {
  if (!target) return; if (!target.isConnected) return coach(null); const c = $('#coach'), P = $('#play').getBoundingClientRect(), r = target.getBoundingClientRect(), p = $('p', c), w = p.offsetWidth, h = p.offsetHeight, b = calm ? 0 : Math.sin(time * 5) * 5, svg = $('svg', c), ph = $('.phone', el)?.getBoundingClientRect(); let x, y, d, hd;
  const small = innerWidth < 900, cx = r.left - P.left + r.width / 2, cy = r.top - P.top + r.height / 2;
  if (!small && side === 'right' && ph) { const gap = Math.min(92, Math.max(24, P.width - (ph.right - P.left) - w - 16)); x = Math.min(P.width - w - 12, ph.right - P.left + gap); y = Math.max(66, Math.min(P.height - h - 20, cy - h / 2 - 54)); const ax = Math.min(r.right, ph.right) - P.left - x + 4 + b, ay = cy - y, sx = -8, sy = h / 2; d = `M${sx} ${sy}Q${(sx + ax) / 2} ${sy + (ay - sy) * .1} ${ax} ${ay}`; hd = head(ax, ay, Math.atan2(ay - sy, ax - sx) + .28); }
  else if (side === 'left') { x = Math.max(8, r.left - P.left - w - 50); y = Math.max(54, Math.min(P.height - h - 20, cy - h / 2 - 6)); const ax = w + 42 + b; d = `M${w + 6} ${h / 2}L${ax} ${h / 2 + 6}`; hd = head(ax, h / 2 + 6, .1); }
  else { const wide = small && r.width > 200 && target.closest('.sheet'), mid = wide ? r.right - P.left - w / 2 - 12 : cx; x = Math.max(8, Math.min(P.width - w - 8, mid - w / 2)); y = Math.max(54, Math.min(P.height - h - 40, r.top - P.top - h - 43 + b)); const ax = (wide ? mid : cx) - x; d = `M${ax} ${h + 4}L${ax} ${h + 28}`; hd = head(ax, h + 28, Math.PI / 2); }
  c.style.left = x + 'px'; c.style.top = y + 'px'; svg.setAttribute('viewBox', '0 0 120 80'); $('.ln', c).setAttribute('d', d); $('.hd', c).setAttribute('d', hd);
}
const head = (x, y, a) => [2.6, -2.6].map((o) => `M${x} ${y}L${x + Math.cos(a + o) * 15} ${y + Math.sin(a + o) * 15}`).join('');

/* ---------- shared bits ---------- */
function paint(n) { S.step = n; $('#path').innerHTML = STEPS.map((s, i) => `<li class="${i + 1 < n ? 'did' : i + 1 === n ? 'on' : ''}"><i>${i + 1 < n ? '✓' : i + 1}</i><span>${s}</span></li>`).join(''); $('#path').style.opacity = n ? 1 : 0; G.to('.play .glow', { backgroundColor: GLOW[n], duration: .7 }); if (n) G.fromTo('#path .on i', { scale: .5 }, { scale: 1, duration: .6, ease: 'back.out(3)' }); }
function tell(big, small = '') { const g = $('.guide', el); $('h2', g).innerHTML = big; $('.sub', g).innerHTML = small; G.fromTo([$('h2', g), $('.sub', g)], { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: .5, stagger: .08, ease: 'power3.out' }); more(); }
function more() {
  const d = $('.behind', el); if (!d) return; const u = S.u; d.hidden = !u; if (!u) return;
  const intent = { dineout: 'dine out', food: 'order in', scenes: 'event' }[S.plan?.kind ?? u.kind] ?? '—';
  const fields = [['place', u.placeName ?? '—'], ['offer', offerText(u.offer) ?? 'none'], ['day', u.day ?? '—'], ['intent', intent]];
  const mcp = S.plan?.known ? [...TOOLS[S.plan.kind], ...(S.club ? [TOOLS[PLACES[S.club.id].event ? 'scenes' : 'dineout'][1]] : [])] : ['search first'];
  const layer = [['reel parser', true], ['friend map', !!S.plan?.known], ['private ask + deadline', S.step >= 4], ['multi-payer split', S.step >= 5 || (S.step >= 3 && (price() > 0 || S.plan?.kind === 'food'))]];
  $('.behind-body', d).innerHTML = `<div class="b-sec"><p class="b-lbl">extracted from reel</p><div class="b-fields">${fields.map(([k, v]) => `<span class="b-pill"><i>${k}</i><b>${esc(v)}</b></span>`).join('')}</div></div><div class="b-sec"><p class="b-lbl">Swiggy MCP tools</p><div class="b-tags">${mcp.map((x) => `<code class="b-tag mcp">${esc(x)}</code>`).join('')}</div></div><div class="b-sec"><p class="b-lbl">New multi-payer layer</p><div class="b-tags">${layer.map(([x, on]) => `<span class="b-tag new${on ? ' on' : ''}">${x}</span>`).join('')}</div></div><p class="b-note">Sample replies. Fixed rules read the reel here; a language model would in the product.</p>`;
}
function sheet(html) {
  const s = $('.sheet', el), inn = $('.in', s), h0 = s.offsetHeight; coach(null); G.killTweensOf(s); inn.innerHTML = html; s.style.height = 'auto'; const h1 = s.offsetHeight;
  G.fromTo(s, { height: h0 }, { height: h1, y: 0, duration: .55, ease: 'power4.out', onComplete: () => { s.style.height = 'auto'; } }); G.fromTo(inn.children, { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: .45, stagger: .05, ease: 'power3.out', clearProps: 'transform' });
}
function cam(x, y, k, d = 1) { const f = $('.phone', el), w = f.offsetWidth, h = f.offsetHeight; G.to($('.world', el), { x: w / 2 - x * k, y: h * (k > 2 ? .33 : .27) - y * k, scale: k, duration: d, ease: 'power3.inOut' }); }
function pin(id, who, delay = 0) { const p = PLACES[id]; if ($(`[data-pin=${id}]`, el)) return; const d = document.createElement('div'); d.className = 'pin'; d.dataset.pin = id; d.style.cssText = `left:${p.x}px;top:${p.y}px`; d.innerHTML = `<span><img class="dot" src="assets/o_${TOY[id]}.webp" alt=""><b>${p.name}</b>${who ? faces(who) : ''}</span>`; $('.world', el).append(d); G.set(d, { scale: .42 }); G.from(d.firstChild, { scale: 0, y: -60, transformOrigin: '50% 100%', duration: .8, ease: 'back.out(2)', delay }); if (who) G.from(d.querySelectorAll('.fc'), { scale: 0, stagger: .15, duration: .55, ease: 'back.out(3)', delay: delay + .45 }); }

/* ---------- 0. who is playing ---------- */
let after = null; // a plan someone tapped before telling us who they are
const quiz = (n, big, html) => { stop(); S = {}; paint(0); el.innerHTML = `<div class="pickr quiz"><p class="count">${n} of 3</p><h2>${big}</h2>${html}</div>`; G.fromTo('.quiz>*', { y: 34, opacity: 0 }, { y: 0, opacity: 1, duration: .55, stagger: .08, ease: 'power3.out', clearProps: 'transform' }); };
const line = (q, label, max, value = '') => `<form data-q="${q}"><input class="line" aria-label="${label}" placeholder="${label}" maxlength="${max}" value="${esc(value)}" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="next"><button class="big" type="submit">next</button></form>`;
function typing(ask) { const i = $('.line', el), b = $('.big', el), go = () => { const ok = !!i.value.trim(); if (b.disabled === ok) { b.disabled = !ok; coach(ok ? b : i, ok ? 'now tap next' : ask, 'top'); } }; b.disabled = !i.value.trim(); i.addEventListener('input', go); if (innerWidth >= 900) i.focus({ preventScroll: true }); later(.7, () => coach(b.disabled ? i : b, b.disabled ? ask : 'now tap next', 'top')); }
function who() { quiz(1, 'what’s your name?', `<div class="looks" role="group" aria-label="Pick a face">${Object.entries(LOOKS).map(([k, t]) => `<button type="button" data-a="look" data-v="${k}" aria-label="${t}" aria-pressed="${k === ME.face}" class="${k === ME.face ? 'on' : ''}"><img src="assets/f_${k}.webp" alt=""></button>`).join('')}</div>${line('name', 'your name', 14, ME.city ? ME.name : '')}<button class="skip" type="button" data-a="sample">skip intro · play as Riya (Pune hostel)</button><p class="tiny">Stays on this page. We don’t save it.</p>`); typing('type your name'); }
function where() { quiz(2, `hi ${esc(ME.name)}! which city are you in?`, `<div class="cities">${Object.keys(AREA).map((c) => `<button data-a="city" data-v="${c}">${c}</button>`).join('')}</div>${line('city', 'or type your city', 22)}`); $('.quiz .big', el).disabled = true; $('.line', el).addEventListener('input', (e) => { const ok = !!e.target.value.trim(); $('.quiz .big', el).disabled = !ok; if (ok) coach('.quiz .big', 'now tap next', 'top'); }); later(.8, () => coach('.cities', 'tap your city', 'top')); }
function stay() { quiz(3, 'where do you live?', `<div class="homes">${Object.entries(HOME).map(([k, h]) => `<button data-a="home" data-v="${k}"><img src="assets/h_${k}.webp" alt=""><b>${h.name}</b></button>`).join('')}</div>`); later(.8, () => coach($$('.homes button', el)[1], 'tap one', 'top')); }
const ANSWER = { name(v) { ME.name = tidy(v, 14); if (ME.name) where(); }, city(v) { ME.city = cityName(v); if (ME.city) stay(); } };
/* ---------- 0. their situation ---------- */
function situation() {
  stop(); S = {}; paint(0);
  el.innerHTML = `<div class="sit"><div class="you">${face('me', 'xl')}<h2>hi ${esc(ME.name)}</h2><p>It’s Wednesday night ${esc(home().where(ME.city))}. ${home().food} You want to do something fun with your friends.</p><button class="plain" data-a="who">change my answers</button></div><div class="sat"><p class="grp">you ask ${home().group}</p><div class="msg me" style="visibility:hidden"><p>anyone free this week?</p></div><div class="seen" style="visibility:hidden">${faces(ALL)}<span>seen by 5</span></div><h3 style="visibility:hidden">nobody replied.</h3><button class="big" data-a="pick" style="visibility:hidden">let’s fix that</button></div></div>`;
  G.fromTo('.you>*', { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: .7, stagger: .12, ease: 'power3.out' }); [['.sat .me', 1.1], ['.sat .seen', 2.1], ['.sat h3', 3.2], ['.sat .big', 3.9]].forEach(([q, t]) => later(t, () => G.fromTo($(q, el), { autoAlpha: 0, y: 26, scale: .85 }, { autoAlpha: 1, y: 0, scale: 1, duration: .5, ease: 'back.out(1.8)', clearProps: 'transform' }))); later(4.4, () => coach('.sat .big', 'tap to start', 'top'));
}
/* ---------- 1. pick a reel ---------- */
function pick() {
  stop(); S = {}; paint(1); keep();
  el.innerHTML = `<div class="pickr"><h2>${esc(ME.name)}, which reel looks fun?</h2><div class="fan">${REELS.map((r, i) => `<div class="rw"><button class="rc" data-a="reel" data-v="${i}" aria-label="${CASES[CASE_OF[i]].name} reel">${reelView(r.id, r.caption)}</button><p>${CASES[CASE_OF[i]].name}</p></div>`).join('')}</div><button class="plain" data-a="own">or type your own reel</button></div>`;
  G.from('.pickr h2', { y: 30, opacity: 0, duration: .5 }); $$('.rc', el).forEach((c, i) => G.fromTo(c, { y: 500, rotation: 0, opacity: 0 }, { y: innerWidth < 900 ? 0 : Math.abs(i - 1) * 12, rotation: innerWidth < 900 ? 0 : (i - 1) * 3, opacity: 1, duration: .9, delay: .1 + i * .09, ease: 'back.out(1.2)' })); G.from('.pickr .plain', { opacity: 0, delay: .9 }); const fan = $('.fan', el), mid = $$('.rw', el)[1]; fan.scrollLeft = mid.offsetLeft - (fan.clientWidth - mid.offsetWidth) / 2; later(1.1, () => coach($$('.rc', el)[1], 'tap any one', 'top'));
}
function reelInPhone(from) {
  el.innerHTML = `<div class="two"><div class="guide" aria-live="polite"><h2></h2><p class="sub"></p><details class="behind" hidden><summary>what swiggy is doing</summary><div class="behind-body"></div></details></div><div class="phone"><div class="map"><div class="world">${MAP}</div>${S.own ? '' : `<p class="spot">${esc(spot())}</p>`}</div><div class="reel">${reelView(S.id, S.cap, { live: !S.own })}</div><div class="sheet"><div class="in"></div></div></div><div class="gap"></div></div>`;
  const f = $('.phone', el), r = f.getBoundingClientRect(); G.set('.sheet', { y: '110%' }); if (from) G.from(f, { x: from.left + from.width / 2 - r.left - r.width / 2, y: from.top + from.height / 2 - r.top - r.height / 2, scale: from.width / r.width, duration: .75, ease: 'power3.inOut' });
}
/* ---------- 2. send it, watch it get read ---------- */
function read() {
  S.u ??= understand(S.cap); paint(2); let at = 0, h = ''; for (const s of S.u.spans) { h += esc(S.cap.slice(at, s.start)) + `<mark>${esc(S.cap.slice(s.start, s.end))}</mark>`; at = s.end; } h += esc(S.cap.slice(at));
  G.to('.reel .ui', { opacity: 0, duration: .25 }); sheet(`<p class="cap2">${h}</p>`); tell('swiggy reads the reel for you', 'It looks for the place, the offer and the day.');
  const m = $$('mark', el); G.to(m, { backgroundSize: '100% 100%', duration: .4, stagger: .3, delay: .6, ease: 'power2.inOut' });
  later(2.2 + m.length * .3, () => { const p = PLACES[S.u.place], f = $('.phone', el); if (p) { G.set($('.world', el), { scale: .6, x: -60, y: 0 }); cam(p.x, p.y, 1.8, .9); }
    G.to('.reel', { scale: p ? .15 : .8, y: p ? -f.offsetHeight * .23 : 0, borderRadius: 300, opacity: p ? 1 : 0, duration: .85, ease: 'power3.inOut', onComplete: () => { $('.reel', el)?.remove(); if (p) pin(p.id); } }); later(1.3, choose); });
}
/* ---------- 3. choose ---------- */
const opt = (a, v, img, b, t, extra = '') => `<button class="opt" type="button" data-a="${a}" data-v="${v}"><img src="assets/o_${img}.webp" alt=""><span><b>${b}</b>${t}</span>${extra}</button>`;
const caseLinks = () => `<div class="try-row"><span>or try:</span>${Object.entries(CASES).map(([, c]) => `<button type="button" data-a="reel" data-v="${c.reel}">${c.name}</button>`).join('')}</div>`;
function choose() {
  paint(3); const all = suggest(S.u); S.plan = all;
  if (!all.known) { tell(all.title ? 'swiggy doesn’t know this place yet' : 'swiggy can’t tell which place this is', 'So it won’t make up an offer.'); sheet(`<h4>${esc(all.title ?? 'which place?')}</h4><p class="zero-pill">no invented offer</p><p class="sub">${all.title ? `It would search ${all.service ?? 'Swiggy'} for it${all.offer ? ` and check if “${esc(all.offer)}” is real` : ''}.` : 'It would ask you for the name.'}</p><button class="big" type="button" data-a="pick">pick a reel instead</button><button class="plain own-retry" type="button" data-a="own">try another caption</button>${caseLinks()}`); return later(.6, () => coach('.big', 'tap here')); }
  if (all.others.length > 1) { const a = suggest(S.u, 'dineout'), b = suggest(S.u, 'food'); tell('go out, or stay in?', 'The same reel works for both. You decide.'); sheet(`<h4>${all.title}</h4>${opt('kind', 'dineout', 'burger', 'go there', `${a.offer}, thursday night`)}${opt('kind', 'food', 'shades', 'stay in', `${b.offer}, delivered tonight`)}`); return later(.7, () => coach('.opt', 'pick one', 'right')); }
  kind(all.kind);
}
function kind(k) {
  coach(null); const s = S.plan = suggest(S.u, k), x = s.extra; S.club = null; more();
  if (!x) { tell('friends make it cheaper', `${s.offer} if you order ${s.rule?.replace('on orders ', '') ?? 'together'}. One delivery to ${home().drop}.`); sheet(`<h4>${s.title}</h4><p class="off">${s.offer}</p><p class="sub">${names(s.saves)} saved this place too.</p><button class="big" data-a="ask">order with friends</button>`); G.set(`[data-pin=${s.id}]`, { zIndex: 2 }); return later(.7, () => coach('.big', 'tap to ask them')); }
  const a = PLACES[s.id], b = PLACES[x.id]; cam((a.x + b.x) / 2, (a.y + b.y) / 2 + 4, 2.3, 1); pin(x.id, x.saves, .7);
  if (s.kind === 'dineout') { tell('look who saved the club next door!', `${names(x.saves)} all want to go. They never told you.`); sheet(`<h4>add the club?</h4>${opt('club', '1', 'disco', 'yes, both', `burgers, then a DJ night. ${rs(x.price)} each`)}${opt('club', '', 'burger', 'just burgers', 'the table is free to book')}`); }
  else { tell('hungry before the show?', `There’s a dumpling place next door. ${names(x.saves)} saved it.`); sheet(`<h4>eat first?</h4>${opt('club', '1', 'gyoza', 'yes, eat first', `the table is free. show is ${rs(s.share)}`)}${opt('club', '', 'mic', 'just the show', `${rs(s.share)} each`)}`); }
  later(1.3, () => coach('.opt', 'pick one'));
}
/* ---------- 4. ask ---------- */
const price = () => (S.plan?.share ?? 0) + (S.club?.price ?? 0);
function ask(pre = []) {
  paint(4); S.sel = new Set(pre); tell('who do you want to ask?', 'You need at least 3 people, counting you.');
  sheet(`<h4>tap your friends</h4><div class="crowd faces5">${ALL.map((f) => `<button data-a="friend" data-v="${f}" aria-pressed="${S.sel.has(f)}" class="${S.sel.has(f) ? 'on' : ''}">${face(f, 'lg')}<span>${FRIENDS[f].name}</span></button>`).join('')}<button data-a="everyone" class="ev"><span class="fc lg">all</span><span>everyone</span></button></div><button class="big" data-a="send" disabled>ask them</button>`); friendUi(); later(.8, () => { if (S.sel.size < 2) coach('.crowd', 'tap the faces', innerWidth < 900 ? 'top' : 'right'); });
}
function friendUi() { const b = $('[data-a=send]', el); b.disabled = S.sel.size < 2; b.textContent = S.sel.size < 2 ? `pick ${2 - S.sel.size} more` : `ask ${S.sel.size} friends`; if (S.sel.size >= 2 && target !== b) coach(b, 'now ask them'); }
const REPLY = { meera: [true, 0], arjun: [true, 0], zoya: [true, 4], dev: null, rohan: [false, 0] };
function send() {
  const l = ALL.filter((f) => S.sel.has(f)); S.p = new Plan({ id: S.plan.id, need: 3, invited: ['me', ...l], sharePaise: price(), fixedTotalPaise: S.plan.total ?? null }); S.p.answer('me', true); tell('swiggy asks each friend alone', `They see “${esc(ME.name)} wants ${{ ember: S.plan.kind === 'food' ? 'burgers tonight' : 'burgers on thursday', mic: 'to see a show on friday', wok: 'noodles tonight' }[S.plan.id] ?? 'to make a plan'}. you in?”`);
  sheet(`<p class="num"><span id="n">1</span><small>coming. need 3</small></p><div class="crowd wait">${['me', ...l].map((f) => `<div data-f="${f}" class="${f === 'me' ? 'yes' : ''}">${face(f, 'lg')}<span>${f === 'me' ? 'you' : FRIENDS[f].name}</span><em>${f === 'me' ? 'in' : '<i></i><i></i><i></i>'}</em></div>`).join('')}</div><div class="bar"><i></i></div>`); G.fromTo('.bar i', { width: '100%' }, { width: '0%', duration: 1.4 + l.length * .95, ease: 'none' });
  const order = ['meera', 'zoya', 'arjun', 'dev', 'rohan'].filter((f) => S.sel.has(f)); order.forEach((f, i) => later(1.1 + i * .9, () => { const r = REPLY[f]; if (!r) return; S.p.answer(f, r[0], { onlyIf: r[1] }); refresh(f, r); })); later(1.9 + order.length * .95, close);
}
function refresh(f, r) { const v = S.p.groupView(), n = $('#n', el); if (+n.textContent !== v.inCount) { n.textContent = v.inCount; G.fromTo(n, { display: 'inline-block', scale: 1.5 }, { scale: 1, duration: .6, ease: 'back.out(3)' }); } $$('[data-f]', el).forEach((d) => { if (v.names.includes(d.dataset.f) && !d.classList.contains('yes')) { d.classList.add('yes'); $('em', d).textContent = 'in'; G.fromTo(d, { scale: 1.3 }, { scale: 1, duration: .6, ease: 'back.out(3)' }); } }); if (r[1] && !v.names.includes(f)) $('.guide .sub', el).textContent = 'One friend said “only if 4 people go”. Swiggy keeps count.'; }
function close() {
  if (S.p.close() === 'RELEASED') return tooFew(); const g = S.p.going, food = S.plan.kind === 'food', mine = S.p.shares.me; paint(5);
  if (!mine) { tell(`${g.length} of you are in!`, 'The table is free, so there’s nothing to pay now.'); sheet(`<h4>table for ${g.length}</h4><div class="crowd wait small">${g.map((f) => `<div class="yes">${face(f, 'lg')}<span>${f === 'me' ? 'you' : FRIENDS[f].name}</span></div>`).join('')}</div><button class="big" data-a="pay">book it</button>`); return later(.7, () => coach('.big', 'last tap!')); }
  tell(`${g.length} of you are in! now everyone pays their own`, food ? 'If someone doesn’t pay, everyone gets their money back.' : 'You pay for you. If someone doesn’t pay, you get your money back.'); sheet(`<h4>${food ? 'your food' : 'your ticket'}</h4><p class="off">${rs(mine)}</p><div class="crowd wait small">${g.map((f) => `<div data-f="${f}">${face(f, 'lg')}<span>${f === 'me' ? 'you' : FRIENDS[f].name}</span><em>…</em></div>`).join('')}</div><button class="big" data-a="pay">pay my ${rs(mine)}</button>`); later(.7, () => coach('.big', 'pay only yours'));
}
/* ---------- 5. pay ---------- */
function pay(_, b) { b.disabled = true; coach(null); const g = S.p.going, free = !S.p.shares.me; g.forEach((f, i) => later(free ? 0 : i * .55, () => { S.p.hold(f); const d = $(`[data-f=${f}]`, el); if (d) { d.classList.add('yes'); $('em', d).textContent = 'paid'; G.fromTo(d, { scale: 1.3 }, { scale: 1, duration: .5, ease: 'back.out(3)' }); } })); if (!free) $('.guide .sub', el).textContent = 'Now your friends pay theirs. You don’t have to remind anyone.'; later(free ? .3 : g.length * .55 + .7, () => { S.p.settle(); won(); }); }
/* ---------- 6. go ---------- */
function won() {
  stop(); paint(6); const now = caseNow(); DONE.add(now); const s = S.plan, g = S.p.going, food = s.kind === 'food', mine = S.p.shares.me, r = [], id = s.id;
  if (food) r.push([TOY[id], s.title, `tonight, to ${home().drop}`]); else { const m = [TOY[id], s.title, s.when.toLowerCase()], x = S.club && [TOY[S.club.id], S.club.title, PLACES[S.club.id].event ? PLACES[S.club.id].event.time : PLACES[S.club.id].table.time]; r.push(...(s.kind === 'scenes' && x ? [x, m] : x ? [m, x] : [m])); }
  el.innerHTML = `<div class="won ${ME.name.length > 8 ? 'longn' : ''}"><div class="rain" aria-hidden="true">${[TOY[id], TOY[S.club?.id] ?? 'donut', 'balloon', 'cocktail', 'pizza', 'popcorn', 'cone', 'shades'].flatMap((t, i) => [t, t].map((q, k) => `<img src="assets/o_${q}.webp" alt="" style="left:${k ? 74 + (i * 11) % 22 : (i * 7) % 22 - 5}%;width:${7 + (i * 3 + k * 5) % 7}vw">`)).join('')}</div><div class="row6">${g.map((f) => face(f, 'xl')).join('')}</div><h2>${food ? 'dinner’s on its way' : 'you’re going'}${`, ${esc(ME.name)}!`}</h2><div class="when">${r.map(([t, a, b]) => `<p><img src="assets/o_${t}.webp" alt=""><b>${a}</b>${b}</p>`).join('')}</div><p class="money">${mine ? `${g.length} friends paid ${rs(mine)} each. nobody owes anybody.` : 'the table is booked. each of you pays for your own food.'}</p><div class="nextc"><p>that was <b>${CASES[now].name}</b>. now try</p><div>${Object.entries(CASES).filter(([k]) => k !== now).map(([k, c]) => `<button data-a="reel" data-v="${c.reel}"><img src="assets/o_${c.toy}.webp" alt=""><span>${c.name}</span>${DONE.has(k) ? '<i>✓</i>' : ''}</button>`).join('')}<button data-a="few"><img src="assets/o_balloon.webp" alt=""><span>nobody replies</span></button></div></div></div>`;
  $('#hint').textContent = `Done. ${g.length} people are going. ${mine ? `Each paid ${rs(mine)}, ${rs(mine * g.length)} in all.` : 'Nothing to pay now.'}`;
  G.fromTo('.rain img', { y: () => -innerHeight * (.5 + Math.random()), rotation: () => Math.random() * 300 - 150 }, { y: () => innerHeight * 1.15, rotation: '+=200', duration: () => 2.4 + Math.random() * 1.8, delay: () => Math.random() * 1.1, ease: 'power1.in' }); G.from('.row6 .fc', { y: 240, scale: 0, duration: .9, stagger: .1, ease: 'back.out(1.8)' }); G.to('.row6 .fc', { y: -16, duration: .42, stagger: { each: .1, repeat: 7, yoyo: true }, ease: 'sine.inOut', delay: 1.1 }); G.fromTo(['.won h2', '.when p', '.money', '.nextc'], { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: .6, stagger: .1, delay: .45, ease: 'power3.out' });
}
function tooFew() {
  S.p.takenPaise = 0; tell('not enough friends this time', 'That’s fine. Nobody paid anything.'); const food = S.plan.kind === 'food'; sheet(`<h4>${S.p.standing().length} coming. you need 3</h4><div class="zero-box"><span class="off">₹0</span><span class="zero-pill">taken from anyone · nothing booked</span></div>${opt('again', '', 'balloon', 'ask more friends', 'some might still say yes')}${food ? opt('pick', '', 'popcorn', 'pick another reel', 'try something else') : opt('stay', '', 'ramen', 'order in instead', 'Arjun and Meera saved Wok Lane')}${caseLinks()}`); later(.8, () => coach('.opt', 'pick one'));
}

const ACT = {
  pick, situation, who,
  sample() { Object.assign(ME, { name: 'Riya', city: 'Pune', home: 'hostel', face: 'woman', ready: true }); const k = after; after = null; k ? ACT.reel(CASES[k].reel) : pick(); },
  look(v, b) { ME.face = v; $$('.looks button', el).forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); }); G.fromTo(b, { scale: .8 }, { scale: 1, duration: .5, ease: 'back.out(4)' }); }, city: ANSWER.city, home(v) { ME.home = v; ME.ready = true; const k = after; after = null; k ? ACT.reel(CASES[k].reel) : situation(); },
  own() { stop(); paint(1); S = {}; const samples = ['Sunday brunch at The Glass House, 25% off', 'Bogo burgers on delivery this Sunday from Bun Theory', 'Techno night with a 3 hour DJ set. Entry ₹600. @warehouse.nine']; el.innerHTML = `<div class="pickr own-view"><h2>type what a reel says</h2><form><textarea class="note" aria-label="Reel caption" maxlength="200" placeholder="${samples[0]}"></textarea><div class="chips" role="group" aria-label="Try a sample caption">${samples.map((s) => `<button type="button" class="chip" data-a="fill" data-v="${esc(s)}">${esc(s)}</button>`).join('')}</div><button class="big" type="submit">send it to swiggy</button></form><button class="plain" type="button" data-a="pick">back to the 3 reels</button></div>`; },
  fill(v) { const n = $('.note', el); if (n) { n.value = v; n.focus(); } },
  reel(v, b) { const r = REELS[v], box = b?.classList?.contains('rc') ? b.getBoundingClientRect() : null; stop(); S = { cap: r.caption.replace(/\s*@\w+/, '') + ' ' + r.caption.match(/@\w+/)[0], id: r.id }; reelInPhone(box); paint(2); tell('you like it. send it to swiggy', 'Just like sending a reel to a friend.'); later(1, () => coach('.share', 'tap the paper plane')); },
  share() { sheet(`<h4>send to</h4><div class="crowd faces5"><button data-a="to"><span class="fc lg sw">S</span><span>Swiggy</span></button>${['arjun', 'meera'].map((f) => `<div style="opacity:.35">${face(f, 'lg')}<span>${FRIENDS[f].name}</span></div>`).join('')}</div>`); later(.6, () => coach('[data-a=to] .fc', 'now tap swiggy', 'right')); },
  to: () => { coach(null); read(); }, kind(v) { S.u = understand(S.cap, v === 'food' ? 'order in' : ''); kind(v); }, club(v) { S.club = v ? S.plan.extra : null; ask(); }, ask: () => ask(), again: () => ask([...S.sel]),
  friend(v, b) { S.sel.has(v) ? S.sel.delete(v) : S.sel.add(v); b.classList.toggle('on', S.sel.has(v)); b.setAttribute('aria-pressed', S.sel.has(v)); G.fromTo(b.firstChild, { scale: .8 }, { scale: 1, duration: .5, ease: 'back.out(4)' }); friendUi(); },
  everyone() { ALL.forEach((f) => S.sel.add(f)); $$('[data-a=friend]', el).forEach((b, i) => { b.classList.add('on'); b.setAttribute('aria-pressed', true); G.fromTo(b.firstChild, { scale: .7 }, { scale: 1, duration: .5, delay: i * .05, ease: 'back.out(4)' }); }); friendUi(); },
  send: () => { coach(null); send(); }, pay,
  stay() { S = { ...S, cap: REELS[2].caption, id: 'wok', club: null }; S.u = understand(S.cap); paint(3); const p = PLACES.wok; cam(p.x, p.y, 1.8); pin('wok', p.saves, .5); kind('food'); },
  few() { stop(); if (!S.plan?.id) { S = { cap: REELS[0].caption, id: 'ember', club: null }; S.u = understand(S.cap); S.plan = suggest(S.u, 'dineout'); S.club = S.plan.extra; } S = { ...S, sel: new Set(['dev', 'rohan']) }; reelInPhone(); $('.reel', el).remove(); paint(4); const p = PLACES[S.plan.id]; G.set($('.world', el), { scale: 1.8 }); cam(p.x, p.y, 1.8, .1); pin(p.id); send(); },
};

/** Start one kind of plan from outside the game. */
export function playCase(k) { keep(); if (ME.ready) return ACT.reel(CASES[k].reel); after = k; if (!$('.quiz', el)) who(); }

/** Open one case straight from a link, such as ?plan=dinner&name=Riya&city=Pune&home=hostel. Missing answers are asked for first. */
export function playLink(q) {
  const plan = q.get('plan'); if (!CASES[plan] && plan !== 'few') return false; const name = tidy(q.get('name') ?? '', 14), city = cityName(q.get('city') ?? ''), h = q.get('home');
  if (name && city && Object.hasOwn(HOME, h)) { Object.assign(ME, { name, city, home: h, ready: true }); }
  if (plan !== 'few' || !ME.ready) { playCase(plan === 'few' ? 'dinner' : plan); return true; }
  keep(); stop(); S = { cap: REELS[0].caption, id: 'ember', club: null }; S.u = understand(S.cap); S.plan = suggest(S.u, 'dineout'); S.club = S.plan.extra; ACT.few(); return true;
}
