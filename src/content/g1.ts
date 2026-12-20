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
  title: 'G1 Egzersiz Profili — Zon Altında Durulmaz',
  baseSystem: '5’li majör / 2/1 temelli profil; pik uyumu kuruldu.',
  scopeNote:
    'Bu egzersizin varsayımı: pikler anlaşıldı ve ortaklık 3♦ sonrası zon altında durmayacak; soru yalnız “Hangi zon: 3SA mı, 4♠ mi?”. Bu 3♦’ün evrensel bir anlamı yoktur; zon altında durulabilen gerçek davet ihaleleri ayrı bir bulmacada işlenir.',
  trumpStatus: '4-4 pik uyumu (1♠ 4+, 2♠ 4’lü destek).',
  fourNtMeaning: 'none',
  meanings: [
    { callCode: '1C', speakerLabel: 'Güney (Sen)', meaning: '3+ sinek; sinek keseri vadetmez.' },
    { callCode: '1S', speakerLabel: 'Kuzey (Ortak)', meaning: '4+ pik, zon için yeterli ortaklık gücü.' },
    { callCode: '2S', speakerLabel: 'Güney (Sen)', meaning: '4’lü pik desteği, dengeli ~12–14 HCP.' },
    { callCode: '3D', speakerLabel: 'Kuzey (Ortak)', meaning: 'Yalnız bu egzersizde: karo değerleri ve zon seçimi (zon altında durulmaz).' },
  ],
};

