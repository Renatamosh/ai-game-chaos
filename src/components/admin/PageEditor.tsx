// The editor for one page: its text, SEO, game questions and publishing options.
import { useEffect, useMemo, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { CircleAlert, CircleCheck, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { GamePicture } from "@/components/GameCard";
import { Outline } from "@/components/admin/Outline";
import { AreaFields } from "@/components/admin/AreaFields";
import {
  Card,
  Check,
  Choices,
  ListControls,
  report,
  selectClass,
  TextField,
} from "@/components/admin/fields";
import { TextEditor } from "@/components/admin/TextEditor";
import { MediaPicker } from "@/components/admin/MediaLibrary";
import { QuestionBank } from "@/components/admin/QuestionBank";
import { GameInfoFields } from "@/components/admin/GameFields";
import { fetchAllGames, type Game } from "@/lib/cms";
import {
  deletePage,
  draftPath,
  HAS_HERO,
  HOME_AREAS,
  pageAreas,
  READING_AREA,
  loadDraft,
  loadGameContent,
  PAGE_TYPE_LABEL,
  saveBank,
  saveDraft,
  searchTitle,
  slugify,
  type PageDraft,
  type PageSummary,
} from "@/lib/cms-pages";
import { categoryColor, categoryPicture } from "@/lib/art";
import { pageHead, readTime, type ContentBlock, type SeoExtras } from "@/lib/page-content";
import {
  bankItems,
  GAME_BANKS,
  itemProblem,
  legacyItems,
  type BankItem,
} from "@/lib/question-banks";
import { DESCRIPTION_RANGE, seoChecks, TITLE_RANGE } from "@/lib/seo-check";

interface Loaded {
  draft: PageDraft;
  banks: Record<string, BankItem[]>;
  legacy: Record<string, BankItem[]>;
}

async function load(page: PageSummary): Promise<Loaded> {
  const draft = await loadDraft(page);
  const banks: Loaded["banks"] = {};
  const legacy: Loaded["legacy"] = {};
  if (page.type === "game") {
    const slug = draft.row.slug as string;
    const rows = GAME_BANKS[slug] ? await loadGameContent(slug) : [];
    for (const bank of GAME_BANKS[slug] ?? []) {
      banks[bank.id] = bankItems<BankItem>(slug, bank.id, rows);
      legacy[bank.id] = legacyItems(bank, rows, banks[bank.id]);
    }
  }
  return { draft, banks, legacy };
}

type Tab = "content" | "seo" | "questions" | "settings";
const tag = (name: string, attrs: object) =>
  `<${name} ${Object.entries(attrs)
    .map(([k, v]) => `${k}="${String(v).replace(/"/g, "&quot;")}"`)
    .join(" ")}>`;
const newId = () => crypto.randomUUID().slice(0, 8);
const emptyBlock = (): ContentBlock => ({
  id: newId(),
  title: "",
  body: "",
  image_url: "",
  image_alt: "",
  cta_label: "",
  cta_href: "",
});

export function PageEditor({
  page,
  pages,
  onClose,
  onMoved,
  setDirty,
}: {
  page: PageSummary;
  pages: PageSummary[];
  onClose: () => void;
  onMoved: (path: string) => void;
  setDirty: (dirty: boolean) => void;
}) {
  const queryClient = useQueryClient();
  const [saved, setSaved] = useState<Loaded | null>(null);
  const [state, setState] = useState<Loaded | null>(null);
  const [error, setError] = useState("");
  const [tab, setTab] = useState<Tab>("content");
  const [busy, setBusy] = useState(false);
  const body = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let current = true;
    load(page).then(
      (l) => current && (setSaved(l), setState(l)),
      (e) => current && setError((e as Error).message),
    );
    return () => {
      current = false;
    };
    // Reload only when another page is opened, not when the list refreshes after a save.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page.key]);

  const dirty = useMemo(
    () =>
      JSON.stringify([state?.draft, state?.banks]) !== JSON.stringify([saved?.draft, saved?.banks]),
    [state, saved],
  );
  useEffect(() => {
    setDirty(dirty);
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty, setDirty]);
  useEffect(() => () => setDirty(false), [setDirty]);

  if (error)
    return (
      <Card title="This page could not be opened">
        <p className="text-sm">{error}</p>
        <Button variant="outline" onClick={onClose}>
          Back to all pages
        </Button>
      </Card>
    );
  if (!state || !saved) return <p className="p-8 text-muted-foreground">Opening the page…</p>;

  const { draft, banks } = state;
  const { row, content, type } = draft;
  const setDraft = (patch: Partial<PageDraft>) =>
    setState({ ...state, draft: { ...draft, ...patch } });
  const setRow = (patch: Record<string, unknown>) => setDraft({ row: { ...row, ...patch } });
  const setContent = (patch: Partial<PageDraft["content"]>) =>
    setDraft({ content: { ...content, ...patch } });
  const setAlt = (name: string, alt: string) =>
    setContent({ alts: { ...content.alts, [name]: alt } });
  const setSeo = (patch: Partial<SeoExtras>) => setContent({ seo: { ...content.seo, ...patch } });

  const path = draftPath(draft);
  const livePath = draftPath(saved.draft);
  const live = saved.draft.row.published !== false;
  const hasOwnSeo = "seo_title" in row;
  const heroArea = draft.areas.hero;
  const areas = pageAreas(draft);
  const topAreas = areas.filter((a) => a !== READING_AREA);
  const h1 =
    type === "home"
      ? (heroArea?.title ?? "")
      : (HAS_HERO.includes(type) ? content.h1 || row.title : row.title) || "";
  const writtenTitle: string = (hasOwnSeo ? row.seo_title : content.seo.title) ?? "";
  const writtenDescription: string =
    (hasOwnSeo ? row.seo_description : content.seo.description) ?? "";
  const title = searchTitle(
    type,
    writtenTitle,
    type === "home" ? (heroArea?.title ?? "") : (row.title ?? h1),
  );
  const description =
    writtenDescription ||
    row.description ||
    row.hero_copy ||
    row.tagline ||
    (type === "home" ? heroArea?.body : content.lead) ||
    "";
  const text = [
    ...(type === "home" ? [heroArea?.body] : []),
    type === "game" ? content.lead : (row.description ?? row.hero_copy),
    row.body_markdown ?? row.body,
    ...(type === "category"
      ? topAreas.flatMap(({ slot }) => [draft.areas[slot]?.title, draft.areas[slot]?.body])
      : []),
    content.answer.body,
    ...content.blocks.flatMap((b) => [b.title && `## ${b.title}`, b.body]),
    ...content.faqs.flatMap((f) => [f.q, f.a]),
  ]
    .filter(Boolean)
    .join("\n\n");
  const checks = seoChecks({
    title,
    description,
    keyword: content.seo.keyword,
    h1,
    text,
    content,
    images: [
      ...(row.image_url ? ["cover"] : []),
      ...(type === "home"
        ? HOME_AREAS.map((a) => a.slot).filter((slot) => draft.areas[slot]?.image_url)
        : []),
    ],
    others: pages
      .filter((p) => p.key !== page.key && p.published)
      .map((p) => ({ path: p.path, title: p.seoTitle, description: p.seoDescription })),
  });
  const head = pageHead({
    path,
    title,
    description,
    type: type === "post" ? "article" : "website",
    image: row.image_url,
    keywords: row.keywords,
    content,
    schema: [],
  });
  const metaTags = [
    ...head.meta.map((m) => ("title" in m ? `<title>${m.title}</title>` : tag("meta", m))),
    ...(content.seo.noindex || content.seo.nofollow
      ? []
      : [tag("meta", { name: "robots", content: "index, follow" })]),
    ...head.links.map((l) => tag("link", l)),
  ].join("\n");
  const failing = checks.filter((c) => !c.ok).length;

  async function save() {
    if (!state || !saved) return;
    for (const bank of GAME_BANKS[row.slug] ?? []) {
      const items = banks[bank.id] ?? [];
      if (JSON.stringify(items) === JSON.stringify(saved.banks[bank.id])) continue;
      const bad = items.findIndex((item) => itemProblem(bank, item));
      const problem =
        bad >= 0
          ? `item ${bad + 1}: ${itemProblem(bank, items[bad])}`
          : items.length < bank.min
            ? `keep at least ${bank.min}`
            : null;
      if (problem) {
        setTab("questions");
        toast.error(`${bank.label}, ${problem}`);
        return;
      }
    }
    setBusy(true);
    const ok = await report(
      draft.row.published === false
        ? "Saved. Only you can see it until you publish it."
        : "Saved and live.",
      async () => {
        await saveDraft(draft, saved.draft);
        for (const bank of GAME_BANKS[row.slug] ?? [])
          if (JSON.stringify(banks[bank.id]) !== JSON.stringify(saved.banks[bank.id]))
            await saveBank(row.slug, bank, banks[bank.id]);
      },
    );
    if (ok) {
      const next = { ...state, draft: { ...draft, content: { ...content, managed: true } } };
      setSaved(next);
      setState(next);
      await queryClient.invalidateQueries();
      if (path !== livePath) onMoved(path);
    }
    setBusy(false);
  }

  const publishable = "published" in row;
  const deletable = type !== "game" && !["home", "games-index", "blog-index"].includes(type);
  const tabs: [Tab, string][] = [
    ["content", "Page"],
    ["seo", failing ? `SEO (${failing} to improve)` : "SEO ✓"],
    ...(GAME_BANKS[row.slug] && type === "game"
      ? ([["questions", "Game questions"]] as [Tab, string][])
      : []),
    ...(publishable ? ([["settings", "Address and publishing"]] as [Tab, string][]) : []),
  ];

  return (
    <div>
      <div
        className="full-band sticky top-0 z-30 pb-3.5 pt-4"
        style={{ backgroundColor: pageColor(type, row.slug) }}
      >
        <button className="font-bold underline underline-offset-4" onClick={onClose}>
          All pages
        </button>
        <div className="mt-1 flex flex-wrap items-center justify-between gap-3">
          {type === "game" && (
            <GamePicture
              game={row as Game}
              className="h-14 w-14 shrink-0 rounded-[14px] max-sm:hidden"
            />
          )}
          {type === "category" && (
            <img
              src={categoryPicture(row.slug)}
              alt=""
              className="h-14 w-20 shrink-0 object-contain max-sm:hidden"
            />
          )}
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-3xl font-black leading-tight">{page.name}</h1>
            <p className="truncate">
              {PAGE_TYPE_LABEL[type]} · {path}{" "}
              {live ? (
                <a
                  className="ml-1 inline-flex items-center gap-1 font-bold underline"
                  href={livePath}
                  target="_blank"
                  rel="noreferrer"
                >
                  View the page <ExternalLink className="h-3 w-3" />
                </a>
              ) : (
                <b className="ml-1">Draft</b>
              )}
            </p>
          </div>
          <Button onClick={save} disabled={busy || !dirty}>
            {busy ? "Saving…" : dirty ? "Save" : "Saved"}
          </Button>
        </div>
        <div className="mt-3">
          <Choices tabs label="Parts of the editor" options={tabs} value={tab} onChange={setTab} />
        </div>
      </div>

      <div
        className={`mt-6 ${tab === "content" ? "grid items-start gap-8 *:min-w-0 lg:grid-cols-[210px_1fr]" : ""}`}
      >
        {tab === "content" && <Outline of={body} />}
        <div ref={body} className="space-y-5">
          {tab === "content" && (
            <>
              {type === "home" && (
                <AreaFields
                  areas={topAreas}
                  values={draft.areas}
                  onChange={(areas) => setDraft({ areas })}
                />
              )}

              {HAS_HERO.includes(type) && type !== "category" && (
                <Card title="Top of the page">
                  <TextField
                    label="Main heading (H1)"
                    value={content.h1}
                    onChange={(v) => setContent({ h1: v })}
                    help="Put *stars* around a word to colour it."
                  />
                  <TextField
                    label="Intro line"
                    long
                    value={content.lead}
                    onChange={(v) => setContent({ lead: v })}
                  />
                  {type === "game" && (
                    <TextField
                      label="Small label above the game"
                      value={content.label}
                      onChange={(v) => setContent({ label: v })}
                    />
                  )}
                </Card>
              )}

              {type === "game" && (
                <GameInfoFields
                  info={content.game}
                  game={row as Game}
                  onChange={(patch) => setContent({ game: { ...content.game, ...patch } })}
                />
              )}

              {type === "post" && (
                <Card title="Article">
                  <TextField
                    label="Title (H1)"
                    value={row.title}
                    onChange={(v) => setRow({ title: v })}
                  />
                  <TextField
                    label="Summary"
                    long
                    value={row.description}
                    onChange={(v) => setRow({ description: v })}
                    help="Shown under the title and in the blog list."
                  />
                  <MediaPicker
                    label="Cover image"
                    value={row.image_url ?? ""}
                    onChange={(v) => setRow({ image_url: v })}
                    alt={content.alts.cover}
                    onAltChange={(v) => setAlt("cover", v)}
                  />
                  <TextEditor
                    label="Text"
                    value={row.body_markdown}
                    onChange={(v) => setRow({ body_markdown: v })}
                  />
                  <div className="grid gap-4 sm:grid-cols-3">
                    <TextField
                      label="Topic"
                      value={row.category}
                      onChange={(v) => setRow({ category: v })}
                    />
                    <TextField
                      label="Read time"
                      value={row.read_time}
                      onChange={(v) => setRow({ read_time: v })}
                      help={`From the text: ${readTime(row.body_markdown ?? "")}`}
                    />
                    <TextField
                      label="Date"
                      type="date"
                      value={row.published_at}
                      onChange={(v) => v && setRow({ published_at: v })}
                    />
                  </div>
                </Card>
              )}

              {type === "guide" && (
                <Card title="Guide">
                  <TextField
                    label="Title (H1)"
                    value={row.title}
                    onChange={(v) => setRow({ title: v })}
                  />
                  <TextEditor
                    label="Text"
                    value={row.body_markdown}
                    onChange={(v) => setRow({ body_markdown: v })}
                  />
                </Card>
              )}

              {type === "page" && (
                <Card title="Page">
                  <TextField
                    label="Title (H1)"
                    value={row.title}
                    onChange={(v) => setRow({ title: v })}
                    help="Put *stars* around a word to colour it."
                  />
                  <MediaPicker
                    label="Top image"
                    value={row.image_url}
                    onChange={(v) => setRow({ image_url: v })}
                    alt={content.alts.cover}
                    onAltChange={(v) => setAlt("cover", v)}
                  />
                  <TextEditor label="Text" value={row.body} onChange={(v) => setRow({ body: v })} />
                </Card>
              )}

              {type === "category" && (
                <Card title="Top of the page">
                  <TextField
                    label="Name"
                    value={row.title}
                    onChange={(v) => setRow({ title: v })}
                    help="Used in menus, on cards and in breadcrumbs."
                  />
                  <TextField
                    label="Main heading (H1)"
                    value={content.h1}
                    onChange={(v) => setContent({ h1: v })}
                    placeholder={row.title}
                    help="Put *stars* around a word to colour it. Empty uses the name."
                  />
                  <TextField
                    label="Small label above the heading"
                    value={content.label}
                    onChange={(v) => setContent({ label: v })}
                    help="Empty shows the number of games."
                  />
                  <TextField
                    label="Tagline"
                    value={row.tagline}
                    onChange={(v) => setRow({ tagline: v })}
                    help="Shown on the category's card."
                  />
                  <TextEditor
                    label="Intro text"
                    rows={6}
                    value={row.description}
                    onChange={(v) => setRow({ description: v })}
                  />
                </Card>
              )}
              {type === "category" && topAreas.length > 0 && (
                <AreaFields
                  areas={topAreas}
                  values={draft.areas}
                  onChange={(areas) => setDraft({ areas })}
                />
              )}
              {type === "category" && (
                <CategoryGames ids={draft.gameIds} onChange={(gameIds) => setDraft({ gameIds })} />
              )}

              {type === "cluster" && (
                <Card
                  title="Top of the page"
                  help="The guides in this hub are listed below this text automatically."
                >
                  <TextField
                    label="Title (H1)"
                    value={row.title}
                    onChange={(v) => setRow({ title: v })}
                  />
                  <TextEditor
                    label="Intro text"
                    rows={6}
                    value={row.hero_copy}
                    onChange={(v) => setRow({ hero_copy: v })}
                  />
                </Card>
              )}

              {draft.unusedText && (
                <Card
                  title="Text from the old admin"
                  help="This was saved earlier but never appeared on the page."
                >
                  <p className="whitespace-pre-wrap text-sm">{draft.unusedText}</p>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      setDraft({
                        unusedText: "",
                        content: {
                          ...content,
                          blocks: [...content.blocks, { ...emptyBlock(), body: draft.unusedText }],
                        },
                      })
                    }
                  >
                    Add it as a section
                  </Button>
                </Card>
              )}

              <Card
                title="Quick answer"
                help="A short, direct answer near the top of the text. Google and AI assistants like to quote it. Leave empty to hide."
              >
                <TextField
                  label="Heading"
                  value={content.answer.title}
                  onChange={(v) => setContent({ answer: { ...content.answer, title: v } })}
                  placeholder="What is Would You Rather?"
                />
                <TextEditor
                  label="Answer (2–3 sentences)"
                  rows={3}
                  value={content.answer.body}
                  onChange={(v) => setContent({ answer: { ...content.answer, body: v } })}
                />
              </Card>

              <Card
                title="Sections"
                help="Extra parts of the page, each with its own H2 heading, text, image and button."
                action={
                  <Button
                    size="sm"
                    onClick={() => setContent({ blocks: [...content.blocks, emptyBlock()] })}
                  >
                    Add section
                  </Button>
                }
              >
                {content.blocks.map((b, i) => {
                  const set = (patch: Partial<ContentBlock>) =>
                    setContent({
                      blocks: content.blocks.map((x) => (x.id === b.id ? { ...x, ...patch } : x)),
                    });
                  return (
                    <div key={b.id} className="space-y-4 rounded-xl border border-border p-4">
                      <div className="flex items-center justify-between">
                        <b className="text-sm">Section {i + 1}</b>
                        <ListControls
                          list={content.blocks}
                          index={i}
                          name={`section ${i + 1}`}
                          onChange={(blocks) => setContent({ blocks })}
                        />
                      </div>
                      <TextField
                        label="Heading (H2)"
                        value={b.title}
                        onChange={(v) => set({ title: v })}
                      />
                      <TextEditor
                        label="Text"
                        rows={10}
                        value={b.body}
                        onChange={(v) => set({ body: v })}
                      />
                      <MediaPicker
                        label="Image"
                        value={b.image_url}
                        onChange={(v) => set({ image_url: v })}
                        alt={b.image_alt}
                        onAltChange={(v) => set({ image_alt: v })}
                      />
                      <div className="grid gap-4 sm:grid-cols-2">
                        <TextField
                          label="Button text"
                          value={b.cta_label}
                          onChange={(v) => set({ cta_label: v })}
                        />
                        <TextField
                          label="Button link"
                          value={b.cta_href}
                          onChange={(v) => set({ cta_href: v })}
                          placeholder="/games/would-you-rather"
                        />
                      </div>
                    </div>
                  );
                })}
              </Card>

              <Card
                title="Questions and answers"
                help="The “Good to know” list. Also added to its FAQ schema for Google and AI search."
                action={
                  <Button
                    size="sm"
                    onClick={() =>
                      setContent({ faqs: [...content.faqs, { id: newId(), q: "", a: "" }] })
                    }
                  >
                    Add FAQ
                  </Button>
                }
              >
                {content.faqs.map((f, i) => {
                  const set = (patch: { q?: string; a?: string }) =>
                    setContent({
                      faqs: content.faqs.map((x) => (x.id === f.id ? { ...x, ...patch } : x)),
                    });
                  return (
                    <div
                      key={f.id}
                      className="flex items-start gap-2 rounded-xl border border-border p-4"
                    >
                      <div className="flex-1 space-y-3">
                        <TextField label="Question" value={f.q} onChange={(v) => set({ q: v })} />
                        <TextEditor
                          label="Answer"
                          rows={3}
                          value={f.a}
                          onChange={(v) => set({ a: v })}
                        />
                      </div>
                      <ListControls
                        list={content.faqs}
                        index={i}
                        name={`FAQ ${i + 1}`}
                        onChange={(faqs) => setContent({ faqs })}
                      />
                    </div>
                  );
                })}
              </Card>
              {type === "game" && (
                <Card
                  title="Poster"
                  help="How the game looks on the homepage, in categories and in lists. Every game has its own drawn poster; a cover image replaces it."
                >
                  <div className="grid gap-4 sm:grid-cols-2">
                    <TextField
                      label="Name"
                      value={row.title}
                      onChange={(v) => setRow({ title: v })}
                    />
                    <TextField
                      label="Tagline"
                      value={row.tagline}
                      onChange={(v) => setRow({ tagline: v })}
                    />
                    <TextField
                      label="Time to play"
                      value={row.time_label}
                      onChange={(v) => setRow({ time_label: v })}
                    />
                    <TextField
                      label="Type, used by the search on All games"
                      value={row.category}
                      onChange={(v) => setRow({ category: v })}
                    />
                  </div>
                  <TextField
                    label="Description"
                    long
                    value={row.description}
                    onChange={(v) => setRow({ description: v })}
                    help="Used for Google when there is no search description."
                  />
                  <MediaPicker
                    label="Cover image"
                    value={row.image_url ?? ""}
                    onChange={(v) => setRow({ image_url: v })}
                    alt={content.alts.cover}
                    onAltChange={(v) => setAlt("cover", v)}
                  />
                </Card>
              )}
              {areas.includes(READING_AREA) && (
                <AreaFields
                  areas={[READING_AREA]}
                  values={draft.areas}
                  onChange={(areas) => setDraft({ areas })}
                />
              )}
            </>
          )}

          {tab === "seo" && (
            <div className="grid gap-5 *:min-w-0 lg:grid-cols-[3fr_2fr]">
              <div className="space-y-5">
                <Card title="Google result">
                  <div className="rounded-xl border border-border bg-background p-4">
                    <div className="text-xs text-muted-foreground">
                      omg-games.com{path === "/" ? "" : path.replace(/\//g, " › ")}
                    </div>
                    <div className="mt-1 truncate text-lg text-primary">
                      {title || "Add a title"}
                    </div>
                    <div className="line-clamp-2 text-sm text-muted-foreground">
                      {description || "Add a description"}
                    </div>
                  </div>
                  <TextField
                    label="Search phrase to rank for"
                    value={content.seo.keyword}
                    onChange={(v) => setSeo({ keyword: v })}
                    placeholder="would you rather questions"
                    help="Only used for the checklist. Google does not see it."
                  />
                  <TextField
                    label="Search title"
                    value={writtenTitle}
                    range={TITLE_RANGE}
                    placeholder={title}
                    onChange={(v) => (hasOwnSeo ? setRow({ seo_title: v }) : setSeo({ title: v }))}
                    help={writtenTitle ? undefined : `Empty, so Google gets “${title}”.`}
                  />
                  <TextField
                    label="Search description"
                    long
                    value={writtenDescription}
                    range={DESCRIPTION_RANGE}
                    placeholder={description}
                    onChange={(v) =>
                      hasOwnSeo ? setRow({ seo_description: v }) : setSeo({ description: v })
                    }
                  />
                </Card>
                <Card
                  title="When someone shares the page"
                  help="Leave empty to use the search title and description."
                >
                  <TextField
                    label="Sharing title"
                    value={content.seo.social_title}
                    onChange={(v) => setSeo({ social_title: v })}
                  />
                  <TextField
                    label="Sharing description"
                    long
                    value={content.seo.social_description}
                    onChange={(v) => setSeo({ social_description: v })}
                  />
                  <MediaPicker
                    label="Sharing image (1200 × 630)"
                    value={content.seo.image_url}
                    onChange={(v) => setSeo({ image_url: v })}
                    alt={content.alts.social}
                    onAltChange={(v) => setAlt("social", v)}
                  />
                </Card>
                <Card
                  title="Search engines"
                  help="What Google, Bing and AI search tools may do with this page."
                >
                  <Check
                    label="Index: show this page in search results and in the sitemaps"
                    checked={!content.seo.noindex}
                    onChange={(v) => setSeo({ noindex: !v })}
                  />
                  <Check
                    label="Follow: let search engines follow the links on this page"
                    checked={!content.seo.nofollow}
                    onChange={(v) => setSeo({ nofollow: !v })}
                  />
                  <Check
                    label="Crawl: allow this page in robots.txt"
                    checked={!content.seo.blocked}
                    onChange={(v) => setSeo({ blocked: !v })}
                  />
                  {content.seo.blocked && (
                    <p className="rounded-xl bg-game-butter p-3 text-sm">
                      {content.seo.noindex || content.seo.nofollow
                        ? "Google can't open a page that robots.txt blocks, so it never sees the noindex or nofollow setting and may still list the address. To keep the page out of Google, allow crawling and switch only Index off."
                        : "Google can't read a page that robots.txt blocks, but may still list its address without a description. To keep the page out of Google, switch Index off instead."}
                    </p>
                  )}
                  {type === "game" && (
                    <TextField
                      label="Keywords tag, separated by commas"
                      value={(row.keywords ?? []).join(",")}
                      onChange={(v) => setRow({ keywords: v ? v.split(",") : [] })}
                      help="Google ignores this tag; some smaller search engines read it."
                    />
                  )}
                  <TextField
                    label="Canonical address"
                    value={content.seo.canonical}
                    onChange={(v) => setSeo({ canonical: v })}
                    placeholder={`https://omg-games.com${path}`}
                    help="Empty means this page's own address. Only fill it in when the same text also lives at another address that should rank instead."
                  />
                  <details className="text-sm">
                    <summary className="cursor-pointer font-semibold">
                      See this page's meta tags
                    </summary>
                    <pre className="mt-2 overflow-x-auto whitespace-pre-wrap break-words rounded-xl bg-muted p-3 text-xs">
                      {metaTags}
                    </pre>
                  </details>
                </Card>
              </div>
              <div>
                <Card
                  title="SEO checklist"
                  help={
                    failing ? `${failing} of ${checks.length} to improve` : "Everything looks good."
                  }
                >
                  <ul className="space-y-2">
                    {[...checks]
                      .sort((a, b) => Number(a.ok) - Number(b.ok))
                      .map((c) => (
                        <li key={c.text} className="flex items-start gap-2 text-sm">
                          {c.ok ? (
                            <CircleCheck
                              className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground"
                              aria-label="Good"
                            />
                          ) : (
                            <CircleAlert
                              className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                              aria-label="To improve"
                            />
                          )}
                          <span className={c.ok ? "text-muted-foreground" : "font-semibold"}>
                            {c.text}
                          </span>
                        </li>
                      ))}
                  </ul>
                </Card>
              </div>
            </div>
          )}

          {tab === "questions" &&
            (GAME_BANKS[row.slug] ?? []).map((bank) => (
              <QuestionBank
                key={bank.id}
                bank={bank}
                items={banks[bank.id]}
                legacy={state.legacy[bank.id] ?? []}
                onChange={(items) => {
                  const seen = new Set(items.map((i) => JSON.stringify(i)));
                  setState({
                    ...state,
                    banks: { ...banks, [bank.id]: items },
                    legacy: {
                      ...state.legacy,
                      [bank.id]: (state.legacy[bank.id] ?? []).filter(
                        (i) => !seen.has(JSON.stringify(i)),
                      ),
                    },
                  });
                }}
              />
            ))}

          {tab === "settings" && (
            <>
              <Card title="Publishing">
                <Check
                  label="Published: visible on the site and in the sitemap"
                  checked={row.published}
                  onChange={(v) => setRow({ published: v })}
                />
                {"sort_order" in row && (
                  <TextField
                    label="Position in lists (lowest first)"
                    type="number"
                    value={String(row.sort_order)}
                    onChange={(v) => setRow({ sort_order: Number(v) })}
                  />
                )}
              </Card>
              <Card title="Web address">
                {type === "game" ? (
                  <p className="text-sm">
                    {path}. A game's address is part of the site's code, so it can't be changed
                    here.
                  </p>
                ) : (
                  <>
                    <TextField
                      label="Address ending"
                      value={row.slug}
                      onChange={(v) =>
                        setRow({ slug: v.toLowerCase().replace(/[^a-z0-9-]+/g, "-") })
                      }
                      help={`omg-games.com${path}`}
                    />
                    {path !== livePath && live && (
                      <p className="text-sm font-semibold">
                        Visitors to {livePath} will be sent to the new address automatically.
                      </p>
                    )}
                  </>
                )}
              </Card>
              {deletable && (
                <Card
                  title="Delete"
                  help={
                    type === "cluster"
                      ? "Also deletes every guide in this hub. This can't be undone."
                      : "This can't be undone. To take the page offline and keep the text, unpublish it instead."
                  }
                >
                  <Button
                    variant="destructive"
                    onClick={async () => {
                      if (!window.confirm(`Delete “${page.name}” for good?`)) return;
                      if (await report("Deleted", () => deletePage(saved.draft))) {
                        setDirty(false);
                        onClose();
                        await queryClient.invalidateQueries();
                      }
                    }}
                  >
                    Delete this {PAGE_TYPE_LABEL[type].toLowerCase()}
                  </Button>
                </Card>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

/** The colour the page has on the site. */
const pageColor = (type: PageSummary["type"], slug: string) =>
  type === "home" ? "#ffe08a" : type === "category" ? categoryColor(slug) : "#fff1ea";

function CategoryGames({ ids, onChange }: { ids: string[]; onChange: (ids: string[]) => void }) {
  const { data: games } = useQuery({ queryKey: ["games-all"], queryFn: fetchAllGames });
  return (
    <Card
      title="Games"
      help={`${ids.length} on this page, with a comparison table made from their time, players and tagline.`}
    >
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {(games ?? []).map((g) => (
          <Check
            key={g.id}
            label={g.title}
            checked={ids.includes(g.id)}
            onChange={(on) => onChange(on ? [...ids, g.id] : ids.filter((id) => id !== g.id))}
          />
        ))}
      </div>
    </Card>
  );
}
