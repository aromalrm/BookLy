import { afterEach, describe, expect, it } from 'vitest';
import { stripBoilerplate } from '../api/_lib/gutenberg';
import { fitText, handleSummarize } from '../api/_lib/summarize';

describe('gutenberg text', () => {
  it('strips the licence header and footer', () => {
    const raw = 'Header\r\n*** START OF THE PROJECT GUTENBERG EBOOK WALDEN ***\r\nThe book.\r\n*** END OF THE PROJECT GUTENBERG EBOOK WALDEN ***\r\nLicence';
    expect(stripBoilerplate(raw)).toBe('The book.');
  });
  it('samples long books evenly and marks them as excerpts', () => {
    expect(fitText('short', 100)).toEqual({ text: 'short', excerpt: false });
    const long = 'abcdefghij'.repeat(1000);
    const out = fitText(long, 1200);
    expect(out.excerpt).toBe(true);
    expect(out.text.length).toBeLessThan(1500);
    expect(out.text.endsWith(long.slice(-100))).toBe(true);
  });
});

describe('/api/summarize', () => {
  const key = process.env.ANTHROPIC_API_KEY;
  afterEach(() => {
    if (key === undefined) delete process.env.ANTHROPIC_API_KEY;
    else process.env.ANTHROPIC_API_KEY = key;
  });

  it('reports disabled and refuses without a key', async () => {
    delete process.env.ANTHROPIC_API_KEY;
    const r = await handleSummarize(new Request('http://x/api/summarize'));
    expect(await r.json()).toEqual({ enabled: false });
    const r2 = await handleSummarize(new Request('http://x/api/summarize?id=205'));
    expect(r2.status).toBe(501);
  });

  it('rejects bad ids', async () => {
    process.env.ANTHROPIC_API_KEY = 'test';
    const r = await handleSummarize(new Request('http://x/api/summarize?id=abc'));
    expect(r.status).toBe(400);
  });
});
