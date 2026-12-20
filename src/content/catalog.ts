import type { Puzzle, ReviewQueueItem } from '../core/types';
import { G1_DEAL, G1_PROFILE, G1_PUZZLE } from './g1';
import { GAME_SCENARIOS_EXTRA, type ScenarioPackage } from './gameScenarios';
import { GRAND_SLAM_SCENARIOS } from './grandSlamScenarios';
import { SLAM_SCENARIOS } from './slamScenarios';

export type { ScenarioPackage } from './gameScenarios';

const G1_PACKAGE: ScenarioPackage = {
  deal: G1_DEAL,
  profile: G1_PROFILE,
  puzzle: G1_PUZZLE,
};

/**
 * All 9 curated scenarios ordered so paired variants (G2a/G2b, B1a/B1b) are naturally spaced apart.
 */
export const SCENARIO_PACKAGES: readonly ScenarioPackage[] = [
  G1_PACKAGE,
  GAME_SCENARIOS_EXTRA[0]!, // G2a
  GAME_SCENARIOS_EXTRA[2]!, // G3
  SLAM_SCENARIOS[0]!,       // S1
  SLAM_SCENARIOS[1]!,       // S2
  SLAM_SCENARIOS[2]!,       // S3
  GRAND_SLAM_SCENARIOS[0]!, // B1a
  GAME_SCENARIOS_EXTRA[1]!, // G2b
  GRAND_SLAM_SCENARIOS[1]!, // B1b
];

export const TOPICS: readonly Puzzle['topic'][] = ['Zon', 'Küçük şilem', 'Büyük şilem'];

export function getPackageKey(pkg: ScenarioPackage): string {
  return `${pkg.puzzle.id}@v${pkg.puzzle.version}`;
}

export function getPackageByCode(code: string): ScenarioPackage | undefined {
  const normalized = code.trim().toLowerCase();
  return SCENARIO_PACKAGES.find((p) => p.puzzle.code.toLowerCase() === normalized);
}

export function getPackageByKey(puzzleKey: string): ScenarioPackage | undefined {
  return SCENARIO_PACKAGES.find((p) => getPackageKey(p) === puzzleKey);
}

/**
 * Picks the next recommended scenario, strictly avoiding serving a paired variant
 * (same variantGroup like G2a/G2b or B1a/B1b) immediately after its sibling
 * unless no other candidate exists.
 */
export function pickNextPackage(
  currentCode: string,
  completedKeys: ReadonlySet<string>,
  reviewQueue: readonly ReviewQueueItem[],
): ScenarioPackage {
  const current = getPackageByCode(currentCode);
  const currentGroup = current?.puzzle.variantGroup;
  const currentIdx = current ? SCENARIO_PACKAGES.indexOf(current) : -1;

  const others = SCENARIO_PACKAGES.filter((p) => p.puzzle.code !== currentCode);
  const nonSibling = currentGroup
    ? others.filter((p) => p.puzzle.variantGroup !== currentGroup)
    : others;
  const pool = nonSibling.length > 0 ? nonSibling : others;

  // 1. Prefer uncompleted scenarios in catalog rotation after currentIdx
  const rotatedPool: ScenarioPackage[] = [];
  for (let offset = 1; offset <= SCENARIO_PACKAGES.length; offset++) {
    const candidate = SCENARIO_PACKAGES[(currentIdx + offset + SCENARIO_PACKAGES.length) % SCENARIO_PACKAGES.length]!;
    if (pool.includes(candidate)) {
      rotatedPool.push(candidate);
    }
  }

  const nextUncompleted = rotatedPool.find((p) => !completedKeys.has(getPackageKey(p)));
  if (nextUncompleted) return nextUncompleted;

  // 2. Otherwise prefer next queued review item (non-sibling)
  for (const item of reviewQueue) {
    const match = pool.find((p) => getPackageKey(p) === item.puzzleKey);
    if (match) return match;
  }

  // 3. Fallback to next non-sibling scenario in rotation
  return rotatedPool[0] ?? SCENARIO_PACKAGES[0]!;
}
