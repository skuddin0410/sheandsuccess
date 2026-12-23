# She & Success Business Awards website

Plain HTML, CSS and JavaScript. No build step and no framework. Upload the whole folder to any web host; `index.html` is the home page. To preview, open `index.html` in a browser.

## What is inside
- 12 pages: index, winners, finalists, about, categories, judging-panel, sponsors-partners, nominate-now, faq, contact, privacy, terms-of-service
- `site.css`: all styles (brand colours are at the top)
- `site.js`: menu, slideshow, finalist search, form checks, cookie settings
- `img/`: site photos, logos, magazine covers, winner certificates
- `judges/`: 24 judge photos

The header and footer are repeated in every page, so a change to either must be made in all 12 files.
Fonts (Cormorant Garamond, Hanken Grotesk) load from Google Fonts.

## To do before launch
1. **Connect the forms.** They check the fields but send nothing. The code is in `site.js` under "Forms". Each has `data-form`:
   - Newsletter: footer of every page
   - 2027 updates: index.html and nominate-now.html
   - Partnership interest: sponsors-partners.html
   - Contact: contact.html

   The inputs have ids but mostly no `name` attributes; add names if your form service needs them. Add spam protection. Replace the "Preview only" message once connected.
2. **Privacy page.** It names Netlify as host and form processor. Update it if you use another provider.
3. **Cookie settings.** Only the visitor's choice is saved (`ss_analytics` in localStorage). No analytics are installed.
4. **SEO.** Add canonical links, social sharing tags, a sitemap and a 404 page once the domain is confirmed.

## Content still to come from the She & Success team
- Photos or logos for 9 winners (certificates are shown for now) and most finalists (initials are shown)
- Winner stories, testimonials, celebration video, other partner logos
- Names to confirm: "Intent Stone Design958" (Stephanie Murray); "Starrlee Degrace" spelling; "Helen Mentis" and "Helen & Kosta Mentis" (possible duplicate); Steve Burchell's category
- Written approval for published names, titles and photos, as the privacy page states
