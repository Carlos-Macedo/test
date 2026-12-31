import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const blog = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string().min(1),
    description: z.string().min(1),
    published: z.coerce.date(),
    category: z.string().min(1),
    tags: z.array(z.string().min(1)).default([]),
    cover: z.enum(['astro', 'tailwind', 'vortex', 'hosting', 'theme', 'default']).default('default'),
    order: z.number().int().default(0),
    draft: z.boolean().default(false),
  }),
});

export const collections = { blog };
