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

// ============ New games ============

export interface ThisOrThat {
  a: string;
  b: string;
  // % who pick A
  aPct: number;
  category: "Food" | "Life" | "Vibes" | "Chaos";
}

export const THIS_OR_THAT: ThisOrThat[] = [
  { a: "Pizza forever", b: "Tacos forever", aPct: 58, category: "Food" },
  { a: "Beach day", b: "Mountain hike", aPct: 62, category: "Life" },
  { a: "Read the book", b: "Watch the movie", aPct: 47, category: "Vibes" },
  { a: "Never use TikTok", b: "Never use Instagram", aPct: 41, category: "Life" },
  { a: "Coffee", b: "Tea", aPct: 66, category: "Food" },
  { a: "Cats", b: "Dogs", aPct: 39, category: "Vibes" },
  { a: "Own a private jet, no friends", b: "Broke with 6 best friends", aPct: 28, category: "Chaos" },
  { a: "Always be 10 minutes early", b: "Always be 10 minutes late", aPct: 82, category: "Life" },
  { a: "Summer forever", b: "Winter forever", aPct: 61, category: "Vibes" },
  { a: "Text", b: "Call", aPct: 79, category: "Life" },
  { a: "Sweet", b: "Savoury", aPct: 44, category: "Food" },
  { a: "iPhone", b: "Android", aPct: 57, category: "Life" },
  { a: "City apartment", b: "Cabin in the woods", aPct: 52, category: "Vibes" },
  { a: "Read minds", b: "Be invisible", aPct: 43, category: "Chaos" },
  { a: "Movie theatre", b: "Home streaming", aPct: 31, category: "Vibes" },
  { a: "Fly", b: "Teleport", aPct: 24, category: "Chaos" },
  { a: "Truth", b: "Dare", aPct: 63, category: "Vibes" },
  { a: "Karaoke solo", b: "Public speech", aPct: 55, category: "Chaos" },
  { a: "Cheese pizza", b: "Pepperoni", aPct: 34, category: "Food" },
  { a: "Live 200 years, mid life", b: "Live 60 years, best life", aPct: 37, category: "Chaos" },
  { a: "Cook every meal", b: "Order every meal", aPct: 71, category: "Life" },
  { a: "Wake at 5am", b: "Sleep til noon", aPct: 46, category: "Life" },
  { a: "Books", b: "Podcasts", aPct: 58, category: "Vibes" },
  { a: "Emoji only texts", b: "No emojis ever", aPct: 41, category: "Chaos" },
  { a: "Perfect memory", b: "Perfect sleep", aPct: 33, category: "Chaos" },
];

export interface NHIEPrompt {
  text: string;
  spice: 1 | 2 | 3; // 1 mild, 2 spicy, 3 unhinged
}

export const NHIE_PROMPTS: NHIEPrompt[] = [
  { text: "Never have I ever fallen asleep in a meeting.", spice: 1 },
  { text: "Never have I ever eaten cereal for dinner.", spice: 1 },
  { text: "Never have I ever ghosted a group chat.", spice: 1 },
  { text: "Never have I ever pretended to have read a book.", spice: 1 },
  { text: "Never have I ever cried at a Pixar movie.", spice: 1 },
  { text: "Never have I ever waved back at someone not waving at me.", spice: 1 },
  { text: "Never have I ever pretended my phone was dead.", spice: 1 },
  { text: "Never have I ever lied about my age.", spice: 2 },
  { text: "Never have I ever stalked an ex on socials in the last month.", spice: 2 },
  { text: "Never have I ever screenshotted a DM to a friend.", spice: 2 },
  { text: "Never have I ever ordered food for one person but eaten like four.", spice: 2 },
  { text: "Never have I ever texted the wrong person something spicy.", spice: 2 },
  { text: "Never have I ever fake-liked a gift on camera.", spice: 2 },
  { text: "Never have I ever hidden something from my roommate.", spice: 2 },
  { text: "Never have I ever told a first date I was 'in tech'.", spice: 2 },
  { text: "Never have I ever taken credit for someone else's idea at work.", spice: 3 },
  { text: "Never have I ever kissed someone in this room.", spice: 3 },
  { text: "Never have I ever lied on a job application.", spice: 3 },
  { text: "Never have I ever ended a relationship over text.", spice: 3 },
  { text: "Never have I ever pretended to be sick to skip plans I RSVPed to.", spice: 3 },
  { text: "Never have I ever regifted a wedding present.", spice: 3 },
  { text: "Never have I ever kept the change when a cashier gave me too much.", spice: 3 },
];

