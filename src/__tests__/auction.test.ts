import { describe, expect, it } from 'vitest';
import { G1_DEAL, G1_PUZZLE } from '../content/g1';
import { G2A_DEAL, G2A_PUZZLE } from '../content/gameScenarios';
import { S2_DEAL, S2_PUZZLE, S3_DEAL, S3_PUZZLE } from '../content/slamScenarios';
import { deriveAuctionState, projectContract, validateAuction } from '../core/auction';
import { parseCallCode } from '../core/cards';

describe('İhale kuralları ve deklaran seçimi', () => {
  it('G1 ihalenin sıradaki oyuncusu Güney (S) olmalıdır', () => {
    const state = deriveAuctionState(G1_DEAL.dealer, G1_PUZZLE.auctionPrefix);
    expect(state.status).toBe('in_progress');
    expect(state.nextSeat).toBe('S');
  });

  it('G1 sonrasında 4♠ ve 3♠ için deklaran Kuzey (N), ilk atak Doğu (E) olur', () => {
    const c4S = projectContract(G1_DEAL.dealer, G1_PUZZLE.auctionPrefix, '4S');
    expect(c4S.level).toBe(4);
    expect(c4S.strain).toBe('S');
    expect(c4S.declarer).toBe('N');
    expect(c4S.openingLeader).toBe('E');
    expect(c4S.multiplier).toBe(1);

    const c3S = projectContract(G1_DEAL.dealer, G1_PUZZLE.auctionPrefix, '3S');
    expect(c3S.declarer).toBe('N');
    expect(c3S.openingLeader).toBe('E');
  });

  it('G1 sonrasında 3SA (3NT) için deklaran Güney (S), ilk atak Batı (W) olur', () => {
    const c3NT = projectContract(G1_DEAL.dealer, G1_PUZZLE.auctionPrefix, '3NT');
    expect(c3NT.level).toBe(3);
    expect(c3NT.strain).toBe('NT');
    expect(c3NT.declarer).toBe('S');
    expect(c3NT.openingLeader).toBe('W');
    expect(c3NT.multiplier).toBe(1);
  });

  it('dört ardışık pas passed_out olarak sonlanır', () => {
    const state = deriveAuctionState('S', [
      { seat: 'S', call: parseCallCode('Pass') },
      { seat: 'W', call: parseCallCode('Pass') },
      { seat: 'N', call: parseCallCode('Pass') },
      { seat: 'E', call: parseCallCode('Pass') },
    ]);
    expect(state.status).toBe('passed_out');
    expect(state.finalContract).toBeNull();
  });

  it('yükselmeyen ihale ve yanlış koltuk sırası reddedilir', () => {
    const check = validateAuction('S', [
      { seat: 'S', call: parseCallCode('1S') },
      { seat: 'N', call: parseCallCode('1H') },
    ]);
    expect(check.valid).toBe(false);
    expect(check.errors.length).toBeGreaterThanOrEqual(2);
  });

  it('Pass seçimi G2a, S2 ve S3 ihalelerini doğru deklaranla kapatır', () => {
    const g2aPass = projectContract(G2A_DEAL.dealer, G2A_PUZZLE.auctionPrefix, 'Pass');
    expect(g2aPass.level).toBe(3);
    expect(g2aPass.strain).toBe('NT');
    expect(g2aPass.declarer).toBe('S');
    expect(g2aPass.openingLeader).toBe('W');

    const s2Pass = projectContract(S2_DEAL.dealer, S2_PUZZLE.auctionPrefix, 'Pass');
    expect(s2Pass.level).toBe(5);
    expect(s2Pass.strain).toBe('S');
    expect(s2Pass.declarer).toBe('S');
    expect(s2Pass.openingLeader).toBe('W');

    const s3Pass = projectContract(S3_DEAL.dealer, S3_PUZZLE.auctionPrefix, 'Pass');
    expect(s3Pass.level).toBe(4);
    expect(s3Pass.strain).toBe('NT');
    expect(s3Pass.declarer).toBe('S');
    expect(s3Pass.openingLeader).toBe('W');
  });
});
