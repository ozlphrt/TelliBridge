import { describe, expect, it } from 'vitest';
import { SCENARIO_PACKAGES } from '../content/catalog';
import {
  G1_BASE_AUCTION_PREFIX,
  G1_DEAL,
  G1_OPENER_ALLOWED_CALLS,
  G1_PAIRED_PASS3NT_DEAL,
  G1_PRIMARY_DEAL,
  G1_PROFILE,
  G1_PUZZLE,
  G1_RESPONDER_ALLOWED_CALLS,
  G1_RESPONDER_AUCTION_SUFFIX,
  G1_SCENARIO_VARIANTS,
} from '../content/g1';
import { validatePuzzlePackage } from '../content/schema';
import { projectContract, validateAuction } from '../core/auction';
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

  it('her iki sabit G1 eli (Deal A & Deal B) 52 benzersiz kart, 40 HCP ve aynı Güney açıcı eline sahiptir', () => {
    for (const variant of Object.values(G1_SCENARIO_VARIANTS)) {
      const check = validateDeal(variant.deal);
      expect(check.valid, `${variant.id}: ${check.errors.join(' | ')}`).toBe(true);
      expect(check.totalHcp).toBe(40);
      expect(variant.deal.reviewStatus).toBe('pending_bridge_review');
      expect(handHcp(variant.deal.hands.S)).toBe(14);
      expect(handShape(variant.deal.hands.S)).toBe('4-4-2-3');

      // Same fixed deal ID across both contract comparisons
      expect(variant.comparisons).toHaveLength(2);
      for (const comp of variant.comparisons) {
        expect(comp.dealId).toBe(variant.deal.id);
      }
      expect(variant.postAnswerDisclaimer).toContain(variant.deal.id);
    }

    // Exact same opener hand in Deal A and Deal B
    const southA = G1_PRIMARY_DEAL.hands.S.map((c) => `${c.suit}${c.rank}`).sort();
    const southB = G1_PAIRED_PASS3NT_DEAL.hands.S.map((c) => `${c.suit}${c.rank}`).sort();
    expect(southA).toEqual(southB);
    expect(G1_PRIMARY_DEAL.id).not.toBe(G1_PAIRED_PASS3NT_DEAL.id);
  });

  it('G1 iki aşamalı ihale ve deklaran projeksiyonları doğrudur', () => {
    expect([...G1_OPENER_ALLOWED_CALLS]).toEqual(['3NT', '4S']);
    expect([...G1_RESPONDER_ALLOWED_CALLS]).toEqual(['Pass', '4S']);

    const openerCheck = validateAuction(G1_DEAL.dealer, G1_BASE_AUCTION_PREFIX);
    expect(openerCheck.valid).toBe(true);
    if (openerCheck.valid && openerCheck.state.status === 'in_progress') {
      expect(openerCheck.state.nextSeat).toBe('S');
    }

    const respAuction = [...G1_BASE_AUCTION_PREFIX, ...G1_RESPONDER_AUCTION_SUFFIX];
    const respCheck = validateAuction(G1_DEAL.dealer, respAuction);
    expect(respCheck.valid).toBe(true);
    if (respCheck.valid && respCheck.state.status === 'in_progress') {
      expect(respCheck.state.nextSeat).toBe('N');
    }

    const proj4S = projectContract('S', G1_BASE_AUCTION_PREFIX, '4S');
    expect(proj4S.declarer).toBe('N');
    expect(proj4S.openingLeader).toBe('E');

    const proj3NT = projectContract('S', G1_BASE_AUCTION_PREFIX, '3NT');
    expect(proj3NT.declarer).toBe('S');
    expect(proj3NT.openingLeader).toBe('W');
  });

  it('G1 paketi şema doğrulamasından eksiksiz geçer ve 3♦ evrensel değildir', () => {
    const check = validatePuzzlePackage(G1_DEAL, G1_PROFILE, G1_PUZZLE);
    expect(check.valid).toBe(true);
    expect(check.errors).toEqual([]);
    expect(G1_PROFILE.scopeNote).toMatch(/evrensel/i);
    expect(G1_PROFILE.scopeNote).toMatch(/keser/i);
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
});
