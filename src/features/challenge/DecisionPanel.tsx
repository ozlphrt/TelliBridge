import React from 'react';
import { formatCallAriaTr } from '../../core/cards';
import type { Puzzle } from '../../core/types';
import { CallBadge, SuitText } from './SuitIcon';

interface DecisionPanelProps {
  puzzle: Puzzle;
  chosenCall: string | null;
  selectedReasons: readonly string[];
  privateNote: string;
  onSelectCall: (callCode: string) => void;
  onToggleReason: (reasonId: string) => void;
  onChangeNote: (note: string) => void;
  onSubmit: () => void;
}

export const DecisionPanel: React.FC<DecisionPanelProps> = ({
  puzzle,
  chosenCall,
  selectedReasons,
  privateNote,
  onSelectCall,
  onToggleReason,
  onChangeNote,
  onSubmit,
}) => {
  const canSubmit = chosenCall !== null && selectedReasons.length >= 1 && selectedReasons.length <= 2;
  const maxReached = selectedReasons.length >= 2;

  return (
    <section className="decision-card" aria-label="Çağrı ve gerekçe seçimi">
      <div className="decision-head">
        <h2>Kararın?</h2>
        <p className="decision-sub">
          <SuitText text={puzzle.visibleInfoNote} />
        </p>
      </div>

      <div className="field-block">
        <span className="field-label" id="call-choice-label">
          1. Çağrı
        </span>
        <div
          className={`bid-grid bid-count-${puzzle.allowedCalls.length}`}
          role="radiogroup"
          aria-labelledby="call-choice-label"
        >
          {puzzle.allowedCalls.map((callCode) => {
            const selected = chosenCall === callCode;
            return (
              <button
                key={callCode}
                type="button"
                role="radio"
                aria-checked={selected}
                aria-label={formatCallAriaTr(callCode)}
                className={`bid-box-btn ${selected ? 'is-selected' : ''}`}
                onClick={() => onSelectCall(callCode)}
              >
                <span className="bid-box-tab" aria-hidden="true" />
                <span className="bid-box-code">
                  <CallBadge call={callCode} iconSize={24} />
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="field-block">
        <div className="field-label-row">
          <span className="field-label" id="reason-choice-label">
            2. Gerekçe
          </span>
          <span className="field-helper">1–2 seç ({selectedReasons.length}/2)</span>
        </div>

        <div className="rationale-list" role="group" aria-labelledby="reason-choice-label">
          {puzzle.rationaleOptions.map((option) => {
            const checked = selectedReasons.includes(option.id);
            const disabled = !checked && maxReached;
            return (
              <label
                key={option.id}
                className={`rationale-item ${checked ? 'is-checked' : ''} ${disabled ? 'is-disabled' : ''}`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  disabled={disabled}
                  onChange={() => onToggleReason(option.id)}
                />
                <span>
                  <SuitText text={option.label} />
                </span>
              </label>
            );
          })}
        </div>
      </div>

      <div className="field-block">
        <label htmlFor="private-note" className="field-label">
          Not <span className="field-optional">(isteğe bağlı)</span>
        </label>
        <textarea
          id="private-note"
          className="note-textarea"
          rows={2}
          placeholder="Kendi notun (puanlanmaz)"
          value={privateNote}
          onChange={(e) => onChangeNote(e.target.value)}
        />
      </div>

      <button
        type="button"
        className="btn-primary submit-btn"
        disabled={!canSubmit}
        onClick={onSubmit}
      >
        Gönder
      </button>
    </section>
  );
};
