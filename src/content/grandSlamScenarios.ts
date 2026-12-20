import { cardsFromCodes, parseCallCode } from '../core/cards';
import type { AgreementProfile, Deal, Puzzle } from '../core/types';
import type { ScenarioPackage } from './gameScenarios';

export const B1_PROFILE: AgreementProfile = {
  id: 'b1-grand-slam-profile-v1',
  version: 1,
  title: 'Pik Kozda Büyük Şilem Değerlendirmesi (0314 RKCB Sonrası)',
  baseSystem: 'Beşli majör / 2/1; tüm 5 anahtar kart ve koz damı (♠Q) ortaklıkta mevcut.',
  scopeNote:
    'Ortak 4SA (0314) ve 5SA (spesifik papaz/renk sorusu) konuşmalarına cevap vererek tüm anahtar kartların bizde olduğunu doğruladı. Büyük şilem (7♠) için 13. lövenin güvenilir kaynağına odaklanılır.',
  trumpStatus: 'Pik koz üzerinde uyum, 5/5 anahtar kart ve ♠Q bizde.',
  fourNtMeaning: 'rkcb_0314',
  meanings: [
    { callCode: '4NT', speakerLabel: 'Güney (Sen)', meaning: '0314 RKCB: 5 anahtar kart kontrolü.' },
    { callCode: '5H', speakerLabel: 'Kuzey (Ortak)', meaning: '2 anahtar kart (♠Q dışarıda değil — sende olduğu için tüm 5 anahtar kart + ♠Q tamam).' },
    { callCode: '5NT', speakerLabel: 'Güney (Sen)', meaning: 'Ayrı bir sonraki konuşma: tüm anahtar kartlar tamam, büyük şilem için papaz/renk kaynağı sorgusu.' },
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
  title: '13. löve hazır ve güvenilir: 6♠ mi, 7♠ mi?',
  subtitle: 'Tüm anahtar kartlar + koz damı bizde; ortak ♦K ile yanıtladı (6♦)',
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
  visibleInfoNote: '5/5 anahtar kart ve ♠Q bizde. Ortak 2♦ açtı ve 5SA sorusuna 6♦ (♦K) dedi.',
  rationaleOptions: [
    {
      id: 'b1a_running_diamonds',
      label: '♦AKQJ ile yürüyen karo rengi kurulur; 13. löve tek empasa bağlı olmadan gelir.',
      category: 'core',
    },
    {
      id: 'b1a_all_kc_plus_entries',
      label: 'Tüm anahtar kartlar ve ♠Q bizde; kozları toplayıp karolarla kör/sinek kayıplarını atabilirim.',
      category: 'core',
    },
    {
      id: 'b1a_safe_small_slam',
      label: 'Büyük şilem yine de çok risklidir; 6♠’te durmak daha temkinlidir.',
      category: 'defensible_alt',
    },
    {
      id: 'b1a_all_aces_always_7',
      label: 'Tüm aslar bizde olduğu için 13. löveye bakmadan her zaman 7♠ denir.',
      category: 'misconception',
    },
  ],
  callRubric: {
    '7S': {
      callCode: '7S',
      grade: 'tercih_edilen',
      shortHint: '5/5 anahtar kart tamam; şimdi 13. lövenin tek empastan mı, yoksa yürüyen karodan mı geleceğini say.',
      summary: 'Mükemmel büyük şilem: ♠AKQ (5 koz) + ♥A + ♣A + yürüyen ♦AKQJ (5 karo) + ♣K ile 13 hazır löve vardır (tek empasa gerek kalmaz).',
    },
    '6S': {
      callCode: '6S',
      grade: 'savunulabilir',
      shortHint: '6♠ güvenli olsa da 5♦/6♦ bilgisinden sonra karoların kaç löve üreteceğini ve kayıpların nereye atılacağını yeniden hesapla.',
      summary: '6♠ (+1460) güvenli bir artı skordur; ancak yürüyen karo rengi 13. löveyi güvenilir kıldığı için 7♠ (+2210) ciddi değer taşır (+750 fark).',
    },
  },
  acceptedCallsSummary: 'Tercih edilen: 7♠ (yürüyen karo kaynağıyla). Savunulabilir: 6♠ (aşırı temkinli).',
  continuationNote: 'Deklaran pik rengini ilk söyleyen Güney, ilk atakçı Batı’dır.',
  whatWouldChange: 'Ortağın 6♣/♦K yerine yan renkte belirleyici löve sağlamayan bir eli olsaydı ve 13. löve tek empasa kalsaydı 6♠ tercih edilirdi (B1b varyantına bak).',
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
  matchpointNote: 'Gerçek turnuva sonuçları (traveller) olmadığı için çiftler (matchpoints) yüzdesi gösterilmemektedir.',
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
  title: '13. löve tek empasa bağlı: 6♠ mi, 7♠ mi?',
  subtitle: 'Tüm anahtar kartlar + ♠Q bizde; ortak 6♣ (♣K) dedi, ♥K belirsiz',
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
  visibleInfoNote: '5/5 anahtar kart ve ♠Q bizde. Ortak ♣K gösterdi (6♣); ♥K hakkında bilgi yok.',
  rationaleOptions: [
    {
      id: 'b1b_single_finesse_13',
      label: '13. löve ♥Q empasının tutup tutmamasına (tek kritik empasa) bağlı görünüyor.',
      category: 'core',
    },
    {
      id: 'b1b_poor_risk_reward',
      label: 'Riskli 7♠’in batış kaybı (−1530), kazancından (+750) çok büyüktür; 6♠ tercih edilir.',
      category: 'core',
    },
    {
      id: 'b1b_all_kc_always_7',
      label: 'Tüm anahtar kartlar ve ♠Q bizdeyken daima 7♠ söylenir.',
      category: 'misconception',
    },
    {
      id: 'b1b_made_means_correct',
      label: 'Empas tutarsa 7♠ doğru, tutmazsa yanlış karardır.',
      category: 'misconception',
    },
  ],
  callRubric: {
    '6S': {
      callCode: '6S',
      grade: 'tercih_edilen',
      shortHint: '5/5 anahtar kart tamam ama ♥K bizde mi? 13. löve tek bir %50 empasa kalıyorsa 6♠ ile 7♠ riskini tart.',
      summary: 'Doğru karar: ♥K’nin yerini bilmeden söylenen 7♠’in aşağı yönlü riski (−1530) yukarı yönlü kazancından (+750) iki kat büyüktür. Empas tutsa bile karar anındaki bilgiyle 6♠ daha iyidir.',
    },
    '7S': {
      callCode: '7S',
      grade: 'daha_zayif',
      shortHint: 'Tüm anahtar kartlar sende olabilir; 13. löveyi güvenilir bir kaynaktan mı, yoksa tek empastan mı bekliyorsun?',
      summary: 'Riskli 7♠: 13. löve tek empasa (~%50 varsayımla) bağlıdır. Empas tutarsa +2210 (+750 fark), tutmazsa −100 (−1530 fark). Sırf yapıldı diye doğru, battı diye otomatik yanlış sayılmaz.',
    },
  },
  acceptedCallsSummary: 'Tercih edilen: 6♠. Daha zayıf: 7♠ (tek kritik empasa dayalı büyük şilem).',
  continuationNote: 'Deklaran Güney, ilk atakçı Batı’dır. Bu elde örnek olasılık varsayımı olarak nötr ~%50 kör empası tartışılmıştır; rakip deklarasyonu veya dağılım bilgisi bu ihtimali değiştirebilir.',
  whatWouldChange: 'Ortağın 5SA sorusuna ♥K göstermesi ya da 5’li yürüyen bir yan renk oluşturması durumunda 7♠ sağlam hâle gelirdi (B1a).',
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
  matchpointNote: 'Gerçek turnuva sonuçları (traveller) olmadığı için çiftler (matchpoints) yüzdesi gösterilmemektedir.',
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
