// Reads the other sites' data files at build time. Every site lives in the same repository, so the
// homepage can list their changes and dates without anyone copying them by hand.
import petit from '../../../petit/src/data/site.json';
import aurora from '../../../aurora/src/data/site.json';
import geminids from '../../../aurora/src/data/geminids.json';
import heaven from '../../../heaven/src/data/site.json';
import home from '../data/sites.json';
import { mergeChanges, type Upcoming } from './feed.ts';
import { ORIGIN, sites } from './site.ts';

const byslug = (slug: string) => {
  const s = sites.find((x) => x.slug === slug);
  if (!s) throw new Error(`No site ${slug}`);
  return s;
};

export const changes = mergeChanges([
  { slug: 'home', name: 'Tidy Magpie', url: `${ORIGIN}/`, changes: home.changelog },
  { slug: 'petit', name: byslug('petit').name, url: byslug('petit').url, changes: petit.changelog },
  { slug: 'aurora', name: byslug('aurora').name, url: byslug('aurora').url, changes: aurora.changelog },
  { slug: 'heaven', name: byslug('heaven').name, url: byslug('heaven').url, changes: heaven.changelog },
]);

/** When each site's facts were last checked, from its own data file. */
export const checked = [
  { ...byslug('petit'), updated: petit.updated },
  { ...byslug('aurora'), updated: aurora.updated },
  { ...byslug('heaven'), updated: heaven.updated },
];

const evenings = geminids.evenings;
const addDay = (iso: string) => new Date(Date.parse(`${iso}T00:00:00Z`) + 86400000).toISOString().slice(0, 10);

export const events: Upcoming[] = [
  {
    from: petit.preloadDate,
    to: petit.preloadDate,
    title: 'Petit Planet pre-download opens',
    detail: 'Download the game ahead of launch so it is ready to play on the day.',
    href: `${byslug('petit').url}release/`,
    site: 'petit',
  },
  {
    from: petit.launchDate,
    to: petit.launchDate,
    title: 'Petit Planet launches',
    detail: 'PC, iOS and Android. Launch codes and a launch-day checklist are on the companion site.',
    href: `${byslug('petit').url}checklist/`,
    site: 'petit',
  },
  {
    from: evenings[0],
    to: addDay(evenings[evenings.length - 1]),
    title: 'Geminid meteor shower, best nights',
    detail: 'When the radiant rises and how many meteors to expect in 36 places in Australia and New Zealand.',
    href: `${byslug('aurora').url}geminids/`,
    site: 'aurora',
  },
  {
    from: heaven.release.date,
    to: heaven.release.date,
    title: 'Stranger Than Heaven releases',
    detail: 'PlayStation 5, Xbox Series X|S and PC. The achievement tracker and a launch checklist are ready for the day.',
    href: `${byslug('heaven').url}release/`,
    site: 'heaven',
  },
];
