/**
 * Homepage wording and picks from Kripa's "Website review & placement guide" (31 Dec 2026).
 *
 * The homepage fills itself from the CMS. For the stories listed here it uses a shorter headline, a one-line
 * reason to read, and the guest's name; any other story shows its own title and summary. Every line below was
 * checked against the article it points to, and quotes are word for word.
 *
 * Choosing stories, in this order:
 *  1. stories ticked in the CMS ("Editor's pick" for This week, "Show in big homepage spots" for the opening);
 *  2. PICKS below, until PICKS_UNTIL;
 *  3. the newest stories, one per subject.
 */
export type Editorial = {
  /** Small label: topic. */ k: string
  /** Short headline. */ t: string
  /** Part of the headline in red italics. */ em?: string
  /** One-line reason to read. */ x?: string
  /** Guest. */ name?: string
  /** Exact quote from the article. */ q?: string
  /** Where the face is, for cropped photos (CSS object-position). */ pos?: string
  /** Monthly profile: town, photo of the work, inset portrait, photo credit. */
  city?: string
  work?: string
  workAlt?: string
  inset?: string
  insetAlt?: string
  credit?: string
}

const MEDIA = 'https://hnspmjkodhlefntvsvrw.supabase.co/storage/v1/object/public/media/'

export const PICKS_UNTIL = '2027-02-01'
export const PICKS = {
  /** Opening slides 2 (leadership) and 3 (ownership). */
  opening: ['responsible-disruption-maureen-terralheiro-on-building-a-business-that-humanizes-ai', 'buying-into-entrepreneurship-reece-tomlinson-on-business-ownership-and-opportunity-for-women'],
  /** This week: the lead, then ownership, careers and leadership/technology. */
  week: [
    'kiran-mann-is-redefining-what-modern-manufacturing-leadership-looks-like',
    '6-negotiation-tactics-to-protect-your-pricing-and-win-clients',
    'how-alison-simpson-turned-a-38-year-career-into-a-rewired-success-story',
    'she-built-the-technology-now-give-her-the-first-contract',
  ],
  interviews: [
    'the-courage-to-be-heard-julie-blue-on-voice-creativity-and-connection',
    'beyond-the-website-caitlyn-costa-on-building-brands-for-the-next-era-of-digital-marketing',
    'possibility-has-no-expiry-date-may-crawford-on-experience-reinvention-and-clarity',
  ],
  finance: [
    'scale-with-clarity-aman-tagores-guide-to-cash-flow-clean-financials-and-sustainable-growth',
    'the-loan-she-never-applied-for-canadas-overlooked-financing-gap',
    'wealth-with-purpose-helen-ching',
  ],
}

