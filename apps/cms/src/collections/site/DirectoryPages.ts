import type { CollectionConfig } from 'payload'

import { anyone, isStaff } from '../../access'
import { GROUP, orderField, siteHooks, urlField } from './helpers'

/**
 * Pages that are a list of organisation cards (logo, name, description, "Learn More" button):
 * the 13 province and territory Resources pages and the two Partners pages.
 * Website: /<slug>/ (e.g. /ontario/, /media-partners/), same addresses as the WordPress site.
 */
export const DirectoryPages: CollectionConfig = {
  slug: 'directory-pages',
  labels: { singular: 'Directory page', plural: 'Resources & partners' },
  admin: {
    group: GROUP.pages,
    useAsTitle: 'title',
    defaultColumns: ['title', 'kind', 'slug', 'updatedAt'],
    description: 'Province/territory resource pages and the Media / Strategic partner pages. Each card has a logo, name, text and a "Learn More" link.',
  },
  access: { read: anyone, create: isStaff, update: isStaff, delete: isStaff },
  defaultSort: 'order',
  fields: [
    { name: 'title', type: 'text', required: true },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      admin: { position: 'sidebar', description: 'Web address: /<slug>/, e.g. ontario → sheandsuccess.ca/ontario/' },
      validate: (v: unknown) => (typeof v === 'string' && /^[a-z0-9-]+$/.test(v) ? true : 'Lower-case letters, numbers and dashes only'),
    },
    {
      name: 'kind',
      type: 'select',
      required: true,
      defaultValue: 'resources',
      options: [
        { label: 'Resources (province / territory)', value: 'resources' },
        { label: 'Partners', value: 'partners' },
      ],
      admin: { position: 'sidebar', description: 'Decides which menu the page belongs to.' },
    },
    orderField,
    { name: 'intro', type: 'textarea', admin: { description: 'Optional text above the cards.' } },
    {
      name: 'items',
      type: 'array',
      label: 'Cards',
      labels: { singular: 'Card', plural: 'Cards' },
      admin: { initCollapsed: true, components: { RowLabel: '/components/RowLabelName#RowLabelName' } },
      fields: [
        { name: 'name', type: 'text', required: true },
        { name: 'logo', type: 'upload', relationTo: 'media' },
        { name: 'text', type: 'textarea', admin: { description: 'Blank lines start a new paragraph.' } },
        urlField('url', '"Learn More" link.'),
        { name: 'buttonLabel', type: 'text', defaultValue: 'Learn More' },
      ],
    },
    { name: 'wpId', type: 'number', index: true, admin: { position: 'sidebar', readOnly: true, description: 'WordPress page id (import).' } },
  ],
  hooks: siteHooks('directory-pages', (d) => [`directory:${d.slug}`], (d) => [`/${d.slug}/`]),
}
