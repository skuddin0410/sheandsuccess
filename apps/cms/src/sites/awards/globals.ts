import type { Field, GlobalConfig } from 'payload'

import { anyone, isAdmin, isStaff } from '../../access'
import { SITE_GROUP, image, linkGroup, seoGroup, urlField, validUrl } from '../fields'

const access = { read: anyone, update: isStaff }
const group = (name: string, label: string, fields: Field[], description?: string): Field => ({ name, type: 'group', label, fields, admin: { description } })
const text = (name: string, label?: string, description?: string): Field => ({ name, type: 'text', label, admin: description ? { description } : undefined })
const area = (name: string, label?: string, description?: string): Field => ({ name, type: 'textarea', label, admin: description ? { description } : undefined })

const NOMINATE_NOTE = 'The gold "Nominate" button is automatic: its words follow the nomination status in Settings.'

type Part = 'tagline' | 'heading' | 'text' | 'button' | 'image'
/** A section with any of: small heading, heading, text, a button and a picture. */
const sec = (name: string, label: string, parts: Part[], extra: Field[] = [], description?: string): Field =>
  group(
    name,
    label,
    [
      ...(parts.includes('tagline') ? [text('tagline', 'Small heading')] : []),
      ...(parts.includes('heading') ? [text('heading', 'Heading')] : []),
      ...(parts.includes('text') ? [area('text', 'Text')] : []),
      ...(parts.includes('button') ? [linkGroup('button', 'Button')] : []),
      ...(parts.includes('image') ? [image('image', 'Picture')] : []),
      ...extra,
    ],
    description,
  )

/** Gold band at the top of inner pages: big title on the left, text on the right. */
const goldHero = () => sec('hero', 'Top band (gold)', ['heading', 'text'])

/** Cards: picture, title, text. */
const cards = (name = 'items', label = 'Cards') => ({
  name,
  type: 'array',
  label,
  fields: [image('image', 'Picture'), text('title', 'Title'), area('text', 'Text')],
}) as Field

/** Star list: title + text (+ optional link). */
const points = (name = 'items', label = 'Points', withLink = false) => ({
  name,
  type: 'array',
  label,
  fields: [text('title', 'Title'), area('text', 'Text'), ...(withLink ? [linkGroup('link', 'Link under the text (optional)')] : [])],
}) as Field

const stats = (name = 'stats', label = 'Numbers') => ({
  name,
  type: 'array',
  label,
  fields: [
    {
      type: 'row',
      fields: [text('value', 'Number (e.g. 10+)'), text('label', 'What it counts')],
    },
  ],
}) as Field

/** The sticky "01 / 02 / 03" cards. */
const storySteps = (name: string, label: string, withButton: boolean) => ({
  name,
  type: 'array',
  label,
  fields: [
    text('tab', 'Tab name (beside the number)'),
    text('tagline', 'Small heading'),
    text('heading', 'Heading'),
    area('text', 'Text'),
    ...(withButton
      ? [
          {
            name: 'buttonKind',
            type: 'select',
            label: 'Button',
            defaultValue: 'link',
            options: [
              { label: 'Automatic Nominate button', value: 'nominate' },
              { label: 'Link (below)', value: 'link' },
              { label: 'No button', value: 'none' },
            ],
          } as Field,
          linkGroup('button', 'Link button'),
        ]
      : []),
    image('image', 'Picture'),
  ],
}) as Field

/** Closing section with a heading split over one or two lines. */
const cta = (extra: Field[] = []) =>
  group('cta', 'Closing section', [text('line1', 'Heading, line 1'), text('line2', 'Heading, line 2 (optional)'), area('text', 'Text'), ...extra], NOMINATE_NOTE)

/** Heading of an FAQ section; the questions are in FAQs (ticked for this page). */
const faqHead = () =>
  group('faq', 'Questions section', [text('heading', 'Heading'), text('text', 'Text'), text('moreHeading', 'Heading under the questions'), text('moreText', 'Text under the questions')], 'The questions themselves are in Awards website › FAQs (Awards).')

