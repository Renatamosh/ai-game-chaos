# Blog publishing for admins

Yes — you can already add blog posts from the Admin area (Blog posts tab), but it is bare: a slug box, plain text fields and a raw markdown box with no formatting buttons and no way to attach an image. This plan turns it into a proper post editor.

## What you'll be able to do

Sign in at /admin, open **Blog posts**, and either create a new post or edit an existing one in a single form:

- **New post** — type a title, the slug (web address) is suggested automatically and stays editable.
- **Short summary** at the top of the form, shown under the title on the live post and used as the default description for Google and social previews.
- **Cover image** — pick from the media library or upload a new one right there (with the existing crop tool). Shown at the top of the post and used as the social share picture.
- **Main title** renders as the page's single H1 on the live post (already the case; the editor will label it clearly).
- **Text editor with a formatting bar** — buttons for heading, sub-heading, bold, italic, bullet list, numbered list, quote, link, and "insert image" (opens the media library and drops the image into the text at the cursor). A Write/Preview toggle shows exactly how the post will look.
- **SEO section** — meta title and meta description with live character counters and a Google-style preview snippet, plus the fallback behaviour spelled out (empty meta title falls back to the post title).
- Category, read time, publish date, and a Draft/Published switch, with Save and Delete.

Drafts stay hidden from the site and from the sitemap until you publish.

## Live post page

- Cover image displayed above the title when set, with the title as alt text.
- Image also used for the link preview picture (og:image / twitter:image) and added to the post's structured data.
- Blog index cards show the cover image when present.

## Technical notes

- Migration: add `image_url TEXT NOT NULL DEFAULT ''` to `public.blog_posts`; existing admin-only write policies and public read policy stay as they are.
- `src/lib/cms.ts`: include `image_url` in the `BlogPost` type, fetchers and `upsertBlogPost`.
- New `src/components/admin/MarkdownEditor.tsx`: textarea + toolbar that wraps/inserts markdown at the selection, Write/Preview tabs using `marked` (same renderer as the public page), and an image button using the existing `MediaPicker` from `src/components/admin/MediaLibrary.tsx`.
- `src/routes/admin.tsx` — rewrite `BlogPanel` / `BlogEdit`: title-to-slug helper on create, grouped sections (Basics, Cover, Content, SEO, Publishing), `MediaPicker` for `image_url`, counters for meta fields.
- `src/routes/blog.$slug.tsx`: render `post.image_url` above the H1; add `og:image`/`twitter:image` and Article `image` when it is an absolute URL.
- `src/routes/blog.tsx`: show the cover thumbnail on post cards.
- The inline "T" click-to-edit editor keeps working for blog text; no changes needed there.
