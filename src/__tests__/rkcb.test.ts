import { describe, expect, it } from 'vitest';
import { S1_DEAL, S1_PROFILE, S1_PUZZLE, S2_PUZZLE, S3_PROFILE, S3_PUZZLE } from '../content/slamScenarios';
import { evaluateDecision } from '../core/evaluation';
import {
  canStopAtFiveSpades,
  countKeyCards,
  hasTrumpQueen,
  interpretRkcb0314Response,
  isQuantitative4NT,
  rkcb0314Response,
} from '../core/rkcb';

describe('0314 RKCB ve nicel 4SA ayrımı', () => {
  it('dört standart 0314 cevabını doğru üretir ve 5SA döndürmez', () => {
    expect(rkcb0314Response(0, false)).toBe('5C');
    expect(rkcb0314Response(3, true)).toBe('5C');
    expect(rkcb0314Response(1, false)).toBe('5D');
    expect(rkcb0314Response(4, true)).toBe('5D');
    expect(rkcb0314Response(2, false)).toBe('5H');
    expect(rkcb0314Response(2, true)).toBe('5S');

    expect(() => interpretRkcb0314Response('5NT')).toThrow();
  });

  it('S1 elinde koz damını (♠Q) anahtar kart saymaz (2 anahtar kart + ♠Q → 5♠)', () => {
    const kc = countKeyCards(S1_DEAL.hands.S, 'S');
    const q = hasTrumpQueen(S1_DEAL.hands.S, 'S');
    expect(kc).toBe(2);
    expect(q).toBe(true);
    expect(rkcb0314Response(kc, q)).toBe('5S');

    const res = evaluateDecision(S1_PUZZLE, '5S', ['s1_two_kc', 's1_plus_queen']);
    expect(res.callGrade).toBe('tercih_edilen');
    expect(res.reasoningGrade).toBe('temel_unsurlari_kapsiyor');
  });

  it('S2: 5♥ veya 5♠ sonrasında pikte 5♠ ile durulabilir', () => {
    expect(canStopAtFiveSpades('5C')).toBe(true);
    expect(canStopAtFiveSpades('5D')).toBe(true);
    expect(canStopAtFiveSpades('5H')).toBe(true);
    expect(canStopAtFiveSpades('5S')).toBe(true);

    const res = evaluateDecision(S2_PUZZLE, 'Pass', ['s2_missing_two_kc', 's2_5s_can_be_passed']);
    expect(res.callGrade).toBe('tercih_edilen');
    expect(res.reasoningGrade).toBe('temel_unsurlari_kapsiyor');
  });

  it('S3 nicel 4SA senaryosu yanlışlıkla RKCB olarak puanlanmaz', () => {
    expect(isQuantitative4NT(S1_PROFILE)).toBe(false);
    expect(isQuantitative4NT(S3_PROFILE)).toBe(true);

    const trap = evaluateDecision(S3_PUZZLE, '5D', ['s3_must_answer_rkcb']);
    expect(trap.callGrade).toBe('daha_zayif');
    expect(trap.reasoningGrade).toBe('eksik');

    const right = evaluateDecision(S3_PUZZLE, 'Pass', ['s3_is_quantitative', 's3_min_15_passes']);
    expect(right.callGrade).toBe('tercih_edilen');
    expect(right.reasoningGrade).toBe('temel_unsurlari_kapsiyor');
  });
});
