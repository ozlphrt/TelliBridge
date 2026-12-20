import React, { useEffect, useState } from 'react';
import { projectContract } from '../../core/auction';
import { formatCallAriaTr, formatCallTr, SEAT_LABEL_TR, VULNERABILITY_LABEL_TR } from '../../core/cards';
import { CALL_GRADE_LABEL_TR, REASONING_GRADE_LABEL_TR } from '../../core/evaluation';
import { calculateDuplicateScore, formatSignedScore } from '../../core/scoring';
import type {
  CallGrade,
  DraftState,
  EvaluationResult,
  ReasoningGrade,
  ReviewQueueItem,
} from '../../core/types';
import {
  evaluateG1Opener,
  evaluateG1Responder,
  G1_BASE_AUCTION_PREFIX,
  G1_FLOW_KEY,
  G1_OPENER_ALLOWED_CALLS,
  G1_OPENER_RATIONALE_OPTIONS,
  G1_PROFILE,
  G1_PUZZLE,
  G1_RESPONDER_ALLOWED_CALLS,
  G1_RESPONDER_AUCTION_SUFFIX,
  G1_SCENARIO_VARIANTS,
  type G1VariantId,
} from '../../content/g1';
import {
  clearAllData,
  clearDraft,
  listAttempts,
  loadDraft,
  removeReviewItem,
  saveAttempt,
  saveDraft,
  upsertReviewItem,
} from '../../storage/db';
import { BridgeTable } from './BridgeTable';
import { HandDisplay } from './HandDisplay';
import { CallBadge, SuitText } from './SuitIcon';

type G1Stage = 'opener_deciding' | 'responder_deciding' | 'hint' | 'revealed';
type G1FinalBranch = 'opener_4s' | 'responder';

interface G1FlowData {
  stage: G1Stage;
  variantId: G1VariantId;
  finalBranch: G1FinalBranch | null;
  openerCall: string | null;
  openerReasons: string[];
  openerNote: string;
  openerEval: EvaluationResult | null;
  responderCall: string | null;
  responderReason: string | null;
  responderNote: string;
  responderEval: EvaluationResult | null;
}

type StoredG1Draft = DraftState & { g1Flow?: G1FlowData };

