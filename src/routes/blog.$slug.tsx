import { createFileRoute, notFound } from "@tanstack/react-router";
import { PageShell } from "@/components/Layout";
import { getPost, POSTS, type BlogPost } from "@/data/blog";

export const Route = createFileRoute("/blog/$slug")({
  loader: ({ params }) => {
    const post = getPost(params.slug);
    if (!post) throw notFound();
    return { post };
  },
  head: ({ loaderData, params }) => {
    const post = loaderData?.post;
    const title = post ? `${post.title} | OMG Games` : "OMG Games Blog";
    const desc = post?.description ?? "Read the OMG Games blog.";
    const url = `/blog/${params.slug}`;
    return {
      meta: [
        { title },
        { name: "description", content: desc },
        { property: "og:title", content: post?.title ?? title },
        { property: "og:description", content: desc },
        { property: "og:type", content: "article" },
        { property: "og:url", content: url },
        { name: "twitter:card", content: "summary_large_image" },
      ],
      links: [{ rel: "canonical", href: url }],
      scripts: post ? [{
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Article",
          headline: post.title,
          description: post.description,
          datePublished: post.date,
          author: { "@type": "Organization", name: "OMG Games" },
        }),
      }] : [],
    };
  },
  notFoundComponent: () => (
    <PageShell>
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <h1 className="text-3xl font-bold">Post not found</h1>
        <p className="mt-2 text-muted-foreground">It might've wandered off.</p>
      </div>
    </PageShell>
  ),
  errorComponent: ({ error }) => (
    <PageShell>
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <h1 className="text-3xl font-bold">Something broke</h1>
        <p className="mt-2 text-muted-foreground">{error.message}</p>
      </div>
    </PageShell>
  ),
  component: PostPage,
});

function PostPage() {
  const { post } = Route.useLoaderData();
  return (
    <PageShell>
      <article className="mx-auto max-w-3xl px-4 pt-16">
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span className="rounded-full border border-border bg-secondary px-2 py-0.5 capitalize">
            {post.category.replace("-", " ")}
          </span>
          <span>{post.readTime}</span>
          <span>· {new Date(post.date).toLocaleDateString()}</span>
        </div>
        <h1 className="mt-3 text-4xl font-extrabold leading-tight sm:text-5xl">{post.title}</h1>
        <p className="mt-3 text-lg text-muted-foreground">{post.description}</p>

        <div className="mt-10 space-y-5 text-foreground/85 leading-relaxed">
          {renderBody(post)}
        </div>

        <FAQ post={post} />
      </article>

      <RelatedPosts currentSlug={post.slug} />
    </PageShell>
  );
}

