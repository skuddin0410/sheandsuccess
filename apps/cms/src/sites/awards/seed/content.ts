/**
 * The content of the current sheandsuccessawards.ca site, word for word, as CMS data.
 * Pictures are files in apps/cms/seed-files ({ __img: 'img/…' }); the seed uploads them to the media library.
 * Long lists (categories, judges, packages, FAQs) come from extracted.json, read out of the original pages.
 */
import { readFileSync } from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

/* eslint-disable @typescript-eslint/no-explicit-any */
const dirname = path.dirname(fileURLToPath(import.meta.url))
const X = JSON.parse(readFileSync(path.resolve(dirname, 'extracted.json'), 'utf8'))

export type ImgRef = { __img: string; alt: string }
const I = (file: string, alt = ''): ImgRef => ({ __img: file.includes('/') ? file : `img/${file}`, alt })
const L = (label: string, href: string, newTab = false) => ({ label, href, newTab })
const NOM = '/nominate-now'

/* ------------------------------------------------------------------ settings */

export const siteSettings = {
  nominationStatus: 'closed',
  nominationYear: 2026,
  nominationFormUrl: 'https://forms.canadiansme.ca/sheandsuccess2026-nominate-a-small-business',
  statusMessages: {
    open: { title: 'Nominations are open', text: 'Nominations are free and merit based. The form opens in a new tab on our nomination partner site.' },
    upcoming: { title: 'Nominations open soon', text: 'The next nomination window has not opened yet. Sign up for updates to hear when it does.' },
    closed: {
      title: 'Nominations are closed',
      text: 'The 2026 nomination deadline (September 30, 2026) has passed. All submissions are locked. Dates for the next cycle have not yet been published.',
    },
  },
  timeline: [
    { month: 'February', title: 'Nominations Open', text: 'The deadline passes on Sept 30th at midnight EST. All submissions are locked and verification begins.' },
    { month: 'September', title: 'Nominations Closed', text: 'The nomination deadline has passed. All submissions are now locked, and the verification process has begun.' },
    { month: 'October', title: 'Judging underway', text: 'Expert judges from across Canada evaluate every nomination with rigor and care. The selection process moves forward in August.' },
    { month: 'October', title: 'Finalists announced', text: 'Finalists are revealed and the nation learns who will be honored. Media coverage amplifies their stories and impact.' },
    {
      month: 'November',
      title: 'Virtual Celebrations',
      text: 'The inaugural She & Success Awards virtual gala was scheduled for November 27th, 2026, bringing together founders, investors, media, and allies to celebrate and recognize outstanding women, honor excellence, and spotlight achievements in leadership, entrepreneurship, and success.',
    },
  ],
  logo: I('logo.png', 'She & Success Business Awards'),
  logoAlt: 'She & Success Business Awards',
  contactEmail: 'info@sheandsuccess.ca',
  mediaKitUrl: 'https://docsend.com/v/yzwq9/sheandsuccess-media-kit',
  newsletterText: 'Get updates on nominations, judging, and virtual gala details.',
  consentText: 'I agree to receive email updates from She & Success Business Awards. We respect your inbox. Unsubscribe anytime.',
  socials: [
    { network: 'facebook', label: 'Facebook', href: 'https://www.facebook.com/sheandsuccessbusinessmagazine/' },
    { network: 'instagram', label: 'Instagram', href: 'https://www.instagram.com/sheandsuccess_businessmagazine/' },
    { network: 'x', label: 'X (Twitter)', href: 'https://x.com/shesuccessmag' },
    { network: 'linkedin', label: 'LinkedIn', href: 'https://linkedin.com/company/she-and-success-business-magazine' },
  ],
  copyright: '© 2026 Cmarketing Inc. All rights reserved.',
}

export const navigation = {
  main: [
    L('Home', '/'),
    L('About', '/about'),
    L('Apply Now', '/categories'),
    L('Sponsorship', '/sponsors-partners'),
    L('Judging panel', '/judging-panel'),
    L('FAQs', '/faq'),
    L('Contact Us', '/contact'),
  ],
  footer: [
    {
      title: 'Nominate',
      links: [L('Home', '/'), L('Categories', '/categories'), L('Sponsorships', '/sponsors-partners'), L('Self-nominate', NOM), { ...L('Media kit', 'https://docsend.com/v/yzwq9/sheandsuccess-media-kit', true), special: 'mediaKit' }],
    },
    {
      title: 'Sponsor',
      links: [{ ...L('Sponsorship deck', '/sponsors-partners'), special: 'deck' }, L('Partner with us', '/sponsors-partners'), L('About', '/about'), L('Contact', '/contact')],
    },
  ],
}

