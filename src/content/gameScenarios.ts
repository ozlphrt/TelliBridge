import { cardsFromCodes, parseCallCode } from '../core/cards';
import type { AgreementProfile, Deal, Puzzle } from '../core/types';

export interface ScenarioPackage {
  deal: Deal;
  profile: AgreementProfile;
  puzzle: Puzzle;
}

/* ==================== G2a ==================== */
export const G2A_DEAL: Deal = {
  id: 'g2a-deal-v1',
  version: 1,
  dealer: 'S',
  vulnerability: 'NS',
  hands: {
    // Güney (Açıcı): 14 HCP, 4-4-2-3
    S: cardsFromCodes(['SA', 'ST', 'S6', 'S2', 'HK', 'HQ', 'H8', 'H4', 'DK', 'D5', 'CQ', 'C6', 'C3']),
    // Kuzey (Cevapçı / Oyuncu): 11 HCP, 4-3-3-3
    N: cardsFromCodes(['SQ', 'SJ', 'S8', 'S3', 'H9', 'H6', 'H2', 'DA', 'DJ', 'D7', 'CK', 'C8', 'C4']),
    // Batı: 8 HCP, 2-4-4-3
    W: cardsFromCodes(['S9', 'S5', 'HA', 'HJ', 'H5', 'H3', 'DQ', 'D8', 'D6', 'D2', 'CJ', 'C7', 'C2']),
    // Doğu: 7 HCP, 3-2-4-4
    E: cardsFromCodes(['SK', 'S7', 'S4', 'HT', 'H7', 'DT', 'D9', 'D4', 'D3', 'CA', 'CT', 'C9', 'C5']),
  },
  reviewStatus: 'pending_bridge_review',
  sourceNote: 'Özgün tasarım tohumu (G2a) — briç incelemesi bekliyor; gerçek turnuva verisi değildir.',
};

export const G2A_PROFILE: AgreementProfile = {
  id: 'g2-profile-v1',
  version: 1,
  title: 'Beşli Majör / 2/1 — G2 (3SA Teklifi Sonrası Cevapçı Kararı)',
  baseSystem: 'G1 profiliyle aynı: 1♣–1♠–2♠–3♦ sonrası açıcı 3SA ile oyun seçimi teklif etti.',
  scopeNote:
    'Bu elde 3SA zorunlu final kontrat değil, 4 pikli dengeli açıcıdan gelen “oyun seçimi” teklifidir. Yalnız bu anlaşmada geçerlidir.',
  trumpStatus: '4-4 pik uyumu mevcut; 3SA’ya pas geçmek veya 4♠’e düzeltmek cevapçının dağılımına bağlıdır.',
  fourNtMeaning: 'none',
  meanings: [
    { callCode: '1C', speakerLabel: 'Güney (Ortak)', meaning: 'Açış eli (~12+ HCP), en az 3’lü sinek; keser vadetmez.' },
    { callCode: '1S', speakerLabel: 'Kuzey (Sen)', meaning: 'En az 4’lü pik, 6+ HCP.' },
    { callCode: '2S', speakerLabel: 'Güney (Ortak)', meaning: '4’lü pik desteği, dengeli ~12–14 HCP.' },
    { callCode: '3D', speakerLabel: 'Kuzey (Sen)', meaning: 'Zon daveti (~10–11 HCP) ve karoda değerler.' },
    { callCode: '3NT', speakerLabel: 'Güney (Ortak)', meaning: 'Dengeli üst sınır ve kör değerleriyle oyun seçimi (Pas veya 4♠) teklifi.' },
  ],
};

