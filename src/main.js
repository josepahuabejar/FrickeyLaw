import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';
gsap.registerPlugin(ScrollTrigger, SplitText);

const es = document.documentElement.lang === 'es';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement, reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const narrow = () => innerWidth / innerHeight < .8;
const TOTAL = 9;            // hero 1, six pieces 6, collapse 2
let lenis;

// one background video: starts by itself and loops
const box = $('#open'), city = $('#city');
let on = !reduce, seen = true;
const play = () => { if (on && seen) city.play().catch(() => {}); };
function film() {
  on ? play() : city.pause();
  for (const e of ['pointerdown', 'touchend', 'keydown']) addEventListener(e, () => { if (city.paused) play(); });   // phones in low power mode wait for a touch
  document.addEventListener('visibilitychange', () => { if (!document.hidden) play(); });
  new IntersectionObserver(e => { seen = e[0].isIntersecting; seen ? play() : city.pause(); }).observe(box);

  const btn = document.createElement('button'); btn.className = 'pause'; btn.type = 'button';
  const label = () => { btn.classList.toggle('off', !on); btn.setAttribute('aria-label', on ? (es ? 'Pausar video' : 'Pause video') : (es ? 'Reproducir video' : 'Play video')); };
  btn.addEventListener('click', () => { on = !on; on ? play() : city.pause(); label(); });
  box.append(btn); label();
}

function opening() {
  if (reduce) return;
  const h1 = SplitText.create('#open h1', { type: 'lines', mask: 'lines' });
  gsap.from(h1.lines, { yPercent: 110, duration: 1.1, stagger: .1, ease: 'power4.out', delay: .3 });
  gsap.from('.open__lead, .what-h > p, .what-h button', { autoAlpha: 0, y: 18, duration: .7, stagger: .06, delay: .75, ease: 'power2.out', clearProps: 'all' });
  gsap.from('.awards li', { autoAlpha: 0, y: 30, duration: .7, stagger: .07, ease: 'power3.out', scrollTrigger: { trigger: '.awards ul', start: 'top 88%', once: true } });
  // scrolling pushes gently in on the skyline
  if (innerWidth > 760) gsap.to(city, { scale: 1.22, yPercent: 14, ease: 'none', scrollTrigger: { trigger: box, start: 'top top', end: 'bottom top', scrub: true } });
}

