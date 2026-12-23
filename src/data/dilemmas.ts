export type DilemmaCategory = "funny" | "extreme" | "moral" | "weird" | "work";

export interface Dilemma {
  a: string;
  b: string;
  category: DilemmaCategory;
}

export const DILEMMAS: Dilemma[] = [
  { a: "Sneeze glitter for life", b: "Cry maple syrup when sad", category: "funny" },
  { a: "Always speak in rhymes", b: "Always whisper", category: "funny" },
  { a: "Have hiccups forever", b: "Feel like you need to sneeze, forever", category: "funny" },
  { a: "Fight 100 duck-sized horses", b: "Fight 1 horse-sized duck", category: "funny" },
  { a: "Live without music", b: "Live without movies", category: "moral" },
  { a: "Know how you die", b: "Know when you die", category: "moral" },
  { a: "Read minds", b: "Be invisible at will", category: "moral" },
  { a: "Be famous and broke", b: "Rich and unknown", category: "moral" },
  { a: "Lose all your photos", b: "Lose all your contacts", category: "extreme" },
  {
    a: "Never use the internet again",
    b: "Never travel more than 100km from home",
    category: "extreme",
  },
  { a: "Be stuck in 2009 forever", b: "Skip straight to age 70", category: "extreme" },
  { a: "Have fingers as long as your legs", b: "Legs as long as your fingers", category: "weird" },
  { a: "Speak fluent dolphin", b: "Read every dog's mind", category: "weird" },
  { a: "Smell colors", b: "Hear textures", category: "weird" },
  { a: "Replace your blood with honey", b: "Replace your bones with rubber", category: "weird" },
  { a: "Have to sing every sentence", b: "Have to dance after every sentence", category: "funny" },
  {
    a: "Auto-translate every text into Comic Sans",
    b: "Auto-translate every email into pirate-speak",
    category: "funny",
  },
  { a: "Save 5 strangers", b: "Save 1 person you love", category: "moral" },
  { a: "Tell only the truth, always", b: "Never speak again", category: "moral" },
  {
    a: "Fight your way out of a haunted house",
    b: "Spend one night in a real one, alone",
    category: "extreme",
  },
  {
    a: "Have a pet dinosaur the size of a cat",
    b: "Have a cat the size of a dinosaur",
    category: "funny",
  },
  { a: "Only be able to whisper", b: "Only be able to shout", category: "funny" },
  {
    a: "Have a personal theme song that plays when you walk in",
    b: "Have a laugh track for everything you say",
    category: "funny",
  },
  {
    a: "Wear socks that are always slightly wet",
    b: "Have a pebble in your shoe forever",
    category: "funny",
  },
  { a: "Talk to animals", b: "Speak every human language", category: "funny" },
  { a: "Always tell the truth", b: "Always be believed", category: "moral" },
  {
    a: "Find a wallet with £500 and return it",
    b: "Keep it and never be found out",
    category: "moral",
  },
  {
    a: "Know what everyone thinks of you",
    b: "Never know what anyone thinks of you",
    category: "moral",
  },
  { a: "Save one close friend", b: "Save five strangers", category: "moral" },
  {
    a: "Get your dream job and be lonely",
    b: "Have an ordinary job surrounded by friends",
    category: "moral",
  },
  { a: "Live without music", b: "Live without films and TV", category: "extreme" },
  {
    a: "Never use the internet again",
    b: "Never travel more than 10 miles from home",
    category: "extreme",
  },
  { a: "Live in the Arctic", b: "Live in the desert", category: "extreme" },
  { a: "Give up coffee forever", b: "Give up chocolate forever", category: "extreme" },
  {
    a: "Be 10 minutes late to everything",
    b: "Be 30 minutes early to everything",
    category: "extreme",
  },
  {
    a: "Have fingers as long as your legs",
    b: "Have legs as long as your fingers",
    category: "weird",
  },
  {
    a: "Sneeze every time someone says your name",
    b: "Hiccup every time you hear a dog bark",
    category: "weird",
  },
  { a: "Have spaghetti for hair", b: "Sweat maple syrup", category: "weird" },
  { a: "Only eat food that is blue", b: "Only eat food that is cold", category: "weird" },
  {
    a: "Hear every thought of the person next to you",
    b: "Have them hear yours",
    category: "weird",
  },
  { a: "Have a four-day work week", b: "Work from anywhere in the world", category: "work" },
  { a: "Only drink coffee for a year", b: "Only drink tea for a year", category: "work" },
  { a: "Never attend another meeting", b: "Never write another email", category: "work" },
  { a: "Have a desk by the window", b: "Have the quietest desk in the office", category: "work" },
  {
    a: "Start work at 6am and finish at 2pm",
    b: "Start at 11am and finish at 7pm",
    category: "work",
  },
  { a: "Give a speech to 500 people", b: "Sit an exam you did not study for", category: "work" },
  {
    a: "Have every meeting be a walking meeting",
    b: "Never have another meeting at all",
    category: "work",
  },
  {
    a: "Get a free lunch every day",
    b: "Finish work an hour early every Friday",
    category: "work",
  },
  {
    a: "Present to the whole company once",
    b: "Write the weekly update for a year",
    category: "work",
  },
  {
    a: "Answer every email within a minute",
    b: "Only be allowed to answer emails on Mondays",
    category: "work",
  },
  { a: "Live a year without your phone", b: "Live a year without hot water", category: "extreme" },
  {
    a: "Have eyebrows that show your real mood",
    b: "Have a shadow that waves at strangers",
    category: "weird",
  },
];
