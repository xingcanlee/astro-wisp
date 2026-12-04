import type { APIRoute } from 'astro';
import { getPosts, summarizeSeries } from '../utils/posts';

export interface SearchIndexItem {
  id: string;
  title: string;
  description: string;
  tags: string[];
  series: string;
  excerpt: string;
}

/** 将 MDX/Markdown 正文清理为纯文本摘要（截断至约 280 字符）。 */
export function toSearchExcerpt(body: string, maxLength = 280): string {
  const plain = body
    .replace(/^(?:import|export)\s+[\s\S]*?(?:;\s*$|\n(?=\s*(?:import|export)\b|\s*$))/gm, ' ')
    .replace(/^(?:import|export)\s+.*$/gm, ' ')
    .replace(/```[\s\S]*?```|~~~[\s\S]*?~~~/g, ' ')
    .replace(/\$\$[\s\S]*?\$\$/g, ' ')
    .replace(/<!--[\s\S]*?-->|\{\/\*[\s\S]*?\*\/\}/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/^\s*\[[^\]]+\]:.*$/gm, ' ')
    .replace(/\[\^[^\]]+\]/g, '')
    .replace(/^\s*>\s*(?:\[![A-Z]+\]\s*)?/gm, '')
    .replace(/^\s*#{1,6}\s+/gm, '')
    .replace(/^\s*(?:[-*+]|\d+\.)\s+/gm, '')
    .replace(/^\s*[-*_]{3,}\s*$/gm, ' ')
    .replace(/\|/g, ' ')
    .replace(/[*_~`]+/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (plain.length <= maxLength) return plain;
  return `${plain.slice(0, maxLength - 1).trimEnd()}…`;
}

export const GET: APIRoute = async () => {
  const posts = await getPosts();
  const seriesList = summarizeSeries(posts);
  const seriesName = new Map(seriesList.map((s) => [s.id, s.title.split(/[：:]/)[0]!.trim()]));

  const items: SearchIndexItem[] = posts.map((post) => ({
    id: post.id,
    title: post.data.title,
    description: post.data.description,
    tags: post.data.tags,
    series: post.data.series ? (seriesName.get(post.data.series.id) ?? post.data.series.id) : '',
    excerpt: toSearchExcerpt(post.body ?? ''),
  }));

  return new Response(JSON.stringify(items), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
    },
  });
};
