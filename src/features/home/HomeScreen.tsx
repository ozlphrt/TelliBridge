import React, { useState } from 'react';
import { getPackageKey, SCENARIO_PACKAGES, TOPICS, type ScenarioPackage } from '../../content/catalog';
import type { AttemptRecord, DraftState, ReviewQueueItem } from '../../core/types';
import { exportAllDataJson } from '../../storage/db';
import { SuitText } from '../challenge/SuitIcon';

interface HomeScreenProps {
  drafts: readonly DraftState[];
  attempts: readonly AttemptRecord[];
  reviewQueue: readonly ReviewQueueItem[];
  onOpenScenario: (code: string) => void;
  onClearAllData: () => Promise<void>;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  drafts,
  attempts,
  reviewQueue,
  onOpenScenario,
  onClearAllData,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);
  const [exportMessage, setExportMessage] = useState<string | null>(null);

  const draftByKey = new Map(drafts.map((d) => [d.puzzleKey, d]));
  const reviewByKey = new Map(reviewQueue.map((r) => [r.puzzleKey, r]));
  const attemptedKeys = new Set(attempts.map((a) => a.puzzleKey));

  const activeDrafts = [...drafts]
    .filter((d) => d.stage !== 'revealed' && (d.chosenCall !== null || d.selectedReasons.length > 0))
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

  const continuePkg: ScenarioPackage =
    (activeDrafts[0]
      ? SCENARIO_PACKAGES.find((p) => getPackageKey(p) === activeDrafts[0]!.puzzleKey)
      : undefined) ??
    SCENARIO_PACKAGES.find((p) => !attemptedKeys.has(getPackageKey(p))) ??
    SCENARIO_PACKAGES[0]!;

  const continueIsDraft = activeDrafts.length > 0 && activeDrafts[0]!.puzzleKey === getPackageKey(continuePkg);

  const reviewTargetPkg = reviewQueue[0]
    ? SCENARIO_PACKAGES.find((p) => getPackageKey(p) === reviewQueue[0]!.puzzleKey)
    : undefined;

  const completedCount = SCENARIO_PACKAGES.filter((p) => attemptedKeys.has(getPackageKey(p))).length;

  const handleExport = async () => {
    try {
      const json = await exportAllDataJson();
      const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `bric-karar-lab-yedek-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setExportMessage('JSON indirildi.');
    } catch {
      setExportMessage('İndirilemedi.');
    }
  };

  return (
    <main className="home-main" aria-label="Ana ekran">
      <section className="home-hero">
        <span className="review-pill">9 Senaryo • Taslak (İnceleme bekliyor)</span>
        <h1 className="home-title">Deklarasyon Pratiği</h1>
        <div className="home-progress-row">
          <span>
            Denenen <strong>{completedCount}/{SCENARIO_PACKAGES.length}</strong>
          </span>
          <span>•</span>
          <span>
            Deneme <strong>{attempts.length}</strong>
          </span>
          <span>•</span>
          <span>
            Tekrar <strong>{reviewQueue.length}</strong>
          </span>
        </div>
      </section>

      <section className="quick-actions" aria-label="Hızlı başlangıç">
        <button
          type="button"
          className="action-tile is-primary"
          onClick={() => onOpenScenario(continuePkg.puzzle.code)}
        >
          <span className="action-eyebrow">{continueIsDraft ? 'Yarım kaldı' : 'Sıradaki'}</span>
          <strong className="action-title">Devam et → {continuePkg.puzzle.code}</strong>
          <span className="action-sub">
            <SuitText text={continuePkg.puzzle.title} />
          </span>
        </button>

        <button
          type="button"
          className={`action-tile ${reviewTargetPkg ? 'is-review' : 'is-muted'}`}
          disabled={!reviewTargetPkg}
          onClick={() => {
            if (reviewTargetPkg) onOpenScenario(reviewTargetPkg.puzzle.code);
          }}
        >
          <span className="action-eyebrow">Tekrar ({reviewQueue.length})</span>
          <strong className="action-title">
            {reviewTargetPkg ? `Tekrar et → ${reviewTargetPkg.puzzle.code}` : 'Kuyruk boş'}
          </strong>
        </button>
      </section>

      <section className="topics-section" aria-label="Konu seç">
        <h2 className="topics-heading">Konu seç</h2>
        {TOPICS.map((topic) => {
          const items = SCENARIO_PACKAGES.filter((p) => p.puzzle.topic === topic);
          return (
            <div key={topic} className="topic-group">
              <h3 className="topic-group-title">{topic}</h3>
              <div className="scenario-list">
                {items.map((pkg) => {
                  const key = getPackageKey(pkg);
                  const draft = draftByKey.get(key);
                  const inReview = reviewByKey.has(key);
                  const attempted = attemptedKeys.has(key);

                  let statusLabel = 'Yeni';
                  let statusClass = 'status-new';
                  if (draft && draft.stage !== 'revealed' && (draft.chosenCall !== null || draft.selectedReasons.length > 0)) {
                    statusLabel = 'Devam';
                    statusClass = 'status-progress';
                  } else if (inReview) {
                    statusLabel = 'Tekrar';
                    statusClass = 'status-review';
                  } else if (attempted) {
                    statusLabel = 'Bitti';
                    statusClass = 'status-done';
                  }

                  return (
                    <button
                      key={key}
                      type="button"
                      className="scenario-card"
                      onClick={() => onOpenScenario(pkg.puzzle.code)}
                      data-testid={`scenario-card-${pkg.puzzle.code}`}
                    >
                      <div className="scenario-card-top">
                        <span className="scenario-code">{pkg.puzzle.code}</span>
                        <span className={`scenario-status ${statusClass}`}>{statusLabel}</span>
                      </div>
                      <strong className="scenario-title">
                        <SuitText text={pkg.puzzle.title} />
                      </strong>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </section>

      <section className="home-tools" aria-label="Yerel veri araçları">
        <div className="home-tools-row">
          <button type="button" className="btn-secondary btn-sm" onClick={handleExport}>
            JSON dışa aktar
          </button>
          {!confirmReset ? (
            <button
              type="button"
              className="btn-ghost-danger"
              onClick={() => setConfirmReset(true)}
            >
              Verileri temizle
            </button>
          ) : null}
        </div>
        {exportMessage ? <p className="muted-note">{exportMessage}</p> : null}
        {confirmReset ? (
          <div className="confirm-reset-row">
            <span>Tüm yerel veriler silinsin mi?</span>
            <div className="confirm-reset-btns">
              <button
                type="button"
                className="btn-danger-sm"
                onClick={async () => {
                  await onClearAllData();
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
        ) : null}
      </section>
    </main>
  );
};
