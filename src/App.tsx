import React from 'react';
import { G1_DEAL, G1_PROFILE, G1_PUZZLE, getG1PuzzleKey } from './content/g1';
import { ChallengeScreen } from './features/challenge/ChallengeScreen';
import { SuitIcon } from './features/challenge/SuitIcon';
import { useOnlineStatus, useServiceWorker } from './pwa/registerSw';

export const App: React.FC = () => {
  const isOnline = useOnlineStatus();
  const { updateAvailable, offlineReady, applyUpdate } = useServiceWorker();

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-brand">
          <span className="brand-mark" aria-hidden="true">
            <SuitIcon suit="S" size={22} className="brand-spade" />
          </span>
          <div className="brand-text">
            <span className="brand-title">Briç Karar Laboratuvarı</span>
            <span className="brand-sub">G1 • Zon Kararı</span>
          </div>
        </div>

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

      <ChallengeScreen
        deal={G1_DEAL}
        profile={G1_PROFILE}
        puzzle={G1_PUZZLE}
        puzzleKey={getG1PuzzleKey()}
      />

      <footer className="app-footer">
        <p>
          Yalnızca G1 dikey dilimi etkindir. G2/G3, küçük şilem ve büyük şilem senaryoları bu dilim birlikte test edildikten sonra eklenecektir.
        </p>
        <p className="footer-meta">
          Hesap yok • Sunucu yok • Tüm veriler bu cihazda saklanır • Gerçek turnuva yüzdesi üretilmez.
        </p>
      </footer>
    </div>
  );
};

export default App;
