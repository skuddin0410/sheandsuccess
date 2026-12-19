import type { Field, GlobalConfig } from 'payload'

import { anyone, isStaff } from '../access'
import { GROUP, urlField } from '../collections/site/helpers'
import { notifyFrontend } from '../utilities/revalidate'

const notify = (slug: string) => async ({ doc, req }: { doc: unknown; req: never }) => {
  await notifyFrontend(req, { collection: slug, event: 'change', paths: ['/'], tags: [slug, 'site'] })
  return doc
}

/** Logo, social links, footer, contact details and the article sidebar. */
export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Site settings',
  admin: { group: GROUP.settings },
  access: { read: anyone, update: isStaff },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'General',
          fields: [
            { name: 'siteName', type: 'text', defaultValue: 'She & Success Business Magazine', admin: { description: 'Used after page titles: “Title - She & Success Business Magazine”.' } },
            { name: 'tagline', type: 'text', defaultValue: 'Empowering Women Entrepreneurs & Leaders' },
            { name: 'logo', type: 'upload', relationTo: 'media', admin: { description: 'Header and footer logo (on dark). Empty: the built-in logo.' } },
            {
              name: 'social',
              type: 'group',
              fields: [
                urlField('facebook'),
                urlField('x', 'X (Twitter)'),
                urlField('instagram'),
                urlField('linkedin'),
              ],
            },
            { name: 'subscribeLabel', type: 'text', defaultValue: 'Subscribe' },
            urlField('subscribeHref', 'The gold button in the header.'),
          ],
        },
        {
          label: 'Footer',
          fields: [
            { name: 'footerAbout', type: 'textarea', label: 'About Us text' },
            { name: 'copyright', type: 'text', defaultValue: 'All Rights Reserved. © Copyright {year}. She & Success Business Magazine', admin: { description: '{year} becomes the current year.' } },
            { name: 'footerPicksTitle', type: 'text', defaultValue: 'Our Picks' },
            { name: 'footerPicksCategory', type: 'relationship', relationTo: 'categories', admin: { description: 'Newest 3 articles of this category. Empty: newest on the site.' } },
            { name: 'footerPopularTitle', type: 'text', defaultValue: 'Most Popular' },
            { name: 'footerPopularCategory', type: 'relationship', relationTo: 'categories' },
          ],
        },
        {
          label: 'Contact',
          fields: [
            { name: 'address', type: 'textarea' },
            { name: 'emails', type: 'textarea', admin: { description: 'One per line.' } },
            { name: 'phones', type: 'text' },
            urlField('contactFormUrl', 'Fillout (or other) form shown on the Contact page, e.g. https://forms.fillout.com/t/...'),
          ],
        },
      ],
    },
  ],
  hooks: { afterChange: [notify('site-settings') as never] },
}

const link: Field[] = [
  { name: 'label', type: 'text', required: true },
  urlField('href', 'Site path like /about-us/ or a full https:// link.', true),
]

/** The main menu (and the slide-out menu behind the ☰ button). */
export const Navigation: GlobalConfig = {
  slug: 'navigation',
  label: 'Menus',
  admin: { group: GROUP.homepage, description: 'The main menu. An item with sub-items opens a drop-down.' },
  access: { read: anyone, update: isStaff },
  fields: [
    {
      name: 'items',
      type: 'array',
      maxRows: 12,
      admin: { components: { RowLabel: '/components/RowLabelName#RowLabelName' } },
      fields: [
        ...link,
        {
          name: 'children',
          type: 'array',
          label: 'Sub-items',
          maxRows: 20,
          admin: { initCollapsed: true },
          fields: link,
        },
      ],
    },
  ],
  hooks: { afterChange: [notify('navigation') as never] },
}
