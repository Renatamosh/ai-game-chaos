# Admin CMS for omg-games.com

Turn the site from hardcoded data files into a fully editable CMS. Every game, content bank, blog post, page section, category page, and content cluster becomes editable from `/admin`.

## 1. Backend (Lovable Cloud)

Enable Lovable Cloud (Postgres + auth). All tables get RLS:
- Public read for site content (so SSR/anon can render pages).
- Write/update/delete restricted to users with `admin` role (via `user_roles` table + `has_role()` SECURITY DEFINER function — never roles on profiles).

### Tables

| Table | Purpose |
|---|---|
| `user_roles` | `(user_id, role)` — admin gate |
| `games` | Game metadata: slug, title, tagline, description, category, time, emoji, keywords[], seo_title, seo_description, sort_order, published |
| `game_content` | Polymorphic prompt bank: `(game_slug, kind, payload jsonb, sort_order)` — holds dilemmas, truths, dares, hot takes, flags, emoji puzzles, vibe questions. One row per item. |
| `blog_posts` | slug, title, description, category, body_markdown, read_time, date, published, seo_title, seo_description |
| `page_sections` | Editable copy slots: `(page_key, slot_key, title, subtitle, body, cta_label, cta_href)` — e.g. `home / hero`, `games-index / intro`, `game:would-you-rather / outro`, `footer / tagline` |
| `categories` | Top-level category pages: slug, title, tagline, description, seo_title, seo_description, sort_order |
| `games_categories` | join table — a game can appear in multiple categories |
| `clusters` | Topic cluster (SEO hub) pages: slug, title, hero_copy, seo_title, seo_description |
| `cluster_pages` | Sub-pages within a cluster: cluster_id, slug, title, body_markdown, sort_order, seo_title, seo_description |

Every `CREATE TABLE` migration includes `GRANT SELECT TO anon, authenticated`, write grants to `authenticated`, `service_role` full, then RLS + policies.

### Seeding

A migration seeds existing hardcoded data (8 games, 5 blog posts, all dilemmas/truths/dares/hot-takes/flags/emoji puzzles/vibe questions, current page copy) so nothing visually changes on launch.

## 2. Auth (single admin)

- Email + password sign-in at `/auth` (Cloud auth, email confirmation disabled for speed — you can flip it on later).
- First account to sign up gets auto-promoted to admin via a DB trigger (`if (select count(*) from user_roles where role='admin') = 0 then insert admin row`). Future signups stay regular users.
- `/admin/*` lives under `_authenticated/` and additionally gates on `has_role(uid, 'admin')` server-side; non-admins get redirected.

## 3. Refactor pages to read from DB

Every existing route swaps its `src/data/*.ts` import for a **public server function** (publishable-key client, RLS-friendly) called from the route loader, so SSR + SEO stay intact:

- `/` — pulls home hero + featured games + page sections.
- `/games` — list from `games` table.
- `/games/$slug` — generic dynamic route replacing the 8 hardcoded game route files. Each game's game_kind (e.g. `would-you-rather`) selects which React game component renders, with content fetched from `game_content`. Old hardcoded files are deleted.
- `/blog`, `/blog/$slug` — from `blog_posts`, body rendered as markdown.
- `/category/$slug` — NEW. Lists games in that category + editable intro/outro page sections.
- `/cluster/$slug` — NEW. Hub page for an SEO cluster.
- `/cluster/$slug/$page` — NEW. Individual article inside a cluster.
- `sitemap.xml` — regenerated from DB (games + blog + categories + clusters + cluster pages).

Old `src/data/*.ts` files are removed (or kept only as TypeScript types).

## 4. `/admin` UI

Sidebar layout with sections:

1. **Dashboard** — counts, "edit homepage" shortcut.
2. **Games** — table of games. Edit metadata form. "Manage content" button opens that game's prompt bank (add/edit/delete/reorder rows). New game = pick a `game_kind` from the supported list.
3. **Blog** — list + create/edit form with markdown textarea + live preview, slug, SEO fields, publish toggle.
4. **Page sections** — grouped by page. Each slot is an inline-editable card (title / subtitle / body / CTA label / CTA href). Add new slot.
5. **Categories** — CRUD + drag to assign games.
6. **Clusters** — CRUD clusters; inside each, CRUD child pages (markdown body, SEO).
7. **SEO** — global site name, default meta description, social image URL, robots.txt content (stored in a `site_settings` singleton table).
8. **Account** — sign out.

All forms use shadcn `Form` + zod validation + optimistic React Query updates. Server functions for every mutation use `requireSupabaseAuth` + `has_role` check.

## 5. Technical details

- Stack: existing TanStack Start + Supabase integration.
- Public reads via server publishable client (anon, RLS SELECT policy) so `/` and `/games/*` SSR without a session.
- Admin mutations via `createServerFn` + `requireSupabaseAuth` + server-side `has_role` re-check.
- Markdown: `marked` (lightweight) for render, plain textarea for edit (keeps Worker-safe).
- Cache: React Query keyed by table/slug; admin mutations call `router.invalidate()` + `queryClient.invalidateQueries()`.
- Type safety: regenerated Supabase types after migrations.

## 6. Out of scope (v1)

- Image uploads / media library (can add Cloud Storage in v2).
- Draft/preview workflow (just `published: boolean` for now).
- Version history.
- Multi-admin invites (single admin only, per your choice).

Once you approve, I'll enable Cloud, run the migrations + seed, then build the admin and refactor the routes in one pass.
