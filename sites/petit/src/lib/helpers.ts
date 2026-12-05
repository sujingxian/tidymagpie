// Which neighbor helps with which job. Pure functions over the neighbor data, so the tests can feed them
// the same JSON the pages use.

export type Level = 'expert' | 'enthusiast' | 'struggles';

export interface VoyageSkill {
  skill: string;
  level: Level;
  /** True when the second source lists the same skill at the same level. */
  agree: boolean;
  /** The second source's level, when it differs. */
  other?: Level;
}

export interface Talent {
  level: number | null;
  name: string;
  effect: string;
  agree: boolean;
}

export interface HelperNeighbor {
  id: string;
  name: string;
  type: string;
  season: 'standard' | 'seasonal' | 'disputed' | null;
  inFinalBeta: boolean;
  /** False for neighbors seen in earlier tests who are not in the launch lineup. */
  inLaunch: boolean;
  voyage: VoyageSkill[];
  talents: Talent[];
}

/** Gathering jobs a neighbor can help with on a Starsea Voyage, in the order the table shows them. */
export const SKILLS = [
  { id: 'mining', label: 'Mining' },
  { id: 'woodcutting', label: 'Woodcutting' },
  { id: 'fishing', label: 'Fishing' },
  { id: 'bugs', label: 'Bug catching' },
  { id: 'beachcombing', label: 'Beachcombing' },
  { id: 'harvesting', label: 'Harvesting' },
] as const;

export type SkillId = (typeof SKILLS)[number]['id'];

/** Jobs a neighbor takes over on your own planet once a bond talent unlocks. */
export const PLANET_JOBS = [
  { id: 'watering', label: 'Watering crops', talent: 'Water Crops' },
  { id: 'planting', label: 'Planting crops', talent: 'Crop Garden' },
  { id: 'weeding', label: 'Clearing Wildgrass', talent: 'Weeding Practice Class' },
] as const;

export const LEVEL_LABEL: Record<Level, string> = {
  expert: 'Expert',
  enthusiast: 'Enthusiast',
  struggles: 'Struggles',
};

const RANK: Record<Level, number> = { expert: 0, enthusiast: 1, struggles: 2 };

export function skillOf(n: HelperNeighbor, skill: string): VoyageSkill | undefined {
  return n.voyage.find((v) => v.skill === skill);
}

/**
 * Neighbors who can help with a gathering job, best first: Experts, then Enthusiasts. Within a level, a skill
 * both sources agree on comes before one they do not, then alphabetical. Neighbors who struggle are left out.
 */
export function bestFor(neighbors: HelperNeighbor[], skill: string): Array<{ n: HelperNeighbor; s: VoyageSkill }> {
  return neighbors
    .map((n) => ({ n, s: skillOf(n, skill) }))
    .filter((x): x is { n: HelperNeighbor; s: VoyageSkill } => !!x.s && x.s.level !== 'struggles')
    .sort((a, b) => RANK[a.s.level] - RANK[b.s.level] || Number(b.s.agree) - Number(a.s.agree) || a.n.name.localeCompare(b.n.name));
}

/** Neighbors whose bond talents take over a job on your planet. */
export function planetHelpers(neighbors: HelperNeighbor[], talentName: string): Array<{ n: HelperNeighbor; t: Talent }> {
  return neighbors.flatMap((n) => n.talents.filter((t) => t.name === talentName).map((t) => ({ n, t })));
}

/** How many gathering jobs a neighbor is an Expert at (both sources agreeing). */
export function expertCount(n: HelperNeighbor): number {
  return n.voyage.filter((v) => v.level === 'expert' && v.agree).length;
}