/* ------------------------------------------------------------------ pages */

const seo = (title: string, description: string) => ({ title, description })

export const homepage = {
  hero: {
    heading: 'Celebrating Canadian women driving progress.',
    text: 'The She & Success Business Awards recognize the outstanding contributions of women entrepreneurs, founders, executives, creators, and community leaders who are transforming the landscape of business and society. This pioneering national awards program is the first of its kind, and it begins with your participation.',
    button: L('Sponsor', '/sponsors-partners'),
    image: I('home-hero-a.jpeg', 'Three smiling women standing and hugging in a bright workspace.'),
  },
  moment: {
    tagline: 'The moment',
    heading: "Canada's inaugural national honors",
    text: 'Celebrating women who build, lead, and inspire across every sector and region',
    image: I('home-hero-b.jpeg'),
    stats: [
      { value: '1st', label: 'National awards program celebrating women leaders' },
      { value: '10', label: 'Award categories spanning every industry and sector' },
    ],
  },
  powered: {
    heading: 'Powered by',
    issues: [
      { image: I('magazine-cover-oct-2025.jpg', 'She & Success Business Magazine — October issue cover'), label: 'She & Success Business Magazine, October issue', href: 'https://read.canadiansme.ca/read?issue=she-and-success-she-and-success-business-magazine-october-2025-edition-a9dc' },
      { image: I('magazine-cover-jan-2026.jpg', 'She & Success Business Magazine — January 2026 issue cover'), label: 'She & Success Business Magazine, January 2026 issue', href: 'https://issuu.com/canadiansme/docs/she_success_business_magazine_january_2026' },
      { image: I('magazine-cover-dec-2025.jpg', 'She & Success Business Magazine — December issue cover'), label: 'She & Success Business Magazine, December issue', href: 'https://read.canadiansme.ca/read?issue=she-and-success-she-and-success-business-magazine-december-2025-editio-bdd3' },
    ],
  },
  origin: {
    tagline: 'Origin',
    heading: 'Why She & Success Business Awards exists',
    text: "Canada's women leaders are making significant impacts in business and communities, yet their achievements often remain unrecognized. The She & Success Business Awards aim to highlight and celebrate these contributions.",
    button: L('Learn', '/about'),
    image: I('home-origin.jpeg'),
  },
  process: [
    { tab: 'Nominate freely', tagline: 'Process', heading: 'Tell us about the women reshaping your world', text: 'Nominate a woman leader by providing her name, background, and contributions. The process is free and open to all, ensuring merit-based recognition.', buttonKind: 'nominate', image: I('home-step1.jpeg') },
    { tab: 'Judging rigor', tagline: 'Standards', heading: 'Each nomination is evaluated with precision', text: 'Judges from across Canada evaluate each nomination based on criteria like impact, innovation, and leadership, ensuring a fair and thorough process.', buttonKind: 'link', button: L('Learn', '/judging-panel'), image: I('home-step2.jpeg') },
    { tab: 'Celebration earned', tagline: 'Recognition', heading: 'Winners shine on a national stage', text: 'Finalists are announced in October, and winners are celebrated at the inaugural virtual gala. This event highlights their achievements and provides national media coverage, amplifying their stories and inspiring future leaders.', buttonKind: 'link', button: L('Explore', '/about'), image: I('home-step3.jpeg') },
  ],
  impact: {
    tagline: 'Impact',
    heading: 'Why recognition matters right now',
    text: 'Women leaders shape markets, build futures, and strengthen communities. They deserve a stage that matches their ambition. This awards program exists to make that happen.',
    button: L('Learn more', '/about'),
    image: I('home-impact.jpeg'),
  },
  pillars: {
    tagline: 'Our pillars',
    heading: 'Three core principles that form the foundation of our initiatives',
    text: 'We believe women leaders deserve platforms that amplify their work and impact across Canada and beyond',
    button: L('Explore', '/about'),
    items: [
      { image: I('pillar-empower.jpeg'), title: 'Empower women leaders', text: 'Create visibility and opportunity for the women shaping Canadian business and society' },
      { image: I('pillar-recognize.jpeg'), title: 'Recognize true excellence', text: 'Honor achievement with credibility, rigor, and the respect these leaders have earned' },
      { image: I('pillar-community.jpeg'), title: 'Build lasting community', text: 'Connect women leaders with peers, mentors, investors, and allies who fuel growth' },
    ],
  },
  timeline: {
    tagline: 'Timeline',
    heading: 'Key dates for the inaugural year',
    text: 'Nominations open and the call goes out across Canada. Tell us about the women leaders reshaping your industry and community.',
    button: L('View all', '/categories'),
  },
  categories: {
    tagline: 'Categories',
    heading: 'Ten award categories celebrating diverse paths',
    text: 'From tech founders to social entrepreneurs, from corporate executives to creative visionaries—we honor women leading across every industry and community',
  },
  steps: {
    image: I('home-steps.jpeg'),
    items: [
      { icon: 'person', title: 'Step one: nominate', text: 'Tell us about a woman leader you admire or nominate yourself for consideration' },
      { icon: 'arrow', title: 'Step two: review', text: 'Our team verifies nominations and expert judges evaluate each candidate against clear criteria' },
      { icon: 'document', title: 'Step three: celebrate', text: 'Finalists are announced and winners honored at the virtual gala with national media coverage' },
    ],
  },
  cta: {
    heading: 'Ready to nominate?',
    textOpen: 'Tell us about a woman leader who deserves recognition.',
    textClosed: 'Nominations are closed. Tell us about a woman leader who deserves recognition when the next cycle opens.',
    button: L('Sponsor', '/sponsors-partners'),
  },
  faq: { heading: 'FAQ', text: 'Find answers to common questions about nominations, judging, and the virtual gala', moreHeading: 'More questions', moreText: 'Have more questions? Contact us' },
  seo: seo('She & Success Awards | Celebrating Canadian Women Leaders', 'She & Success Awards celebrates women entrepreneurs, leaders, and innovators across Canada. Recognizing excellence, impact, and success in business and leadership.'),
}

