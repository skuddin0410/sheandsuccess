import type { Field, GlobalConfig } from 'payload'

import { anyone, isStaff } from '../access'
import { GROUP, urlField } from '../collections/site/helpers'
import { notifyFrontend } from '../utilities/revalidate'

/** Where a homepage block gets its articles. */
const source = (prefix = ''): Field[] => [
  {
    name: 'source',
    type: 'select',
    required: true,
    defaultValue: 'category',
    options: [
      { label: 'Newest articles in the categories below', value: 'category' },
      { label: 'The articles I pick below', value: 'picked' },
      { label: 'Newest articles on the whole site', value: 'latest' },
    ],
  },
  {
    name: 'categories',
    type: 'relationship',
    relationTo: 'categories',
    hasMany: true,
    admin: { condition: (_, s) => s?.source === 'category', description: `${prefix}Articles in any of these categories, newest first.` },
  },
  {
    name: 'posts',
    type: 'relationship',
    relationTo: 'posts',
    hasMany: true,
    admin: { condition: (_, s) => s?.source === 'picked', description: 'In this order. Drag to reorder.' },
  },
  {
    name: 'count',
    type: 'number',
    defaultValue: 6,
    min: 1,
    max: 24,
    admin: { description: 'How many articles to show.' },
  },
]

const LAYOUTS = [
  { label: 'Grid of cards, 3 per row', value: 'grid' },
  { label: 'Cards with the title in a white box over the image', value: 'overlay' },
  { label: 'Dark band: one big story + two on the right', value: 'dark-feature' },
  { label: 'Slider, 3 visible (light)', value: 'slider' },
  { label: 'Slider, 3 visible (dark band)', value: 'dark-slider' },
  { label: 'List: image left, title and excerpt right', value: 'list' },
  { label: 'Grid with a category label over each title', value: 'label-grid' },
]

const SIDE_LAYOUTS = [
  { label: 'Small list (title left, thumbnail right)', value: 'small-list' },
  { label: 'Small grid, 2 per row', value: 'small-grid' },
]

/** Everything on the homepage, top to bottom. Each block can follow a category or show picked articles. */
export const Homepage: GlobalConfig = {
  slug: 'homepage',
  label: 'Homepage',
  admin: { group: GROUP.homepage, description: 'The homepage, top to bottom. Changes show on the website within about a minute.' },
  access: { read: anyone, update: isStaff },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Top',
          description: 'Magazine flipbook and Editor Picks beside it.',
          fields: [
            urlField('flipbookUrl', 'Leave empty to always show the newest She & Success issue on read.canadiansme.ca. To pin a different issue, paste its read.canadiansme.ca link (add &page=5 to open on page 5).'),
            { name: 'editorPicksTitle', type: 'text', defaultValue: 'Editor Picks' },
            {
              name: 'editorPicks',
              type: 'relationship',
              relationTo: 'posts',
              hasMany: true,
              maxRows: 4,
              admin: { description: 'Shown numbered 1, 2… Empty: articles ticked "Editor’s pick", newest first.' },
            },
            {
              name: 'brandLogos',
              type: 'array',
              label: 'Brand logos row',
              maxRows: 6,
              fields: [
                { name: 'logo', type: 'upload', relationTo: 'media', required: true },
                { name: 'alt', type: 'text' },
                urlField('href', 'Where the logo links to.'),
              ],
            },
          ],
        },
        {
          label: 'Awards banner',
          description: 'The dark She & Success Award band.',
          fields: [
            {
              name: 'award',
              type: 'group',
              fields: [
                { name: 'show', type: 'checkbox', defaultValue: true },
                { name: 'kicker', type: 'text', defaultValue: 'She & Success Award' },
                { name: 'title', type: 'text', defaultValue: 'Celebrating Canadian women driving progress.' },
                { name: 'text', type: 'textarea' },
                { name: 'buttonLabel', type: 'text', defaultValue: 'Nominations Closed' },
                urlField('buttonHref', 'Button link. Empty: the button is shown but does not link anywhere.'),
                { name: 'image', type: 'upload', relationTo: 'media' },
              ],
            },
          ],
        },
        {
          label: 'Sections',
          description: 'The article blocks below the awards band, in order.',
          fields: [
            {
              name: 'sections',
              type: 'array',
              labels: { singular: 'Section', plural: 'Sections' },
              admin: { initCollapsed: true, components: { RowLabel: '/components/RowLabelName#RowLabelName' } },
              fields: [
                { name: 'title', type: 'text', admin: { description: 'Heading in gold. Empty: no heading.' } },
                { name: 'layout', type: 'select', required: true, defaultValue: 'grid', options: LAYOUTS },
                ...source(),
                urlField('viewMoreHref', '“View More” button at the right of the heading. Empty: no button.'),
                {
                  name: 'side',
                  type: 'group',
                  label: 'Right-hand column (optional)',
                  admin: { description: 'A narrow column next to this section, e.g. “Women in Tech” next to “Women Entrepreneur”.' },
                  fields: [
                    { name: 'enabled', type: 'checkbox', label: 'Show a right-hand column' },
                    { name: 'title', type: 'text', admin: { condition: (_, s) => Boolean(s?.enabled) } },
                    { name: 'layout', type: 'select', defaultValue: 'small-list', options: SIDE_LAYOUTS, admin: { condition: (_, s) => Boolean(s?.enabled) } },
                    {
                      type: 'collapsible',
                      label: 'Articles',
                      admin: { condition: (_, s) => Boolean(s?.enabled) },
                      fields: source('Right column: '),
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
  ],
  hooks: {
    afterChange: [
      async ({ doc, req }) => {
        await notifyFrontend(req, { collection: 'homepage', event: 'change', paths: ['/'], tags: ['homepage', 'site'] })
        return doc
      },
    ],
  },
}
