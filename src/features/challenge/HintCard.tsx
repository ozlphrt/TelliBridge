import React from 'react';
import type { EvaluationResult, Puzzle } from '../../core/types';
import { CallBadge, SuitText } from './SuitIcon';

interface HintCardProps {
  puzzle: Puzzle;
  evaluation: EvaluationResult;
  onRevealDetail: () => void;
  onRetry: () => void;
}

/**
 * Hint stage: strictly shows ONLY one short decision-time hint and the user's own choices.
 * Partner's hand, opponent hands, contract comparisons, and duplicate scores are intentionally NOT rendered here.
 */
export const HintCard: React.FC<HintCardProps> = ({
  puzzle,
  evaluation,
  onRevealDetail,
  onRetry,
}) => {
  const chosenLabels = puzzle.rationaleOptions
    .filter((opt) => evaluation.selectedReasonIds.includes(opt.id))
    .map((opt) => opt.label);

  return (
    <section className="hint-card" aria-label="Kısa ipucu" data-testid="hint-stage">
      <div className="hint-top-row">
        <span className="hint-badge">Kısa İpucu</span>
        <span className="hint-choice-pill">
          Seçimin: <CallBadge call={evaluation.chosenCall} iconSize={16} />
        </span>
      </div>

      <ul className="hint-chosen-reasons">
        {chosenLabels.map((text, idx) => (
          <li key={idx}>
            <SuitText text={text} />
          </li>
        ))}
      </ul>

      <blockquote className="hint-quote">
        <SuitText text={evaluation.shortHint} />
      </blockquote>

      <p className="hint-privacy-note">
        Ortağın eli, devam deklarasyonları ve kontrat karşılaştırması sen “Ayrıntıyı göster” deyene kadar gizlidir.
      </p>

      <div className="hint-actions">
        <button type="button" className="btn-primary" onClick={onRevealDetail}>
          Ayrıntıyı göster
        </button>
        <button type="button" className="btn-secondary" onClick={onRetry}>
          Tekrar dene
        </button>
      </div>
    </section>
  );
};