interface G1FlowScreenProps {
  nextScenarioLabel?: string;
  onNextScenario?: () => void;
  onGoHome: () => void;
  onDataChanged: () => void;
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

function emptyFlow(): G1FlowData {
  return {
    stage: 'opener_deciding',
    variantId: 'primary',
    finalBranch: null,
    openerCall: null,
    openerReasons: [],
    openerNote: '',
    openerEval: null,
    responderCall: null,
    responderReason: null,
    responderNote: '',
    responderEval: null,
  };
}

function toStoredDraft(flow: G1FlowData): StoredG1Draft {
  const mappedStage =
    flow.stage === 'hint' || flow.stage === 'revealed' ? flow.stage : 'deciding';
  const activeEval =
    flow.finalBranch === 'responder' ? flow.responderEval : flow.openerEval;
  const activeCall =
    flow.stage === 'responder_deciding' || flow.finalBranch === 'responder'
      ? flow.responderCall
      : flow.openerCall;
  const activeReasons =
    flow.stage === 'responder_deciding' || flow.finalBranch === 'responder'
      ? flow.responderReason
        ? [flow.responderReason]
        : []
      : flow.openerReasons;

  return {
    puzzleKey: G1_FLOW_KEY,
    chosenCall: activeCall,
    selectedReasons: activeReasons,
    privateNote: flow.finalBranch === 'responder' ? flow.responderNote : flow.openerNote,
    stage: mappedStage,
    evaluation: activeEval,
    updatedAt: new Date().toISOString(),
    g1Flow: flow,
  };
}

export const G1FlowScreen: React.FC<G1FlowScreenProps> = ({
  nextScenarioLabel,
  onNextScenario,
  onGoHome,
  onDataChanged,
}) => {
  const [hydrated, setHydrated] = useState(false);
  const [flow, setFlow] = useState<G1FlowData>(() => emptyFlow());
  const [attemptCount, setAttemptCount] = useState(0);
  const [agreementOpen, setAgreementOpen] = useState(false);
  const [showPlayerStats, setShowPlayerStats] = useState(false);
  const [showAllHands, setShowAllHands] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([loadDraft(G1_FLOW_KEY), listAttempts(G1_FLOW_KEY)])
      .then(([saved, attempts]) => {
        if (!active) return;
        const stored = saved as StoredG1Draft | null;
        if (stored?.g1Flow) {
          setFlow(stored.g1Flow);
        }
        setAttemptCount(attempts.length);
      })
      .catch(() => {
        // Keep in-memory state if storage fails
      })
      .finally(() => {
        if (active) setHydrated(true);
      });
    return () => {
      active = false;
    };
  }, []);

  const persistFlow = (updater: (prev: G1FlowData) => G1FlowData) => {
    setFlow((prev) => {
      const next = updater(prev);
      void saveDraft(toStoredDraft(next))
        .then(() => onDataChanged())
        .catch(() => {
          // Best-effort persistence
        });
      return next;
    });
  };

  const recordOutcome = (
    chosenCall: string,
    selectedReasons: string[],
    privateNote: string,
    evaluation: EvaluationResult,
  ) => {
    const callWeak = evaluation.callGrade !== 'tercih_edilen';
    const reasoningWeak = evaluation.reasoningGrade !== 'temel_unsurlari_kapsiyor';

    const reviewPromise =
      callWeak || reasoningWeak
        ? upsertReviewItem({
            puzzleKey: G1_FLOW_KEY,
            puzzleId: G1_PUZZLE.id,
            puzzleCode: G1_PUZZLE.code,
            topic: G1_PUZZLE.topic,
            skillTags: G1_PUZZLE.skillTags,
            reason:
              callWeak && reasoningWeak
                ? 'call_and_reasoning'
                : reasoningWeak
                  ? 'reasoning_only'
                  : 'call_only',
            updatedAt: new Date().toISOString(),
          } satisfies ReviewQueueItem)
        : removeReviewItem(G1_FLOW_KEY);

    void Promise.all([
      saveAttempt({
        puzzleKey: G1_FLOW_KEY,
        timestamp: new Date().toISOString(),
        chosenCall,
        selectedReasons,
        privateNote,
        callGrade: evaluation.callGrade,
        reasoningGrade: evaluation.reasoningGrade,
        hintsUsed: 1,
        revealedDetail: false,
      }),
      reviewPromise,
    ])
      .then(() => {
        setAttemptCount((c) => c + 1);
        onDataChanged();
      })
      .catch(() => {
        // Ignore storage errors
      });
  };

  const scrollTop = () => {
    if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  };

  const handleToggleOpenerReason = (reasonId: string) => {
    persistFlow((prev) => {
      const exists = prev.openerReasons.includes(reasonId);
      if (exists) {
        return { ...prev, openerReasons: prev.openerReasons.filter((id) => id !== reasonId) };
      }
      if (prev.openerReasons.length >= 2) return prev;
      return { ...prev, openerReasons: [...prev.openerReasons, reasonId] };
    });
  };

  const handleOpenerSubmit = () => {
    if (!flow.openerCall || flow.openerReasons.length === 0) return;
    const evaluation = evaluateG1Opener(flow.openerCall, flow.openerReasons);

    if (flow.openerCall === '3NT') {
      setShowPlayerStats(false);
      persistFlow((prev) => ({
        ...prev,
        openerEval: evaluation,
        responderCall: null,
        responderReason: null,
        responderNote: '',
        responderEval: null,
        finalBranch: null,
        stage: 'responder_deciding',
      }));
      scrollTop();
      return;
    }

    // 4S ends the auction immediately after remaining passes.
    persistFlow((prev) => ({
      ...prev,
      openerEval: evaluation,
      finalBranch: 'opener_4s',
      stage: 'hint',
    }));
    recordOutcome(flow.openerCall, [...flow.openerReasons], flow.openerNote, evaluation);
    scrollTop();
  };

  const handleTry3ntBranch = () => {
    const defaultOpenerEval =
      flow.openerCall === '3NT' && flow.openerEval
        ? flow.openerEval
        : evaluateG1Opener('3NT', ['op_3nt_proposal', 'op_3nt_no_club_stopper']);
    setShowPlayerStats(false);
    setShowAllHands(false);
    persistFlow((prev) => ({
      ...prev,
      variantId: prev.variantId,
      openerCall: prev.openerCall === '3NT' ? '3NT' : prev.openerCall,
      openerEval: prev.openerCall === '3NT' ? defaultOpenerEval : prev.openerEval,
      responderCall: null,
      responderReason: null,
      responderNote: '',
      responderEval: null,
      finalBranch: null,
      stage: 'responder_deciding',
    }));
    scrollTop();
  };

  const handleResponderSubmit = () => {
    if (!flow.responderCall || !flow.responderReason) return;
    const variant = G1_SCENARIO_VARIANTS[flow.variantId];
    const evaluation = evaluateG1Responder(variant, flow.responderCall, flow.responderReason);
    persistFlow((prev) => ({
      ...prev,
      responderEval: evaluation,
      finalBranch: 'responder',
      stage: 'hint',
    }));
    recordOutcome(flow.responderCall, [flow.responderReason], flow.responderNote, evaluation);
    scrollTop();
  };

  const handleSwitchVariant = (nextVariantId: G1VariantId) => {
    setShowPlayerStats(false);
    setShowAllHands(false);
    persistFlow((prev) => ({
      ...prev,
      variantId: nextVariantId,
      responderCall: null,
      responderReason: null,
      responderNote: '',
      responderEval: null,
      finalBranch: null,
      stage: 'responder_deciding',
    }));
    scrollTop();
  };

  const handleRevealDetail = () => {
    persistFlow((prev) => ({
      ...prev,
      stage: 'revealed',
    }));
    scrollTop();
  };

  const handleRetry = () => {
    setShowPlayerStats(false);
    setShowAllHands(false);
    setAgreementOpen(false);
    setFlow(emptyFlow());
    void clearDraft(G1_FLOW_KEY)
      .then(() => onDataChanged())
      .catch(() => {
        // Ignore
      });
    scrollTop();
  };

  const handleClearData = async () => {
    await clearAllData();
    setFlow(emptyFlow());
    setAttemptCount(0);
    setConfirmReset(false);
    onDataChanged();
  };

  if (!hydrated) {
    return (
      <div className="loading-card" role="status">
        Senaryo yükleniyor…
      </div>
    );
  }

  const variant = G1_SCENARIO_VARIANTS[flow.variantId];
  const otherVariantId: G1VariantId = flow.variantId === 'primary' ? 'paired_pass3nt' : 'primary';
  const otherVariant = G1_SCENARIO_VARIANTS[otherVariantId];

  const isResponderPerspective =
    flow.stage === 'responder_deciding' ||
    ((flow.stage === 'hint' || flow.stage === 'revealed') && flow.finalBranch === 'responder');

  const activeSeat = isResponderPerspective ? 'N' : 'S';
  const activeAuctionPrefix = isResponderPerspective
    ? [...G1_BASE_AUCTION_PREFIX, ...G1_RESPONDER_AUCTION_SUFFIX]
    : G1_BASE_AUCTION_PREFIX;

  const finalEval =
    flow.finalBranch === 'responder' ? flow.responderEval : flow.openerEval;

  const queuedForReview =
    finalEval !== null &&
    (finalEval.callGrade !== 'tercih_edilen' ||
      finalEval.reasoningGrade !== 'temel_unsurlari_kapsiyor');

  const openerReasonMaxReached = flow.openerReasons.length >= 2;
  const canSubmitOpener = flow.openerCall !== null && flow.openerReasons.length >= 1;
  const canSubmitResponder = flow.responderCall !== null && flow.responderReason !== null;

  return (
    <main className="challenge-main">
      <div className="challenge-nav-row">
        <button type="button" className="btn-secondary btn-sm" onClick={onGoHome}>
          ← Ana ekran
        </button>
        <div className="puzzle-badges">
          <span className="topic-badge">G1 • Zon</span>
          <span className="review-pill">İnceleme bekliyor (taslak)</span>
        </div>
      </div>

      <div className="puzzle-intro">
        <div className="g1-stage-pills" aria-label="Aşama durumu">
          <span
            className={`g1-step-pill ${flow.stage === 'opener_deciding' ? 'is-active' : 'is-done'}`}
          >
            1. Açıcı (Güney)
          </span>
          <span
            className={`g1-step-pill ${
              flow.stage === 'responder_deciding'
                ? 'is-active'
                : flow.finalBranch === 'responder'
                  ? 'is-done'
                  : ''
            }`}
          >
            2. Cevapçı (Kuzey)
          </span>
          <span className="g1-variant-pill">{variant.badge}</span>
        </div>

        <h1 className="puzzle-title">
          <SuitText text={G1_PUZZLE.title} />
        </h1>
        <p className="puzzle-subtitle">
          <SuitText
            text={
              isResponderPerspective
                ? variant.responderSubtitle
                : '1♣ – 1♠ – 2♠ – 3♦ → Açıcı teklifi (3SA veya 4♠)'
            }
          />
        </p>
      </div>

      {flow.stage === 'responder_deciding' ? (
        <div className="perspective-banner" role="status" data-testid="perspective-banner">
          <strong>Perspektif değişti: Cevapçı (Kuzey) sensin.</strong>
          <span>
            {flow.openerCall === '3NT'
              ? 'Açıcının 3SA teklifi ve gerekçesi kaydedildi; '
              : '3SA dalını deniyorsun; '}
            açıcının kartları gizlidir.
          </span>
        </div>
      ) : null}

      <BridgeTable
        deal={variant.deal}
        profile={G1_PROFILE}
        auctionPrefix={activeAuctionPrefix}
        actingSeat={activeSeat}
        agreementOpen={agreementOpen}
        onToggleAgreement={() => setAgreementOpen((open) => !open)}
        showPlayerStats={showPlayerStats}
        onTogglePlayerStats={() => setShowPlayerStats((s) => !s)}
      />

      {/* STAGE 1: OPENER (SOUTH) */}
      {flow.stage === 'opener_deciding' ? (
        <section
          className="decision-card"
          aria-label="Açıcı çağrı ve gerekçe seçimi"
          data-testid="opener-stage"
        >
          <div className="decision-head">
            <h2>Açıcı kararın? (Güney)</h2>
            <p className="decision-sub">
              <SuitText text="Bu egzersizde zon altında durulmaz. 3SA sinek keseri vadetmeyen bir tekliftir; son kararı cevapçı verir." />
            </p>
          </div>

          <div className="field-block">
            <span className="field-label" id="g1-opener-call-label">
              1. Çağrı
            </span>
            <div
              className="bid-grid bid-count-2"
              role="radiogroup"
              aria-labelledby="g1-opener-call-label"
            >
              {G1_OPENER_ALLOWED_CALLS.map((callCode) => {
                const selected = flow.openerCall === callCode;
                return (
                  <button
                    key={callCode}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    aria-label={formatCallAriaTr(callCode)}
                    className={`bid-box-btn ${selected ? 'is-selected' : ''}`}
                    onClick={() => persistFlow((prev) => ({ ...prev, openerCall: callCode }))}
                  >
                    <span className="bid-box-tab" aria-hidden="true" />
                    <span className="bid-box-code">
                      <CallBadge call={callCode} iconSize={24} />
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="field-block">
            <div className="field-label-row">
              <span className="field-label" id="g1-opener-reason-label">
                2. Gerekçe
              </span>
              <span className="field-helper">1–2 seç ({flow.openerReasons.length}/2)</span>
            </div>

            <div className="rationale-list" role="group" aria-labelledby="g1-opener-reason-label">
              {G1_OPENER_RATIONALE_OPTIONS.map((option) => {
                const checked = flow.openerReasons.includes(option.id);
                const disabled = !checked && openerReasonMaxReached;
                return (
                  <label
                    key={option.id}
                    className={`rationale-item ${checked ? 'is-checked' : ''} ${disabled ? 'is-disabled' : ''}`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      disabled={disabled}
                      onChange={() => handleToggleOpenerReason(option.id)}
                    />
                    <span>
                      <SuitText text={option.label} />
                    </span>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="field-block">
            <label htmlFor="g1-opener-note" className="field-label">
              Not <span className="field-optional">(isteğe bağlı)</span>
            </label>
            <textarea
              id="g1-opener-note"
              className="note-textarea"
              rows={2}
              placeholder="Kendi notun (puanlanmaz)"
              value={flow.openerNote}
              onChange={(e) => persistFlow((prev) => ({ ...prev, openerNote: e.target.value }))}
            />
          </div>

          <button
            type="button"
            className="btn-primary submit-btn"
            disabled={!canSubmitOpener}
            onClick={handleOpenerSubmit}
          >
            {flow.openerCall === '3NT' ? '3SA teklif et ve Kuzey’e geç →' : '4♠ ile gönder'}
          </button>
        </section>
      ) : null}

      {/* STAGE 2: RESPONDER (NORTH) AFTER 3NT */}
      {flow.stage === 'responder_deciding' ? (
        <section
          className="decision-card"
          aria-label="Cevapçı çağrı ve gerekçe seçimi"
          data-testid="responder-stage"
        >
          <div className="decision-head">
            <h2>Cevapçı kararın? (Kuzey)</h2>
            <p className="decision-sub">
              <SuitText text={variant.responderVisibleInfoNote} />
            </p>
          </div>

          <div className="field-block">
            <span className="field-label" id="g1-resp-call-label">
              1. Son karar
            </span>
            <div
              className="bid-grid bid-count-2"
              role="radiogroup"
              aria-labelledby="g1-resp-call-label"
            >
              {G1_RESPONDER_ALLOWED_CALLS.map((callCode) => {
                const selected = flow.responderCall === callCode;
                return (
                  <button
                    key={callCode}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    aria-label={formatCallAriaTr(callCode)}
                    className={`bid-box-btn ${selected ? 'is-selected' : ''}`}
                    onClick={() => persistFlow((prev) => ({ ...prev, responderCall: callCode }))}
                  >
                    <span className="bid-box-tab" aria-hidden="true" />
                    <span className="bid-box-code">
                      <CallBadge call={callCode} iconSize={24} />
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="field-block">
            <div className="field-label-row">
              <span className="field-label" id="g1-resp-reason-label">
                2. Gerekçe
              </span>
              <span className="field-helper">1 neden seç ({flow.responderReason ? 1 : 0}/1)</span>
            </div>

            <div className="rationale-list" role="radiogroup" aria-labelledby="g1-resp-reason-label">
              {variant.responderRationaleOptions.map((option) => {
                const checked = flow.responderReason === option.id;
                return (
                  <label
                    key={option.id}
                    className={`rationale-item ${checked ? 'is-checked' : ''}`}
                  >
                    <input
                      type="radio"
                      name="g1-responder-reason"
                      checked={checked}
                      onChange={() =>
                        persistFlow((prev) => ({ ...prev, responderReason: option.id }))
                      }
                    />
                    <span>
                      <SuitText text={option.label} />
                    </span>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="field-block">
            <label htmlFor="g1-resp-note" className="field-label">
              Not <span className="field-optional">(isteğe bağlı)</span>
            </label>
            <textarea
              id="g1-resp-note"
              className="note-textarea"
              rows={2}
              placeholder="Kendi notun (puanlanmaz)"
              value={flow.responderNote}
              onChange={(e) => persistFlow((prev) => ({ ...prev, responderNote: e.target.value }))}
            />
          </div>

          <button
            type="button"
            className="btn-primary submit-btn"
            disabled={!canSubmitResponder}
            onClick={handleResponderSubmit}
          >
            Son kararı gönder
          </button>
        </section>
      ) : null}

      {/* STAGE 3: HINT */}
      {flow.stage === 'hint' && finalEval ? (
        <section className="hint-card" aria-label="Kısa ipucu" data-testid="hint-stage">
          <div className="hint-top-row">
            <span className="hint-badge">İpucu</span>
            <span className="hint-choice-pill">
              <CallBadge call={finalEval.chosenCall} iconSize={18} />
            </span>
          </div>

          <blockquote className="hint-quote">
            <SuitText text={finalEval.shortHint} />
          </blockquote>

          <p className="hint-privacy-note">
            {flow.finalBranch === 'opener_4s'
              ? '4♠ ihaleyi bitirdi (Pas–Pas–Pas). Diğer eller ve skorlar gizli.'
              : 'Açıcının eli, rakip eller ve skorlar gizli.'}
          </p>

          <div className="hint-actions">
            <button type="button" className="btn-primary" onClick={handleRevealDetail}>
              Ayrıntıyı göster
            </button>
            {flow.finalBranch === 'opener_4s' ? (
              <button type="button" className="btn-secondary" onClick={handleTry3ntBranch}>
                3SA dalını dene
              </button>
            ) : null}
            <button type="button" className="btn-secondary" onClick={handleRetry}>
              Baştan dene
            </button>
          </div>
        </section>
      ) : null}

      {/* STAGE 4: REVEALED */}
      {flow.stage === 'revealed' && finalEval ? (
        <div className="detail-stack" data-testid="revealed-stage">
          {/* SECTION 1: Decision-time assessment */}
          <section className="detail-card decision-eval-card" aria-label="Karar anında bilinenler">
            <div className="section-eyebrow">1. Karar Anı (Sonuçtan Ayrı)</div>
            <h2 className="detail-heading-inline">
              {flow.finalBranch === 'responder' ? 'Cevapçı seçimin:' : 'Açıcı seçimin:'}{' '}
              <span className="inline-bid-pill">
                <CallBadge call={finalEval.chosenCall} iconSize={20} />
              </span>
            </h2>

            <div className="grade-row">
              <div className={`grade-pill grade-${finalEval.callGrade}`}>
                <span className="grade-icon" aria-hidden="true">
                  {CALL_GRADE_ICON[finalEval.callGrade]}
                </span>
                <span>
                  <small>Çağrı:</small> <strong>{CALL_GRADE_LABEL_TR[finalEval.callGrade]}</strong>
                </span>
              </div>

              <div className={`grade-pill grade-${finalEval.reasoningGrade}`}>
                <span className="grade-icon" aria-hidden="true">
                  {REASONING_GRADE_ICON[finalEval.reasoningGrade]}
                </span>
                <span>
                  <small>Gerekçe:</small>{' '}
                  <strong>{REASONING_GRADE_LABEL_TR[finalEval.reasoningGrade]}</strong>
                </span>
              </div>
            </div>

            {queuedForReview ? (
              <div className="queue-notice" role="status">
                <strong>Tekrar kuyruğu</strong>’na eklendi.
              </div>
            ) : null}

            <p className="detail-lead">
              <SuitText text={finalEval.decisionSummary} />
            </p>

            <p className="eval-inline-text">
              <strong>Gerekçe:</strong> <SuitText text={finalEval.reasoningFeedback} />
            </p>

            {flow.finalBranch === 'responder' && flow.openerCall === '3NT' && flow.openerEval ? (
              <div className="g1-recorded-opener">
                <strong>Kaydedilen Açıcı (Güney) teklifi:</strong>{' '}
                <CallBadge call={flow.openerCall} iconSize={16} /> —{' '}
                {CALL_GRADE_LABEL_TR[flow.openerEval.callGrade]} (gerekçe:{' '}
                {REASONING_GRADE_LABEL_TR[flow.openerEval.reasoningGrade]}).
              </div>
            ) : null}

            <div className="g1-lesson-box" role="note">
              <strong>Ders:</strong> <SuitText text={variant.lessonSummary} />
            </div>

            <div className="eval-subblock">
              <p>
                <SuitText
                  text={
                    flow.finalBranch === 'responder'
                      ? variant.responderAcceptedSummary
                      : G1_PUZZLE.acceptedCallsSummary
                  }
                />
              </p>
              <p className="muted-note">
                <strong>Ne değişirse?</strong> <SuitText text={finalEval.whatWouldChange} />
              </p>
            </div>

            {flow.finalBranch === 'opener_4s' ? (
              <div className="g1-branch-cta">
                <button type="button" className="btn-primary" onClick={handleTry3ntBranch}>
                  3SA dalını dene →
                </button>
              </div>
            ) : null}
          </section>

          {/* SECTION 2: Post-answer full-information reveal */}
          <section className="detail-card reveal-card" aria-label="Sonradan öğrenilenler">
            <div className="section-eyebrow">2. Çözüm Sonrası (Tam Bilgi)</div>
            <h2>İki el ve sabit el karşılaştırması</h2>

            <div className="post-answer-banner" role="note" data-testid="post-answer-disclaimer">
              <SuitText text={variant.postAnswerDisclaimer} />
            </div>

            <div className="g1-variant-switch-box">
              <button
                type="button"
                className="btn-secondary"
                data-testid="g1-variant-switch-btn"
                onClick={() => handleSwitchVariant(otherVariantId)}
              >
                {otherVariant.switchLabel}
              </button>
            </div>

            <HandDisplay
              title={`${SEAT_LABEL_TR[isResponderPerspective ? 'S' : 'N']} — ${
                isResponderPerspective ? 'Açıcının Eli (13 kart)' : 'Ortağın Eli (13 kart)'
              }`}
              cards={variant.deal.hands[isResponderPerspective ? 'S' : 'N']}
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
                  title="Batı (Rakip)"
                  cards={variant.deal.hands.W}
                  showStats
                  compact
                  variant="opponent"
                />
                <HandDisplay
                  title="Doğu (Rakip)"
                  cards={variant.deal.hands.E}
                  showStats
                  compact
                  variant="opponent"
                />
              </div>
            ) : null}

            <div className="comparison-grid">
              {variant.comparisons.map((spec) => {
                const projected = projectContract(
                  variant.deal.dealer,
                  G1_BASE_AUCTION_PREFIX,
                  spec.callCode,
                );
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
                        Ham skor ({VULNERABILITY_LABEL_TR[variant.deal.vulnerability].split(' • ')[0]})
                      </div>
                      {spec.outcomes.map((outcome) => {
                        const score = calculateDuplicateScore({
                          level: projected.level,
                          strain: projected.strain,
                          declarer: projected.declarer,
                          vulnerability: variant.deal.vulnerability,
                          multiplier: projected.multiplier,
                          tricks: outcome.tricks,
                        });
                        return (
                          <div key={outcome.id} className="outcome-row">
                            <div className="outcome-top">
                              <span className="outcome-label">{outcome.label}</span>
                              <span
                                className={`outcome-score ${
                                  score.nsScore >= 0 ? 'is-plus' : 'is-minus'
                                }`}
                              >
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

            {variant.scoringIllustration ? (
              <section
                className="illustration-box"
                aria-label={variant.scoringIllustration.title}
                data-testid="scoring-illustration"
              >
                <h3 className="illustration-title">{variant.scoringIllustration.title}</h3>
                <p className="illustration-disclaimer">
                  <SuitText text={variant.scoringIllustration.disclaimer} />
                </p>
                <div className="illustration-rows">
                  {variant.scoringIllustration.items.map((item) => {
                    const res = calculateDuplicateScore({
                      level: item.level,
                      strain: item.strain,
                      declarer: item.declarer,
                      vulnerability: variant.deal.vulnerability,
                      multiplier: 1,
                      tricks: item.tricks,
                    });
                    return (
                      <div key={item.label} className="illustration-row">
                        <div>
                          <strong>{item.label}</strong>
                          <span className="illustration-note">{item.note}</span>
                        </div>
                        <span
                          className={`outcome-score ${res.nsScore >= 0 ? 'is-plus' : 'is-minus'}`}
                        >
                          {formatSignedScore(res.nsScore)}
                        </span>
                      </div>
                    );
                  })}
                </div>
                <p className="illustration-raw-note">
                  <SuitText text={variant.scoringIllustration.rawScoreNote} />
                </p>
              </section>
            ) : null}

            <p className="mp-honesty-note" role="note">
              {G1_PUZZLE.matchpointNote}
            </p>

            <details className="review-details">
              <summary>İnceleme notları (Mehmet için)</summary>
              <ul>
                {variant.reviewAssumptions.map((item, idx) => (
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
              <button type="button" className="btn-secondary" onClick={handleRetry}>
                Baştan dene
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
                      onClick={handleClearData}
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
      ) : null}
    </main>
  );
};
