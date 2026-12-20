import { cardsFromCodes, parseCallCode } from '../core/cards';
import type { AgreementProfile, Deal, Puzzle } from '../core/types';
import type { ScenarioPackage } from './gameScenarios';

/* ==================== S1: 0314 RKCB Response ==================== */
export const S1_DEAL: Deal = {
  id: 's1-deal-v1',
  version: 1,
  dealer: 'N',
  vulnerability: 'NS',
  hands: {
    // Güney (Cevapçı / Oyuncu): 14 HCP, 4-2-5-2 — 2 key cards (♠K, ♦A) + ♠Q
    S: cardsFromCodes(['SK', 'SQ', 'S9', 'S4', 'H8', 'H5', 'DA', 'DK', 'DJ', 'D7', 'D3', 'CJ', 'C6']),
    // Kuzey (Açıcı / Soran): 16 HCP, 5-4-2-2 — 3 key cards (♠A, ♥A, ♣A)
    N: cardsFromCodes(['SA', 'SJ', 'ST', 'S6', 'S2', 'HA', 'HK', 'H6', 'H3', 'D8', 'D4', 'CA', 'C9']),
    // Batı: 5 HCP, 2-4-3-4
    W: cardsFromCodes(['S8', 'S5', 'HQ', 'H9', 'H7', 'H2', 'DT', 'D6', 'D2', 'CK', 'CT', 'C5', 'C2']),
    // Doğu: 5 HCP, 2-3-3-5
    E: cardsFromCodes(['S7', 'S3', 'HJ', 'HT', 'H4', 'DQ', 'D9', 'D5', 'CQ', 'C8', 'C7', 'C4', 'C3']),
  },
  reviewStatus: 'pending_bridge_review',
  sourceNote: 'Özgün tasarım tohumu (S1) — briç incelemesi bekliyor; gerçek turnuva verisi değildir.',
};

export const S1_PROFILE: AgreementProfile = {
  id: 'rkcb-0314-spades-v1',
  version: 1,
  title: 'Pik Kozda 0314 RKCB',
  baseSystem: 'Koz pik; araya girişsiz.',
  scopeNote: 'Yalnız 0314 RKCB (1430 değil).',
  trumpStatus: 'Anahtar kartlar: 4 as + ♠K (5 adet).',
  fourNtMeaning: 'rkcb_0314',
  rkcbNote: '5♣=0/3 • 5♦=1/4 • 5♥=2 Q yok • 5♠=2 Q var.',
  meanings: [
    { callCode: '4NT', speakerLabel: 'Ortak', meaning: '0314 anahtar kart sorusu.' },
    { callCode: '5C', speakerLabel: 'Cevap', meaning: '0 veya 3 anahtar kart.' },
    { callCode: '5D', speakerLabel: 'Cevap', meaning: '1 veya 4 anahtar kart.' },
    { callCode: '5H', speakerLabel: 'Cevap', meaning: '2 anahtar kart, ♠Q YOK.' },
    { callCode: '5S', speakerLabel: 'Cevap', meaning: '2 anahtar kart, ♠Q VAR.' },
  ],
};

