# BookLy 95

*The public library, after hours.* BookLy is a Windows 95-style desktop crossed with an old public-library card catalog. Search more than 70,000 free public-domain books from [Project Gutenberg](https://www.gutenberg.org), borrow them on your library card, and read them in a paginated reader.

## Features

| Feature | Inspired by | BookLy's version |
|---|---|---|
| Catalog search and browsing | Libby / Goodreads | **Search the Stacks**: typed 3×5 index cards, wooden subject drawers, Librarian's Picks, Most Borrowed |
| Borrowing | Libby | Check out, renew or return books. Due dates are stamped in red ink. Overdue fine: $0.00 |
| Shelves | Goodreads / StoryGraph | **Card Catalog** tabs: Checked Out, On Hold, Returned |
| Paginated reader | Kindle / Apple Books | Page turns with arrow keys, clicks or swipes; two-page spread on wide screens; table of contents; resumes where you left off |
| Reading status | Kindle | Chapter and page, % of book, "~N min left in chapter" |
| Themes and type | Apple Books / Kobo | Paper, Sepia, Green Screen and Amber Terminal themes; Baskerville, Courier or VT323 type; size, spacing and margin settings in **Display Properties** |
| Highlights and notes | Kindle | Select text to highlight it or add a note in the margin; one-word selections can be looked up in the dictionary |
| Highlight review | Readwise | **Marginalia.txt** (Notepad, export to .txt) and **Quote of the Day**, which brings back your own highlights |
| Goals and stats | Kindle / StoryGraph | Daily page goal meter, 7-day pixel bar chart, streak |
| Extras | — | Boot splash, Start menu, taskbar, draggable and resizable windows, CRT scanlines, optional 8-bit sounds, "It's now safe to close your library book." |

Your library card, shelves, progress and highlights are stored in your browser (localStorage). Downloaded book text is cached in IndexedDB, so a book you have opened once also reads offline.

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

**Vercel (recommended):** import the repo; the framework preset is Vite. The `api/` folder holds two edge functions:

- `/api/text?id=1342`: fetches a book's plain text from gutenberg.org
- `/api/proxy?url=…`: fetches Gutendex or Gutenberg URLs (only those hosts are allowed)

The app calls Gutendex and Gutenberg directly first. It uses these functions only when the browser blocks a request, because gutenberg.org text files don't send CORS headers. The Vite dev and preview servers serve the same routes, so local behaviour matches production.

Static hosts with no functions, such as GitHub Pages, will run the catalog, but most books won't download without a proxy.

## Project layout

```
src/
  lib/           gutendex client, Gutenberg text parser, zustand stores, IndexedDB cache, sounds
  components/
    desktop/     Desktop, Window (drag/resize/min/max), Taskbar + Start menu
    catalog/     Search the Stacks, index cards, book detail + due slip
    reader/      Reader (CSS-column pagination), highlights, Display Properties, Dictionary
    card/        Card Catalog shelves, Library Card, Stats, Quote of the Day, Marginalia, About
  styles/        win95.css (chrome) + library.css (cards, stamps, reader themes)
api/             Vercel edge functions (CORS proxy)
tests/           vitest unit tests + a Gutenberg-format fixture
```

Book data comes from [Gutendex](https://gutendex.com) and Project Gutenberg. BookLy is not affiliated with either project.
