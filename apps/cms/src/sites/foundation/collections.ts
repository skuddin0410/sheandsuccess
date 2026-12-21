/**
 * Foundation website (sheandsuccessfoundation.ca) in the shared CMS.
 *
 * Pages keep the site's exact design: each page is a list of sections, and each section lists the texts,
 * links and pictures in it (in reading order) for editors to change. The layout itself (the section's HTML)
 * is fixed and not editable here, so a change can never break the design.
 */
import type { CollectionBeforeChangeHook, CollectionConfig, Field, GlobalBeforeChangeHook, GlobalConfig } from 'payload'

import { anyone, isAdmin, isStaff } from '../../access'
import { SITE_GROUP, image, seoGroup, validUrl } from '../fields'

const access = { read: anyone, create: isStaff, update: isStaff, delete: isStaff }
const never = () => false

/** One section of a page: fixed layout + its editable texts, links and pictures. */
const sectionsField = (): Field => ({
  name: 'sections',
  type: 'array',
  label: 'Sections (top to bottom)',
  admin: {
    initCollapsed: true,
    isSortable: false,
    components: { RowLabel: '/components/RowLabelName#RowLabelName' },
    description: 'Open a section to change its texts, links and pictures. The layout of each section stays as designed.',
  },
  // Sections come from the site's design; they are not added or removed here.
  access: { create: never },
  fields: [
    { name: 'label', type: 'text', admin: { hidden: true }, access: { update: never } },
    // The section's HTML with ⟦n⟧ markers. Only the seed writes it (field access blocks everyone else).
    { name: 'template', type: 'textarea', admin: { hidden: true }, access: { create: never, update: never } },
    {
      name: 'slots',
      type: 'array',
      label: 'Texts, links and pictures',
      admin: { isSortable: false, components: { RowLabel: '/components/RowLabelName#RowLabelName' } },
      fields: [
        { name: 'key', type: 'text', admin: { hidden: true }, access: { update: never } },
        {
          name: 'kind',
          type: 'select',
          options: ['text', 'link', 'image'],
          admin: { hidden: true },
          access: { update: never },
        },
        { name: 'label', type: 'text', admin: { hidden: true }, access: { update: never } },
        { name: 'text', type: 'textarea', label: 'Text', admin: { condition: (_, s) => s?.kind === 'text' } },
        { name: 'href', type: 'text', label: 'Link', validate: validUrl, admin: { condition: (_, s) => s?.kind === 'link', description: 'A page like /about, or a full https:// link.' } },
        { ...image('image', 'Picture'), admin: { condition: (_, s) => s?.kind === 'image' } } as Field,
        { name: 'alt', type: 'text', label: 'Picture description (for screen readers)', admin: { condition: (_, s) => s?.kind === 'image' } },
      ],
    },
  ],
})

type Slot = { key?: string; kind?: string; label?: string; [k: string]: unknown }
type Section = { id?: string; label?: string; template?: string; slots?: Slot[] }

/**
 * Keeps every section and every text/link/picture of the design in place: anything removed in the admin
 * (deleting a row) is put back from the saved version, so a page can never lose part of its layout.
 */
function keepSlots(saved: Section[] | undefined, next: Section[] | undefined): Section[] | undefined {
  if (!Array.isArray(saved) || !saved.length) return next
  const byId = new Map((next || []).map((s, i) => [s.id || `#${i}`, s]))
  return saved.map((old, i) => {
    const now = byId.get(old.id || `#${i}`)
    if (!now) return old
    const slotsNow = new Map((now.slots || []).map((x) => [x.key, x]))
    return { ...old, ...now, template: old.template, label: old.label, slots: (old.slots || []).map((o) => ({ ...o, ...(slotsNow.get(o.key) || {}), key: o.key, kind: o.kind, label: o.label })) }
  })
}
const keepSlotsHook: CollectionBeforeChangeHook = ({ data, originalDoc, context }) => {
  if (context?.seeding) return data
  if (data && originalDoc) data.sections = keepSlots(originalDoc.sections, data.sections)
  return data
}
const keepSlotsGlobalHook: GlobalBeforeChangeHook = ({ data, originalDoc, context }) => {
  if (context?.seeding) return data
  if (data && originalDoc) data.sections = keepSlots((originalDoc as { sections?: Section[] }).sections, data.sections)
  return data
}

