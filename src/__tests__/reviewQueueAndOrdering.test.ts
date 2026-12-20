import { describe, expect, it } from 'vitest';
import { getPackageKey, pickNextPackage, SCENARIO_PACKAGES } from '../content/catalog';
import { clearAllData, listReviewQueue, removeReviewItem, upsertReviewItem } from '../storage/db';

describe('Eş varyant aralığı ve tekrar kuyruğu', () => {
  it('pickNextPackage eş varyantları (G2a/G2b, B1a/B1b) arka arkaya vermez', () => {
    const afterG2a = pickNextPackage('G2a', new Set(), []);
    expect(afterG2a.puzzle.code).not.toBe('G2b');

    const afterB1a = pickNextPackage('B1a', new Set(), []);
    expect(afterB1a.puzzle.code).not.toBe('B1b');

    // Even when G2b is the ONLY item in reviewQueue and everything else is completed
    const allCompleted = new Set(SCENARIO_PACKAGES.map(getPackageKey));
    const g2bPkg = SCENARIO_PACKAGES.find((p) => p.puzzle.code === 'G2b')!;
    const afterG2aWithQueue = pickNextPackage('G2a', allCompleted, [
      {
        puzzleKey: getPackageKey(g2bPkg),
        puzzleId: g2bPkg.puzzle.id,
        puzzleCode: 'G2b',
        topic: g2bPkg.puzzle.topic,
        skillTags: g2bPkg.puzzle.skillTags,
        reason: 'reasoning_only',
        updatedAt: new Date().toISOString(),
      },
    ]);
    expect(afterG2aWithQueue.puzzle.code).not.toBe('G2b');
  });

  it('tekrar kuyruğu kayıt ekleme ve kaldırma işlemlerini saklar', async () => {
    await clearAllData();
    await upsertReviewItem({
      puzzleKey: 'g1-puzzle@v1',
      puzzleId: 'g1-puzzle',
      puzzleCode: 'G1',
      topic: 'Zon',
      skillTags: ['zon-daveti'],
      reason: 'reasoning_only',
      updatedAt: new Date().toISOString(),
    });
    const list1 = await listReviewQueue();
    expect(list1).toHaveLength(1);
    expect(list1[0]!.reason).toBe('reasoning_only');

    await removeReviewItem('g1-puzzle@v1');
    const list2 = await listReviewQueue();
    expect(list2).toHaveLength(0);
  });
});
