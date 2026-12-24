// Header and home-page hero card for the Foundation website, from the "She & Success Websites" design PDF (pages 9–12).
const ARR = '<svg class="hc-arr" viewBox="0 0 28 10" aria-hidden="true"><path d="M0 5h26M21.5 1l4.5 4-4.5 4" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>'
const NE = (c = 'hc-ne') => `<svg class="${c}" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 14 14 2M5 2h9v9" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>`

export const NAV: [string, string][] = [
  ['/programs-2', 'Our work'],
  ['/programs/mentorship-program', 'Mentorship'],
  ['/programs/workshops-training', 'Workshops'],
  ['/blog-stories-2', 'Resources'],
  ['/about', 'About us'],
]
const MORE: [string, string][] = [
  ['/', 'Home'],
  ['/sponsors-partners', 'Partners'],
  ['/advertise', 'Advertise'],
  ['/contact', 'Contact'],
]

export const HEADER = `<header class="xh fd-xh"><div class="xh-in">
<a class="xh-logo" href="/" aria-label="She &amp; Success Foundation, home"><img src="/hero/mark-dark.png" alt="" width="727" height="284"><span class="xh-word red">Foundation</span></a>
<nav class="xh-nav" id="xnav" data-xnav aria-label="Main">${NAV.map(([h, t]) => `<a href="${h}">${t}</a>`).join('')}${MORE.map(([h, t]) => `<a class="xh-monly" href="${h}">${t}</a>`).join('')}<a class="xh-monly" href="/get-involved">Get involved</a></nav>
<div class="xh-tools"><a class="xh-cta" href="/get-involved">Get involved ${ARR}</a><a class="xh-mlink" href="/get-involved">Get involved</a><button class="xh-burger" type="button" data-burger aria-controls="xnav" aria-expanded="false" aria-label="Open menu">Menu</button></div>
</div></header>`

const CTRL = `<div class="hc-ctrl"><span class="hc-count"><span class="now" data-now>01</span><span class="hc-bar"><i data-bar></i></span><span>03</span></span><button type="button" data-prev aria-label="Previous slide"><svg width="18" height="12" viewBox="0 0 18 12" aria-hidden="true"><path d="M17 6H2M6.5 1.5 2 6l4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.4"/></svg></button><button type="button" data-next aria-label="Next slide"><svg width="18" height="12" viewBox="0 0 18 12" aria-hidden="true"><path d="M1 6h15M11.5 1.5 16 6l-4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.4"/></svg></button><button type="button" class="hc-pause" data-pause>Pause</button></div>`

const qs = [
  ['Pricing', 'What should I charge?', '/programs/workshops-training'],
  ['Funding', 'Who could fund my idea?', '/blog-stories-2'],
  ['Mentorship', 'How do I find a mentor?', '/programs/mentorship-program'],
]
const ask = [
  ['What’s left after expenses?', 'Add up a typical month: money in, then rent, tools, tax and loan payments. What remains is what the business can afford to pay you. A mentor can check the numbers with you.'],
  ['What if my biggest client pays late?', 'Know how many weeks of bills you could cover today, and how many you would like to cover. Bring both numbers to your mentor and talk through payment terms and a cushion.'],
  ['Can I afford to hire help?', 'Start with the hours the help would free up, and what you would do with them. Then compare that with the full cost of the role. Workshops walk through the maths step by step.'],
]
const share = [
  ['Your time', 'Talk through a decision with a founder.'],
  ['Your expertise', 'Teach a workshop on a skill you use every day.'],
  ['Your network', 'Introduce two women who should meet.'],
]

