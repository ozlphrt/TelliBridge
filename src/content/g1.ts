import { cardsFromCodes, parseCallCode } from '../core/cards';
import type {
  AgreementProfile,
  AuctionCall,
  CallGrade,
  CallRubricEntry,
  ContractComparisonSpec,
  Deal,
  EvaluationResult,
  Puzzle,
  RationaleOption,
  ReasoningGrade,
  ScoringIllustration,
} from '../core/types';

export type G1VariantId = 'primary' | 'paired_pass3nt';

export interface G1ScenarioVariant {
  id: G1VariantId;
  label: string;
  switchLabel: string;
  badge: string;
  deal: Deal;
  responderSubtitle: string;
  responderVisibleInfoNote: string;
  responderRationaleOptions: RationaleOption[];
  responderRubric: Record<string, CallRubricEntry>;
  responderAcceptedSummary: string;
  responderWhatWouldChange: string;
  postAnswerDisclaimer: string;
  lessonSummary: string;
  comparisons: ContractComparisonSpec[];
  scoringIllustration?: ScoringIllustration;
  reviewAssumptions: string[];
}

/**
 * Primary fixed 52-card deal (Deal A):
 * Strong spades + two small clubs in North (Responder) favor 4S over 3SA.
 */
export const G1_PRIMARY_DEAL: Deal = {
  id: 'g1-deal-primary-v2',
  version: 2,
  dealer: 'S',
  vulnerability: 'NS',
  hands: {
    // Güney (Açıcı): 14 HCP, 4-4-2-3
    S: cardsFromCodes([
      'SK', 'S8', 'S5', 'S4',
      'HA', 'HQ', 'H9', 'H4',
      'DA', 'DJ',
      'C8', 'C6', 'C3',
    ]),
    // Kuzey (Cevapçı): 12 HCP, 4-3-4-2
    N: cardsFromCodes([
      'SA', 'SQ', 'SJ', 'S2',
      'H7', 'H5', 'H2',
      'DK', 'DQ', 'D9', 'D4',
      'C7', 'C4',
    ]),
    // Batı: 10 HCP, 2-3-3-5
    W: cardsFromCodes([
      'ST', 'S7',
      'HK', 'H8', 'H3',
      'DT', 'D6', 'D2',
      'CA', 'CK', 'C9', 'C5', 'C2',
    ]),
    // Doğu: 4 HCP, 3-3-4-3
    E: cardsFromCodes([
      'S9', 'S6', 'S3',
      'HJ', 'HT', 'H6',
      'D8', 'D7', 'D5', 'D3',
      'CQ', 'CJ', 'CT',
    ]),
  },
  reviewStatus: 'pending_bridge_review',
  sourceNote:
    'Özgün tasarım tohumu (G1 Ana El / Deal A) — briç incelemesi bekliyor; gerçek turnuva verisi değildir.',
};

/**
 * Paired fixed 52-card deal (Deal B):
 * Exact same South (Opener) hand! North has weak spades (7632) + solid clubs (AKQ),
 * so passing 3SA is clearly better than bidding 4S (4-1 spades).
 */
export const G1_PAIRED_PASS3NT_DEAL: Deal = {
  id: 'g1-deal-pass3nt-v1',
  version: 1,
  dealer: 'S',
  vulnerability: 'NS',
  hands: {
    // Güney (Açıcı): 14 HCP, 4-4-2-3 — Ana el ile birebir aynı!
    S: cardsFromCodes([
      'SK', 'S8', 'S5', 'S4',
      'HA', 'HQ', 'H9', 'H4',
      'DA', 'DJ',
      'C8', 'C6', 'C3',
    ]),
    // Kuzey (Cevapçı): 14 HCP, 4-2-4-3
    N: cardsFromCodes([
      'S7', 'S6', 'S3', 'S2',
      'H8', 'H5',
      'DK', 'DQ', 'D9', 'D4',
      'CA', 'CK', 'CQ',
    ]),
    // Batı: 7 HCP, 4-3-2-4
    W: cardsFromCodes([
      'SA', 'SJ', 'ST', 'S9',
      'HJ', 'H6', 'H2',
      'DT', 'D6',
      'CJ', 'C9', 'C5', 'C2',
    ]),
    // Doğu: 5 HCP, 1-4-5-3
    E: cardsFromCodes([
      'SQ',
      'HK', 'HT', 'H7', 'H3',
      'D8', 'D7', 'D5', 'D3', 'D2',
      'CT', 'C7', 'C4',
    ]),
  },
  reviewStatus: 'pending_bridge_review',
  sourceNote:
    'Özgün tasarım tohumu (G1 Eş El / Deal B — 3SA’ya Pas) — briç incelemesi bekliyor; gerçek turnuva verisi değildir.',
};

// Catalog compatibility exports point to the primary deal.
export const G1_DEAL: Deal = G1_PRIMARY_DEAL;

