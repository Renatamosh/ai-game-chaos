# OMG Playtime

1. Project Overview

Build a production-ready, multi-page, SEO-optimized interactive gaming website called:

omg-games.com

The site hosts small, viral, AI-powered browser games designed for high engagement, repeat visits, and social sharing.

The architecture MUST NOT be a single-page application. Every game and content section must have its own indexable URL.

2. Core Requirements (Non-Negotiable)

2.1 SEO Architecture (CRITICAL)

 Fully server-rendered or static-rendered pages (SSR/SSG)

 Each game has its own unique URL:

/games/would-you-rather

/games/ai-game-master

/games/daily-challenge

 Blog/content pages:

/blog/strategy

/blog/fun-dilemmas

 Homepage is static and optimized for keywords

 No SPA routing for core content pages

2.2 SEO Metadata Requirements

Each page must include:

 Unique <title> tag

 Meta description (120–160 chars)

 Open Graph tags

 Twitter card tags

 Canonical URL (no trailing slash)

 Structured headings (H1, H2, H3 hierarchy)

2.3 Performance Requirements

 Mobile-first responsive design

 Lighthouse score target: 90+

 Lazy-load heavy components

 Minimal JS for initial render

3. Website Structure

3.1 Homepage (/)

Purpose:

 Rank for: “online party games”, “fun browser games”, “AI games online”

Sections:

 Hero: “OMG Games — Instant Fun, AI-Powered Browser Games”

 Featured games grid (3–6 games)

 “Daily Challenge” preview widget

 Trending games (dynamic list)

 SEO text section (~600–1000 words, human-readable)

 Footer with internal links

3.2 Games Index Page (/games)

 List of all games

 Filter by category:

 Party Games

 AI Games

 Brain Games

 Multiplayer

 SEO intro text explaining platform

Each game card includes:

 Title

 Short description

 Time to play

 “Play Now” link (internal link)

4. Individual Game Pages (Core SEO Assets)

Each game must be its own fully indexable page.

4.1 Game: Would You Rather Infinite

URL: /games/would-you-rather

Concept:
Infinite dilemma generator with voting + global stats.

Features:

 AI-generated “Would You Rather” questions

 Voting system

 Global results (% split)

 Category filters:

 funny

 extreme

 moral

 weird

SEO Content Section:

 800–1200 words explaining game mechanics

 Examples of dilemmas

 Internal links to other games

4.2 Game: AI Game Master

URL: /games/ai-game-master

Concept:
Interactive AI storytelling game.

Features:

 User selects scenario:

 zombie apocalypse

 office drama

 space mission

 AI narrates story

 Users choose actions at each step

 Branching outcomes stored per session

SEO Content:

 Explain interactive fiction concept

 Keywords: “AI text adventure game”, “interactive story game”

4.3 Game: Daily Challenge Arena

URL: /games/daily-challenge

Concept:
One rotating mini-game per day.

Features:

 Daily puzzle or reaction game

 Global leaderboard

 Streak counter (stored per user)

 Share result card

SEO:

 “daily browser games”

 “online challenge games”

4.4 Game: Truth or Chaos Generator

URL: /games/truth-or-chaos

Features:

 Random truth/dare generator

 Chaos intensity levels

 Multiplayer pass-and-play mode

SEO focus:

 “party truth or dare online”

 “random dare generator”

5. Blog System (SEO Growth Engine)

Create a blog at /blog

Required pages:

5.1 Blog Index (/blog)

 List posts

 Category filters

5.2 Example Posts:

/blog/why-browser-games-are-back

/blog/best-party-games-online

/blog/ai-entertainment-future

Each blog post must include:

 1200–2000 words

 Internal links to games

 FAQ section (SEO structured content)

6. UI / UX Requirements

Design style:

 Fun, chaotic, modern

 High contrast

 Meme-friendly tone

 Mobile-first

UI components:

 Game cards with hover effects

 Leaderboards

 Voting buttons

 Share result image generator

 “Play Again” loop button

7. Data & Backend Requirements

 User sessions (anonymous allowed)

 Save:

 game history

 streaks

 votes

 Global stats aggregation for:

 Would You Rather

 Daily Challenge

 Lightweight database (Postgres or equivalent)

8. AI Integration Rules

AI must be used only for:

 generating game content (questions, stories)

 moderation of text input

 scenario generation

Do NOT use AI for rendering UI or layout decisions.

9. Internal Linking Strategy (SEO Critical)

Every page must include:

 Links to at least 2 other games

 Links to blog section

 “More games like this” section

10. Monetization (Optional but prepared)

Include structure for:

 Ads placement slots (non-intrusive):

 sidebar

 between content blocks

 Future premium mode:

 ad-free chaos mode

 extra AI scenarios

11. Technical Constraints

 No single-page app architecture

 Clean URL structure

 Static or SSR rendering preferred

 Sitemap.xml auto-generated

 robots.txt included

 Schema.org markup for games + articles

12. SEO Keyword Targeting Strategy

Target clusters:

 “online games free”

 “fun browser games”

 “party games online”

 “would you rather game online”

 “AI story generator”

 “daily challenge game”

13. Final Output Requirement

Generate a fully working web application with:

 Multiple indexable pages

 Game logic implemented

 SEO-optimized content

 Clean UI

 Scalable structure for adding new games

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://ai-game-chaos.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/b6c6d0c4-6b6b-465a-a11c-a37a4e7cdd89).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Editing the site (CMS)

Sign in at `/admin` with an admin account.

- **Pages** lists every page. Open one to edit its text, images, FAQs, SEO data, game questions, address and publishing state. **Add page or blog post** adds a blog post, guide, category, guide hub or standalone page, from scratch or from a Word, Markdown, text or HTML file.
- **Media library** holds uploaded images and audio.
- **Newsletter** holds the signup popup's texts, its on/off switch and the list of everyone who signed up. It needs `supabase/migrations/20261223170000_newsletter_signups.sql` to be run once, and a published `/privacy-policy`.
- **Site settings** holds the site name, default sharing image, footer, redirects and robots.txt.

`/sitemap.txt` and `/sitemap.xml` are written from the published pages on request and leave out pages set to noindex.

On a new database, the **Add the new texts** button on the Pages screen installs the texts in `src/data/site-content.json` and first downloads a backup of what it replaces.

For developers: extra page content lives in `public.page_sections` (slots are documented in `src/lib/page-content.ts`), and game questions in `public.game_content` (`src/lib/question-banks.ts`). `src/data/page-defaults.ts` is what a page shows until it is first saved in the CMS. A new game route needs an entry in both files to be fully editable.

## Hosting on Hostinger

The site needs a Hostinger plan with Node.js apps. Import this repository there with:

| Setting | Value |
| --- | --- |
| Framework | Nitro |
| Node.js version | 22 |
| Package manager | bun |
| Build command | `build:hostinger` |
| Output directory | `.output` |
| Entry file | `server/index.mjs` |

Environment variables: copy the six lines of `.env`.

The database, sign-in and uploaded images stay on the same Supabase project, so edits in `/admin` show on whichever host serves the site.

## Keeping packages safe

Hostinger reports every installed package that has a published vulnerability, including tools that only build the site. These keep that list short:

- Only install what the site uses. Remove a package when its last use goes.
- `stubs/js-yaml` is an empty stand-in for a package that the build tools ask for but this site never uses.
- The **Update packages** workflow checks every morning, updates what it can, tests it and opens a pull request. Packages published less than 24 hours ago are held back (`bunfig.toml`), so a brand new report can stay for a day.

`bun run check` runs the type check, lint, tests and build, then starts the site as Hostinger does and opens every page.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