export const HERO = `<section class="hc fd-hc" data-hero aria-roledescription="carousel" aria-label="Highlights">
<div class="hc-slides">
<div class="hc-slide hc-dark on" data-slide data-theme="dark" role="group" aria-roledescription="slide" aria-label="1 of 3">
  <div class="hc-panel"><figure class="hc-media r" style="--mwf:.58"><img src="/hero/fd-hero-toronto.jpg" alt="She &amp; Success community members celebrating together in Toronto" width="836" height="654" fetchpriority="high"><figcaption class="hc-chip">Our community in Toronto</figcaption></figure>
  <div class="hc-inner"><div class="hc-copy"><p class="hc-eb">Mentorship across Canada</p>
  <h1>Who do you call<br> <em>when it’s your call?</em></h1>
  <p class="hc-p">You’re setting a price, hiring your first employee or walking into a bank. Talk it through with a woman who’s been there.</p>
  <div class="hc-btns"><a class="hc-btn" href="/programs/mentorship-program">Explore mentorship ${ARR}</a><a class="hc-link" href="/get-involved">Become a mentor ${NE('ne')}</a></div></div></div></div>
  <div class="hc-strip light"><div class="hc-strip-top"><h2>What’s on your mind?</h2><a class="hc-more" href="/blog-stories-2">All resources ${ARR}</a></div>
  <div class="hc-qs">${qs.map(([k, t, h]) => `<a href="${h}"><span class="hc-k">${k}</span><span class="hc-t">${t}${NE()}</span></a>`).join('')}</div></div>
</div>
<div class="hc-slide hc-light hc-redbtn" data-slide data-theme="light" role="group" aria-roledescription="slide" aria-label="2 of 3" aria-hidden="true" inert>
  <div class="hc-panel"><figure class="hc-media r" style="--mwf:.56"><img src="/hero/fd-hero-notebook.jpg" alt="" width="880" height="635" loading="lazy"></figure>
  <div class="hc-inner"><div class="hc-copy"><p class="hc-eb">Our first workshop</p>
  <p class="hc-h" role="heading" aria-level="2">What can I<br> <em>pay myself?</em></p>
  <p class="hc-p">Sales change every month. Your bills don’t. Revisit Financial Clarity for Women in Business, our first workshop with Naila Qazi.</p>
  <div class="hc-btns"><a class="hc-btn" href="/programs/workshops-training">See workshop highlights ${ARR}</a></div></div></div></div>
  <div class="hc-strip"><div class="fd-q"><div><p class="hc-eb" style="margin-bottom:12px">For your next meeting</p><h2>Bring one question.</h2><p class="note">Here are three you can borrow.</p></div>
  <div class="hc-acc">${ask.map(([q, a], k) => `<details><summary><small>0${k + 1}</small>${q}</summary><p>${a}</p></details>`).join('')}</div></div></div>
</div>
<div class="hc-slide hc-light hc-redbtn fd-warm" data-slide data-theme="light" role="group" aria-roledescription="slide" aria-label="3 of 3" aria-hidden="true" inert>
  <div class="hc-panel"><figure class="hc-media r polar"><img src="/hero/fd-hero-polaroids.jpg" alt="Photos from the Women Entrepreneurship Knowledge Hub event: Dr. Wendy Cukier, Rechie Valdez and Kripa Anand" width="742" height="615" loading="lazy"></figure>
  <div class="hc-inner"><div class="hc-copy"><p class="hc-eb">For mentors and partners</p>
  <p class="hc-h" role="heading" aria-level="2">Make the<br> <em>introduction.</em></p>
  <p class="hc-p">A first buyer. A lender who understands her industry. A founder willing to talk numbers. One email from you could put them in the same conversation.</p>
  <div class="hc-btns"><a class="hc-btn" href="/get-involved">Become a mentor ${ARR}</a><a class="hc-link" href="/sponsors-partners">Partner with us ${NE('ne')}</a></div></div></div></div>
  <div class="hc-strip"><div class="hc-strip-top"><h2>What can you share?</h2></div>
  <div class="hc-qs">${share.map(([k, t]) => `<a href="/get-involved"><span class="hc-k" style="display:flex;justify-content:space-between">${k}${NE()}</span><span class="hc-plain">${t}</span></a>`).join('')}</div></div>
</div>
</div>
${CTRL}
</section>`
