import React from 'react';
import { nextSeat, partnerSeat } from '../../core/auction';
import {
  formatCallAriaTr,
  formatCallTr,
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

const SEAT_SHORT_TR: Record<Seat, string> = {
  N: 'K',
  E: 'D',
  S: 'G',
  W: 'B',
};

function buildAuctionColumns(actingSeat: Seat): Seat[] {
  const left = nextSeat(actingSeat);
  const partner = partnerSeat(actingSeat);
  const right = nextSeat(partner);
  return [actingSeat, left, partner, right];
}

function buildAuctionRows(
  dealer: Seat,
  columns: readonly Seat[],
  calls: readonly AuctionCall[],
): Array<Array<AuctionCall | 'TURN' | null>> {
  const startIdx = columns.indexOf(dealer);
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
  const columns = buildAuctionColumns(actingSeat);
  const rows = buildAuctionRows(deal.dealer, columns, auctionPrefix);
  const leftSeat = nextSeat(actingSeat);
  const partner = partnerSeat(actingSeat);
  const rightSeat = nextSeat(partner);

  const nsVul = deal.vulnerability === 'NS' || deal.vulnerability === 'Both';
  const ewVul = deal.vulnerability === 'EW' || deal.vulnerability === 'Both';

  const summaryParts = auctionPrefix.map((c) => formatCallTr(c.call));
  summaryParts.push('?');
  const roleNote = deal.dealer === actingSeat ? 'Açıcı' : 'Cevapçı';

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
            <span className="seat-tag">{SEAT_LABEL_TR[partner]} (Ortak) • Gizli</span>
          </div>

          <div className="compass-mid">
            <div className="compass-side">
              <span className="seat-tag-side">{SEAT_LABEL_TR[leftSeat]}</span>
              <CardBackFan count={3} orientation="vertical" />
            </div>

            <div className="auction-board" aria-label="İhale sırası">
              <div className="auction-header-row">
                {columns.map((seat) => (
                  <div
                    key={seat}
                    className={`auction-head-cell ${seat === actingSeat ? 'is-acting-col' : ''}`}
                  >
                    {SEAT_SHORT_TR[seat]}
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
                {summaryParts.slice(0, -1).join(' – ')} – <strong>?</strong>
              </p>
            </div>

            <div className="compass-side">
              <span className="seat-tag-side">{SEAT_LABEL_TR[rightSeat]}</span>
              <CardBackFan count={3} orientation="vertical" />
            </div>
          </div>

          <div className="compass-south-label">
            <span className="seat-tag is-you">
              {SEAT_LABEL_TR[actingSeat]} (Sen) • {roleNote}
            </span>
          </div>
        </div>
      </div>

      <HandDisplay
        title={`${SEAT_LABEL_TR[actingSeat]} — Senin Elin (13 kart)`}
        cards={deal.hands[actingSeat]}
        showStats={showPlayerStats}
        onToggleStats={onTogglePlayerStats}
        variant="player"
      />
    </section>
  );
};
