import { startPhone } from './phone.mjs'; import { startChat } from './chat.mjs';
const { gsap, ScrollTrigger, Lenis } = window, $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
gsap.registerPlugin(ScrollTrigger); const calm = matchMedia('(prefers-reduced-motion:reduce)').matches; if (calm) gsap.globalTimeline.timeScale(20);
let lenis = null; if (!calm) { lenis = new Lenis({ lerp: .1 }); lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add((t) => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }
document.addEventListener('click', (e) => { const a = e.target.closest('a[href^="#"]'); if (!a) return; e.preventDefault(); const t = $(a.getAttribute('href')); lenis ? lenis.scrollTo(t, { duration: 1.5, easing: (x) => 1 - (1 - x) ** 4 }) : t.scrollIntoView(); });

// drifting row of friends' lists
const LISTS = [['c_wing', '16 wings, need a second person', 'dev'], ['c_disco', 'clubs with no queue', 'zoya'], ['c_box', 'noodles after 11', 'arjun'], ['c_mic', 'open mics worth it', 'meera'], ['c_momo', 'momos, ranked', 'rohan'], ['c_cocktail', 'dates, but casual', 'isha'], ['c_pizza', 'pizza on a tuesday', 'dev'], ['c_cup', 'places to pretend to study', 'meera'], ['c_burger', 'worth the cab fare', 'arjun'], ['c_ticket', 'things i keep missing', 'zoya']];
const row = LISTS.map(([i, t, w]) => `<div class="save"><img src="assets/${i}.webp" alt=""><p>${t}<small>by @${w}</small></p></div>`).join(''); $('#track').innerHTML = row + row.replaceAll('class="save"', 'class="save" aria-hidden="true"');
const drift = calm ? null : gsap.to('#track', { x: -216 * LISTS.length, duration: 60, ease: 'none', repeat: -1 });
if (drift) ScrollTrigger.create({ trigger: '.reel-row', start: 'top bottom', end: 'bottom top', onUpdate: (s) => { gsap.to(drift, { timeScale: 1 + Math.min(6, Math.abs(s.getVelocity()) / 350), duration: .2, overwrite: true }); gsap.to(drift, { timeScale: 1, duration: 1.2, delay: .25 }); } });

// hero
gsap.from('.mark img', { scale: .3, opacity: 0, duration: 1.3, ease: 'elastic.out(1,.55)', delay: .15 }); gsap.from('.mark h1', { y: 26, opacity: 0, duration: .8, delay: .65 });
$$('.toys img').forEach((el, i) => {
  const d = +el.dataset.d; gsap.from(el, { scale: 0, rotation: i % 2 ? 90 : -90, duration: 1.2, ease: 'back.out(1.5)', delay: .25 + i * .06 });
  if (calm) return; gsap.to(el, { yPercent: i % 2 ? 9 : -9, duration: 2.6 + i % 4 * .7, ease: 'sine.inOut', repeat: -1, yoyo: true, delay: 1.4 });
  gsap.to(el, { y: () => -innerHeight * .75 * d, rotate: (i % 2 ? 1 : -1) * 50 * d, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: .5 } });
  const qx = gsap.quickTo(el, 'x', { duration: 1.1, ease: 'power3' }); addEventListener('pointermove', (e) => scrollY < innerHeight && qx((e.clientX / innerWidth - .5) * -44 * d));
});
if (!calm) { gsap.to('.mark', { yPercent: 45, scale: .82, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } }); $$('.sky').forEach((s) => gsap.fromTo(s, { xPercent: -2.5 }, { xPercent: 2.5, duration: 26, repeat: -1, yoyo: true, ease: 'sine.inOut' })); }
gsap.to('.brand img', { opacity: 1, y: 0, duration: .35, scrollTrigger: { trigger: '.strip', start: 'top 60', toggleActions: 'play none none reverse' } });
ScrollTrigger.create({ trigger: '.why', start: 'top 34', end: 'bottom 34', toggleClass: { targets: 'header', className: 'dark' } });

ScrollTrigger.create({ trigger: '.strip', start: 'top 66', endTrigger: 'footer', end: 'top 66', toggleClass: { targets: 'header', className: 'solid' } });

// three pictures
$$('.pic').forEach((p, k) => { p.innerHTML = p.dataset.set.split(',').map((i) => `<img src="assets/${i}.webp" alt="">`).join(''); const im = [...p.children]; gsap.set(im[0], { opacity: 1 }); if (calm) return; let n = 0; setInterval(() => { const a = im[n % im.length], b = im[++n % im.length]; gsap.set(b, { zIndex: n }); gsap.fromTo(b, { opacity: 0, scale: 1.12 }, { opacity: 1, scale: 1, duration: .9, ease: 'power2.out' }); gsap.set(a, { opacity: 0, delay: .95 }); }, 3000 + k * 450); });
$$('.up').forEach((el, i) => gsap.from(el, { y: 44, opacity: 0, duration: .7, ease: 'power3.out', delay: el.tagName === 'FIGURE' ? (i % 3) * .09 : 0, scrollTrigger: { trigger: el, start: 'top 86%' } }));
gsap.from('.stick', { scale: 0, duration: .75, stagger: .2, ease: 'back.out(2.4)', scrollTrigger: { trigger: '.figs', start: 'top 45%' } });

// words light up as you read
$$('.say p').forEach((p) => { p.innerHTML = p.textContent.split(' ').map((w) => `<span class="w">${w}</span>`).join(' '); gsap.to(p.children, { opacity: 1, stagger: .1, ease: 'none', scrollTrigger: { trigger: p, start: 'top 82%', end: 'bottom 52%', scrub: .4 } }); });
if (!calm) gsap.to('.ball', { rotation: 220, ease: 'none', scrollTrigger: { trigger: '.why', start: 'top bottom', end: 'bottom top', scrub: .6 } });
if (!calm) gsap.from('.phone', { rotateX: 32, y: 160, scale: .86, ease: 'none', scrollTrigger: { trigger: '.demo', start: 'top 95%', end: 'top 12%', scrub: .5 } });
if (!calm) $$('footer>img').forEach((e, i) => gsap.fromTo(e, { y: 130, rotation: i ? -30 : 20 }, { y: -60, rotation: i ? 14 : -14, ease: 'none', scrollTrigger: { trigger: 'footer', start: 'top bottom', end: 'bottom bottom', scrub: .6 } }));
startPhone(gsap); startChat(gsap, ScrollTrigger); document.fonts.ready.then(() => ScrollTrigger.refresh());
if (location.hash && $(location.hash)) setTimeout(() => lenis ? lenis.scrollTo($(location.hash), { immediate: true }) : $(location.hash).scrollIntoView(), 80);