/* ------------------------------------------------------------------ settings */

/** Nomination status, the nomination form, key dates, logo, contact details and footer. */
export const SiteSettings: GlobalConfig = {
  slug: 'awards-settings',
  label: 'Awards settings',
  admin: { group: SITE_GROUP.awards },
  access: { read: anyone, update: isAdmin },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Nominations',
          fields: [
            {
              name: 'nominationStatus',
              type: 'select',
              required: true,
              defaultValue: 'closed',
              options: [
                { label: 'Open — buttons say "Nominate Now" and open the form', value: 'open' },
                { label: 'Opening soon — buttons say "Nominations Opening Soon"', value: 'upcoming' },
                { label: 'Closed — buttons say "Nominations Closed"', value: 'closed' },
              ],
              admin: { description: 'Changes every nomination button, the header button, and the Nominate page.' },
            },
            { name: 'nominationYear', type: 'number', defaultValue: 2026 },
            urlField('nominationFormUrl', 'Nomination form link', 'The external form that opens when nominations are open.'),
            group('statusMessages', 'Status box on the Nominate page', [
              group('open', 'When open', [text('title'), area('text')]),
              group('upcoming', 'When opening soon', [text('title'), area('text')]),
              group('closed', 'When closed', [text('title'), area('text')]),
            ]),
            {
              name: 'timeline',
              type: 'array',
              label: 'Key dates (timeline on the homepage and the Nominate page)',
              fields: [text('month', 'Month'), text('title', 'Title'), area('text', 'Text')],
            },
          ],
        },
        {
          label: 'Brand & contact',
          fields: [
            image('logo', 'Logo (for the black header and footer)'),
            { name: 'logoAlt', type: 'text', label: 'Logo description', defaultValue: 'She & Success Business Awards' },
            { name: 'contactEmail', type: 'email', defaultValue: 'info@sheandsuccess.ca' },
            {
              name: 'sponsorshipDeck',
              type: 'upload',
              relationTo: 'media',
              label: 'Sponsorship deck (PDF)',
              admin: { description: 'Used by every "Download deck" link.' },
            },
            urlField('mediaKitUrl', 'Media kit link'),
          ],
        },
        {
          label: 'Footer',
          fields: [
            area('newsletterText', 'Text above the newsletter box'),
            area('consentText', 'Newsletter consent text'),
            {
              name: 'socials',
              type: 'array',
              label: 'Social media',
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'network',
                      type: 'select',
                      required: true,
                      options: ['facebook', 'instagram', 'x', 'linkedin', 'youtube', 'tiktok'].map((v) => ({ label: v, value: v })),
                    },
                    { name: 'label', type: 'text', required: true },
                    { name: 'href', type: 'text', required: true, validate: validUrl },
                  ],
                },
              ],
            },
            text('copyright', 'Copyright line'),
          ],
        },
      ],
    },
  ],
}

const navLink: Field[] = [
  {
    type: 'row',
    fields: [
      { name: 'label', type: 'text', required: true },
      { name: 'href', type: 'text', required: true, validate: validUrl, label: 'Link', admin: { description: 'A site path like /about, or a full https:// link.' } },
      { name: 'newTab', type: 'checkbox', label: 'New tab' },
    ],
  },
]

/** Header menu and the footer link columns. */
export const Navigation: GlobalConfig = {
  slug: 'awards-menus',
  label: 'Awards menus',
  admin: { group: SITE_GROUP.awards },
  access,
  fields: [
    { name: 'main', type: 'array', label: 'Header menu', fields: navLink, admin: { description: 'The gold status button after the menu is automatic.' } },
    {
      name: 'footer',
      type: 'array',
      label: 'Footer link columns',
      fields: [
        { name: 'title', type: 'text', required: true },
        {
          name: 'links',
          type: 'array',
          fields: [
            ...navLink,
            {
              name: 'special',
              type: 'select',
              label: 'Or link to',
              options: [
                { label: 'The sponsorship deck (download)', value: 'deck' },
                { label: 'The media kit', value: 'mediaKit' },
              ],
              admin: { description: 'Overrides the link above.' },
            },
          ],
        },
      ],
      admin: { description: 'The "Follow us" column is built from Site settings › Footer › Social media.' },
    },
  ],
}

