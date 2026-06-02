export type ChaosLevel = "mild" | "spicy" | "unhinged";

export const TRUTHS: Record<ChaosLevel, string[]> = {
  mild: [
    "What's the last lie you told?",
    "What's the most embarrassing song on your playlist?",
    "When did you last cry, and why?",
    "What's your most childish habit?",
    "What's a compliment you secretly love?",
  ],
  spicy: [
    "Who in this room would you swap lives with for a week?",
    "What's a secret you've never told your best friend?",
    "What's the pettiest grudge you still hold?",
    "Have you ever read someone's texts without permission?",
    "What's the worst thing you've Googled this month?",
  ],
  unhinged: [
    "Describe your last dream in full, no edits.",
    "Send the last meme you saved to the group chat — out loud.",
    "Confess the cringiest thing you did as a teenager.",
    "Who here would you trust with your phone unlocked, and why not the others?",
    "Tell us a story you've never told anyone in this room.",
  ],
};

export const DARES: Record<ChaosLevel, string[]> = {
  mild: [
    "Speak in an accent until your next turn.",
    "Take a selfie with the weirdest face you can make.",
    "Compliment the person on your left for 30 seconds straight.",
    "Do your best impression of someone in the room.",
    "Sing your last text message.",
  ],
  spicy: [
    "Let the group pick your next profile picture.",
    "Text the 5th person in your contacts a single emoji of the group's choice.",
    "Show the last 3 things you ordered online.",
    "Read your most recent voice memo out loud.",
    "Do 10 push-ups while telling a sad story.",
  ],
  unhinged: [
    "Let the group post a single sentence as your status. Anything.",
    "Open your camera roll to a random photo and explain it.",
    "Swap a piece of clothing with the person on your right.",
    "Call your mom and tell her one new fact about yourself, right now.",
    "Read the last DM you sent — in full.",
  ],
};
