import { cardsFromCodes, parseCallCode } from '../core/cards';
import type { AgreementProfile, Deal, Puzzle } from '../core/types';
import type { ScenarioPackage } from './gameScenarios';

export const B1_PROFILE: AgreementProfile = {
  id: 'b1-grand-slam-profile-v1',
  version: 1,
  title: 'Büyük Şilem (0314 RKCB Sonrası)',
  baseSystem: '5/5 anahtar kart ve ♠Q bizde.',
  scopeNote: '13. lövenin güvenilir kaynağına odaklan.',
  trumpStatus: '5/5 anahtar kart + ♠Q tamam.',
  fourNtMeaning: 'rkcb_0314',
  meanings: [
    { callCode: '4NT', speakerLabel: 'Güney', meaning: '0314 RKCB.' },
    { callCode: '5H', speakerLabel: 'Kuzey', meaning: '2 anahtar kart (tümü tamam).' },
    { callCode: '5NT', speakerLabel: 'Güney', meaning: 'Papaz/renk sorgusu.' },
  ],
};

/* ==================== B1a: Reliable 13th Trick (7♠) ==================== */
export const B1A_DEAL: Deal = {
  id: 'b1a-deal-v1',
  version: 1,
  dealer: 'S',
  vulnerability: 'NS',
  hands: {
    // Güney (Oyuncu): 19 HCP, 5-3-3-2
    S: cardsFromCodes(['SA', 'SK', 'SQ', 'S9', 'S4', 'HA', 'H6', 'H2', 'DQ', 'DJ', 'D3', 'CK', 'C5']),
    // Kuzey (Ortak): 12 HCP, 3-2-5-3
    N: cardsFromCodes(['SJ', 'S7', 'S3', 'H8', 'H5', 'DA', 'DK', 'D9', 'D6', 'D2', 'CA', 'C8', 'C4']),
    // Batı: 5 HCP, 3-4-2-4
    W: cardsFromCodes(['ST', 'S6', 'S2', 'HK', 'HJ', 'H9', 'H4', 'D8', 'D4', 'CJ', 'C7', 'C6', 'C2']),
    // Doğu: 4 HCP, 2-4-3-4
    E: cardsFromCodes(['S8', 'S5', 'HQ', 'HT', 'H7', 'H3', 'DT', 'D7', 'D5', 'CQ', 'CT', 'C9', 'C3']),
  },
  reviewStatus: 'pending_bridge_review',
  sourceNote: 'Özgün tasarım tohumu (B1a) — briç incelemesi bekliyor; gerçek turnuva verisi değildir.',
};

