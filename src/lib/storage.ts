import { get, set, del, keys } from 'idb-keyval';
import { downloadText } from './bookText';

const key = (id: number) => `text:${id}`;

/** Load a book's raw text, from the IndexedDB cache when we have it. */
export async function loadText(id: number, formats?: Record<string, string>): Promise<string> {
  const cached = await get<string>(key(id)).catch(() => undefined);
  if (cached) return cached;
  const text = await downloadText(id, formats);
  await set(key(id), text).catch(() => undefined);
  return text;
}

export async function isCached(id: number): Promise<boolean> {
  return (await get(key(id)).catch(() => undefined)) !== undefined;
}

export async function forget(id: number) {
  await del(key(id)).catch(() => undefined);
}

export async function cachedIds(): Promise<number[]> {
  const all = await keys().catch(() => [] as IDBValidKey[]);
  return all
    .map(String)
    .filter((k) => k.startsWith('text:'))
    .map((k) => Number(k.slice(5)));
}