export const S1_PUZZLE: Puzzle = {
  id: 's1-puzzle',
  version: 1,
  code: 'S1',
  topic: 'Küçük şilem',
  title: '0314 RKCB cevabı (pik koz)',
  subtitle: 'Anahtar kartlar: 4 as + ♠K',
  dealId: S1_DEAL.id,
  profileId: S1_PROFILE.id,
  evaluationMode: 'rkcb_0314',
  rkcbConfig: {
    trumpSuit: 'S',
    keyCardsHeld: 2,
    hasQueen: true,
    expectedCall: '5S',
  },
  auctionPrefix: [
    { seat: 'N', call: parseCallCode('1S') },
    { seat: 'E', call: parseCallCode('Pass') },
    { seat: 'S', call: parseCallCode('2D') },
    { seat: 'W', call: parseCallCode('Pass') },
    { seat: 'N', call: parseCallCode('2S') },
    { seat: 'E', call: parseCallCode('Pass') },
    { seat: 'S', call: parseCallCode('3S') },
    { seat: 'W', call: parseCallCode('Pass') },
    { seat: 'N', call: parseCallCode('4NT') },
    { seat: 'E', call: parseCallCode('Pass') },
  ],
  actingSeat: 'S',
  allowedCalls: ['5C', '5D', '5H', '5S'],
  visibleInfoNote: '0314 RKCB: ♠Q anahtar kart sayılmaz.',
  rationaleOptions: [
    {
      id: 's1_two_kc',
      label: '2 anahtar kart: ♦A ve ♠K (♠Q sayılmaz).',
      category: 'core',
    },
    {
      id: 's1_plus_queen',
      label: '0314’te 2 anahtar kart + ♠Q = 5♠.',
      category: 'core',
    },
    {
      id: 's1_queen_is_third_kc',
      label: '♠Q 3. anahtar karttır; 5♣ demeliyim.',
      category: 'misconception',
    },
    {
      id: 's1_1430_confusion',
      label: '1430 gibi 5♣ (1/4) demeliyim.',
      category: 'misconception',
    },
    {
      id: 's1_no_queen_reply',
      label: 'Damı göstermeden 5♥ demeliyim.',
      category: 'misconception',
    },
  ],
  callRubric: {
    '5S': {
      callCode: '5S',
      grade: 'tercih_edilen',
      shortHint: '♠K anahtar karttır, ♠Q değildir; 5♥/5♠ damı ayırır.',
      summary: 'Doğru: ♦A + ♠K ve ♠Q → 0314 cevabı 5♠.',
    },
    '5H': {
      callCode: '5H',
      grade: 'daha_zayif',
      shortHint: 'Anahtar kart sayısı doğru; ♠Q damını unutma.',
      summary: '5♥ “♠Q yok” demektir; ortağı yanıltır.',
    },
    '5C': {
      callCode: '5C',
      grade: 'daha_zayif',
      shortHint: 'Yalnız 4 as + ♠K say; ♠Q sayılmaz.',
      summary: '5♣ = 0/3; ♠Q sayıya katılmaz.',
    },
    '5D': {
      callCode: '5D',
      grade: 'daha_zayif',
      shortHint: '5♦ = 1/4; ♦A ile birlikte ♠K’yi de say.',
      summary: '5♦ = 1/4; elinde 2 anahtar kart var.',
    },
  },
  acceptedCallsSummary: 'Doğru: 5♠ (2 + ♠Q).',
  continuationNote: '5♠ sonrası Kuzey 6♠’e rahatça gider.',
  whatWouldChange: '♠Q yoksa 5♥; 1 anahtar kart varsa 5♦.',
  comparisons: [
    {
      callCode: '5S',
      title: '5♠ Cevabı → 6♠',
      targetTricks: 12,
      stoppersAndEntries: '5 anahtar kartın tamamı ve ♠Q elde; yan renk ♣K dışarıda.',
      trumpAndShape: '5-4 pik uyumu, eksiksiz koz onörleri.',
      likelyLead: 'Doğu’dan karo veya sinek atağı.',
      extraTrickPlan: '5 koz + ♥AK + ♦AK + ♣A + ♦ uzunluğu/çakaları ile 12 löve (6♠ tam = +1430).',
      riskSummary: '5♣ (0/3) denseydi ortak 6. anahtar kartı var sanıp 7♠’e (−100) çıkabilirdi.',
      outcomes: [
        {
          id: 's1-6s-make',
          label: '6♠ tam (doğru bilgiyle)',
          callCode: '5S',
          tricks: 12,
          conditionLabel: 'Not: 5♠ ara cevaptır; nihai kontrat Kuzey’in 6♠’idir.',
          lineExplanation: 'Aşağıdaki skor 5♠ seviyesinin (12 löve +1 = +680) teknik değeridir; doğru bilgiyle ortak 6♠’e (+1430) ulaşır.',
          sourceType: 'aciklamali_analiz',
        },
      ],
    },
    {
      callCode: '5H',
      title: '5♥ (Hatalı Cevap)',
      targetTricks: 11,
      stoppersAndEntries: 'Koz damı yok mesajı verilirse ortak şilemden vazgeçebilir.',
      trumpAndShape: 'Elinde ♠Q varken yok demek büyük yanılgıdır.',
      likelyLead: '—',
      extraTrickPlan: 'Sıralama açısından 5♥ cevabıyla 5♠’te durma riski doğar.',
      riskSummary: 'Gerçek koz gücünü eksik iletir; +1430 yerine +650 / +680’de kalınabilir.',
      outcomes: [
        {
          id: 's1-5h-stop',
          label: '5♥ tam (hatalı kontrat)',
          callCode: '5H',
          tricks: 11,
          conditionLabel: 'Koşullu: yanlış cevap yüzünden 5 seviyesinde kalınırsa',
          lineExplanation: '5♥ seviyesinde 11 löve (+650) şilem bonusunu (+750) kaçırır.',
          sourceType: 'aciklamali_analiz',
        },
      ],
    },
  ],
  matchpointNote: 'Gerçek turnuva verisi yok — çiftler (matchpoints) yüzdesi gösterilmez.',
  reviewAssumptionsForReviewer: [
    'S1 52 kart dağılımı özgün taslaktır; Mehmet tarafından kontrol edilmelidir.',
    '0314 RKCB tablosu ACBL referansıyla eşleştirilmiştir (5♣=0/3, 5♦=1/4, 5♥=2 Q yok, 5♠=2 Q var; 5SA temel tabloda yok).',
    'S1 karşılaştırma kartındaki nihai 6♠ (+1430) vs 5♠ (+680) sunumunun anlaşılır olup olmadığı gözden geçirilmelidir.',
  ],
  skillTags: ['rkcb-0314', 'anahtar-kart', 'koz-dami'],
  difficulty: 'orta',
  reviewStatus: 'pending_bridge_review',
};

