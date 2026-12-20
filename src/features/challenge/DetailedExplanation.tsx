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

  const chosenLabels = puzzle.rationaleOptions
    .filter((opt) => evaluation.selectedReasonIds.includes(opt.id))
    .map((opt) => opt.label);

  return (
    <div className="detail-stack" data-testid="revealed-stage">
      {/* SECTION 1: Decision-time assessment */}
      <section className="detail-card decision-eval-card" aria-label="Karar anında bilinenler ve değerlendirme">
        <div className="section-eyebrow">1. Bölüm • Karar Anında Bilinenler</div>
        <h2 className="detail-heading-inline">
          Değerlendirme:{' '}
          <span className="inline-bid-pill">
            <CallBadge call={evaluation.chosenCall} iconSize={18} />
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
            Bu senaryo, gerekçeyi veya çağrıyı pekiştirmek için <strong>Tekrar kuyruğu</strong>’na eklendi.
          </div>
        ) : (
          <div className="queue-notice is-mastered" role="status">
            Harika! Hem çağrı hem gerekçe temel unsurları kapsıyor.
          </div>
        )}

        <p className="detail-lead">
          <SuitText text={evaluation.decisionSummary} />
        </p>

        <div className="eval-subblock">
          <h3>Gerekçe geri bildirimi</h3>
          <p>
            <SuitText text={evaluation.reasoningFeedback} />
          </p>
          <ul className="chosen-list">
            {chosenLabels.map((label, i) => (
              <li key={i}>
                <SuitText text={label} />
              </li>
            ))}
          </ul>
          {privateNote.trim() ? (
            <div className="saved-note-box">
              <strong>Kişisel notun (puanlanmadı):</strong> {privateNote}
            </div>
          ) : null}
        </div>

        <div className="eval-subblock">
          <h3>Kabul edilen kararlar ve devamı</h3>
          <p>
            <SuitText text={puzzle.acceptedCallsSummary} />
          </p>
          <p className="muted-note">
            <SuitText text={puzzle.continuationNote} />
          </p>
        </div>

        <div className="eval-subblock">
          <h3>Hangi gözlem kararı değiştirirdi?</h3>
          <p>
            <SuitText text={evaluation.whatWouldChange} />
          </p>
        </div>
      </section>

      {/* SECTION 2: Post-decision reveal */}
      <section className="detail-card reveal-card" aria-label="Sonradan öğrenilenler: ortak eli ve kontrat karşılaştırması">
        <div className="section-eyebrow">2. Bölüm • Sonradan Öğrenilenler (Çözüm Sonrası)</div>
        <h2>Ortağın eli ve kontrat karşılaştırması</h2>
        <p className="separation-note">
          Bu bölümdeki kartlar ve koşullu skorlar karar anında bilinmiyordu; kararın değerlendirmesinden ayrıdır.
        </p>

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
            {showAllHands ? 'Rakip elleri (D-B) gizle' : 'Tüm 4 eli göster (D-B dahil)'}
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
                    <CallBadge call={spec.callCode} iconSize={19} />
                    <span>
                      {formatCallTr(spec.callCode) === spec.title.split(' ')[0]
                        ? ' Kontratı'
                        : ` — ${spec.title}`}
                    </span>
                  </h3>
                  <span className="comparison-target">Hedef: {spec.targetTricks} löve</span>
                </div>

                <div className="comparison-roles">
                  <span>
                    <strong>Deklaran:</strong> {SEAT_LABEL_TR[projected.declarer]}
                  </span>
                  <span>
                    <strong>İlk atak:</strong> {SEAT_LABEL_TR[projected.openingLeader]}
                  </span>
                </div>

                <dl className="comparison-dl">
                  <div>
                    <dt>Keserler ve el geçişleri</dt>
                    <dd>
                      <SuitText text={spec.stoppersAndEntries} />
                    </dd>
                  </div>
                  <div>
                    <dt>Koz ve dağılım</dt>
                    <dd>
                      <SuitText text={spec.trumpAndShape} />
                    </dd>
                  </div>
                  <div>
                    <dt>Olası ilk atak</dt>
                    <dd>
                      <SuitText text={spec.likelyLead} />
                    </dd>
                  </div>
                  <div>
                    <dt>Ek löve planı</dt>
                    <dd>
                      <SuitText text={spec.extraTrickPlan} />
                    </dd>
                  </div>
                  <div>
                    <dt>Risk özeti</dt>
                    <dd>
                      <SuitText text={spec.riskSummary} />
                    </dd>
                  </div>
                </dl>

                <div className="outcomes-list">
                  <div className="outcomes-title">
                    Koşullu duplicate ham skorlar ({VULNERABILITY_LABEL_TR[deal.vulnerability].split(' • ')[0]})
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
                          <span className="outcome-label">
                            {outcome.label} ({outcome.tricks} löve)
                          </span>
                          <span className={`outcome-score ${score.nsScore >= 0 ? 'is-plus' : 'is-minus'}`}>
                            {formatSignedScore(score.nsScore)}
                          </span>
                        </div>
                        <p className="outcome-cond">
                          <SuitText text={outcome.conditionLabel} />
                        </p>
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

        <div className="mp-honesty-note" role="note">
          <strong>Çiftler (Matchpoints):</strong> {puzzle.matchpointNote}
        </div>

        <div className="review-box" role="note">
          <strong>Briç incelemesi bekliyor (Mehmet için notlar):</strong>
          <ul>
            {puzzle.reviewAssumptionsForReviewer.map((item, idx) => (
              <li key={idx}>
                <SuitText text={item} />
              </li>
            ))}
          </ul>
        </div>

        <div className="detail-actions">
          {onNextScenario ? (
            <button type="button" className="btn-primary" onClick={onNextScenario}>
              {nextScenarioLabel ?? 'Sonraki senaryo →'}
            </button>
          ) : null}
          <button type="button" className="btn-secondary" onClick={onRetry}>
            Tekrar dene
          </button>
          <button type="button" className="btn-secondary" onClick={onGoHome}>
            Ana ekran
          </button>
        </div>
        <span className="attempt-count">
          Bu senaryoda kaydedilen deneme: <strong>{attemptCount}</strong>
        </span>

        <div className="ios-tip-box">
          <strong>iPhone / Safari’de yüklemek için:</strong> Paylaş simgesine dokun →{' '}
          <em>Ana Ekrana Ekle</em> seç. İlk çevrimiçi açılıştan sonra tüm senaryolar çevrimdışı da çalışır.
        </div>

        <div className="reset-area">
          {!confirmReset ? (
            <button
              type="button"
              className="btn-ghost-danger"
              onClick={() => setConfirmReset(true)}
            >
              Yerel verileri temizle
            </button>
          ) : (
            <div className="confirm-reset-row">
              <span>Tüm denemeler, taslaklar ve tekrar kuyruğu bu cihazdan silinsin mi?</span>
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
