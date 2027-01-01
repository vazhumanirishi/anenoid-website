# anenoid.com: the website

The Anenoid website: the HaloWing 1200 home page (the owner's design), product and help pages, policies, and the forms that save to Supabase and email a notice.

**For the marketing team:** every word that search engines and AI assistants read lives in the `content/` folder, as plain text. You never need to touch the design files.

## What is where

| You want to change | Edit |
|---|---|
| A page's title, description, heading or text | `content/pages.mjs` (one block per page) |
| Questions and answers (FAQ page, FAQ rich results, llms.txt) | `FAQ` in `content/pages.mjs` |
| Menu, footer links, company email, launch date, social profiles | `content/site.mjs` |
| Google Analytics, Google Search Console and Bing verification | `ga4`, `googleVerification`, `bingVerification` in `content/site.mjs` |
| Company details shown on Business details (legal name, address, GSTIN, grievance officer) | `BUSINESS` in `content/site.mjs` |
| Policies (privacy, terms, refunds, cookies) | `content/policies.mjs`. Ask the company before changing them: they are legal text |
| Journal posts | a new `.md` file in `content/journal/` (see below) |
| Old address → new address (301 redirects) | `REDIRECTS` in `content/pages.mjs` |
| The home page's look | `site/` (the owner's design). Do not change without the owner's approval |

Push a change to the `main` branch and Vercel publishes it in about a minute. Every change gets its own preview link first if you push to another branch and open a pull request.

## Rules for every page

- Title: up to 60 characters, the product or topic first, ending `| Anenoid`.
- Description: 120–160 characters, a real sentence, no keyword lists.
- One `h1` per page. `npm run check` fails the build if a page has more, a title or description is too long, or a link is broken.
- Say only what is true of HaloWing 1200. Do not add prices, ratings, reviews, awards, certifications or compatibility claims unless the company confirms them in writing.

## Adding a page

Copy a block in `PAGES` (`content/pages.mjs`), give it a new `path` (like `/bldc-ceiling-fan-guide/`), `nav`, `title`, `description`, `h1`, `lede`, an optional `hero` picture from `site/`, and `body` sections. The helpers `sec`, `two`, `tiles`, `facts`, `pic` and `cta` give you the site's own layouts. The page is added to the sitemap, llms.txt and breadcrumbs automatically.

## Journal posts

Create `content/journal/how-to-choose-a-ceiling-fan-size.md`:

```md
---
title: How to choose a ceiling fan size for your room
description: A simple guide to blade sweep and room size, with a table for Indian homes.
date: 2027-02-10
image: /still-day.webp
---

Opening paragraph.

## A heading

Text with a [link](/halowing-1200/) and **bold** words.

- a list item
- another
```

The file name becomes the address (`/journal/how-to-choose-a-ceiling-fan-size/`). Add `draft: true` to keep a post unpublished. When the first post exists, the Journal page, its footer link and Article rich results appear by themselves.

## What the build makes for search and AI

- `<title>`, description, canonical URL, Open Graph and Twitter cards on every page
- Structured data (JSON-LD): Organization, WebSite, Product, BreadcrumbList, FAQPage, Article, ContactPage
- `sitemap.xml`, `robots.txt` (search engines and AI crawlers allowed; `/api/` and `/thanks/` kept out), `llms.txt` (a plain summary for AI assistants)
- Real HTML on every page, readable without JavaScript
- Redirects from every address of the old website, so existing links and rankings carry over

## Forms and notices

Three forms post to `/api/submit` (a Vercel function in Mumbai):

| Form | Where | Saved in Supabase table |
|---|---|---|
| Early access (email, finish, 18+, consent) | home page | `subscribers` |
| Contact | /contact/ | `messages` (kind `contact`) |
| Data request (see, correct, delete, unsubscribe) | /your-data/ | `messages` (kind `data-request`) |

Each saved entry also emails a notice to `NOTIFY_TO`. Visitors can only add rows, never read them (Supabase row-level security). Spam is stopped by a hidden field, a minimum fill time and a rate limit. To see entries: Supabase → Table Editor → `subscribers` / `messages`, or the `recent_interest` view.

Vercel environment variables (Settings → Environment Variables):

| Name | Value |
|---|---|
| `SUPABASE_URL` or `VITE_SUPABASE_URL` | `https://bovwdjbpjdkucuixettm.supabase.co` |
| `SUPABASE_ANON_KEY` | the Supabase **publishable** key. Never the secret key |
| `SMTP_USER` | `info@anenoid.com` |
| `SMTP_PASS` | a Zoho **app password** for info@anenoid.com |
| `NOTIFY_TO` | optional, default `vazhumanirishi@anenoid.com` |

## Working on it locally

Needs Node 20 or newer.

```sh
npm install
cp .env.example .env     # fill in the two keys to test the forms
npm run dev              # builds, then opens http://localhost:5300
npm run check            # build + link, title and heading checks
```

Database changes are in `supabase/` as numbered SQL files; run new ones once in Supabase → SQL Editor.