/* ==================== S2: Stop at 5♠ Missing 2 Keycards ==================== */
export const S2_DEAL: Deal = {
  id: 's2-deal-v1',
  version: 1,
  dealer: 'S',
  vulnerability: 'NS',
  hands: {
    // Güney (Açıcı / Soran / Oyuncu): 16 HCP, 5-3-4-1 — 1 key card (♠K)
    S: cardsFromCodes(['SK', 'SJ', 'ST', 'S8', 'S4', 'HK', 'HQ', 'H7', 'DK', 'DQ', 'D9', 'D5', 'CQ']),
    // Kuzey (Cevapçı): 13 HCP, 4-2-3-4 — 2 key cards (♦A, ♣A) + ♠Q → answered 5♠
    N: cardsFromCodes(['SQ', 'S9', 'S6', 'S2', 'H8', 'H5', 'DA', 'D8', 'D3', 'CA', 'CK', 'C7', 'C4']),
    // Batı: 6 HCP, 2-4-3-4
    W: cardsFromCodes(['SA', 'S5', 'HJ', 'H9', 'H4', 'H2', 'DJ', 'D7', 'D2', 'CT', 'C8', 'C5', 'C2']),
    // Doğu: 5 HCP, 2-4-3-4
    E: cardsFromCodes(['S7', 'S3', 'HA', 'HT', 'H6', 'H3', 'DT', 'D6', 'D4', 'CJ', 'C9', 'C6', 'C3']),
  },
  reviewStatus: 'pending_bridge_review',
  sourceNote: 'Özgün tasarım tohumu (S2) — briç incelemesi bekliyor; gerçek turnuva verisi değildir.',
};

