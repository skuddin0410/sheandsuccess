import type { CollectionConfig } from 'payload'

import { canPublishShows, isStaff, publishedOrAuthenticated } from '../../access'
import { slug } from '../../fields/slug'
import { GROUP, nextNumber, siteHooks, urlField } from './helpers'

/** Magazine issues. Website: the newest published issue’s Issuu flipbook shows at the top of the homepage. */
export const MagazineIssues: CollectionConfig = {
  slug: 'magazine-issues',
  labels: { singular: 'Magazine issue', plural: 'Magazine issues' },
  admin: {
    group: GROUP.magazine,
    useAsTitle: 'title',
    defaultColumns: ['number', 'month', 'title', '_status'],
    description: 'The newest published issue is the "current issue" (homepage flipbook).',
  },
  access: {
    read: publishedOrAuthenticated,
    create: canPublishShows,
    update: canPublishShows,
    delete: isStaff,
    readVersions: ({ req }) => Boolean(req.user),
  },
  defaultSort: '-number',
  fields: [
    // "Start with the Issuu link": fills month, description, cover and number (components/IssuuFill.tsx).
    { name: 'issuuFill', type: 'ui', admin: { components: { Field: '/components/IssuuFill#IssuuFill' } } },
    { name: 'title', type: 'text', required: true, admin: { description: 'Cover story headline.' } },
    {
      name: 'number',
      type: 'number',
      required: true,
      unique: true,
      index: true,
      admin: { position: 'sidebar', description: 'Filled with the next number for a new issue.' },
      defaultValue: nextNumber('magazine-issues'),
    },
    { name: 'month', type: 'text', required: true, admin: { position: 'sidebar', description: 'e.g. "August 2026".' } },
    { name: 'issueDate', type: 'date', admin: { position: 'sidebar', date: { pickerAppearance: 'monthOnly' } } },
    slug('month'),
    { name: 'desc', type: 'textarea', label: 'Description' },
    { name: 'cover', type: 'upload', relationTo: 'media' },
    { name: 'coverAlt', type: 'text' },
    urlField('readUrl', 'Issuu or PDF link for "Read this issue".', true),
    {
      name: 'inside',
      type: 'array',
      label: 'Inside this issue',
      fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'meta', type: 'text', admin: { description: 'e.g. "Cover story · 9 min".' } },
        urlField('href'),
      ],
    },
  ],
  hooks: siteHooks('magazine-issues', (d) => [`issue:${d.slug}`], (d) => ['/magazine/', `/magazine/${d.slug}/`]),
  versions: { drafts: true, maxPerDoc: 10 },
}