export const B1A_PUZZLE: Puzzle = {
  id: 'b1a-puzzle',
  version: 1,
  code: 'B1a',
  topic: 'Büyük şilem',
  title: 'Güvenilir 13. löve: 6♠ mi, 7♠ mi?',
  subtitle: 'Ortak 6♦ (♦K) dedi',
  dealId: B1A_DEAL.id,
  profileId: B1_PROFILE.id,
  variantGroup: 'B1',
  evaluationMode: 'rubric',
  auctionPrefix: [
    { seat: 'S', call: parseCallCode('1S') },
    { seat: 'W', call: parseCallCode('Pass') },
    { seat: 'N', call: parseCallCode('2D') },
    { seat: 'E', call: parseCallCode('Pass') },
    { seat: 'S', call: parseCallCode('2S') },
    { seat: 'W', call: parseCallCode('Pass') },
    { seat: 'N', call: parseCallCode('3S') },
    { seat: 'E', call: parseCallCode('Pass') },
    { seat: 'S', call: parseCallCode('4NT') },
    { seat: 'W', call: parseCallCode('Pass') },
    { seat: 'N', call: parseCallCode('5H') },
    { seat: 'E', call: parseCallCode('Pass') },
    { seat: 'S', call: parseCallCode('5NT') },
    { seat: 'W', call: parseCallCode('Pass') },
    { seat: 'N', call: parseCallCode('6D') },
    { seat: 'E', call: parseCallCode('Pass') },
  ],
  actingSeat: 'S',
  allowedCalls: ['6S', '7S'],
  visibleInfoNote: '5/5 anahtar kart + ♠Q; ortak 6♦ (♦K).',
  rationaleOptions: [
    {
      id: 'b1a_running_diamonds',
      label: '♦AKQJ yürür; 13. löve empasa bağlı değil.',
      category: 'core',
    },
    {
      id: 'b1a_all_kc_plus_entries',
      label: 'Kozlar tamam; kayıplar karoya atılır.',
      category: 'core',
    },
    {
      id: 'b1a_safe_small_slam',
      label: 'Temkinli kalıp 6♠ söylemek isterim.',
      category: 'defensible_alt',
    },
    {
      id: 'b1a_all_aces_always_7',
      label: 'Tüm aslar bizdeyse hep 7♠ denir.',
      category: 'misconception',
    },
  ],
  callRubric: {
    '7S': {
      callCode: '7S',
      grade: 'tercih_edilen',
      shortHint: '13. löve empastan mı, yürüyen karodan mı?',
      summary: 'Yürüyen ♦AKQJ ile 13 hazır löve; 7♠ (+2210).',
    },
    '6S': {
      callCode: '6S',
      grade: 'savunulabilir',
      shortHint: 'Karoların kaç löve üreteceğini yeniden say.',
      summary: '6♠ güvenli (+1460) ama +750 masada kalır.',
    },
  },
  acceptedCallsSummary: 'Tercih: 7♠ • Savunulabilir: 6♠.',
  continuationNote: 'Deklaran Güney, ilk atak Batı.',
  whatWouldChange: '13. löve tek empasa kalsaydı 6♠ (bak: B1b).',
  comparisons: [
    {
      callCode: '7S',
      title: '7♠ Büyük Şilem',
      targetTricks: 13,
      stoppersAndEntries: 'Kozlar toplandıktan sonra ♦AKQJ ile geçişler rahatça sağlanır; tüm kayıp körler karoya atılır.',
      trumpAndShape: '5-3 pik uyumu, ♠AKQJ bizde; 5’li karo destekli yürüyen renk.',
      likelyLead: 'Batı’dan kör veya koz atağı.',
      extraTrickPlan: '5 koz + 5 karo + ♥A + ♣AK = 13 hazır löve (normal 3-2 / 4-1 karo dağılımında bile son derece sağlam).',
      riskSummary: 'Çok nadir 5-0 karo bozukluğu dışında 13 löve güvenilirdir.',
      outcomes: [
        {
          id: 'b1a-7s-make',
          label: '7♠ tam',
          callCode: '7S',
          tricks: 13,
          conditionLabel: 'Koşullu: karolar yürüdüğünde',
          lineExplanation: 'Zonda +2210; 6♠ +1 (+1460) skoruna göre +750 ham skor farkı sağlar.',
          sourceType: 'aciklamali_analiz',
        },
      ],
    },
    {
      callCode: '6S',
      title: '6♠ Küçük Şilem',
      targetTricks: 12,
      stoppersAndEntries: 'Aynı el aynı şekilde 13 löve alır.',
      trumpAndShape: 'Büyük şilem bonusu masada bırakılır.',
      likelyLead: 'Batı’dan kör veya koz atağı.',
      extraTrickPlan: '13 löve zaten alınır.',
      riskSummary: 'Batma riski sıfıra yakın ama +750 büyük şilem bonusu kaçar.',
      outcomes: [
        {
          id: 'b1a-6s-over',
          label: '6♠ +1',
          callCode: '6S',
          tricks: 13,
          conditionLabel: 'Koşullu: aynı 13 löve ile',
          lineExplanation: 'Zonda +1460 (7♠ tamdan 750 puan düşük).',
          sourceType: 'aciklamali_analiz',
        },
      ],
    },
  ],
  matchpointNote: 'Gerçek turnuva verisi yok — çiftler (matchpoints) yüzdesi gösterilmez.',
  reviewAssumptionsForReviewer: [
    'B1a 52 kart dağılımı özgün taslaktır; Mehmet tarafından kontrol edilmelidir.',
    '5SA → 6♦ (♦K) sonrasında ♦AKQJ’nin yürüyen 13. löve kaynağı sayılması ve 7♠’in tercih edilmesi doğrulanmalıdır.',
  ],
  skillTags: ['buyuk-silem', '13-love-kaynagi', 'yuruyen-renk'],
  difficulty: 'orta',
  reviewStatus: 'pending_bridge_review',
};

