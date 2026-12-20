import React, { useCallback, useEffect, useState } from 'react';
import { getPackageByCode, getPackageKey, pickNextPackage } from './content/catalog';
import type { AttemptRecord, DraftState, ReviewQueueItem } from './core/types';
import { ChallengeScreen } from './features/challenge/ChallengeScreen';
import { G1FlowScreen } from './features/challenge/G1FlowScreen';
import { HomeScreen } from './features/home/HomeScreen';
import { useOnlineStatus, useServiceWorker } from './pwa/registerSw';
import { clearAllData, listAllDrafts, listAttempts, listReviewQueue } from './storage/db';

function parseHashCode(): string | null {
  if (typeof window === 'undefined') return null;
  const raw = window.location.hash.replace(/^#/, '').trim();
  if (!raw) return null;
  const found = getPackageByCode(raw);
  return found ? found.puzzle.code : null;
}

export const App: React.FC = () => {
  const isOnline = useOnlineStatus();
  const { updateAvailable, offlineReady, applyUpdate } = useServiceWorker();

  const [activeCode, setActiveCode] = useState<string | null>(() => parseHashCode());
  const [drafts, setDrafts] = useState<DraftState[]>([]);
  const [attempts, setAttempts] = useState<AttemptRecord[]>([]);
  const [reviewQueue, setReviewQueue] = useState<ReviewQueueItem[]>([]);

  const refreshSummary = useCallback(() => {
    void Promise.all([listAllDrafts(), listAttempts(), listReviewQueue()])
      .then(([d, a, r]) => {
        setDrafts(d);
        setAttempts(a);
        setReviewQueue(r);
      })
      .catch(() => {
        // Ignore storage errors
      });
  }, []);

  useEffect(() => {
    refreshSummary();
  }, [refreshSummary]);

  useEffect(() => {
    const onHashChange = () => {
      setActiveCode(parseHashCode());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const openScenario = (code: string) => {
    window.location.hash = code;
    setActiveCode(code);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const goHome = () => {
    if (window.location.hash) {
      window.history.pushState(null, '', window.location.pathname + window.location.search);
    }
    setActiveCode(null);
    refreshSummary();
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleClearAll = async () => {
    await clearAllData();
    refreshSummary();
  };

  const activePkg = activeCode ? getPackageByCode(activeCode) : undefined;
  const completedKeys = new Set(attempts.map((a) => a.puzzleKey));
  const nextPkg = activePkg
    ? pickNextPackage(activePkg.puzzle.code, completedKeys, reviewQueue)
    : undefined;

  return (
    <div className="app-shell">
      <header className="app-header">
        <button
          type="button"
          className="app-brand-btn"
          onClick={goHome}
          aria-label="Ana ekrana dön: Briç Karar Laboratuvarı"
        >
          <span className="brand-mark" aria-hidden="true">
            <img
              src="./icons/icon-192.png"
              alt=""
              className="brand-logo-img"
              width={40}
              height={40}
            />
          </span>
          <span className="brand-text">
            <span className="brand-title">Briç Karar Laboratuvarı</span>
            <span className="brand-sub">
              {activePkg ? `${activePkg.puzzle.code} • ${activePkg.puzzle.topic}` : '9 Senaryo • Turnuva Pratiği'}
            </span>
          </span>
        </button>

        <div className="status-pills">
          <span
            className={`conn-pill ${isOnline ? 'is-online' : 'is-offline'}`}
            role="status"
          >
            {isOnline ? (offlineReady ? 'Çevrimdışı hazır' : 'Çevrimiçi') : 'Çevrimdışı mod'}
          </span>
        </div>
      </header>

      {updateAvailable ? (
        <div className="update-banner" role="status">
          <span>Yeni sürüm indirildi. Alıştırmayı bitirince güncelleyebilirsin.</span>
          <button type="button" className="btn-secondary btn-sm" onClick={applyUpdate}>
            Şimdi güncelle
          </button>
        </div>
      ) : null}

      {activePkg ? (
        activePkg.puzzle.code === 'G1' ? (
          <G1FlowScreen
            nextScenarioLabel={nextPkg ? `Sonraki: ${nextPkg.puzzle.code} →` : undefined}
            onNextScenario={nextPkg ? () => openScenario(nextPkg.puzzle.code) : undefined}
            onGoHome={goHome}
            onDataChanged={refreshSummary}
          />
        ) : (
          <ChallengeScreen
            deal={activePkg.deal}
            profile={activePkg.profile}
            puzzle={activePkg.puzzle}
            puzzleKey={getPackageKey(activePkg)}
            nextScenarioLabel={nextPkg ? `Sonraki: ${nextPkg.puzzle.code} →` : undefined}
            onNextScenario={nextPkg ? () => openScenario(nextPkg.puzzle.code) : undefined}
            onGoHome={goHome}
            onDataChanged={refreshSummary}
          />
        )
      ) : (
        <HomeScreen
          drafts={drafts}
          attempts={attempts}
          reviewQueue={reviewQueue}
          onOpenScenario={openScenario}
          onClearAllData={handleClearAll}
        />
      )}

      <footer className="app-footer">
        <p>Taslak eller (inceleme bekliyor) • Hesap yok, yerel kayıt.</p>
      </footer>
    </div>
  );
};

export default App;