export const G2A_PUZZLE: Puzzle = {
  id: 'g2a-puzzle',
  version: 1,
  code: 'G2a',
  topic: 'Zon',
  title: '3SA teklifine dengeli 4-3-3-3 ile karar',
  subtitle: '1♣ – 1♠ – 2♠ – 3♦ – 3SA sonrası pas mı, 4♠ mi?',
  dealId: G2A_DEAL.id,
  profileId: G2A_PROFILE.id,
  variantGroup: 'G2',
  evaluationMode: 'rubric',
  auctionPrefix: [
    { seat: 'S', call: parseCallCode('1C') },
    { seat: 'W', call: parseCallCode('Pass') },
    { seat: 'N', call: parseCallCode('1S') },
    { seat: 'E', call: parseCallCode('Pass') },
    { seat: 'S', call: parseCallCode('2S') },
    { seat: 'W', call: parseCallCode('Pass') },
    { seat: 'N', call: parseCallCode('3D') },
    { seat: 'E', call: parseCallCode('Pass') },
    { seat: 'S', call: parseCallCode('3NT') },
    { seat: 'W', call: parseCallCode('Pass') },
  ],
  actingSeat: 'N',
  allowedCalls: ['Pass', '4S'],
  visibleInfoNote: 'Açıcı 3SA ile oyun seçimi teklif etti; sıra şimdi cevapçıda (Kuzey).',
  rationaleOptions: [
    {
      id: 'g2a_flat_shape',
      label: '4-3-3-3 tamamen dengeli elimde çaka değeri yok; sanzatu (SA) yapısına çok uygun.',
      category: 'core',
    },
    {
      id: 'g2a_club_help_and_tricks',
      label: '♣K84 sinekte ek koruma sağlıyor ve 9 löve, 10 löveden daha ulaşılabilir görünüyor.',
      category: 'core',
    },
    {
      id: 'g2a_always_44_major',
      label: '4-4 majör uyumu varken ne olursa olsun 4♠ söylenmelidir.',
      category: 'misconception',
    },
    {
      id: 'g2a_partner_has_5_spades',
      label: 'Ortak 2♠ dediğine göre 5+ pik garantidir.',
      category: 'misconception',
    },
    {
      id: 'g2a_game_bonus_only_4s',
      label: 'Kırmızıda zon bonusu sadece 4♠’te verilir, 3SA’da verilmez.',
      category: 'misconception',
    },
  ],
  callRubric: {
    Pass: {
      callCode: 'Pass',
      grade: 'tercih_edilen',
      shortHint: 'Dörtlü pik ve tamamen dengeli dağılımda çaka potansiyeli sınırlıdır; sinek desteğinin 3SA’ya katkısını değerlendir.',
      summary: '4-3-3-3 ayna dağılım, ♣K84 ve ♥/♦ yayılımıyla 3SA’da pas geçmek son derece tutarlıdır; 9 löve hedefi 4♠’teki 10 löve hedefinden daha pratiktir.',
    },
    '4S': {
      callCode: '4S',
      grade: 'daha_zayif',
      shortHint: '4♠’te 10 löve gerekir; bu düz 4-3-3-3 elinde ekstra koz lövesi nereden gelecek?',
      summary: 'Her 4-4 majör uyumu otomatik olarak 4♠ oynamayı zorunlu kılmaz. Çaka değeri olmayan 4-3-3-3 ellerde 3SA daha güvenli veya daha verimli olabilir.',
    },
  },
  acceptedCallsSummary: 'Tercih edilen: Pas (3SA). Daha zayıf: 4♠ (çaka değeri olmayan düz el).',
  continuationNote: '3SA ilk söyleyen Güney’in deklaranlığında ve Batı’nın atağıyla oynanır; 4♠ ise pik rengini ilk söyleyen Kuzey’in deklaranlığında ve Doğu’nun atağıyla oynanır.',
  whatWouldChange: '5’li pik veya kısa bir yan renk (ör. tek kör/sinek) olsaydı 4♠’e düzeltmek belirgin biçimde öne çıkardı (G2b varyantına bak).',
  comparisons: [
    {
      callCode: 'Pass',
      title: '3SA (Pas)',
      targetTricks: 9,
      stoppersAndEntries: '♣K84 ve ♦AJ7 ile hem sinek hem karo korunur; Güney’in ♥KQ desteğiyle 9 löve için iyi denge oluşur.',
      trumpAndShape: 'İki dengeli el (4-4-2-3 ve 4-3-3-3); çaka ihtiyacı yok.',
      likelyLead: 'Batı’dan kör veya karo atağı; ♠ atağında tempo kazanılır.',
      extraTrickPlan: '3 pik + 2–3 karo + 2 kör + 1–2 sinek ile 9 löve planlanır; ♥A ve ♦Q yerleri uygunsa 10. löve (+630) mümkündür.',
      riskSummary: 'Tüm yan renkler iki elde de korunabildiği için ani çöküş riski düşüktür.',
      outcomes: [
        {
          id: 'g2a-3nt-make',
          label: '3SA tam',
          callCode: 'Pass',
          tricks: 9,
          conditionLabel: 'Koşullu: 9 löve (standart savunma)',
          lineExplanation: '9 löve alındığında K-G zonda +600 yazar; 4♠’teki 10. löve aramasına gerek kalmaz.',
          sourceType: 'aciklamali_analiz',
        },
        {
          id: 'g2a-3nt-over',
          label: '3SA +1',
          callCode: 'Pass',
          tricks: 10,
          conditionLabel: 'Koşullu: ♣/♦ açılışından ek löve gelirse',
          lineExplanation: '10 lövede 3SA +1 (+630), 4♠ tam (+620) skorunun bile +10 önündedir.',
          sourceType: 'aciklamali_analiz',
        },
      ],
    },
    {
      callCode: '4S',
      title: '4♠ Kontratı',
      targetTricks: 10,
      stoppersAndEntries: 'Düz 4-3-3-3 elden çaka lövesi gelmediği için kayıplar doğrudan yan renklerde kalır.',
      trumpAndShape: '4-4 pik uyumu ama ayna dağılım (her iki elde de tek/şikan yok).',
      likelyLead: 'Doğu’dan trefl (♣A) veya karo atağı.',
      extraTrickPlan: '10 löve için ♠K, ♥A, ♦Q ve ♣A kayıplarından en az birini elimine etmek gerekir.',
      riskSummary: 'Dışarıdaki yüksek aslar ve ♠K nedeniyle 10. löveyi kurmak zordur; 9 lövede batış (−100) riski vardır.',
      outcomes: [
        {
          id: 'g2a-4s-down',
          label: '4♠ −1',
          callCode: '4S',
          tricks: 9,
          conditionLabel: 'Koşullu: 4 kayıp engellenemezse',
          lineExplanation: 'Aynı 9 löve 3SA’da +600 ederken 4♠’te −100 yazar (700 puanlık ham skor farkı).',
          sourceType: 'aciklamali_analiz',
        },
      ],
    },
  ],
  matchpointNote: 'Gerçek turnuva sonuçları (traveller) olmadığı için çiftler (matchpoints) yüzdesi gösterilmemektedir.',
  reviewAssumptionsForReviewer: [
    'G2a 52 kart dağılımı özgün taslaktır; Mehmet tarafından kontrol edilmelidir.',
    '4-3-3-3 ve ♣K84 ile 3SA’ya pas geçmenin, bu ortaklık profilinde 4♠’e tercih edilmesi doğrulanmalıdır.',
    '3SA için 9/10 löve ve 4♠ için 9 löve koşullu analizleri teyit edilmelidir.',
  ],
  skillTags: ['3sa-vs-4pik', 'ayna-dagilim', 'deklaran-belirleme'],
  difficulty: 'orta',
  reviewStatus: 'pending_bridge_review',
};

