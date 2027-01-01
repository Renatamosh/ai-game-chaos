// Content banks for the low-competition SEO game batch.

export interface ParanoiaQuestion {
  text: string;
  level: "mild" | "spicy" | "unhinged";
}
export interface KmkRound {
  items: [string, string, string];
  theme: string;
}
export interface LyricRound {
  line: string;
  answer: string;
  options: [string, string, string];
  song: string;
}

export const PARANOIA_QUESTIONS: ParanoiaQuestion[] = [
  {
    text: "Who is most likely to become internet famous for something embarrassing?",
    level: "mild",
  },
  { text: "Who would survive the longest without their phone?", level: "mild" },
  { text: "Who gives the worst advice with the most confidence?", level: "mild" },
  { text: "Who is secretly the funniest person here?", level: "mild" },
  { text: "Who would forget your birthday two years in a row?", level: "mild" },
  { text: "Who has the messiest bedroom right now?", level: "mild" },
  { text: "Who is most likely to cry at a car advert?", level: "mild" },
  { text: "Who would win a staring contest with a cat?", level: "mild" },
  { text: "Who is the worst driver in this room?", level: "spicy" },
  { text: "Who would ghost someone after three perfect dates?", level: "spicy" },
  { text: "Who has the most unhinged search history?", level: "spicy" },
  { text: "Who would start drama in a group chat and then leave it?", level: "spicy" },
  { text: "Who is most likely to text their ex tonight?", level: "spicy" },
  { text: "Who lies the most about how much they work out?", level: "spicy" },
  { text: "Who would sell everyone out first in a reality show?", level: "spicy" },
  { text: "Who has the worst taste in people they date?", level: "spicy" },
  { text: "Who is most likely to fake an emergency to leave a party?", level: "unhinged" },
  { text: "Who would survive one week as a criminal mastermind?", level: "unhinged" },
  { text: "Who has done something they'd never admit in this room?", level: "unhinged" },
  { text: "Who would fall for an obvious online scam?", level: "unhinged" },
  { text: "Who is most likely to get married on a dare?", level: "unhinged" },
  { text: "Who would read everyone else's messages if they got the chance?", level: "unhinged" },
  { text: "Who here would be the best at keeping a secret?", level: "mild" },
  { text: "Who would win a cooking competition?", level: "mild" },
  { text: "Who has the best laugh?", level: "mild" },
  { text: "Who would be first to volunteer on a game show?", level: "mild" },
  { text: "Who is most likely to forget this whole conversation?", level: "spicy" },
  { text: "Who here would you call in an emergency?", level: "spicy" },
  { text: "Who would you trust with your phone unlocked?", level: "spicy" },
  { text: "Who here gives the worst advice?", level: "unhinged" },
  { text: "Who would you least want to be stuck in a lift with?", level: "unhinged" },
  { text: "Who is secretly the most competitive?", level: "unhinged" },
];

export const KMK_ROUNDS: KmkRound[] = [
  { theme: "Breakfast", items: ["Pancakes", "Cold pizza", "A protein shake"] },
  { theme: "Chores", items: ["Laundry", "Dishes", "Taking out the bins"] },
  { theme: "Transport", items: ["The bus", "A shared e-scooter", "Walking in the rain"] },
  { theme: "Apps", items: ["Group chats", "Email", "Video calls"] },
  { theme: "Weather", items: ["Heatwave", "Endless drizzle", "Surprise snow"] },
  { theme: "Jobs", items: ["Night shift", "Open-plan office", "Endless meetings"] },
  { theme: "Holidays", items: ["Camping", "Cruise ship", "Airport layover"] },
  { theme: "Pets", items: ["A loud parrot", "A dramatic cat", "A giant dog"] },
  { theme: "Snacks", items: ["Stale crisps", "Warm soda", "Mystery leftovers"] },
  { theme: "Music", items: ["Elevator jazz", "One song on repeat", "Total silence"] },
  { theme: "Internet", items: ["Autoplay ads", "Cookie banners", "Buffering videos"] },
  { theme: "Social", items: ["Small talk", "Public speaking", "Awkward hugs"] },
  { theme: "Cartoons", items: ["SpongeBob", "Scooby-Doo", "Peppa Pig"] },
  { theme: "Desserts", items: ["Cheesecake", "Trifle", "Tiramisu"] },
  { theme: "Holidays", items: ["Beach", "Ski trip", "City break"] },
  { theme: "Board games", items: ["Monopoly", "Scrabble", "Cluedo"] },
  { theme: "Office life", items: ["Stand-up meetings", "Reply-all emails", "Hot desking"] },
  { theme: "Seasons", items: ["Spring", "Summer", "Autumn"] },
  { theme: "Drinks", items: ["Coffee", "Tea", "Hot chocolate"] },
  { theme: "Fairy tales", items: ["Cinderella", "Shrek", "Rapunzel"] },
];

