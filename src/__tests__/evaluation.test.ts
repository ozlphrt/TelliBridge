import { describe, expect, it } from 'vitest';
import {
  evaluateG1Opener,
  evaluateG1Responder,
  G1_OPENER_RUBRIC,
  G1_SCENARIO_VARIANTS,
} from '../content/g1';

describe('G1 iki aşamalı karar anı değerlendirme mantığı (outcome’dan bağımsız)', () => {
  it('Açıcı yalnız 3NT ve 4S kabul eder; 3S ve Pass reddedilir', () => {
    expect(() => evaluateG1Opener('3S', ['op_3nt_proposal'])).toThrow();
    expect(() => evaluateG1Opener('Pass', ['op_3nt_proposal'])).toThrow();
  });

  it('Açıcı 3SA teklifi iki temel gerekçeyle tercih edilen olarak değerlendirilir', () => {
    const res = evaluateG1Opener('3NT', ['op_3nt_proposal', 'op_3nt_no_club_stopper']);
    expect(res.callGrade).toBe('tercih_edilen');
    expect(res.reasoningGrade).toBe('temel_unsurlari_kapsiyor');
  });

  it('Açıcı 4♠ savunulabilir; ancak yanlış keser gerekçesi gerekçeyi eksik bırakır', () => {
    const good = evaluateG1Opener('4S', ['op_4s_direct']);
    expect(good.callGrade).toBe('savunulabilir');
    expect(good.reasoningGrade).toBe('temel_unsurlari_kapsiyor');

    const flawed = evaluateG1Opener('3NT', ['op_1c_promises_stopper']);
    expect(flawed.callGrade).toBe('tercih_edilen');
    expect(flawed.reasoningGrade).toBe('eksik');
  });

  it('Deal A cevapçı: 4♠ tercih edilir, otomatik iki küçük sinek kuralı eksik sayılır', () => {
    const variantA = G1_SCENARIO_VARIANTS.primary;

    const best = evaluateG1Responder(variantA, '4S', 'ra_strong_spades_club_risk');
    expect(best.callGrade).toBe('tercih_edilen');
    expect(best.reasoningGrade).toBe('temel_unsurlari_kapsiyor');

    const autoRule = evaluateG1Responder(variantA, '4S', 'ra_auto_two_small_clubs');
    expect(autoRule.callGrade).toBe('tercih_edilen');
    expect(autoRule.reasoningGrade).toBe('eksik');
    expect(autoRule.reasoningFeedback).toMatch(/otomatik bir kural değildir/i);

    const passBad = evaluateG1Responder(variantA, 'Pass', 'ra_bid_equals_stopper');
    expect(passBad.callGrade).toBe('daha_zayif');
    expect(passBad.reasoningGrade).toBe('eksik');
    expect(passBad.reasoningFeedback).toMatch(/keser göstermek değildir/i);
  });

  it('Deal B eş el cevapçı: 3SA’ya Pas tercih edilir, her zaman 4♠ ezberi eksik sayılır', () => {
    const variantB = G1_SCENARIO_VARIANTS.paired_pass3nt;

    const best = evaluateG1Responder(variantB, 'Pass', 'rb_clubs_weak_spades_pass');
    expect(best.callGrade).toBe('tercih_edilen');
    expect(best.reasoningGrade).toBe('temel_unsurlari_kapsiyor');

    const auto4S = evaluateG1Responder(variantB, '4S', 'rb_auto_4s_fit');
    expect(auto4S.callGrade).toBe('daha_zayif');
    expect(auto4S.reasoningGrade).toBe('eksik');
    expect(auto4S.reasoningFeedback).toMatch(/otomatik 4♠ kuralı değildir/i);
  });

  it('kısa ipuçları gizli elleri veya ham skorları sızdırmaz', () => {
    for (const entry of Object.values(G1_OPENER_RUBRIC)) {
      expect(entry.shortHint).not.toMatch(/620|600|630|100|140|AQJ2|KQ94|AKQ|7632|AK952|QJT/i);
    }
    for (const variant of Object.values(G1_SCENARIO_VARIANTS)) {
      for (const entry of Object.values(variant.responderRubric)) {
        expect(entry.shortHint).not.toMatch(/620|600|630|100|140|K854|AQ94|AJ|863|AK952|QJT|AJT9/i);
      }
    }
  });
});