/* ------------------------------------------------------------------ pages */

const page = (slug: string, label: string, fields: Field[]): GlobalConfig => ({
  slug,
  label,
  admin: { group: SITE_GROUP.awardsPages, description: NOMINATE_NOTE },
  access,
  fields: [...fields, seoGroup()],
})

export const Homepage = page('awards-homepage', 'Homepage', [
  sec('hero', 'Top section', ['heading', 'text', 'button', 'image'], [], 'Second button beside the automatic Nominate button.'),
  sec('moment', '"The moment"', ['tagline', 'heading', 'text', 'image'], [stats()]),
  group('powered', '"Powered by" magazine covers', [
    text('heading', 'Heading'),
    {
      name: 'issues',
      type: 'array',
      label: 'Magazine issues',
      fields: [image('image', 'Cover'), text('label', 'Issue name (for screen readers)'), urlField('href', 'Link (read.canadiansme.ca issue)')],
    },
  ]),
  sec('origin', '"Origin"', ['tagline', 'heading', 'text', 'button', 'image']),
  storySteps('process', 'How it works (sticky cards)', true),
  sec('impact', '"Impact"', ['tagline', 'heading', 'text', 'button', 'image']),
  sec('pillars', '"Our pillars"', ['tagline', 'heading', 'text', 'button'], [cards()]),
  sec('timeline', '"Timeline" (the dates are in Awards website › Awards settings)', ['tagline', 'heading', 'text', 'button']),
  sec('categories', '"Categories" (cards come from Award categories)', ['tagline', 'heading', 'text']),
  group('steps', 'Three steps', [
    image('image', 'Picture'),
    {
      name: 'items',
      type: 'array',
      fields: [
        {
          name: 'icon',
          type: 'select',
          defaultValue: 'person',
          options: [
            { label: 'Person', value: 'person' },
            { label: 'Arrow', value: 'arrow' },
            { label: 'Document', value: 'document' },
            { label: 'Star', value: 'star' },
          ],
        },
        text('title', 'Title'),
        area('text', 'Text'),
      ],
    },
  ]),
  group('cta', '"Ready to nominate?"', [
    text('heading', 'Heading'),
    area('textOpen', 'Text when nominations are open'),
    area('textClosed', 'Text when nominations are closed or opening soon'),
    linkGroup('button', 'Second button'),
  ]),
  faqHead(),
])

export const AboutPage = page('awards-about', 'About', [
  sec('hero', 'Top section', ['tagline', 'heading', 'text', 'button', 'image']),
  sec('team', '"Meet the team" (people come from Awards website › Team)', ['tagline', 'heading', 'text']),
  storySteps('story', 'Our story (sticky cards)', false),
  sec('magazine', 'Magazine', ['tagline', 'heading', 'text', 'button', 'image']),
  sec('whyNow', '"Why this matters now"', ['heading', 'text', 'image']),
  sec('principles', '"Principles"', ['tagline', 'heading', 'text', 'button'], [cards()]),
  sec('numbers', '"The numbers"', ['tagline', 'heading', 'text'], [stats()]),
  group('benefits', 'Benefits', [points(), image('image', 'Picture')]),
  cta(),
])

export const CategoriesPage = page('awards-categories-page', 'Categories', [
  sec('hero', 'Top section', ['tagline', 'heading', 'text', 'button', 'image']),
  sec('intro', 'Heading above the categories', ['heading', 'text']),
  cta([linkGroup('button', 'Second button')]),
  faqHead(),
])

