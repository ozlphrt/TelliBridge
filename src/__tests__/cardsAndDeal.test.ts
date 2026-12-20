import { describe, expect, it } from 'vitest';
import { SCENARIO_PACKAGES } from '../content/catalog';
import { G1_DEAL, G1_PROFILE, G1_PUZZLE } from '../content/g1';
import { validatePuzzlePackage } from '../content/schema';
import { handHcp, handShape, validateDeal } from '../core/cards';

describe('Kart bütünlüğü ve tüm 9 senaryo paketi', () => {
  it('katalogda tam 9 özgün senaryo bulunur (G1, G2a, G2b, G3, S1, S2, S3, B1a, B1b)', () => {
    const codes = SCENARIO_PACKAGES.map((p) => p.puzzle.code).sort();
    expect(codes).toEqual(['B1a', 'B1b', 'G1', 'G2a', 'G2b', 'G3', 'S1', 'S2', 'S3']);
  });

  it.each(SCENARIO_PACKAGES.map((pkg) => [pkg.puzzle.code, pkg] as const))(
    '%s: 52 benzersiz kart, koltuk başına 13 kart, toplam 40 HCP, geçerli ihale ve pending_bridge_review',
    (_code, pkg) => {
      const dealCheck = validateDeal(pkg.deal);
      expect(dealCheck.valid, dealCheck.errors.join(' | ')).toBe(true);
      expect(dealCheck.totalHcp).toBe(40);
      expect(pkg.deal.reviewStatus).toBe('pending_bridge_review');
      expect(pkg.puzzle.reviewStatus).toBe('pending_bridge_review');

      const pkgCheck = validatePuzzlePackage(pkg.deal, pkg.profile, pkg.puzzle);
      expect(pkgCheck.valid, pkgCheck.errors.join(' | ')).toBe(true);
    },
  );

  it('G1 açıcı (Güney) dağılımı 4-4-2-3 ve puanı 14 HCP olmalıdır', () => {
    expect(handHcp(G1_DEAL.hands.S)).toBe(14);
    expect(handShape(G1_DEAL.hands.S)).toBe('4-4-2-3');
  });

  it('G1 paketi şema doğrulamasından eksiksiz geçer', () => {
    const check = validatePuzzlePackage(G1_DEAL, G1_PROFILE, G1_PUZZLE);
    expect(check.valid).toBe(true);
    expect(check.errors).toEqual([]);
  });

  it('yinelenen kart veya eksik kart durumunda validateDeal hata verir', () => {
    const broken = {
      ...G1_DEAL,
      hands: {
        ...G1_DEAL.hands,
        S: [...G1_DEAL.hands.S.slice(0, 12), G1_DEAL.hands.N[0]!],
      },
    };
    const result = validateDeal(broken);
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.includes('Yinelenen'))).toBe(true);
  });

  it('3♦ anlamı G1 profilinde evrensel değil, yalnızca G1 anlaşmasına özgü olarak açıklanır', () => {
    expect(G1_PROFILE.scopeNote).toMatch(/evrensel/i);
    expect(G1_PROFILE.scopeNote).toMatch(/3♦/);
    expect(G1_PROFILE.scopeNote).toMatch(/zon altında durmayacak/i);
  });

  it('G1 yalnız 3NT ve 4S sunar; iki karşılaştırma dalı da aynı sabit deal ID kullanır', () => {
    expect(G1_PUZZLE.allowedCalls).toEqual(['3NT', '4S']);
    expect(G1_PUZZLE.allowedCalls).not.toContain('3S');
    expect(G1_PUZZLE.allowedCalls).not.toContain('Pass');
    expect(G1_PUZZLE.comparisons).toHaveLength(2);
    for (const comp of G1_PUZZLE.comparisons) {
      expect(comp.dealId).toBe(G1_DEAL.id);
    }
    expect(G1_PUZZLE.postAnswerDisclaimer).toMatch(/g1-deal-v1/);
    expect(G1_PUZZLE.scoringIllustration).toBeDefined();
  });
});
