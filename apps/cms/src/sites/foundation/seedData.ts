/** Foundation seed: the site's pages (converted from the Eleventy build, see seed/pages.json) and its stories (none yet). */
import { readFileSync } from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

/* eslint-disable @typescript-eslint/no-explicit-any */
const dirname = path.dirname(fileURLToPath(import.meta.url))

export function foundationSeed(): { chrome: any; pages: any[]; stories: any[] } {
  const d = JSON.parse(readFileSync(path.resolve(dirname, 'seed/pages.json'), 'utf8'))
  return { chrome: d.chrome, pages: d.pages, stories: [] }
}