/* ==================== G2b ==================== */
export const G2B_DEAL: Deal = {
  id: 'g2b-deal-v1',
  version: 1,
  dealer: 'S',
  vulnerability: 'NS',
  hands: {
    // Güney (Açıcı): 14 HCP, 4-4-2-3
    S: cardsFromCodes(['SK', 'SQ', 'S8', 'S4', 'HA', 'H9', 'H7', 'H3', 'DK', 'D5', 'CQ', 'C8', 'C3']),
    // Kuzey (Cevapçı / Oyuncu): 10 HCP, 5-1-4-3
    N: cardsFromCodes(['SA', 'SJ', 'S9', 'S7', 'S3', 'H6', 'DA', 'DJ', 'D8', 'D4', 'C9', 'C6', 'C4']),
    // Batı: 8 HCP, 2-4-3-4
    W: cardsFromCodes(['ST', 'S5', 'HK', 'HJ', 'H8', 'H2', 'D9', 'D6', 'D2', 'CA', 'CT', 'C7', 'C2']),
    // Doğu: 8 HCP, 2-4-4-3
    E: cardsFromCodes(['S6', 'S2', 'HQ', 'HT', 'H5', 'H4', 'DQ', 'DT', 'D7', 'D3', 'CK', 'CJ', 'C5']),
  },
  reviewStatus: 'pending_bridge_review',
  sourceNote: 'Özgün tasarım tohumu (G2b) — briç incelemesi bekliyor; gerçek turnuva verisi değildir.',
};