export const FoundationPages: CollectionConfig = {
  slug: 'foundation-pages',
  labels: { singular: 'Page', plural: 'Pages (Foundation)' },
  admin: {
    group: SITE_GROUP.foundation,
    useAsTitle: 'title',
    defaultColumns: ['title', 'path', 'updatedAt'],
    description: 'Every page of sheandsuccessfoundation.ca. Open a page, then a section, to edit its words, buttons and pictures.',
  },
  defaultSort: 'path',
  access: { ...access, create: isAdmin, delete: isAdmin },
  hooks: { beforeChange: [keepSlotsHook] },
  fields: [
    { name: 'title', type: 'text', required: true, label: 'Page name' },
    {
      name: 'path',
      type: 'text',
      required: true,
      unique: true,
      label: 'Web address',
      admin: { position: 'sidebar', readOnly: true, description: 'e.g. /about' },
    },
    {
      name: 'fillout',
      type: 'checkbox',
      label: 'Page has an embedded Fillout form',
      admin: { position: 'sidebar', readOnly: true },
    },
    sectionsField(),
    seoGroup(),
  ],
}

export const STORY_CATEGORIES = ['Founder', 'Leadership', 'Growth', 'Strategy', 'Insight', 'Interview', 'News'] as const

/** Articles on the Stories page (/blog-stories-2), each at /stories/<slug>. */
export const FoundationStories: CollectionConfig = {
  slug: 'foundation-stories',
  labels: { singular: 'Story', plural: 'Stories (Foundation)' },
  admin: {
    group: SITE_GROUP.foundation,
    useAsTitle: 'title',
    defaultColumns: ['title', 'category', 'date', 'draft'],
    description: 'Stories on the Foundation website. Newest first; the first four show at the top of the Stories page.',
  },
  defaultSort: '-date',
  access,
  fields: [
    { name: 'title', type: 'text', required: true },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      label: 'Web address',
      validate: (v: unknown) => (typeof v === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v) ? true : 'Lower-case words joined by dashes, e.g. my-first-story'),
      admin: { position: 'sidebar', description: 'The story opens at /stories/<this>.' },
      hooks: {
        beforeValidate: [
          ({ value, data }) =>
            value ||
            String(data?.title || '')
              .toLowerCase()
              .normalize('NFKD')
              .replace(/[^\w\s-]/g, '')
              .trim()
              .replace(/[\s_-]+/g, '-')
              .slice(0, 80),
        ],
      },
    },
    { name: 'date', type: 'date', required: true, label: 'Publish date', defaultValue: () => new Date().toISOString(), admin: { position: 'sidebar', date: { pickerAppearance: 'dayOnly' } } },
    { name: 'author', type: 'text', admin: { position: 'sidebar' } },
    { name: 'category', type: 'select', options: [...STORY_CATEGORIES], admin: { position: 'sidebar' } },
    { name: 'draft', type: 'checkbox', label: 'Hide this story (draft)', defaultValue: false, admin: { position: 'sidebar' } },
    { name: 'summary', type: 'textarea', required: true, label: 'Short summary (shown on the story card)' },
    image('image', 'Main picture'),
    { name: 'body', type: 'richText', label: 'Story' },
    seoGroup(),
  ],
}

/** Header menu and footer of every Foundation page. */
export const FoundationChrome: GlobalConfig = {
  slug: 'foundation-chrome',
  label: 'Header & footer (Foundation)',
  admin: { group: SITE_GROUP.foundation, description: 'The menu at the top and the footer at the bottom of every Foundation page.' },
  access: { read: anyone, update: isStaff },
  hooks: { beforeChange: [keepSlotsGlobalHook] },
  fields: [sectionsField()],
}

export const foundationCollections = [FoundationPages, FoundationStories]
export const foundationGlobals = [FoundationChrome]
