import { describe, expect, it } from 'vitest';
import { G1_PUZZLE } from '../content/g1';
import { evaluateDecision } from '../core/evaluation';

describe('Karar anı değerlendirme mantığı (outcome’dan bağımsız)', () => {
  it('tercih edilen çağrı (4♠) yanlış gerekçeyi doğru yapmaz', () => {
    const res = evaluateDecision(G1_PUZZLE, '4S', ['r_3d_guarantees_run']);
    expect(res.callGrade).toBe('tercih_edilen');
    expect(res.reasoningGrade).toBe('eksik');
  });

  it('4♠ + iki temel gerekçe tam kapsar', () => {
    const res = evaluateDecision(G1_PUZZLE, '4S', [
      'r_max_and_diamond_fit',
      'r_club_risk_no_promise',
    ]);
    expect(res.callGrade).toBe('tercih_edilen');
    expect(res.reasoningGrade).toBe('temel_unsurlari_kapsiyor');
  });

  it('savunulabilir 3SA çağrısı oyun seçimi gerekçesiyle ödüllendirilir', () => {
    const res = evaluateDecision(G1_PUZZLE, '3NT', ['r_balanced_choice_of_games']);
    expect(res.callGrade).toBe('savunulabilir');
    expect(res.reasoningGrade).toBe('temel_unsurlari_kapsiyor');
  });

  it('3♠ daha zayıf olarak derecelendirilir', () => {
    const res = evaluateDecision(G1_PUZZLE, '3S', ['r_minimum_stop']);
    expect(res.callGrade).toBe('daha_zayif');
    expect(res.reasoningGrade).toBe('eksik');
  });

  it('kısa ipuçları partner kartlarını veya skorları sızdırmaz', () => {
    for (const entry of Object.values(G1_PUZZLE.callRubric)) {
      expect(entry.shortHint).not.toMatch(/620|600|100|A\s*Q\s*6\s*2|Kuzey’de/i);
    }
  });
});