export const aboutPage = {
  hero: {
    tagline: 'Foundation',
    heading: 'Celebrating women who lead across Canada',
    text: 'Women entrepreneurs and leaders shape industries, build communities, and drive change. Yet recognition often passes them by. She & Success Business Awards exists to change that, creating a stage where their achievements are seen, celebrated, and amplified.',
    button: L('Learn more', '/categories'),
    image: I('about-hero.jpeg'),
  },
  team: { tagline: 'Leadership', heading: 'Meet the team', text: 'The team behind She & Success Business Awards' },
  story: [
    { tab: 'The mission', tagline: 'Foundation', heading: 'Why we started this', text: 'Women leaders deserve more than a moment. They deserve a platform that recognizes their work, amplifies their stories, and opens doors for those coming behind them.', image: I('about-mission.jpeg') },
    { tab: 'The process', tagline: 'Transparent', heading: 'How we choose the best', text: 'Every nomination is reviewed by respected judges across industries. We look for impact, innovation, and the kind of leadership that changes things.', image: I('about-process.jpeg') },
    { tab: 'The celebration', tagline: 'Momentum', heading: 'Where excellence meets community', text: "The gala brings together Canada's most influential women leaders, partners, and supporters for an evening that honors achievement and builds lasting connections.", image: I('about-celebration.jpeg') },
  ],
  magazine: {
    tagline: 'Recognition',
    heading: 'Powered by She & Success Business Magazine',
    text: "She & Success is more than a magazine; it's a community. We believe that by connecting with one another—through our publication, podcast, and annual summit—we can foster a powerful ecosystem of support and mentorship.",
    button: L('Learn More', 'https://sheandsuccess.ca/', true),
    image: I('magazine-cover-dec-2025.jpg', 'She & Success Business Magazine — December 2025 cover'),
  },
  whyNow: {
    heading: 'Why this matters now',
    text: "Visibility changes everything. When women leaders are recognized and celebrated, doors open for others. This is about building momentum, creating networks, and showing the next generation what's possible.",
    image: I('about-why-now.jpeg'),
  },
  principles: {
    tagline: 'Principles',
    heading: 'Built on what matters most',
    text: 'Every decision we make reflects our commitment to recognizing excellence, maintaining integrity, and building something that lasts.',
    button: L('Sponsor', '/sponsors-partners'),
    items: [
      { image: I('value-empowerment.jpeg'), title: 'Empowerment', text: 'We lift women leaders up and create space for their voices to be heard.' },
      { image: I('value-credibility.jpeg'), title: 'Credibility', text: 'Our process is transparent, our judges are respected, and our awards mean something real.' },
      { image: I('value-inclusion.jpeg'), title: 'Inclusion', text: 'Excellence exists across every industry, background, and community in Canada.' },
    ],
  },
  numbers: {
    tagline: 'Impact',
    heading: 'The numbers behind our first year',
    text: "In our inaugural year, we've built something real. These numbers reflect the energy and momentum behind recognizing Canada's women leaders.",
    stats: [
      { value: '10', label: 'Award categories' },
      { value: '10+', label: 'Founding partners' },
      { value: 'All', label: 'Provinces represented' },
    ],
  },
  benefits: {
    items: [
      { title: 'Visibility matters', text: 'Recognition opens doors and creates opportunities for women across industries.' },
      { title: 'Build your network', text: "Connect with fellow leaders and founders who are shaping Canada's future." },
      { title: 'Create lasting legacy', text: 'Be part of a movement that celebrates excellence and inspires the next generation.' },
      { title: 'Amplify your impact', text: 'Share your story with a national audience of leaders and decision makers.' },
    ],
    image: I('about-cta.jpeg'),
  },
  cta: { line1: 'Ready to nominate?', line2: 'Join the movement', text: "Celebrate the women leaders shaping Canada's future across every industry and community." },
  seo: seo(
    'About She & Success Awards | Celebrating Women Leaders in Canada',
    'Learn about the She & Success Awards — a national platform recognizing and amplifying the achievements of women entrepreneurs and leaders across Canada. Discover our mission, team, process, and why celebrating women’s success matters.',
  ),
}

