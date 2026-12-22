import type { Block, Field } from 'payload'

import { urlField } from '../collections/site/helpers'

/**
 * Building blocks for designed pages (About Us, Podcast, Subscription, Contact Us…). Each block is one
 * band of the page, in the She & Success design. Text fields: a blank line starts a new paragraph and
 * **double asterisks** make words bold.
 */
const kicker: Field = { name: 'kicker', type: 'text', admin: { description: 'Small gold label above the title, e.g. "She & Success".' } }
const title: Field = { name: 'title', type: 'text' }
const body: Field = { name: 'body', type: 'textarea', admin: { description: 'Blank line = new paragraph. **Bold** with double asterisks.' } }
const background: Field = {
  name: 'background',
  type: 'select',
  defaultValue: 'white',
  options: [
    { label: 'White', value: 'white' },
    { label: 'Light grey', value: 'light' },
  ],
}
const imageSide: Field = {
  name: 'imageSide',
  type: 'select',
  defaultValue: 'right',
  options: [
    { label: 'Image on the right', value: 'right' },
    { label: 'Image on the left', value: 'left' },
  ],
}
const button: Field[] = [{ name: 'buttonLabel', type: 'text' }, urlField('buttonHref')]

export const ICONS = ['users', 'user-lock', 'briefcase', 'network', 'gem', 'tools', 'handshake', 'megaphone', 'door', 'star', 'headphones', 'bell', 'share'] as const

const TextImage: Block = {
  slug: 'textImage',
  labels: { singular: 'Text + image', plural: 'Text + image' },
  fields: [
    kicker,
    title,
    body,
    { name: 'images', type: 'upload', relationTo: 'media', hasMany: true, maxRows: 2, admin: { description: 'One image, or two shown overlapping.' } },
    imageSide,
    background,
  ],
}

const IconList: Block = {
  slug: 'iconList',
  labels: { singular: 'Icon list + image', plural: 'Icon lists' },
  fields: [
    kicker,
    title,
    { name: 'image', type: 'upload', relationTo: 'media' },
    imageSide,
    background,
    {
      name: 'items',
      type: 'array',
      fields: [
        { name: 'icon', type: 'select', defaultValue: 'star', options: ICONS.map((i) => ({ label: i, value: i })) },
        { name: 'title', type: 'text' },
        { name: 'text', type: 'textarea' },
      ],
    },
    { name: 'after', type: 'textarea', label: 'Text below the list' },
  ],
}

const Heading: Block = { slug: 'heading', labels: { singular: 'Centred heading', plural: 'Centred headings' }, fields: [kicker, title, background] }

const Embed: Block = {
  slug: 'embed',
  labels: { singular: 'Embed (magazine, video…)', plural: 'Embeds' },
  fields: [urlField('url', 'Embed link, e.g. a read.canadiansme.ca issue link (https://read.canadiansme.ca/read?issue=…) or https://www.youtube.com/embed/…', true), { name: 'label', type: 'text' }, background],
}

const Team: Block = {
  slug: 'team',
  labels: { singular: 'Team', plural: 'Team' },
  fields: [
    kicker,
    title,
    { name: 'people', type: 'array', fields: [{ name: 'photo', type: 'upload', relationTo: 'media' }, { name: 'name', type: 'text', required: true }, { name: 'role', type: 'text' }] },
  ],
}

const PostGrid: Block = {
  slug: 'postGrid',
  labels: { singular: 'Article grid', plural: 'Article grids' },
  fields: [kicker, title, { name: 'categories', type: 'relationship', relationTo: 'categories', hasMany: true }, { name: 'count', type: 'number', defaultValue: 6 }, ...button, background],
}

const VideoGrid: Block = {
  slug: 'videoGrid',
  labels: { singular: 'YouTube videos', plural: 'YouTube videos' },
  fields: [
    kicker,
    title,
    { name: 'videos', type: 'array', fields: [{ name: 'youtubeId', type: 'text', required: true, admin: { description: 'The id in the YouTube link, e.g. bl_uTxquSEg' } }, { name: 'title', type: 'text' }] },
    ...button,
    background,
  ],
}

const Subscribe: Block = {
  slug: 'subscribe',
  labels: { singular: 'Subscribe form', plural: 'Subscribe forms' },
  fields: [kicker, title, body, { name: 'image', type: 'upload', relationTo: 'media', admin: { description: 'Background photo.' } }],
}

const Contact: Block = {
  slug: 'contact',
  labels: { singular: 'Contact cards + form', plural: 'Contact cards + form' },
  fields: [{ name: 'note', type: 'text', admin: { description: 'Address, emails, phones and the form link come from Site settings › Contact.' } }],
}

export const PAGE_BLOCKS: Block[] = [TextImage, IconList, Heading, Embed, Team, PostGrid, VideoGrid, Subscribe, Contact]
