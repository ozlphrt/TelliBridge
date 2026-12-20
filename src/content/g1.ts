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
  title: 'Beşli Majör / 2/1 — G1 Karo Değerleri ile Davet Profili',
  baseSystem: 'Beşli majör / 2/1 temelli profil (1♣–1♠ devamlarını tek başına belirlemez).',
  scopeNote:
    'Bu anlamlar yalnızca bu G1 ortaklık profiline aittir. 3♦ konuşmasının briçte tek ve evrensel bir anlamı yoktur; farklı ortaklıklarda yardım talebi, natürel veya farklı bir davet gösterebilir.',
  trumpStatus: 'Pik koz üzerinde 4-4 uyum kuruldu (1♠ en az dört pik, 2♠ dört kart destek).',
  meanings: [
    {
      callCode: '1C',
      speakerLabel: 'Güney (Sen)',
      meaning: 'Açış eli (~12+ HCP), en az 3’lü sinek; sinek keseri veya uzun sinek vadetmez.',
    },
    {
      callCode: '1S',
      speakerLabel: 'Kuzey (Ortak)',
      meaning: 'En az 4’lü pik, 6+ HCP.',
    },
    {
      callCode: '2S',
      speakerLabel: 'Güney (Sen)',
      meaning: '4’lü pik desteği, dengeli veya yarı dengeli açış aralığında yükseltme (~12–14 HCP).',
    },
    {
      callCode: '3D',
      speakerLabel: 'Kuzey (Ortak)',
      meaning:
        'Yalnız bu anlaşmada: zon daveti (~10–11 HCP) ve karoda değerler (genellikle 4+ pikle). Tek başına yürüyen karo rengi ya da sinek/kör keseri garanti etmez.',
    },
  ],
};

