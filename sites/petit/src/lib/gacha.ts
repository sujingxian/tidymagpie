// Starsea Call odds, worked out from the published Final Beta rules. Pure functions: the calculator page
// runs the same code in the browser, and the tests check it against the official consolidated rates.
//
// The model: every call has the same base chance of a hit. If nine calls in a row miss, the tenth is a hit.
// The counter starts again after any hit. There is no soft pity: the base chance does not rise as the counter
// climbs. That model gives exactly the official consolidated rate (13.5654% from a 7% base), which is how we
// know a soft-pity model would be wrong.

export const BASE = 0.07;
export const PITY = 10;
// Lucasprouts per Starsea Call (one Curio Sea Whistle). Final Beta price; two launch guides give the same figure.
export const COST_PER_CALL = 80;

export interface Banner {
  id: string;
  label: string;
  /** What counts as a hit for the 1-in-10 guarantee. */
  hit: string;
  /** Share of hits that are the thing you want. 1 = any hit. */
  share: number;
}

export const BANNERS: Banner[] = [
  { id: 'outfit', label: 'Outfit Curio: any set piece', hit: 'set piece', share: 1 },
  { id: 'furniture', label: 'Furniture Curio: any Miracle or Stellar piece', hit: 'Miracle or Stellar piece', share: 1 },
  { id: 'miracle', label: 'Furniture Curio: Miracle pieces only', hit: 'Miracle piece', share: 0.2 },
];

/** Average number of calls from one hit to the next. */
export function meanCycle(p = BASE, pity = PITY): number {
  let sum = 0;
  for (let j = 1; j <= pity; j++) sum += Math.pow(1 - p, j - 1);
  return sum;
}

/** The consolidated rate: hits per call over the long run, counting the guarantee. */
export function consolidatedRate(p = BASE, pity = PITY): number {
  return 1 / meanCycle(p, pity);
}

/** Average calls needed for `k` wanted pieces, when a share `share` of hits are wanted. */
export function expectedCalls(k: number, share = 1, p = BASE, pity = PITY): number {
  return (k / share) * meanCycle(p, pity);
}

/**
 * cdf[n] = chance of having at least `k` wanted pieces after n calls, for n = 0..maxCalls.
 * Tracks the pity counter exactly, so the guarantee is modelled call by call.
 */
export function cdf(k: number, share = 1, maxCalls = 2000, p = BASE, pity = PITY): number[] {
  if (k < 1) return new Array(maxCalls + 1).fill(1);
  // state[c][h]: probability of counter c (misses since last hit) and h wanted pieces so far (h < k)
  let state = Array.from({ length: pity }, () => new Float64Array(k));
  state[0][0] = 1;
  const out = [0];
  let done = 0;
  for (let n = 1; n <= maxCalls; n++) {
    const next = Array.from({ length: pity }, () => new Float64Array(k));
    for (let c = 0; c < pity; c++) {
      const hitChance = c === pity - 1 ? 1 : p;
      for (let h = 0; h < k; h++) {
        const pr = state[c][h];
        if (pr === 0) continue;
        if (hitChance < 1) next[c + 1][h] += pr * (1 - hitChance);
        const hit = pr * hitChance;
        // A hit is wanted with chance `share`; either way the counter resets.
        if (h + 1 >= k) done += hit * share;
        else next[0][h + 1] += hit * share;
        if (share < 1) next[0][h] += hit * (1 - share);
      }
    }
    state = next;
    out.push(done > 1 - 1e-12 ? 1 : done);
  }
  return out;
}

/** Fewest calls that reach probability `target`, or null if not reached within the table. */
export function callsFor(table: number[], target: number): number | null {
  for (let n = 0; n < table.length; n++) if (table[n] >= target - 1e-12) return n;
  return null;
}

/** Most calls you could ever need, or null when there is no ceiling (only part of the hits count). */
export function worstCase(k: number, share = 1, pity = PITY): number | null {
  return share === 1 ? k * pity : null;
}

/** Lucasprouts to buy the calls you do not already have whistles for. */
export function lucasprouts(calls: number, whistles: number): number {
  return Math.max(0, calls - whistles) * COST_PER_CALL;
}
