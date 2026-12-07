# BookLy

**Learn the big ideas from great books, a few minutes a day.** BookLy is a bright, playful book-summary app built with React, with Pip the book as your reading buddy. Read or listen to short summaries of classic nonfiction, watch daily insights, keep a streak, and remember what you read with spaced-repetition review cards.

## Features

| | |
|---|---|
| **Onboarding** | A step-by-step quiz with Pip (topics, reasons, daily goal, reading time, name) that ends with your first book |
| **Learn** | Pip's greeting, continue reading, daily insight stories, picks from your topics, collections, and a side rail with your streak, daily goal and reviews |
| **Real covers** | Each book shows its cover from Open Library (the most popular edition with a cover), drawn as a 3D book. Books without one get a cloth-bound classic cover |
| **20 original summaries** | Written for BookLy from public-domain classics: Meditations, The Art of War, Walden, Seneca, Franklin, The Prince, Tao Te Ching, Wealth of Nations, Up from Slavery and more. Each one has 4–6 key ideas, a one-line takeaway per idea, who it's for and action steps |
| **Reader** | One key idea per step, a progress bar, text size and serif or sans, keyboard arrows. Select text to highlight it. Finish screen with a takeaways checklist and a rating |
| **Listen** | Text-to-speech in the browser, idea by idea, with speed control and a mini player that keeps playing while you browse |
| **Daily insights** | Full-screen stories, a fresh set each day weighted to your interests. Tap to move, hold to pause, like, save to cards |
| **Review cards** | Key ideas and highlights become flashcards. A small SM-2 scheduler shows each one again just before you'd forget it (Again / Hard / Good / Easy) |
| **Progress** | Streak and best streak, 16-week activity heatmap, this week's minutes, 8 achievements, goal settings, export and reset |
| **AI summaries (optional)** | With an Anthropic API key, search any of the 70,000+ Project Gutenberg books and get a summary of it written by Claude, in the same format |

Progress is stored only in the browser (localStorage). There are no accounts.

## Run it locally

```bash
npm install
```

```bash
npm run dev
```

To try AI summaries locally, start the dev server with your key in the environment:

```bash
ANTHROPIC_API_KEY=sk-ant-... npm run dev
```

Other scripts: `npm test` (vitest), `npm run typecheck`, `npm run build`, `npm run preview`.

## Deploy on Vercel

1. Import the repository on vercel.com. The Vite preset is detected automatically.
2. To turn on AI summaries, add `ANTHROPIC_API_KEY` under **Project → Settings → Environment Variables**, then redeploy. Without it the app works fully and the "Summarize any book" search is hidden.

The server routes live in `api/`:

- `GET /api/cover?title=…&author=…` looks up a book's cover on Open Library and redirects to the image. Each lookup is cached at the CDN.
- `GET /api/gutenberg?search=…` searches Project Gutenberg through Gutendex.
- `GET /api/summarize?id=<gutenberg id>` downloads the book and asks Claude for a summary. `GET /api/summarize` alone reports whether a key is configured.

**Cost note:** `/api/summarize` is public, so anyone with your site's URL can spend your API credit. Each book's summary is cached at Vercel's CDN, so a book is summarised once, not once per visitor. Set a monthly spend limit in the Anthropic Console.

## Project layout

```
src/content/     the 20 summaries, categories, collections, search, daily insights
src/lib/         store (zustand), spaced repetition, streaks, audio player, covers, achievements
src/components/  cover art, book cards, nav, goal ring, mini player, toasts
src/pages/       Onboarding, Home, Explore, Summary, Reader, Insights, Cards, Library, Profile
api/             Vercel functions (Gutenberg search, AI summaries)
tests/           vitest
```

Summary texts are original writing about public-domain books. Book texts come from [Project Gutenberg](https://www.gutenberg.org).
