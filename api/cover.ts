import { handleCover } from './_lib/cover.ts';

export function GET(request: Request) {
  return handleCover(request);
}
