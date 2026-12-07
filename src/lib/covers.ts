/** Cloth colours for the fallback "classic hardback" cover, picked per book. */
const CLOTH: { bg: string; ink: string }[] = [
  { bg: '#7B2D26', ink: '#E9C46A' }, // oxblood + gold
  { bg: '#1F3A5F', ink: '#E9C46A' }, // navy + gold
  { bg: '#2F5D50', ink: '#F1E3C6' }, // forest + cream
  { bg: '#C8963E', ink: '#2B2118' }, // mustard + ink
  { bg: '#3E2C41', ink: '#E7C9A9' }, // plum + blush
  { bg: '#1E6B73', ink: '#F4E6C8' }, // teal + cream
  { bg: '#B24C2E', ink: '#FBEBD3' }, // terracotta + cream
  { bg: '#2B2D33', ink: '#D9B26A' }, // charcoal + gold
];

export function hashStr(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

export const clothFor = (id: string) => CLOTH[hashStr(id) % CLOTH.length];

/** Bright, flat story backgrounds. */
const STORY = ['#FF6B3D', '#2E90FA', '#3DBE5B', '#9B6BFF', '#F0453A', '#14A6A0', '#E0A400', '#E8578E'];
export const storyColor = (id: string) => STORY[hashStr(id) % STORY.length];

export const coverUrl = (title: string, author: string) =>
  `/api/cover?${new URLSearchParams({ title, author })}`;
