
INSERT INTO public.games (slug, game_kind, title, tagline, description, category, time_label, emoji, keywords, seo_title, seo_description, sort_order, published) VALUES
(
  'this-or-that', 'static', 'This or That',
  'Two options. One tap. Endless.',
  'The classic ''this or that'' game online — tap your pick and see how the world split. Food, life, chaos rounds.',
  'Party', '2 min', '🅰️',
  ARRAY['this or that questions online','this or that game','would you rather alternative'],
  'This or That Questions Online — Free Game | OMG Games',
  'Play This or That online free. Tap between two options and see how the world split. Food, life, chaos rounds — no signup.',
  9, true
),
(
  'never-have-i-ever', 'static', 'Never Have I Ever',
  'Ten fingers. Countless secrets.',
  'A free never have I ever online generator with mild, spicy and unhinged rounds. No signup, no download.',
  'Party', '5 min+', '🖐️',
  ARRAY['never have i ever online','never have i ever generator','party question game'],
  'Never Have I Ever Online — Free Generator | OMG Games',
  'Play Never Have I Ever online free. Mild, spicy, and unhinged rounds — endless prompts, no signup.',
  10, true
),
(
  'two-truths-and-a-lie', 'static', 'Two Truths and a Lie',
  'Spot the fib. Feel smug.',
  'A two truths and a lie generator with wild trivia — pick the lie, learn the reveal, keep the streak going.',
  'Brain', '3 min', '🤥',
  ARRAY['two truths and a lie generator','two truths and a lie game online','trivia lie game'],
  'Two Truths and a Lie Generator — Free Online Game | OMG Games',
  'A free two truths and a lie generator with wild trivia sets. Guess the lie, keep the streak, no signup.',
  11, true
),
(
  'guess-the-decade', 'static', 'Guess the Decade',
  'Three clues. Which decade?',
  'We give you three pop-culture clues, you pick the decade. Nostalgia trivia, streak-based, deceptively hard.',
  'Brain', '3 min', '📻',
  ARRAY['guess the decade game','decade trivia online','pop culture quiz online'],
  'Guess the Decade — Pop Culture Trivia Game | OMG Games',
  'Three clues, one decade. A free pop-culture trivia game — streak-based, no signup, deceptively hard.',
  12, true
)
ON CONFLICT (slug) DO NOTHING;