export const SponsorshipPage = page('awards-sponsorship', 'Sponsorship', [
  goldHero(),
  group('reasons', 'Reasons with picture', [points(), linkGroup('button', 'Button'), image('image', 'Picture')]),
  sec('why', '"Why partner"', ['tagline', 'heading', 'text', 'button'], [cards()]),
  sec('packages', '"Sponsorship packages" (from Awards website › Sponsorship packages)', ['tagline', 'heading', 'text'], [text('championHeading', 'Heading above the Category Champion card')]),
  sec('inquiry', 'Inquiry form', ['tagline', 'heading', 'text'], [area('phoneLine', 'Line under the text', 'Links: [text](tel:+16473957552)')]),
  group('cta', 'Closing section', [text('line1', 'Heading, line 1'), text('line2', 'Heading, line 2'), area('text', 'Text'), text('deckLabel', 'Deck button'), linkGroup('button', 'Second button')]),
])

export const JudgingPage = page('awards-judging', 'Judging panel', [
  goldHero(),
  sec('intro', 'Introduction', ['tagline', 'heading', 'text', 'button', 'image']),
  sec('standards', '"Standards"', ['tagline', 'heading', 'text'], [cards()]),
  sec('panel', '"Meet the panel" (from Awards website › Judging panel)', ['tagline', 'heading', 'text'], [
    { name: 'year', type: 'text', defaultValue: '2026', label: 'Show judges of year', admin: { description: 'e.g. 2026' } },
    text('joinHeading', 'Box: heading'),
    text('joinText', 'Box: text'),
    linkGroup('joinButton', 'Box: button'),
  ]),
  group('cta', 'Closing section', [text('heading', 'Heading'), area('text', 'Text')], NOMINATE_NOTE),
])

export const FaqPage = page('awards-faq', 'FAQ', [goldHero(), faqHead(), cta([linkGroup('button', 'Second button')])])

export const ContactPage = page('awards-contact', 'Contact', [
  goldHero(),
  {
    name: 'groups',
    type: 'array',
    label: 'Contact groups (three columns)',
    fields: [
      {
        name: 'icon',
        type: 'select',
        defaultValue: 'mail',
        options: [
          { label: 'Envelope', value: 'mail' },
          { label: 'Phone', value: 'phone' },
        ],
      },
      text('title', 'Title'),
      area('text', 'Text'),
      {
        name: 'lines',
        type: 'array',
        label: 'Emails / phone numbers',
        fields: [
          {
            type: 'row',
            fields: [
              { name: 'label', type: 'text', required: true },
              { name: 'href', type: 'text', required: true, validate: validUrl, admin: { description: 'mailto:… or tel:…' } },
            ],
          },
        ],
      },
    ],
  },
  sec('form', 'Form section', ['tagline', 'heading', 'text'], [
    { name: 'email', type: 'email' },
    area('phones', 'Phone line', 'Links: [+1 647 395 7552](tel:+16473957552) / [+1 437 778 4446](tel:+14377784446)'),
    text('address', 'Address'),
    { name: 'topics', type: 'array', label: '"I\'m interested in" choices', fields: [{ name: 'text', type: 'text', required: true }] },
  ]),
  cta([linkGroup('button', 'Second button')]),
])

export const NominatePage = page('awards-nominate', 'Nominate', [
  sec('hero', 'Top section', ['heading', 'text', 'image'], [], 'The status box and the button follow Awards website › Awards settings › Nominations.'),
  sec('who', '"Who can be nominated"', ['heading', 'text', 'button', 'image']),
  group('how', 'How it works', [points('items', 'Steps', true), image('image', 'Picture')]),
  sec('timeline', '"Timeline" (the dates are in Awards website › Awards settings)', ['tagline', 'heading', 'text', 'button']),
  faqHead(),
  group('cta', 'Closing section', [text('heading', 'Heading'), area('text', 'Text'), linkGroup('button', 'Second button')], NOMINATE_NOTE),
])

export const awardsGlobals: GlobalConfig[] = [Homepage, AboutPage, CategoriesPage, SponsorshipPage, JudgingPage, FaqPage, ContactPage, NominatePage, SiteSettings, Navigation]