export const S2_PUZZLE: Puzzle = {
  id: 's2-puzzle',
  version: 1,
  code: 'S2',
  topic: 'Küçük şilem',
  title: '2 anahtar kart eksik: 5♠ duruş',
  subtitle: 'Sende 1 anahtar kart; ortak 5♠ dedi',
  dealId: S2_DEAL.id,
  profileId: S1_PROFILE.id,
  evaluationMode: 'rubric',
  auctionPrefix: [
    { seat: 'S', call: parseCallCode('1S') },
    { seat: 'W', call: parseCallCode('Pass') },
    { seat: 'N', call: parseCallCode('2C') },
    { seat: 'E', call: parseCallCode('Pass') },
    { seat: 'S', call: parseCallCode('2S') },
    { seat: 'W', call: parseCallCode('Pass') },
    { seat: 'N', call: parseCallCode('3S') },
    { seat: 'E', call: parseCallCode('Pass') },
    { seat: 'S', call: parseCallCode('4NT') },
    { seat: 'W', call: parseCallCode('Pass') },
    { seat: 'N', call: parseCallCode('5S') },
    { seat: 'E', call: parseCallCode('Pass') },
  ],
  actingSeat: 'S',
  allowedCalls: ['Pass', '6S'],
  visibleInfoNote: '1 anahtar kart (♠K) + ortak 5♠ (2 + ♠Q).',
  rationaleOptions: [
    {
      id: 's2_missing_two_kc',
      label: 'Toplam 3 anahtar kart; 2’si rakipte.',
      category: 'core',
    },
    {
      id: 's2_5s_can_be_passed',
      label: '5♠ pas geçilebilir; şilem söylenmez.',
      category: 'core',
    },
    {
      id: 's2_queen_fills_missing_ace',
      label: 'Koz damı eksik iki ası kapatır.',
      category: 'misconception',
    },
    {
      id: 's2_4nt_forces_slam',
      label: '4SA sorunca 6♠ zorunludur.',
      category: 'misconception',
    },
  ],
  callRubric: {
    Pass: {
      callCode: 'Pass',
      grade: 'tercih_edilen',
      shortHint: '1 + 2 = 3; rakipte kaç anahtar kart kaldı?',
      summary: 'İki anahtar kart (♠A, ♥A) eksik; 5♠’te durmak doğru.',
    },
    '6S': {
      callCode: '6S',
      grade: 'daha_zayif',
      shortHint: 'İki as dışarıdayken 12 löve nereden gelecek?',
      summary: '5♠ cevabına 6♠ demek iki ası defansa verir.',
    },
  },
  acceptedCallsSummary: 'Tercih: Pas (5♠) • Zayıf: 6♠.',
  continuationNote: '5♣/5♦/5♥ cevaplarında da pikte 5♠’te durulabilir.',
  whatWouldChange: 'Sende 2 anahtar kart olsaydı (toplam 4 + ♠Q) 6♠.',
  comparisons: [
    {
      callCode: 'Pass',
      title: '5♠ (Pas)',
      targetTricks: 11,
      stoppersAndEntries: 'Rakipte iki as (♠A ve ♥A) var; 5 seviyesinde yalnızca bu iki ası verip 11 löve alınır.',
      trumpAndShape: '5-4 pik ve ♠KQJT ile geri kalan tüm löveler bizim.',
      likelyLead: 'Batı’dan ♠A veya ♥/♦ atağı.',
      extraTrickPlan: '5♠ tam = 11 löve; iki as verildikten sonra ♣Q ve ♦AKQ akar.',
      riskSummary: 'Güvenli artı skor (+650).',
      outcomes: [
        {
          id: 's2-5s-make',
          label: '5♠ tam',
          callCode: 'Pass',
          tricks: 11,
          conditionLabel: 'Koşullu: rakipteki iki as verildikten sonra',
          lineExplanation: 'Zonda +650 yazarak 4SA sorusunun güvenlik kapısı görevini tamamlar.',
          sourceType: 'aciklamali_analiz',
        },
      ],
    },
    {
      callCode: '6S',
      title: '6♠ Kontratı',
      targetTricks: 12,
      stoppersAndEntries: 'Defans ♠A ve ♥A’yı hiç tereddüt etmeden alır.',
      trumpAndShape: 'Koz damı olsa bile iki as eksikken 12 löve çıkmaz.',
      likelyLead: 'Batı’dan ♣/♦/♥ atağı; ♠A ile ele geçince ♥A tahsil edilir.',
      extraTrickPlan: 'Eksik iki anahtar kartı kapatacak bir şikan yok.',
      riskSummary: 'Doğrudan batış (−100).',
      outcomes: [
        {
          id: 's2-6s-down',
          label: '6♠ −1',
          callCode: '6S',
          tricks: 11,
          conditionLabel: 'Koşullu: ♠A ve ♥A kaybı',
          lineExplanation: 'Zonda −100, 5♠ tam (+650) skoruna göre 750 puan kayıptır.',
          sourceType: 'aciklamali_analiz',
        },
      ],
    },
  ],
  matchpointNote: 'Gerçek turnuva verisi yok — çiftler (matchpoints) yüzdesi gösterilmez.',
  reviewAssumptionsForReviewer: [
    'S2 52 kart dağılımı özgün taslaktır; Mehmet tarafından kontrol edilmelidir.',
    'Soran elde 1 anahtar kartla 4SA sormadan önce olumsuz cevapta 5♠’te durulup durulamayacağını düşünme mesajı doğrulanmalıdır.',
  ],
  skillTags: ['rkcb-0314', '5s-durus', 'eksik-anahtar-kart'],
  difficulty: 'orta',
  reviewStatus: 'pending_bridge_review',
};

