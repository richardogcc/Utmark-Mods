// The written pages. Every one exists in both languages under the same name; tests/ checks it.
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const common = { title: z.string(), short: z.string().optional(), text: z.string(), order: z.number() };
const from = (folder: string) => glob({ pattern: `{en,es}/${folder}/**/*.mdx`, base: './src/content', generateId: ({ entry }) => entry.replace(/\.mdx$/, '').replace(`/${folder}/`, '/') });

export const collections = {
  mechanics: defineCollection({ loader: from('mechanics'), 
    schema: z.object({
      ...common,
      picture: z.string().optional(),
      alt: z.string().optional(),
      kinds: z.array(z.string()).default([]),
      functions: z.array(z.string()).default([]),
      events: z.array(z.string()).default([]),
      see: z.array(z.string()).default([]),
    }),
  }),
  players: defineCollection({
    loader: from('players'),
    schema: z.object({
      ...common,
      picture: z.string().optional(),
      alt: z.string().optional(),
      /** The questions that the page answers, in the words of who plays: the search finds it by them. */
      asks: z.array(z.string()).default([]),
      /** Other pages of the guide, by their name. */
      see: z.array(z.string()).default([]),
    }),
  }),
  tutorials: defineCollection({
    loader: from('tutorials'),
    schema: z.object({
      ...common,
      level: z.number().min(1).max(5),
      minutes: z.number(),
      needs: z.array(z.string()),
      example: z.string().optional(),
      picture: z.string().optional(),
      alt: z.string().optional(),
    }),
  }),
  mods: defineCollection({ loader: from('mods'), schema: z.object({ ...common, mod: z.string(), picture: z.string(), alt: z.string() }) }),
  pages: defineCollection({ loader: from('pages'), schema: z.object({ ...common, section: z.string(), picture: z.string().optional(), alt: z.string().optional() }) }),
};
