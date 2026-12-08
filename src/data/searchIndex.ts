import { getCollection } from 'astro:content';
import { SITE_CONFIG } from '../config/site';
import { PUBLICATIONS } from './publications';
import { READING_LIST, USES_TOOLBOX } from './garden';
import {
  resolveBlogTaxonomy,
  getCategoryLabel,
  getSubcategoryLabel,
} from './blogTaxonomy';

export interface SearchEntry {
  type: 'blog' | 'publication' | 'essay' | 'reading' | 'uses';
  title: string;
  titleZh: string;
  summary: string;
  tags: string[];
  url: string;
}

export async function buildSearchIndex(): Promise<SearchEntry[]> {
  const posts = await getCollection('blog', ({ data }) => !data.draft);
  const includeLife = SITE_CONFIG.modules.home.life;
  const essays =
    includeLife && SITE_CONFIG.modules.life.essays
      ? await getCollection('essays', ({ data }) => !data.draft)
      : [];

  return [
    ...posts.map((post) => {
      const tax = resolveBlogTaxonomy(post.data);
      const taxonomyTags = Array.from(
        new Set([
          tax.category,
          getCategoryLabel(tax.category, 'en'),
          tax.subcategory,
          getSubcategoryLabel(tax.subcategory, 'en'),
          ...(post.data.series ? [post.data.series] : []),
          ...post.data.tags,
        ])
      );
      return {
        type: 'blog' as const,
        title: post.data.title,
        titleZh: post.data.title,
        summary: post.data.description,
        tags: taxonomyTags,
        url: `/blog/${post.id}/`,
      };
    }),
    ...PUBLICATIONS.map((pub) => ({
      type: 'publication' as const,
      title: pub.title,
      titleZh: pub.title,
      summary: `${pub.venueShort}${pub.doi ? ` · DOI ${pub.doi}` : ''} · ${pub.summaryZh}`,
      tags: [...pub.tags, String(pub.year), pub.venueShort, ...(pub.doi ? [pub.doi] : [])],
      url: '/publications/',
    })),
    ...essays.map((essay) => ({
      type: 'essay' as const,
      title: essay.data.titleEn || essay.data.title,
      titleZh: essay.data.title,
      summary: essay.data.description,
      tags: essay.data.tags,
      url: `/life/essays/${essay.id}/`,
    })),
    ...(includeLife && SITE_CONFIG.modules.life.reading
      ? READING_LIST.map((book) => ({
          type: 'reading' as const,
          title: book.title,
          titleZh: book.title,
          summary: `${book.author} — ${book.note.zh}`,
          tags: [book.author, book.year],
          url: '/life/#reading',
        }))
      : []),
    ...(includeLife && SITE_CONFIG.modules.life.uses
      ? USES_TOOLBOX.flatMap((cat) =>
          cat.items.map((item) => ({
            type: 'uses' as const,
            title: item.name,
            titleZh: item.name,
            summary: item.detail.zh,
            tags: item.tag ? [item.tag] : [],
            url: '/life/#uses',
          }))
        )
      : []),
  ];
}
