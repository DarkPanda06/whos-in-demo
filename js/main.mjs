import { startGame, playCase, playLink } from './game.mjs'; import { startChat } from './chat.mjs';
const { gsap, ScrollTrigger, Lenis } = window, $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
gsap.registerPlugin(ScrollTrigger); const calm = matchMedia('(prefers-reduced-motion:reduce)').matches; if (calm) gsap.globalTimeline.timeScale(20);
let lenis = null; if (!calm) { lenis = new Lenis({ lerp: .1 }); lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add((t) => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }
document.addEventListener('click', (e) => { const a = e.target.closest('a[href^="#"]'); if (!a) return; e.preventDefault(); const t = $(a.getAttribute('href')); lenis ? lenis.scrollTo(t, { duration: 1.4, easing: (x) => 1 - (1 - x) ** 4 }) : t.scrollIntoView(); });

const intro = []; // the title and toys pop in when the reader reaches them, since the video comes first
if (!calm) { intro.push(gsap.from('.mark img', { paused: true, scale: .3, opacity: 0, duration: 1.4, ease: 'elastic.out(1,.55)', delay: .15 }), gsap.from('.mark h1', { paused: true, y: 26, opacity: 0, duration: .8, delay: .65 }), gsap.fromTo('.mark .pill', { scale: 0 }, { paused: true, scale: 1, duration: .8, delay: .95, ease: 'back.out(2)', clearProps: 'transform' })); }
$$('.toys img').forEach((el, i) => {
  const d = +el.dataset.d; if (!calm) intro.push(gsap.from(el, { paused: true, scale: 0, rotation: i % 2 ? 90 : -90, duration: 1.2, ease: 'back.out(1.5)', delay: .25 + i * .06 }));
  if (calm) return; gsap.to(el, { yPercent: i % 2 ? 9 : -9, duration: 2.6 + i % 4 * .7, ease: 'sine.inOut', repeat: -1, yoyo: true, delay: 1.4 });
  gsap.to(el, { y: () => -innerHeight * .75 * d, rotate: (i % 2 ? 1 : -1) * 50 * d, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: .5 } });
  const qx = gsap.quickTo(el, 'x', { duration: 1.1, ease: 'power3' }); addEventListener('pointermove', (e) => ScrollTrigger.isInViewport('.hero') && qx((e.clientX / innerWidth - .5) * -44 * d));
});
if (!calm) { gsap.to('.mark', { yPercent: 45, scale: .82, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } }); $$('.sky').forEach((s) => gsap.fromTo(s, { xPercent: -2.5 }, { xPercent: 2.5, duration: 26, repeat: -1, yoyo: true, ease: 'sine.inOut' })); }
ScrollTrigger.create({ trigger: '.hero', start: 'top 65%', once: true, onEnter: () => intro.forEach((t) => t.restart(true)) });
const vid = $('.film video'), vb = $('#vplay'); vb.addEventListener('click', () => vid.play()); vid.addEventListener('play', () => { vb.hidden = true; }); $('.tr').addEventListener('toggle', () => ScrollTrigger.refresh());
ScrollTrigger.create({ trigger: '.hero', start: 'bottom 90', end: 'max', toggleClass: { targets: 'header', className: 'past' } });
ScrollTrigger.create({ trigger: '.why', start: 'top 34', end: 'bottom 34', toggleClass: { targets: 'header', className: 'dark' } });
$$('.say p').forEach((p) => { p.innerHTML = p.textContent.split(' ').map((w) => `<span class="w">${w}</span>`).join(' '); if (calm) { gsap.set(p.children, { opacity: 1 }); return; } gsap.to(p.children, { opacity: 1, stagger: .1, ease: 'none', scrollTrigger: { trigger: p, start: 'top 84%', end: 'bottom 56%', scrub: .4 } }); });
const g52 = $('#grid52'); if (g52) { g52.innerHTML = [...Array(22).fill('s'), ...Array(7).fill('l'), ...Array(8).fill('n'), ...Array(15).fill('y')].map((c) => `<i class="sq ${c}"></i>`).join(''); if (!calm) gsap.from(g52.children, { scale: 0, opacity: 0, duration: .45, stagger: { each: .018, from: 'start' }, ease: 'back.out(1.8)', scrollTrigger: { trigger: g52, start: 'top 82%', once: true } }); }
if (!calm) { gsap.to('.ball', { rotation: 160, ease: 'none', scrollTrigger: { trigger: '.why', start: 'top bottom', end: 'bottom top', scrub: .6 } }); $$('footer>img').forEach((e, i) => gsap.fromTo(e, { y: 130, rotation: i ? -30 : 20 }, { y: -60, rotation: i ? 14 : -14, ease: 'none', scrollTrigger: { trigger: 'footer', start: 'top bottom', end: 'bottom bottom', scrub: .6 } })); }
document.addEventListener('click', (e) => { const b = e.target.closest('[data-case]'); if (b) playCase(b.dataset.case); });
if (!calm) { gsap.from('.case', { y: 70, opacity: 0, duration: .8, stagger: .12, ease: 'power3.out', scrollTrigger: { trigger: '.cases', start: 'top 62%' } }); $$('.case>img').forEach((e, i) => gsap.to(e, { y: -12, rotation: i % 2 ? 4 : -4, duration: 2.2 + i * .3, repeat: -1, yoyo: true, ease: 'sine.inOut' })); }
startGame(gsap, ScrollTrigger, () => { const t = $('#play'); if (Math.abs(t.getBoundingClientRect().top) > 4) lenis ? lenis.scrollTo(t, { duration: .6 }) : t.scrollIntoView(); }); startChat(gsap, ScrollTrigger); setTimeout(() => playLink(new URLSearchParams(location.search)), 120); document.fonts.ready.then(() => ScrollTrigger.refresh());
if (location.hash && $(location.hash)) setTimeout(() => lenis ? lenis.scrollTo($(location.hash), { immediate: true }) : $(location.hash).scrollIntoView(), 80);