export const categoriesPage = {
  hero: {
    tagline: 'Foundation',
    heading: 'Celebrating women who lead across Canada',
    text: 'Women entrepreneurs and leaders are crucial in shaping industries and communities, yet often go unrecognized. The She & Success Business Awards aim to change this by celebrating their achievements.',
    button: L('Learn more', '/about'),
    image: I('categories-hero.jpeg'),
  },
  intro: {
    heading: 'Meet the 10 categories of impact',
    text: "Each award recognizes a different kind of leadership. Whether you're building from the ground up, leading at the highest level, or moving culture forward, there's a place here for your story.",
  },
  cta: { line1: 'Ready to nominate?', line2: 'Start the process', text: 'Nominate a woman leader you admire or put yourself forward for recognition.', button: L('Sponsor', '/sponsors-partners') },
  faq: { heading: 'FAQs', text: 'Questions about our categories? Find answers below or reach out directly.', moreHeading: 'More questions?', moreText: "Still searching for answers? We're here." },
  seo: seo('Award Categories | She & Success Business Awards', 'Explore the award categories for the She & Success Business Awards, recognizing women leaders, founders, and entrepreneurs across key areas of impact and leadership.'),
}

export const sponsorshipPage = {
  hero: {
    heading: 'Founding sponsors matter',
    text: "Be part of Canada's first celebration of women leaders who are changing business and community. Your partnership powers the She & Success Business Awards and reaches thousands of entrepreneurs, executives, and innovators across the nation.",
  },
  reasons: {
    items: [
      { title: 'Build real credibility', text: "Align your brand with Canada's most ambitious women leaders and innovators." },
      { title: 'Reach thousands nationwide', text: 'Connect with entrepreneurs, executives, and decision-makers across every province.' },
      { title: 'Lead the movement forward', text: 'Be counted among the founding partners who saw the moment and acted.' },
    ],
    button: L('Contact us', '#inquiry'),
    image: I('sponsor-hero.jpeg'),
  },
  why: {
    tagline: 'Why partner',
    heading: 'What your investment delivers',
    text: 'Every sponsorship tier comes with measurable visibility, event presence, and year-round recognition across our growing platform and community.',
    button: L('Learn more', '/about'),
    items: [
      { image: I('sponsor-1.jpeg'), title: 'Your brand reaches decision-makers', text: 'Thousands of leaders and innovators see your commitment to women in business.' },
      { image: I('sponsor-2.jpeg'), title: 'You shape the conversation', text: "Founding partners help define what excellence looks like in Canada's entrepreneurial landscape." },
      { image: I('sponsor-3.jpeg'), title: 'Community trust follows', text: 'Association with the Business Awards signals that your organization backs real change.' },
    ],
  },
  packages: { tagline: 'Invest', heading: 'Sponsorship packages', text: "Partner with us and reach Canada's most influential women leaders", championHeading: 'Category Champion Partner' },
  inquiry: {
    tagline: 'Get in touch',
    heading: 'Sponsorship inquiry',
    text: "Tell us about your organization and the package you're interested in. Our partnerships team will get back to you.",
    phoneLine: 'Prefer to call? Sponsorships: [+1 647 395-7552](tel:+16473957552) or [+1 437 778 4446](tel:+14377784446)',
  },
  cta: { line1: 'Ready to lead', line2: 'Join the founding partners', text: 'Download the full sponsorship deck and see exactly how your investment shapes this movement', deckLabel: 'Download deck', button: L('Contact us', '/contact') },
  seo: seo(
    'She & Success Awards — Sponsors & Partners Opportunities in Canada',
    'Discover sponsorship and partnership opportunities with the She & Success Business Awards — align your brand with Canada’s leading women entrepreneurs, access nationwide visibility, and support women in business growth.',
  ),
}

