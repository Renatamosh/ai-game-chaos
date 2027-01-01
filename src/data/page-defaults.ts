// The copy each page ships with. A page uses this text until it is saved in
// /admin for the first time; from then on the saved version wins.
// In headings, *word* is shown in the accent colour.

export interface DefaultBlock {
  title: string;
  body: string; // markdown
}
export interface PageDefaults {
  label?: string;
  h1?: string;
  lead?: string;
  blocks: DefaultBlock[];
  faqs?: { q: string; a: string }[];
}

export const PAGE_DEFAULTS: Record<string, PageDefaults> = {
  home: {
    blocks: [],
    faqs: [
      {
        q: "Are OMG Games free to play?",
        a: "Yes. Every game on OMG Games is free, runs in your browser, and requires no download or signup.",
      },
      {
        q: "Do I need to install anything?",
        a: "No installs. Games load instantly in any modern browser on desktop or mobile.",
      },
      {
        q: "What kind of games are on OMG Games?",
        a: "Party games, would you rather, AI story adventures, hot take generators, personality quizzes, and daily challenges.",
      },
    ],
  },

  "game:would-you-rather": {
    label: "Party · 1 min / round",
    h1: "Would You Rather *Infinite*",
    lead: "Endless dilemmas. Vote and see how everyone else split.",
    blocks: [
      {
        title: "How to play Would You Rather online",
        body: `Would You Rather is the oldest party game on the internet, and for good reason: it's just two impossible options, and a roomful of people forced to defend their picks. Our online version takes the same loop and runs it forever. Pick a category — funny, moral, extreme, or weird — and you'll never see the same dilemma twice in a session.

### The four categories

- **Funny** — silly, low-stakes, the kind that derail a group chat.
- **Moral** — ethical dilemmas with no clean answer.
- **Extreme** — gut-punch choices nobody wants to make.
- **Weird** — body-horror, surreal, unhinged.

### Why the global percentages matter

Half the fun of a dilemma game is realising you're the weird one. Every vote you cast updates the split shown after you pick — so you can immediately see whether your call was the popular one or the contrarian one. It's a tiny piece of group psychology, in a tab.

### Example dilemmas

"Sneeze glitter for life or cry maple syrup when sad?" "Read every dog's mind or speak fluent dolphin?" "Save five strangers or one person you love?" If you want to skip ahead, our [50 Fun Would You Rather Dilemmas](/blog/fun-dilemmas) post has the all-time greatest hits.

When you're done with dilemmas, the [Truth or Chaos](/games/truth-or-chaos) generator takes the party-game format up a notch, and the [AI Game Master](/games/ai-game-master) swaps multiple-choice for full interactive fiction.`,
      },
    ],
  },

  "game:ai-game-master": {
    label: "AI · 5–10 min",
    h1: "AI *Game Master*",
    lead: "Pick a scenario. The AI writes the story. Your choices shape it.",
    blocks: [
      {
        title: "An AI text adventure that actually adapts to you",
        body: `Interactive fiction has been around since the 70s — Zork, Choose Your Own Adventure books, the whole text-adventure renaissance of the 2010s. What's new in 2026 is that the story doesn't have to be written ahead of time. AI Game Master uses a large language model to narrate a fresh story every session, then offers you three choices at every branching point.

### The three opening scenarios

- **Zombie Apocalypse** — classic survival horror.
- **Office Drama** — corporate satire dialled up.
- **Deep-Space Mission** — slow-burn sci-fi.

Every choice you make is sent back to the AI as context for the next chapter, so your story is genuinely yours — not a path through a pre-written decision tree. If you like this format, our [post on the future of AI entertainment](/blog/ai-entertainment-future) goes deeper on why this matters.`,
      },
    ],
  },

  "game:daily-challenge": {
    label: "Brain · 30 sec",
    h1: "Daily *Challenge Arena*",
    lead: "Today's mini-game: Reaction Rush. Five rounds. Hit the button the moment it flashes.",
    blocks: [
      {
        title: "How the Daily Challenge works",
        body: `The Daily Challenge Arena rotates a new bite-sized browser game every 24 hours. Today it's a five-round reaction test — wait for the panel to flash acid yellow, then tap as fast as you can. Tap too early and you have to restart. Your best average and your daily streak save automatically.

Tomorrow's challenge will be something else entirely — a sequence-memory test, a colour-matching puzzle, a speed-typing burst. The point is showing up: every day you play, your streak goes up. Miss a day and it resets to zero. Simple, mean, addictive.

Want something less time-pressured? Try [Would You Rather Infinite](/games/would-you-rather) for slow-vote chaos, or [AI Game Master](/games/ai-game-master) for a longer story.`,
      },
    ],
  },

  "game:emoji-movie-decoder": {
    label: "Brain · 3 min",
    h1: "Emoji Movie *Decoder* 🎬",
    lead: "We give you the emoji. You give us the movie. 10 rounds. Best score saved to your device.",
    blocks: [
      {
        title: "Guess the movie from emojis — instantly",
        body: `Emoji movie quizzes are a tradition at this point, but most of them are 200 questions long and behind a paywall. Ours is 10 rounds, multiple choice, and you can play it on a coffee break. Try beating your own high score, or pass the phone and turn it into a quiz night.

Brain warm? Sharpen up on [Daily Challenge Arena](/games/daily-challenge) or fire up [AI Game Master](/games/ai-game-master).`,
      },
    ],
  },

  "game:finish-the-lyric": {
    label: "Brain · Music quiz",
    h1: "Finish the *Lyric* 🎤",
    lead: "One missing word. Three options.",
    blocks: [
      {
        title: "A finish the lyric game you can play in seconds",
        body: `We show a line with one word missing. Pick the right word, keep your streak alive, and see how far you get before your brain betrays you. Every round names the song afterwards, so you always learn something.`,
      },
      {
        title: "Great for groups",
        body: `Shout answers out loud and let the fastest person tap. First to five in a row wins bragging rights.

More quizzes: [Emoji Movie Decoder](/games/emoji-movie-decoder) and [Guess the Decade](/games/guess-the-decade).`,
      },
    ],
  },

  "game:guess-the-decade": {
    label: "Brain · Trivia",
    h1: "Guess the *Decade* 📻",
    lead: "Three pop-culture clues. Pick the decade.",
    blocks: [
      {
        title: "A pop-culture decade quiz that respects your time",
        body: `Three clues, four decades, one right answer. Fashion, tech, film, music — a quick nostalgia hit that gets harder the closer to the present it gets.

Love trivia? Try [Two Truths and a Lie](/games/two-truths-and-a-lie) or [Emoji Movie Decoder](/games/emoji-movie-decoder).`,
      },
    ],
  },

  "game:hot-take-roulette": {
    label: "Party · 30 seconds",
    h1: "Hot Take *Roulette* 🌶️",
    lead: "Random spicy opinions, one at a time. Tap how you feel. See if the world agrees.",
    blocks: [
      {
        title: "Why we built a hot take generator",
        body: `The internet runs on opinions. Hot Take Roulette is the quickest possible version of that loop — one tap, one spicy statement, one number telling you whether you're with the crowd or wildly off-grid. Great for ice-breakers, road trips, or when a meeting cancels.

For more chaos in two-button form, try [Would You Rather Infinite](/games/would-you-rather) or test your radar in [Red Flag or Green Flag](/games/red-flag-green-flag).`,
      },
    ],
  },

  "game:kiss-marry-kill": {
    label: "Party · Snap decisions",
    h1: "Kiss, Marry, *Kill* 💋",
    lead: "Three things. Three roles. No skipping.",
    blocks: [
      {
        title: "How the kiss marry kill game works",
        body: `You get three options and three roles: kiss, marry, kill. Every option must get exactly one role, so there's no dodging the awkward one. Our version uses everyday things — chores, snacks, weather, commutes — which somehow makes the arguments longer, not shorter.`,
      },
      {
        title: "Play solo or with friends",
        body: `Alone it's a fast decision drill. In a group, everyone locks in an answer before you reveal — then defend your choices.

Also try [Would You Rather](/games/would-you-rather) and [Red Flag or Green Flag](/games/red-flag-green-flag).`,
      },
    ],
  },

  "game:most-likely-to": {
    label: "Party · Group game",
    h1: "Most *Likely To* 👉",
    lead: "Read the prompt, everyone points at once.",
    blocks: [
      {
        title: "How to play Most Likely To",
        body: `Gather two or more people around one screen. Read the prompt out loud, count to three, and everyone points at the person they think fits. Whoever gets the most fingers explains themselves. That's the whole game — and it's the reason it never stops being funny.`,
      },
      {
        title: "Works anywhere",
        body: `No cards, no app, no signup. Road trips, dinner tables, waiting rooms, video calls — just pass the phone and keep tapping.

Try [Paranoia Questions](/games/paranoia-questions) or [This or That](/games/this-or-that) next.`,
      },
    ],
  },

  "game:never-have-i-ever": {
    label: "Party · Group",
    h1: "Never Have I *Ever* 🖐️",
    lead: "Ten fingers up. Drop one when it's true. Last hand standing wins — or loses, depending on the round.",
    blocks: [
      {
        title: "Never Have I Ever, the online version",
        body: `The classic party game — with a spice dial. Start on Mild for family game night, jump to Unhinged when the group chat is unsupervised. No signup, no download, works on any browser.

For more group chaos, try [Truth or Chaos](/games/truth-or-chaos) or [Would You Rather Infinite](/games/would-you-rather).`,
      },
    ],
  },

  "game:paranoia-questions": {
    label: "Party · Pass & play",
    h1: "Paranoia *Questions* 👀",
    lead: "Whisper a question to the person next to you. They answer out loud with a name — but nobody else hears the question unless the coin flip says so.",
    blocks: [
      {
        title: "How to play the paranoia game",
        body: `One player whispers a question to the person on their right. That player says a name out loud — everyone hears the answer but not the question. Then flip the coin: heads, the question is read aloud; tails, it stays a secret forever. That gap between answer and question is where the paranoia lives.`,
      },
      {
        title: "Three heat levels",
        body: `Mild works for family game night, spicy suits a group of friends who overshare, and unhinged is for people who will still be arguing about it next week.

More prompt games: [Never Have I Ever](/games/never-have-i-ever) and [Truth or Chaos](/games/truth-or-chaos).`,
      },
    ],
  },

  "game:red-flag-green-flag": {
    label: "Party · swipe judge",
    h1: "Red Flag *or* Green Flag",
    lead: "10 behaviours. You decide: deal-breaker or keeper. See how your radar matches the crowd.",
    blocks: [
      {
        title: "A red-flag green-flag game that's actually fun",
        body: `Most "red flag" quizzes online are 40 questions about astrology. This one is 10 fast scenarios, covering dating, friendship, roommates and work — the four arenas where flags really show up. Try it solo, or pass the phone and watch a friend lose their mind over a salt-shaker preference.

Calibrated your radar? Try [Hot Take Roulette](/games/hot-take-roulette) next, or duel a friend with [Would You Rather Infinite](/games/would-you-rather).`,
      },
    ],
  },

  "game:this-or-that": {
    label: "Party",
    h1: "This or *That* 🅰️🅱️",
    lead: "Two options. One tap. Ride the majority streak.",
    blocks: [
      {
        title: "This or That, the fastest version",
        body: `This or That is the perfect ice-breaker: no rules, no setup, no losers. We give you two things and you tap the one you'd pick. The score shows how everyone else split — sometimes you're with the crowd, sometimes you're wildly alone.

If you love this, try [Would You Rather Infinite](/games/would-you-rather) for harder dilemmas, or [Hot Take Roulette](/games/hot-take-roulette) for spicier ones.`,
      },
    ],
  },

  "game:truth-or-chaos": {
    label: "Multiplayer · pass & play",
    h1: "Truth or *Chaos*",
    lead: "Pass the phone. Pick truth or dare. Pick your chaos level.",
    blocks: [
      {
        title: "An online truth or dare that doesn't suck",
        body: `Most online truth-or-dare generators are either way too tame ("what's your favourite colour?") or instantly cross the line. Truth or Chaos splits the difference with three explicit chaos levels — **mild**, **spicy**, and **unhinged** — so you can pick the energy of the room before you start.

It's designed for pass-and-play: one phone, a circle of friends, and a "Pass phone" button so nobody has to type. Pair it with [Would You Rather Infinite](/games/would-you-rather) for full chaotic-evening mode, or wind the night down with [AI Game Master](/games/ai-game-master).`,
      },
    ],
  },

  "game:two-truths-and-a-lie": {
    label: "Brain · Trivia",
    h1: "Two Truths and a *Lie* 🤥",
    lead: "One of these is a lie. Tap the fib to score.",
    blocks: [
      {
        title: "Two Truths and a Lie, trivia edition",
        body: `Two of the three statements are real. One is a common myth or made-up fact. Pick the lie, learn the truth, run the streak. It's a party classic reworked as a solo trivia game.

For more brain teasers try [Emoji Movie Decoder](/games/emoji-movie-decoder) or [Guess the Decade](/games/guess-the-decade).`,
      },
    ],
  },

  "game:vibe-check": {
    label: "Party · 1 min",
    h1: "Vibe *Check* ✨",
    lead: "Six questions. One verdict. Find out which extremely specific vibe you are.",
    blocks: [
      {
        title: "What kind of vibe quiz is this?",
        body: `Not a personality test. Not based on astrology. Just six fast questions designed to land you in one of six extremely specific archetypes — cottagecore oracle, feral gremlin, main character, quiet oracle, soft launch, or pure chaos agent. Share the result, get into a fight about it with your friends, retake.

Want more party fuel? Try [Truth or Chaos](/games/truth-or-chaos) or run a round of [Hot Take Roulette](/games/hot-take-roulette).`,
      },
    ],
  },
};