export const G1_PROFILE: AgreementProfile = {
  id: 'g1-profile-v3',
  version: 3,
  title: 'G1 Egzersiz Profili — 3SA Teklif, Son Karar Cevapçıda',
  baseSystem: '5’li majör / 2/1 temelli egzersiz profili; 4-4 pik uyumu kuruldu.',
  scopeNote:
    'Bu egzersizin açık varsayımı: ortaklığın en az 8 piki vardır, 3♦ sonrası zon altında durulmaz ve kontrat 3SA veya 4♠ olur. Bu yorum evrensel bir briç kuralı değildir. Bu düzende 1♣ üç küçük sinekle açılabilir (sinek keseri vadetmez); 3SA ise kesin kontrat değil, cevapçıya son seçimi bırakan bir tekliftir ve sinek keseri garanti etmez.',
  trumpStatus: 'En az 4-4 pik uyumu (1♠ 4+, 2♠ 4’lü destek).',
  fourNtMeaning: 'none',
  meanings: [
    {
      callCode: '1C',
      speakerLabel: 'Güney (Açıcı)',
      meaning: '3+ sinek; 3 küçük sinekle açılabilir, keser vadetmez.',
    },
    {
      callCode: '1S',
      speakerLabel: 'Kuzey (Cevapçı)',
      meaning: '4+ pik; onör içermek zorunda değildir.',
    },
    {
      callCode: '2S',
      speakerLabel: 'Güney (Açıcı)',
      meaning: '4’lü pik desteği, dengeli ~12–14 HCP.',
    },
    {
      callCode: '3D',
      speakerLabel: 'Kuzey (Cevapçı)',
      meaning: 'Yalnız bu egzersizde: zon taahhüdü + zon seçimi (3SA veya 4♠). Evrensel değildir.',
    },
    {
      callCode: '3NT',
      speakerLabel: 'Güney (Açıcı — teklif)',
      meaning: 'Oyun seçimi teklifi; sinek keseri vadetmez, son karar cevapçıdadır.',
    },
  ],
};

export const G1_BASE_AUCTION_PREFIX: AuctionCall[] = [
  { seat: 'S', call: parseCallCode('1C') },
  { seat: 'W', call: parseCallCode('Pass') },
  { seat: 'N', call: parseCallCode('1S') },
  { seat: 'E', call: parseCallCode('Pass') },
  { seat: 'S', call: parseCallCode('2S') },
  { seat: 'W', call: parseCallCode('Pass') },
  { seat: 'N', call: parseCallCode('3D') },
  { seat: 'E', call: parseCallCode('Pass') },
];

export const G1_RESPONDER_AUCTION_SUFFIX: AuctionCall[] = [
  { seat: 'S', call: parseCallCode('3NT') },
  { seat: 'W', call: parseCallCode('Pass') },
];

export const G1_OPENER_ALLOWED_CALLS = ['3NT', '4S'] as const;
export const G1_RESPONDER_ALLOWED_CALLS = ['Pass', '4S'] as const;

export const G1_OPENER_RATIONALE_OPTIONS: RationaleOption[] = [
  {
    id: 'op_3nt_proposal',
    label: '4-4-2-3 dengeli 14 HCP, ♥AQ ve ♦AJ ile 3SA’yı cevapçıya seçim teklifi olarak sunuyorum.',
    category: 'core',
  },
  {
    id: 'op_3nt_no_club_stopper',
    label: '1♣ keser vermez (♣863); 3SA teklifim sinek keseri vadetmez, son kararı ortak verir.',
    category: 'core',
  },
  {
    id: 'op_4s_direct',
    label: '4-4 pik uyumu ve ♣863 zayıflığıyla doğrudan 4♠’i tercih ediyorum.',
    category: 'defensible_alt',
  },
  {
    id: 'op_1c_promises_stopper',
    label: '1♣ açtığım için sinek keserim zaten gösterilmiş sayılır.',
    category: 'misconception',
  },
  {
    id: 'op_3d_universal_stopper',
    label: '3♦ her sistemde karo yürütme ve sinek keseri garanti eder.',
    category: 'misconception',
  },
];

