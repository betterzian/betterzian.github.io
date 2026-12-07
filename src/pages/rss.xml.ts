import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getCollection } from 'astro:content';
import { SITE_CONFIG } from '../config/site';

export async function GET(context: APIContext) {
  const posts = await getCollection('blog', ({ data }) => !data.draft);
  const essays =
    SITE_CONFIG.modules.home.life && SITE_CONFIG.modules.life.essays
      ? await getCollection('essays', ({ data }) => !data.draft)
      : [];

  const combined = [
    ...posts.map((p) => ({
      title: p.data.title,
      pubDate: p.data.date,
      description: p.data.description,
      link: `/blog/${p.id}/`,
    })),
    ...essays.map((e) => ({
      title: e.data.title,
      pubDate: e.data.date,
      description: e.data.description,
      link: `/life/essays/${e.id}/`,
    })),
  ].sort((a, b) => b.pubDate.getTime() - a.pubDate.getTime());

  return rss({
    title: SITE_CONFIG.brand.title.en,
    description: SITE_CONFIG.brand.description.en,
    site: context.site || SITE_CONFIG.siteUrl,
    items: combined,
  });
}
