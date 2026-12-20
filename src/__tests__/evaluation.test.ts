import { describe, expect, it } from 'vitest';
import { G1_PUZZLE } from '../content/g1';
import { evaluateDecision } from '../core/evaluation';

describe('Karar anı değerlendirme mantığı (outcome’dan bağımsız)', () => {
  it('G1 yalnız 3NT ve 4S kabul eder; 3S ve Pass reddedilir', () => {
    expect(() => evaluateDecision(G1_PUZZLE, '3S', ['r_club_risk_no_promise'])).toThrow();
    expect(() => evaluateDecision(G1_PUZZLE, 'Pass', ['r_club_risk_no_promise'])).toThrow();
  });

  it('tercih edilen çağrı (4♠) yanlış gerekçeyi doğru yapmaz', () => {
    const res = evaluateDecision(G1_PUZZLE, '4S', ['r_3d_guarantees_run']);
    expect(res.callGrade).toBe('tercih_edilen');
    expect(res.reasoningGrade).toBe('eksik');
    expect(res.reasoningFeedback).toMatch(/1♣|3♦/);
  });

  it('4♠ + iki temel gerekçe somut kart referanslarıyla tam kapsar', () => {
    const res = evaluateDecision(G1_PUZZLE, '4S', [
      'r_spade_fit_and_ruffs',
      'r_club_risk_no_promise',
    ]);
    expect(res.callGrade).toBe('tercih_edilen');
    expect(res.reasoningGrade).toBe('temel_unsurlari_kapsiyor');
    expect(res.reasoningFeedback).toContain('♣Q83');
    expect(res.reasoningFeedback).toContain('♠K1084');
    expect(res.reasoningFeedback).toContain('♦K5');
  });

  it('savunulabilir 3SA çağrısı somut kart gerekçesiyle ödüllendirilir', () => {
    const res = evaluateDecision(G1_PUZZLE, '3NT', ['r_balanced_choice_of_games']);
    expect(res.callGrade).toBe('savunulabilir');
    expect(res.reasoningGrade).toBe('temel_unsurlari_kapsiyor');
    expect(res.reasoningFeedback).toContain('♥AQ');
    expect(res.reasoningFeedback).toContain('♣Q83');
  });

  it('kısa ipuçları partner/rakip kartlarını veya skorları sızdırmaz', () => {
    for (const entry of Object.values(G1_PUZZLE.callRubric)) {
      expect(entry.shortHint).not.toMatch(/620|600|630|100|140|AQ62|AT94|J74|AT95|KT62|K62|Q82/i);
    }
  });
});