export const G1_OPENER_RUBRIC: Record<string, CallRubricEntry> = {
  '3NT': {
    callCode: '3NT',
    grade: 'tercih_edilen',
    shortHint: '4-4-2-3 dengeli yapı, ♥AQ ve ♦AJ ile 3SA mantıklı bir tekliftir; ama ♣863 keser vermez, son karar cevapçıdadır.',
    summary:
      'İyi teklif: 4-4 pik bilinse de cevapçının pikleri onörsüz olabilir. 3SA sinek keseri vadetmez; karar hakkını cevapçıya bırakır.',
    reasoningFeedbackByGrade: {
      temel_unsurlari_kapsiyor:
        'Doğru çerçeve: dengeli 14 HCP (♥AQ, ♦AJ) ile 3SA bir tekliftir ve 1♣ / ♣863 sinek keseri vadetmez.',
      kismen:
        'Güzel başlangıç; hem dengeli 4-4-2-3 elin teklif mantığını hem ♣863’ün keser vadetmediğini birlikte tut.',
      eksik:
        '3SA iyi bir teklif ama gerekçen 1♣ veya 3♦ hakkında elimizde olmayan bir keser garantisi varsayıyor.',
    },
  },
  '4S': {
    callCode: '4S',
    grade: 'savunulabilir',
    shortHint: '♣863 riski nedeniyle 4♠ anlaşılır ve ihaleyi bitirir; ama 3SA’nın son kararı cevapçıya bırakan bir teklif olduğunu unutma.',
    summary:
      '4♠ savunulabilir bir tercih; ihaleyi doğrudan kapatır (Pas–Pas–Pas). Yine de 3SA’nın cevapçıya seçim bıraktığını görmek için “3SA dalını dene”.',
    reasoningFeedbackByGrade: {
      temel_unsurlari_kapsiyor:
        'Tutarlı gerekçe: ♣863 ile sinek açığını görüyorsun. Şimdi 3SA dalında cevapçının kararını da gör.',
      kismen:
        '4-4 pik ve ♣863 riski makul; ama 3SA kesin kontrat değil, cevapçıya bırakılan bir tekliftir.',
      eksik:
        '4♠ oynanabilir olsa da 1♣ açışı veya 3♦ konuşması kesin keser garantisi vermez.',
    },
  },
};

