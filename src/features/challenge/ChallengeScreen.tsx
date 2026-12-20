import React, { useEffect, useState } from 'react';
import { evaluateDecision } from '../../core/evaluation';
import type { AgreementProfile, Deal, DraftState, Puzzle } from '../../core/types';
import { clearAllData, clearDraft, listAttempts, loadDraft, saveAttempt, saveDraft } from '../../storage/db';
import { BridgeTable } from './BridgeTable';
import { DecisionPanel } from './DecisionPanel';
import { DetailedExplanation } from './DetailedExplanation';
import { HintCard } from './HintCard';

interface ChallengeScreenProps {
  deal: Deal;
  profile: AgreementProfile;
  puzzle: Puzzle;
  puzzleKey: string;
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
}) => {
  const [hydrated, setHydrated] = useState(false);
  const [draft, setDraft] = useState<DraftState>(() => emptyDraft(puzzleKey));
  const [attemptCount, setAttemptCount] = useState(0);
  const [activeAttemptId, setActiveAttemptId] = useState<number | null>(null);
  const [agreementOpen, setAgreementOpen] = useState(false);
  const [showPlayerStats, setShowPlayerStats] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([loadDraft(puzzleKey), listAttempts(puzzleKey)])
      .then(([savedDraft, attempts]) => {
        if (!active) return;
        if (savedDraft) {
          setDraft(savedDraft);
        }
        setAttemptCount(attempts.length);
        if (attempts.length > 0 && savedDraft?.stage === 'hint') {
          setActiveAttemptId(attempts[attempts.length - 1]?.id ?? null);
        }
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
      void saveDraft(next).catch(() => {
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

    void saveAttempt({
      puzzleKey,
      timestamp: new Date().toISOString(),
      chosenCall: draft.chosenCall,
      selectedReasons: [...draft.selectedReasons],
      privateNote: draft.privateNote,
      callGrade: evaluation.callGrade,
      reasoningGrade: evaluation.reasoningGrade,
      hintsUsed: 1,
      revealedDetail: false,
    })
      .then((id) => {
        setActiveAttemptId(id);
        setAttemptCount((c) => c + 1);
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
    // Mark latest attempt count accurately; attempt record already saved on submit
    if (activeAttemptId !== null) {
      setActiveAttemptId(null);
    }
  };

  const handleRetry = () => {
    const fresh = emptyDraft(puzzleKey);
    setDraft(fresh);
    setActiveAttemptId(null);
    void clearDraft(puzzleKey).catch(() => {
      // Ignore
    });
  };

  const handleClearData = async () => {
    await clearAllData();
    setDraft(emptyDraft(puzzleKey));
    setAttemptCount(0);
    setActiveAttemptId(null);
  };

  if (!hydrated) {
    return (
      <div className="loading-card" role="status">
        Senaryo yükleniyor…
      </div>
    );
  }

  return (
    <main className="challenge-main">
      <div className="puzzle-intro">
        <div className="puzzle-badges">
          <span className="topic-badge">
            {puzzle.code} • {puzzle.topic}
          </span>
          <span className="review-pill">
            İnceleme bekliyor (taslak)
          </span>
        </div>
        <h1 className="puzzle-title">{puzzle.title}</h1>
        <p className="puzzle-subtitle">{puzzle.subtitle}</p>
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
          onRetry={handleRetry}
          onClearData={handleClearData}
        />
      ) : null}
    </main>
  );
};