export const G2B_PUZZLE: Puzzle = {
  id: 'g2b-puzzle',
  version: 1,
  code: 'G2b',
  topic: 'Zon',
  title: '3SA teklifine 5 pik ve tek kör ile düzeltme',
  subtitle: 'Aynı ihale, farklı el: 5-1-4-3 ile pas mı, 4♠ mi?',
  dealId: G2B_DEAL.id,
  profileId: G2A_PROFILE.id,
  variantGroup: 'G2',
  evaluationMode: 'rubric',
  auctionPrefix: [
    { seat: 'S', call: parseCallCode('1C') },
    { seat: 'W', call: parseCallCode('Pass') },
    { seat: 'N', call: parseCallCode('1S') },
    { seat: 'E', call: parseCallCode('Pass') },
    { seat: 'S', call: parseCallCode('2S') },
    { seat: 'W', call: parseCallCode('Pass') },
    { seat: 'N', call: parseCallCode('3D') },
    { seat: 'E', call: parseCallCode('Pass') },
    { seat: 'S', call: parseCallCode('3NT') },
    { seat: 'W', call: parseCallCode('Pass') },
  ],
  actingSeat: 'N',
  allowedCalls: ['Pass', '4S'],
  visibleInfoNote: 'Ortak 4 pikli dengeli bir elle 3SA teklif etti; senin 5. pikin ve tek körün henüz bilinmiyor.',
  rationaleOptions: [
    {
      id: 'g2b_nine_card_fit',
      label: '9 kartlı pik uyumumuz (5-4) var; ortak 4 pik biliyor, 5. piki henüz bilmiyor.',
      category: 'core',
    },
    {
      id: 'g2b_singleton_ruff_and_clubs',
      label: 'Tek ♥6 kozda çaka değeri üretir ve ♣964 sanzatuda ciddi atak riski taşır.',
      category: 'core',
    },
    {
      id: 'g2b_never_correct_3nt',
      label: 'Ortak 3SA dediğinde asla 4♠’e düzeltilmemelidir.',
      category: 'misconception',
    },
    {
      id: 'g2b_partner_promised_club_ace',
      label: '1♣–3SA dizisi ortaklıkta ♣AK garantisi verir.',
      category: 'misconception',
    },
  ],
  callRubric: {
    '4S': {
      callCode: '4S',
      grade: 'tercih_edilen',
      shortHint: 'Ortağın bilmediği 5. pik ve tek kör, 3SA ile 4♠ arasındaki dengeyi kökten değiştirir.',
      summary: '5-4 pik uyumu, ♥6 kısalığı ve zayıf sinekler (♣964) nedeniyle 4♠’e düzeltmek açıkça tercih edilir.',
    },
    Pass: {
      callCode: 'Pass',
      grade: 'daha_zayif',
      shortHint: '3SA teklifi sana 4 pikli el üzerinden verildi; 5-1-4-3 dağılımda sanzatunun sinek ve kör riskini yeniden ölç.',
      summary: 'Tek kör ve zayıf sineklerle 3SA’da kalmak, 5-4 pik uyumunun sağladığı ekstra löve ve güvenlikten vazgeçmek anlamına gelir.',
    },
  },
  acceptedCallsSummary: 'Tercih edilen: 4♠. Daha zayıf: Pas (3SA).',
  continuationNote: '4♠ pik rengini ilk söyleyen Kuzey’in deklaranlığında ve Doğu’nun atağıyla oynanır; 3SA ise Güney’in deklaranlığında ve Batı’nın atağıyla oynanırdı.',
  whatWouldChange: '4-3-3-3 dağılım ve ♣Kxx olsaydı 3SA’ya pas geçmek çok daha mantıklı olurdu (G2a varyantına bak).',
  comparisons: [
    {
      callCode: '4S',
      title: '4♠ Kontratı',
      targetTricks: 10,
      stoppersAndEntries: 'Köre çaka yapma imkânı sanzatu keser ihtiyacını ortadan kaldırır.',
      trumpAndShape: '5-4 pik (9 koz); 5-1-4-3 dağılımla yüksek koz kontrolü.',
      likelyLead: 'Doğu’dan kör veya karo atağı.',
      extraTrickPlan: '5 koz lövesi + kısa körden çakalar + ♦AK ile 10 veya 11 löve rahatça kurulur.',
      riskSummary: 'Sineklerden en fazla 2–3 kayıp yerine ♣AQ/çaka ile sınırlı kayıp.',
      outcomes: [
        {
          id: 'g2b-4s-make',
          label: '4♠ tam',
          callCode: '4S',
          tricks: 10,
          conditionLabel: 'Koşullu: 5-4 kozda 10 löve',
          lineExplanation: 'Çaka değeri ve 5-4 koz kontrolüyle +620 güvenlidir.',
          sourceType: 'aciklamali_analiz',
        },
        {
          id: 'g2b-4s-over',
          label: '4♠ +1',
          callCode: '4S',
          tricks: 11,
          conditionLabel: 'Koşullu: ♥ çakası veya ♦ empasından ek löve',
          lineExplanation: '11 lövede +650 elde edilir.',
          sourceType: 'aciklamali_analiz',
        },
      ],
    },
    {
      callCode: 'Pass',
      title: '3SA (Pas)',
      targetTricks: 9,
      stoppersAndEntries: '♣Q83 / ♣964 karşısında D-B’de ♣A, ♣K, ♣J ve ♣T toplanmıştır; tek kör bağlantıyı da kırar.',
      trumpAndShape: 'Kuzey’deki 5-1-4-3 dağılım 3SA’da avantaja değil risk faktörüne dönüşür.',
      likelyLead: 'Batı’dan ♣ atağı.',
      extraTrickPlan: '5 pik + 2 karo + 1 kör = 8 hazır löve; 9. löveyi almadan defans sinekleri tahsil edebilir.',
      riskSummary: 'Sinekler açıldığında 4–5 sinek lövesi vererek batma riski çok yüksektir.',
      outcomes: [
        {
          id: 'g2b-3nt-down',
          label: '3SA −1',
          callCode: 'Pass',
          tricks: 8,
          conditionLabel: 'Koşullu: ♣ atağı sonrası 4 sinek + 1 karo/kör',
          lineExplanation: 'Defans sinekleri erken alırsa 3SA 8 lövede (−100) batar; 4♠ (+620) ile arada 720 puanlık fark oluşur.',
          sourceType: 'aciklamali_analiz',
        },
      ],
    },
  ],
  matchpointNote: 'Gerçek turnuva sonuçları (traveller) olmadığı için çiftler (matchpoints) yüzdesi gösterilmemektedir.',
  reviewAssumptionsForReviewer: [
    'G2b 52 kart dağılımı özgün taslaktır; Mehmet tarafından kontrol edilmelidir.',
    '5-1-4-3 (10 HCP) elinin G1/G2 3♦ davetine uygun olup olmadığı veya bazı çiftlerde farklı bir yol (ör. 3♥/splinter) seçilip seçilmeyeceği not edilmelidir.',
    '4♠ (10/11 löve) ve 3SA (♣ atağına karşı 8 löve) koşullu analizleri teyit edilmelidir.',
  ],
  skillTags: ['3sa-vs-4pik', '5-4-uyum', 'kisalik-degeri', 'deklaran-belirleme'],
  difficulty: 'orta',
  reviewStatus: 'pending_bridge_review',
};

