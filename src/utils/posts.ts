import { getCollection, type CollectionEntry } from 'astro:content';
import restrictedIds from '../config/pages-only.json';

export type PostEntry = CollectionEntry<'posts'>;

export interface ReadingStats {
  words: number;
  minutes: number;
}

// Restrict these posts before rendering routes, feeds, navigation and search.
// A [pages-only] commit skips just one deploy and cannot enforce this policy.
const pagesOnly = new Set(restrictedIds.flatMap(id => [id, id.replaceAll('/', '-')]));
const isProjectPages =
  import.meta.env.SITE?.replace(/\/$/, '') === 'https://yuxuan6426.github.io' &&
  import.meta.env.BASE_URL.replace(/\/$/, '') === '/agent-letters';

export async function getPublishedPosts(): Promise<PostEntry[]> {
  const posts = await getCollection('posts', ({ data, id }) => {
    if (data.draft) return false;
    const restricted = pagesOnly.has(id) || pagesOnly.has(data.caseDir?.replace(/^cases\//, '') ?? '');
    return !restricted || isProjectPages;
  });
  return posts.sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
}

export function formatDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function estimateReadingTime(body: string | undefined): ReadingStats {
  if (!body) {
    return { words: 0, minutes: 1 };
  }

  const stripped = body
    .replace(/^import\s.+$/gm, '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[$`#>*_~[\]()]/g, ' ');

  const cjkChars = (stripped.match(/[\u4e00-\u9fff\u3400-\u4dbf]/g) ?? []).length;
  const latinWords = (
    stripped
      .replace(/[\u4e00-\u9fff\u3400-\u4dbf]/g, ' ')
      .match(/[A-Za-z0-9]+(?:['’-][A-Za-z0-9]+)*/g) ?? []
  ).length;

  const totalUnits = cjkChars + latinWords;
  const minutes = Math.max(1, Math.ceil(cjkChars / 350 + latinWords / 220));
  return { words: totalUnits, minutes };
}

export function getTagCounts(posts: PostEntry[]): Array<{ tag: string; count: number }> {
  const counts = new Map<string, number>();
  for (const post of posts) {
    for (const tag of post.data.tags) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
  }
  return Array.from(counts.entries())
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag, 'zh-CN'));
}

export function groupPostsByYear(posts: PostEntry[]): Array<{ year: number; posts: PostEntry[] }> {
  const grouped = new Map<number, PostEntry[]>();
  for (const post of posts) {
    const year = post.data.pubDate.getFullYear();
    const list = grouped.get(year) ?? [];
    list.push(post);
    grouped.set(year, list);
  }
  return Array.from(grouped.entries())
    .map(([year, items]) => ({ year, posts: items }))
    .sort((a, b) => b.year - a.year);
}

export function getAdjacentPosts(
  posts: PostEntry[],
  currentId: string
): { prev: PostEntry | null; next: PostEntry | null } {
  const index = posts.findIndex((p) => p.id === currentId);
  if (index === -1) {
    return { prev: null, next: null };
  }
  // posts are sorted newest -> oldest:
  // "prev" = older post (index + 1), "next" = newer post (index - 1)
  return {
    prev: posts[index + 1] ?? null,
    next: posts[index - 1] ?? null,
  };
}
