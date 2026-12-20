import React, { useState } from 'react';
import { nextSeat, partnerSeat, projectContract } from '../../core/auction';
import { formatCallTr, SEAT_LABEL_TR, VULNERABILITY_LABEL_TR } from '../../core/cards';
import { CALL_GRADE_LABEL_TR, REASONING_GRADE_LABEL_TR } from '../../core/evaluation';
import { calculateDuplicateScore, formatSignedScore } from '../../core/scoring';
import type { CallGrade, Deal, EvaluationResult, Puzzle, ReasoningGrade } from '../../core/types';
import { HandDisplay } from './HandDisplay';
import { CallBadge, SuitText } from './SuitIcon';

interface DetailedExplanationProps {
  deal: Deal;
  puzzle: Puzzle;
  evaluation: EvaluationResult;
  privateNote: string;
  attemptCount: number;
  queuedForReview: boolean;
  nextScenarioLabel?: string;
  onNextScenario?: () => void;
  onGoHome: () => void;
  onRetry: () => void;
  onClearData: () => Promise<void>;
}

const CALL_GRADE_ICON: Record<CallGrade, string> = {
  tercih_edilen: '✓',
  savunulabilir: '≈',
  daha_zayif: '!',
};

const REASONING_GRADE_ICON: Record<ReasoningGrade, string> = {
  temel_unsurlari_kapsiyor: '✓',
  kismen: '◐',
  eksik: '!',
};

