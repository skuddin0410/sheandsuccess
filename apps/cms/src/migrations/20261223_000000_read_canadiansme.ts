import { type MigrateDownArgs, type MigrateUpArgs, sql } from '@payloadcms/db-postgres'

/**
 * Issuu is replaced by read.canadiansme.ca (data only, no schema change).
 * 1. Homepage flipbook: an Issuu link is cleared, so the homepage shows the newest She & Success issue
 *    on read.canadiansme.ca by itself (site/endpoints.ts). A read.canadiansme.ca link is kept.
 * 2. Awards homepage "Powered by" covers: the October 2025 and December 2025 Issuu links point at the
 *    same issues on read.canadiansme.ca. January 2026 is not on read.canadiansme.ca yet, so it stays.
 */
const AWARDS = [
  ['https://issuu.com/canadiansme/docs/she_success_business_magazine_octob_95a3f4bc7d3219', 'https://read.canadiansme.ca/read?issue=she-and-success-she-and-success-business-magazine-october-2025-edition-a9dc'],
  ['https://issuu.com/canadiansme/docs/she_success_business_magazine_decem_d4571969306e24', 'https://read.canadiansme.ca/read?issue=she-and-success-she-and-success-business-magazine-december-2025-editio-bdd3'],
] as const

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`UPDATE "homepage" SET "flipbook_url" = NULL WHERE "flipbook_url" ILIKE '%issuu.com%'`)
  for (const [from, to] of AWARDS) {
    await db.execute(sql`UPDATE "awards_homepage_powered_issues" SET "href" = ${to} WHERE "href" = ${from}`)
  }
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  for (const [from, to] of AWARDS) {
    await db.execute(sql`UPDATE "awards_homepage_powered_issues" SET "href" = ${from} WHERE "href" = ${to}`)
  }
}
