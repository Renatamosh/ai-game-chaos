// Data for the 4 newer games. Kept separate so the original games.ts stays lean.

export interface FlagItem {
  text: string;
  // truth = green flag, false = red flag (community-consensus answer used as "correct")
  green: boolean;
  category: "Dating" | "Friendship" | "Roommate" | "Work";
}

export const FLAG_ITEMS: FlagItem[] = [
  { text: "Texts back within 4 hours, every time.", green: true, category: "Dating" },
  { text: "Refers to all their exes as 'crazy'.", green: false, category: "Dating" },
  { text: "Splits the bill without making it weird.", green: true, category: "Dating" },
  { text: "Asks 'wyd' at 11:47pm and nothing else.", green: false, category: "Dating" },
  { text: "Has a 5-year plan and a library card.", green: true, category: "Dating" },
  { text: "Won't tell you their last name on date three.", green: false, category: "Dating" },
  { text: "Remembers the small thing you mentioned weeks ago.", green: true, category: "Friendship" },
  { text: "Only calls when they need something.", green: false, category: "Friendship" },
  { text: "Sends memes that are scarily specific to you.", green: true, category: "Friendship" },
  { text: "Air-quotes 'just kidding' after every insult.", green: false, category: "Friendship" },
  { text: "Labels their shelf in the fridge.", green: true, category: "Roommate" },
  { text: "Hosts loud calls in the shared kitchen at 7am.", green: false, category: "Roommate" },
  { text: "Always replaces the toilet paper roll.", green: true, category: "Roommate" },
  { text: "Has 'a guy' for the cockroach situation.", green: false, category: "Roommate" },
  { text: "Replies to Slack DMs in full sentences.", green: true, category: "Work" },
  { text: "Sends 'as per my last email' twice a week.", green: false, category: "Work" },
  { text: "Schedules a meeting that could be an email.", green: false, category: "Work" },
  { text: "Cancels meetings when there's no agenda.", green: true, category: "Work" },
];

export interface HotTake {
  text: string;
  // baseline % of people who agree (for fake "global" split)
  baselineAgree: number;
}

export const HOT_TAKES: HotTake[] = [
  { text: "Cereal is a soup.", baselineAgree: 38 },
  { text: "Pineapple absolutely belongs on pizza.", baselineAgree: 47 },
  { text: "Texting 'k' is a hostile act.", baselineAgree: 71 },
  { text: "Movie theatres should ban texting with a fine.", baselineAgree: 64 },
  { text: "Audiobooks count as reading.", baselineAgree: 58 },
  { text: "Sandals with socks slap, actually.", baselineAgree: 22 },
  { text: "If you're 10 minutes late with no text, you're rude.", baselineAgree: 78 },
  { text: "Top Gun: Maverick was better than the original.", baselineAgree: 53 },
  { text: "Group FaceTime is the worst invention of the decade.", baselineAgree: 41 },
  { text: "Wedding speeches should have a 90-second hard cap.", baselineAgree: 69 },
  { text: "All-caps texting is fine and you all need to relax.", baselineAgree: 29 },
  { text: "Brunch is overrated and we should let it die.", baselineAgree: 34 },
  { text: "Voice notes over two minutes are a war crime.", baselineAgree: 67 },
  { text: "Airpods at dinner = you're done with the meal.", baselineAgree: 73 },
  { text: "Mint chocolate chip tastes like toothpaste — that's the point.", baselineAgree: 44 },
  { text: "Open floor plans were a 20-year mistake.", baselineAgree: 51 },
  { text: "The Office US peaked in season 4.", baselineAgree: 55 },
  { text: "Mondays don't actually deserve the hate.", baselineAgree: 32 },
];

export interface EmojiPuzzle {
  emoji: string;
  answer: string;
  options: string[]; // includes answer; we'll shuffle at render
}

