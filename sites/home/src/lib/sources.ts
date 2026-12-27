// Reads the other sites' data files at build time. Every site lives in the same repository, so the
// homepage can list their changes and dates without anyone copying them by hand.
import home from '../data/sites.json';
import { mergeChanges, type Upcoming } from './feed.ts';
import { ORIGIN, type Site } from './site.ts';

export const changes = mergeChanges([
  { slug: 'home', name: 'Tidy Magpie', url: `${ORIGIN}/`, changes: home.changelog },
]);

/** When each site's facts were last checked, from its own data file. */
export const checked: Array<Site & { updated: string }> = [];

export const events: Upcoming[] = [];