export const G1_SCENARIO_VARIANTS: Record<G1VariantId, G1ScenarioVariant> = {
  primary: {
    id: 'primary',
    label: 'Ana El (Deal A): 4♠’e çevirme',
    switchLabel: 'Ana ele dön (4♠)',
    badge: 'Deal A • Güçlü pik + ♣74',
    deal: G1_PRIMARY_DEAL,
    responderSubtitle: '1♣ – 1♠ – 2♠ – 3♦ – 3SA (Pas) → Son karar senin',
    responderVisibleInfoNote:
      'Açıcının 3SA’sı sinek keseri vadetmeyen bir tekliftir; 1♣ üç küçük sinekle açılabilir. Körler söylenmedi. 1 gerekçe seç.',
    responderRationaleOptions: [
      {
        id: 'ra_strong_spades_club_risk',
        label: '♠AQJ2 güçlü; ♣74 ve 3SA’nın keser vadetmemesi yüzünden 4♠ daha güvenli.',
        category: 'core',
      },
      {
        id: 'ra_overall_tricks_unbid_hearts',
        label: 'Körler söylenmedi, ♣74 kırılgan ve ♦KQ94 ile elin bütünü 4♠’te daha iyi çalışır.',
        category: 'core',
      },
      {
        id: 'ra_auto_two_small_clubs',
        label: 'İki küçük sineğim olduğu için başka şeye bakmadan otomatik 4♠ denir.',
        category: 'misconception',
      },
      {
        id: 'ra_bid_equals_stopper',
        label: '1♣ açışı ve 3SA teklifi sinek keseri gösterir; 3SA’ya Pas geçerim.',
        category: 'misconception',
      },
    ],
    responderRubric: {
      '4S': {
        callCode: '4S',
        grade: 'tercih_edilen',
        shortHint: 'Güçlü ♠AQJ2 ile 4♠’e dönmek yerinde; 1♣ ve 3SA sinek keseri vadetmez, ama iki küçük sinek tek başına otomatik kural değildir.',
        summary:
          'Doğru seçim: ♠AQJ2 kaliteli koz, ♣74 ise sinekte korumasız; 3SA’da keser garantisi olmadığı için 4♠’e çevirmek tercih edilir.',
        reasoningFeedbackByGrade: {
          temel_unsurlari_kapsiyor:
            'Doğru okudun: ♠AQJ2 kalitesi, ♣74 riski ve 1♣/3SA’nın keser vadetmemesi birlikte 4♠’i öne çıkarır.',
          kismen: '4♠ doğru ama gerekçen eksik veya aşırı genelleme içeriyor.',
          eksik:
            'İki küçük sinek tek başına otomatik bir kural değildir; ortağın konuşmalarının ne vadettiğine, elin bütününe ve löve kaynaklarına bakılır.',
        },
      },
      Pass: {
        callCode: 'Pass',
        grade: 'daha_zayif',
        shortHint: '3SA’ya Pas geçmeden önce sor: bu egzersizde 1♣ veya 3SA sinek keseri gösterdi mi? Körler de hiç söylenmedi.',
        summary:
          'Bu elde Pas risklidir: renk söylemek keser göstermek değildir. 1♣ üç küçük sinekle açılabilir, 3SA da sinek keseri vadetmez.',
        reasoningFeedbackByGrade: {
          temel_unsurlari_kapsiyor:
            'Dikkat: ♠AQJ2 ve ♣74 ile 3SA’ya Pas geçmek sinek atağına savunmasız kalma riski taşır.',
          kismen:
            'Renk söylemek keser göstermek değildir: 1♣ üç küçük sinekle açılabilir, 3SA da bu egzersizde sinek keseri vadetmez.',
          eksik:
            'Renk söylemek keser göstermek değildir: 1♣ üç küçük sinekle açılabilir, 3SA ise sinek keseri vadetmez. Körler hiç söylenmedi.',
        },
      },
    },
    responderAcceptedSummary: 'Açıcı: 3SA teklif (savunulabilir: 4♠) • Cevapçı: 4♠ tercih edilir.',
    responderWhatWouldChange:
      'Cevapçıda ♠7632 gibi zayıf pikler ve ♣AKQ gibi sinek keseri olsaydı, aynı açıcı eline rağmen 3SA’ya Pas geçmek doğru olurdu (Eş El / Deal B).',
    postAnswerDisclaimer:
      'Tam bilgiyle çözüm sonrası analiz (g1-deal-primary-v2): bu kartlar karar anında bilinmiyordu ve diğer masaların garantisi değildir. 3SA ve 4♠ aynı sabit 52 kartlık elde karşılaştırılır.',
    lessonSummary:
      'Renk söylemek keser göstermek değildir: 1♣ üç küçük sinekle açılabilir; 3SA da bu egzersizde keser vadetmeyen bir tekliftir. İki küçük sinek tek başına otomatik 4♠ kuralı değildir — koz kalitesi ve elin bütününe bakılır.',
    comparisons: [
      {
        callCode: '4S',
        dealId: G1_PRIMARY_DEAL.id,
        title: '4♠ Kontratı',
        targetTricks: 10,
        likelyLead: 'Doğu’dan ♣Q/♣J (QJT’den). D-B ilk iki sineği (♣K ve ♣A) alır.',
        extraTrickPlan:
          '10 löve: 3. sineğe Kuzey’de ♠2 çakası (1) + 4 pik lövesi (♠A, Q, J, K) + 4 karo (♦A, K, Q, 9 — Güney’in ♥4 ve ♥9 kayıpları atılır) + ♥A (1).',
        ruffOrTrumpControl:
          'Üçüncü sineğe (♣5) Kuzey’in ♠2 ile çakması 3SA’daki 5 sinek kaybını 2’ye indirir. 3-2 koz bölüşümünde (W ♠T7 / E ♠963) tüm rakip kozlar toplanır; koz atağında bile Kuzey ♠A ile çakıp 10 löveyi korur.',
        stoppersAndEntries:
          '♦A/♦J ile ♦K/♦Q/♦9 geçişleri temizdir; ♥4 ve ♥9 karo üzerine atıldığı için yalnız ♥Q→♥K verilir.',
        trumpAndShape: '4-4 pik (♠AQJ2 / ♠K854), rakipte 3-2 (♠T7 / ♠963).',
        riskSummary: 'D-B yalnız ♣K, ♣A ve ♥K alır; sinek atağı 10 löveyi bozmaz (+620).',
        outcomes: [
          {
            id: 'g1a-4s-make',
            label: '4♠ tam (10 löve)',
            callCode: '4S',
            tricks: 10,
            conditionLabel: 'Sabit el (g1-deal-primary-v2) tam bilgi hattı',
            lineExplanation: 'D-B yalnız ♣K, ♣A ve ♥K alır; 10 löve = +620.',
            sourceType: 'aciklamali_analiz',
          },
        ],
      },
      {
        callCode: '3NT',
        dealId: G1_PRIMARY_DEAL.id,
        title: '3SA Kontratı',
        targetTricks: 9,
        likelyLead: 'Batı’dan ♣5 (♣AK952’den 4. en iyi): kesersiz ♣863 / ♣74 hattını doğrudan vurur.',
        extraTrickPlan:
          'Sanzatuda en fazla 8 löve kalır: D-B 5 sinek aldıktan sonra K-G yalnız 4♠ + 4♦ (veya 4♠ + 3♦ + ♥A) toplayabilir.',
        ruffOrTrumpControl:
          'Sanzatuda çaka yoktur: Batı’nın ♣AK952 ve Doğu’nun ♣QJT dizisi ilk 5 löveyi (♣Q, ♣K, ♣A, ♣9, ♣2) hiç tempo vermeden tahsil eder.',
        stoppersAndEntries:
          'Ne Güney’de (♣863) ne Kuzey’de (♣74) sinek keseri vardır; ♦AKQJ ve ♠AKQJ hiç kullanılamadan kontrat batar.',
        trumpAndShape: 'Dengeli 4-4-2-3 ve 4-3-4-2; iki elde de sinek keseri yok.',
        riskSummary: 'Batı’nın doğal sinek atağına 5 hazır kayıp; 8 löve (−100).',
        outcomes: [
          {
            id: 'g1a-3nt-down',
            label: '3SA −1 (8 löve)',
            callCode: '3NT',
            tricks: 8,
            conditionLabel: 'Sabit el (g1-deal-primary-v2) — Batı ♣5 atağı',
            lineExplanation: 'D-B ilk 5 sineği alır; K-G’ye 8 löve kalır (−100).',
            sourceType: 'aciklamali_analiz',
          },
        ],
      },
    ],
    scoringIllustration: {
      title: 'Skor illüstrasyonu (K-G zonda, kontursuz — bu elin sonucu değil)',
      disclaimer:
        'Deal A’da 3SA 10 löve almaz (−100); aşağıdaki +630 yalnız bir overtrick ham skor farkını göstermek içindir.',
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
          note: 'Bu elde (Deal A) ulaşılan kontrat (+620).',
        },
        {
          label: '3♠ tam (9 löve)',
          level: 3,
          strain: 'S',
          declarer: 'N',
          tricks: 9,
          note: 'Zon altı referans: −100, +140’ı ham skorda geçemez.',
        },
      ],
      rawScoreNote:
        'Aynı board için aynı yöne normalize gerçek sonuçlar olmadan çiftler (%) üretilmez; −100 daha kötü batışları (−200 vb.) geçebilir ama ham skorda yapılan 3♠’ü (+140) geçemez.',
    },
    reviewAssumptions: [
      'Deal A (g1-deal-primary-v2): G 14 HCP ♠K854 ♥AQ94 ♦AJ ♣863; K 12 HCP ♠AQJ2 ♥752 ♦KQ94 ♣74; B 10 HCP ♠T7 ♥K83 ♦T62 ♣AK952; D 4 HCP ♠963 ♥JT6 ♦8753 ♣QJT.',
      'Varsayım: 1♣–1♠–2♠–3♦ sonrası 8+ pik, zon taahhüdü, final 3SA veya 4♠. Evrensel kural değildir.',
      'Açıcı 3SA teklifi: 4-4-2-3 dengeli 14 HCP (♥AQ, ♦AJ) ile tercih edilir; 4♠ savunulabilir (ihaleyi kapatır).',
      '4♠ (N deklaran, E atak) double-dummy: ♣K, ♣A sonrası 3. sineğe ♠2 çakası, ♠AQJ, ♦A/J→K/Q/9 (♥4, ♥9 atılır), ♥A, ♠K = 10 löve (+620). Koz atağında da ♠A çakasıyla 10 löve.',
      '3SA (S deklaran, W ♣5 atak) double-dummy: EW ilk 5 sineği (♣Q, K, A, 9, 2) alır → 8 löve (−100).',
    ],
  },
  paired_pass3nt: {
    id: 'paired_pass3nt',
    label: 'Eş El (Deal B): 3SA’ya Pas',
    switchLabel: 'Eş eli dene (3SA’ya Pas)',
    badge: 'Deal B • Zayıf pik + ♣AKQ',
    deal: G1_PAIRED_PASS3NT_DEAL,
    responderSubtitle: 'Aynı açıcı eli, farklı cevapçı eli → 3SA’ya Pas mı, 4♠ mi?',
    responderVisibleInfoNote:
      'Aynı 1♣–1♠–2♠–3♦–3SA ihalesi: şimdi elin bütününe, koz kalitesine ve sinek kontrolüne bak. 1 gerekçe seç.',
    responderRationaleOptions: [
      {
        id: 'rb_clubs_weak_spades_pass',
        label: '♣AKQ ile sinek kontrolü ve hazır löve bende; zayıf ♠7632 ile 3SA’ya Pas geçerim.',
        category: 'core',
      },
      {
        id: 'rb_auto_4s_fit',
        label: '4-4 pik uyumu varsa her zaman 4♠ oynanmalı; 3SA’ya Pas geçilmez.',
        category: 'misconception',
      },
      {
        id: 'rb_hearts_unbid_but_4s',
        label: 'Körüm kısa (♥85), o yüzden zayıf piklere rağmen 4♠ seçerim.',
        category: 'defensible_alt',
      },
      {
        id: 'rb_3nt_guarantees_hearts',
        label: 'Ortak 3SA dediğine göre iki majörde de tam keser garanti eder.',
        category: 'misconception',
      },
    ],
    responderRubric: {
      Pass: {
        callCode: 'Pass',
        grade: 'tercih_edilen',
        shortHint: 'Doğru bakış: ♣AKQ sinekleri kapatır, ♦KQ94 löve üretir ve zayıf ♠7632 kozda kırılma riski taşır.',
        summary:
          'İyi karar: bu elde “her zaman 4♠” kuralı yanlış olurdu. ♣AKQ + ♦KQ94 ile 3SA’da hazır löveler vardır; zayıf ♠7632 ile 4♠ risklidir.',
        reasoningFeedbackByGrade: {
          temel_unsurlari_kapsiyor:
            'Mükemmel ayrım: ♣AKQ sinek kontrolünü sağlar, zayıf ♠7632 koz kontratını kırılgan yapar — 3SA’ya Pas net tercihtir.',
          kismen: 'Pas doğru ama gerekçen elin gerçek avantajını (♣AKQ ve zayıf ♠7632) eksik vurguluyor.',
          eksik:
            '3SA burada doğru ama “3SA tüm renklerde tam keser garanti eder” düşüncesi yanlıştır; eldeki ♣AKQ ve ♦KQ94 ile karar verdik.',
        },
      },
      '4S': {
        callCode: '4S',
        grade: 'daha_zayif',
        shortHint: '4-4 uyum otomatik 4♠ demek değildir: ♣AKQ zaten sineği tutarken zayıf ♠7632 kötü koz bölüşümünde pahalıya patlar.',
        summary:
          'Bu elde 4♠ zayıftır: ♠7632 ile koz kontrolü kırılgan, ♣AKQ ise 3SA için mükemmel hazır löve kaynağıdır.',
        reasoningFeedbackByGrade: {
          temel_unsurlari_kapsiyor:
            '♥85 kısalığı anlaşılır bir endişe, ama ♣AKQ ve zayıf ♠7632 varken 3SA çok daha sağlamdır.',
          kismen:
            '♥85 kısalığını fark ettin; ama ♣AKQ + ♦KQ94 varken zayıf ♠7632 ile 4♠ oynamak gereksiz koz riski yaratır.',
          eksik:
            '4-4 pik uyumu tek başına otomatik 4♠ kuralı değildir. Bu elde ♣AKQ sineği kapatır; zayıf ♠7632 ise kötü bölüşümde batar.',
        },
      },
    },
    responderAcceptedSummary: 'Aynı açıcı eli + Deal B cevapçı eli → 3SA’ya Pas tercih edilir.',
    responderWhatWouldChange:
      'Kuzey’in pikleri ♠AQJ2 ve sinekleri ♣74 olsaydı (Deal A), 4♠ açıkça öne geçerdi. Ezber kural yok; elin bütünü belirler.',
    postAnswerDisclaimer:
      'Tam bilgiyle çözüm sonrası analiz (g1-deal-pass3nt-v1): bu kartlar karar anında bilinmiyordu. 3SA ve 4♠ aynı sabit 52 kartlık elde karşılaştırılır; açıcının eli Deal A ile birebir aynıdır.',
    lessonSummary:
      '“Her zaman 4♠” veya “iki küçük sinekle otomatik 4♠” diye bir kural yoktur. Aynı açıcı eli (♠K854 ♥AQ94 ♦AJ ♣863) ile Deal A’da 4♠ (+620), Deal B’de 3SA’ya Pas (+600/+630) kazandırır.',
    comparisons: [
      {
        callCode: '3NT',
        dealId: G1_PAIRED_PASS3NT_DEAL.id,
        title: '3SA Kontratı',
        targetTricks: 9,
        likelyLead: 'Batı’dan ♣2 (veya ♠3). Sinek atağı ♣AKQ’ya doğrudan gelir.',
        extraTrickPlan:
          '9 hazır löve: 3 sinek (♣AKQ) + 4 karo (♦A, ♦J→♦K, ♦Q, ♦9) + 2 kör (♥5→♥Q empası ve ♥A; ♥K Doğu’da). Pik atağında ♠K ile 10 löve (+630).',
        ruffOrTrumpControl:
          'Sanzatuda kötü 4-1 pik bölüşümü (W ♠AJT9 / E ♠Q) hiç sorun yaratmaz; pik oynamadan 9 löve toplanır.',
        stoppersAndEntries:
          '♣AKQ tam sinek keseri sağlar; ♥AQ sağlamdır; ♦A/♦J/♦K/♦Q geçişleri ♥5→♥Q empası için fazlasıyla yeterlidir.',
        trumpAndShape: 'Dengeli 4-4-2-3 ve 4-2-4-3; sinekler tamamen kapalı.',
        riskSummary: 'Sinek/kör atağında 9 löve (+600); pik atağında 10 löve (+630).',
        outcomes: [
          {
            id: 'g1b-3nt-make',
            label: '3SA tam (9 löve)',
            callCode: '3NT',
            tricks: 9,
            conditionLabel: 'Sabit el (g1-deal-pass3nt-v1) — ♣/♥ atağı',
            lineExplanation: '3♣ + 4♦ + 2♥ (♥K Doğu’da) = 9 löve (+600).',
            sourceType: 'aciklamali_analiz',
          },
          {
            id: 'g1b-3nt-over',
            label: '3SA +1 (10 löve)',
            callCode: '3NT',
            tricks: 10,
            conditionLabel: 'Sabit el (g1-deal-pass3nt-v1) — Batı ♠ atağı',
            lineExplanation: '♠K ek lövesiyle 10 löve (+630).',
            sourceType: 'aciklamali_analiz',
          },
        ],
      },
      {
        callCode: '4S',
        dealId: G1_PAIRED_PASS3NT_DEAL.id,
        title: '4♠ Kontratı',
        targetTricks: 10,
        likelyLead: 'Doğu’dan ♦8, ♣4, ♥3 veya ♠Q. Her atakta 4-1 koz duvarı sorun çıkarır.',
        extraTrickPlan:
          '9 löve: 4♦ + 3♣ + ♥A + 1 koz lövesi (♠K). 10. löve gelmez.',
        ruffOrTrumpControl:
          'Batı’da Güney’in ♠K854’ü üzerinde ♠AJT9 vardır. Doğu ♥K’yı alıp ♦8 döndüğünde çaka denense bile Batı ♠9 ile üstten çakar; D-B ♥K + ♠A, ♠J, ♠T/♠9 ile 4 löveyi alır.',
        stoppersAndEntries:
          '♣AKQ ve ♦AKQJ sağlam olmasına rağmen zayıf ♠7632 yüzünden kozda kontrol kaybolur.',
        trumpAndShape: 'Zayıf 4-4 pik (♠7632 / ♠K854), rakipte 4-1 (♠AJT9 / ♠Q).',
        riskSummary: '4-1 kozda ♠AJT9 + ♥K = 4 kayıp; 9 löve (−100).',
        outcomes: [
          {
            id: 'g1b-4s-down',
            label: '4♠ −1 (9 löve)',
            callCode: '4S',
            tricks: 9,
            conditionLabel: 'Sabit el (g1-deal-pass3nt-v1) — 4-1 koz',
            lineExplanation: 'D-B ♥K ve 3 koz (♠AJT/♠9) alır; 9 löve (−100).',
            sourceType: 'aciklamali_analiz',
          },
        ],
      },
    ],
    reviewAssumptions: [
      'Deal B (g1-deal-pass3nt-v1): G 14 HCP ♠K854 ♥AQ94 ♦AJ ♣863 (Deal A ile aynı); K 14 HCP ♠7632 ♥85 ♦KQ94 ♣AKQ; B 7 HCP ♠AJT9 ♥J62 ♦T6 ♣J952; D 5 HCP ♠Q ♥KT73 ♦87532 ♣T74.',
      'Kuzey’in 14 HCP ile 3♦ zon seçimi konuşması bu eş elde test edilmek üzere kurgulanmıştır; Mehmet 12–14 HCP aralığını teyit etmeli.',
      '3SA (S deklaran, W atak) double-dummy: ♣/♥ atağında 3♣ + 4♦ + 2♥ (♥K Doğu’da) = 9 löve (+600); ♠ atağında 10 löve (+630).',
      '4♠ (N deklaran, E atak) double-dummy: 4-1 kozda (W ♠AJT9 / E ♠Q) D-B ♥K + ♠A, ♠J, ♠T/♠9 alır → 9 löve (−100).',
    ],
  },
};