export const G1_PUZZLE: Puzzle = {
  id: 'g1-puzzle',
  version: 2,
  code: 'G1',
  topic: 'Zon',
  title: 'Hangi zon: 3SA mı, 4♠ mi?',
  subtitle: '1♣ – 1♠ – 2♠ – 3♦ → zon seçimi',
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
  allowedCalls: ['3NT', '4S'],
  visibleInfoNote: 'Bu egzersizde zon altında durulmuyor; 1♣ keser vermez, 3♦ evrensel değil.',
  rationaleOptions: [
    {
      id: 'r_club_risk_no_promise',
      label: '1♣ keser vermez; ♣Q83 Batı atağına kırılgan.',
      category: 'core',
    },
    {
      id: 'r_spade_fit_and_ruffs',
      label: '♠K1084 + ♦K5 ile 4-4 pikte çaka ve koz kontrolü var.',
      category: 'core',
    },
    {
      id: 'r_balanced_choice_of_games',
      label: '4-4-2-3 ve ♥AQ ile 9 lövelik 3SA teklif ederim.',
      category: 'defensible_nt',
    },
    {
      id: 'r_1c_guarantees_clubs',
      label: '1♣ açtığım için sinek keserim güvende.',
      category: 'misconception',
    },
    {
      id: 'r_3d_guarantees_run',
      label: '3♦ her sistemde yürüyen karo ve keser gösterir.',
      category: 'misconception',
    },
  ],
  callRubric: {
    '4S': {
      callCode: '4S',
      grade: 'tercih_edilen',
      shortHint: '♠K1084 ve ♦K5 uyumunu gördün; 3SA’da ♣Q83’ün Batı atağına açıklığını da tart.',
      summary: '1♣ keser vadetmez; ♣Q83 kırılgan. ♠K1084 ve ♦K5 ile 4-4 pik kontrolü 4♠’i öne çıkarır.',
      reasoningFeedbackByGrade: {
        temel_unsurlari_kapsiyor: 'Doğru okudun: ♣Q83 3SA’da Batı atağına açıktır; ♠K1084 + ♦K5 ile 4-4 pikte çaka kontrolü 4♠’i destekler.',
        kismen: '4♠ güçlü; iki noktayı birlikte gör: ♣Q83’ün 3SA riski ve ♠K1084 + ♦K5’in 4-4 koz avantajı.',
        eksik: '4♠ güçlü olsa da gerekçen 1♣ veya 3♦ hakkında elimizde olmayan bir garanti varsayıyor.',
      },
    },
    '3NT': {
      callCode: '3NT',
      grade: 'savunulabilir',
      shortHint: '♥AQ ve 4-4-2-3 yapıya baktın; ama 1♣ keser vermez, ♣Q83 tek başına kırılgan.',
      summary: '4-4-2-3 yapı ve ♥AQ ile 3SA savunulabilir; ancak ♣Q83 Batı’nın sinek atağına kırılgandır.',
      reasoningFeedbackByGrade: {
        temel_unsurlari_kapsiyor: '4-4-2-3 ve ♥AQ ile 9 lövelik 3SA’yı savunman tutarlı; ♣Q83’ün sinek atağı riskini unutma.',
        kismen: 'Sinek riskini gördün; 3SA tercihini 4-4-2-3 yapı ve ♥AQ keseriyle gerekçelendir.',
        eksik: '3SA savunulabilir olsa da 1♣ sinek keseri, 3♦ ise kesin karo lövesi garanti etmez.',
      },
    },
  },
  acceptedCallsSummary: 'Tercih: 4♠ • Savunulabilir: 3SA.',
  continuationNote: 'Bu egzersizde soru yalnız 3SA vs 4♠; zon altı duruş ayrı bulmacadır.',
  whatWouldChange: 'Güney’de ♣Q83 yerine ♣A83/♣KJ3 ve 4-3-3-3 olsaydı 3SA öne çıkardı; ortakta 5’li pik veya kısa kör varsa 4♠ nettir.',
  postAnswerDisclaimer:
    'Tam bilgiyle çözüm sonrası analiz: bu kartlar karar anında bilinmiyordu ve diğer masalarda ne olduğunun garantisi değildir. İki kontrat da aynı sabit 52 kartlık elde (g1-deal-v1) karşılaştırılır.',
  comparisons: [
    {
      callCode: '4S',
      dealId: G1_DEAL.id,
      title: '4♠ Kontratı',
      targetTricks: 10,
      likelyLead: 'Doğu’dan ♣K/♣2 veya ♠5. Sinek atağında D-B yalnız ♣K ve ♣A’yı alır (2 löve).',
      extraTrickPlan:
        '10 löve: 3 koz (♠A, ♠K, ♠Q) + 2 kör (♥5→♥Q empası, ♥A) + 2 karo (♦K, ♦A) + 1 sinek (♣Q) + 2 çaka (♥3’e ♠2, 10. lövede ♠10).',
      ruffOrTrumpControl:
        'Üç tur koz (♠AKQ) 3-2 bölüşümde tüm rakip kozları toplar. Kuzey’deki son koz (♠2) Güney’in ♥3 kaybını çakar; Güney’deki son koz (♠10) ise ♥7 kaybından sonra gelen ♦/♥ dönüşünü kesip 4. kaybı önler.',
      stoppersAndEntries:
        '♣ 4-3 olduğu için ♣K–♣A sonrası ♣Q/♣J tutar; ♦A ve ♦K el geçişlerini rahatça sağlar.',
      trumpAndShape: '4-4 pik (♠AQ62 / ♠K1084), rakipte 3-2 (♠J73 / ♠95).',
      riskSummary: '4-4 koz kontrolü sayesinde sinek atağı 10 löveyi bozmaz; ♥K Doğu’da olduğu için ♥Q empası da tutar.',
      outcomes: [
        {
          id: 'g1-4s-make',
          label: '4♠ tam (10 löve)',
          callCode: '4S',
          tricks: 10,
          conditionLabel: 'Sabit el (g1-deal-v1) tam bilgi hattı',
          lineExplanation: 'D-B yalnız ♣K, ♣A ve ♥K alır; 10 löve = +620.',
          sourceType: 'aciklamali_analiz',
        },
      ],
    },
    {
      callCode: '3NT',
      dealId: G1_DEAL.id,
      title: '3SA Kontratı',
      targetTricks: 9,
      likelyLead: 'Batı’dan ♣5 (♣A1095): doğrudan kırılgan ♣Q83/♣J74 hattını vurur.',
      extraTrickPlan:
        '9 löve (tam bilgi hattı): 4 pik (♠AKQ10) + 2 karo (♦AK) + 2 kör (♥5→♥Q empası, ♥A) + 1 sinek (♣J).',
      ruffOrTrumpControl:
        'Sanzatuda çaka yok: ♣5→♣K ve ♣2→♣A/♣Q sonrası ♣J tek sinek tutucusudur. Batı’da ♣T9 tehdit kalır; ♦’ya girilip Batı ♦Q ile eli alırsa ♣’lar açılır.',
      stoppersAndEntries:
        '♥AQ sağlam, ama ♣Q83 tek başına ♣A1095/♣K karşısında kırılgandır; ♥5→♥Q empası için Kuzey’e geçiş zamanlaması kritiktir.',
      trumpAndShape: 'Dengeli 4-4-2-3 ve 4-2-4-3; ♠AKQ10 4 hazır löve.',
      riskSummary: 'Doğru sırayla 9 löve (+600); ♦ denenip tempo kaçarsa 8 löve (−100).',
      outcomes: [
        {
          id: 'g1-3nt-make',
          label: '3SA tam (9 löve)',
          callCode: '3NT',
          tricks: 9,
          conditionLabel: 'Sabit el (g1-deal-v1) — doğru sırayla ♥Q empası',
          lineExplanation: '4♠ + 2♦ + 2♥ + 1♣ = 9 löve (+600).',
          sourceType: 'aciklamali_analiz',
        },
        {
          id: 'g1-3nt-down',
          label: '3SA −1 (8 löve)',
          callCode: '3NT',
          tricks: 8,
          conditionLabel: 'Sabit el (g1-deal-v1) — ♦Q/tempo kaybı',
          lineExplanation: 'Batı ♦Q ile eli alıp ♣T9’u tahsil ederse 8 löve (−100).',
          sourceType: 'aciklamali_analiz',
        },
      ],
    },
  ],
  scoringIllustration: {
    title: 'Skor illüstrasyonu (K-G zonda, kontursuz — bu elin sonucu değil)',
    disclaimer: 'Bu sabit elde (g1-deal-v1) 3SA 10 löve almaz; +630 yalnız bir overtrick farkını göstermek için illüstrasyondur.',
    items: [
      {
        label: '3SA +1 (10 löve)',
        level: 3,
        strain: 'NT',
        declarer: 'S',
        tricks: 10,
        note: '4♠ tam’a göre +10 ham skor (illüstrasyon).',
      },
      {
        label: '4♠ tam (10 löve)',
        level: 4,
        strain: 'S',
        declarer: 'N',
        tricks: 10,
        note: 'Bu elde ulaşılan ana kontrat referansı.',
      },
      {
        label: '3♠ tam (9 löve)',
        level: 3,
        strain: 'S',
        declarer: 'N',
        tricks: 9,
        note: 'Zon altı karşılaştırma: −100 sonucu +140’ı ham skorda geçemez.',
      },
    ],
    rawScoreNote:
      'Aynı board için aynı yöne normalize gerçek turnuva sonuçları yoksa çiftler (%) üretilmez; −100 başka masadaki daha kötü batışları (−200 vb.) geçebilir ama ham skorda yapılan 3♠’ü (+140) geçemez.',
  },
  matchpointNote: 'Gerçek turnuva verisi yok — çiftler (matchpoints) yüzdesi gösterilmez.',
  reviewAssumptionsForReviewer: [
    'Sabit 52 kartlık el (g1-deal-v1): G 14 HCP ♠KT84 ♥AQ73 ♦K5 ♣Q83; K 11 HCP ♠AQ62 ♥85 ♦AT94 ♣J74; B 8 HCP ♠J73 ♥J94 ♦Q82 ♣AT95; D 7 HCP ♠95 ♥KT62 ♦J763 ♣K62.',
    'G1 egzersiz varsayımı: 1♣–1♠–2♠–3♦ sonrası zon altında durulmaz, soru yalnız 3SA vs 4♠. Gerçek davet eli ayrı senaryoya bırakılmıştır.',
    'Rubrik: 4♠ = tercih edilen, 3SA = savunulabilir (4-4-2-3 + ♥AQ). Mehmet bu dengenin bu elde doğru olup olmadığını teyit etmeli.',
    '4♠ double-dummy kontrolü: ♠AKQ sonrası ♥5→♥Q empası, ♥A, ♥3→♠2 çaka, ♦A/♦K ve ♥7 kaybı sonrası ♠10 çakasıyla 10 löve (+620).',
    '3SA double-dummy kontrolü: Batı ♣5 atağında ♣J geçişi ve ♥Q empasıyla 9 löve (+600); ♦Q/♣9 risk hattında 8 löve (−100).',
  ],
  skillTags: ['zon-secimi', 'ortaklik-anlasmasi', '3sa-vs-4pik', 'keser-kontrolu'],
  difficulty: 'orta',
  reviewStatus: 'pending_bridge_review',
};

export function getG1PuzzleKey(): string {
  return `${G1_PUZZLE.id}@v${G1_PUZZLE.version}`;
}
