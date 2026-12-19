# She & Success — website + CMS

The new home of **sheandsuccess.ca**, moving off WordPress/Elementor onto the same stack as CanadianSME:

| Folder | What it is |
| --- | --- |
| `apps/web` | Public website, Next.js 15 — same look and URLs as the current WordPress site |
| `apps/cms` | CMS dashboard + API (Payload 3), login required |
| `packages/shared` | Shared data contract and helpers |

Content (articles, pages, authors, categories, images, SEO fields) is copied from the WordPress site,
read-only, by GitHub Actions workflows in `.github/workflows`.

Status: in progress.