/* ==================== B1b: Single Finesse 13th Trick (6♠) ==================== */
export const B1B_DEAL: Deal = {
  id: 'b1b-deal-v1',
  version: 1,
  dealer: 'S',
  vulnerability: 'NS',
  hands: {
    // Güney (Oyuncu): 19 HCP, 5-3-3-2
    S: cardsFromCodes(['SA', 'SK', 'SQ', 'S9', 'S4', 'HA', 'HQ', 'H3', 'DK', 'D8', 'D5', 'CJ', 'C4']),
    // Kuzey (Ortak): 14 HCP, 3-3-3-4
    N: cardsFromCodes(['SJ', 'S7', 'S3', 'H8', 'H5', 'H2', 'DA', 'D6', 'D2', 'CA', 'CK', 'CQ', 'C5']),
    // Batı: 4 HCP, 3-4-3-3 (♥K behind ♥AQ → finesse loses!)
    W: cardsFromCodes(['ST', 'S6', 'S2', 'HK', 'H9', 'H6', 'H4', 'DJ', 'D9', 'D3', 'CT', 'C8', 'C3']),
    // Doğu: 3 HCP, 2-3-4-4
    E: cardsFromCodes(['S8', 'S5', 'HJ', 'HT', 'H7', 'DQ', 'DT', 'D7', 'D4', 'C9', 'C7', 'C6', 'C2']),
  },
  reviewStatus: 'pending_bridge_review',
  sourceNote: 'Özgün tasarım tohumu (B1b) — briç incelemesi bekliyor; gerçek turnuva verisi değildir.',
};