export const judgingPage = {
  hero: {
    heading: 'Meet the judges',
    text: "The women leading this year's She & Success Business Awards bring decades of experience across business, innovation, and community impact. Their expertise ensures every nomination receives thoughtful consideration and every winner truly deserves the recognition.",
  },
  intro: {
    tagline: 'Integrity',
    heading: "The women shaping this year's awards",
    text: 'Our judges are trailblazers—industry leaders, founders, executives, and advocates committed to fairness and integrity. Each brings a distinct perspective and deep expertise to ensure every nomination receives the consideration it deserves.',
    button: L('Learn', '/about'),
    image: I('judging-hero.jpg'),
  },
  standards: {
    tagline: 'Standards',
    heading: 'What guides our judging process',
    text: "We built this awards program on principles that matter. Our judges evaluate every nomination against the same rigorous standards, ensuring recognition goes to those who've truly earned it.",
    items: [
      { image: I('judging-diversity.jpg'), title: 'Diversity and inclusion', text: 'We seek judges from different industries, backgrounds, and regions to bring varied perspectives to every decision.' },
      { image: I('judging-transparency.jpg'), title: 'Transparency in evaluation', text: 'Our criteria are clear, our process is documented, and our judges operate without bias or conflict of interest.' },
      { image: I('judging-excellence.jpg'), title: 'Excellence in leadership', text: "We recognize women who've demonstrated measurable impact, innovation, and a commitment to lifting others up." },
    ],
  },
  panel: {
    tagline: 'Judges',
    heading: 'Meet the panel',
    text: 'Each judge brings real expertise and conviction.',
    year: '2026',
    joinHeading: 'Join our panel',
    joinText: "We're building next year's judging team now.",
    joinButton: L('Express interest', '/contact?topic=judge'),
  },
  cta: { heading: 'Ready to nominate?', text: 'The judges are waiting to hear about the women leaders you admire.' },
  seo: seo(
    'Judging Panel | She & Success Business Awards',
    'Meet the judging panel of the She & Success Business Awards — founders, executives, and advocates who evaluate every nomination against the same rigorous standards.',
  ),
}

