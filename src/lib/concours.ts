import { getCollection } from 'astro:content';
import type { Lang } from './i18n';

const base = import.meta.env.BASE_URL.replace(/\/$/, '');

export const homePath = (lang: Lang) => (lang === 'ar' ? `${base}/` : `${base}/fr/`);
export const concoursPath = (id: string, lang: Lang) => `${homePath(lang)}concours/${id}/`;

/** Every approved concours, closed ones included, soonest deadline first. */
export async function publishedConcours() {
  const all = await getCollection('concours', (entry) => entry.data.status === 'published');
  return all.sort((a, b) => a.data.closes.localeCompare(b.data.closes) || b.data.posts - a.data.posts);
}
