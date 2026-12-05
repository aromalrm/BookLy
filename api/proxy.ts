import { handleProxy } from './_proxy';

export const config = { runtime: 'edge' };

export default function handler(req: Request) {
  return handleProxy(req);
}
