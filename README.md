# She & Success — three websites, one CMS

The three She & Success websites, on the same stack as CanadianSME, each with its current look, content and
**the same web addresses** (so Google rankings carry over) — and **one CMS** and **one Supabase project** for all three.

| Folder | What it is | Will run at |
| --- | --- | --- |
| `apps/web` | Magazine website, Next.js 15 — the SmartMag design of the WordPress site | `sheandsuccess.ca` |
| `apps/awards` | Awards website, Next.js 15 — the design in `apps/awards/design-src` (plain HTML pages, `site.css`, `site.js`) shown exactly as delivered; after editing it run `pnpm --filter @sheandsuccess/awards design:convert`. Forms go to the CMS Inbox | `sheandsuccessawards.ca` |
| `apps/foundation` | Foundation website, Next.js 15 — same design as the current site (moved here from the `sheandsuccessfoundation` repo) | `sheandsuccessfoundation.ca` |
| `apps/cms` | **The one CMS** for all three (Payload 3), login required | `cms.sheandsuccess.ca` |
| `packages/shared` | Data contracts (`site.ts` magazine, `awards.ts`, `foundation.ts`), URL shapes, form types | — |

All apps use one Supabase project (**She & Success**, ref `hnspmjkodhlefntvsvrw`, ca-central-1 — created as
"She & Success Awards", to be renamed): Postgres for content, users and form entries; Storage bucket `media`
(public) for pictures and PDFs.

### How the three sites share the CMS

- Sidebar: the magazine's sections as before, plus **Awards website** (categories, judging panel by year,
  sponsorship packages, team, nominations status & key dates, menus, every page) and **Foundation website**
  (every page, stories, header & footer).
- **One Inbox** (Audience › Inbox): forms from all three sites, with a *Site* column. Awards contact and
  sponsorship messages are also emailed to `FORMS_NOTIFY_AWARDS_TO` (default info@sheandsuccess.ca) once SMTP
  is set; Awards newsletter sign-ups go to Mailchimp with the tag `she-and-success-awards`.
- Foundation pages keep their exact design: each page is a list of sections, and each section lists its texts,
  buttons, links and pictures to edit. The layout itself can't be changed or broken from the CMS.
- APIs: `/api/site/*` (magazine), `/api/awards/*`, `/api/foundation/*`, forms `/api/forms/<type>`.
- Content of the Awards and Foundation sites is loaded by `pnpm seed:sites` (also run by the import workflow;
  only fills what is empty). Their pictures are in `apps/cms/seed-files/`.

## What is in the CMS

- **Articles** (517 from WordPress), **Media**, **Magazine issues**
- **Pages** — About Us, Podcast, Subscription, Contact Us are built from *page sections* (text + image, icon
  list, team, YouTube videos, article grid, magazine embed (read.canadiansme.ca), subscribe form, contact cards); Privacy Policy and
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

1. **Supabase** (dashboard › project *She & Success*, ref `hnspmjkodhlefntvsvrw`):
   - Connect › Session pooler string → `DATABASE_URL` (with the database password).
   - Storage › S3 Connection › new access key → `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`.
     Endpoint `https://hnspmjkodhlefntvsvrw.storage.supabase.co/storage/v1/s3`, bucket `media` (already created).
2. **GitHub › Settings › Secrets › Actions**: add `DATABASE_URL`, `SUPABASE_URL`
   (`https://hnspmjkodhlefntvsvrw.supabase.co`), `S3_ENDPOINT`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`.
   Then push to `run-import`: creates the tables, loads the Awards and Foundation websites, and copies the
   magazine from WordPress with its images (about 30–40 min).
3. **AWS Amplify**: four apps from this repo, monorepo roots `apps/cms`, `apps/web`, `apps/awards` and
   `apps/foundation` (`amplify.yml`).
   - CMS: `DATABASE_URL`, `PAYLOAD_SECRET` (random 32+), `NEXT_PUBLIC_SERVER_URL`, `NEXT_PUBLIC_SITE_URL`,
     `SUPABASE_URL`, `S3_BUCKET=media`, `S3_ENDPOINT`, `S3_REGION=ca-central-1`, `S3_ACCESS_KEY_ID`,
     `S3_SECRET_ACCESS_KEY`, `FORMS_SECRET`, `CORS_ORIGINS`, `WEBSITE_URL`, optional `MAILCHIMP_API_KEY`,
     `MAILCHIMP_AUDIENCE_ID`, `SMTP_USER`, `SMTP_PASS`, `FORMS_NOTIFY_CONTACT_TO`.
   - Each website (magazine, awards, foundation): `CMS_URL`, `SITE_URL`, `FORMS_SECRET` (same as CMS),
     `SUPABASE_URL`, `SITE_NOINDEX=true` until go-live.
   - CMS `CORS_ORIGINS`: the three website addresses, comma-separated. Optional `FORMS_NOTIFY_AWARDS_TO`.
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
pnpm seed:sites                          # Awards + Foundation content and pictures
pnpm import:wp                           # read-only copy from sheandsuccess.ca
pnpm dev                                 # CMS :3000/admin · magazine :3001 · awards :3002 · foundation :3003
```
