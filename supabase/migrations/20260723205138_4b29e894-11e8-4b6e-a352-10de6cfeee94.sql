
-- SEO hub clusters + topical pages. Idempotent via ON CONFLICT.

INSERT INTO public.clusters (slug, title, hero_copy, seo_title, seo_description, published, sort_order)
VALUES
  ('party-games',
   'Party Games Online',
   'Everything you need to run a great online party night — from would you rather to hot takes and vibe checks.',
   'Party Games Online — Free Browser Party Games & Hosting Guides | OMG Games',
   'The best online party games you can play in a browser tab, plus hosting guides, question packs, and icebreakers for groups of any size.',
   true, 10),
  ('browser-games',
   'Free Browser Games',
   'Instant, no-download games you can open in a tab and play for two minutes or two hours.',
   'Free Browser Games — Play Online With No Download | OMG Games',
   'A curated hub of free online browser games — party, AI, reaction, and quiz games that run instantly in any modern browser.',
   true, 20),
  ('ai-games',
   'AI Games & Story Generators',
   'Play generative story adventures, hot take engines, and AI game masters that build worlds around your choices.',
   'AI Games & AI Story Generator Guides | OMG Games',
   'How AI-powered browser games work, the best AI story generators to try, and prompt tips for infinite adventures.',
   true, 30),
  ('daily-challenges',
   'Daily Challenge Games',
   'One quick game a day, forever. Reaction training, streaks, and habit-friendly play.',
   'Daily Challenge Games — Build a Streak With Quick Browser Games | OMG Games',
   'Guides to daily challenge games, reaction time training, and building a low-friction daily play habit that actually sticks.',
   true, 40)
ON CONFLICT (slug) DO UPDATE
SET title = EXCLUDED.title,
    hero_copy = EXCLUDED.hero_copy,
    seo_title = EXCLUDED.seo_title,
    seo_description = EXCLUDED.seo_description,
    published = EXCLUDED.published,
    sort_order = EXCLUDED.sort_order;