export const faqPage = {
  hero: {
    heading: 'Questions answered',
    text: "Everything you need to know about nominating, sponsoring the awards, and attending the gala. If you don't find what you're looking for, reach out to us directly.",
  },
  faq: { heading: 'Questions', text: 'Find answers about nominations, sponsorships, judging, and the gala event.', moreHeading: 'Still have questions?', moreText: "Didn't find your answer here?" },
  cta: { line1: 'Ready to', line2: 'get involved?', text: 'Nominate a woman leader, sponsor the awards, or stay in the loop with our latest news.', button: L('Subscribe', 'https://sheandsuccess.ca/subscription/', true) },
  seo: seo('FAQs | She & Success Business Awards', 'Find answers to common questions about nominations, judging, categories, timelines, and the virtual She & Success Business Awards ceremony.'),
}

const both = [L('kripa@canadiansme.ca', 'mailto:kripa@canadiansme.ca'), L('raoof@canadiansme.ca', 'mailto:raoof@canadiansme.ca')]
export const contactPage = {
  hero: {
    heading: "Let's connect",
    text: "Have questions about nominations, sponsorships, or the virtual gala? We're here to help. Reach out and let's build something remarkable together.",
  },
  groups: [
    { icon: 'mail', title: 'General', text: 'For nominations, questions about categories, and general inquiries', lines: both },
    { icon: 'phone', title: 'Sponsorships', text: 'For partnership and sponsorship opportunities with She & Success Business Awards', lines: [L('+1 647 395-7552', 'tel:+16473957552'), L('+1 437 778 4446', 'tel:+14377784446')] },
    { icon: 'mail', title: 'Media', text: 'For press inquiries, interviews, and media partnership requests', lines: both },
  ],
  form: {
    tagline: 'Connect',
    heading: 'Get in touch',
    text: "Questions about nominating, becoming a sponsor, or attending the virtual gala? We're listening.",
    email: 'info@sheandsuccess.ca',
    phones: '[+1 647 395 7552](tel:+16473957552) / [+1 437 778 4446](tel:+14377784446)',
    address: 'Unit 202 - 6345 Dixie Rd, Mississauga, ON L5T 1M9',
    topics: ['Nominating someone', 'Sponsoring the awards', 'Media partnership', 'General inquiry', 'Community partnership', 'Other'].map((text) => ({ text })),
  },
  cta: { line1: 'Ready to celebrate', line2: 'women leaders?', text: "Whether you're nominating, building a partnership, or joining us at the gala, let's connect.", button: L('Become a Founding Sponsor', '/sponsors-partners') },
  seo: seo('Contact Us | She & Success Business Awards', 'Get in touch with the She & Success Business Awards team for questions about nominations, partnerships, judging, or the virtual awards ceremony.'),
}

export const nominatePage = {
  hero: {
    heading: 'Nominate a woman who inspires success',
    text: 'Recognize the entrepreneurs, founders, and leaders transforming Canada through innovation and impact. Every nomination celebrates the women building the future.',
    image: I('home-step1.jpeg'),
  },
  who: {
    heading: 'Who can be nominated',
    text: 'Women entrepreneurs, founders, co-founders, and business leaders at any stage. Startups, small businesses, and growing enterprises all qualify. Nominations come from anyone, including the nominee herself.',
    button: L('See categories', '/categories'),
    image: I('nominate-who.jpeg'),
  },
  how: {
    items: [
      { title: 'Submit your nomination', text: 'Fill out the online form with nominee details and your story of why she deserves recognition.' },
      { title: 'Our jury reviews', text: 'A panel of respected leaders evaluates each nomination against clear criteria and impact measures.', link: L('Meet the judging panel', '/judging-panel') },
    ],
    image: I('nominate-steps.jpeg'),
  },
  timeline: homepage.timeline,
  faq: { heading: 'Questions', text: 'Find answers about the nomination process and eligibility requirements.', moreHeading: 'Need more help?', moreText: 'Reach out to our team for support.' },
  cta: { heading: "Help us celebrate Canada's women leaders", text: 'Every nomination amplifies the voices and achievements of women building the future. Make it count.', button: L('Learn more', '/about') },
  seo: seo(
    'Nominate Now | She & Success Business Awards',
    'Nominate a woman leader for the She & Success Business Awards. Nominations are free and merit based. See the current nomination status and how the process works.',
  ),
}

/* ------------------------------------------------------------------ collections */

