// @ts-nocheck — ported as-is from the design's plain-JavaScript logic (design-src/index.html).
/* eslint-disable */
'use client'
import React from 'react'
import { useRouter } from 'next/navigation'

import {
  AD_CAL, AD_FIELDS, AD_METRICS, AD_RATES, AD_SERIES, AD_SPECS, AUD, CF, MEDIA, MEDIA_BASE, NAV, ON_RES, PG, REG_ORDER, REGIONS, STRAT, TAX, TEAM, TOOLS, YT,
  money, partner, provPage, taxShort, wp,
} from './data'
import { provinceSlug, READER_LIBRARY, VIEW_PATH } from './routes'
import type { Boot } from './types'
import { BriefingForm } from './home/BriefingForm'
import Home from './home/Home'
import { PhoneMenu } from './home/PhoneMenu'
import { track } from './home/track'
import { View } from './View'

/**
 * The She & Success website, as designed (design-src/index.html). The design's logic is kept nearly
 * line for line; what changed:
 *  - articles come from the CMS (props.boot, made in src/lib/magazine.ts), not from data files;
 *  - each view has its real address (src/design/routes.ts) instead of #a/... inside one page;
 *  - homepage sections pick the newest articles of their topic instead of a fixed list;
 *  - the forms send to the CMS Inbox (/api/forms/...);
 *  - magazine links go to read.canadiansme.ca instead of Issuu.
 */

const SITE = 'https://sheandsuccess.ca'
const BLANK = { t: '', s: '', d: '', c: '', x: '', img: '', big: '', alt: '', href: '/', url: SITE + '/', cats: [] }
const card = (p) => (p ? { ...BLANK, ...p, href: '/' + p.s + '/', url: SITE + '/' + p.s + '/', alt: p.alt || p.t, x: p.x || '' } : BLANK)

/** Newest She & Success issue cover (December 2026), used if the CMS cannot reach read.canadiansme.ca. */
const LATEST_COVER = 'https://sjxxehyzetahrlocnwet.supabase.co/storage/v1/object/public/covers/0f4156f2-83ef-4690-9772-b054e346470f.jpg'
const CF_TOPICS = ['General', 'Editorial', 'Submit a story', 'Nominate a Business Woman of the Month', 'Pitch the podcast', 'Partnerships & advertising', 'Awards', 'Foundation']
const TOPIC_PARAM = { story: 'Submit a story', nominate: 'Nominate a Business Woman of the Month', podcast: 'Pitch the podcast', advertise: 'Partnerships & advertising', awards: 'Awards', foundation: 'Foundation', editorial: 'Editorial' }
/** Meet the Founders (Round 2 feedback, draft copy as supplied). */
const FOUNDERS = [
  { name: 'Kripa Anand', bg: '#FCF8EF', img: MEDIA_BASE + 'WhatsApp-Image-2025-10-08-at-124632-PM-1-2.jpeg',
    roles: ['Founder & Editor — She & Success Business Magazine', 'Media Relations, Partnerships & Sponsorships — CanadianSME Media Network', 'Founder — She & Success Foundation'],
    bio: 'As a former journalist, broadcaster and host, Kripa has spent her career asking questions, finding the person behind the title and turning overlooked stories into conversations that matter. She founded She & Success to create a platform that feels intelligent, warm and genuinely useful — one that celebrates ambition without losing the human story. Her vision is for every woman featured to leave with more than publicity: greater confidence, connection and opportunity.' },
  { name: 'SK Uddin', bg: '#F2EADA', img: MEDIA_BASE + 'Untitled-design-56-3.jpg',
    roles: ['Publisher — She & Success Business Magazine', 'Founder — CanadianSME Media Network', 'Editor & Publisher — CanadianSME Small Business Magazine'],
    bio: 'SK has built business media platforms around one belief: when entrepreneurs have a credible place to share ideas, relationships and opportunities follow. Through CanadianSME, he has helped create a national media and event ecosystem for Canada’s business community. His role in She & Success brings platform-building experience, reach and long-term infrastructure to a shared mission — ensuring women’s stories do not receive one moment of attention, but become part of a lasting national conversation.' },
]
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
/** Kept with every sign-up, exactly as shown beside the box (home/BriefingForm.tsx). */
const CONSENT_TEXT = 'I agree to receive the Briefing. Unsubscribe anytime.'

async function sendForm(type, body) {
  try {
    const r = await fetch('/api/forms/' + type + '/', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ ...body, source: typeof window !== 'undefined' ? window.location.href.slice(0, 300) : '' }),
    })
    const j = await r.json().catch(() => ({}))
    return r.ok && j.ok ? { ok: true } : { ok: false, error: j.error || 'Something went wrong. Please try again.', fields: j.fields || {} }
  } catch {
    return { ok: false, error: 'Could not send. Check your connection and try again.', fields: {} }
  }
}

