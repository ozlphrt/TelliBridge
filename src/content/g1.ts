import { cardsFromCodes, parseCallCode } from '../core/cards';
import type { AgreementProfile, Deal, Puzzle } from '../core/types';

export const G1_DEAL: Deal = {
  id: 'g1-deal-v1',
  version: 1,
  dealer: 'S',
  vulnerability: 'NS',
  hands: {
    // Güney (Açıcı / Oyuncu): 14 HCP, 4-4-2-3
    S: cardsFromCodes([
      'SK', 'ST', 'S8', 'S4',
      'HA', 'HQ', 'H7', 'H3',
      'DK', 'D5',
      'CQ', 'C8', 'C3',
    ]),
    // Kuzey (Cevapçı / Ortak): 11 HCP, 4-2-4-3
    N: cardsFromCodes([
      'SA', 'SQ', 'S6', 'S2',
      'H8', 'H5',
      'DA', 'DT', 'D9', 'D4',
      'CJ', 'C7', 'C4',
    ]),
    // Batı: 8 HCP, 3-3-3-4
    W: cardsFromCodes([
      'SJ', 'S7', 'S3',
      'HJ', 'H9', 'H4',
      'DQ', 'D8', 'D2',
      'CA', 'CT', 'C9', 'C5',
    ]),
    // Doğu: 7 HCP, 2-4-4-3
    E: cardsFromCodes([
      'S9', 'S5',
      'HK', 'HT', 'H6', 'H2',
      'DJ', 'D7', 'D6', 'D3',
      'CK', 'C6', 'C2',
    ]),
  },
  reviewStatus: 'pending_bridge_review',
  sourceNote: 'Özgün tasarım tohumu (G1) — briç incelemesi bekliyor; gerçek turnuva verisi değildir.',
};

export const G1_PROFILE: AgreementProfile = {
  id: 'g1-profile-v1',
  version: 1,
  title: 'Beşli Majör / 2/1 — G1 Karo Daveti',
  baseSystem: '5’li majör / 2/1 profili.',
  scopeNote: 'Yalnız bu profile özel: 3♦’ün evrensel bir anlamı yoktur.',
  trumpStatus: '4-4 pik uyumu.',
  fourNtMeaning: 'none',
  meanings: [
    { callCode: '1C', speakerLabel: 'Güney (Sen)', meaning: '3+ sinek; keser vadetmez.' },
    { callCode: '1S', speakerLabel: 'Kuzey (Ortak)', meaning: '4+ pik, 6+ HCP.' },
    { callCode: '2S', speakerLabel: 'Güney (Sen)', meaning: '4’lü pik, ~12–14 HCP.' },
    { callCode: '3D', speakerLabel: 'Kuzey (Ortak)', meaning: 'Zon daveti (~10–11) ve karo değerleri.' },
  ],
};