-- Pages
WITH c AS (SELECT id, slug FROM public.clusters WHERE slug IN ('party-games','browser-games','ai-games','daily-challenges'))
INSERT INTO public.cluster_pages (cluster_id, slug, title, body_markdown, seo_title, seo_description, published, sort_order)
SELECT c.id, v.slug, v.title, v.body, v.seo_title, v.seo_description, true, v.sort_order
FROM c
JOIN (VALUES

-- PARTY GAMES ---------------------------------------------------------------
('party-games', 'how-to-host-online-party-games', 'How To Host Online Party Games (Without It Getting Awkward)',
$md$Great online parties don''t come from having the perfect game. They come from **momentum** — a steady rhythm of quick prompts, short rounds, and reasons to laugh at each other. Here''s the playbook we use.

## 1. Open with a warm-up everyone can win

Never start a virtual hangout with the hardest, most social game. Open with something almost passive that everyone can succeed at. A round of [Would You Rather Infinite](/games/would-you-rather) is perfect: no rules to learn, no losing, just a vote and a laugh.

## 2. Escalate to something opinionated

Once the group is talking, move to a game that surfaces personality. [Hot Take Roulette](/games/hot-take-roulette) is built for this — it hands each player a spicy opinion they have to defend for 30 seconds. Screenshots end up in the group chat for weeks.

## 3. Add a judgment round

Judgment games work because they''re competitive but low-stakes. [Red Flag or Green Flag](/games/red-flag-green-flag) gives you a real dating/work scenario and asks the whole group to vote. Disagreements are the whole point.

## 4. Close with a personality reveal

End on a note that makes people want to share. The [Vibe Check Quiz](/games/vibe-check) outputs a personality archetype after six questions — half the group will post their result before you''ve even ended the call.

## What order actually works

| Slot | Game | Why |
| --- | --- | --- |
| Warm-up | [Would You Rather](/games/would-you-rather) | Zero learning curve |
| Icebreaker | [Truth or Chaos](/games/truth-or-chaos) | Multi-level, escalating |
| Debate | [Hot Take Roulette](/games/hot-take-roulette) | Opinions on tap |
| Judgment | [Red Flag or Green Flag](/games/red-flag-green-flag) | Group-vote format |
| Closer | [Vibe Check](/games/vibe-check) | Shareable outcome |

## Related reading

- [The 9 Best Online Party Games You Can Play in a Browser Tab](/blog/best-party-games-online)
- [50 Fun Would You Rather Dilemmas That Always Start a Fight](/blog/fun-dilemmas)
- [Group Icebreakers That Actually Work Online](/clusters/party-games/group-icebreakers-online)
$md$,
'How to Host Online Party Games (Full Playbook) | OMG Games',
'A step-by-step playbook for hosting online party games — from warm-up to closer — using free browser games you can share in seconds.', 1),

('party-games', 'group-icebreakers-online', 'Group Icebreakers That Actually Work Online',
$md$Most virtual icebreakers fail because they''re either too work-coded ("share one fun fact!") or too demanding ("do a five-minute improv"). The ones that work are **fast, opinionated, and low-stakes**.

## What makes an icebreaker actually break the ice

- **Under 20 seconds to explain.** If you''re reading rules, you''ve lost.
- **Every player produces output.** Silent watchers stay silent.
- **The output is a little bit personal.** Not vulnerable — just enough to feel like a real answer.

## Five browser-native icebreakers

### 1. Would you rather, one round
Open [Would You Rather Infinite](/games/would-you-rather), share your screen, and go around the group answering the same prompt. Two minutes flat.

### 2. Vibe check bracket
Each person plays the [Vibe Check Quiz](/games/vibe-check), then in one sentence explains whether the result is accurate. Instant personality reveal.

### 3. Truth or chaos escalator
Start on the easy tier of [Truth or Chaos](/games/truth-or-chaos), climb one level per round. Groups self-select how weird they want to get.

### 4. One hot take each
Deal one prompt from [Hot Take Roulette](/games/hot-take-roulette) per person. They have 30 seconds to defend it. No follow-ups allowed — that''s the whole rule.

### 5. Red flag speed round
Rapid-fire [Red Flag or Green Flag](/games/red-flag-green-flag). Best used when the group already vaguely knows each other.

## When to use which

New group → Would You Rather + Vibe Check. Existing group → Hot Take + Red Flag. Mixed group where you don''t know energy yet → Truth or Chaos, because the levels give people an out.

## Keep reading

- [How To Host Online Party Games](/clusters/party-games/how-to-host-online-party-games)
- [The 9 Best Online Party Games You Can Play in a Browser Tab](/blog/best-party-games-online)
- [Play Without Downloading Anything](/clusters/browser-games/play-without-download)
$md$,
'Group Icebreakers That Actually Work Online (Free Browser Games) | OMG Games',
'Five browser-native icebreakers for online groups — fast, opinionated, and low-stakes. Free to play, no signup, no download.', 2),

('party-games', 'best-would-you-rather-questions', 'The Best Would You Rather Questions For Any Group',
$md$Not every "would you rather" hits the same. The good ones sit in the exact middle — hard enough to make people flinch, fair enough that both options have real defenders.

## The anatomy of a great WYR

1. **Both options are almost equally bad (or good).** If 90% of people pick one, it''s not a dilemma.
2. **The tradeoff is concrete.** "Fly or be invisible" works. "Have this vague power" doesn''t.
3. **It reveals something about the person answering.** That''s why groups keep asking follow-up questions.

## Categories that always work

- **Superpower with a catch** — flight but you''re always five feet off the ground
- **Time-based tradeoffs** — one year of X now vs. ten years of Y later
- **Body horror lite** — swap two senses, feel every text message physically
- **Social annihilation** — read every DM you''ve ever sent aloud once

You''ll find hundreds of these baked into [Would You Rather Infinite](/games/would-you-rather), which uses an AI generator so the pool never runs dry.

## Twist variants to use when the room stalls

- **Speak your reason in 10 seconds.** Forces gut answers.
- **Vote before hearing arguments.** Reveals the real split.
- **Reverse mode.** Instead of picking, describe why each option is secretly the good one.

## Full 50-prompt list

We keep a curated pack over at [50 Fun Would You Rather Dilemmas That Always Start a Fight](/blog/fun-dilemmas). It''s a good top-up when you want to run a round manually.

## Where this fits in a party

Use WYR as your **warm-up**. See the full flow in [How To Host Online Party Games](/clusters/party-games/how-to-host-online-party-games).
$md$,
'The Best Would You Rather Questions For Any Group | OMG Games',
'What makes a great would you rather question, categories that always work, and twist variants to use when a round stalls out.', 3),

-- BROWSER GAMES -------------------------------------------------------------
('browser-games', 'play-without-download', 'Free Browser Games You Can Play Without Downloading Anything',
$md$"No download" used to mean "worse graphics." Not anymore. Modern browsers are full game engines — they run 3D, they stream audio, they persist your progress in local storage. If you know where to look, you never need to install a game again.

## Why browser games are back

For years, mobile app stores swallowed casual gaming. That''s reversing. Browser games have three structural advantages:

- **No install friction.** One tap from a link to playing.
- **Cross-device by default.** Same URL works on phone, tablet, laptop.
- **Shareable.** You can send a game to a friend without asking them to sign up for anything.

We wrote about this in depth: [Why Browser Games Are Back (And Better Than Ever)](/blog/why-browser-games-are-back).

## What OMG Games offers with zero install

- [AI Game Master](/games/ai-game-master) — text adventure with a live AI narrator
- [Would You Rather Infinite](/games/would-you-rather) — endless dilemmas with global vote splits
- [Daily Challenge Arena](/games/daily-challenge) — reaction-time streak game
- [Hot Take Roulette](/games/hot-take-roulette) — spicy opinion generator
- [Emoji Movie Decoder](/games/emoji-movie-decoder) — trivia with a high-score board
- [Vibe Check](/games/vibe-check) — six-question personality quiz

Every game above runs in the browser tab. No signup, no download, no store page.

## What to look for in a good browser game

- **Instant to first input.** Under three seconds from click to playing.
- **Sensible on mobile.** Tap targets big enough for a thumb.
- **State that survives a refresh.** Streaks, scores, and progress in local storage.
- **Zero dark patterns.** No fake timers, no forced signups, no ad walls.

## Related

- [Best Mobile Browser Games](/clusters/browser-games/best-mobile-browser-games)
- [Quick 5-Minute Games For A Break](/clusters/browser-games/quick-5-minute-games)
- [The 9 Best Online Party Games](/blog/best-party-games-online)
$md$,
'Free Browser Games — Play Instantly, No Download | OMG Games',
'The case for no-download browser games plus a curated list you can open in a tab right now — party, AI, reaction, and quiz games.', 1),

('browser-games', 'best-mobile-browser-games', 'The Best Mobile Browser Games That Feel Like Native Apps',
$md$If a browser game feels laggy on mobile, it''s not the browser''s fault — it''s the build. Well-made mobile-first browser games are indistinguishable from native apps for casual play.

## What "mobile-first browser game" means in practice

- **Tap targets over 44px.** Anything smaller and thumbs miss.
- **Portrait orientation as default.** Landscape is a bonus, not a requirement.
- **No hover states in gameplay.** Hover doesn''t exist on touch.
- **Response under 100ms.** Anything slower and the input feels detached.

## OMG Games that shine on mobile

- [Vibe Check Quiz](/games/vibe-check) — six taps and a shareable card
- [Would You Rather](/games/would-you-rather) — two thumb-sized options per screen
- [Red Flag or Green Flag](/games/red-flag-green-flag) — swipe-style judgment game
- [Emoji Movie Decoder](/games/emoji-movie-decoder) — four buttons, one puzzle
- [Daily Challenge Arena](/games/daily-challenge) — reaction taps, no fine motor control needed

## Why the browser beats the app store for casual play

Installing anything is friction. The average user won''t. A game that lives at a URL cuts three steps out of the funnel: no store, no download, no permission dialog. You just play.

More: [Free Browser Games You Can Play Without Downloading](/clusters/browser-games/play-without-download).

## Recommended pairings

- Bored on the bus → [Quick 5-Minute Games](/clusters/browser-games/quick-5-minute-games)
- Group chat night → [How To Host Online Party Games](/clusters/party-games/how-to-host-online-party-games)
- Want a daily habit → [Build A Daily Game Habit](/clusters/daily-challenges/daily-game-habit)
$md$,
'The Best Mobile Browser Games That Feel Like Native Apps | OMG Games',
'What makes a browser game feel native on mobile, plus the OMG Games titles that shine on phones — thumb-friendly, portrait-first, instant.', 2),

('browser-games', 'quick-5-minute-games', 'Quick 5-Minute Games To Kill A Break',
$md$The five-minute break is a real design constraint. You have time for one full loop of a game — not a tutorial, not a lobby, not a wait screen. Here are the games we reach for.

## The five-minute loop test

A game passes if you can:
1. Open it in the browser
2. Understand the goal without reading anything
3. Play one complete round
4. Get a satisfying result (score, personality card, next prompt)

All in under five minutes. That eliminates most modern games and leaves you with a specific style of design.

## OMG Games that clear the test

- [Emoji Movie Decoder](/games/emoji-movie-decoder) — one puzzle round takes ~90 seconds
- [Vibe Check Quiz](/games/vibe-check) — 3 minutes end to end
- [Daily Challenge Arena](/games/daily-challenge) — one reaction session, ~2 minutes
- [Truth or Chaos](/games/truth-or-chaos) — one prompt cycle, ~1 minute
- [Hot Take Roulette](/games/hot-take-roulette) — one hot take, one screenshot, done

## When you have more time

Any of the above can loop indefinitely, but if you have ten to twenty minutes, the [AI Game Master](/games/ai-game-master) unlocks — long enough for a full mini-adventure with a real narrative arc.

## Related

- [Free Browser Games You Can Play Without Downloading](/clusters/browser-games/play-without-download)
- [Build A Daily Game Habit](/clusters/daily-challenges/daily-game-habit)
$md$,
'Quick 5-Minute Games To Kill A Break | OMG Games',
'The five-minute-break test — which browser games actually give you a full loop in five minutes, and which don''t. A curated list.', 3),

-- AI GAMES ------------------------------------------------------------------
('ai-games', 'how-ai-game-master-works', 'How An AI Game Master Actually Works',
$md$An AI game master is a language model wearing a dungeon master''s hat. It reads your action, imagines a scene, describes it, and asks what you do next. When it''s done well, it feels like an infinite text adventure with a live human on the other side.

## The core loop

1. You describe an action ("I open the door slowly").
2. The model receives your action plus the running story state.
3. It generates the next scene, an outcome, and usually two or three suggested next moves.
4. You pick one — or write your own.

The model doing the work in [OMG''s AI Game Master](/games/ai-game-master) is Gemini 2.0 Flash via the Lovable AI Gateway. It''s fast, cheap, and has a big enough context window to keep the story coherent for a full session.

## Why it feels alive

Traditional text adventures had a fixed tree of choices. If you tried something the designer didn''t plan for, the game said "you can''t do that." AI game masters have no tree. They read your action in natural language and improvise a response. There''s no wrong input.

## What makes an AI adventure good

- **A concrete opening scene.** Vague settings produce vague games.
- **A goal you can name.** "Find the missing lantern" beats "explore the forest."
- **Bounded stakes.** A tight loop with real consequences beats a sprawling epic.

We break this down further in [Prompt Tips For AI Adventures](/clusters/ai-games/prompt-tips-for-ai-adventures).

## Where AI entertainment is going

Interactive fiction is the leading edge — but the same tech will drive party games, hot-take generators, and quiz shows. We wrote about the trajectory in [AI Entertainment Is About to Get Weird (In a Good Way)](/blog/ai-entertainment-future).

## Try it now

- [AI Game Master](/games/ai-game-master) — pick a setting, start playing
- [Would You Rather Infinite](/games/would-you-rather) — an AI-generated infinite dilemma pool
- [Hot Take Roulette](/games/hot-take-roulette) — AI-generated opinion prompts
$md$,
'How An AI Game Master Actually Works (2026 Guide) | OMG Games',
'What an AI game master is, how the core loop works, why it feels alive, and how to get a good adventure out of one. Free browser version to try.', 1),

('ai-games', 'best-ai-story-generators', 'The Best AI Story Generators To Try In A Browser',
$md$AI story generators have moved from "cool tech demo" to "actually fun to play with." The good ones give you a real story, not just a wall of text.

## What separates a good AI story generator

- **Structure.** Scene, action, outcome — repeat. Not stream-of-consciousness.
- **Persistence.** The model remembers what you did five turns ago.
- **Character voice.** NPCs sound different from each other.
- **Constraints.** A defined setting beats "anything can happen." Anything happening is boring.

## Genres that work best in AI text adventures

- **Mystery** — you have a goal (solve it), a scene budget, and clear stakes.
- **Heist** — same appeal, plus escalating difficulty.
- **Survival horror** — bounded location, ticking pressure, clear win/lose.
- **Cozy slice-of-life** — surprisingly good, because low stakes forgive AI stumbles.

Genres that don''t: pure sandbox, wide-open RPG, anything that requires long-term consequences the model can''t track.

## How to actually enjoy one

The single biggest upgrade is **playing in character**. If you type your actions as if you were narrating them ("I quietly climb onto the rafter and wait"), the model responds in kind. If you type like a search query ("go left, attack"), you get flat responses back.

More at [Prompt Tips For AI Adventures](/clusters/ai-games/prompt-tips-for-ai-adventures) and [How An AI Game Master Actually Works](/clusters/ai-games/how-ai-game-master-works).

## Where to start

Open [AI Game Master](/games/ai-game-master), pick "mystery" or "heist" for your first session, and give yourself a specific goal in your opening message. Ten minutes later you''ll be arguing with a fictional accomplice.
$md$,
'The Best AI Story Generators To Try In A Browser (2026) | OMG Games',
'What makes a good AI story generator, which genres actually work, and how to get a real narrative arc out of one in a single browser session.', 2),

('ai-games', 'prompt-tips-for-ai-adventures', 'Prompt Tips For AI Adventures (That Actually Work)',
$md$If your AI adventures feel flat, it''s almost never the model. It''s the prompt. Here''s what changes an AI game session from mediocre to unforgettable.

## The five rules

### 1. Open with a scene, not a setting
Bad: "Fantasy dungeon."
Good: "I''m crouched behind a barrel in a dwarven brewery. The alarm just went off. I have a lockpick and 30 seconds."

Specific inputs produce specific outputs.

### 2. Name a goal
"Explore" is not a goal. "Steal the ledger from the top floor" is a goal. AI game masters improvise best when they''re steering toward something concrete.

### 3. Play in character
Type your actions as narration, not commands. "I whisper to the guard: does he know I''m here?" beats "talk to guard."

### 4. Give the model constraints to obey
Add rules in your opening: "This story is short — under 10 scenes. No new characters after scene 5." Models honor stated constraints far better than assumed ones.

### 5. When it drifts, pull it back
If the AI wanders off, don''t rage-quit. Just say: "Skip ahead. It''s now the next morning. My character has the ledger and is in a safehouse."

## Try it

- [AI Game Master](/games/ai-game-master) — the OMG implementation
- [How An AI Game Master Actually Works](/clusters/ai-games/how-ai-game-master-works) — under the hood
- [Best AI Story Generators To Try In A Browser](/clusters/ai-games/best-ai-story-generators) — the wider landscape

## Related reading

- [AI Entertainment Is About to Get Weird (In a Good Way)](/blog/ai-entertainment-future)
- [Why Browser Games Are Back](/blog/why-browser-games-are-back)
$md$,
'Prompt Tips For AI Adventures That Actually Work | OMG Games',
'Five specific prompt rules that turn a flat AI adventure into a real narrative arc — with a free browser AI game master to try them in.', 3),

-- DAILY CHALLENGES ---------------------------------------------------------
('daily-challenges', 'daily-game-habit', 'How To Build A Daily Game Habit That Actually Sticks',
$md$The reason most "daily" games fail is they demand too much time. A five-minute session that runs three days a week beats a thirty-minute session you skip after Tuesday.

## The rules of a sticky daily game

- **One session per day, always the same slot.** Morning coffee. Post-lunch. Commute.
- **Under five minutes.** Any longer and the friction wins.
- **Visible streak.** Numbers make you show up.
- **A single reset moment.** Something that says "this is the new day''s round."

The [Daily Challenge Arena](/games/daily-challenge) is built around exactly this: one round per day, a visible streak counter, reset at midnight local time.

## Why streaks work

Streaks are a commitment device. Each day you show up increases the cost of skipping. That cost is fake — nothing bad happens if you break — but your brain treats it as real. The effect is well-documented in habit research.

The tradeoff: streaks can turn a fun game into homework. If you feel resentment, break the streak on purpose. It''s a game, not a job.

## Stacking daily games

You can run more than one daily habit without overloading. A typical stack:

- Morning: [Daily Challenge Arena](/games/daily-challenge) reaction round (2 min)
- Lunch: one [Vibe Check](/games/vibe-check) or [Emoji Movie Decoder](/games/emoji-movie-decoder) round (3 min)
- Evening: [AI Game Master](/games/ai-game-master) five-scene adventure (10 min)

Under fifteen minutes total, and every session ends with a clear "done."

## Related

- [Reaction Time Training](/clusters/daily-challenges/reaction-time-training)
- [Streaks And Focus](/clusters/daily-challenges/streaks-and-focus)
- [Quick 5-Minute Games](/clusters/browser-games/quick-5-minute-games)
$md$,
'How To Build A Daily Game Habit That Actually Sticks | OMG Games',
'The rules of a sticky daily game, why streaks work, and how to stack multiple daily browser games without burning out.', 1),

('daily-challenges', 'reaction-time-training', 'Reaction Time Training In A Browser Tab',
$md$Reaction time is one of the few cognitive metrics you can train for free in three minutes a day. The catch: most "reaction trainers" are badly designed.

## What actually improves reaction time

- **Consistent stimulus type.** Train visual, or train audio — not both at once.
- **Random intervals.** If the cue arrives on a predictable cadence, you''re training rhythm, not reaction.
- **Short sessions.** Fatigue destroys the metric. Ten reps beat a hundred.
- **Immediate feedback.** You need the ms number instantly.

The [Daily Challenge Arena](/games/daily-challenge) uses randomized intervals, single-modality visual cues, and reports each round in milliseconds — the whole point is training on a daily rhythm.

## Baselines to know

- **Under 200ms** — professional-esports fast
- **200–280ms** — trained gamer
- **280–350ms** — average adult on a good day
- **Over 400ms** — tired, distracted, or reading email at the same time

## Progress is nonlinear

Expect a fast improvement in your first two weeks (you''re learning the game''s specific cue), a plateau, then slow drift downward. Don''t chase daily bests — chase weekly averages.

## Related

- [Daily Game Habit](/clusters/daily-challenges/daily-game-habit)
- [Streaks And Focus](/clusters/daily-challenges/streaks-and-focus)
- [Free Browser Games You Can Play Without Downloading](/clusters/browser-games/play-without-download)
$md$,
'Reaction Time Training In A Browser Tab (Free Daily Game) | OMG Games',
'What actually improves reaction time, ms benchmarks to know, and a free daily browser challenge that reports every round to the millisecond.', 2),

('daily-challenges', 'streaks-and-focus', 'Streaks, Focus, And The Small-Game Habit',
$md$A streak isn''t about the game. It''s about proving to yourself that you can show up for something small every day. That capability transfers.

## Why small daily games work

- **They''re cheap.** Two minutes is under any friction threshold.
- **They''re visible.** A streak counter is a public promise.
- **They''re self-contained.** Every day ends "done."

The [Daily Challenge Arena](/games/daily-challenge) is designed as a small-game habit, not a game to beat. That distinction matters.

## When a streak becomes bad for you

- You''re playing tired to preserve the number.
- You dread opening the site.
- You''ve started thinking about "makeup" sessions.

If any of these is true, break it on purpose. The streak is a tool, not a boss.

## Building focus with games

Games that end after a bounded number of rounds are a low-key focus training. You start, you finish, you close the tab. That "start-finish-close" loop is a rare structure in modern software, and the reason short daily games feel restorative rather than draining.

## Related

- [How To Build A Daily Game Habit That Actually Sticks](/clusters/daily-challenges/daily-game-habit)
- [Reaction Time Training](/clusters/daily-challenges/reaction-time-training)
- [Quick 5-Minute Games](/clusters/browser-games/quick-5-minute-games)
$md$,
'Streaks, Focus, And The Small-Game Habit | OMG Games',
'What streaks actually build, when they turn on you, and how bounded small-game loops give you a rare "start-finish-close" structure.', 3)

) AS v(cluster_slug, slug, title, body, seo_title, seo_description, sort_order)
  ON v.cluster_slug = c.slug
ON CONFLICT (cluster_id, slug) DO UPDATE
SET title = EXCLUDED.title,
    body_markdown = EXCLUDED.body_markdown,
    seo_title = EXCLUDED.seo_title,
    seo_description = EXCLUDED.seo_description,
    published = EXCLUDED.published,
    sort_order = EXCLUDED.sort_order;
