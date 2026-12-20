import React from 'react';
import {
  formatCallAriaTr,
  SEAT_LABEL_TR,
  VULNERABILITY_LABEL_TR,
} from '../../core/cards';
import type { AgreementProfile, AuctionCall, Deal, Seat } from '../../core/types';
import { AgreementDrawer } from './AgreementDrawer';
import { HandDisplay } from './HandDisplay';
import { CallBadge, CardBackFan, VulnerabilityCompass } from './SuitIcon';

interface BridgeTableProps {
  deal: Deal;
  profile: AgreementProfile;
  auctionPrefix: readonly AuctionCall[];
  actingSeat: Seat;
  agreementOpen: boolean;
  onToggleAgreement: () => void;
  showPlayerStats: boolean;
  onTogglePlayerStats: () => void;
}

const AUCTION_COLUMNS: readonly Seat[] = ['S', 'W', 'N', 'E'];

function buildAuctionRows(dealer: Seat, calls: readonly AuctionCall[]): Array<Array<AuctionCall | 'TURN' | null>> {
  const startIdx = AUCTION_COLUMNS.indexOf(dealer);
  const cells: Array<AuctionCall | 'TURN' | null> = [];
  for (let i = 0; i < startIdx; i++) cells.push(null);
  for (const call of calls) cells.push(call);
  cells.push('TURN');

  const rows: Array<Array<AuctionCall | 'TURN' | null>> = [];
  for (let i = 0; i < cells.length; i += 4) {
    const row = cells.slice(i, i + 4);
    while (row.length < 4) row.push(null);
    rows.push(row);
  }
  return rows;
}

export const BridgeTable: React.FC<BridgeTableProps> = ({
  deal,
  profile,
  auctionPrefix,
  actingSeat,
  agreementOpen,
  onToggleAgreement,
  showPlayerStats,
  onTogglePlayerStats,
}) => {
  const rows = buildAuctionRows(deal.dealer, auctionPrefix);
  const nsVul = deal.vulnerability === 'NS' || deal.vulnerability === 'Both';
  const ewVul = deal.vulnerability === 'EW' || deal.vulnerability === 'Both';

  return (
    <section className="table-shell" aria-label="Briç masası ve ihale">
      <div className="board-strip">
        <VulnerabilityCompass vulnerability={deal.vulnerability} />
        <div className="board-strip-info">
          <div className="board-strip-row">
            <span className="board-dealer">
              Dağıtan: <strong>{SEAT_LABEL_TR[deal.dealer]}</strong>
            </span>
          </div>
          <div
            className="board-vul-text"
            aria-label={`Zon durumu: ${VULNERABILITY_LABEL_TR[deal.vulnerability]}`}
          >
            <span className={`vul-tag ${nsVul ? 'is-vul' : 'is-nv'}`}>
              {nsVul ? '●' : '○'} K-G {nsVul ? 'Zonda' : 'Zonsuz'}
            </span>
            <span className={`vul-tag ${ewVul ? 'is-vul' : 'is-nv'}`}>
              {ewVul ? '●' : '○'} D-B {ewVul ? 'Zonda' : 'Zonsuz'}
            </span>
          </div>
          <div className="turn-banner" role="status" aria-live="polite">
            <span className="turn-dot" aria-hidden="true" />
            <span>Sıra: {SEAT_LABEL_TR[actingSeat]} (Sen)</span>
          </div>
        </div>
      </div>

      <AgreementDrawer profile={profile} open={agreementOpen} onToggle={onToggleAgreement} />

      <div className="table-felt">
        <div className="compass-grid" aria-label="Masa yönleri">
          <div className="compass-north">
            <CardBackFan count={5} orientation="horizontal" />
            <span className="seat-tag">Kuzey (Ortak) • Gizli</span>
          </div>

          <div className="compass-mid">
            <div className="compass-side">
              <span className="seat-tag-side">Batı</span>
              <CardBackFan count={3} orientation="vertical" />
            </div>

            <div className="auction-board" aria-label="İhale sırası">
              <div className="auction-header-row">
                {AUCTION_COLUMNS.map((seat) => (
                  <div
                    key={seat}
                    className={`auction-head-cell ${seat === actingSeat ? 'is-acting-col' : ''}`}
                  >
                    {seat === 'S' ? 'G' : seat === 'N' ? 'K' : seat === 'W' ? 'B' : 'D'}
                    {seat === actingSeat ? <span className="head-you"> (Sen)</span> : null}
                  </div>
                ))}
              </div>
              {rows.map((row, rowIdx) => (
                <div key={rowIdx} className="auction-row">
                  {row.map((cell, colIdx) => {
                    if (cell === null) {
                      return <div key={colIdx} className="auction-cell is-empty" aria-hidden="true" />;
                    }
                    if (cell === 'TURN') {
                      return (
                        <div
                          key={colIdx}
                          className="auction-cell is-turn"
                          aria-label="Sıra sende: çağrını seç"
                        >
                          ?
                        </div>
                      );
                    }
                    const isPass = cell.call.type === 'pass';
                    const isBid = cell.call.type === 'bid';
                    return (
                      <div
                        key={colIdx}
                        className={`auction-cell ${isPass ? 'is-pass' : ''} ${isBid ? 'is-bid-card' : ''}`}
                        aria-label={`${SEAT_LABEL_TR[cell.seat]}: ${formatCallAriaTr(cell.call)}`}
                      >
                        <CallBadge call={cell.call} iconSize={16} />
                      </div>
                    );
                  })}
                </div>
              ))}
              <p className="auction-inline-summary">
                1♣ – Pas – 1♠ – Pas – 2♠ – Pas – 3♦ – Pas – <strong>?</strong>
              </p>
            </div>

            <div className="compass-side">
              <span className="seat-tag-side">Doğu</span>
              <CardBackFan count={3} orientation="vertical" />
            </div>
          </div>

          <div className="compass-south-label">
            <span className="seat-tag is-you">Güney (Sen) • Açıcı</span>
          </div>
        </div>
      </div>

      <HandDisplay
        title="Güney — Senin Elin (13 kart)"
        cards={deal.hands[actingSeat]}
        showStats={showPlayerStats}
        onToggleStats={onTogglePlayerStats}
        variant="player"
      />
    </section>
  );
};
