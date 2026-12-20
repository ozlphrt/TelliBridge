import { seatSide } from './auction';
import type { Multiplier, Seat, Strain, Vulnerability } from './types';

export interface DuplicateScoreInput {
  level: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  strain: Strain;
  declarer: Seat;
  vulnerability: Vulnerability;
  multiplier: Multiplier;
  tricks: number;
}

export interface DuplicateScoreResult {
  declarerScore: number;
  nsScore: number;
  made: boolean;
  relativeTricks: number;
}

export function isSideVulnerable(vulnerability: Vulnerability, declarer: Seat): boolean {
  const side = seatSide(declarer);
  return vulnerability === 'Both' || vulnerability === side;
}

function baseTrickScore(level: number, strain: Strain): number {
  if (strain === 'NT') {
    return 40 + (level - 1) * 30;
  }
  if (strain === 'S' || strain === 'H') {
    return level * 30;
  }
  return level * 20;
}

export function calculateDuplicateScore(input: DuplicateScoreInput): DuplicateScoreResult {
  const { level, strain, declarer, vulnerability, multiplier, tricks } = input;

  if (!Number.isInteger(level) || level < 1 || level > 7) {
    throw new Error(`Geçersiz kontrat seviyesi: ${level}`);
  }
  if (!Number.isInteger(tricks) || tricks < 0 || tricks > 13) {
    throw new Error(`Geçersiz löve sayısı: ${tricks}`);
  }
  if (multiplier !== 1 && multiplier !== 2 && multiplier !== 4) {
    throw new Error(`Desteklenmeyen çarpan: ${String(multiplier)}`);
  }

  const vulnerable = isSideVulnerable(vulnerability, declarer);
  const target = 6 + level;
  const relativeTricks = tricks - target;
  let declarerScore = 0;

  if (relativeTricks >= 0) {
    // Made contract
    const trickPts = baseTrickScore(level, strain) * multiplier;
    const gameBonus = trickPts >= 100 ? (vulnerable ? 500 : 300) : 50;
    const slamBonus =
      level === 6 ? (vulnerable ? 750 : 500) : level === 7 ? (vulnerable ? 1500 : 1000) : 0;
    const insultBonus = multiplier === 2 ? 50 : multiplier === 4 ? 100 : 0;

    let overtrickPts = 0;
    if (relativeTricks > 0) {
      if (multiplier === 1) {
        overtrickPts = relativeTricks * (strain === 'C' || strain === 'D' ? 20 : 30);
      } else if (multiplier === 2) {
        overtrickPts = relativeTricks * (vulnerable ? 200 : 100);
      } else {
        overtrickPts = relativeTricks * (vulnerable ? 400 : 200);
      }
    }

    declarerScore = trickPts + gameBonus + slamBonus + insultBonus + overtrickPts;
  } else {
    // Down
    const down = -relativeTricks;
    if (multiplier === 1) {
      declarerScore = -down * (vulnerable ? 100 : 50);
    } else {
      let penalty = 0;
      if (vulnerable) {
        // 200 for 1st, 300 for each subsequent
        penalty = 200 + Math.max(0, down - 1) * 300;
      } else {
        // 100 for 1st, 200 for 2nd-3rd, 300 for 4th+
        penalty = 100;
        if (down >= 2) penalty += Math.min(2, down - 1) * 200;
        if (down >= 4) penalty += (down - 3) * 300;
      }
      if (multiplier === 4) {
        penalty *= 2;
      }
      declarerScore = -penalty;
    }
  }

  const side = seatSide(declarer);
  const nsScore = side === 'NS' ? declarerScore : -declarerScore;

  return {
    declarerScore,
    nsScore,
    made: relativeTricks >= 0,
    relativeTricks,
  };
}

export function formatSignedScore(score: number): string {
  if (score > 0) return `+${score}`;
  if (score < 0) return `−${Math.abs(score)}`;
  return '0';
}

export function calculateMatchpoints(normalizedScores: readonly number[], ownIndex: number): number | null {
  const n = normalizedScores.length;
  if (n < 2) return null;
  if (!Number.isInteger(ownIndex) || ownIndex < 0 || ownIndex >= n) {
    throw new Error(`Geçersiz indeks: ${ownIndex}`);
  }
  const ownScore = normalizedScores[ownIndex]!;
  let mp = 0;
  for (let i = 0; i < n; i++) {
    if (i === ownIndex) continue;
    const other = normalizedScores[i]!;
    if (ownScore > other) mp += 2;
    else if (ownScore === other) mp += 1;
  }
  return (100 * mp) / (2 * (n - 1));
}
