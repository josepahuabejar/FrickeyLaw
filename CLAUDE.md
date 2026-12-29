# Frickey Law Firm website

Static site built with Vite. No server, database, login or secret keys. English is `index.html`, Spanish is `es/index.html`.

- `npm install`, then `npm run dev` to work, `npm run build` to publish (output in `dist/`).
- Any text change goes in both `index.html` and `es/index.html`.
- `src/main.js` runs the page, `src/scene.js` is the 3D tower (loads on first scroll), `src/site.css` is all the styling.
- Videos, photos, `robots.txt` and `sitemap.xml` are in `public/`.
- `vercel.json` holds the security headers. Keep them strict: no inline scripts, no inline `style=""`, no scripts from other sites. If something new is needed, allow only that one address.
- Keep the code simple. No new packages unless there is no other way.
- Never put API keys or passwords in this project. Everything here is public once it is live.
- Do not invent legal claims, case results, awards or reviews.

## Before launch (needs Mike's written approval)

1. Replace `YOUR_FORM_ID` in both pages with the real Formspree form ID. Send a test from each page and confirm it reaches the firm.
2. Delete the `noindex` line in `index.html` and `es/index.html`. Leave the one in `404.html`.
3. In both footers, remove the "Redesign concept... not the firm's live website" sentences and the "Current site" link. Keep "general information, not legal advice".
4. Delete the `id="said"` preview message in both pages and the `YOUR_FORM_ID` line in `src/main.js`.
5. The current site is WordPress and Google already knows the pages below. Each one must keep working at the same address, or get a permanent (301) redirect to a page on the same topic. Do not send them all to the home page. Add the ones we keep to `sitemap.xml`, and link to them from the charges list or footer.

```
/about/  /about/reviews/  /case-results/  /practice-areas/  /contact/
/criminal-defense-attorney-raleigh-nc/
/criminal-defense-attorney-raleigh-nc/felony-lawyer/
/criminal-defense-attorney-raleigh-nc/misdemeanor-lawyer/
/criminal-defense-attorney-raleigh-nc/juvenile-delinquency/
/criminal-defense-attorney-raleigh-nc/post-release-supervision/
/criminal-defense-attorney-raleigh-nc/probation-violation-lawyer/
/raleigh-drug-possession-attorney/  /raleigh-white-collar-crime-lawyer/  /raleigh-expungement-lawyer/
/traffic-lawyer-raleigh-nc/  /traffic-lawyer-raleigh-nc/speeding-ticket/
/traffic-lawyer-raleigh-nc/red-light-violations/  /traffic-lawyer-raleigh-nc/dwi-dui/
/traffic-lawyer-raleigh-nc/dmv-hearing/
/raleigh-personal-injury-lawyer/
/raleigh-personal-injury-lawyer/workers-compensation-lawyer/
/raleigh-personal-injury-lawyer/wrongful-death-lawyer/
/privacy-policy/  /terms-and-conditions/  /dmca-policy/  /sitemap/
```

There are also blog posts. Get the full list from https://frickeylaw.com/sitemap_index.xml.

6. The privacy policy must mention the contact form and Formspree.
7. After launch, submit `sitemap.xml` in Google Search Console.
