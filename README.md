# She & Success — website + CMS

The new home of **sheandsuccess.ca**, moving off WordPress/Elementor onto the same stack as CanadianSME,
with the same look, the same content and **the same web addresses** (so Google rankings carry over).

| Folder | What it is | Will run at |
| --- | --- | --- |
| `apps/web` | Public website, Next.js 15 — the SmartMag design of the WordPress site | `sheandsuccess.ca` |
| `apps/cms` | CMS dashboard + API (Payload 3), login required | `cms.sheandsuccess.ca` |
| `packages/shared` | The data contract between the two (`site.ts`), URL shapes | — |

Both apps use one Supabase project (**She & Success**, ref `iibdkolkkphqokgbebgf`, ca-central-1): Postgres
for content, users and form entries; Storage bucket `media` (public) for images.

## What is in the CMS

- **Articles** (517 from WordPress), **Media**, **Magazine issues**
- **Pages** — About Us, Podcast, Subscription, Contact Us are built from *page sections* (text + image, icon
  list, team, YouTube videos, article grid, Issuu embed, subscribe form, contact cards); Privacy Policy and
  Terms keep their WordPress text
- **Resources & partners** — the 13 province pages and Media / Strategic Partners, one card per organisation
- **Homepage** — the flipbook, Editor Picks, brand logos, Awards band and every article section, each set
  to a category or to hand-picked articles
- **Menus**, **Site settings** (logo, social links, footer, contact details, Fillout form link)
- **Subscribers** (Subscription page → Mailchimp), **Submissions**, Categories (nested like WordPress:
  `/category/industry/women-in-tech/`), Tags, Authors, Users, Activity log, Redirects

## Workflows (`.github/workflows`, all read-only on WordPress)

| Workflow | Start by pushing to | Result branch |
| --- | --- | --- |
| WordPress snapshot (JSON + screenshots) | `run-snapshot` | `wp-export` |
| Full preview: whole site in the runner, old vs new screenshots, every WordPress address checked | `run-preview` | `preview-results` |
| Import into the live Supabase database | `run-import` (or Actions › Run) | `import-results` |
| Fetch logo/favicons | `run-assets` | `assets` |

## Go live — steps

1. **Supabase** (dashboard › project *She & Success*):
   - Connect › Session pooler string → `DATABASE_URL` (with the database password).
   - Storage › S3 Connection › new access key → `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`.
     Endpoint `https://iibdkolkkphqokgbebgf.storage.supabase.co/storage/v1/s3`, bucket `media` (already created).
2. **GitHub › Settings › Secrets › Actions**: add `DATABASE_URL`, `SUPABASE_URL`
   (`https://iibdkolkkphqokgbebgf.supabase.co`), `S3_ENDPOINT`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`.
   Then push to `run-import`: creates the tables and copies everything with its images (about 30–40 min).
3. **AWS Amplify**: two apps from this repo, monorepo roots `apps/cms` and `apps/web` (`amplify.yml`).
   - CMS: `DATABASE_URL`, `PAYLOAD_SECRET` (random 32+), `NEXT_PUBLIC_SERVER_URL`, `NEXT_PUBLIC_SITE_URL`,
     `SUPABASE_URL`, `S3_BUCKET=media`, `S3_ENDPOINT`, `S3_REGION=ca-central-1`, `S3_ACCESS_KEY_ID`,
     `S3_SECRET_ACCESS_KEY`, `FORMS_SECRET`, `CORS_ORIGINS`, `WEBSITE_URL`, optional `MAILCHIMP_API_KEY`,
     `MAILCHIMP_AUDIENCE_ID`, `SMTP_USER`, `SMTP_PASS`, `FORMS_NOTIFY_CONTACT_TO`.
   - Website: `CMS_URL`, `SITE_URL`, `FORMS_SECRET` (same as CMS), `SUPABASE_URL`, `SITE_NOINDEX=true` until go-live.
4. Create the first admin at `<cms>/admin` (the first account becomes Admin).
5. **DNS switch** (when the Amplify site is checked): point `sheandsuccess.ca` + `www` at the website app,
   keep WordPress reachable at `old.sheandsuccess.ca`, set `SITE_URL=https://sheandsuccess.ca` and
   `SITE_NOINDEX=false`, redeploy. Submit `https://sheandsuccess.ca/sitemap.xml` in Search Console.

## Run it locally

```bash
pnpm install
cp apps/cms/.env.example apps/cms/.env   # DATABASE_URL (local Postgres), PAYLOAD_SECRET, FORMS_SECRET …
cp apps/web/.env.example apps/web/.env   # CMS_URL=http://localhost:3000, same FORMS_SECRET
pnpm migrate
pnpm import:wp                           # read-only copy from sheandsuccess.ca
pnpm dev                                 # CMS :3000/admin · website :3001
```
