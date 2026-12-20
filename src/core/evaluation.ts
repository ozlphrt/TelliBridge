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
      'Seçtiğin gerekçe elinde olmayan bir garanti varsayıyor; anlaşmayı kontrol et.';
  } else if (callEntry.grade === 'tercih_edilen') {
    if (coreCount >= 2 || (totalCoreOptions === 1 && coreCount === 1)) {
      reasoningGrade = 'temel_unsurlari_kapsiyor';
      reasoningFeedback = 'Karar ve gerekçe tutarlı; temel unsurlar tamam.';
    } else if (coreCount === 1) {
      reasoningGrade = 'kismen';
      reasoningFeedback = 'İyi nokta; diğer temel unsuru (risk veya el sınırı) da ekle.';
    } else {
      reasoningGrade = 'eksik';
      reasoningFeedback = 'Çağrı iyi ama gerekçe karar anındaki temel farkı açıklamıyor.';
    }
  } else if (callEntry.grade === 'savunulabilir') {
    if (defensibleCount >= 1) {
      reasoningGrade = 'temel_unsurlari_kapsiyor';
      reasoningFeedback = 'Alternatif karar, eldeki gerekçeyle tutarlı.';
    } else if (coreCount >= 1) {
      reasoningGrade = 'kismen';
      reasoningFeedback = 'Doğru gözlem; bu alternatifi seçme nedenini netleştir.';
    } else {
      reasoningGrade = 'eksik';
      reasoningFeedback = 'Bu seçimin gerekçesi eksik kaldı.';
    }
  } else {
    // Daha zayıf call
    reasoningGrade = 'eksik';
    reasoningFeedback = 'Bu çağrı önemli bir şansı veya güvenlik sınırını kaçırıyor.';
  }

  const overrideFeedback = callEntry.reasoningFeedbackByGrade?.[reasoningGrade];
  if (overrideFeedback) {
    reasoningFeedback = overrideFeedback;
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