/* ==================== G3 ==================== */
export const G3_DEAL: Deal = {
  id: 'g3-deal-v1',
  version: 1,
  dealer: 'S',
  vulnerability: 'NS',
  hands: {
    // Güney (Açıcı / Oyuncu): 13 HCP, 4-3-3-3
    S: cardsFromCodes(['SK', 'SQ', 'S8', 'S4', 'HA', 'HJ', 'H7', 'D9', 'D6', 'D3', 'CK', 'C8', 'C4']),
    // Kuzey (Cevapçı): 11 HCP, 5-3-3-2
    N: cardsFromCodes(['SA', 'SJ', 'S7', 'S5', 'S2', 'HK', 'H8', 'H4', 'DQ', 'D5', 'D2', 'CJ', 'C6']),
    // Batı: 8 HCP, 2-4-4-3
    W: cardsFromCodes(['S9', 'S3', 'HQ', 'H9', 'H5', 'H2', 'DK', 'DJ', 'D8', 'D4', 'CQ', 'C9', 'C3']),
    // Doğu: 8 HCP, 2-3-3-5
    E: cardsFromCodes(['ST', 'S6', 'HT', 'H6', 'H3', 'DA', 'DT', 'D7', 'CA', 'CT', 'C7', 'C5', 'C2']),
  },
  reviewStatus: 'pending_bridge_review',
  sourceNote: 'Özgün tasarım tohumu (G3) — briç incelemesi bekliyor; gerçek turnuva verisi değildir.',
};

