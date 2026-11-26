// The two lists on the homepage that come from the other sites' own data: what changed, and what is
// coming up. Pure functions, so the tests can feed them the same JSON the pages use.

export interface Change {
  date: string; // YYYY-MM-DD
  text: string;
}

export interface SiteChanges {
  slug: string;
  name: string;
  url: string;
  changes: Change[];
}

export interface FeedItem extends Change {
  slug: string;
  name: string;
  url: string;
}

const ISO = /^\d{4}-\d{2}-\d{2}$/;

/** Every site's changes in one list, newest first; ties keep the order the sites were given in. */
export function mergeChanges(sites: SiteChanges[]): FeedItem[] {
  const all = sites.flatMap((s, si) =>
    s.changes.map((c, ci) => {
      if (!ISO.test(c.date)) throw new Error(`${s.slug}: bad change date ${c.date}`);
      return { item: { ...c, slug: s.slug, name: s.name, url: s.url }, si, ci };
    }),
  );
  all.sort((a, b) => (a.item.date === b.item.date ? a.si - b.si || a.ci - b.ci : a.item.date < b.item.date ? 1 : -1));
  return all.map((a) => a.item);
}

export interface Upcoming {
  /** First and last day, YYYY-MM-DD. A one-day event has the same date twice. */
  from: string;
  to: string;
  title: string;
  detail: string;
  href: string;
  site: string;
}

/** Events that have not finished by `today` (YYYY-MM-DD), soonest first. */
export function upcoming(events: Upcoming[], today: string): Upcoming[] {
  for (const e of events) {
    if (!ISO.test(e.from) || !ISO.test(e.to) || e.to < e.from) throw new Error(`Bad dates on ${e.title}`);
  }
  return events.filter((e) => e.to >= today).sort((a, b) => (a.from < b.from ? -1 : a.from > b.from ? 1 : 0));
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/** "4 December 2026", "12 to 15 December 2026", "30 December 2026 to 2 January 2027". */
export function dateRange(from: string, to: string): string {
  const [fy, fm, fd] = from.split('-').map(Number);
  const [ty, tm, td] = to.split('-').map(Number);
  if (from === to) return `${fd} ${MONTHS[fm - 1]} ${fy}`;
  if (fy === ty && fm === tm) return `${fd} to ${td} ${MONTHS[tm - 1]} ${ty}`;
  if (fy === ty) return `${fd} ${MONTHS[fm - 1]} to ${td} ${MONTHS[tm - 1]} ${ty}`;
  return `${fd} ${MONTHS[fm - 1]} ${fy} to ${td} ${MONTHS[tm - 1]} ${ty}`;
}