export const EMOJI_PUZZLES: EmojiPuzzle[] = [
  { emoji: "🦁👑", answer: "The Lion King", options: ["The Lion King", "Madagascar", "Tarzan", "Mufasa Returns"] },
  { emoji: "🕷️👨", answer: "Spider-Man", options: ["Spider-Man", "Ant-Man", "Venom", "Black Widow"] },
  { emoji: "❄️⛄👸", answer: "Frozen", options: ["Frozen", "Tangled", "Brave", "Cinderella"] },
  { emoji: "🚢💔🧊", answer: "Titanic", options: ["Titanic", "The Perfect Storm", "Pirates of the Caribbean", "Life of Pi"] },
  { emoji: "👽📞🏠", answer: "E.T.", options: ["E.T.", "Arrival", "Signs", "Contact"] },
  { emoji: "🧙‍♂️💍🌋", answer: "The Lord of the Rings", options: ["The Lord of the Rings", "Harry Potter", "Eragon", "The Hobbit"] },
  { emoji: "🐟👨🌊", answer: "Finding Nemo", options: ["Finding Nemo", "The Little Mermaid", "Shark Tale", "Moana"] },
  { emoji: "🦖🏝️", answer: "Jurassic Park", options: ["Jurassic Park", "King Kong", "Godzilla", "Cast Away"] },
  { emoji: "🤡🎈🚪", answer: "It", options: ["It", "The Conjuring", "Get Out", "Hereditary"] },
  { emoji: "💊🐰🕶️", answer: "The Matrix", options: ["The Matrix", "Inception", "Tron", "Donnie Darko"] },
  { emoji: "🏠🎈👴", answer: "Up", options: ["Up", "Wall-E", "Coco", "Toy Story"] },
  { emoji: "🃏🤡🌃", answer: "Joker", options: ["Joker", "Batman", "Watchmen", "V for Vendetta"] },
];

export interface VibeQuestion {
  q: string;
  options: { label: string; tags: string[] }[];
}

export const VIBE_QUESTIONS: VibeQuestion[] = [
  {
    q: "It's 11pm on a Tuesday. You are…",
    options: [
      { label: "Reorganising my spice rack", tags: ["cottagecore", "soft"] },
      { label: "On my 4th tab of conspiracy YouTube", tags: ["gremlin", "chaos"] },
      { label: "Out, somewhere loud", tags: ["main", "chaos"] },
      { label: "Reading something pretentious", tags: ["oracle", "soft"] },
    ],
  },
  {
    q: "Pick a beverage:",
    options: [
      { label: "Matcha, oat milk", tags: ["cottagecore", "main"] },
      { label: "Gas-station energy drink", tags: ["gremlin", "chaos"] },
      { label: "Negroni, no ice", tags: ["oracle", "main"] },
      { label: "Tap water, in a chipped mug", tags: ["gremlin", "soft"] },
    ],
  },
  {
    q: "Your phone wallpaper is:",
    options: [
      { label: "A photo I took of a leaf", tags: ["cottagecore", "soft"] },
      { label: "A blurry meme from 2019", tags: ["gremlin", "chaos"] },
      { label: "My own face, looking incredible", tags: ["main"] },
      { label: "Default, I don't think about it", tags: ["oracle"] },
    ],
  },
  {
    q: "Group chat energy:",
    options: [
      { label: "Wholesome check-ins, voice notes", tags: ["soft", "cottagecore"] },
      { label: "Unhinged 3am messages", tags: ["gremlin", "chaos"] },
      { label: "I'm the planner. I AM the chat.", tags: ["main"] },
      { label: "Mostly lurking, occasionally devastating", tags: ["oracle"] },
    ],
  },
  {
    q: "Your ideal Sunday:",
    options: [
      { label: "Farmer's market, then baking", tags: ["cottagecore"] },
      { label: "Festival, lost shoes, no memory", tags: ["chaos", "main"] },
      { label: "Reading in a window, ignoring texts", tags: ["oracle", "soft"] },
      { label: "Doomscrolling in bed til 4pm", tags: ["gremlin"] },
    ],
  },
  {
    q: "Choose a haunting:",
    options: [
      { label: "A polite Victorian ghost", tags: ["oracle", "soft"] },
      { label: "The vibe of an empty IKEA", tags: ["gremlin"] },
      { label: "Sentient moss growing on the porch", tags: ["cottagecore"] },
      { label: "A spotlight that follows me", tags: ["main", "chaos"] },
    ],
  },
];

export const VIBES: Record<string, { name: string; emoji: string; blurb: string }> = {
  cottagecore: {
    name: "Cottagecore Oracle",
    emoji: "🌿",
    blurb: "You're 30% sourdough starter, 70% main character of a slow indie film. You give us peace.",
  },
  gremlin: {
    name: "Feral Gremlin",
    emoji: "👹",
    blurb: "You operate on chaos, snack crumbs, and 4am thoughts. We respect it. We fear it.",
  },
  main: {
    name: "Main Character",
    emoji: "🌟",
    blurb: "Wherever you walk, a soundtrack starts. The plot revolves around you. You know this.",
  },
  oracle: {
    name: "Quiet Oracle",
    emoji: "🔮",
    blurb: "You barely speak but when you do, the group chat goes silent. Devastating perception.",
  },
  soft: {
    name: "Soft Launch",
    emoji: "🍵",
    blurb: "Pure heart, soft edges. You're the friend everyone calls when something goes wrong.",
  },
  chaos: {
    name: "Pure Chaos Agent",
    emoji: "💥",
    blurb: "You started 4 group chats today. Two are already drama. We love watching.",
  },
};
