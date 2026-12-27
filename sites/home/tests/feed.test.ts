import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dateRange, mergeChanges, upcoming } from '../src/lib/feed.ts';

const here = (p: string) => new URL(p, import.meta.url);
const json = (p: string) => JSON.parse(readFileSync(here(p), 'utf8'));

test('changes from every site come out newest first, ties in site order', () => {
  const merged = mergeChanges([
    { slug: 'a', name: 'A', url: 'https://a/', changes: [{ date: '2026-11-17', text: 'a1' }, { date: '2026-11-19', text: 'a2' }] },
    { slug: 'b', name: 'B', url: 'https://b/', changes: [{ date: '2026-11-17', text: 'b1' }] },
  ]);
  assert.deepEqual(merged.map((m) => m.text), ['a2', 'a1', 'b1']);
  assert.throws(() => mergeChanges([{ slug: 'x', name: 'X', url: '', changes: [{ date: '17 Nov', text: '' }] }]));
});

test('upcoming drops finished events and sorts the rest', () => {
  const e = (from: string, to: string, title: string) => ({ from, to, title, detail: '', href: '', site: '' });
  const list = upcoming([e('2027-01-15', '2027-01-15', 'c'), e('2026-12-12', '2026-12-15', 'b'), e('2026-12-01', '2026-12-01', 'a')], '2026-12-13');
  assert.deepEqual(list.map((x) => x.title), ['b', 'c']);
  assert.throws(() => upcoming([e('2026-12-15', '2026-12-12', 'bad')], '2026-01-01'));
});

test('date ranges read naturally', () => {
  assert.equal(dateRange('2026-12-04', '2026-12-04'), '4 December 2026');
  assert.equal(dateRange('2026-12-12', '2026-12-15'), '12 to 15 December 2026');
  assert.equal(dateRange('2026-11-30', '2026-12-02'), '30 November to 2 December 2026');
  assert.equal(dateRange('2026-12-30', '2027-01-02'), '30 December 2026 to 2 January 2027');
});

test('the change log is well formed, newest first', () => {
  const { changelog } = json('../src/data/sites.json');
  assert.ok(changelog.length > 0);
  for (const c of changelog) {
    assert.match(c.date, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(/[.!]$/.test(c.text), `change text should be a sentence: ${c.text}`);
  }
  assert.deepEqual(changelog.map((c: { date: string }) => c.date), changelog.map((c: { date: string }) => c.date).sort().reverse());
});
