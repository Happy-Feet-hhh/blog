import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getPublicPosts } from '../utils/posts';
import { withBase } from '../utils/base';
import { site } from '../config/site';

export async function GET(context: APIContext) {
  const posts = await getPublicPosts();
  return rss({
    title: `${site.name} · ${site.tagline}`,
    description: site.description,
    site: context.site ?? new URL(site.url),
    items: posts.map((post) => ({
      title: post.data.title,
      description: post.data.description,
      pubDate: post.data.date,
      link: withBase(`/writing/${post.id}/`),
      categories: [...post.data.tags],
    })),
    customData: '<language>zh-cn</language>',
  });
}
