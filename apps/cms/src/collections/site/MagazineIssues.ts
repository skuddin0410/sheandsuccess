import type { CollectionConfig } from 'payload'

import { canPublishShows, isStaff, publishedOrAuthenticated } from '../../access'
import { slug } from '../../fields/slug'
import { GROUP, nextNumber, siteHooks, urlField } from './helpers'

/** Magazine issues, read on read.canadiansme.ca. The homepage flipbook shows the newest She & Success issue there by itself. */
export const MagazineIssues: CollectionConfig = {
  slug: 'magazine-issues',
  labels: { singular: 'Magazine issue', plural: 'Magazine issues' },
  admin: {
    group: GROUP.magazine,
    useAsTitle: 'title',
    defaultColumns: ['number', 'month', 'title', '_status'],
    description: 'Issues are read on read.canadiansme.ca. The homepage shows the newest She & Success issue published there automatically.',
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
    // "Start with the issue on read.canadiansme.ca": fills month, date, description, cover and number (components/ReaderFill.tsx).
    { name: 'readerFill', type: 'ui', admin: { components: { Field: '/components/ReaderFill#ReaderFill' } } },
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
    urlField('readUrl', 'read.canadiansme.ca link of the issue (https://read.canadiansme.ca/read?issue=…), used for "Read this issue".', true),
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