export function evaluateG1Opener(
  chosenCall: string,
  selectedReasonIds: readonly string[],
): EvaluationResult {
  const entry = G1_OPENER_RUBRIC[chosenCall];
  if (!entry) {
    throw new Error(`G1 açıcı kararında ${chosenCall} için kural bulunamadı.`);
  }
  const byId = new Map(G1_OPENER_RATIONALE_OPTIONS.map((o) => [o.id, o]));
  const valid = selectedReasonIds.filter((id) => byId.has(id));
  const coreCount = valid.filter((id) => byId.get(id)!.category === 'core').length;
  const defCount = valid.filter((id) => byId.get(id)!.category === 'defensible_alt').length;
  const miscCount = valid.filter((id) => byId.get(id)!.category === 'misconception').length;

  let reasoningGrade: ReasoningGrade;
  if (miscCount > 0) {
    reasoningGrade = coreCount > 0 || defCount > 0 ? 'kismen' : 'eksik';
  } else if (entry.grade === 'tercih_edilen') {
    reasoningGrade = coreCount >= 2 ? 'temel_unsurlari_kapsiyor' : coreCount === 1 ? 'kismen' : 'eksik';
  } else {
    reasoningGrade = defCount >= 1 ? 'temel_unsurlari_kapsiyor' : coreCount >= 1 ? 'kismen' : 'eksik';
  }

  return {
    chosenCall,
    selectedReasonIds: valid,
    callGrade: entry.grade,
    reasoningGrade,
    shortHint: entry.shortHint,
    decisionSummary: entry.summary,
    whatWouldChange:
      'Ortağın pikleri güçlüyse ve sineği kısaysa 4♠; zayıf pik ve sinek keseri varsa 3SA’ya Pas kazandırır.',
    reasoningFeedback:
      entry.reasoningFeedbackByGrade?.[reasoningGrade] ??
      'Gerekçeni 1♣ ve 3SA’nın ne vadettiğine göre kontrol et.',
  };
}