async function story() {
  const [{ createScene }] = await Promise.all([import('./scene.js'), document.fonts.load('700 80px "Besley Variable"', 'THE STOP'), document.fonts.ready]);
  const s = createScene($('#tower')), { st } = s; await s.warm();
  let dirty = true, visible = true;
  const touch = () => { dirty = true; };
  gsap.ticker.add(() => { if (dirty && visible) { dirty = false; s.render(); } });
  addEventListener('resize', () => { s.resize(); dirty = true; });
  new IntersectionObserver(e => { visible = e[0].isIntersecting; dirty = true; }).observe($('#tower'));

  if (reduce) { st.intro = 1; st.oy = .16; return; }   // one still picture, chapters listed below it

  const small = narrow();
  const seen = { trigger: '#story', start: 'top 60%' };
  gsap.to(st, { intro: 1, duration: 2.1, ease: 'none', onUpdate: touch, scrollTrigger: seen });
  const h1 = SplitText.create('.hero h2', { type: 'lines', mask: 'lines' });
  gsap.from(h1.lines, { yPercent: 110, duration: 1, stagger: .09, ease: 'power4.out', delay: .25, scrollTrigger: seen });
  gsap.from('.hero .fade', { autoAlpha: 0, y: 16, duration: .8, stagger: .1, delay: .7, ease: 'power2.out', scrollTrigger: seen });

  if (small) Object.assign(st, { cx: 4.6, cy: 1.6, cz: 14.6, ty: 2.45, oy: .215 });
  const tl = gsap.timeline({ defaults: { ease: 'power2.inOut' }, onUpdate: touch });
  tl.to({}, { duration: TOTAL }, 0);
  for (let i = 0; i < 6; i++) {
    const c = 5 - i, y = .37 + c * .74, at = .45 + i, side = i % 2 ? -1 : 1;
    tl.to(st, { cx: side * (small ? 1.5 : 2.6), cy: y + .75, cz: small ? 11.4 : 9.4, tx: 0, ty: y, ox: .21, oy: small ? .235 : 0, duration: i ? .6 : .8 }, i ? at + .3 : at);
    tl.to(st.hot, { [c]: 1, duration: .35 }, 1 + i - .1);
    if (c) tl.to(st.hot, { [c]: 0, duration: .3 }, 1 + i + .8);
  }
  tl.to(st, { cx: small ? -1.5 : -1.2, cy: small ? 5 : 3.4, cz: small ? 21 : 15.5, tx: small ? -2 : -2.6, ty: small ? 1 : 2.7, ox: 0, oy: small ? -.1 : 0, duration: 1.1 }, 6.85);
  tl.to(st, { fall: 1, duration: 1.35, ease: 'none' }, 7.0);

  const panels = $$('.panel'), rail = $$('.rail button'), stage = $('.stage');
  let cur = 0;
  const show = n => {
    if (n === cur) return; const dir = n > cur ? 1 : -1, a = panels[cur], b = panels[n]; cur = n;
    gsap.killTweensOf(panels); gsap.killTweensOf($$('.panel > *'));
    panels.forEach(p => { if (p !== a && p !== b) gsap.set(p, { autoAlpha: 0 }); p.inert = p !== b; });
    if (a) gsap.to(a, { autoAlpha: 0, duration: .22 });
    if (b) { gsap.set(b, { autoAlpha: 1 }); gsap.fromTo(b.children, { y: 34 * dir, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .55, stagger: .05, ease: 'power3.out', delay: .12 }); }
    rail.forEach((r, i) => r.setAttribute('aria-current', i + 1 === n ? 'true' : 'false'));
    stage.dataset.at = n === 0 ? 'hero' : n < 7 ? 'case' : 'end';
  };
  panels.forEach((p, i) => { p.inert = i !== 0; if (i) gsap.set(p, { autoAlpha: 0 }); });
  const trig = ScrollTrigger.create({ trigger: '#story', start: 'top top', end: 'bottom bottom', scrub: .6, animation: tl,
    onUpdate: t => { const p = t.progress * TOTAL; show(p < .6 ? 0 : p < 6.95 ? Math.min(6, Math.max(1, Math.floor(p + .15))) : p < 7.75 ? 8 : 7); } });
  // index 8 does not exist on purpose: nothing is written while the tower falls
  const goto = p => { const y = trig.start + (trig.end - trig.start) * p / TOTAL; lenis ? lenis.scrollTo(y, { duration: 1.1 }) : scrollTo(0, y); };
  rail.forEach((r, i) => r.addEventListener('click', () => goto(1.35 + i)));
  $$('[data-cases]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); goto(1.35); }));

  if (matchMedia('(hover:hover)').matches) {
    const mx = gsap.quickTo(st, 'mx', { duration: .9, onUpdate: touch }), my = gsap.quickTo(st, 'my', { duration: .9, onUpdate: touch });
    addEventListener('pointermove', e => { mx(e.clientX / innerWidth * 2 - 1); my(e.clientY / innerHeight * 2 - 1); });
  }
}

function page() {
  // 3.6 percent, drawn to scale: 9 of 250
  const g = $('.ratio__grid'); const on = [21, 38, 64, 87, 109, 146, 178, 204, 231];
  for (let i = 0; i < 250; i++) { const s = document.createElement('i'); if (on.includes(i)) s.className = 'on'; g.append(s); }

  // portrait falls back to the certification panel when the photo can't load
  const img = $('.portrait img'); const lost = () => $('.mike').classList.add('no-photo');
  img.addEventListener('error', lost); if (img.complete && !img.naturalWidth) lost();

  const m = $('.menu'); $$('a', m).forEach(a => a.addEventListener('click', () => m.removeAttribute('open')));
  const head = $('.head');
  const past = () => { head.classList.toggle('solid', scrollY > innerHeight * .35); $('.bar').classList.toggle('on', scrollY > innerHeight * .5); };
  addEventListener('scroll', past, { passive: true }); past();

  // pocket card
  const card = $('.card'); $('#flip').addEventListener('click', () => { const b = card.classList.toggle('back'); $('#flip').textContent = b ? (es ? 'Ver el frente' : 'Show the front') : (es ? 'Dar vuelta' : 'Turn it over'); });
  $('#save').addEventListener('click', () => {
    const c = document.createElement('canvas'); c.width = 1080; c.height = 1500; const x = c.getContext('2d');
    x.fillStyle = '#f25c00'; x.fillRect(0, 0, 1080, 1500); x.fillStyle = '#0a1536'; x.textBaseline = 'top';
    x.font = '600 100px "Besley Variable"'; ['I’m not', 'answering', 'questions.', 'I want to speak', 'to my lawyer.'].forEach((l, i) => x.fillText(l, 90, 150 + i * 122 + (i > 2 ? 50 : 0)));
    x.fillRect(90, 1130, 900, 4); x.font = '600 46px "Public Sans Variable"'; x.fillText(es ? 'Quiero hablar con mi abogado.' : 'Frickey Law Firm, Raleigh', 90, 1180);
    x.font = '700 92px "Public Sans Variable"'; x.fillText('(919) 780-5808', 90, 1250);
    const a = document.createElement('a'); a.download = 'Frickey-Law-card.png'; a.href = c.toDataURL('image/png'); a.click();
  });

  // office hours, in Raleigh time
  const part = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date()).map(p => [p.type, p.value]));
  const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(part.weekday), mins = part.hour * 60 + +part.minute, work = day > 0 && day < 6;
  if (!work || mins < 510 || mins >= 1080) {
    const today = work && mins < 510, next = day === 5 || day === 6 || day === 0 ? (es ? 'el lunes' : 'Monday') : (es ? 'mañana' : 'tomorrow');
    const when = today ? (es ? 'hoy' : 'today') : next, n = $('.closed');
    n.innerHTML = es ? `La oficina está cerrada ahora. Abre ${when} a las 8:30 am. <a href="#contact">Envíe una solicitud</a>` : `The office is closed right now. It opens ${when} at 8:30 am. <a href="#contact">Send a request</a>`;
    n.hidden = false;
  }

  // the timeline line fills as you read down it
  if (!reduce) gsap.fromTo('.path__line i', { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '.path ol', start: 'top 70%', end: 'bottom 70%', scrub: .3 } });
  $$('.path li').forEach(li => ScrollTrigger.create({ trigger: li, start: 'top 70%', onEnter: () => li.classList.add('on'), onLeaveBack: () => li.classList.remove('on') }));

  // what happened?
  const picks = $$('.what-h button');
  picks.forEach(b => b.addEventListener('click', () => {
    const open = b.getAttribute('aria-expanded') !== 'true';
    picks.forEach(x => { const on = x === b && open; x.setAttribute('aria-expanded', on); $('#' + x.getAttribute('aria-controls')).hidden = !on; });
    ScrollTrigger.refresh();
    const a = open && $('#' + b.getAttribute('aria-controls'));
    if (a && a.getBoundingClientRect().bottom > innerHeight - 80) a.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' });
  }));
  const ask = v => { if (v) $('#f-charge').value = v; else $('#f-charge').selectedIndex = 0; const t = $('#contact'); lenis ? lenis.scrollTo(t) : t.scrollIntoView(); setTimeout(() => $('#f-name').focus({ preventScroll: true }), lenis ? 1100 : 0); };
  $$('[data-ask]').forEach(b => b.addEventListener('click', () => ask(b.dataset.ask)));

  // choosing a charge fills the request
  $$('.row[data-v]').forEach(r => $('button', r).addEventListener('click', () => ask(r.dataset.v)));
  const form = $('#ask');
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const send = $('button', form), show = id => { $$('.said').forEach(p => { p.hidden = p.id !== id; }); $('#' + id).focus(); };
    if (form.action.endsWith('YOUR_FORM_ID')) return show('said');   // not connected yet
    send.disabled = true;
    try {
      const r = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
      show(r.ok ? 'sent' : 'failed'); if (r.ok) form.reset();
    } catch { show('failed'); }
    send.disabled = false;
  });

  if (reduce) return;
  lenis = new Lenis({ lerp: .12, anchors: { offset: -64 } });
  lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
  ScrollTrigger.create({ trigger: '.ratio', start: 'top 75%', once: true, onEnter: () => gsap.from('.ratio__grid i', { scale: 0, duration: .5, stagger: { each: .003, from: 'random' }, ease: 'back.out(2)' }) });
  gsap.from('.card-wrap', { rotateX: 38, y: 90, ease: 'none', scrollTrigger: { trigger: '.rights', start: 'top 85%', end: 'top 15%', scrub: .5 } });
  if (matchMedia('(hover:hover)').matches) {
    const w = $('.card-tilt'), rx = gsap.quickTo(w, 'rotationX', { duration: .5 }), ry = gsap.quickTo(w, 'rotationY', { duration: .5 }), z = $('.card-zone');
    z.addEventListener('pointermove', e => { const b = z.getBoundingClientRect(); ry(((e.clientX - b.left) / b.width - .5) * 22); rx(-((e.clientY - b.top) / b.height - .5) * 16); });
    z.addEventListener('pointerleave', () => { rx(0); ry(0); });
  }
  gsap.from('.foot__mark b', { y: i => i ? 0 : -260, rotation: i => i ? 0 : -50, ease: 'bounce.out', duration: 1.3, scrollTrigger: { trigger: '.foot__mark', start: 'top 92%' } });
}
film();
page();
document.fonts.ready.then(() => {
  opening();
  // the 3D tower waits for the first sign of scrolling, so nothing competes with the video
  if (!reduce) root.classList.add('live');
  let go = () => { go = () => {}; story().catch(() => { root.classList.remove('live'); root.classList.add('no-gl'); }).finally(() => ScrollTrigger.refresh()); };
  if (reduce) go();
  for (const e of ['wheel', 'touchstart', 'pointerdown', 'keydown', 'scroll']) addEventListener(e, () => go(), { once: true, passive: true });
});