export const G3_PROFILE: AgreementProfile = {
  id: 'g3-profile-v1',
  version: 1,
  title: 'Beşli Majör / 2/1 — G3 Karoda Yardım Talebi (Help-Suit Try) Profili',
  baseSystem: 'G1 ile aynı ihaleye benzer (1♣–1♠–2♠–3♦), ancak 3♦ konuşmasının anlamı FARKLIDIR.',
  scopeNote:
    'Bu profilde 3♦ “karo gücü” DEĞİL, “karoda yardım (destek/keser) istiyorum” demektir. Aynı 3♦ sembolü farklı ortaklık anlaşmasında tamamen farklı karar ve gerekçe üretir.',
  trumpStatus: 'Pik koz üzerinde uyum kuruldu; cevapçı karodaki kayıplarını kapatmak için açıcıdan karo yardımı soruyor.',
  fourNtMeaning: 'none',
  meanings: [
    { callCode: '1C', speakerLabel: 'Güney (Sen)', meaning: 'Açış eli (~12+ HCP), en az 3’lü sinek.' },
    { callCode: '1S', speakerLabel: 'Kuzey (Ortak)', meaning: 'En az 4’lü pik, 6+ HCP.' },
    { callCode: '2S', speakerLabel: 'Güney (Sen)', meaning: '4’lü pik desteği, dengeli ~12–14 HCP.' },
    {
      callCode: '3D',
      speakerLabel: 'Kuzey (Ortak)',
      meaning: 'Yalnız bu G3 profilinde: KARODA YARDIM TALEBİ (help-suit game try). Karoda kayıplarım var; burada papaz/dam/as veya kısalığın varsa 4♠ söyle, yoksa 3♠ ile dur.',
    },
  ],
};

