import { describe, expect, it } from 'vitest';
import { G1_DEAL, G1_PROFILE, G1_PUZZLE } from '../content/g1';
import { validatePuzzlePackage } from '../content/schema';
import { handHcp, handShape, validateDeal } from '../core/cards';

describe('Kart bütünlüğü ve G1 paketi', () => {
  it('G1 eli 52 benzersiz kart, koltuk başına 13 kart ve toplam 40 HCP içerir', () => {
    const result = validateDeal(G1_DEAL);
    expect(result.valid).toBe(true);
    expect(result.errors).toEqual([]);
    expect(result.totalHcp).toBe(40);
    expect(G1_DEAL.hands.N).toHaveLength(13);
    expect(G1_DEAL.hands.E).toHaveLength(13);
    expect(G1_DEAL.hands.S).toHaveLength(13);
    expect(G1_DEAL.hands.W).toHaveLength(13);
  });

  it('G1 açıcı (Güney) dağılımı 4-4-2-3 ve puanı 14 HCP olmalıdır', () => {
    expect(handHcp(G1_DEAL.hands.S)).toBe(14);
    expect(handShape(G1_DEAL.hands.S)).toBe('4-4-2-3');
  });

  it('G1 el ve bulmaca pending_bridge_review olarak işaretlidir', () => {
    expect(G1_DEAL.reviewStatus).toBe('pending_bridge_review');
    expect(G1_PUZZLE.reviewStatus).toBe('pending_bridge_review');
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

  it('3♦ anlamı profilde evrensel değil, yalnızca G1 anlaşmasına özgü olarak açıklanır', () => {
    expect(G1_PROFILE.scopeNote).toMatch(/evrensel/i);
    expect(G1_PROFILE.scopeNote).toMatch(/3♦/);
  });
});
