import React from 'react';
import {
  formatRankTr,
  groupHandBySuit,
  handHcp,
  handShape,
  rankAriaTr,
  SUIT_META,
  SUIT_ORDER,
} from '../../core/cards';
import type { Card } from '../../core/types';
import { SuitIcon } from './SuitIcon';

interface HandDisplayProps {
  title: string;
  cards: readonly Card[];
  showStats?: boolean;
  statsToggleLabel?: string;
  onToggleStats?: () => void;
  compact?: boolean;
  variant?: 'player' | 'partner' | 'opponent';
}

export const HandDisplay: React.FC<HandDisplayProps> = ({
  title,
  cards,
  showStats = false,
  statsToggleLabel,
  onToggleStats,
  compact = false,
  variant = 'player',
}) => {
  const grouped = groupHandBySuit(cards);
  const hcp = handHcp(cards);
  const shape = handShape(cards);

  return (
    <section
      className={`hand-card hand-${variant} ${compact ? 'hand-compact' : ''}`}
      aria-label={title}
    >
      <div className="hand-header">
        <h3 className="hand-title">{title}</h3>
        {onToggleStats ? (
          <button
            type="button"
            className="btn-ghost-sm"
            onClick={onToggleStats}
            aria-expanded={showStats}
          >
            {statsToggleLabel ?? (showStats ? 'HCP ve dağılımı gizle' : 'HCP ve dağılımı göster')}
          </button>
        ) : showStats ? (
          <span className="hand-stats-pill" data-testid="hand-stats">
            {hcp} HCP • {shape}
          </span>
        ) : null}
      </div>

      {onToggleStats && showStats ? (
        <div className="hand-stats-row" data-testid="hand-stats">
          <span className="hand-stats-pill">
            <strong>{hcp}</strong> HCP • Dağılım: <strong>{shape}</strong>
          </span>
        </div>
      ) : null}

      <div className="suit-rack">
        {SUIT_ORDER.map((suit) => {
          const meta = SUIT_META[suit];
          const suitCards = grouped[suit];
          return (
            <div key={suit} className="suit-cluster" data-suit={suit}>
              <div className={`suit-cluster-head ${meta.className}`} aria-label={meta.nameTr}>
                <SuitIcon suit={suit} size={compact ? 14 : 17} />
                <span className="suit-name">{meta.nameTr}</span>
                <span className="suit-count">({suitCards.length})</span>
              </div>

              <div className={`playing-fan ${suitCards.length >= 5 ? 'is-long-suit' : ''}`}>
                {suitCards.length === 0 ? (
                  <span className="void-label">— şikan</span>
                ) : (
                  suitCards.map((card, idx) => (
                    <div
                      key={`${card.suit}${card.rank}`}
                      className={`playing-card ${meta.className} ${idx > 0 ? 'is-overlapped' : ''}`}
                      style={{ zIndex: idx + 1 }}
                      aria-label={`${meta.nameTr} ${rankAriaTr(card.rank)}`}
                    >
                      <div className="pc-corner">
                        <span className="pc-rank">{formatRankTr(card.rank)}</span>
                        <SuitIcon suit={suit} size={compact ? 11 : 15} className="pc-corner-suit" />
                      </div>
                      <div className="pc-watermark" aria-hidden="true">
                        <SuitIcon suit={suit} size={compact ? 22 : 34} />
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