class Magazine extends React.Component {
  constructor(props) {
    super(props)
    const b = props.boot
    this.state = {
      tool: '', region: '', goal: '', gstProv: 'on', gstAmt: '1000', loanAmt: '50000', loanRate: '7.5', loanYears: '5', beFixed: '6000', bePrice: '120', beVar: '45', provFilter: 'All',
      query: b.query || '', tab: 'featured', email: '', emailError: '', subscribed: false, copied: false, cf: {}, cfErr: {}, contactSent: false, contactError: '', slide: 0, menu: '', feat: 'All',
      nlFirst: '', nlLast: '', nlProv: '', nlStage: '', consent: false, consentError: '', wide: true, searchOpen: !!b.query, drawer: false,
      provIn: false, provDone: false, playing: '', pvWide: true, adTab: 'magazine', ad: {}, adErr: {}, adSent: false, adInterest: 'Magazine advertising', adMsg: '',
      index: null, sending: '', cfTopic: 'General', listN: 24,
    }
  }

  get boot() { return this.props.boot }
  get view() { return this.boot.view }
  /** Articles this page has (newest first), in the design's card shape. */
  get ART() {
    if (this._artFor !== this.boot) { this._artFor = this.boot; this._art = (this.boot.posts || []).map(card) }
    return this._art
  }
  by = (c) => this.ART.filter((a) => a.c === c || (a.cats && a.cats.includes(c)))
  group = (names) => this.ART.filter((a) => names.includes(a.c) || (a.cats && a.cats.some((c) => names.includes(c))))

