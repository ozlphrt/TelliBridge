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
 * Hint stage: strictly shows ONLY one short decision-time hint and the user's own call.
 * Partner's hand, opponent hands, contract comparisons, and duplicate scores are intentionally NOT rendered here.
 */
export const HintCard: React.FC<HintCardProps> = ({
  evaluation,
  onRevealDetail,
  onRetry,
}) => {
  return (
    <section className="hint-card" aria-label="Kısa ipucu" data-testid="hint-stage">
      <div className="hint-top-row">
        <span className="hint-badge">İpucu</span>
        <span className="hint-choice-pill">
          <CallBadge call={evaluation.chosenCall} iconSize={18} />
        </span>
      </div>

      <blockquote className="hint-quote">
        <SuitText text={evaluation.shortHint} />
      </blockquote>

      <p className="hint-privacy-note">Ortağın eli ve skorlar gizli.</p>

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