/* ==================== S3: Quantitative 4NT (NOT RKCB!) ==================== */
export const S3_DEAL: Deal = {
  id: 's3-deal-v1',
  version: 1,
  dealer: 'S',
  vulnerability: 'NS',
  hands: {
    // Güney (Açıcı / Oyuncu): 15 HCP, 4-3-3-3 (1NT minimum!)
    S: cardsFromCodes(['SK', 'SQ', 'S8', 'S4', 'HA', 'HJ', 'H7', 'DK', 'D9', 'D4', 'CQ', 'C8', 'C3']),
    // Kuzey (Cevapçı): 16 HCP, 3-3-4-3
    N: cardsFromCodes(['SA', 'SJ', 'S6', 'HK', 'HQ', 'H5', 'DQ', 'DJ', 'D7', 'D2', 'CK', 'C9', 'C4']),
    // Batı: 5 HCP, 3-3-3-4
    W: cardsFromCodes(['ST', 'S7', 'S3', 'HT', 'H8', 'H4', 'DT', 'D6', 'D3', 'CA', 'CJ', 'C6', 'C2']),
    // Doğu: 4 HCP, 3-4-3-3
    E: cardsFromCodes(['S9', 'S5', 'S2', 'H9', 'H6', 'H3', 'H2', 'DA', 'D8', 'D5', 'CT', 'C7', 'C5']),
  },
  reviewStatus: 'pending_bridge_review',
  sourceNote: 'Özgün tasarım tohumu (S3) — briç incelemesi bekliyor; gerçek turnuva verisi değildir.',
};

export const S3_PROFILE: AgreementProfile = {
  id: 'quant-4nt-v1',
  version: 1,
  title: '1SA – 4SA: Nicel Davet',
  baseSystem: '1SA = 15–17 dengeli; koz yok.',
  scopeNote: 'Bu 4SA RKCB değildir; nicel 6SA davetidir.',
  trumpStatus: 'Koz belirlenmedi.',
  fourNtMeaning: 'quantitative',
  meanings: [
    { callCode: '1NT', speakerLabel: 'Güney', meaning: '15–17 dengeli açış.' },
    { callCode: '4NT', speakerLabel: 'Kuzey', meaning: 'Nicel 6SA daveti (as sorusu DEĞİL).' },
  ],
};