  /* ---------- navigation (real addresses) ---------- */
  nav = (path) => {
    if (typeof window === 'undefined') return
    const u = new URL(path, window.location.href)
    if (u.origin !== window.location.origin) { window.location.href = u.href; return }
    this.setState({ menu: '', drawer: false })
    if (u.pathname === window.location.pathname && u.search === window.location.search) {
      if (u.hash) { history.replaceState(null, '', u.hash); this.scrollToId(u.hash.slice(1)) } else window.scrollTo(0, 0)
      return
    }
    this.props.router.push(u.pathname + u.search + u.hash)
  }
  /** A click handler that goes to `path`; it also carries the address (href) for the link it sits on. */
  link = (path) => Object.assign((e) => {
    if (e && (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button > 0)) return // new tab: let the browser do it
    e && e.preventDefault && e.preventDefault()
    this.nav(path)
  }, { href: path })
  scrollToId = (id, off = 100) => {
    // "Find funding near you": the local guide selector, and the guide then opens at its funding section.
    if (id === 'funding') { this.setState({ goal: 'funding' }); id = 'provinces' } else if (id === 'provinces') this.setState({ goal: '' })
    if (id === 'provinces') setTimeout(() => { const r = document.getElementById('region'); r && r.focus({ preventScroll: true }) }, 60)
    const el = document.getElementById(id)
    el && window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - off)
  }
  go = (k) => {
    const n = NAV.find((x) => x.k === k)
    if (n && n.anchor) return this.scrollId(n.anchor)
    if (k === 'province') return this.openProv('on')
    this.nav(VIEW_PATH[k] || '/')
  }
  scrollId = (id) => this.nav('/#' + id)
  openProv = (k) => this.nav('/' + provinceSlug(k) + '/')
  openArt = (slug) => this.nav('/' + slug + '/')
  jump = (id) => this.scrollToId(id, 140)

  /* ---------- forms ---------- */
  sendContact = async (e) => {
    e.preventDefault()
    const v = this.state.cf, err = {}
    CF.forEach((f) => { if (!(v[f.k] || '').trim()) err[f.k] = f.label + ' is required.' })
    if (v.email && !EMAIL_RE.test(v.email)) err.email = 'Enter a valid email address.'
    if (Object.keys(err).length) return this.setState({ cfErr: err })
    this.setState({ cfErr: {}, sending: 'contact' })
    const r = await sendForm('contact', { name: v.name, email: v.email, subject: v.subject, message: v.message, topic: this.state.cfTopic })
    if (r.ok) return this.setState({ contactSent: true, sending: '' })
    const f = r.fields || {}
    this.setState({ sending: '', cfErr: { name: f.name ? r.error : '', email: f.email ? r.error : '', subject: '', message: f.message || !Object.keys(f).length ? r.error : '' } })
  }
  subscribe = async (e) => {
    e.preventDefault()
    const bad = !EMAIL_RE.test(this.state.email), nc = !this.state.consent
    if (bad || nc) { this.setState({ emailError: bad ? 'Enter a valid email address.' : '', consentError: nc ? 'Tick the box to agree to receive the Briefing.' : '' }); return }
    this.setState({ emailError: '', consentError: '', sending: 'newsletter' })
    const s = this.state
    const r = await sendForm('newsletter', { email: s.email, first: s.nlFirst, last: s.nlLast, province: s.nlProv, stage: s.nlStage, consent: true, consentText: CONSENT_TEXT })
    if (r.ok) track('newsletter_signup')
    this.setState(r.ok ? { subscribed: true, sending: '' } : { emailError: r.error, sending: '' })
  }
  sendAd = async (e) => {
    e.preventDefault()
    const v = this.state.ad, err = {}
    AD_FIELDS.forEach((x) => { if (!(v[x.k] || '').trim()) err[x.k] = x.label + ' is required.' })
    if (v.email && !EMAIL_RE.test(v.email)) err.email = 'Enter a valid email address.'
    if (Object.keys(err).length) return this.setState({ adErr: err })
    this.setState({ adErr: {}, sending: 'advertise' })
    const r = await sendForm('advertise', { name: v.name, company: v.company, email: v.email, interest: this.state.adInterest, message: this.state.adMsg })
    if (r.ok) return this.setState({ adSent: true, sending: '' })
    const f = r.fields || {}
    this.setState({ sending: '', adErr: { name: f.name || '', company: f.company || '', email: f.email || (!Object.keys(f).length ? r.error : '') } })
  }

  /* ---------- search: the whole article list, loaded the first time someone types ---------- */
  loadIndex() {
    if (this.idxP) return this.idxP
    this.idxP = fetch('/api/posts-index/').then((r) => r.json()).then((j) => { this.setState({ index: (j.posts || []).map(card) }) }).catch(() => { this.idxP = null })
    return this.idxP
  }

  /* ---------- page life ---------- */
  provObs() {
    const el = this.view === 'tools' && document.getElementById('provinces')
    if (!el || this.provSeen) return
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) { this.provSeen = true; this.setState({ provIn: true, provDone: true }); return }
    if (this.io) this.io.disconnect()
    this.io = new IntersectionObserver((es) => { if (es.some((x) => x.isIntersecting)) { this.provSeen = true; this.io.disconnect(); this.setState({ provIn: true }); this.provT = setTimeout(() => this.setState({ provDone: true }), 1800) } }, { threshold: 0.15 })
    this.io.observe(el)
  }
  /** After a page change: section anchors (/#newsletter, /media-partners/ -> #media) and fresh page state. */
  arrive() {
    const id = (window.location.hash || '').slice(1) || this.boot.anchor
    if (id) requestAnimationFrame(() => requestAnimationFrame(() => this.scrollToId(id)))
  }
  /** The region chosen on the homepage stays chosen while reading (this visit only). */
  region = (slug) => { this.setState({ region: slug }); try { sessionStorage.setItem('ss-region', slug) } catch {} }
  openGuide = () => {
    const r = this.state.region
    if (!r) { const el = document.getElementById('region'); el && el.focus(); return }
    track('guide_open', { region: r })
    this.nav('/' + r + '/' + (this.state.goal === 'funding' ? '#pv-funding' : ''))
  }
  /** "Calculate … with the GST/HST calculator" on a province page opens the homepage calculator for that province. */
  takeGst() {
    try { const k = sessionStorage.getItem('ss-gst'); if (k && TAX[k]) { sessionStorage.removeItem('ss-gst'); this.setState({ tool: 'gst', gstProv: k }) } } catch {}
  }
  componentDidUpdate(prev) {
    if (prev.boot !== this.props.boot) {
      this.takeGst()
      this.setState({ query: this.props.boot.query || '', searchOpen: !!this.props.boot.query, menu: '', drawer: false, copied: false, epN: 6, playing: '', listN: 24 })
      try { const t = TOPIC_PARAM[new URLSearchParams(window.location.search).get('topic') || '']; if (t) this.setState({ cfTopic: t, contactSent: false }) } catch {}
      this.arrive()
    }
    if (!this.provSeen && this.view === 'tools') this.provObs()
    if (this.state.query.trim() && !this.state.index) this.loadIndex()
  }
  componentDidMount() {
    // Plain links to pages of this site open without reloading the page (handlers that already acted are skipped).
    this.onLink = (e) => {
      if (e.defaultPrevented || e.button > 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const a = e.target.closest && e.target.closest('a[href]')
      if (!a || (a.target && a.target !== '_self') || a.hasAttribute('download')) return
      const u = new URL(a.getAttribute('href'), window.location.href)
      if (u.origin !== window.location.origin || /^\/(api|admin|_next|feed|design|assets)\//.test(u.pathname) || /\.[a-z0-9]{2,5}$/i.test(u.pathname)) return
      e.preventDefault()
      this.nav(u.pathname + u.search + u.hash)
    }
    document.addEventListener('click', this.onLink)
    this.takeGst()
    try { const r = sessionStorage.getItem('ss-region'); if (r) this.setState({ region: r }) } catch {}
    try { const t = TOPIC_PARAM[new URLSearchParams(window.location.search).get('topic') || '']; if (t) this.setState({ cfTopic: t }) } catch {}
    this.provObs()
    this.arrive()
    if (this.state.query.trim()) this.loadIndex()
    // (The old hero's slide timer is gone: the hero card runs its own slides.)
    this.onDoc = (e) => { if (this.state.menu && !(e.target.closest && e.target.closest('[data-navmenu]'))) this.setState({ menu: '' }) }
    document.addEventListener('mousedown', this.onDoc)
    this.onKey = (e) => { if (e.key === 'Escape' && (this.state.menu || this.state.drawer)) this.setState({ menu: '', drawer: false }) }
    document.addEventListener('keydown', this.onKey)
    // (replaceState lets Next.js know this history entry, so Back from the next page works.)
    this.onHash = () => { history.replaceState(null, '', window.location.href); this.arrive() }
    window.addEventListener('hashchange', this.onHash)
    this.onResize = () => { const pw = window.innerWidth >= 860; if (pw !== this.state.pvWide) this.setState({ pvWide: pw }); const w = window.innerWidth >= 1280; if (w !== this.state.wide) this.setState({ wide: w, menu: '', drawer: false }) }
    window.addEventListener('resize', this.onResize); this.onResize()
  }
  componentWillUnmount() {
    clearInterval(this.timer); document.removeEventListener('mousedown', this.onDoc); document.removeEventListener('click', this.onLink); document.removeEventListener('keydown', this.onKey)
    this.io && this.io.disconnect(); clearTimeout(this.provT); window.removeEventListener('resize', this.onResize); window.removeEventListener('hashchange', this.onHash)
  }

  homeVals() {
    const s = this.state, q = s.query.trim(), view = this.view, ART = this.ART, by = this.by
    const item = (label, fn, sub) => ({ label, sub: sub || '', onClick: () => { this.setState({ menu: '', drawer: false }); fn() } })
    const COVER = this.boot.issue?.cover || LATEST_COVER
    const TOP = [
      { label: 'Latest', m: 'latest', keys: ['latest', 'home', 'news', 'leadership', 'bwotm', 'ai', 'workplace', 'growth', 'empower', 'industry', 'entre', 'tech', 'finance', 'realestate', 'healthcare', 'trade'], items: [
        item('Latest stories', () => this.go('latest')), item('Latest News', () => this.go('news')), item('Leadership', () => this.go('leadership')), item('Money & Growth', () => this.go('finance')),
        item('Technology & AI', () => this.go('tech')), item('Industries', () => this.go('industry')), item('Business Woman of the Month', () => this.go('bwotm'))] },
      { label: 'Magazine', fn: () => this.nav('/magazine/'), keys: ['magazine'] },
      { label: 'Interviews', fn: () => this.go('interviews'), keys: ['interviews'] },
      { label: 'Podcast', fn: () => this.go('podcast'), keys: ['podcast'] },
      { label: 'Tools & guides', m: 'tools', keys: ['province', 'tools'], items: [
        item('Free calculators', () => this.nav('/#tools'), 'GST/HST, loan and break-even'), item('Local guides', () => this.nav('/tools/#provinces'), 'All 13 provinces and territories'),
        item('Find funding near you', () => this.nav('/#funding'), 'Choose your province or territory')] },
      { label: 'About', m: 'about', keys: ['about', 'contact', 'partners', 'founders', 'advertise'], items: [
        item('About She & Success', () => this.go('about')), item('Meet the Founders', () => this.nav('/meet-the-founders/')), item('Partners', () => this.go('partners')), item('Advertise With Us', () => this.go('advertise')),
        item('Submit a story', () => this.nav('/contact-us/?topic=story')), item('Awards', () => window.open('https://sheandsuccessawards.ca/', '_blank')), item('Foundation', () => window.open('https://sheandsuccessfoundation.ca/', '_blank')), item('Contact', () => this.go('contact'))] },
    ]
    const navTop = TOP.map((n) => { const on = !q && n.keys.includes(view), open = !!n.m && s.menu === n.m
      return { label: n.label, cur: on && view !== 'home' ? 'page' : undefined, hasMenu: !!n.m, popup: n.m ? 'true' : undefined, open, expanded: n.m ? String(open) : undefined, items: n.items || [], cols: n.wide ? 'repeat(3,minmax(0,1fr))' : '1fr', w: n.wide ? 'min(780px,calc(100vw - 40px))' : '300px',
        onClick: n.m ? () => this.setState((st) => ({ menu: st.menu === n.m ? '' : n.m })) : () => { this.setState({ menu: '' }); n.fn() } } })
    const setv = (k) => (e) => this.setState({ [k]: e.target.value })
    const ep = by('Podcast')
    const podcastPage = view === 'podcast'
    return {
      showPodcast: !q && podcastPage, showPartners: !q && view === 'partners',
      episodes: ep, episodesShown: ep.slice(0, s.epN || 6), episodesMore: ep.length > (s.epN || 6), showMoreEpisodes: () => this.setState((x) => ({ epN: (x.epN || 6) + 6 })), episodesTop: ep.slice(0, 3), openPodcastPage: this.link(VIEW_PATH.podcast), openPartners: this.link(VIEW_PATH.partners),
      videos: YT.map((id) => ({ img: 'https://i.ytimg.com/vi/' + id + '/hqdefault.jpg', embed: 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0', playing: s.playing === id, idle: s.playing !== id, onPlay: () => this.setState({ playing: id }) })),
      showAdvertise: !q && view === 'advertise', toAdvertise: this.link(VIEW_PATH.advertise), toAdvertiseBtn: () => this.go('advertise'),
      adMetrics: AD_METRICS.map((m) => ({ v: m[0], k: m[1] })),
      adChannels: [['Magazine', 'Monthly digital issue, national coverage and editorial features.'], ['Podcast', 'Conversations with founders, executives and changemakers.'], ['Foundation', 'Mentorship, education and community programs.'], ['Awards', 'Annual national recognition for women in business.']].map((c) => ({ t: c[0], x: c[1] })),
      adTabs: [['magazine', 'Magazine'], ['website', 'Website'], ['banners', 'Web banners']].map((t) => { const on = s.adTab === t[0]; return { label: t[1], on: String(on), bg: on ? '#3E3C3D' : 'transparent', fg: on ? '#FCF8EF' : '#3E3C3D', bd: on ? '#3E3C3D' : '#E3DACA', onClick: () => this.setState({ adTab: t[0] }) } }),
      ...(() => { const R = AD_RATES[s.adTab], n = R.head.length; const al = (i) => (i === 0 ? 'left' : 'right')
        return { rateCols: n === 2 ? 'minmax(0,1fr) 140px' : 'minmax(0,1fr) 140px 140px', rateHead: R.head.map((t, i) => ({ t, align: al(i) })),
          rateRows: R.rows.map((r) => ({ cells: r.map((t, i) => ({ t, align: al(i), font: i === 0 ? 'Lora,Georgia,serif' : "'Cormorant Garamond',Georgia,serif", size: i === 0 ? '17px' : '28px', w: i === 0 ? '400' : '600' })) })),
          rateNoteTitle: R.nt, rateNote: R.note } })(),
      adCal: AD_CAL.map((m) => ({ m: m[0] + ' 2026', t: m[1], x: m[2] })),
      adSeries: AD_SERIES.map((x) => ({ t: x[0], x: x[1] })),
      adSpecs: AD_SPECS.map((g) => ({ ...g, rows: g.rows.map((r) => ({ k: r[0], v: r[1] })) })),
      adPeople: [['Kripa Anand', 'Founder & Editor', 'kripa@canadiansme.ca', '647 395 7552', '+16473957552'], ['Maheen Bari', 'Sr. Media Manager', 'info@canadiansme.ca', '416 655 0205', '+14166550205']].map((p) => ({ name: p[0], role: p[1], email: p[2], mail: 'mailto:' + p[2], phone: p[3], tel: 'tel:' + p[4] })),
      adFields: AD_FIELDS.map((x) => ({ label: x.label, type: x.type, span: x.span || 'auto', value: s.ad[x.k] || '', error: s.adErr[x.k] || '', invalid: s.adErr[x.k] ? 'true' : 'false',
        onInput: (e) => this.setState({ ad: { ...this.state.ad, [x.k]: e.target.value }, adErr: { ...this.state.adErr, [x.k]: '' } }) })),
      adInterests: ['Magazine advertising', 'Sponsored website article', 'Web banners', 'Podcast sponsorship', 'Special series (year-long)', 'Awards sponsorship', 'Something else'],
      adInterest: s.adInterest, onAdInterest: setv('adInterest'), adMsg: s.adMsg, onAdMsg: setv('adMsg'),
      adSent: s.adSent, adOpen: !s.adSent,
      onAdSubmit: this.sendAd,
      strategic: STRAT.map(partner), media: MEDIA.map(partner), strategicCount: STRAT.length, mediaCount: MEDIA.length,
      values: [['01', 'Credible', 'We report, we don’t flatter. Named sources, real numbers, no unattributed claims.'], ['02', 'Bold', 'We name the gap — in funding, in boardrooms, in coverage — and we name who is closing it.'], ['03', 'Inclusive', 'Every province, every sector, every stage. Immigrant, Indigenous, rural and racialised founders are core coverage, not special editions.'], ['04', 'Generous', 'Give to gain. We share contacts, funding routes and playbooks rather than gatekeeping them.']].map((v) => ({ n: v[0], t: v[1], x: v[2] })),
      navTop, wide: s.wide, narrow: !s.wide, searchOpen: s.searchOpen, searchExpanded: String(s.searchOpen),
      toggleSearch: () => this.setState((st) => ({ searchOpen: !st.searchOpen, drawer: false, query: st.searchOpen ? '' : st.query })), phoneMenu: s.drawer ? <PhoneMenu onClose={() => this.setState({ drawer: false })} go={this.nav} onSearch={(t) => { this.setState({ drawer: false }); this.nav('/?s=' + encodeURIComponent(t)) }} /> : null, openDrawer: () => this.setState({ drawer: true, searchOpen: false }), closeDrawer: () => this.setState({ drawer: false }),
      toContactBtn: () => this.go('contact'), toNewsletter: this.link('/newsletter/'), toContact: this.link(VIEW_PATH.contact),
      showNewsletter: !q && view === 'newsletter',
      showFounders: !q && view === 'founders', founders: FOUNDERS,
      issueCover: COVER, issueAlt: 'She & Success, ' + (this.boot.issue?.month || 'December 2026') + ' issue',
      showTools: !q && view === 'tools',
      briefingForm: view === 'newsletter' ? <BriefingForm v={this.briefing()} h1 /> : null,
      homePage: !q && view === 'home' ? this.homePage(COVER) : null,
      toPitchBtn: () => this.nav('/contact-us/?topic=podcast'),
      cfTopic: s.cfTopic, cfTopics: CF_TOPICS, onCfTopic: (e) => this.setState({ cfTopic: e.target.value }),
      ...(() => {
        const all = (this.boot.issues || []).filter((i) => i.slug)
        const open = view === 'magazine' ? all.find((i) => i.slug === this.boot.magSlug) || all[0] : null
        return {
          showMagazine: !q && view === 'magazine', magOpen: !!open,
          magTitle: open ? open.month + ' issue' : 'The magazine',
          magEmbed: open ? open.embed || open.url + '&embed=1' : '', magFull: open ? open.url : READER_LIBRARY,
          magCount: all.length + (all.length === 1 ? ' issue' : ' issues'),
          magIssues: all.map((i, n) => ({ ...i, href: '/magazine/' + i.slug + '/', cur: open && i.slug === open.slug ? 'page' : undefined, bd: open && i.slug === open.slug ? '#B31E24' : 'transparent', note: n === 0 ? 'Latest issue' : open && i.slug === open.slug ? 'Now reading' : (i.pages ? i.pages + ' pages' : '') })),
        }
      })(),
      fNews: this.link(VIEW_PATH.news), fInterviews: this.link(VIEW_PATH.interviews), 
    }
  }

  briefing = () => ({
    email: this.state.email, emailError: this.state.emailError, consent: this.state.consent, consentError: this.state.consentError, subscribed: this.state.subscribed, sendingNl: this.state.sending === 'newsletter',
    onEmail: (e) => this.setState({ email: e.target.value, emailError: '' }), onConsent: (e) => this.setState({ consent: e.target.checked, consentError: '' }), onSubscribe: this.subscribe,
  })
  homePage(cover) {
    const s = this.state, c = this.calc(), set = (k) => (e) => this.setState({ [k]: e.target.value })
    const num = (label, k, step) => <label key={k}>{label}<input type="number" min="0" step={step || 'any'} inputMode="decimal" value={s[k]} onChange={set(k)} /></label>
    const body = c.tool === 'gst'
      ? <><label>Province or territory<select value={s.gstProv} onChange={set('gstProv')}>{Object.keys(TAX).map((k) => <option key={k} value={k}>{TAX[k][0]}</option>)}</select></label>{num('Amount before tax ($)', 'gstAmt')}</>
      : c.tool === 'loan' ? <>{num('Loan amount ($)', 'loanAmt')}{num('Annual interest rate (%)', 'loanRate')}{num('Term (years)', 'loanYears')}</>
        : <>{num('Monthly fixed costs ($)', 'beFixed')}{num('Price per unit ($)', 'bePrice')}{num('Variable cost per unit ($)', 'beVar')}</>
    return <Home boot={this.boot} cover={cover} form={this.briefing()} tool={s.tool} onTool={(k) => this.setState({ tool: k })}
      calc={{ title: c.toolTitle, body, label: c.resLabel, main: c.resMain, rows: c.resRows, note: c.resNote }}
      regions={REG_ORDER.map((k) => ({ slug: provinceSlug(k), name: TAX[k][0] })).sort((a, b) => a.name.localeCompare(b.name))} region={s.region} onRegion={this.region} onGuide={this.openGuide} />
  }

  /** The open calculator's result (homepage and /tools/). */
  calc() {
    const s = { ...this.state, tool: this.state.tool || 'gst' }
    const num = (v) => parseFloat(v) || 0
    let resLabel, resMain, resRows, resNote
    const toolTitle = TOOLS.find((t) => t.k === s.tool).name
    if (s.tool === 'gst') {
      const t = TAX[s.gstProv], a = num(s.gstAmt), gst = a * 0.05, pv = (a * t[2]) / 100
      resLabel = 'Total with tax'; resMain = money(a + gst + pv)
      resRows = t[3] === 'HST' ? [{ k: 'HST (' + (5 + t[2]) + '%)', v: money(gst + pv) }, { k: 'Federal portion (5%)', v: money(gst) }, { k: 'Provincial portion (' + t[2] + '%)', v: money(pv) }]
        : [{ k: 'GST (5%)', v: money(gst) }].concat(t[2] ? [{ k: t[3] + ' (' + t[2] + '%)', v: money(pv) }] : []).concat([{ k: 'Total tax', v: money(gst + pv) }])
      resNote = 'Rates as of December 2026. Confirm with the CRA or your provincial revenue agency before filing.'
    } else if (s.tool === 'loan') {
      const P = num(s.loanAmt), r = num(s.loanRate) / 1200, n = Math.max(1, Math.round(num(s.loanYears) * 12))
      const m = r ? (P * r) / (1 - Math.pow(1 + r, -n)) : P / n
      resLabel = 'Monthly payment'; resMain = money(m)
      resRows = [{ k: 'Number of payments', v: String(n) }, { k: 'Total interest', v: money(m * n - P) }, { k: 'Total cost', v: money(m * n) }]
      resNote = 'Fixed-rate, monthly compounding. Lender fees and variable rates are not included.'
    } else {
      const F = num(s.beFixed), p = num(s.bePrice), v = num(s.beVar), cm = p - v
      const units = cm > 0 ? Math.ceil(F / cm) : NaN
      resLabel = 'Break-even units per month'; resMain = cm > 0 ? units.toLocaleString('en-CA') : 'Price must exceed cost'
      resRows = [{ k: 'Break-even revenue', v: cm > 0 ? money(units * p) : '—' }, { k: 'Contribution per unit', v: money(cm) }, { k: 'Contribution margin', v: p ? ((cm / p) * 100).toFixed(1) + '%' : '—' }, { k: 'Markup on cost', v: v ? ((cm / v) * 100).toFixed(1) + '%' : '—' }]
      resNote = 'Margin is profit as a share of price; markup is profit as a share of cost.'
    }
    return { tool: s.tool, toolTitle, resLabel, resMain, resRows, resNote }
  }

  renderVals() {
    const { query, tab } = this.state
    const view = this.view, b = this.boot
    const q = query.trim().toLowerCase()
    const PAGES = ['article', 'about', 'contact', 'province', 'podcast', 'partners', 'advertise', 'doc', 'founders', 'magazine', 'newsletter', 'tools']
    const s = { ...this.state, tool: this.state.tool || 'gst' }, set = (k) => (e) => this.setState({ [k]: e.target.value })
    const { toolTitle, resLabel, resMain, resRows, resNote } = this.calc()
    const cats = ['All', 'Funding', 'Grant', 'Network', 'Support', 'Government']
    const provResources = s.provFilter === 'All' ? ON_RES : ON_RES.filter((r) => r.type === s.provFilter)
    const provKey = b.provKey || 'on'
    const calc = {
      tools: TOOLS.map((t) => { const on = t.k === s.tool; return { ...t, sel: on ? 'true' : 'false', bg: on ? '#17150F' : '#FCF8EF', fg: on ? '#fff' : '#17150F', bd: on ? '#17150F' : '#E3DACA', cta: on ? 'Open below' : 'Open calculator', onClick: () => this.setState({ tool: t.k }) } }),
      toolTitle, isGst: s.tool === 'gst', isLoan: s.tool === 'loan', isBe: s.tool === 'be',
      taxOptions: Object.keys(TAX).map((k) => ({ k, name: TAX[k][0] })),
      gstProv: s.gstProv, gstAmt: s.gstAmt, loanAmt: s.loanAmt, loanRate: s.loanRate, loanYears: s.loanYears, beFixed: s.beFixed, bePrice: s.bePrice, beVar: s.beVar,
      onGstProv: set('gstProv'), onGstAmt: set('gstAmt'), onLoanAmt: set('loanAmt'), onLoanRate: set('loanRate'), onLoanYears: set('loanYears'), onBeFixed: set('beFixed'), onBePrice: set('bePrice'), onBeVar: set('beVar'),
      resLabel, resMain, resRows, resNote,
      provTiles: REG_ORDER.map((k) => ({ name: TAX[k][0], code: TAX[k][1], tax: [taxShort(k).replace('5% GST + ', ''), PG[k].wc[0], PG[k].pay[2] ? PG[k].pay[0] : null, PG[k].women[0] ? PG[k].women[0].t : null].filter(Boolean).join(', '),
        op: s.provIn ? '1' : '0', tf: s.provIn ? 'none' : 'translateY(28px)', delay: s.provDone ? '0s' : (REG_ORDER.indexOf(k) * 0.07).toFixed(2) + 's',
        onClick: this.link('/' + provinceSlug(k) + '/') })),
      pvLayout: s.pvWide ? 'grid' : 'flex', pvAsidePos: s.pvWide ? 'sticky' : 'static', pvAsideDir: s.pvWide ? 'column' : 'row', pvAsideOrder: s.pvWide ? '0' : '2',
      pv: provPage(provKey), isOntario: provKey === 'on',
      provRegions: REGIONS.map((r) => ({ name: r, items: REG_ORDER.filter((k) => PG[k].region === r).map((k) => { const on = k === provKey; return { name: TAX[k][0], code: TAX[k][1], cur: on ? 'page' : undefined, bd: on ? '#ED3237' : 'transparent', bg: on ? '#3E3C3D' : 'transparent', fg: on ? '#E8C877' : '#FCF8EF', onClick: () => this.openProv(k) } }) })),
      ...(() => { const pp = provPage(provKey); return { pvComply: pp.comply, pvWomen: pp.women, pvProv: pp.prov, pvFed: pp.fed, pvNet: pp.networks } })(),
      jumpStart: () => this.jump('pv-start'), jumpFunding: () => this.jump('pv-funding'), jumpWatch: () => this.jump('pv-watch'),
      toProvGrid: this.link('/tools/#provinces'),
      openGstProv: () => { try { sessionStorage.setItem('ss-gst', provKey) } catch {} this.nav('/#tools') },
      showProvince: false, provResources, provCount: ON_RES.length,
      provFilters: cats.map((c) => { const on = c === s.provFilter; return { label: c, on: on ? 'true' : 'false', bg: on ? '#17150F' : '#FCF8EF', fg: on ? '#fff' : '#17150F', bd: on ? '#17150F' : '#E3DACA', onClick: () => this.setState({ provFilter: c }) } }),
    }
    const isPage = !q && PAGES.includes(view)
    const showList = !!q || (view !== 'home' && !isPage)
    let listItems = [], listTitle = '', listAll = 0
    if (q) {
      const all = s.index || this.ART
      listItems = all.filter((a) => (a.t + ' ' + a.c + ' ' + a.x).toLowerCase().includes(q))
      listTitle = 'Results for “' + query.trim() + '”'
    } else if (showList) {
      listItems = (b.list?.items || []).map(card)
      listAll = listItems.length
      listItems = listItems.slice(0, s.listN || 24)
      listTitle = b.list?.title || ''
    }
    calc.showProvince = isPage && view === 'province'
    const art = b.article
    const SHARE = art ? encodeURIComponent(SITE + '/' + art.s + '/') : ''
    return {
      ...calc, ...this.homeVals(),
      query, onQuery: (e) => { const v = e.target.value; this.setState({ query: v }); try { history.replaceState(null, '', v.trim() ? '/?s=' + encodeURIComponent(v.trim()) : (this.boot.path || '/')) } catch {} },
      goHome: this.link('/'),
      today: b.today,
      showList, showHome: !showList && !isPage, listItems, listTitle,
      showArticle: isPage && view === 'article', showAbout: isPage && view === 'about', showContact: isPage && view === 'contact', showDoc: isPage && view === 'doc',
      doc: b.doc || { title: '', html: '' },
      docHtml: b.doc ? React.createElement('div', { 'data-art-body': '', dangerouslySetInnerHTML: { __html: b.doc.html } }) : null,
      artHtml: art ? React.createElement('div', { 'data-art-body': '', dangerouslySetInnerHTML: { __html: art.html } }) : null,
      art: art
        ? { ...art, href: '/' + art.s + '/', url: SITE + '/' + art.s + '/', hasHtml: true, useLocal: false, loading: false, missing: false, hasBody: !!art.authorBio, hasX: !!art.x, mins: art.mins || 0, authorImg: art.authorImg || MEDIA_BASE + 'WhatsApp-Image-2025-10-08-at-12.46.32-PM-1.jpeg',
            shareIn: 'https://www.linkedin.com/shareArticle?mini=true&url=' + SHARE, shareX: 'https://x.com/intent/post?url=' + SHARE + '&text=' + encodeURIComponent(art.t), shareFb: 'https://www.facebook.com/sharer.php?u=' + SHARE }
        : BLANK,
      footAbout: this.link(VIEW_PATH.about),
      footContact: this.link(VIEW_PATH.contact),
      body: [], related: (b.related || []).map(card), audiences: AUD.map((a, i) => ({ ...a, n: '0' + (i + 1) })), team: TEAM,
      copyLabel: this.state.copied ? 'Copied' : 'Copy link', copyDone: this.state.copied ? 'Copied' : '',
      copyLink: () => { navigator.clipboard && navigator.clipboard.writeText(SITE + '/' + (art ? art.s : '') + '/'); this.setState({ copied: true }) },
      contactSent: this.state.contactSent, contactOpen: !this.state.contactSent, onContact: this.sendContact,
      contactFields: CF.map((f) => ({ id: 'cf-' + f.k, label: f.label, type: f.type, area: !!f.area, input: !f.area,
        value: this.state.cf[f.k] || '', error: this.state.cfErr[f.k] || '', invalid: this.state.cfErr[f.k] ? 'true' : 'false',
        onInput: (e) => this.setState({ cf: { ...this.state.cf, [f.k]: e.target.value }, cfErr: { ...this.state.cfErr, [f.k]: '' } }) })),
      listCount: (listAll || listItems.length) + ((listAll || listItems.length) === 1 ? ' article' : ' articles'),
      listMore: !q && listAll > listItems.length, showMoreList: () => this.setState((x) => ({ listN: (x.listN || 24) + 24 })),
      listEmpty: showList && listItems.length === 0 && (!q || !!s.index),
    }
  }

  render() {
    return <View v={this.renderVals()} />
  }
}


export function MagazineApp({ boot }: { boot: Boot }) {
  const router = useRouter()
  return <Magazine boot={boot} router={router} />
}