export const LYRIC_ROUNDS: LyricRound[] = [
  {
    line: "Twinkle twinkle little ___",
    answer: "star",
    options: ["star", "cloud", "moon"],
    song: "Twinkle Twinkle Little Star",
  },
  {
    line: "Happy birthday to ___",
    answer: "you",
    options: ["you", "me", "us"],
    song: "Happy Birthday",
  },
  {
    line: "Old MacDonald had a ___",
    answer: "farm",
    options: ["farm", "barn", "goat"],
    song: "Old MacDonald Had a Farm",
  },
  {
    line: "Row, row, row your ___",
    answer: "boat",
    options: ["boat", "raft", "canoe"],
    song: "Row Your Boat",
  },
  {
    line: "The wheels on the bus go round and ___",
    answer: "round",
    options: ["round", "down", "home"],
    song: "The Wheels on the Bus",
  },
  {
    line: "Head, shoulders, knees and ___",
    answer: "toes",
    options: ["toes", "nose", "hips"],
    song: "Head, Shoulders, Knees and Toes",
  },
  {
    line: "Mary had a little ___",
    answer: "lamb",
    options: ["lamb", "cat", "farm"],
    song: "Mary Had a Little Lamb",
  },
  {
    line: "If you're happy and you know it, clap your ___",
    answer: "hands",
    options: ["hands", "feet", "knees"],
    song: "If You're Happy and You Know It",
  },
  {
    line: "Rain, rain, go ___",
    answer: "away",
    options: ["away", "home", "north"],
    song: "Rain Rain Go Away",
  },
  {
    line: "For he's a jolly good ___",
    answer: "fellow",
    options: ["fellow", "captain", "neighbour"],
    song: "For He's a Jolly Good Fellow",
  },
  {
    line: "London bridge is falling ___",
    answer: "down",
    options: ["down", "over", "apart"],
    song: "London Bridge Is Falling Down",
  },
  {
    line: "Take me out to the ball ___",
    answer: "game",
    options: ["game", "park", "field"],
    song: "Take Me Out to the Ball Game",
  },
];

export const MOST_LIKELY_TO: string[] = [
  "become a millionaire from something ridiculous",
  "get lost in their own neighbourhood",
  "adopt seven cats within a year",
  "start a podcast nobody asked for",
  "reply to a text three weeks later",
  "cry laughing at their own joke",
  "move abroad on a whim",
  "get banned from a group chat",
  "survive a zombie apocalypse",
  "accidentally join a cult",
  "become a reality TV villain",
  "fall asleep at their own party",
  "argue with a customer service bot for an hour",
  "wear the same hoodie for a decade",
  "become weirdly famous on the internet",
  "forget their own anniversary",
  "learn a language just to flex",
  "get a truly regrettable tattoo",
  "eat the same lunch every day for a year",
  "win an award for something unserious",
  "reply to an email from three months ago",
  "bring snacks to every meeting",
  "win a pub quiz on their own",
  "forget their own birthday",
  "adopt five pets in one year",
  "become a famous chef",
  "talk their way out of a parking ticket",
  "cry at an advert",
  "start a band",
  "run a marathon without training",
  "know the gossip first",
  "live abroad one day",
  "get stuck in a lift",
  "accidentally reply-all",
  "plan the perfect surprise party",
  "survive on a desert island",
  "laugh at the wrong moment",
  "become a teacher",
  "write a bestselling novel",
  "be late to their own wedding",
];
