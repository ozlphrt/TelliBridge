import React from 'react';
import type { AgreementProfile } from '../../core/types';
import { CallBadge, SuitText } from './SuitIcon';

interface AgreementDrawerProps {
  profile: AgreementProfile;
  open: boolean;
  onToggle: () => void;
}

export const AgreementDrawer: React.FC<AgreementDrawerProps> = ({ profile, open, onToggle }) => {
  return (
    <div className="agreement-box">
      <button
        type="button"
        className={`agreement-toggle ${open ? 'is-open' : ''}`}
        onClick={onToggle}
        aria-expanded={open}
        aria-controls="agreement-details-panel"
      >
        <span className="agreement-toggle-main">
          <span className="agreement-icon" aria-hidden="true">
            {open ? '▾' : '▸'}
          </span>
          <span>Bu elde oynanan anlaşma</span>
        </span>
        <span className="agreement-toggle-pill">
          {open ? 'Kapat' : 'Anlamları aç'}
        </span>
      </button>

      {open ? (
        <div id="agreement-details-panel" className="agreement-panel">
          <p className="agreement-title">{profile.title}</p>
          <p className="agreement-base">{profile.baseSystem}</p>
          <p className="agreement-trump">
            <strong>Koz durumu:</strong> {profile.trumpStatus}
          </p>

          <dl className="agreement-list">
            {profile.meanings.map((item) => (
              <div key={item.callCode} className="agreement-item">
                <dt>
                  <span className="call-pill">
                    <CallBadge call={item.callCode} iconSize={15} />
                  </span>
                  <span className="speaker-label">{item.speakerLabel}</span>
                </dt>
                <dd>
                  <SuitText text={item.meaning} />
                </dd>
              </div>
            ))}
          </dl>

          <div className="agreement-scope-note" role="note">
            <strong>Önemli sınır:</strong> <SuitText text={profile.scopeNote} />
          </div>
        </div>
      ) : null}
    </div>
  );
};