export const S3_PUZZLE: Puzzle = {
  id: 's3-puzzle',
  version: 1,
  code: 'S3',
  topic: 'Küçük şilem',
  title: '4SA nicel davet (RKCB değil)',
  subtitle: '1SA – 4SA → 15 HCP ile karar',
  dealId: S3_DEAL.id,
  profileId: S3_PROFILE.id,
  evaluationMode: 'quantitative_4nt',
  auctionPrefix: [
    { seat: 'S', call: parseCallCode('1NT') },
    { seat: 'W', call: parseCallCode('Pass') },
    { seat: 'N', call: parseCallCode('4NT') },
    { seat: 'E', call: parseCallCode('Pass') },
  ],
  actingSeat: 'S',
  allowedCalls: ['Pass', '6NT', '5D'],
  visibleInfoNote: 'Koz yok: 4SA nicel davet (RKCB değil).',
  rationaleOptions: [
    {
      id: 's3_is_quantitative',
      label: 'Koz yok; 4SA nicel davettir, pas geçilir.',
      category: 'core',
    },
    {
      id: 's3_min_15_passes',
      label: '15 HCP 4-3-3-3 tam minimumdur.',
      category: 'core',
    },
    {
      id: 's3_must_answer_rkcb',
      label: '4SA hep RKCB’dir; 5♦ demeliyim.',
      category: 'misconception',
    },
    {
      id: 's3_accept_with_15',
      label: '15 HCP ile 6SA’ya çıkılır.',
      category: 'misconception',
    },
  ],
  callRubric: {
    Pass: {
      callCode: 'Pass',
      grade: 'tercih_edilen',
      shortHint: 'Koz yok; minimum 15 HCP’de pas geçilebilir.',
      summary: '15 HCP minimumla nicel 4SA davetine pas doğru.',
    },
    '6NT': {
      callCode: '6NT',
      grade: 'daha_zayif',
      shortHint: '15 HCP 4-3-3-3 davet kabulüne yeter mi?',
      summary: '31 HCP ve iki eksik asla 6SA batar.',
    },
    '5D': {
      callCode: '5D',
      grade: 'daha_zayif',
      shortHint: 'Anlaşmaya bak: bu 4SA RKCB mi, nicel davet mi?',
      summary: 'Nicel 4SA’ya 5♦ demek sistem karışıklığıdır.',
    },
  },
  acceptedCallsSummary: 'Tercih: Pas (4SA) • Zayıf: 6SA, 5♦.',
  continuationNote: '3SA→4SA’nın pikte RKCB olduğu profiller ayrıdır.',
  whatWouldChange: '17 HCP veya iyi 16 + 5’li renk olsaydı 6SA.',
  comparisons: [
    {
      callCode: 'Pass',
      title: '4SA (Pas)',
      targetTricks: 10,
      stoppersAndEntries: 'Dışarıda ♣A ve ♦A var; defans bu iki ası aldıktan sonra 11 löve K-G’nindir.',
      trumpAndShape: 'İki dengeli el (4-3-3-3 ve 3-3-4-3).',
      likelyLead: 'Batı’dan ♣2 veya ♠7 atağı.',
      extraTrickPlan: '3 pik + 3 kör + 3 karo + 2 sinek = 11 löve (4SA +1).',
      riskSummary: 'Güvenli artı skor (+660).',
      outcomes: [
        {
          id: 's3-4nt-make',
          label: '4SA +1',
          callCode: 'Pass',
          tricks: 11,
          conditionLabel: 'Koşullu: ♣A ve ♦A verildikten sonra',
          lineExplanation: 'Zonda +660; iki as dışarıdayken 6SA oynamaktan güvenlidir.',
          sourceType: 'aciklamali_analiz',
        },
      ],
    },
    {
      callCode: '6NT',
      title: '6SA Kontratı',
      targetTricks: 12,
      stoppersAndEntries: 'Rakipte iki as (♣A ve ♦A) vardır.',
      trumpAndShape: '4-3-3-3 + 3-3-4-3 toplam 31 HCP.',
      likelyLead: 'Batı’dan ♣ veya ♠ atağı.',
      extraTrickPlan: 'İki as dışarıdayken 12 löveye ulaşma şansı yok.',
      riskSummary: 'Doğrudan batış (−100).',
      outcomes: [
        {
          id: 's3-6nt-down',
          label: '6SA −1',
          callCode: '6NT',
          tricks: 11,
          conditionLabel: 'Koşullu: ♣A ve ♦A kaybı',
          lineExplanation: 'Zonda −100, 4SA +1 (+660) skoruna göre 760 puan kayıptır.',
          sourceType: 'aciklamali_analiz',
        },
      ],
    },
    {
      callCode: '5D',
      title: '5♦ (RKCB Yanılgısı)',
      targetTricks: 11,
      stoppersAndEntries: 'Ortak 4SA’yı nicel söylediği için 5♦’i uzun karo zannedip pas geçebilir.',
      trumpAndShape: 'Karo 4-3 (yalnız 7 kart).',
      likelyLead: 'Batı’dan sinek veya koz atağı.',
      extraTrickPlan: 'Zayıf 4-3 kozda 11 löve çok risklidir; ♣A ve ♦A kesin kayıp.',
      riskSummary: 'Sistem karışıklığı yüzünden gereksiz batış (−100).',
      outcomes: [
        {
          id: 's3-5d-down',
          label: '5♦ −1',
          callCode: '5D',
          tricks: 10,
          conditionLabel: 'Koşullu: 4-3 kozda 3 kayıp',
          lineExplanation: 'Nicel 4SA’ya RKCB cevabı vermenin bedeli (−100) veya daha kötü kontratlardır.',
          sourceType: 'aciklamali_analiz',
        },
      ],
    },
  ],
  matchpointNote: 'Gerçek turnuva verisi yok — çiftler (matchpoints) yüzdesi gösterilmez.',
  reviewAssumptionsForReviewer: [
    'S3 52 kart dağılımı özgün taslaktır; Mehmet tarafından kontrol edilmelidir.',
    'Bu senaryonun “nicel 4SA” ile “pikte RKCB” ayrımını netleştirmek için 1SA–4SA kullanıldığı doğrulanmalıdır (G1 davet profiliyle sessizce birleştirilmemiştir).',
  ],
  skillTags: ['nicel-4sa', 'rkcb-degil', 'ortaklik-anlasmasi'],
  difficulty: 'orta',
  reviewStatus: 'pending_bridge_review',
};

export const SLAM_SCENARIOS: ScenarioPackage[] = [
  { deal: S1_DEAL, profile: S1_PROFILE, puzzle: S1_PUZZLE },
  { deal: S2_DEAL, profile: S1_PROFILE, puzzle: S2_PUZZLE },
  { deal: S3_DEAL, profile: S3_PROFILE, puzzle: S3_PUZZLE },
];