export const EDITORIAL: Record<string, Editorial> = {
  'responsible-disruption-maureen-terralheiro-on-building-a-business-that-humanizes-ai': {
    k: 'Tech & AI', t: 'Who keeps AI', em: 'human?', x: 'Maureen Terralheiro on building a business that puts people first when AI arrives.', name: 'Maureen Terralheiro',
  },
  'buying-into-entrepreneurship-reece-tomlinson-on-business-ownership-and-opportunity-for-women': {
    k: 'Ownership', t: 'What if you bought a business?', em: 'bought', x: 'Reece Tomlinson on becoming an owner by buying a company that already exists.', name: 'Reece Tomlinson',
  },
  'kiran-mann-is-redefining-what-modern-manufacturing-leadership-looks-like': {
    k: 'Leadership', t: 'Who gets a say when a factory automates?', x: 'Kiran Mann, CEO of Brar’s, on why change starts with people.', name: 'Kiran Mann', pos: '100% 50%',
  },
  '6-negotiation-tactics-to-protect-your-pricing-and-win-clients': { k: 'Pricing', t: 'Six ways to hold your price' },
  'how-alison-simpson-turned-a-38-year-career-into-a-rewired-success-story': { k: 'Careers', t: 'A new direction after 38 years', name: 'Alison Simpson' },
  'she-built-the-technology-now-give-her-the-first-contract': { k: 'Tech', t: 'Give her the first contract' },
  'the-courage-to-be-heard-julie-blue-on-voice-creativity-and-connection': {
    k: 'Interview', t: 'The courage to be heard', name: 'Julie Blue', q: 'In business, we can be articulate and polished yet fail to connect.', pos: '98% 50%',
  },
  'beyond-the-website-caitlyn-costa-on-building-brands-for-the-next-era-of-digital-marketing': { k: 'Interview', t: 'Can motherhood reshape ambition?', name: 'Caitlyn Costa' },
  'possibility-has-no-expiry-date-may-crawford-on-experience-reinvention-and-clarity': { k: 'Interview', t: 'What comes after a career in finance?', name: 'May Crawford' },
  'scale-with-clarity-aman-tagores-guide-to-cash-flow-clean-financials-and-sustainable-growth': {
    k: 'Cash flow', t: 'What do you need to know before you grow?', x: 'Aman Tagore on cash flow and financial reporting.', name: 'Aman Tagore',
  },
  'the-loan-she-never-applied-for-canadas-overlooked-financing-gap': { k: 'Capital', t: 'The loan she never applied for' },
  'wealth-with-purpose-helen-ching': { k: 'Wealth', t: 'Helen Ching on financial confidence', name: 'Helen Ching' },
  'how-amanda-buhse-turned-creative-passion-into-a-thriving-canadian-business': {
    k: 'Business Woman of the Month', t: 'It started with two friends.', em: 'two friends.', name: 'Amanda Buhse', city: 'Winnipeg, Manitoba',
    x: 'They made candles to spend time together. Their kitchen-table project became Coal and Canary.',
    work: MEDIA + 'SS-Dec-2026-9.jpg', workAlt: 'Two hands touching lit Coal and Canary candles together', inset: MEDIA + 'SS-Dec-2026-7.jpg', insetAlt: 'Amanda Buhse holding two lit candles', credit: 'Bri Orchard Photography',
  },
  'the-ethical-ai-premium-how-responsible-tech-adoption-and-digital-policy-scale-modern-workplaces': {
    k: 'Podcast', t: 'Who sets the rules for AI at work?', x: 'The CEO of Ethical Digital on the questions to ask before a team starts using AI.', name: 'Katrina German',
  },
  'from-silence-to-strategy-a-litigator-and-founders-guide-to-workplace-resilience': { k: 'Podcast', t: 'Why do employees stay silent at work?', name: 'Sunira Chaudhri' },
  'the-vision2reality-engine-how-mentorship-free-business-communities-and-social-impact-drive-legacy': { k: 'Podcast', t: 'How do you build a network from scratch?', name: 'Winnie Hsu' },
  'bgc-canada-appoints-onome-ako-as-president-chief-executive-officer': { k: 'News', t: 'BGC Canada names its next CEO' },
  'siemens-appoints-christine-herbst-kubitz-to-lead-operations-in-canada': { k: 'News', t: 'Siemens names its next Canada lead' },
}

/** The end of each topic panel: one practical prompt and a related tool, guide or script. */
export type Prompt = { text: string; label: string; act: 'loan' | 'be' | 'guide' | 'script' | 'story'; slug?: string }
export const PROMPTS: Record<string, Prompt> = {
  finance: { text: 'Which payments are due before your next invoice clears?', label: 'Check loan payments', act: 'loan' },
  leadership: { text: 'Which decisions this week still need a person’s judgment?', label: 'Read the five', act: 'story', slug: '5-leadership-decisions-that-still-need-a-human-touch' },
  tech: { text: 'What should your team know before anyone logs in to a new AI tool?', label: 'Five conversations to have', act: 'story', slug: '5-essential-conversations-to-have-before-bringing-ai-into-your-workplace' },
  founders: { text: '“I can work within that budget if we adjust the scope. Which part matters most to you?”', label: 'Copy the script', act: 'script' },
  industry: { text: 'How many sales cover your costs this month?', label: 'Find my break-even point', act: 'be' },
  workplace: { text: 'Do you know the rules on hours and leave where you work?', label: 'Open a local guide', act: 'guide' },
}
