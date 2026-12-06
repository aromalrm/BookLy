import { handleSummarize } from './_lib/summarize.ts';

export function GET(request: Request) {
  return handleSummarize(request);
}