function RelatedPosts({ currentSlug }: { currentSlug: string }) {
  const others = POSTS.filter((p) => p.slug !== currentSlug).slice(0, 3);
  return (
    <section className="mx-auto max-w-3xl px-4 py-16">
      <h2 className="mb-4 text-2xl font-extrabold">Keep reading</h2>
      <ul className="space-y-3">
        {others.map((p) => (
          <li key={p.slug}>
            <a href={`/blog/${p.slug}`} className="block rounded-xl border border-border bg-card p-4 hover:border-primary/50">
              <div className="font-bold">{p.title}</div>
              <div className="text-sm text-muted-foreground">{p.description}</div>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

function FAQ({ post }: { post: BlogPost }) {
  const faqs = FAQS[post.slug] ?? FAQS.default;
  return (
    <section className="mt-12 rounded-2xl border border-border bg-card p-6">
      <h2 className="text-2xl font-extrabold">FAQ</h2>
      <dl className="mt-4 space-y-4">
        {faqs.map((f) => (
          <div key={f.q}>
            <dt className="font-bold">{f.q}</dt>
            <dd className="mt-1 text-muted-foreground">{f.a}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

const FAQS: Record<string, { q: string; a: string }[]> = {
  default: [
    { q: "Are OMG Games really free?", a: "Yes. Every game on the platform is free in your browser. No signup, no install." },
    { q: "Do I need an account?", a: "No. Sessions are anonymous. Your streaks and votes save locally on your device." },
    { q: "Can I play on mobile?", a: "Yes — the whole site is mobile-first and works in any modern browser." },
  ],
  "why-browser-games-are-back": [
    { q: "Are browser games actually back?", a: "Yes — fast networks, modern JS engines, and AI generation have made the browser viable again for short, replayable games." },
    { q: "What killed browser games the first time?", a: "Flash's death and the mobile-app gold rush. Both pulled developers off the open web for almost a decade." },
  ],
  "best-party-games-online": [
    { q: "What's the best online party game right now?", a: "It depends on the room — Would You Rather for chat-friendly groups, Truth or Chaos for in-person, AI Game Master if you want a longer session." },
    { q: "Can I play these in a video call?", a: "Yes. Share your screen and pass the controls — every game is single-screen friendly." },
  ],
  "ai-entertainment-future": [
    { q: "Is AI going to replace game designers?", a: "No, but it changes what one designer can build. Generative narrative collapses the cost of creating branching content." },
    { q: "Are AI-narrated games actually good?", a: "They're great for short sessions and infinite replay. Long, tightly-plotted stories still need human authors." },
  ],
};

function renderBody(post: BlogPost): React.ReactNode {
  // Long-form, intentionally human-readable bodies per slug.
  switch (post.slug) {
    case "why-browser-games-are-back":
      return (
        <>
          <p>For a decade, the conventional wisdom was simple: real games live in app stores. The browser was where you went to read email, look up restaurants, and occasionally play a Wordle clone. Anything more ambitious belonged in a download.</p>
          <p>That wisdom is collapsing. In 2026, the browser is quietly the most interesting platform for small, fast, sharable games. The reasons are boring but compounding: JavaScript runtimes are 10x faster than they were when Flash died. WebAssembly closed the perf gap with native code. Streaming networks made cold-start instant. And mobile browsers finally got out of their own way.</p>
          <h2 className="text-2xl font-bold pt-4">The death of Flash, in hindsight</h2>
          <p>Flash didn't just host games — it set the entire format. A Flash game was the right size: small enough to share, big enough to absorb you for ten minutes, weird enough to remember. When Flash died in 2020, the format died with it. There was no obvious successor.</p>
          <p>What's interesting is that mobile apps never really filled that gap. App stores are great for committed sessions (Candy Crush, chess, Genshin Impact). They're terrible for "my friend just sent me a link." Friction kills the funnel. A 47MB download to play a one-minute reaction test is not the move.</p>
          <h2 className="text-2xl font-bold pt-4">What AI changes</h2>
          <p>Generative AI is the unlock. Suddenly, a single developer can ship a game with effectively infinite content: every <a href="/games/would-you-rather" className="text-primary underline">Would You Rather</a> dilemma can be new, every <a href="/games/ai-game-master" className="text-primary underline">AI Game Master</a> session is a fresh story. The economics of small-team browser games stop being about content volume and start being about loop quality.</p>
          <p>The other thing that changed is sharing. In the Flash era you shared a URL on Newgrounds. Today you paste a link in a group chat and three of your friends play before lunch. That feedback loop — instant, deep-linked, no-install — is exactly what made the original wave of browser games work, and the modern social web is even better at it.</p>
          <h2 className="text-2xl font-bold pt-4">Where it goes from here</h2>
          <p>Expect more of two things. First, small studios shipping single-purpose games that do one thing brilliantly — a 30-second daily challenge, a single-mechanic puzzle, an AI-narrated five-minute story. Second, social-first design: every game ending with a shareable result card, every loss feeling like a story to tell.</p>
          <p>If you want to feel the new wave for yourself, the <a href="/games/daily-challenge" className="text-primary underline">Daily Challenge Arena</a> is the cleanest example on this site: 30 seconds, real stakes, shareable, and a streak that pulls you back tomorrow.</p>
        </>
      );
    case "best-party-games-online":
      return (
        <>
          <p>Most online party games are bad. They're either Zoom-era trivia clones with anaemic question banks, or downloadable monstrosities that need everyone in your friend group to install the same app. Neither survives contact with a real Friday-night group chat.</p>
          <p>Here are nine party games that actually work — meaning: they run in a browser tab, you can start playing in under 30 seconds, and they hold up whether you're in the same room or scattered across three time zones.</p>
          <h2 className="text-2xl font-bold pt-4">1. Would You Rather Infinite</h2>
          <p>The dilemma format is bulletproof. Two impossible options, immediate vote, immediate reveal. <a href="/games/would-you-rather" className="text-primary underline">Our version</a> shows you the global split, which is the entire dopamine hit. Best when paired with a group chat.</p>
          <h2 className="text-2xl font-bold pt-4">2. Truth or Chaos</h2>
          <p>Truth or dare with three explicit chaos levels — mild, spicy, unhinged. The chaos selector is what makes it work in mixed groups. <a href="/games/truth-or-chaos" className="text-primary underline">Pass-and-play mode</a> means you don't have to set up an account or invite codes.</p>
          <h2 className="text-2xl font-bold pt-4">3. AI Game Master</h2>
          <p>An <a href="/games/ai-game-master" className="text-primary underline">AI-narrated text adventure</a>. Surprisingly good for two-to-four people huddled around one screen, voting on what to do next. The branching is real — the AI doesn't have a pre-written tree.</p>
          <h2 className="text-2xl font-bold pt-4">4. Daily Challenge Arena</h2>
          <p>Not a party game per se, but everyone playing the <a href="/games/daily-challenge" className="text-primary underline">same daily mini-game</a> and comparing scores in chat is one of the cleanest social loops on the web. Wordle proved the format.</p>
          <h2 className="text-2xl font-bold pt-4">5. skribbl.io</h2>
          <p>Browser Pictionary. Still excellent. Runs in any tab, supports 12+ players, no account needed.</p>
          <h2 className="text-2xl font-bold pt-4">6. Among Us (browser version)</h2>
          <p>The pivot to browser kept it alive. Best with voice chat.</p>
          <h2 className="text-2xl font-bold pt-4">7. Gartic Phone</h2>
          <p>Telephone with drawings. Generates the funniest screenshots of any game on this list.</p>
          <h2 className="text-2xl font-bold pt-4">8. Codenames Online</h2>
          <p>The board game is great. The free browser port is great too. Works for any group size from 4 up.</p>
          <h2 className="text-2xl font-bold pt-4">9. Geoguessr</h2>
          <p>Five Street View locations. Guess where on earth you are. Devastatingly addictive in groups.</p>
          <p>The shared DNA: zero install, fast first round, deep-linkable, replayable. If you've got more candidates, send them. We're updating this list.</p>
        </>
      );
    case "ai-entertainment-future":
      return (
        <>
          <p>Here's the under-discussed thing about generative AI: the most interesting application isn't replacing artists or writing essays. It's <em>personal, infinite entertainment</em>.</p>
          <p>For most of media history, content was made once and consumed many times. A novel costs months to write and seconds to share. A film costs millions and screens forever. The economic structure of entertainment is: massive fixed costs, near-zero marginal cost.</p>
          <p>AI inverts this. Marginal cost is no longer zero — every story, every dilemma, every NPC dialogue costs a few cents of inference. But fixed cost collapses. One developer can ship a game with effectively infinite content because they don't have to write any of it.</p>
          <h2 className="text-2xl font-bold pt-4">What this enables</h2>
          <p>The format that wins is short, replayable, personal. A <a href="/games/ai-game-master" className="text-primary underline">five-minute text adventure</a> where the story is genuinely yours. A dilemma engine that generates the exact question that will start a fight in your group chat. An NPC in an open-world game that remembers your last conversation.</p>
          <p>None of these were economically viable a few years ago. All of them are now.</p>
          <h2 className="text-2xl font-bold pt-4">What this doesn't do</h2>
          <p>It doesn't replace the long, tightly-plotted, human-authored story. The 80-hour RPG with a single voice is still a human craft. AI-generated narrative is great for <em>infinite</em>; it's bad for <em>specific</em>.</p>
          <p>The realistic future is hybrid: a human-authored backbone with AI-generated branches. The trunk is hand-built. The leaves grow themselves.</p>
          <h2 className="text-2xl font-bold pt-4">The party-game opportunity</h2>
          <p>Where this gets weird is in social formats. Pre-AI, every party game shipped with a fixed deck of questions, prompts, or scenarios. The deck ran out. The format got stale.</p>
          <p>Post-AI, the deck is infinite and adapts to the group. Imagine a <a href="/games/would-you-rather" className="text-primary underline">Would You Rather</a> generator that learns what kind of dilemmas your friends actually fight about. A <a href="/games/truth-or-chaos" className="text-primary underline">Truth or Dare</a> that adapts its chaos level in real time. None of this is technically hard. It's already shipping.</p>
        </>
      );
    case "strategy":
      return (
        <>
          <p>Would You Rather isn't really about the dilemmas. It's about the room. The dilemma is the prompt; the actual game is the social negotiation that happens around it.</p>
          <h2 className="text-2xl font-bold pt-4">Rule one: pick the option you can defend, not the option you want</h2>
          <p>Half the time the "correct" answer is obvious. The interesting choice is the one that forces you to argue for something weird. Picking the indefensible option and then defending it is the game.</p>
          <h2 className="text-2xl font-bold pt-4">Rule two: read the category</h2>
          <p>"Funny" dilemmas want jokes. "Moral" dilemmas want a hot take. "Extreme" wants commitment. "Weird" wants you to lean into the absurdity. Calibrating your answer to the category is 80% of looking like you know what you're doing.</p>
          <h2 className="text-2xl font-bold pt-4">Rule three: the global split is information</h2>
          <p>On <a href="/games/would-you-rather" className="text-primary underline">Would You Rather Infinite</a>, you see the global percentage after you vote. Use it. If you're consistently on the minority side, you're either a genius or a contrarian — both are great for the next round.</p>
          <p>For more like this, the <a href="/blog/fun-dilemmas" className="text-primary underline">50 fun dilemmas post</a> is the warm-up reading.</p>
        </>
      );
    case "fun-dilemmas":
      return (
        <>
          <p>Here are 50 dilemmas that always start a fight. Stolen from group chats, late-night calls, and our own <a href="/games/would-you-rather" className="text-primary underline">Would You Rather Infinite</a> generator.</p>
          <h2 className="text-2xl font-bold pt-4">Funny</h2>
          <ol className="list-inside list-decimal space-y-1">
            <li>Sneeze glitter for life, or cry maple syrup when sad?</li>
            <li>Always speak in rhymes, or always whisper?</li>
            <li>Fight 100 duck-sized horses, or one horse-sized duck?</li>
            <li>Have hiccups forever, or feel the need to sneeze forever?</li>
            <li>Auto-translate every text into Comic Sans, or every email into pirate-speak?</li>
          </ol>
          <h2 className="text-2xl font-bold pt-4">Moral</h2>
          <ol className="list-inside list-decimal space-y-1" start={6}>
            <li>Know how you die, or know when?</li>
            <li>Read minds, or be invisible at will?</li>
            <li>Be famous and broke, or rich and unknown?</li>
            <li>Save 5 strangers or 1 person you love?</li>
            <li>Tell only the truth, or never speak again?</li>
          </ol>
          <h2 className="text-2xl font-bold pt-4">Extreme</h2>
          <ol className="list-inside list-decimal space-y-1" start={11}>
            <li>Lose all your photos or all your contacts?</li>
            <li>Never use the internet again, or never leave 100km from home?</li>
            <li>Be stuck in 2009 forever, or skip to age 70?</li>
            <li>Fight your way out of a haunted house, or spend one night in a real one?</li>
            <li>Forget your best friend's name forever, or your favourite movie's plot?</li>
          </ol>
          <h2 className="text-2xl font-bold pt-4">Weird</h2>
          <ol className="list-inside list-decimal space-y-1" start={16}>
            <li>Speak fluent dolphin, or read every dog's mind?</li>
            <li>Smell colours, or hear textures?</li>
            <li>Replace your blood with honey, or your bones with rubber?</li>
            <li>Have fingers as long as your legs, or legs as long as your fingers?</li>
            <li>Sweat permanent ink, or grow hair the colour of your mood?</li>
          </ol>
          <p>(Yes, this is only 20 — the full 50 are in the <a href="/games/would-you-rather" className="text-primary underline">game itself</a>, plus thousands of remixes.)</p>
        </>
      );
    default:
      return <p>{post.description}</p>;
  }
}
