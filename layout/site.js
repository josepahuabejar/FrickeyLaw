// Builds every page other than the two home pages.
// A page file holds one comment line of details ({"title": ...}) and then its text. This file adds the rest:
// the head, header, side links, contact band and footer. It also writes sitemap.xml.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { groups } from './areas.js';

const SITE = 'https://frickeylaw.com';
const NOINDEX = '<meta name="robots" content="noindex">';   // LAUNCH: change to '' when the site goes live
const TEL = '<a class="btn" href="tel:+19197805808">(919) 780-5808</a>';
const piece = name => readFileSync(`layout/${name}.html`, 'utf8').trim();
const attr = s => s.replace(/&(?!\w+;)/g, '&amp;').replace(/"/g, '&quot;');
const json = o => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;
const esc = s => s.replace(/&(?!\w+;)/g, '&amp;');

const words = {
  en: { home: 'Home', areas: 'Practice areas', results: 'Case results', reviews: 'Reviews', articles: 'Articles', firm: 'The firm', contact: 'Contact', menu: 'Menu', nav: 'Main', crumbs: 'You are here', skip: 'Skip to the page', other: 'Español', about: 'About Michael Frickey',
    charges: 'Charges', awards: 'Awards', questions: 'Questions', all: 'All practice areas', related: 'Related pages', reading: 'More on this', by: 'By Michael Frickey',
    cta: 'Request a free consultation', ctaText: 'Call the office Monday to Friday, 9 am to 5 pm, or send a request and the firm will call you back.', ask: 'Ask for a call back', en: '' },
  es: { home: 'Inicio', areas: 'Áreas de práctica', results: 'Casos', reviews: 'Reseñas', articles: 'Artículos', firm: 'El bufete', contact: 'Contacto', menu: 'Menú', nav: 'Principal', crumbs: 'Usted está aquí', skip: 'Ir al contenido', other: 'English', about: 'Sobre Michael Frickey',
    charges: 'Cargos', awards: 'Premios', questions: 'Preguntas', all: 'Todas las áreas', related: 'Páginas relacionadas', reading: 'Más sobre este tema', by: 'Por Michael Frickey',
    cta: 'Pida una consulta gratis', ctaText: 'Llame a la oficina de lunes a viernes, de 9 am a 5 pm, o envíe una solicitud y el bufete le devolverá la llamada.', ask: 'Pida que lo llamen', en: ' (en inglés)' },
};

// every page in the project, as { url, lang, title, h1, ... , body }
function find(dir = '.') {
  return readdirSync(dir, { withFileTypes: true }).flatMap(f => {
    const path = `${dir}/${f.name}`;
    if (f.isDirectory()) return /^(node_modules|dist|public|src|layout|\..*)$/.test(f.name) ? [] : find(path);
    return f.name === 'index.html' ? [path.slice(2)] : [];
  });
}
function read(file) {
  const text = readFileSync(file, 'utf8'), url = '/' + file.replace(/index\.html$/, ''), lang = url.startsWith('/es/') ? 'es' : 'en';
  const info = /^<!--(\{.*\})-->/.exec(text);
  return { url, lang, home: !info, ...(info && JSON.parse(info[1])), body: info ? text.slice(info[0].length).trim() : '' };
}
export const inputs = () => [...find(), '404.html'];
const load = () => find().map(read);

// a link to a page in the visitor's language, or to the English one when there is no Spanish version
function link(url, label, lang) {
  if (lang === 'es' && existsSync(`es${url}index.html`)) return `<a href="/es${url}">${label}</a>`;
  return lang === 'es' ? `<a href="${url}" hreflang="en">${label}${words.es.en}</a>` : `<a href="${url}">${label}</a>`;
}
const name = (a, lang) => lang === 'es' ? a[4] : a[2];
const areaLists = lang => groups.map(g => `<div><h2>${g[lang]}</h2><ul>${g.areas.map(a => `<li>${link(a[0], name(a, lang), lang)}</li>`).join('')}</ul></div>`).join('');

function header({ url, lang, home }, pages) {
  const w = words[lang], p = lang === 'es' ? '/es' : '';
  const areas = `<div class="drop__box drop__wide">${areaLists(lang).replace(/h2>/g, 'b>')}</div>`;
  const mike = `<div class="drop__box"><a href="${p}/about/">${w.about}</a><a href="${p}/about/reviews/">${w.reviews}</a></div>`;
  const items = home
    ? [[w.results, '#cases" data-cases="'], [w.charges, '#charges', areas], [w.awards, '#awards'], ['Michael Frickey', '#mike', mike], [w.questions, '#faq'], [w.contact, '#contact']]
    : [[w.areas, `${p}/practice-areas/`, areas], [w.results, `${p}/case-results/`], ['Michael Frickey', `${p}/about/`, mike], [w.articles, `${p}/blog/`], [w.contact, `${p}/contact/`]];
  const a = ([label, href]) => `<a href="${href}"${href === url ? ' aria-current="page"' : ''}>${label}</a>`;
  const small = home ? [...items.slice(0, -1), [w.areas, `${p}/practice-areas/`], [w.reviews, `${p}/about/reviews/`], items.at(-1)] : [...items.slice(0, -1), [w.reviews, `${p}/about/reviews/`], items.at(-1)];
  const there = lang === 'es' ? url.slice(3) : '/es' + url, other = lang === 'es' ? 'en' : 'es';
  const swap = pages.some(x => x.url === there) ? there : lang === 'es' ? '/' : '/es/';
  return `<header class="head${home ? '' : ' solid'}"><div class="wrap">
  <a class="logo" href="${home ? '#top' : p + '/'}"><i class="mark"></i>Frickey Law Firm</a>
  <nav aria-label="${w.nav}">${items.map(i => i[2] ? `<div class="drop">${a(i)}${i[2]}</div>` : a(i)).join('')}</nav>
  <details class="menu"><summary>${w.menu}</summary><div>${small.map(a).join('')}</div></details>
  <a class="lang" href="${swap}" hreflang="${other}" lang="${other}">${w.other}</a>
  ${TEL}
</div></header>`;
}
const footer = ({ lang, home, url }) => piece(`footer.${lang}`).replace('{{areas}}', areaLists(lang))
  .replace('{{contact}}', home || url.endsWith('/contact/') ? '#contact' : `${lang === 'es' ? '/es' : ''}/contact/`);

const day = (date, lang) => new Date(date + 'T12:00:00Z').toLocaleDateString(lang === 'es' ? 'es-US' : 'en-US', { dateStyle: 'long', timeZone: 'UTC' });
const newest = (a, b) => b.date.localeCompare(a.date);

function page(me, pages) {
  const { url, lang, title, description, kind } = me, w = words[lang], p = lang === 'es' ? '/es' : '';
  const plain = lang === 'es' ? url.slice(3) : url;
  const group = groups.find(g => g.areas.some(a => a[0] === plain)), area = group?.areas.find(a => a[0] === plain);
  const posts = pages.filter(x => x.kind === 'article' && x.lang === lang).sort(newest);

  // where am I
  const trail = [[w.home, p + '/']];
  if (area) trail.push([w.areas, `${p}/practice-areas/`]);
  if (area && group.hub !== plain) { const hub = group.areas[0]; if (lang === 'en' || existsSync(`es${hub[0]}index.html`)) trail.push([name(hub, lang), p + hub[0]]); }
  if (kind === 'article') trail.push([w.articles, `${p}/blog/`]);
  if (plain.startsWith('/about/') && plain !== '/about/') trail.push(['Michael Frickey', `${p}/about/`]);
  const crumbs = `<nav class="crumbs" aria-label="${w.crumbs}">${trail.map(([t, u]) => `<a href="${u}">${t}</a>`).join('')}</nav>`;

  // links beside the text
  let aside = '';
  if (area) {
    const near = posts.filter(x => x.url.startsWith(url)).slice(0, 5);
    aside = `<h2>${group[lang]}</h2><ul>${group.areas.map(a => a === area ? `<li aria-current="page">${name(a, lang)}</li>` : `<li>${link(a[0], name(a, lang), lang)}</li>`).join('')}</ul>`
      + (near.length ? `<h2>${w.reading}</h2><ul>${near.map(x => `<li><a href="${x.url}">${x.h1}</a></li>`).join('')}</ul>` : '');
  } else if (kind === 'article') {
    const dir = plain.replace(/[^/]+\/$/, ''), top = groups.flatMap(g => g.areas).find(a => a[0] === (dir === '/dmv-hearings/' ? '/traffic-lawyer-raleigh-nc/dmv-hearing/' : dir));
    const near = posts.filter(x => x.url !== url && x.url.startsWith(p + dir)).slice(0, 5);
    aside = `<h2>${w.related}</h2><ul>${link(top[0], name(top, lang), lang).replace(/^/, '<li>')}</li><li><a href="${p}/contact/">${w.contact}</a></li></ul>`
      + (near.length ? `<h2>${w.reading}</h2><ul>${near.map(x => `<li><a href="${x.url}">${x.h1}</a></li>`).join('')}</ul>` : '');
  }

  // lists that fill themselves in
  const body = me.body
    .replace('<!-- areas -->', () => `<div class="listing">${groups.map(g => `<section class="group"><h2>${g[lang]}</h2><ul>${g.areas.map(a => `<li>${link(a[0], `<b>${name(a, lang)}</b>`, lang)}<span>${lang === 'es' ? a[5] : a[3]}</span></li>`).join('')}</ul></section>`).join('')}</div>`)
    .replace('<!-- articles -->', () => `<div class="listing">${groups.map(g => {
      const mine = posts.filter(x => x.url.startsWith(p + g.hub) || (g.en === 'Driving' && x.url.startsWith(p + '/dmv-hearings/')));
      return `<section class="group"><h2>${g[lang]}</h2><ul>${mine.map(x => `<li><a href="${x.url}"><b>${x.h1}</b></a><span>${day(x.date, lang)}</span></li>`).join('')}</ul></section>`;
    }).join('')}</div>`)
    .replace('<!-- everything -->', () => {
      const list = (heading, some) => `<section class="group"><h2>${heading}</h2><ul>${some.map(x => `<li><a href="${x.url}">${x.home ? w.home : x.h1}</a></li>`).join('')}</ul></section>`;
      const mine = pages.filter(x => x.lang === lang && !x.hidden && x.kind !== 'article');
      return `<div class="listing plain">${list(w.areas, mine.filter(x => x.kind === 'area'))}${list(w.firm, mine.filter(x => x.kind !== 'area'))}${list(w.articles, posts)}</div>`;
    });

  const ask = `${p}/contact/${area ? `?charge=${encodeURIComponent(area[1])}` : ''}`;
  const contact = plain === '/contact/' ? piece(`contact.${lang}`)
    : `<section class="ask dark"><div class="wrap"><h2>${w.cta}</h2><p>${w.ctaText}</p><div class="btns">${TEL}<a class="btn line" href="${ask}">${w.ask}</a></div></div></section>`;

  const twin = lang === 'es' ? plain : '/es' + url, pair = pages.some(x => x.url === twin);
  const alternates = pair ? `<link rel="alternate" hreflang="en" href="${SITE}${plain}">\n<link rel="alternate" hreflang="es" href="${SITE}/es${plain}">\n<link rel="alternate" hreflang="x-default" href="${SITE}${plain}">\n` : '';
  const data = [json({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [...trail, [me.h1, url]].map(([t, u], i) => ({ '@type': 'ListItem', position: i + 1, name: t, item: SITE + u })) })];
  if (kind === 'article') data.push(json({ '@context': 'https://schema.org', '@type': 'Article', headline: me.h1, datePublished: me.date, author: { '@type': 'Person', name: 'Michael Frickey', url: `${SITE}/about/` }, publisher: { '@id': `${SITE}/#firm`, '@type': 'LegalService', name: 'Frickey Law Firm, PLLC' }, mainEntityOfPage: SITE + url }));

  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${attr(description)}">
${me.hidden ? '<meta name="robots" content="noindex">' : NOINDEX}
<meta name="theme-color" content="#f3f5fa">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="canonical" href="${SITE}${url}">
${alternates}<meta property="og:type" content="${kind === 'article' ? 'article' : 'website'}">
<meta property="og:site_name" content="Frickey Law Firm, PLLC">
<meta property="og:title" content="${attr(title)}">
<meta property="og:description" content="${attr(description)}">
<meta property="og:url" content="${SITE}${url}">
<meta property="og:image" content="${SITE}/og.jpg">
<meta property="og:locale" content="${lang === 'es' ? 'es_US' : 'en_US'}">
<meta name="twitter:card" content="summary_large_image">
${data.join('\n')}
<link rel="stylesheet" href="/src/site.css">
<script type="module" src="/src/page.js"></script>
</head>
<body class="inner">
<a class="skip" href="#top">${w.skip}</a>
${header(me, pages)}
<main id="top" tabindex="-1">
<div class="page__head"><div class="wrap">${crumbs}<h1>${esc(me.h1)}</h1>${kind === 'article' ? `<p class="byline">${w.by}, <time datetime="${me.date}">${day(me.date, lang)}</time></p>` : ''}</div></div>
<div class="wrap page__cols${aside ? '' : ' page__one'}"><div class="prose">
${body}
</div>${aside ? `<aside>${aside}</aside>` : ''}</div>
${contact}
</main>

${footer(me)}
</body></html>
`;
}

export function site() {
  return {
    name: 'frickey-pages',
    transformIndexHtml: { order: 'pre', handler(html, { path }) {
      if (path === '/404.html') return html;
      const pages = load(), me = pages.find(x => x.url === path.replace(/index\.html$/, ''));
      if (!me) return html;
      if (!me.home) return page(me, pages);
      return html.replace('<!-- header -->', () => header(me, pages)).replace('<!-- contact -->', () => piece(`contact.${me.lang}`)).replace('<!-- footer -->', () => footer(me));
    } },
    generateBundle() {
      const pages = load().filter(x => !x.hidden), has = u => pages.some(x => x.url === u);
      const rows = pages.map(({ url, lang }) => {
        const en = lang === 'es' ? url.slice(3) : url, es = '/es' + en;
        const pair = has(en) && has(es) ? `\n    <xhtml:link rel="alternate" hreflang="en" href="${SITE}${en}"/>\n    <xhtml:link rel="alternate" hreflang="es" href="${SITE}${es}"/>\n  ` : '';
        return `  <url><loc>${SITE}${url}</loc>${pair}</url>`;
      });
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${rows.join('\n')}\n</urlset>\n` });
    },
  };
}
