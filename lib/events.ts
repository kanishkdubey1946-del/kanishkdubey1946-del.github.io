import { site } from './content';
export type EventMedia = { type: string; src: string; thumbnail?: string; alt: string; caption: string; order?: number; credit?: string; poster: string; transcript: string; published?: boolean };
export type PortfolioEvent = { slug: string; title: string; category: string; result: string; date: string; location: string; organizer?: string; summary: string; story: string; reflection?: string; projectSlug: string; source: string; published: boolean; diaryPublished?: boolean; cover?: string; media: EventMedia[] };
export const events = (site.events as PortfolioEvent[]).filter(event => event.published);
export const getEvent = (slug: string) => events.find(event => event.slug === slug);
