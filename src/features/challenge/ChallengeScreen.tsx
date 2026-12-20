import React, { useEffect, useState } from 'react';
import { evaluateDecision } from '../../core/evaluation';
import type { AgreementProfile, Deal, DraftState, Puzzle, ReviewQueueItem } from '../../core/types';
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
import { DecisionPanel } from './DecisionPanel';
import { DetailedExplanation } from './DetailedExplanation';
import { HintCard } from './HintCard';
import { SuitText } from './SuitIcon';

interface ChallengeScreenProps {
  deal: Deal;
  profile: AgreementProfile;
  puzzle: Puzzle;
  puzzleKey: string;
  nextScenarioLabel?: string;
  onNextScenario?: () => void;
  onGoHome: () => void;
  onDataChanged: () => void;
}

function emptyDraft(puzzleKey: string): DraftState {
  return {
    puzzleKey,
    chosenCall: null,
    selectedReasons: [],
    privateNote: '',
    stage: 'deciding',
    evaluation: null,
    updatedAt: new Date().toISOString(),
  };
}

export const ChallengeScreen: React.FC<ChallengeScreenProps> = ({
  deal,
  profile,
  puzzle,
  puzzleKey,
  nextScenarioLabel,
  onNextScenario,
  onGoHome,
  onDataChanged,
}) => {
  const [hydrated, setHydrated] = useState(false);
  const [draft, setDraft] = useState<DraftState>(() => emptyDraft(puzzleKey));
  const [attemptCount, setAttemptCount] = useState(0);
  const [agreementOpen, setAgreementOpen] = useState(false);
  const [showPlayerStats, setShowPlayerStats] = useState(false);

  useEffect(() => {
    setHydrated(false);
    setDraft(emptyDraft(puzzleKey));
    setAgreementOpen(false);
    setShowPlayerStats(false);

    let active = true;
    Promise.all([loadDraft(puzzleKey), listAttempts(puzzleKey)])
      .then(([savedDraft, attempts]) => {
        if (!active) return;
        if (savedDraft) {
          setDraft(savedDraft);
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
  }, [puzzleKey]);

  const persistDraft = (updater: (prev: DraftState) => DraftState) => {
    setDraft((prev) => {
      const next: DraftState = {
        ...updater(prev),
        updatedAt: new Date().toISOString(),
      };
      void saveDraft(next)
        .then(() => onDataChanged())
        .catch(() => {
          // Best-effort persistence
        });
      return next;
    });
  };

  const handleSelectCall = (callCode: string) => {
    persistDraft((prev) => ({
      ...prev,
      chosenCall: callCode,
    }));
  };

  const handleToggleReason = (reasonId: string) => {
    persistDraft((prev) => {
      const exists = prev.selectedReasons.includes(reasonId);
      if (exists) {
        return {
          ...prev,
          selectedReasons: prev.selectedReasons.filter((id) => id !== reasonId),
        };
      }
      if (prev.selectedReasons.length >= 2) {
        return prev;
      }
      return {
        ...prev,
        selectedReasons: [...prev.selectedReasons, reasonId],
      };
    });
  };

  const handleChangeNote = (note: string) => {
    persistDraft((prev) => ({
      ...prev,
      privateNote: note,
    }));
  };

  const handleSubmit = () => {
    if (!draft.chosenCall || draft.selectedReasons.length === 0) return;
    const evaluation = evaluateDecision(puzzle, draft.chosenCall, draft.selectedReasons);

    persistDraft((prev) => ({
      ...prev,
      stage: 'hint',
      evaluation,
    }));

    const callWeak = evaluation.callGrade !== 'tercih_edilen';
    const reasoningWeak = evaluation.reasoningGrade !== 'temel_unsurlari_kapsiyor';

    const reviewPromise =
      callWeak || reasoningWeak
        ? upsertReviewItem({
            puzzleKey,
            puzzleId: puzzle.id,
            puzzleCode: puzzle.code,
            topic: puzzle.topic,
            skillTags: puzzle.skillTags,
            reason:
              callWeak && reasoningWeak
                ? 'call_and_reasoning'
                : reasoningWeak
                  ? 'reasoning_only'
                  : 'call_only',
            updatedAt: new Date().toISOString(),
          } satisfies ReviewQueueItem)
        : removeReviewItem(puzzleKey);

    void Promise.all([
      saveAttempt({
        puzzleKey,
        timestamp: new Date().toISOString(),
        chosenCall: draft.chosenCall,
        selectedReasons: [...draft.selectedReasons],
        privateNote: draft.privateNote,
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

  const handleRevealDetail = () => {
    persistDraft((prev) => ({
      ...prev,
      stage: 'revealed',
    }));
  };

  const handleRetry = () => {
    const fresh = emptyDraft(puzzleKey);
    setDraft(fresh);
    void clearDraft(puzzleKey)
      .then(() => onDataChanged())
      .catch(() => {
        // Ignore
      });
  };

  const handleClearData = async () => {
    await clearAllData();
    setDraft(emptyDraft(puzzleKey));
    setAttemptCount(0);
    onDataChanged();
  };

  if (!hydrated) {
    return (
      <div className="loading-card" role="status">
        Senaryo yükleniyor…
      </div>
    );
  }

  const queuedForReview =
    draft.evaluation !== null &&
    (draft.evaluation.callGrade !== 'tercih_edilen' ||
      draft.evaluation.reasoningGrade !== 'temel_unsurlari_kapsiyor');

  return (
    <main className="challenge-main">
      <div className="challenge-nav-row">
        <button type="button" className="btn-secondary btn-sm" onClick={onGoHome}>
          ← Ana ekran
        </button>
        <div className="puzzle-badges">
          <span className="topic-badge">
            {puzzle.code} • {puzzle.topic}
          </span>
          <span className="review-pill">İnceleme bekliyor (taslak)</span>
        </div>
      </div>

      <div className="puzzle-intro">
        <h1 className="puzzle-title">
          <SuitText text={puzzle.title} />
        </h1>
        <p className="puzzle-subtitle">
          <SuitText text={puzzle.subtitle} />
        </p>
      </div>

      <BridgeTable
        deal={deal}
        profile={profile}
        auctionPrefix={puzzle.auctionPrefix}
        actingSeat={puzzle.actingSeat}
        agreementOpen={agreementOpen}
        onToggleAgreement={() => setAgreementOpen((open) => !open)}
        showPlayerStats={showPlayerStats}
        onTogglePlayerStats={() => setShowPlayerStats((s) => !s)}
      />

      {draft.stage === 'deciding' ? (
        <DecisionPanel
          puzzle={puzzle}
          chosenCall={draft.chosenCall}
          selectedReasons={draft.selectedReasons}
          privateNote={draft.privateNote}
          onSelectCall={handleSelectCall}
          onToggleReason={handleToggleReason}
          onChangeNote={handleChangeNote}
          onSubmit={handleSubmit}
        />
      ) : null}

      {draft.stage === 'hint' && draft.evaluation ? (
        <HintCard
          puzzle={puzzle}
          evaluation={draft.evaluation}
          onRevealDetail={handleRevealDetail}
          onRetry={handleRetry}
        />
      ) : null}

      {draft.stage === 'revealed' && draft.evaluation ? (
        <DetailedExplanation
          deal={deal}
          puzzle={puzzle}
          evaluation={draft.evaluation}
          privateNote={draft.privateNote}
          attemptCount={attemptCount}
          queuedForReview={queuedForReview}
          nextScenarioLabel={nextScenarioLabel}
          onNextScenario={onNextScenario}
          onGoHome={onGoHome}
          onRetry={handleRetry}
          onClearData={handleClearData}
        />
      ) : null}
    </main>
  );
};
