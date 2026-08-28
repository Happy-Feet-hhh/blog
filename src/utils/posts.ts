import { getCollection, type CollectionEntry } from 'astro:content';
import type { PostMeta } from './post-meta';

export type BlogPost = CollectionEntry<'blog'>;

/** 公开文章，按日期倒序。hidden 文章不出现在列表/归档/RSS。 */
export async function getPublicPosts(): Promise<BlogPost[]> {
  const posts = await getCollection('blog', ({ data }) => data.visibility === 'public');
  return posts.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

export function toMeta(post: BlogPost): PostMeta {
  return {
    slug: post.id,
    title: post.data.title,
    description: post.data.description,
    date: post.data.date.toISOString(),
    category: post.data.category,
    mood: post.data.mood,
    cover: post.data.cover,
  };
}