export const G1_PUZZLE: Puzzle = {
  id: 'g1-puzzle',
  version: 1,
  code: 'G1',
  topic: 'Zon',
  title: 'Karo değerleriyle davet sonrası karar',
  subtitle: '1♣ – 1♠ – 2♠ – 3♦ ihalelerinde 3♠, 3SA ve 4♠ arasında seçim',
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
  visibleInfoNote:
    'Yalnız kendi 13 kartını, ihale sırasını, zon durumunu ve bu elde oynanan ortaklık anlaşmasını biliyorsun.',
  rationaleOptions: [
    {
      id: 'r_max_and_diamond_fit',
      label: '14 HCP ile 2♠ üst sınırındayım ve ♦K5 ortağın 3♦ değerleriyle iyi örtüşüyor.',
      category: 'core',
    },
    {
      id: 'r_club_risk_no_promise',
      label: '1♣ açışı sinek keseri vadetmez; ♣Q83 tek başına 3SA için kırılgan kalabilir.',
      category: 'core',
    },
    {
      id: 'r_balanced_choice_of_games',
      label: '4-4-2-3 dengeli elim ve ♥AQ keserimle 3SA’yı oyun seçimi teklifi olarak sunuyorum.',
      category: 'defensible_nt',
    },
    {
      id: 'r_3d_guarantees_run',
      label: 'Ortağın 3♦ konuşması karoda kesin uzun renk löveleri ve keser garanti eder.',
      category: 'misconception',
    },
    {
      id: 'r_1c_guarantees_clubs',
      label: '1♣ açtığım için sinek rengi güvende sayılır.',
      category: 'misconception',
    },
    {
      id: 'r_minimum_stop',
      label: '14 HCP zon için sınırda; 3♠ ile durmak daha güvenlidir.',
      category: 'misconception',
    },
  ],
  callRubric: {
    '4S': {
      callCode: '4S',
      grade: 'tercih_edilen',
      shortHint: 'Karo uyumunu iyi gördün; 3SA için sinek ve kör keserlerinin tek başına ne kadar sağlam olduğunu da zihninde kontrol et.',
      summary:
        'Bu profilde 14 HCP, 2♠ yükseltmesinin üst sınırıdır. ♦K5 ortağın 3♦ değerleriyle iyi çalışır ve 1♣ sinek keseri garanti etmediğinden 4♠ en sağlam zon kararıdır.',
    },
    '3NT': {
      callCode: '3NT',
      grade: 'savunulabilir',
      shortHint: 'Kör keserine ve dengeli yapıya baktın; 1♣ açışının sinek keseri garanti etmediğini de hesaba kat.',
      summary:
        '4-4-2-3 dengeli el ve ♥AQ ile 3SA’yı oyun seçimi (choice of games) teklifi olarak sunmak savunulabilir; ancak ♣Q83 atağa karşı kırılgandır.',
    },
    '3S': {
      callCode: '3S',
      grade: 'daha_zayif',
      shortHint: '2♠ zaten elinin alt aralığını anlattı; 14 HCP ve ♦K5 ile zon davetini reddetmeden önce elinin üst sınırda olup olmadığını tekrar tart.',
      summary:
        'Kırmızıda (zonda) zon bonusu yüksektir. 14 HCP ve ortağın değer gösterdiği karoda papaz, 3♦ davetini kabul etmek için yeterli gerekçedir.',
    },
  },
  acceptedCallsSummary:
    'Tercih edilen çağrı: 4♠. Savunulabilir alternatif: 3SA (sadece oyun seçimi teklifi olarak ve sinek riski farkındalığıyla). Daha zayıf: 3♠.',
  continuationNote:
    '3SA söylersen ihale henüz bitmez: ortak (Kuzey) dengeli 4 pikle pas geçebilir ya da dağılımsal / zayıf sinekli 5 pikle 4♠’e düzeltebilir. Bu takip kararı G2a/G2b senaryolarında (sonraki sürüm) incelenecek.',
  whatWouldChange:
    'Sineklerde sağlam bir keser (ör. ♣Axx veya ♣KJx) ve daha zayıf pik kalitesi olsaydı 3SA öne çıkabilirdi; elin 12 HCP ve ♦xx olsaydı 3♠ ile durmak daha makul hâle gelirdi. Ayrıca 3♦ farklı bir anlaşmayla “karoda yardım talebi” olsaydı değerlendirme kökten değişirdi.',
  comparisons: [
    {
      callCode: '4S',
      title: '4♠ Kontratı',
      targetTricks: 10,
      stoppersAndEntries:
        'Keser bağımlılığı düşüktür; ♥AQ dışındaki kayıplar koz ve karo ile kontrol edilir. El geçişleri koz ve ♦K / ♦A arasında akıcıdır.',
      trumpAndShape:
        'Kuzey-Güney’de 4-4 pik uyumu (♠K1084 karşılık ♠AQ62). Köre iki tur çaka potansiyeli sınırlı ama kör kaybı eldeki empasa veya karoya atmaya göre yönetilir.',
      likelyLead: 'Doğu’dan karo veya sinek atağı; sinek atağında ♣A-K çekilse bile kör ve karo kontrolü elde kalır.',
      extraTrickPlan:
        'Kozları toplarken ♥Q empası veya karoda 3-3/valenin düşmesiyle 10. löve planlanır; yan renklerden ani 5 löve verme riski 3SA’ya göre belirgin biçimde düşüktür.',
      riskSummary: '4-1 koz veya her iki empasın birden ters çıkması durumunda dikkatli oyun gerekir; ancak tek bir zayıf renkten anında batma riski azdır.',
      outcomes: [
        {
          id: 'g1-4s-make',
          label: '4♠ tam',
          callCode: '4S',
          tricks: 10,
          conditionLabel: 'Doğu atağı sonrası makul oyun hattı (koşuştan 10 löve)',
          lineExplanation:
            'Kayıplar: en fazla 2 sinek ve 1 kör (veya 1 karo). Koşullu analizde ♠4-4 uyumu ve ♦AK109 ile 10 löve güvenli biçimde kurulabilir.',
          sourceType: 'aciklamali_analiz',
        },
      ],
    },
    {
      callCode: '3NT',
      title: '3SA Kontratı',
      targetTricks: 9,
      stoppersAndEntries:
        '♥AQ iyi bir keser olsa da ♣Q83 tek başına ♣A1095 ve ♣K karşısında kırılgandır. İlk atak Batı’dan geldiği için sinek atağı doğrudan zayıf halkaya isabet eder.',
      trumpAndShape:
        'İki dengeli el (4-4-2-3 ve 4-2-4-3). 4-4 pikten elde edilecek esneklik ve uzun renk koruması 3SA’da kullanılmaz.',
      likelyLead: 'Batı’dan sinek atağı (ör. ♣5/♣10). D-B’nin ♣A ve ♣K ile üç sinek lövesi alma ve körden dördüncü/beşinci löveyi açma şansı doğar.',
      extraTrickPlan:
        'Hazır 6 lövenin (♠AKQ + ♥A + ♦AK) yanına 3 ek löve için 4. pik, karo uzunluğu ve ♥Q empası birlikte planlanır; sinek geçişleri erken kesilirse tempo kaybedilir.',
      riskSummary: 'Zon (+600) ile batış (−100) arasındaki salınım yüksektir; üstelik 4♠ tam (+620) aynı 10 lövede değil, kendi 10 löve hedefinde bile 3SA tamdan (+600) +20 fazladır.',
      outcomes: [
        {
          id: 'g1-3nt-make',
          label: '3SA tam',
          callCode: '3NT',
          tricks: 9,
          conditionLabel: 'Koşullu: ♣ atağı sonrası doğru sırayla 9 löve',
          lineExplanation:
            'Eğer defans sinekleri bloke etmez veya tempo kaybederse ve oynayan 4 pik + 2 karo + ♥AQ ile 9 löveyi zamanında alabilirse +600 elde edilir. Ancak iki kontratta aynı löve sayısını otomatik varsayamayız.',
          sourceType: 'aciklamali_analiz',
        },
        {
          id: 'g1-3nt-down',
          label: '3SA −1',
          callCode: '3NT',
          tricks: 8,
          conditionLabel: 'Koşullu: ♣ atağı sonrası tempo kaybedilip defans 5 löveye ulaşırsa',
          lineExplanation:
            'Batı’nın ♣ atağıyla D-B üç sinek lövesi alabilir; oynayan ♦ veya ♥ sırasını kaçırıp defansa erken el verirse 3SA sekiz lövede (−100) kalma riski taşır.',
          sourceType: 'aciklamali_analiz',
        },
      ],
    },
  ],
  matchpointNote:
    'Gerçek turnuva sonuçları (traveller) bulunmadığı için çiftler (matchpoints) yüzdesi gösterilmemektedir.',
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