const HOME_CARDS: Record<string, { eyebrow: string; title?: string; text?: string; featured?: boolean; order: number }> = {
  'business-woman-of-the-year': { eyebrow: 'Recognition', title: 'Business woman\nof the Year', order: 1 },
  'women-in-finance': { eyebrow: 'Pathways', order: 2 },
  'black-business-woman-of-the-year': { eyebrow: 'Vision', title: 'Black Businesswoman\nof the Year', text: 'Excellence, Resilience, and Legacy. Ten categories. One mission. Celebrate them all.', featured: true, order: 3 },
  'women-in-tech': { eyebrow: 'Leadership', order: 4 },
  'community-impact': { eyebrow: 'Impact', order: 5 },
}

export const categories = (X.categories as any[]).map((cat, i) => {
  const h = HOME_CARDS[cat.id]
  return {
    name: cat.name,
    anchor: cat.id,
    tagline: cat.tag,
    description: cat.desc,
    image: I(cat.img.split('/').pop()),
    order: i + 1,
    home: h ? { show: true, featured: Boolean(h.featured), eyebrow: h.eyebrow, title: h.title || '', text: h.text || '', order: h.order } : { show: false },
  }
})

export const judges = (X.judges as any[]).map((j, i) => ({ name: j.name, role: j.role, bio: j.bio, photo: I(`judges/${j.img.split('/').pop()}`, j.name), year: '2026', order: i + 1 }))

export const packages = (X.tiers as any[]).map((t, i) => ({
  name: t.name,
  heading: t.name === 'Presenting Partner' ? 'Presenting partner - Exclusive' : '',
  tagline: t.tag,
  price: t.price,
  features: (t.features as string[]).map((text) => ({ text })),
  placement: t.badge === 'Category' ? 'champion' : 'grid',
  order: i + 1,
}))

export const team = [
  { name: 'SK Uddin', role: 'Founder', bio: 'SK Uddin is the founder of CanadianSME Small Business Magazine and She & Success Business Magazine, with a deep passion for empowering entrepreneurs.', photo: I('team-sk.jpeg', 'SK Uddin'), order: 1 },
  { name: 'Kripa Anand', role: 'Editor', bio: 'Kripa Anand is the Editor of She & Success Business Magazine, with a strong background in journalism and content strategy.', photo: I('team-kripa.jpeg', 'Kripa Anand'), order: 2 },
  { name: 'Maheen Bari', role: 'Sr. Media Manager', bio: 'Maheen is the Senior Media Manager at She & Success Business Magazine, bringing hands-on experience in media, interviews, and campaigns.', photo: I('team-maheen.jpeg', 'Maheen Bari'), order: 3 },
]

const fixLink = (href?: string) => (href ? href.replace(/^assets\/docs\/.*$/, '/sponsorship-deck').replace(/\.dc\.html$/, '').replace(/^index$/, '/').replace(/^([a-z-]+)$/, '/$1') : '')

/** One FAQ entry per page it appears on (the wording differs page to page on the original site). */
export const faqs = Object.entries(X.faqs as Record<string, any[]>).flatMap(([pg, list]) =>
  list.map((f, i) => ({
    question: f.q,
    answer: f.a,
    linkLabel: f.link || '',
    linkHref: fixLink(f.href),
    pages: [pg],
    order: i + 1,
  })),
)

