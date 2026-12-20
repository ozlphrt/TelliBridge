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

const TOPIC_DESC: Record<string, string> = {
  Zon: 'Ortaklık anlaşmaları, 3SA vs 4♠ ve davet kararları',
  'Küçük şilem': '0314 RKCB, 5♠ güvenli duruşu ve nicel 4SA ayrımı',
  'Büyük şilem': '13. löve kaynağı: yürüyen renk vs tek kritik empas',
};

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

  // Devam et: latest in-progress draft (deciding/hint), otherwise first unattempted scenario, otherwise G1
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
      setExportMessage('Yerel veriler JSON olarak indirildi.');
    } catch {
      setExportMessage('Dışa aktarma tamamlanamadı.');
    }
  };

  return (
    <main className="home-main" aria-label="Ana ekran">
      <section className="home-hero">
        <span className="topic-badge">9 Senaryo • Çevrimdışı PWA</span>
        <h1 className="home-title">Bu bilgiyle daha iyi kararı neden verirdim?</h1>
        <p className="home-subtitle">
          Her alıştırma 2–5 dakika sürer. Hesap açma yok; tüm denemeler ve tekrar kuyruğu yalnız bu cihazda saklanır.
        </p>
        <div className="home-progress-row">
          <span>
            Denenen: <strong>{completedCount}/{SCENARIO_PACKAGES.length}</strong>
          </span>
          <span>
            Toplam deneme: <strong>{attempts.length}</strong>
          </span>
          <span>
            Tekrar: <strong>{reviewQueue.length}</strong>
          </span>
        </div>
      </section>

      <section className="quick-actions" aria-label="Hızlı başlangıç">
        <button
          type="button"
          className="action-tile is-primary"
          onClick={() => onOpenScenario(continuePkg.puzzle.code)}
        >
          <span className="action-eyebrow">{continueIsDraft ? 'Yarım kalan alıştırma' : 'Sıradaki senaryo'}</span>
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
          <span className="action-eyebrow">Tekrar kuyruğu ({reviewQueue.length})</span>
          <strong className="action-title">
            {reviewTargetPkg ? `Tekrar et → ${reviewTargetPkg.puzzle.code}` : 'Tekrar kuyruğu boş'}
          </strong>
          <span className="action-sub">
            {reviewTargetPkg
              ? 'Eksik gerekçe veya zayıf karar içeren kavramları pekiştir.'
              : 'Yanlış veya eksik gerekçeli kararlar otomatik buraya eklenir.'}
          </span>
        </button>
      </section>

      <section className="topics-section" aria-label="Konu seç">
        <h2 className="topics-heading">Konu seç</h2>
        {TOPICS.map((topic) => {
          const items = SCENARIO_PACKAGES.filter((p) => p.puzzle.topic === topic);
          return (
            <div key={topic} className="topic-group">
              <div className="topic-group-head">
                <h3>{topic}</h3>
                <p>{TOPIC_DESC[topic]}</p>
              </div>
              <div className="scenario-list">
                {items.map((pkg) => {
                  const key = getPackageKey(pkg);
                  const draft = draftByKey.get(key);
                  const inReview = reviewByKey.has(key);
                  const attempted = attemptedKeys.has(key);

                  let statusLabel = 'Yeni';
                  let statusClass = 'status-new';
                  if (draft && draft.stage !== 'revealed' && (draft.chosenCall !== null || draft.selectedReasons.length > 0)) {
                    statusLabel = 'Devam ediyor';
                    statusClass = 'status-progress';
                  } else if (inReview) {
                    statusLabel = 'Tekrar';
                    statusClass = 'status-review';
                  } else if (attempted) {
                    statusLabel = 'Tamamlandı';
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
                      <span className="scenario-sub">
                        <SuitText text={pkg.puzzle.subtitle} />
                      </span>
                      <span className="scenario-meta">İnceleme bekliyor (taslak)</span>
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
            Verileri JSON dışa aktar
          </button>
          {!confirmReset ? (
            <button
              type="button"
              className="btn-ghost-danger"
              onClick={() => setConfirmReset(true)}
            >
              Yerel verileri temizle
            </button>
          ) : null}
        </div>
        {exportMessage ? <p className="muted-note">{exportMessage}</p> : null}
        {confirmReset ? (
          <div className="confirm-reset-row">
            <span>Tüm denemeler, taslaklar ve tekrar kuyruğu silinsin mi?</span>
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
