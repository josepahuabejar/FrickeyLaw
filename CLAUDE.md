# Frickey Law Firm website

Static site built with Vite. No server, database, login or secret keys. The home pages are `index.html` and `es/index.html`. Every other page is a folder with its own `index.html`, at the same address as on the firm's old site. Spanish pages are the same folders inside `es/`.

- `npm install`, then `npm run dev` to work, `npm run build` to publish (output in `dist/`).
- Pushing `main` to GitHub publishes the live site on Vercel. Pushing any other branch only makes a private preview.
- Any text change goes in the English and the Spanish page. The articles too.
- An inner page holds one comment line of details (title, description, heading) and its text. `layout/site.js` adds the head, header, side links and footer. To add a page, copy a similar folder.
- `layout/areas.js` is the list of practice areas used by the menus, footer and lists. `layout/contact.*.html` holds the form and office hours, and `layout/footer.*.html` the footer. Hours are also in the home pages (the pocket card and the JSON-LD line), `src/main.js`, and the consultation text in `layout/site.js`.
- `src/main.js` runs the home page, `src/page.js` the inner pages, `src/common.js` the menu, form and Google tags for both, `src/scene.js` is the 3D tower (loads on first scroll), `src/site.css` is all the styling.
- Videos, photos and `robots.txt` are in `public/`. `sitemap.xml` is written by the build.
- Google Tag Manager, Analytics and Ads run only on frickeylaw.com. They count a lead when `/contact/thank-you/` opens, so the form must keep ending there.
- `vercel.json` holds the redirects from old addresses and the security headers. Keep them strict: no inline scripts, no inline `style=""`, no scripts from other sites except the Google tags. If something new is needed, allow only that one address.
- Keep the code simple. No new packages unless there is no other way.
- Never put API keys or passwords in this project. Everything here is public once it is live.
- Do not invent legal claims, case results, awards or reviews.

## Before launch (needs Mike's written approval)

1. Replace `YOUR_FORM_ID` in `layout/contact.en.html` and `layout/contact.es.html` with the real Formspree form ID. Send a test from each language and confirm it reaches the firm.
2. Delete the `noindex` line in `index.html` and `es/index.html`, and change `NOINDEX` to `''` in `layout/site.js`. Leave the one in `404.html`.
3. In `layout/footer.en.html` and `layout/footer.es.html`, remove the "Redesign concept... not the firm's live website" sentences and the "Current site" link. Keep "general information, not legal advice".
4. Delete the `id="said"` preview message in both `layout/contact` files and the `YOUR_FORM_ID` line in `src/common.js`.
5. Check https://frickeylaw.com/sitemap_index.xml for pages added since December 29, 2026. Every page there on that date exists here or has a redirect in `vercel.json`.
6. Mike approves the privacy policy, which now covers the form, Formspree and the Google tags.
7. After launch, submit `sitemap.xml` in Google Search Console.
8. On the live site, use Tag Manager's preview mode to confirm a sent form and a phone tap are counted.