export const legalPages = [
  {
    title: 'Privacy policy',
    slug: 'privacy',
    lead: "We protect the privacy of every woman and organization in our community. Your trust matters to us, and we're committed to safeguarding your personal information with transparency and care.",
    body: [
      { kind: 'h2', text: 'Privacy policy' },
      { kind: 'p', text: 'She & Success Business Awards is committed to protecting your privacy. This policy explains how we collect, use, and safeguard your personal information.' },
      { kind: 'h3', text: 'Information we collect and how we use it' },
      { kind: 'p', text: 'We collect information through nomination forms, email subscriptions, ticket waitlist signups, and sponsorship inquiries. This includes names, email addresses, phone numbers, company information, and any details you voluntarily provide. We use this information to administer the awards program, send updates and communications, process nominations and sponsorships, and improve our website and services. We may also use aggregated, non-identifying data for analytics and program evaluation.' },
      { kind: 'h3', text: 'Service providers' },
      { kind: 'p', text: 'We work with trusted third-party service providers including email platforms, ticketing systems, and website analytics tools. These partners are contractually bound to protect your data and use it only for the purposes we specify. We do not sell, rent, or share your personal information with unrelated third parties without your explicit consent.' },
      { kind: 'h3', text: 'Cookies and security' },
      { kind: 'p', text: 'Our website uses cookies to enhance your browsing experience and track site usage. You can control cookie settings through your browser preferences. We also implement industry-standard security measures including encryption, secure servers, and access controls to protect your information from unauthorized access or disclosure.' },
      { kind: 'cookies' },
      { kind: 'h3', text: 'Retention and your rights' },
      { kind: 'p', text: 'We retain your information for as long as necessary to fulfill the purposes outlined in this policy, typically for the duration of the awards program and one year thereafter. You have the right to access, correct, or request deletion of your personal data at any time. To exercise these rights or report privacy concerns, contact us through our [contact page](/contact). This policy was last updated in 2026 and may be revised as our practices evolve.' },
    ],
    faq: { show: true, heading: 'Questions', text: 'Find answers to common privacy concerns below.', moreHeading: 'More to ask?', moreText: 'Visit our full FAQ or reach out directly.' },
    cta: { show: true, line1: 'Your privacy', line2: 'matters to us', text: 'Questions about how we handle your information? Our team is here to help.' },
    seo: seo('Privacy Policy | She & Success Business Awards', 'Learn how She & Success Business Awards collects, uses, and protects personal information. Our privacy policy outlines data handling, security, and user rights clearly and transparently.'),
  },
  {
    title: 'Terms of service',
    slug: 'terms-of-service',
    lead: 'By accessing and using the She & Success Business Awards website, you agree to be bound by these terms. Please read them carefully before proceeding with any nominations, sponsorships, or event participation.',
    body: [
      { kind: 'h2', text: 'Agreement and acceptance' },
      { kind: 'p', text: 'By accessing this website and engaging with She & Success Business Awards in any capacity—whether nominating, sponsoring, attending, or simply browsing—you accept these terms in full. We do not operate casually here. This is a formal agreement between you and She & Success Business Awards. If you do not agree with any part of these terms, you must leave the site immediately and cease all participation.' },
      { kind: 'h3', text: 'Eligibility and participation' },
      { kind: 'p', text: 'Eligibility and participation in nominations, sponsorships, or event attendance are subject to your compliance with these terms and all applicable laws. We reserve the right to refuse service or revoke access to anyone who violates these conditions. Nominations must be submitted by individuals or organizations acting in good faith. Self-nominations and third-party nominations are both permitted, but all information provided must be accurate and truthful.' },
      { kind: 'h3', text: 'Acceptable use' },
      { kind: 'p', text: 'Your use of this website is limited to lawful purposes only. You agree not to use the site for harassment, fraud, defamation, or any activity that violates Canadian law or the laws of your jurisdiction. Content you submit—nominations, testimonials, photographs, or any other material—must not infringe on the intellectual property rights of others. She & Success Business Awards retains the right to remove any content that violates these terms without notice.' },
      { kind: 'h3', text: 'Intellectual property' },
      { kind: 'p', text: 'All intellectual property on this website, including text, images, logos, and design elements, belongs to She & Success Business Awards or its licensors. You may not reproduce, distribute, or transmit any content without explicit written permission. The She & Success Business Awards name, logo, and all associated marks are protected trademarks. Unauthorized use is prohibited.' },
      { kind: 'h3', text: 'Submitted content' },
      { kind: 'p', text: 'When you submit a nomination or any user-generated content, you grant She & Success Business Awards a non-exclusive, royalty-free license to use, reproduce, and display that content for purposes related to the awards program, including marketing, promotion, and media coverage. You represent that you own or control all rights to the content you submit and that its use does not violate any third-party rights. We are not responsible for unsolicited submissions, and we do not return materials sent to us.' },
      { kind: 'p', text: 'Questions about these terms? [Contact us](/contact). See also our [privacy policy](/privacy).' },
    ],
    faq: { show: false },
    cta: { show: false },
    seo: seo('Terms of Service | She & Success Business Awards', 'Review the terms of service for the She & Success Business Awards, including eligibility, participation guidelines, and use of the website and services.'),
  },
]
