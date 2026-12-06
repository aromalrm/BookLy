import { handleGutenberg } from './_lib/gutenberg.ts';

export function GET(request: Request) {
  return handleGutenberg(request);
}