export const G3_PUZZLE: Puzzle = {
  id: 'g3-puzzle',
  version: 1,
  code: 'G3',
  topic: 'Zon',
  title: 'Aynı 3♦ bu kez “karoda yardım istiyorum” demek',
  subtitle: 'Anlaşma değiştiğinde 3♠, 3SA ve 4♠ kararı neden değişir?',
  dealId: G3_DEAL.id,
  profileId: G3_PROFILE.id,
  evaluationMode: 'rubric',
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
  visibleInfoNote: 'Dikkat: Bu profilde 3♦ karo gücü değil, karoda yardım talebidir.',
  rationaleOptions: [
    {
      id: 'g3_no_diamond_help',
      label: '♦963 ile ortağın yardım istediği karoda hiç değerim veya kısalığım yok.',
      category: 'core',
    },
    {
      id: 'g3_min_flat_13',
      label: '13 HCP ve 4-3-3-3 düz el; yardım talebini reddedip 3♠ ile durmak gerekir.',
      category: 'core',
    },
    {
      id: 'g3_assume_diamond_strength',
      label: 'Ortak 3♦ dediğine göre karosu çok güçlü ve keserlidir.',
      category: 'misconception',
    },
    {
      id: 'g3_bid_3nt_blindly',
      label: 'Kör ve sinek keserim var; karo zayıf olsa da 3SA oynanır.',
      category: 'misconception',
    },
  ],
  callRubric: {
    '3S': {
      callCode: '3S',
      grade: 'tercih_edilen',
      shortHint: 'Önce anlaşmayı oku: 3♦ burada karo gücü değil, karo desteği talebi; elindeki karo kartlarına ve dağılıma bak.',
      summary: 'Bu anlaşmada ♦963 tam bir sıfır yardım elidir. 13 HCP ve 4-3-3-3 düz dağılımla 3♠’te durmak doğru ve disiplinli karardır.',
    },
    '4S': {
      callCode: '4S',
      grade: 'daha_zayif',
      shortHint: 'Karo yardım talebini hangi karo değerin veya kısalığınla kabul etmeyi düşünüyorsun?',
      summary: '3♦’ü G1’deki gibi karo gücü sanarak 4♠’e gitmek, iki elde birden korumasız karo kayıplarıyla batma riskini doğurur.',
    },
    '3NT': {
      callCode: '3NT',
      grade: 'daha_zayif',
      shortHint: 'Bu anlaşmada karo için yardım isteniyor; karo keseri olmadan sanzatu riskini yeniden değerlendir.',
      summary: '♦963 ile sanzatu oynamak, defansın açık olan karodan erken löveler almasına kapı açar.',
    },
  },
  acceptedCallsSummary: 'Tercih edilen: 3♠. Daha zayıf: 4♠ ve 3SA (anlaşma karo yardımı isterken ♦963 ile kabul etmek).',
  continuationNote: '3♠ pas geçildiğinde pik rengini ilk söyleyen Kuzey deklaran, Doğu ilk atakçıdır.',
  whatWouldChange: 'Aynı ihale G1 profilinde (karo değerleri) olsaydı ya da elimizde ♦Kxx / ♦xx (kısalık) olsaydı değerlendirme kökten değişirdi.',
  comparisons: [
    {
      callCode: '3S',
      title: '3♠ Kontratı',
      targetTricks: 9,
      stoppersAndEntries: 'Karo kayıpları 3♠ seviyesinde tolere edilir.',
      trumpAndShape: '5-4 pik uyumu; iki elde de karo zayıftır.',
      likelyLead: 'Doğu’dan karo veya sinek atağı.',
      extraTrickPlan: '5 pik + 2 kör + 1 sinek + 1 karo (veya koz/yan renk) = 9 löve.',
      riskSummary: 'Kayıplar sınırlanır; 4. seviye tehlikesinden kaçınılır.',
      outcomes: [
        {
          id: 'g3-3s-make',
          label: '3♠ tam',
          callCode: '3S',
          tricks: 9,
          conditionLabel: 'Koşullu: 9 löve ile güvenli duruş',
          lineExplanation: '3♠ tam (+140), karodan 2–3 kayıp varken en iyi pratik skordur.',
          sourceType: 'aciklamali_analiz',
        },
      ],
    },
    {
      callCode: '4S',
      title: '4♠ Kontratı',
      targetTricks: 10,
      stoppersAndEntries: 'Her iki elde de yüksek karo yok; defans ♦A ve ♦K’yi alır.',
      trumpAndShape: 'Düz 4-3-3-3 açıcı el, karoda ek çaka yok.',
      likelyLead: 'Doğu’dan ♦A / ♦7 veya ♣ atağı.',
      extraTrickPlan: 'Defans 2–3 karo + 1–2 sinek lövesi almadan 10 löveye ulaşmak zordur.',
      riskSummary: 'Karodaki yardım eksikliği doğrudan 4. seviyede batışa neden olur.',
      outcomes: [
        {
          id: 'g3-4s-down',
          label: '4♠ −1',
          callCode: '4S',
          tricks: 9,
          conditionLabel: 'Koşullu: ♦A, ♦K ve ♣A/♥Q kayıpları',
          lineExplanation: 'Zonda −100, 3♠ tam (+140) skoruna göre 240 puan kayıptır.',
          sourceType: 'aciklamali_analiz',
        },
      ],
    },
    {
      callCode: '3NT',
      title: '3SA Kontratı',
      targetTricks: 9,
      stoppersAndEntries: '♦963 karşısında defansta ♦A, ♦K, ♦J toplanmıştır; karo atağı felaket olur.',
      trumpAndShape: 'İki dengeli elde de karo keseri yok.',
      likelyLead: 'Batı’dan karo atağı (♦4/♦J).',
      extraTrickPlan: 'Defans karodan en az 3–4 löve almadan önce 9 löve çıkarmak mümkün değildir.',
      riskSummary: 'Karo keseri olmayan bir elde 3SA yüksek batış riski taşır.',
      outcomes: [
        {
          id: 'g3-3nt-down',
          label: '3SA −2',
          callCode: '3NT',
          tricks: 7,
          conditionLabel: 'Koşullu: ♦ atağında defans karoyu tahsil ederse',
          lineExplanation: '7 lövede −200 puan.',
          sourceType: 'aciklamali_analiz',
        },
      ],
    },
  ],
  matchpointNote: 'Gerçek turnuva sonuçları (traveller) olmadığı için çiftler (matchpoints) yüzdesi gösterilmemektedir.',
  reviewAssumptionsForReviewer: [
    'G3 52 kart dağılımı ve “karoda yardım talebi” profili özgün taslaktır; Mehmet tarafından kontrol edilmelidir.',
    'Bu elde 3♠ tam (+140) vs 4♠ −1 (−100) vs 3SA −2 (−200) analizleri teyit edilmelidir.',
    'İpucu metninin ortak eli hakkında garanti vermeden yalnız anlaşmayı hatırlattığı doğrulanmalıdır.',
  ],
  skillTags: ['ortaklik-anlasmasi', 'yardim-talebi', '3d-farki'],
  difficulty: 'orta',
  reviewStatus: 'pending_bridge_review',
};

export const GAME_SCENARIOS_EXTRA: ScenarioPackage[] = [
  { deal: G2A_DEAL, profile: G2A_PROFILE, puzzle: G2A_PUZZLE },
  { deal: G2B_DEAL, profile: G2A_PROFILE, puzzle: G2B_PUZZLE },
  { deal: G3_DEAL, profile: G3_PROFILE, puzzle: G3_PUZZLE },
];
