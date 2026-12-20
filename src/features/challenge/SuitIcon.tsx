import React from 'react';
import { parseCallCode, SUIT_META } from '../../core/cards';
import type { Call, Suit, Vulnerability } from '../../core/types';

interface SuitIconProps {
  suit: Suit;
  size?: number;
  className?: string;
}

export const SuitIcon: React.FC<SuitIconProps> = ({ suit, size = 18, className = '' }) => {
  const colorClass = SUIT_META[suit].className;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={`suit-svg ${colorClass} ${className}`.trim()}
    >
      {suit === 'S' && (
        <path d="M12 2.1C12 2.1 4.2 8.7 4.2 13.7c0 2.7 2.1 4.6 4.5 4.6 1.2 0 2.2-.5 2.8-1.3-.1 1.6-.6 3.1-1.9 4.2-.2.2-.1.7.3.7h4.2c.4 0 .5-.5.3-.7-1.3-1.1-1.8-2.6-1.9-4.2.6.8 1.6 1.3 2.8 1.3 2.4 0 4.5-1.9 4.5-4.6C19.8 8.7 12 2.1 12 2.1z" />
      )}
      {suit === 'H' && (
        <path d="M12 21.2s-8.2-5.1-8.2-11.2c0-2.9 2.2-5.1 4.8-5.1 1.6 0 2.9.8 3.4 2 .5-1.2 1.8-2 3.4-2 2.6 0 4.8 2.2 4.8 5.1 0 6.1-8.2 11.2-8.2 11.2z" />
      )}
      {suit === 'D' && (
        <path d="M12 1.8L20.2 12 12 22.2 3.8 12 12 1.8z" />
      )}
      {suit === 'C' && (
        <path d="M12 2.3a4 4 0 0 0-3.3 6.2c-.3-.1-.7-.1-1-.1a4 4 0 1 0 2.6 7c-.1 1.8-.7 3.7-2.2 5-.2.2-.1.7.3.7h7.2c.4 0 .5-.5.3-.7-1.5-1.3-2.1-3.2-2.2-5a4 4 0 1 0 2.6-7c-.3 0-.7 0-1 .1A4 4 0 0 0 12 2.3z" />
      )}
    </svg>
  );
};

interface CallBadgeProps {
  call: Call | string;
  iconSize?: number;
}

export const CallBadge: React.FC<CallBadgeProps> = ({ call, iconSize = 16 }) => {
  const parsed = typeof call === 'string' ? parseCallCode(call) : call;
  if (parsed.type === 'pass') return <span className="call-text-pass">Pas</span>;
  if (parsed.type === 'double') return <span className="call-text-special">Kontr</span>;
  if (parsed.type === 'redouble') return <span className="call-text-special">Sürkontr</span>;
  if (parsed.strain === 'NT') {
    return (
      <span className="call-combo is-nt">
        <span className="call-level">{parsed.level}</span>
        <span className="call-strain-nt">SA</span>
      </span>
    );
  }
  return (
    <span className={`call-combo ${SUIT_META[parsed.strain].className}`}>
      <span className="call-level">{parsed.level}</span>
      <SuitIcon suit={parsed.strain} size={iconSize} />
    </span>
  );
};

interface CardBackFanProps {
  count?: number;
  orientation?: 'horizontal' | 'vertical';
}

export const CardBackFan: React.FC<CardBackFanProps> = ({
  count = 5,
  orientation = 'horizontal',
}) => {
  const indices = Array.from({ length: count }, (_, i) => i);
  if (orientation === 'vertical') {
    return (
      <div className="card-back-stack" aria-hidden="true">
        {indices.map((i) => (
          <div key={i} className="card-back-mini is-vertical" />
        ))}
      </div>
    );
  }
  const mid = (count - 1) / 2;
  return (
    <div className="card-back-fan" aria-hidden="true">
      {indices.map((i) => {
        const deg = (i - mid) * 7;
        const drop = Math.abs(i - mid) * 1.8;
        return (
          <div
            key={i}
            className="card-back-mini is-horizontal"
            style={{
              transform: `translateY(${drop}px) rotate(${deg}deg)`,
            }}
          />
        );
      })}
    </div>
  );
};

interface VulnerabilityCompassProps {
  vulnerability: Vulnerability;
}

export const VulnerabilityCompass: React.FC<VulnerabilityCompassProps> = ({ vulnerability }) => {
  const nsVul = vulnerability === 'NS' || vulnerability === 'Both';
  const ewVul = vulnerability === 'EW' || vulnerability === 'Both';
  const nsFill = nsVul ? '#d6453a' : '#f4f2ea';
  const ewFill = ewVul ? '#d6453a' : '#f4f2ea';
  const nsText = nsVul ? '#ffffff' : '#1b2b26';
  const ewText = ewVul ? '#ffffff' : '#1b2b26';

  return (
    <svg
      width="56"
      height="56"
      viewBox="0 0 60 60"
      aria-hidden="true"
      className="vul-compass-svg"
    >
      <rect x="4" y="4" width="52" height="52" rx="10" fill="#0d2e28" stroke="#c8a24a" strokeWidth="1.5" />
      {/* North */}
      <path d="M18 8h24l-5 11H23L18 8z" fill={nsFill} />
      <text x="30" y="16.5" textAnchor="middle" fontSize="8.5" fontWeight="800" fill={nsText}>K</text>
      {/* South */}
      <path d="M18 52h24l-5-11H23l-5 11z" fill={nsFill} />
      <text x="30" y="49.5" textAnchor="middle" fontSize="8.5" fontWeight="800" fill={nsText}>G</text>
      {/* West */}
      <path d="M8 18v24l11-5V23L8 18z" fill={ewFill} />
      <text x="13.5" y="33" textAnchor="middle" fontSize="8.5" fontWeight="800" fill={ewText}>B</text>
      {/* East */}
      <path d="M52 18v24l-11-5V23l11-5z" fill={ewFill} />
      <text x="46.5" y="33" textAnchor="middle" fontSize="8.5" fontWeight="800" fill={ewText}>D</text>
      {/* Center diamond */}
      <rect x="23" y="23" width="14" height="14" rx="3" fill="#174d44" stroke="#c8a24a" strokeWidth="1" />
    </svg>
  );
};

interface SuitTextProps {
  text: string;
}

const SUIT_CLASS_MAP: Record<string, string> = {
  '♠': 'suit-spade',
  '♥': 'suit-heart',
  '♦': 'suit-diamond',
  '♣': 'suit-club',
};

/**
 * Renders prose with crisp colored inline suit symbols while keeping exact Unicode
 * characters in the DOM for accessibility and text matching.
 */
export const SuitText: React.FC<SuitTextProps> = ({ text }) => {
  const parts = text.split(/([♠♥♦♣])/g);
  return (
    <>
      {parts.map((part, idx) => {
        const suitClass = SUIT_CLASS_MAP[part];
        if (suitClass) {
          return (
            <span key={idx} className={`inline-suit ${suitClass}`}>
              {part}
            </span>
          );
        }
        return <React.Fragment key={idx}>{part}</React.Fragment>;
      })}
    </>
  );
};