export interface TTALSet {
  statements: [string, string, string];
  lieIndex: 0 | 1 | 2;
  hint?: string;
}

export const TTAL_SETS: TTALSet[] = [
  {
    statements: [
      "Honey never spoils — 3000-year-old jars are still edible.",
      "Octopuses have three hearts and blue blood.",
      "Goldfish have a 3-second memory.",
    ],
    lieIndex: 2,
    hint: "Goldfish actually remember things for months.",
  },
  {
    statements: [
      "Bananas are berries, but strawberries aren't.",
      "A group of flamingos is called a 'flamboyance'.",
      "Humans and giraffes have a different number of neck vertebrae.",
    ],
    lieIndex: 2,
    hint: "Both have 7 vertebrae — giraffes' are just huge.",
  },
  {
    statements: [
      "The shortest war in history lasted 38 minutes.",
      "Napoleon was actually of average height for his era.",
      "The Great Wall of China is visible from the moon with the naked eye.",
    ],
    lieIndex: 2,
    hint: "It's not — astronauts have confirmed this.",
  },
  {
    statements: [
      "There are more possible chess games than atoms in the observable universe.",
      "Sharks existed before trees.",
      "You lose most of your body heat through your head.",
    ],
    lieIndex: 2,
  },
  {
    statements: [
      "Cows have best friends and get stressed when apart.",
      "You swallow 8 spiders a year in your sleep.",
      "A cloud can weigh more than a million pounds.",
    ],
    lieIndex: 1,
    hint: "The spider myth is completely made up.",
  },
  {
    statements: [
      "Wombats poop cubes.",
      "The unicorn is Scotland's national animal.",
      "Bulls charge because they hate the colour red.",
    ],
    lieIndex: 2,
    hint: "Bulls are colour-blind to red — they react to movement.",
  },
  {
    statements: [
      "Water can boil and freeze at the same time (triple point).",
      "The inventor of the frisbee was turned into one after death.",
      "Humans share 99% of their DNA with bananas.",
    ],
    lieIndex: 2,
    hint: "It's about 50–60%.",
  },
  {
    statements: [
      "Hot water freezes faster than cold water under some conditions (Mpemba effect).",
      "Sound travels faster in water than in air.",
      "The Eiffel Tower gets shorter in the winter.",
    ],
    lieIndex: 2,
    hint: "It grows taller in summer — metal expands with heat.",
  },
  {
    statements: [
      "There's a species of jellyfish that is biologically immortal.",
      "Slugs have four noses.",
      "Owls can rotate their heads a full 360 degrees.",
    ],
    lieIndex: 2,
    hint: "It's about 270°.",
  },
  {
    statements: [
      "Venus is the hottest planet in our solar system.",
      "A day on Venus is longer than its year.",
      "Mercury is the hottest planet because it's closest to the Sun.",
    ],
    lieIndex: 2,
  },
];

export interface DecadeClue {
  clues: [string, string, string];
  decade: "1950s" | "1960s" | "1970s" | "1980s" | "1990s" | "2000s" | "2010s";
}

export const DECADE_CLUES: DecadeClue[] = [
  { clues: ["Poodle skirts.", "Elvis on Ed Sullivan.", "First McDonald's franchise opens."], decade: "1950s" },
  { clues: ["Moon landing.", "Woodstock.", "Beatles on tour."], decade: "1960s" },
  { clues: ["Disco balls.", "First Star Wars film.", "Punk rock hits the UK."], decade: "1970s" },
  { clues: ["Walkmans everywhere.", "MTV launches.", "Reagan is president."], decade: "1980s" },
  { clues: ["Dial-up modems.", "Friends premieres.", "Furbies are a menace."], decade: "1990s" },
  { clues: ["Low-rise jeans.", "iPod ads with silhouettes.", "MySpace top 8."], decade: "2000s" },
  { clues: ["Instagram launches.", "The Dab.", "'Damn Daniel' goes viral."], decade: "2010s" },
];
