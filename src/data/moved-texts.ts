// Text that changed when game types and articles got their own addresses (January 2027): the
// keyword each game type goes for, and what was worth keeping from the pages that were merged.
// Applied by moved-text.ts to rows last saved before that day. Links in these texts are already
// the new ones.

const list = (items: string[]) => items.map((i) => `- ${i}`).join("\n");

/** [saved text, new text]. The first may be part of a longer text. */
export const TEXT_EDITS: [string, string][] = [
  // /party-games: adult party games
  [
    "Online Party Games: Free Question Games | OMG Games",
    "Adult Party Games Online: Free to Play | OMG Games",
  ],
  [
    "Free online party games for groups: would you rather",
    "Free adult party games to play online: would you rather",
  ],
  [
    "Online party games are question and dare games you play together from one phone or a shared screen.",
    "Online party games for adults are question and dare games you play together from one phone or a shared screen.",
  ],
  [
    "For a party on a video call, follow our [virtual game night plan](/blog/how-to-host-online-party-games).",
    `Is the party on a video call? Our [virtual game night plan](/blog/how-to-host-online-party-games) gives you a one-hour running order.

### A game for every size of party

${list([
  "**Three to five people:** [Truth or Chaos](/games/truth-or-chaos) or [Paranoia](/games/paranoia-questions), where everybody gets a turn quickly.",
  "**Six to ten:** [Most Likely To](/games/most-likely-to) and [Never Have I Ever](/games/never-have-i-ever) keep the whole room involved.",
  "**More than ten:** play in teams and choose a quiz such as [Guess the Decade](/games/guess-the-decade).",
])}

Agree at the start that anyone may skip a question.`,
  ],
  // /brain-games: fun brain games
  [
    "Brain Games for Adults: Free Quick Brain Breaks | OMG Games",
    "Fun Brain Games for Adults: Free & Quick | OMG Games",
  ],
  ["Free brain games for adults that take", "Free, fun brain games for adults that take"],
  [
    "Brain games for adults are short puzzles that train memory",
    "Fun brain games for adults are short puzzles that train memory",
  ],
  // /personality-quizzes: personality quiz online
  [
    "Fun Personality Quizzes: Free & Quick | OMG Games",
    "Personality Quiz Online: Free, Fun & Quick | OMG Games",
  ],
  [
    "Take fun personality quizzes online for free: find your vibe",
    "Take a fun personality quiz online for free: find your vibe",
  ],
  [
    "Fun personality quizzes are short, light-hearted quizzes that sort your answers into a result or give you opinions to compare with friends.",
    "A fun personality quiz online is short and light-hearted: it sorts your answers into a result or gives you opinions to compare with friends.",
  ],
  ["On OMG Games they take one to two minutes", "Ours take one to two minutes"],
  // /games-to-play-by-yourself
  [
    "Games to Play Alone When Bored: Free Solo Games | OMG Games",
    "Games to Play by Yourself: Free Solo Games | OMG Games",
  ],
  [
    "Free games to play alone when you are bored: word puzzles",
    "Free games to play by yourself when you are bored: word puzzles",
  ],
  ["What are games to play alone when bored?", "What are good games to play by yourself?"],
  [
    "The best games to play alone when bored are short, self-contained and need no setup.",
    "The best games to play by yourself are short, self-contained and need no setup.",
  ],
  // /games/would-you-rather takes in "the best would you rather questions"
  [
    "Weird questions are just strange. Work questions are safe for the office.",
    `Weird questions are just strange. Work questions suit the office.

### Questions for family and mixed ages

${list([
  "Would you rather live in a tree house or on a boat?",
  "Would you rather be able to fly slowly or run very fast?",
  "Would you rather have breakfast for every meal or dessert once a year?",
  "Would you rather meet your great-grandparents or your great-grandchildren?",
  "Would you rather know every language or play every instrument?",
])}

### Questions that make people think

${list([
  "Would you rather know how your story ends or be surprised?",
  "Would you rather be respected or be liked?",
  "Would you rather relive one year or skip one year?",
  "Would you rather always hear the truth or always be believed?",
  "Would you rather have more time or more money?",
])}`,
  ],
  [
    "- Never allow 'neither': no dodging.",
    `- Do not accept 'neither' as an answer.
- Writing your own? Keep both options short and concrete. If everybody picks the same side, make the other side a little better.`,
  ],
  // /blog/why-browser-games-are-back takes in the browser games hub and "games without downloading"
  [
    "If you want to learn more, read our guide to [playing games without downloading](/blog/why-browser-games-are-back).",
    `Your daily streak and best results stay on your device and disappear if you clear your browsing data.

Be careful with any "no download" page that asks you to install a file, allow notifications or enter a card number. A browser game needs none of those.

## How to choose a browser game

${list([
  "**How long do you have?** With a minute, play a reaction test. With five, choose from our [5-minute games](/blog/quick-5-minute-games).",
  "**Who is with you?** Word and memory games suit one person. Question games suit a couple or a group.",
  "**Are you on a phone?** Pick games with large buttons and little typing, like these [mobile browser games](/blog/best-mobile-browser-games).",
])}`,
  ],
  [
    "You can find more in our [free browser games hub](/blog/why-browser-games-are-back).",
    "You can play games without downloading anything here: see [all 17 free browser games](/games).",
  ],
  // /blog/ai-entertainment-future takes in the AI games hub
  [
    "Longer stories can lose track of details, which is one of the current limits of the technology.",
    `Longer stories tend to lose the thread, which is one of the current limits of the technology.

## Your first AI story in five minutes

Choose a character and a place you would enjoy, such as a retired detective in a seaside town. Ask the AI to describe the first scene in under 100 words and then to wait for your move. After a few turns, tell it to bring the story to an end.`,
  ],
  // /blog
  [
    "[hosting online party games](/party-games)",
    "[hosting a virtual game night](/blog/how-to-host-online-party-games)",
  ],
];

/** Whole fields of game types: search phrases and main headings. */
export const CATEGORY_EDITS: Record<string, string> = {
  "online party games": "adult party games",
  "quick trivia games": "trivia games online",
  "brain games for adults": "fun brain games",
  "Brain games for adults": "Fun brain games for adults",
  "fun personality quizzes": "personality quiz online",
  "Fun personality quizzes": "Take a fun personality quiz online",
  "What are fun personality quizzes?": "What is a fun personality quiz?",
  "games to play alone when bored": "games to play by yourself",
  "Games to play alone when bored": "Games to play by yourself when bored",
};