export const B1B_PUZZLE: Puzzle = {
  id: 'b1b-puzzle',
  version: 1,
  code: 'B1b',
  topic: 'Büyük şilem',
  title: 'Tek empasa 13. löve: 6♠ mi, 7♠ mi?',
  subtitle: 'Ortak 6♣ (♣K) dedi, ♥K belirsiz',
  dealId: B1B_DEAL.id,
  profileId: B1_PROFILE.id,
  variantGroup: 'B1',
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
    { seat: 'N', call: parseCallCode('5H') },
    { seat: 'E', call: parseCallCode('Pass') },
    { seat: 'S', call: parseCallCode('5NT') },
    { seat: 'W', call: parseCallCode('Pass') },
    { seat: 'N', call: parseCallCode('6C') },
    { seat: 'E', call: parseCallCode('Pass') },
  ],
  actingSeat: 'S',
  allowedCalls: ['6S', '7S'],
  visibleInfoNote: '5/5 anahtar kart + ♠Q; ♥K bilinmiyor.',
  rationaleOptions: [
    {
      id: 'b1b_single_finesse_13',
      label: '13. löve tek kritik ♥Q empasına bağlı.',
      category: 'core',
    },
    {
      id: 'b1b_poor_risk_reward',
      label: 'Kayıp (−1530), kazançtan (+750) büyük.',
      category: 'core',
    },
    {
      id: 'b1b_all_kc_always_7',
      label: '5/5 anahtar kartta hep 7♠ denir.',
      category: 'misconception',
    },
    {
      id: 'b1b_made_means_correct',
      label: 'Empas tutarsa 7♠ doğru sayılır.',
      category: 'misconception',
    },
  ],
  callRubric: {
    '6S': {
      callCode: '6S',
      grade: 'tercih_edilen',
      shortHint: '13. löve tek ~%50 empasa kalıyorsa 6♠ riskini tart.',
      summary: 'Aşağı risk (−1530), kazançtan (+750) büyük; 6♠ doğru.',
    },
    '7S': {
      callCode: '7S',
      grade: 'daha_zayif',
      shortHint: '13. löve hazır mı, tek empasa mı bağlı?',
      summary: 'Yapıldı diye doğru, battı diye yanlış sayılmaz.',
    },
  },
  acceptedCallsSummary: 'Tercih: 6♠ • Zayıf: 7♠.',
  continuationNote: 'Deklaran Güney, ilk atak Batı. Nötr ~%50 varsayımı.',
  whatWouldChange: 'Ortak ♥K veya yürüyen renk gösterseydi 7♠ (bak: B1a).',
  comparisons: [
    {
      callCode: '6S',
      title: '6♠ Küçük Şilem',
      targetTricks: 12,
      stoppersAndEntries: '12 hazır löve (5 pik + 3 sinek + 2 karo + 1 kör + 1 çaka/uzunluk) garantiye alınır.',
      trumpAndShape: '5-3 pik uyumu, ♥K dışarıda.',
      likelyLead: 'Batı’dan ♣ veya ♦ atağı.',
      extraTrickPlan: 'Empas tutmazsa 6♠ tam (+1430), tutarsa 6♠ +1 (+1460).',
      riskSummary: 'Şilem bonusu güvenle korunur.',
      outcomes: [
        {
          id: 'b1b-6s-make',
          label: '6♠ tam (empas tutmazsa)',
          callCode: '6S',
          tricks: 12,
          conditionLabel: 'Koşullu: ♥K Batı’da — empas tutmaz',
          lineExplanation: 'Bu kart dağılımında ♥K Batı’dadır; 6♠ tam güvenle +1430 yazar.',
          sourceType: 'aciklamali_analiz',
        },
        {
          id: 'b1b-6s-over',
          label: '6♠ +1 (empas tutsaydı)',
          callCode: '6S',
          tricks: 13,
          conditionLabel: 'Koşullu karşılaştırma: empas tutsaydı',
          lineExplanation: 'Empas tutarsa +1460 (7♠ tamdan 750 puan düşük ham skor farkı).',
          sourceType: 'aciklamali_analiz',
        },
      ],
    },
    {
      callCode: '7S',
      title: '7♠ Büyük Şilem',
      targetTricks: 13,
      stoppersAndEntries: '13. löve için ♥Q empası zorunludur; başka giriş/sıkıştırma garantisi yoktur.',
      trumpAndShape: '5-3 pik ve ♣AKQ ama kör kaybı açık.',
      likelyLead: 'Batı’dan koz veya ♣ atağı.',
      extraTrickPlan: '♥Q empası tutarsa 13 löve (+2210), tutmazsa 12 löve (−100).',
      riskSummary: 'Ham skor farkı: tutarsa +750, tutmazsa −1530. Bu fark tek başına çiftler yüzdesi veya evrensel karar eşiği değildir.',
      outcomes: [
        {
          id: 'b1b-7s-down',
          label: '7♠ −1 (bu elde: empas tutmaz)',
          callCode: '7S',
          tricks: 12,
          conditionLabel: 'Koşullu: ♥K Batı’da olduğu için ♥Q empası kaybeder',
          lineExplanation: 'Zonda −100; 6♠ tam (+1430) ile arada −1530 puanlık ham skor farkı oluşur.',
          sourceType: 'aciklamali_analiz',
        },
        {
          id: 'b1b-7s-make',
          label: '7♠ tam (empas tutsaydı)',
          callCode: '7S',
          tricks: 13,
          conditionLabel: 'Koşullu karşılaştırma: empas tutsaydı',
          lineExplanation: 'Empas tutarsa +2210 (+750 fark); ancak bu bilgi karar anında yoktu.',
          sourceType: 'aciklamali_analiz',
        },
      ],
    },
  ],
  matchpointNote: 'Gerçek turnuva verisi yok — çiftler (matchpoints) yüzdesi gösterilmez.',
  reviewAssumptionsForReviewer: [
    'B1b 52 kart dağılımı özgün taslaktır; Mehmet tarafından kontrol edilmelidir.',
    'Bu dağılımda ♣AKQ üzerinde ♦ veya ♥ atarak başka bir sıkıştırma/empas dışı oyun hattı olup olmadığı double-dummy olarak teyit edilmelidir.',
    '“+750 vs −1530 ham skor farkı” değerlerinin IMPLEMENTATION.md kontrol tablosuyla birebir eşleştiği doğrulanmalıdır.',
  ],
  skillTags: ['buyuk-silem', 'tek-empas', 'sonuc-vs-karar'],
  difficulty: 'orta',
  reviewStatus: 'pending_bridge_review',
};

export const GRAND_SLAM_SCENARIOS: ScenarioPackage[] = [
  { deal: B1A_DEAL, profile: B1_PROFILE, puzzle: B1A_PUZZLE },
  { deal: B1B_DEAL, profile: B1_PROFILE, puzzle: B1B_PUZZLE },
];
