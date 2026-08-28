import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

/**
 * 博客文章集合。
 * 扩展新字段时只改这里（zod schema），旧文章不受影响；
 * 需要私密文章时再加 `visibility: 'private'` + 密码门组件即可。
 */
const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    description: z.string().default(''),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    category: z.string().default('未分类'),
    tags: z.array(z.string()).default([]),
    mood: z.string().optional(),
    cover: z.string().optional(),
    featured: z.boolean().default(false),
    /** public：正常展示；hidden：不出现在列表/归档/RSS，仍可通过直链访问 */
    visibility: z.enum(['public', 'hidden']).default('public'),
  }),
});

export const collections = { blog };
