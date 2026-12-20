import type { CallGrade, EvaluationResult, Puzzle, ReasoningGrade } from './types';

export const CALL_GRADE_LABEL_TR: Record<CallGrade, string> = {
  tercih_edilen: 'Tercih edilen',
  savunulabilir: 'Savunulabilir',
  daha_zayif: 'Daha zayıf',
};

export const REASONING_GRADE_LABEL_TR: Record<ReasoningGrade, string> = {
  temel_unsurlari_kapsiyor: 'Temel unsurları kapsıyor',
  kismen: 'Kısmen',
  eksik: 'Eksik',
};

/**
 * Evaluates a player's bidding decision and reasoning using ONLY decision-time rubric rules.
 * Never reads partner cards, opponent cards, or post-decision trick outcomes.
 */
export function evaluateDecision(
  puzzle: Puzzle,
  chosenCall: string,
  selectedReasonIds: readonly string[],
): EvaluationResult {
  const callEntry = puzzle.callRubric[chosenCall];
  if (!callEntry) {
    throw new Error(`Bu bulmacada ${chosenCall} için değerlendirme kuralı bulunamadı.`);
  }

  const optionsById = new Map(puzzle.rationaleOptions.map((opt) => [opt.id, opt]));
  const validIds = selectedReasonIds.filter((id) => optionsById.has(id));

  let coreCount = 0;
  let defensibleNtCount = 0;
  let misconceptionCount = 0;

  for (const id of validIds) {
    const category = optionsById.get(id)!.category;
    if (category === 'core') coreCount += 1;
    else if (category === 'defensible_nt') defensibleNtCount += 1;
    else misconceptionCount += 1;
  }

  let reasoningGrade: ReasoningGrade;
  let reasoningFeedback: string;

  if (misconceptionCount > 0) {
    // Preferred call never turns a flawed assumption into sound reasoning.
    reasoningGrade = coreCount > 0 || defensibleNtCount > 0 ? 'kismen' : 'eksik';
    reasoningFeedback =
      'Seçtiğin gerekçelerden en az biri karar anında elimizde olmayan bir garanti varsayıyor. Bu anlaşmada 1♣ sinek keseri, 3♦ ise tek başına yürüyen karo rengi vadetmez.';
  } else if (chosenCall === '4S') {
    if (coreCount >= 2) {
      reasoningGrade = 'temel_unsurlari_kapsiyor';
      reasoningFeedback =
        'Hem elin üst sınırını ve karo uyumunu hem de 1♣ açışının sinek keseri vadetmediğini birlikte değerlendirdin.';
    } else if (coreCount === 1) {
      reasoningGrade = 'kismen';
      reasoningFeedback =
        'Doğru bir noktaya değindin. Analizi tamamlamak için el kuvveti/karo uyumu ile sinek keseri riskini birlikte kontrol et.';
    } else {
      reasoningGrade = 'eksik';
      reasoningFeedback =
        '4♠ seçimi makul olsa da, gerekçen 4♠’i 3SA’dan ayıran temel karar-zamanı unsurlarını doğrudan karşılamıyor.';
    }
  } else if (chosenCall === '3NT') {
    if (defensibleNtCount >= 1 && coreCount >= 0) {
      reasoningGrade = 'temel_unsurlari_kapsiyor';
      reasoningFeedback =
        'Dengeli 4-4-2-3 dağılım ve ♥AQ keseriyle 3SA’yı zorunlu final kontrat değil, oyun seçimi teklifi olarak gerekçelendirmen tutarlı.';
    } else if (coreCount >= 1) {
      reasoningGrade = 'kismen';
      reasoningFeedback =
        'Doğru gözlemler yaptın; ancak 3SA teklifinin temel dayanağı dengeli yapı ve ortağa pik/SA seçimi bırakma fikridir.';
    } else {
      reasoningGrade = 'eksik';
      reasoningFeedback =
        '3SA seçiminin karar anındaki gerekçesi eksik kaldı.';
    }
  } else {
    // 3S or weaker call without misconception
    reasoningGrade = 'eksik';
    reasoningFeedback =
      '2♠ cevabın zaten açılış aralığını gösterdi; 14 HCP ve ♦K5 ile bu davet profilinde pas/3♠ altında kalmak zon şansını gereksiz yere bırakır.';
  }

  return {
    chosenCall,
    selectedReasonIds: validIds,
    callGrade: callEntry.grade,
    reasoningGrade,
    shortHint: callEntry.shortHint,
    decisionSummary: callEntry.summary,
    whatWouldChange: puzzle.whatWouldChange,
    reasoningFeedback,
  };
}
