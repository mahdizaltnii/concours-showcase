import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { concoursSchema } from './lib/schema';

const concours = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/data/concours' }),
  schema: concoursSchema,
});

export const collections = { concours };
