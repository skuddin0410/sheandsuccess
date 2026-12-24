// Header and home-page hero card for the Awards website, from the "She & Success Websites" design PDF (pages 5–8).
// Used by design-convert.mjs: the header replaces each design page's header, the hero replaces the home page's first section.
const ARR = '<svg class="hc-arr" viewBox="0 0 28 10" aria-hidden="true"><path d="M0 5h26M21.5 1l4.5 4-4.5 4" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>'
const NE = '<svg class="hc-ne" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 14 14 2M5 2h9v9" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>'
const PLAY = '<span class="hc-play" aria-hidden="true"><svg width="12" height="12" viewBox="0 0 12 12"><path d="M3 1.5v9l7-4.5z" fill="currentColor"/></svg></span>'

const NAV = [
  ['/winners', '2026 winners'],
  ['/finalists', 'Finalists'],
  ['/categories', 'Categories'],
  ['/judging-panel', 'Judges'],
  ['/sponsors-partners', 'Partners'],
  ['/faq', 'FAQs'],
]
const MORE = [
  ['/', 'Home'],
  ['/about', 'About'],
  ['/contact', 'Contact'],
]

export function header(route) {
  const a = ([h, t], cls = '') => `<a${cls ? ` class="${cls}"` : ''} href="${h}"${h === route ? ' aria-current="page"' : ''}>${t}</a>`
  return `<header class="xh xh-dark aw-xh"><div class="xh-in">
<a class="xh-logo" href="/" aria-label="She &amp; Success Business Awards, home"><img class="xh-light" style="display:block" src="/img/hero/mark-light.png" alt="" width="724" height="285"><span class="xh-word gold">Business Awards</span></a>
<nav class="xh-nav" id="nav" data-xnav aria-label="Main">${NAV.map((n) => a(n)).join('')}${MORE.map((n) => a(n, 'xh-monly')).join('')}<a class="xh-monly" href="/nominate-now">2027 updates</a></nav>
<div class="xh-tools"><a class="xh-cta" href="/nominate-now">2027 updates ${ARR}</a><a class="xh-mlink" href="/nominate-now">Updates</a><button class="xh-burger" type="button" data-burger aria-controls="nav" aria-expanded="false" aria-label="Open menu">Menu</button></div>
</div></header>`
}

const W = [
  ['business-woman-of-the-year', 'Business Woman of the Year', 'Dr. Fatima Ebrahim-Jivraj'],
  ['women-in-tech', 'Women in Tech', 'Dr. Shari van de Pol'],
  ['women-in-finance', 'Women in Finance', 'Erin Sisko'],
  ['women-in-stem', 'Women in STEM Excellence', 'Maryam Sadeghi'],
  ['community-impact', 'Community Impact', 'Donor Drive 4 Dorothy'],
  ['sustainability-social-enterprise', 'Sustainability &amp; Social Enterprise', 'Equifruit'],
  ['women-in-real-estate-construction', 'Women in Real Estate &amp; Construction', 'Stephanie Murray'],
  ['black-business-woman-of-the-year', 'Black Businesswoman of the Year', 'Monique Sinclair'],
  ['indigenous-woman-entrepreneur', 'Indigenous Woman Entrepreneur of the Year', 'Starrlee Degrace'],
  ['lgbtq-woman-entrepreneur', 'LGBTQ+ Woman Entrepreneur of the Year', 'Shauna Muldrew'],
]

