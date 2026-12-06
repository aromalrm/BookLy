import Anthropic from '@anthropic-ai/sdk';
import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod';
import { z } from 'zod';
import { bookMeta, bookText } from './gutenberg.ts';
import { fail, json } from './http.ts';

const MODEL = 'claude-opus-5-5';
/** About 150k tokens of book text. Longer books are sampled evenly and flagged as excerpts. */
export const MAX_CHARS = 600_000;

const CATEGORY = z.enum(['growth', 'productivity', 'philosophy', 'money', 'leadership', 'mindfulness', 'biography']);

export const SummarySchema = z.object({
  category: CATEGORY,
  hook: z.string().describe('One sentence that makes someone want to read this summary, max 20 words'),
  about: z.string().describe('Two or three sentences on what the book is and why it matters'),
  forWho: z.array(z.string()).describe('Three short descriptions of who will get the most out of it'),
  ideas: z
    .array(
      z.object({
        title: z.string().describe('Short, punchy idea title, max 8 words'),
        body: z.array(z.string()).describe('Two paragraphs, 50 to 80 words each, explaining the idea in plain modern English'),
        line: z.string().describe('The idea as a memorable one-line takeaway, in your own words, max 14 words'),
      }),
    )
    .describe('Five to seven key ideas, in the order they matter most'),
  takeaways: z.array(z.string()).describe('Three concrete actions a reader can take this week'),
});

const SYSTEM = `You write book summaries for BookLy, an app of 15-minute nonfiction summaries.
Write in clear, warm, modern English for a curious general reader. Explain each key idea so someone who has not read the book understands it and can apply it.
Write everything in your own words: do not copy passages from the book, and do not invent quotations.
If the book is fiction, poetry or otherwise not idea-driven, summarise its themes and what a reader can learn from it.
Pick the single best-fitting category.`;

/** Evenly sample a long text down to the character budget. */
export function fitText(text: string, max = MAX_CHARS): { text: string; excerpt: boolean } {
  if (text.length <= max) return { text, excerpt: false };
  const parts = 12;
  const size = Math.floor(max / parts);
  const step = Math.floor((text.length - size) / (parts - 1));
  const slices = Array.from({ length: parts }, (_, i) => text.slice(i * step, i * step + size));
  return { text: slices.join('\n\n[…]\n\n'), excerpt: true };
}

const authorName = (n?: string) => {
  if (!n) return 'Unknown author';
  const [last, first] = n.split(', ');
  return first ? `${first} ${last}` : n;
};

/**
 * GET /api/summarize          → { enabled }
 * GET /api/summarize?id=1342  → a Summary for that Project Gutenberg book, written by Claude.
 * Responses for a book are cached at the CDN, so each book is only summarised once.
 */
export async function handleSummarize(req: Request): Promise<Response> {
  const enabled = !!process.env.ANTHROPIC_API_KEY;
  const idParam = new URL(req.url).searchParams.get('id');
  if (!idParam) return json({ enabled }, 200, { 'cache-control': 'no-store' });
  if (!enabled) return fail(501, 'AI summaries are not set up on this server (ANTHROPIC_API_KEY is missing).');
  if (!/^\d{1,6}$/.test(idParam)) return fail(400, 'Invalid book id');
  const id = Number(idParam);

  let meta;
  let text;
  try {
    meta = await bookMeta(id);
    text = await bookText(meta);
  } catch (e) {
    return fail(502, `Couldn't download the book: ${e instanceof Error ? e.message : String(e)}`);
  }
  if (text.length < 2000) return fail(422, 'This book is too short to summarise.');
  const fitted = fitText(text);
  const title = meta.title.split(/[:;]/)[0].trim();
  const author = authorName(meta.authors[0]?.name);

  const client = new Anthropic();
  try {
    const msg = await client.beta.messages.parse({
      model: MODEL,
      max_tokens: 16000,
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      output_config: { effort: 'medium', format: betaZodOutputFormat(SummarySchema) },
      system: SYSTEM,
      messages: [
        {
          role: 'user',
          content: `<book title="${meta.title.replace(/"/g, "'")}" author="${author}">\n${fitted.text}\n</book>\n\n${
            fitted.excerpt ? 'This is an evenly spaced sample of a long book; summarise the whole work as best you can from it.\n' : ''
          }Summarise this book as key ideas.`,
        },
      ],
    });
    if (msg.stop_reason === 'refusal') return fail(422, 'The AI declined to summarise this book.');
    if (msg.stop_reason === 'max_tokens' || !msg.parsed_output) return fail(502, 'The summary came back incomplete. Please try again.');
    const out = msg.parsed_output;
    const year = meta.authors[0]?.death_year ? `d. ${meta.authors[0].death_year}` : '';
    return json(
      {
        id: `ai-${id}`,
        title,
        author,
        year,
        gutenbergId: id,
        source: 'ai',
        excerpt: fitted.excerpt || undefined,
        ...out,
        forWho: out.forWho.slice(0, 4),
        ideas: out.ideas.slice(0, 8),
        takeaways: out.takeaways.slice(0, 4),
      },
      200,
      { 'cache-control': 'public, s-maxage=31536000, immutable' },
    );
  } catch (e) {
    if (e instanceof Anthropic.AuthenticationError) return fail(500, 'The server’s Anthropic API key was rejected.');
    if (e instanceof Anthropic.RateLimitError) return fail(429, 'Too many summaries right now. Try again in a minute.');
    if (e instanceof Anthropic.BadRequestError) return fail(502, `The AI request was rejected: ${e.message}`);
    if (e instanceof Anthropic.APIError) return fail(502, `AI service error (${e.status ?? 'network'}).`);
    return fail(500, 'Something went wrong while writing the summary.');
  }
}
