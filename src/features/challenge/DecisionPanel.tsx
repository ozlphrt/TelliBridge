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
        <h2>Kararın ne olur?</h2>
        <p className="decision-sub">{puzzle.visibleInfoNote}</p>
      </div>

      <div className="field-block">
        <span className="field-label" id="call-choice-label">
          1. Çağrını seç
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
                  <CallBadge call={callCode} iconSize={20} />
                </span>
                <span className="bid-box-hint">
                  {selected ? '✓ Seçildi' : 'Seç'}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="field-block">
        <div className="field-label-row">
          <span className="field-label" id="reason-choice-label">
            2. Nedenini seç
          </span>
          <span className="field-helper">1 veya 2 gerekçe ({selectedReasons.length}/2)</span>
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
          Kişisel not{' '}
          <span className="field-optional">(isteğe bağlı — puanlanmaz, sadece sana görünür)</span>
        </label>
        <textarea
          id="private-note"
          className="note-textarea"
          rows={2}
          placeholder="Ör. Bu kararımı hangi bilgiye, anlaşmaya veya riske dayandırdım?"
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
        Kararımı gönder
      </button>
      {!canSubmit ? (
        <p className="submit-helper">
          Devam etmek için 1 çağrı ve en az 1 (en fazla 2) gerekçe seç.
        </p>
      ) : null}
    </section>
  );
};