export const G1_PUZZLE: Puzzle = {
  id: 'g1-puzzle',
  version: 1,
  code: 'G1',
  topic: 'Zon',
  title: 'Karo daveti sonrası zon seçimi',
  subtitle: '1♣ – 1♠ – 2♠ – 3♦ → ?',
  dealId: G1_DEAL.id,
  profileId: G1_PROFILE.id,
  auctionPrefix: [
    { seat: 'S', call: parseCallCode('1C') },
    { seat: 'W', call: parseCallCode('Pass') },
    { seat: 'N', call: parseCallCode('1S') },
    { seat: 'E', call: parseCallCode('Pass') },
    { seat: 'S', call: parseCallCode('2S') },
    { seat: 'W', call: parseCallCode('Pass') },
    { seat: 'N', call: parseCallCode('3D') },
    { seat: 'E', call: parseCallCode('Pass') },
  ],
  actingSeat: 'S',
  allowedCalls: ['3S', '3NT', '4S'],
  visibleInfoNote: '1♣ keser vermez; 3♦ yalnız bu elde karo değerli davet.',
  rationaleOptions: [
    {
      id: 'r_max_and_diamond_fit',
      label: '14 HCP üst sınır ve ♦K5 iyi oturuyor.',
      category: 'core',
    },
    {
      id: 'r_club_risk_no_promise',
      label: '1♣ keser vermez; ♣Q83 3SA’da kırılgan.',
      category: 'core',
    },
    {
      id: 'r_balanced_choice_of_games',
      label: '4-4-2-3 ve ♥AQ: 3SA oyun seçimi teklifi.',
      category: 'defensible_nt',
    },
    {
      id: 'r_3d_guarantees_run',
      label: '3♦ kesin uzun karo ve keser garanti eder.',
      category: 'misconception',
    },
    {
      id: 'r_1c_guarantees_clubs',
      label: '1♣ açtığım için sinek güvende.',
      category: 'misconception',
    },
    {
      id: 'r_minimum_stop',
      label: '14 HCP sınırda; 3♠ daha güvenli.',
      category: 'misconception',
    },
  ],
  callRubric: {
    '4S': {
      callCode: '4S',
      grade: 'tercih_edilen',
      shortHint: 'Karo uyumu iyi; 3SA için sinek keserini de kontrol et.',
      summary: '14 HCP üst sınır + ♦K5 uyumu; ♣ belirsizken 4♠ en sağlam zon.',
    },
    '3NT': {
      callCode: '3NT',
      grade: 'savunulabilir',
      shortHint: 'Kör keserine baktın; sinek keserini de kontrol et.',
      summary: '4-4-2-3 ile 3SA oyun seçimi savunulabilir; ♣Q83 kırılgandır.',
    },
    '3S': {
      callCode: '3S',
      grade: 'daha_zayif',
      shortHint: '2♠ zaten alt aralığı anlattı; 14 HCP ve ♦K5’i yeniden tart.',
      summary: 'Kırmızıda 14 HCP ve ♦K5 ile 3♦ davetini reddetmek pasif kalır.',
    },
  },
  acceptedCallsSummary: 'Tercih: 4♠ • Savunulabilir: 3SA • Zayıf: 3♠.',
  continuationNote: '3SA teklifine ortak pas geçer veya 4♠’e düzeltir (G2a/G2b).',
  whatWouldChange: 'Sağlam ♣ keseriyle 3SA öne çıkardı; 12 HCP ve ♦xx ile 3♠.',
  comparisons: [
    {
      callCode: '4S',
      title: '4♠ Kontratı',
      targetTricks: 10,
      stoppersAndEntries: 'Keser riski düşük; koz ve ♦AK geçişli.',
      trumpAndShape: '4-4 pik (♠K1084 / ♠AQ62).',
      likelyLead: 'Doğu’dan ♦ veya ♣.',
      extraTrickPlan: '♥Q empası veya ♦ düzeniyle 10. löve.',
      riskSummary: 'Tek zayıf renkten anında batma riski az.',
      outcomes: [
        {
          id: 'g1-4s-make',
          label: '4♠ tam',
          callCode: '4S',
          tricks: 10,
          conditionLabel: 'Makul oyun hattı',
          lineExplanation: 'En fazla 2 ♣ ve 1 ♥/♦ kaybıyla 10 löve.',
          sourceType: 'aciklamali_analiz',
        },
      ],
    },
    {
      callCode: '3NT',
      title: '3SA Kontratı',
      targetTricks: 9,
      stoppersAndEntries: '♥AQ sağlam; ♣Q83 Batı’nın atağında kırılgan.',
      trumpAndShape: 'Dengeli eller; 4-4 pik avantajı kullanılmaz.',
      likelyLead: 'Batı’dan ♣ atağı.',
      extraTrickPlan: '6 hazır löve + 4. pik, ♦ ve ♥Q empası.',
      riskSummary: '+600 ile −100 salınımı; 4♠ tam (+620) daha yüksek.',
      outcomes: [
        {
          id: 'g1-3nt-make',
          label: '3SA tam',
          callCode: '3NT',
          tricks: 9,
          conditionLabel: 'Doğru sırayla 9 löve',
          lineExplanation: '4♠ + 2♦ + 2♥ + 1♣ = 9 löve.',
          sourceType: 'aciklamali_analiz',
        },
        {
          id: 'g1-3nt-down',
          label: '3SA −1',
          callCode: '3NT',
          tricks: 8,
          conditionLabel: '♣ atağında tempo kaybı',
          lineExplanation: '3 ♣ + erken el kaybıyla 8 löve.',
          sourceType: 'aciklamali_analiz',
        },
      ],
    },
  ],
  matchpointNote: 'Gerçek turnuva verisi yok — çiftler (matchpoints) yüzdesi gösterilmez.',
  reviewAssumptionsForReviewer: [
    'G1 52 kart dağılımı (Güney 14 HCP 4-4-2-3, Kuzey 11 HCP 4-2-4-3, Batı 8 HCP, Doğu 7 HCP) özgün bir taslaktır; Mehmet tarafından onaylanmalıdır.',
    'Anlaşma sınırı: 1♣ (3+, keser vadetmez) – 1♠ (4+, 6+) – 2♠ (4’lü destek, ~12–14) – 3♦ (~10–11 zon daveti ve karo değerleri). Mehmet’in 3♦ pratiğiyle örtüştüğü doğrulanmalıdır.',
    'Rubrik varsayımı: Bu el için 4♠ “tercih edilen”, 3SA “savunulabilir” (oyun seçimi teklifi), 3♠ “daha zayıf” olarak işaretlendi. 3SA’nın bu elde gerçekten savunulabilir kabul edilip edilmeyeceği gözden geçirilmelidir.',
    'Kuzey’deki ♦A1094 ve ♣J74 değerlerinin 3♦ zon daveti için doğru ağırlıkta olup olmadığı doğrulanmalıdır.',
    '4♠ ve 3SA için verilen koşullu löve hatları (özellikle ♣ atağına karşı 3SA’da 9 vs 8 löve ve 4♠’te 10 löve) gerçek oyun analiziyle (double-dummy ve pratik masa oyunu açısından) Mehmet tarafından teyit edilmelidir.',
  ],
  skillTags: ['zon-daveti', 'ortaklik-anlasmasi', '3sa-vs-4pik', 'keser-kontrolu'],
  difficulty: 'orta',
  reviewStatus: 'pending_bridge_review',
};

export function getG1PuzzleKey(): string {
  return `${G1_PUZZLE.id}@v${G1_PUZZLE.version}`;
}
