// Shared by the home pages and the inner pages.
const es = document.documentElement.lang === 'es';
const $ = s => document.querySelector(s);

// The firm's own Google tags. They run only on frickeylaw.com, so previews never count as visits.
export function tags() {
  if (!/(^|\.)frickeylaw\.com$/.test(location.hostname)) return;
  const layer = window.dataLayer = window.dataLayer || [];
  function gtag() { layer.push(arguments); }
  const load = src => { const s = document.createElement('script'); s.async = true; s.src = src; document.head.append(s); };
  layer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
  load('https://www.googletagmanager.com/gtm.js?id=GTM-5FLMWQH');
  gtag('js', new Date());
  gtag('config', 'AW-11310928446');
  gtag('config', 'AW-11310928446/MW2XCIvP3tgYEL6kvJEq', { phone_conversion_number: '(919) 780-5808' });   // calls from ads
  load('https://www.googletagmanager.com/gtag/js?id=AW-11310928446');
}

export function menu() {
  const m = $('.menu');
  m.querySelectorAll('a').forEach(a => a.addEventListener('click', () => m.removeAttribute('open')));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && m.open) { m.open = false; $('.menu summary').focus(); } });
  document.addEventListener('click', e => { if (!m.contains(e.target)) m.open = false; });
}

// A sent request ends on the thank-you page, which is what the firm's Google tags count as a lead.
export function contactForm() {
  const form = $('#ask');
  if (!form) return;
  const charge = new URLSearchParams(location.search).get('charge');
  if (charge) { $('#f-charge').value = charge; if (!$('#f-charge').value) $('#f-charge').selectedIndex = 0; }
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const send = $('#ask button'), show = id => { form.querySelectorAll('.said').forEach(p => { p.hidden = p.id !== id; }); $('#' + id).focus(); };
    if (form.action.endsWith('YOUR_FORM_ID')) return show('said');   // not connected yet
    send.disabled = true;
    try {
      const r = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
      if (r.ok) return location.assign(es ? '/es/contact/thank-you/' : '/contact/thank-you/');
      show('failed');
    } catch { show('failed'); }
    send.disabled = false;
  });
}
