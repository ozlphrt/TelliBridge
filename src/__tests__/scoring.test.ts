import { describe, expect, it } from 'vitest';
import { calculateDuplicateScore, calculateMatchpoints } from '../core/scoring';

describe('Duplicate ham skor ve matchpoints hesaplayıcı', () => {
  it('IMPLEMENTATION.md içindeki 8 kırmızıda kontursuz kontrol değerini doğru hesaplar', () => {
    const cases = [
      { level: 3 as const, strain: 'NT' as const, tricks: 9, expected: 600 },
      { level: 3 as const, strain: 'NT' as const, tricks: 10, expected: 630 },
      { level: 4 as const, strain: 'S' as const, tricks: 10, expected: 620 },
      { level: 4 as const, strain: 'S' as const, tricks: 11, expected: 650 },
      { level: 6 as const, strain: 'S' as const, tricks: 12, expected: 1430 },
      { level: 6 as const, strain: 'S' as const, tricks: 13, expected: 1460 },
      { level: 7 as const, strain: 'S' as const, tricks: 13, expected: 2210 },
      { level: 7 as const, strain: 'S' as const, tricks: 12, expected: -100 },
    ];

    for (const c of cases) {
      const res = calculateDuplicateScore({
        level: c.level,
        strain: c.strain,
        declarer: 'N',
        vulnerability: 'NS',
        multiplier: 1,
        tricks: c.tricks,
      });
      expect(res.declarerScore).toBe(c.expected);
      expect(res.nsScore).toBe(c.expected);
    }
  });

  it('3SA −1 kırmızıda kontursuz −100, Doğu-Batı deklaranında nsScore işareti tersine döner', () => {
    const down3NT = calculateDuplicateScore({
      level: 3,
      strain: 'NT',
      declarer: 'S',
      vulnerability: 'NS',
      multiplier: 1,
      tricks: 8,
    });
    expect(down3NT.nsScore).toBe(-100);

    const ewGame = calculateDuplicateScore({
      level: 4,
      strain: 'S',
      declarer: 'E',
      vulnerability: 'EW',
      multiplier: 1,
      tricks: 10,
    });
    expect(ewGame.declarerScore).toBe(620);
    expect(ewGame.nsScore).toBe(-620);
  });

  it('konturlu ve sürkonturlu değerleri hesaplar, geçersiz çarpanı sessizce kabul etmez', () => {
    const doubledDown2Vul = calculateDuplicateScore({
      level: 4,
      strain: 'S',
      declarer: 'N',
      vulnerability: 'NS',
      multiplier: 2,
      tricks: 8,
    });
    expect(doubledDown2Vul.declarerScore).toBe(-500);

    expect(() =>
      calculateDuplicateScore({
        level: 4,
        strain: 'S',
        declarer: 'N',
        vulnerability: 'NS',
        multiplier: 3 as 1,
        tricks: 10,
      }),
    ).toThrow(/çarpan/i);
  });

  it('G1 illüstrasyonu: 3SA+1 (+630) vs 4♠ tam (+620); yapılan 3♠ (+140) ham skorda −100’ü geçer', () => {
    const ntPlus1 = calculateDuplicateScore({
      level: 3,
      strain: 'NT',
      declarer: 'S',
      vulnerability: 'NS',
      multiplier: 1,
      tricks: 10,
    });
    const s4Exact = calculateDuplicateScore({
      level: 4,
      strain: 'S',
      declarer: 'N',
      vulnerability: 'NS',
      multiplier: 1,
      tricks: 10,
    });
    const s3Exact = calculateDuplicateScore({
      level: 3,
      strain: 'S',
      declarer: 'N',
      vulnerability: 'NS',
      multiplier: 1,
      tricks: 9,
    });
    const ntDown1 = calculateDuplicateScore({
      level: 3,
      strain: 'NT',
      declarer: 'S',
      vulnerability: 'NS',
      multiplier: 1,
      tricks: 8,
    });
    expect(ntPlus1.nsScore).toBe(630);
    expect(s4Exact.nsScore).toBe(620);
    expect(s3Exact.nsScore).toBe(140);
    expect(ntDown1.nsScore).toBe(-100);
    expect(ntDown1.nsScore).toBeLessThan(s3Exact.nsScore);
  });

  it('matchpoints yardımcı fonksiyonu eşitlik, tepe, dip ve yetersiz veri durumlarını doğru işler', () => {
    expect(calculateMatchpoints([600], 0)).toBeNull();
    expect(calculateMatchpoints([600, 600, 600], 1)).toBe(50);
    expect(calculateMatchpoints([620, 600, -100], 0)).toBe(100);
    expect(calculateMatchpoints([620, 600, -100], 2)).toBe(0);
    expect(calculateMatchpoints([620, 620, 600], 0)).toBe(75);
  });

  it('G1 iki sabit el (Deal A & Deal B) ham skorlarını doğru hesaplar', () => {
    // Deal A: 4S exact (+620) vs 3NT -1 (-100)
    expect(
      calculateDuplicateScore({ level: 4, strain: 'S', declarer: 'N', vulnerability: 'NS', multiplier: 1, tricks: 10 })
        .nsScore,
    ).toBe(620);
    expect(
      calculateDuplicateScore({ level: 3, strain: 'NT', declarer: 'S', vulnerability: 'NS', multiplier: 1, tricks: 8 })
        .nsScore,
    ).toBe(-100);

    // Deal B: 3NT exact (+600) / +1 (+630) vs 4S -1 (-100)
    expect(
      calculateDuplicateScore({ level: 3, strain: 'NT', declarer: 'S', vulnerability: 'NS', multiplier: 1, tricks: 9 })
        .nsScore,
    ).toBe(600);
    expect(
      calculateDuplicateScore({ level: 3, strain: 'NT', declarer: 'S', vulnerability: 'NS', multiplier: 1, tricks: 10 })
        .nsScore,
    ).toBe(630);
    expect(
      calculateDuplicateScore({ level: 4, strain: 'S', declarer: 'N', vulnerability: 'NS', multiplier: 1, tricks: 9 })
        .nsScore,
    ).toBe(-100);
  });
});
