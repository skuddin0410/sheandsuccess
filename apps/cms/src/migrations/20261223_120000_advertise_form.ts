import { type MigrateDownArgs, type MigrateUpArgs, sql } from '@payloadcms/db-postgres'

/** New form on the redesigned magazine website: "Advertise With Us" requests land in the Inbox. */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`ALTER TYPE "public"."enum_submissions_type" ADD VALUE IF NOT EXISTS 'advertise' AFTER 'contact'`)
}

export async function down(_args: MigrateDownArgs): Promise<void> {
  // Postgres cannot drop a value from an enum; an unused 'advertise' value is harmless.
}
