# bookly café ☕

*a cozy little library with lo-fi vibes, a café pet, and 70,000+ free classics to read.*

Pull up a chair, order a (virtual) oat latte, put on the rain sounds and read a chapter while Mochi naps on the counter. All books come from [Project Gutenberg](https://www.gutenberg.org).

## What's inside

| | |
|---|---|
| ☕ **The café** | A window scene that follows your clock (morning → afternoon → golden hour → late night, with stars and fairy lights). It rains on the window when the rain channel is playing. Includes a chalkboard menu, a "continue reading" card and vibe chips |
| 🐾 **The café pet** | Adopt a hand-drawn SVG pet that wanders the bottom of the screen: **Mochi the cat** 🐈, **Biscuit the corgi** 🐕 (butt wiggle, borks), **Clover the bunny** 🐇 (hops, nose twitch, lop-eared coat) or **Yuzu the capybara** 🦫 (slow, unbothered, naps a lot). Each one walks, sits, stretches and naps at its own pace (more naps while you read). Tap it for hearts, its own sound and hot takes. Pick a coat and a name in *my corner* |
| 🧋 **The counter** | Order a drink (oat latte, matcha, boba, strawberry milk…) and a snack. The drink sits on your table and drops a sip every page you turn; refill it when it's empty |
| 🎧 **Vibe mixer** | Lo-fi beats, rain, café chatter and vinyl crackle, each with its own slider. Everything is generated live with Web Audio, so there are no audio files |
| 📚 **Shelves** | Search by title or author, or browse by vibe: *cozy mystery, dark academia, yearning & longing, sci-fi brain, spooky season…* Books without a cover get a generated pastel one |
| 📖 **The reader** | A paginated book on a café table. Two-page spreads on wide screens, swipe or arrow keys to turn, and a table of contents. Latte, Matcha, Blush and Midnight page themes; Literata, Fraunces or Nunito type. It remembers your page |
| 🖍️ **Annotations** | Select text to highlight it, scribble a handwritten-style margin note, or look up a word. All notes collect on sticky cards in *my corner* and can be exported as .txt |
| 🎟️ **Loyalty card** | Hit your daily page goal to earn a stamp. Stamps unlock outfits for your pet: 🎀 bow, 🎧 headphones, 🧢 beanie, 🌸 flower crown (and the capybara gets a 🍋 yuzu for free) |
| 📈 **My corner** | Streak, weekly pages chart, shelves for reading / TBR / finished |

Your shelves, progress, notes, pet and order are saved in your browser. Book text is cached in IndexedDB, so a book you've opened once also reads offline.

## Run it

```bash
npm install
```

```bash
npm run dev
```

Open http://localhost:5173.

```bash
npm test
```

```bash
npm run build
```

## Deploy

**Vercel (recommended):** import the repo; the framework preset is Vite. The `api/` folder holds two edge functions that proxy Gutenberg and Gutendex requests, because gutenberg.org text files don't allow cross-site requests from browsers. The app calls Gutenberg and Gutendex directly first and falls back to these functions when the browser blocks the request. The Vite dev and preview servers serve the same routes.

Static hosts with no functions, such as GitHub Pages, will show the catalog, but most books won't download.

## Project layout

```
src/
  lib/          gutendex client, Gutenberg text parser, store, pets catalog, café menu, ambience engine, sfx, router
  components/   Pet + PetLayer (the café pets), Cup (drink drawings), Scene (café window), sheets & mixer
    reader/     Reader (CSS-column pagination), highlights, settings, dictionary
  pages/        Cafe, Shelves, Corner
  styles/       cafe.css, reader.css
api/            Vercel edge functions (CORS proxy)
tests/          vitest unit tests + a Gutenberg-format fixture
```

Book data comes from [Gutendex](https://gutendex.com) and Project Gutenberg. bookly café is not affiliated with either project.
