export type DilemmaCategory = "funny" | "extreme" | "moral" | "weird";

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
  { a: "Never use the internet again", b: "Never travel more than 100km from home", category: "extreme" },
  { a: "Be stuck in 2009 forever", b: "Skip straight to age 70", category: "extreme" },
  { a: "Have fingers as long as your legs", b: "Legs as long as your fingers", category: "weird" },
  { a: "Speak fluent dolphin", b: "Read every dog's mind", category: "weird" },
  { a: "Smell colors", b: "Hear textures", category: "weird" },
  { a: "Replace your blood with honey", b: "Replace your bones with rubber", category: "weird" },
  { a: "Have to sing every sentence", b: "Have to dance after every sentence", category: "funny" },
  { a: "Auto-translate every text into Comic Sans", b: "Auto-translate every email into pirate-speak", category: "funny" },
  { a: "Save 5 strangers", b: "Save 1 person you love", category: "moral" },
  { a: "Tell only the truth, always", b: "Never speak again", category: "moral" },
  { a: "Fight your way out of a haunted house", b: "Spend one night in a real one, alone", category: "extreme" },
];
