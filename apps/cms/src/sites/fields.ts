/**
 * Field helpers for the Awards and Foundation sections of the CMS (the three She & Success websites share
 * this one CMS: the magazine, sheandsuccessawards.ca and sheandsuccessfoundation.ca).
 */
import type { Field } from 'payload'

/** Admin sidebar groups for the two sister websites. */
export const SITE_GROUP = {
  awards: 'Awards website',
  awardsPages: 'Awards website › Pages',
  foundation: 'Foundation website',
} as const

/** https:// (or a site path starting with /), tel: or mailto: — never javascript:, data: etc. */
export const validUrl = (v: unknown) =>
  !v || (typeof v === 'string' && (/^https?:\/\/[^\s]+$/i.test(v) || /^\/[^\s]*$/.test(v) || /^#[\w-]*$/.test(v) || /^(tel|mailto):[^\s]+$/i.test(v)))
    ? true
    : 'Use a full https:// link, a site path starting with /, or tel:/mailto:'

export const urlField = (name: string, label?: string, description?: string, required = false): Field => ({
  name,
  type: 'text',
  label,
  required,
  validate: validUrl,
  admin: description ? { description } : undefined,
})

export const image = (name: string, label?: string, description?: string): Field => ({
  name,
  type: 'upload',
  relationTo: 'media',
  label,
  admin: description ? { description } : undefined,
})

/** A list of short texts (stored as rows of { text }). */
export const textList = (name: string, label: string, description?: string): Field => ({
  name,
  type: 'array',
  label,
  admin: { description },
  fields: [{ name: 'text', type: 'text', required: true }],
})

/** Button / link: label + URL (+ open in a new tab). */
export const linkGroup = (name: string, label: string, description?: string): Field => ({
  name,
  type: 'group',
  label,
  admin: { description },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'label', type: 'text' },
        { name: 'href', type: 'text', label: 'Link', validate: validUrl },
        { name: 'newTab', type: 'checkbox', label: 'Open in a new tab' },
      ],
    },
  ],
})

export const orderField: Field = {
  name: 'order',
  type: 'number',
  defaultValue: 0,
  index: true,
  admin: { position: 'sidebar', description: 'Lower numbers show first.' },
}

export const yearField = (description: string): Field => ({
  name: 'year',
  type: 'text',
  required: true,
  index: true,
  validate: (v: unknown) => (typeof v === 'string' && /^(19|20)\d{2}$/.test(v) ? true : 'A year like 2025'),
  admin: { position: 'sidebar', description },
})

/** Title, description and share picture for search engines and social media. */
export const seoGroup = (): Field => ({
  name: 'seo',
  type: 'group',
  label: 'Search & sharing',
  admin: { description: 'What Google and social media show for this page.' },
  fields: [
    { name: 'title', type: 'text', label: 'Page title (browser tab and Google)' },
    { name: 'description', type: 'textarea' },
    image('image', 'Share picture (optional)'),
  ],
})
