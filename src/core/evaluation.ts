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
  const totalCoreOptions = puzzle.rationaleOptions.filter((opt) => opt.category === 'core').length;

  let coreCount = 0;
  let defensibleCount = 0;
  let misconceptionCount = 0;

  for (const id of validIds) {
    const category = optionsById.get(id)!.category;
    if (category === 'core') coreCount += 1;
    else if (category === 'defensible_nt' || category === 'defensible_alt') defensibleCount += 1;
    else misconceptionCount += 1;
  }

  let reasoningGrade: ReasoningGrade;
  let reasoningFeedback: string;

  if (misconceptionCount > 0) {
    // Preferred call never turns a flawed assumption into sound reasoning.
    reasoningGrade = coreCount > 0 || defensibleCount > 0 ? 'kismen' : 'eksik';
    reasoningFeedback =
      'Seçtiğin gerekçelerden en az biri karar anında elimizde olmayan bir garanti veya yanlış sistem varsayımı içeriyor. Anlaşmayı ve elindeki somut kanıtları tekrar kontrol et.';
  } else if (callEntry.grade === 'tercih_edilen') {
    if (coreCount >= 2 || (totalCoreOptions === 1 && coreCount === 1)) {
      reasoningGrade = 'temel_unsurlari_kapsiyor';
      reasoningFeedback =
        'Seçtiğin karar, bu ortaklık anlaşması ve elindeki somut kanıtlarla tutarlı; temel unsurları kapsadın.';
    } else if (coreCount === 1) {
      reasoningGrade = 'kismen';
      reasoningFeedback =
        'Doğru bir noktaya değindin. Analizi tamamlamak için karar anındaki diğer temel unsuru da (ör. risk, el sınırı veya sistem şartı) birlikte kontrol et.';
    } else {
      reasoningGrade = 'eksik';
      reasoningFeedback =
        'Seçtiğin çağrı makul olsa da, gerekçen bu çağrıyı alternatiflerinden ayıran temel karar-zamanı unsurlarını doğrudan karşılamıyor.';
    }
  } else if (callEntry.grade === 'savunulabilir') {
    if (defensibleCount >= 1) {
      reasoningGrade = 'temel_unsurlari_kapsiyor';
      reasoningFeedback =
        'Savunulabilir alternatifi doğru bağlamda ve karar anındaki somut gerekçeyle sunduğun için mantığın tutarlı.';
    } else if (coreCount >= 1) {
      reasoningGrade = 'kismen';
      reasoningFeedback =
        'Doğru gözlemler yaptın; ancak bu alternatifi tercih etmenin temel dayanağını daha doğrudan belirtmelisin.';
    } else {
      reasoningGrade = 'eksik';
      reasoningFeedback = 'Bu seçimin karar anındaki gerekçesi eksik kaldı.';
    }
  } else {
    // Daha zayıf call
    reasoningGrade = 'eksik';
    reasoningFeedback =
      'Bu çağrı, bu senaryodaki el bilgisi ve ortaklık anlaşması ışığında önemli bir fırsatı veya güvenlik eşiğini kaçırıyor.';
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