export function hero() {
  const top3 = W.slice(0, 3)
    .map(([id, c, n]) => `<a href="/winners#${id}"><span style="flex:1;min-width:0"><span class="hc-k">${c}</span><span class="hc-t">${n}</span></span>${NE}</a>`)
    .join('')
  const list = (from, to) =>
    W.slice(from, to)
      .map(([id, c, n], k) => `<li><a href="/winners#${id}"><span class="n">${String(from + k + 1).padStart(2, '0')}</span><span class="c">${c}</span><span class="nm">${n}</span>${NE}</a></li>`)
      .join('')
  return `<section class="hc aw-hc" data-hero aria-roledescription="carousel" aria-label="Highlights">
<div class="hc-slides">
<div class="hc-slide hc-gold on" data-slide data-theme="gold" role="group" aria-roledescription="slide" aria-label="1 of 3">
  <div class="hc-panel"><figure class="hc-media r" style="--mwf:.58"><img src="/img/hero/aw-hero-leaves.jpg" alt="" width="913" height="650" fetchpriority="high"></figure>
  <div class="hc-inner"><div class="hc-copy"><p class="hc-eb">Inaugural awards&nbsp;&nbsp;/&nbsp;&nbsp;2026</p>
  <h1>Her name,<br> <em>in lights.</em></h1>
  <p class="hc-p">A healthcare founder. A donor drive. A Fairtrade banana company. Meet the ten winners of our first national business awards.</p>
  <div class="hc-btns"><a class="hc-btn" href="/winners">Meet the 2026 winners ${ARR}</a><a class="hc-link" href="/#celebration">${PLAY}Watch the ceremony</a></div></div></div></div>
  <div class="hc-strip"><div class="hc-strip-top"><h2>The winners</h2><a class="hc-more" href="/winners">View all ten ${ARR}</a></div><div class="hc-cols">${top3}</div></div>
</div>
<div class="hc-slide hc-gold hc-tall" data-slide data-theme="gold" role="group" aria-roledescription="slide" aria-label="2 of 3" aria-hidden="true" inert>
  <div class="hc-panel aw2"><div class="aw2-l"><div class="aw2-lc"><p class="hc-eb">The winners</p><p class="hc-h" role="heading" aria-level="2">The class <em>of 2026.</em></p>
  <p class="hc-p">We called ten names on November 27. The work behind them took years.</p><a class="hc-more" href="/winners">Read their stories ${ARR}</a></div>
  <img class="aw2-leaves" src="/img/hero/aw-panel-leaves.jpg" alt="" width="507" height="420" loading="lazy"></div>
  <div class="aw2-r"><div class="aw2-top"><span class="aw2-k">Inaugural year</span><span class="aw2-tabs"><a href="/winners" aria-current="page">Winners</a><a href="/finalists">Finalists ${ARR}</a></span></div>
  <div class="aw2-list"><ol>${list(0, 5)}</ol><ol>${list(5, 10)}</ol></div>
  <div class="aw2-foot"><a class="hc-link" href="/#celebration">${PLAY}Watch the 2026 celebration</a><a class="hc-more" href="/judging-panel">How judging works ${ARR}</a></div></div></div>
</div>
<div class="hc-slide hc-gold" data-slide data-theme="gold" role="group" aria-roledescription="slide" aria-label="3 of 3" aria-hidden="true" inert>
  <div class="hc-panel"><figure class="hc-media l" style="--mwf:.55"><img src="/img/hero/aw-hero-2027.jpg" alt="" width="875" height="653" loading="lazy"></figure>
  <div class="hc-inner"><div class="hc-copy right"><p class="hc-eb">Chapter 2&nbsp;&nbsp;/&nbsp;&nbsp;Coming soon</p>
  <p class="hc-h" role="heading" aria-level="2">Whose name <em>came to mind?</em></p>
  <p class="hc-p">The woman who gave you your first contract. The one who just landed hers. Maybe it’s you.</p>
  <div class="hc-btns"><a class="hc-btn" href="/nominate-now">Get 2027 nomination updates ${ARR}</a></div></div></div></div>
  <div class="hc-strip"><div class="hc-side" style="padding-top:20px"><div><p class="hc-eb2">In case you missed it</p><h2>Our inaugural year</h2></div>
  <div class="hc-steps"><a href="/winners"><small>01</small><span>Meet the winners ${NE.replace('hc-ne', 'hc-ne in')}</span></a><a href="/finalists"><small>02</small><span>See the finalists ${NE.replace('hc-ne', 'hc-ne in')}</span></a><a href="/#celebration"><small>03</small><span>Watch the replay ${NE.replace('hc-ne', 'hc-ne in')}</span></a></div></div></div>
</div>
</div>
<div class="hc-ctrl"><span class="hc-count"><span class="now" data-now>01</span><span class="hc-bar"><i data-bar></i></span><span>03</span></span><button type="button" data-prev aria-label="Previous slide"><svg width="18" height="12" viewBox="0 0 18 12" aria-hidden="true"><path d="M17 6H2M6.5 1.5 2 6l4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.4"/></svg></button><button type="button" data-next aria-label="Next slide"><svg width="18" height="12" viewBox="0 0 18 12" aria-hidden="true"><path d="M1 6h15M11.5 1.5 16 6l-4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.4"/></svg></button><button type="button" class="hc-pause" data-pause>Pause</button></div>
</section>`
}