export const DetailedExplanation: React.FC<DetailedExplanationProps> = ({
  deal,
  puzzle,
  evaluation,
  privateNote,
  attemptCount,
  queuedForReview,
  nextScenarioLabel,
  onNextScenario,
  onGoHome,
  onRetry,
  onClearData,
}) => {
  const [showAllHands, setShowAllHands] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const partner = partnerSeat(puzzle.actingSeat);
  const leftOpp = nextSeat(puzzle.actingSeat);
  const rightOpp = nextSeat(partner);

  return (
    <div className="detail-stack" data-testid="revealed-stage">
      {/* SECTION 1: Decision-time assessment */}
      <section className="detail-card decision-eval-card" aria-label="Karar anında bilinenler">
        <div className="section-eyebrow">1. Karar Anı</div>
        <h2 className="detail-heading-inline">
          Seçimin:{' '}
          <span className="inline-bid-pill">
            <CallBadge call={evaluation.chosenCall} iconSize={20} />
          </span>
        </h2>

        <div className="grade-row">
          <div className={`grade-pill grade-${evaluation.callGrade}`}>
            <span className="grade-icon" aria-hidden="true">
              {CALL_GRADE_ICON[evaluation.callGrade]}
            </span>
            <span>
              <small>Çağrı:</small> <strong>{CALL_GRADE_LABEL_TR[evaluation.callGrade]}</strong>
            </span>
          </div>

          <div className={`grade-pill grade-${evaluation.reasoningGrade}`}>
            <span className="grade-icon" aria-hidden="true">
              {REASONING_GRADE_ICON[evaluation.reasoningGrade]}
            </span>
            <span>
              <small>Gerekçe:</small> <strong>{REASONING_GRADE_LABEL_TR[evaluation.reasoningGrade]}</strong>
            </span>
          </div>
        </div>

        {queuedForReview ? (
          <div className="queue-notice" role="status">
            <strong>Tekrar kuyruğu</strong>’na eklendi.
          </div>
        ) : null}

        <p className="detail-lead">
          <SuitText text={evaluation.decisionSummary} />
        </p>

        <p className="eval-inline-text">
          <strong>Gerekçe:</strong> <SuitText text={evaluation.reasoningFeedback} />
        </p>

        {privateNote.trim() ? (
          <div className="saved-note-box">
            <strong>Notun:</strong> {privateNote}
          </div>
        ) : null}

        <div className="eval-subblock">
          <p>
            <SuitText text={puzzle.acceptedCallsSummary} />
          </p>
          <p className="muted-note">
            <SuitText text={puzzle.continuationNote} />
          </p>
          <p className="muted-note">
            <strong>Ne değişirse?</strong> <SuitText text={evaluation.whatWouldChange} />
          </p>
        </div>
      </section>

      {/* SECTION 2: Post-decision reveal */}
      <section className="detail-card reveal-card" aria-label="Sonradan öğrenilenler">
        <div className="section-eyebrow">2. Çözüm Sonrası</div>
        <h2>Ortağın eli ve skorlar</h2>

        {puzzle.postAnswerDisclaimer ? (
          <div className="post-answer-banner" role="note" data-testid="post-answer-disclaimer">
            <SuitText text={puzzle.postAnswerDisclaimer} />
          </div>
        ) : null}

        <HandDisplay
          title={`${SEAT_LABEL_TR[partner]} — Ortağın Eli (13 kart)`}
          cards={deal.hands[partner]}
          showStats
          variant="partner"
        />

        <div className="all-hands-toggle-wrap">
          <button
            type="button"
            className="btn-secondary btn-sm"
            onClick={() => setShowAllHands((v) => !v)}
            aria-expanded={showAllHands}
          >
            {showAllHands ? 'Rakipleri gizle' : 'Tüm 4 eli göster'}
          </button>
        </div>

        {showAllHands ? (
          <div className="opponents-grid">
            <HandDisplay
              title={`${SEAT_LABEL_TR[leftOpp]} (Rakip)`}
              cards={deal.hands[leftOpp]}
              showStats
              compact
              variant="opponent"
            />
            <HandDisplay
              title={`${SEAT_LABEL_TR[rightOpp]} (Rakip)`}
              cards={deal.hands[rightOpp]}
              showStats
              compact
              variant="opponent"
            />
          </div>
        ) : null}

        <div className="comparison-grid">
          {puzzle.comparisons.map((spec) => {
            const projected = projectContract(deal.dealer, puzzle.auctionPrefix, spec.callCode);
            return (
              <article
                key={spec.callCode}
                className="comparison-card"
                data-testid={`comparison-${spec.callCode}`}
              >
                <div className="comparison-head">
                  <h3 className="comparison-title-inline">
                    <CallBadge call={spec.callCode} iconSize={20} />
                    <span>
                      {formatCallTr(spec.callCode) === spec.title.split(' ')[0]
                        ? ''
                        : ` — ${spec.title}`}
                    </span>
                  </h3>
                  <span className="comparison-target">{spec.targetTricks} löve</span>
                </div>

                <div className="comparison-roles">
                  <span>
                    <strong>Deklaran:</strong> {SEAT_LABEL_TR[projected.declarer]}
                  </span>
                  <span>
                    <strong>Atak:</strong> {SEAT_LABEL_TR[projected.openingLeader]}
                  </span>
                </div>

                <dl className="comparison-dl">
                  <div>
                    <dt>Tehdit eden atak</dt>
                    <dd>
                      <SuitText text={spec.likelyLead} />
                    </dd>
                  </div>
                  <div>
                    <dt>Löve kaynağı</dt>
                    <dd>
                      <SuitText text={spec.extraTrickPlan} />
                    </dd>
                  </div>
                  {spec.ruffOrTrumpControl ? (
                    <div>
                      <dt>Çaka / Koz kontrolü</dt>
                      <dd>
                        <SuitText text={spec.ruffOrTrumpControl} />
                      </dd>
                    </div>
                  ) : null}
                  <div>
                    <dt>Keser / Geçiş</dt>
                    <dd>
                      <SuitText text={spec.stoppersAndEntries} />
                    </dd>
                  </div>
                  <div>
                    <dt>Risk</dt>
                    <dd>
                      <SuitText text={spec.riskSummary} />
                    </dd>
                  </div>
                </dl>

                <div className="outcomes-list">
                  <div className="outcomes-title">
                    Ham skor ({VULNERABILITY_LABEL_TR[deal.vulnerability].split(' • ')[0]})
                  </div>
                  {spec.outcomes.map((outcome) => {
                    const score = calculateDuplicateScore({
                      level: projected.level,
                      strain: projected.strain,
                      declarer: projected.declarer,
                      vulnerability: deal.vulnerability,
                      multiplier: projected.multiplier,
                      tricks: outcome.tricks,
                    });
                    return (
                      <div key={outcome.id} className="outcome-row">
                        <div className="outcome-top">
                          <span className="outcome-label">{outcome.label}</span>
                          <span className={`outcome-score ${score.nsScore >= 0 ? 'is-plus' : 'is-minus'}`}>
                            {formatSignedScore(score.nsScore)}
                          </span>
                        </div>
                        <p className="outcome-exp">
                          <SuitText text={outcome.lineExplanation} />
                        </p>
                      </div>
                    );
                  })}
                </div>
              </article>
            );
          })}
        </div>

        {puzzle.scoringIllustration ? (
          <section
            className="illustration-box"
            aria-label={puzzle.scoringIllustration.title}
            data-testid="scoring-illustration"
          >
            <h3 className="illustration-title">{puzzle.scoringIllustration.title}</h3>
            <p className="illustration-disclaimer">
              <SuitText text={puzzle.scoringIllustration.disclaimer} />
            </p>
            <div className="illustration-rows">
              {puzzle.scoringIllustration.items.map((item) => {
                const res = calculateDuplicateScore({
                  level: item.level,
                  strain: item.strain,
                  declarer: item.declarer,
                  vulnerability: deal.vulnerability,
                  multiplier: 1,
                  tricks: item.tricks,
                });
                return (
                  <div key={item.label} className="illustration-row">
                    <div>
                      <strong>{item.label}</strong>
                      <span className="illustration-note">{item.note}</span>
                    </div>
                    <span className={`outcome-score ${res.nsScore >= 0 ? 'is-plus' : 'is-minus'}`}>
                      {formatSignedScore(res.nsScore)}
                    </span>
                  </div>
                );
              })}
            </div>
            <p className="illustration-raw-note">
              <SuitText text={puzzle.scoringIllustration.rawScoreNote} />
            </p>
          </section>
        ) : null}

        <p className="mp-honesty-note" role="note">
          {puzzle.matchpointNote}
        </p>

        <details className="review-details">
          <summary>İnceleme notları (Mehmet için)</summary>
          <ul>
            {puzzle.reviewAssumptionsForReviewer.map((item, idx) => (
              <li key={idx}>
                <SuitText text={item} />
              </li>
            ))}
          </ul>
        </details>

        <div className="detail-actions">
          {onNextScenario ? (
            <button type="button" className="btn-primary" onClick={onNextScenario}>
              {nextScenarioLabel ?? 'Sonraki →'}
            </button>
          ) : null}
          <button type="button" className="btn-secondary" onClick={onRetry}>
            Tekrar
          </button>
          <button type="button" className="btn-secondary" onClick={onGoHome}>
            Ana ekran
          </button>
        </div>

        <span className="attempt-count">
          Deneme: <strong>{attemptCount}</strong> • iPhone: Paylaş → Ana Ekrana Ekle
        </span>

        <div className="reset-area">
          {!confirmReset ? (
            <button
              type="button"
              className="btn-ghost-danger"
              onClick={() => setConfirmReset(true)}
            >
              Verileri temizle
            </button>
          ) : (
            <div className="confirm-reset-row">
              <span>Tüm yerel veriler silinsin mi?</span>
              <div className="confirm-reset-btns">
                <button
                  type="button"
                  className="btn-danger-sm"
                  onClick={async () => {
                    await onClearData();
                    setConfirmReset(false);
                  }}
                >
                  Evet, sil
                </button>
                <button
                  type="button"
                  className="btn-secondary btn-sm"
                  onClick={() => setConfirmReset(false)}
                >
                  Vazgeç
                </button>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