export function evaluateG1Responder(
  variant: G1ScenarioVariant,
  chosenCall: string,
  selectedReasonId: string,
): EvaluationResult {
  const entry = variant.responderRubric[chosenCall];
  if (!entry) {
    throw new Error(`G1 cevapçı kararında ${chosenCall} için kural bulunamadı.`);
  }
  const opt = variant.responderRationaleOptions.find((o) => o.id === selectedReasonId);
  const category = opt?.category ?? 'misconception';

  let reasoningGrade: ReasoningGrade;
  if (category === 'misconception') {
    reasoningGrade = 'eksik';
  } else if (entry.grade === 'tercih_edilen') {
    reasoningGrade = category === 'core' ? 'temel_unsurlari_kapsiyor' : 'kismen';
  } else if (category === 'defensible_alt') {
    reasoningGrade = 'kismen';
  } else {
    reasoningGrade = 'eksik';
  }

  let reasoningFeedback =
    entry.reasoningFeedbackByGrade?.[reasoningGrade] ??
    'Seçtiğin gerekçeyi elin bütününe ve anlaşmaya göre gözden geçir.';

  if (selectedReasonId === 'ra_auto_two_small_clubs') {
    reasoningFeedback =
      'İki küçük sinek tek başına otomatik bir kural değildir; ortağın konuşmalarının ne vadettiğine, elin bütününe ve löve kaynaklarına bakılır.';
  } else if (selectedReasonId === 'ra_bid_equals_stopper') {
    reasoningFeedback =
      'Renk söylemek keser göstermek değildir: 1♣ üç küçük sinekle açılabilir, 3SA da bu egzersizde sinek keseri vadetmez. Körler hiç söylenmedi.';
  } else if (selectedReasonId === 'rb_auto_4s_fit') {
    reasoningFeedback =
      '4-4 pik uyumu tek başına otomatik 4♠ kuralı değildir. Bu elde ♣AKQ sineği kapatır; zayıf ♠7632 ise koz kontratını kırılgan yapar.';
  } else if (selectedReasonId === 'rb_3nt_guarantees_hearts') {
    reasoningFeedback =
      'Renk söylemek keser göstermek değildir ve 3SA tüm renklerde tam keser garanti etmez; burada ♣AKQ + ♦KQ94 + zayıf ♠7632 nedeniyle Pas iyidir.';
  }

  return {
    chosenCall,
    selectedReasonIds: opt ? [opt.id] : [],
    callGrade: entry.grade as CallGrade,
    reasoningGrade,
    shortHint: entry.shortHint,
    decisionSummary: entry.summary,
    whatWouldChange: variant.responderWhatWouldChange,
    reasoningFeedback,
  };
}

/**
 * Legacy-compatible Puzzle export so catalog, schema validator, and Home screen stay seamless.
 * The live G1 UI renders the two-stage G1FlowScreen.
 */
export const G1_PUZZLE: Puzzle = {
  id: 'g1-flow',
  version: 3,
  code: 'G1',
  topic: 'Zon',
  title: '3SA bir tekliftir: 3SA mı, 4♠ mi?',
  subtitle: '1♣ – 1♠ – 2♠ – 3♦ → Açıcı teklifi & cevapçı seçimi',
  dealId: G1_PRIMARY_DEAL.id,
  profileId: G1_PROFILE.id,
  auctionPrefix: G1_BASE_AUCTION_PREFIX,
  actingSeat: 'S',
  allowedCalls: [...G1_OPENER_ALLOWED_CALLS],
  visibleInfoNote:
    'Bu egzersizde zon altında durulmaz. 3SA sinek keseri vadetmeyen bir tekliftir; son kararı cevapçı verir.',
  rationaleOptions: G1_OPENER_RATIONALE_OPTIONS,
  callRubric: G1_OPENER_RUBRIC,
  acceptedCallsSummary: 'Açıcı: 3SA teklif (tercih) • 4♠ (savunulabilir, ihaleyi bitirir).',
  continuationNote: '3SA seçilirse perspektif Cevapçı’ya (Kuzey) geçer ve Pas / 4♠ kararı alınır.',
  whatWouldChange:
    'Cevapçıda güçlü pik + kısa sinek varsa 4♠ (Deal A); zayıf pik + sinek keseri varsa 3SA’ya Pas (Deal B).',
  comparisons: G1_SCENARIO_VARIANTS.primary.comparisons,
  postAnswerDisclaimer: G1_SCENARIO_VARIANTS.primary.postAnswerDisclaimer,
  scoringIllustration: G1_SCENARIO_VARIANTS.primary.scoringIllustration,
  matchpointNote: 'Gerçek turnuva verisi yok — çiftler (matchpoints) yüzdesi gösterilmez.',
  reviewAssumptionsForReviewer: [
    ...G1_SCENARIO_VARIANTS.primary.reviewAssumptions,
    ...G1_SCENARIO_VARIANTS.paired_pass3nt.reviewAssumptions,
  ],
  skillTags: ['zon-secimi', '3sa-teklif', 'ortaklik-anlasmasi', 'keser-vs-renk'],
  difficulty: 'orta',
  reviewStatus: 'pending_bridge_review',
};

export const G1_FLOW_KEY = `${G1_PUZZLE.id}@v${G1_PUZZLE.version}`;

export function getG1PuzzleKey(): string {
  return G1_FLOW_KEY;
}
