import React, { useEffect, useState } from 'react';
import { Crown } from 'lucide-react';
import { AdvancedBackdrop2D } from './AdvancedBackdrop2D';

interface SplashSequenceProps {
  onComplete: () => void;
}

const CREATOR_ROW_1 = [
  { ch: 'K', bg: '#e11d48' },
  { ch: 'U', bg: '#10b981' },
  { ch: 'S', bg: '#f59e0b' },
  { ch: 'H', bg: '#06b6d4' },
];

const CREATOR_ROW_2 = [
  { ch: 'R', bg: '#8b5cf6' },
  { ch: 'A', bg: '#ec4899' },
  { ch: 'D', bg: '#14b8a6' },
  { ch: 'A', bg: '#eab308' },
  { ch: 'D', bg: '#3b82f6' },
  { ch: 'I', bg: '#ef4444' },
  { ch: 'Y', bg: '#22c55e' },
  { ch: 'A', bg: '#f97316' },
];

export const SplashSequence: React.FC<SplashSequenceProps> = ({ onComplete }) => {
  const [stage, setStage] = useState<'logo' | 'creator' | 'fadeout'>('logo');

  useEffect(() => {
    const t1 = window.setTimeout(() => setStage('creator'), 2800);
    const t2 = window.setTimeout(() => setStage('fadeout'), 5800);
    const t3 = window.setTimeout(() => onComplete(), 6350);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [onComplete]);

  return (
    <div
      className={`splash-overlay stage-${stage}`}
      onClick={onComplete}
      role="presentation"
    >
      <AdvancedBackdrop2D variant="hub" themeId="royal-emerald" />
      {stage === 'logo' && (
        <div className="splash-logo-stage">
          <div className="velora-emblem">
            <div className="velora-quad q-red">
              <span />
              <span />
              <span />
              <span />
            </div>
            <div className="velora-quad q-green">
              <span />
              <span />
              <span />
              <span />
            </div>
            <div className="velora-quad q-blue">
              <span />
              <span />
              <span />
              <span />
            </div>
            <div className="velora-quad q-yellow">
              <span />
              <span />
              <span />
              <span />
            </div>

            <div className="velora-crown">
              <Crown size={46} strokeWidth={2.3} />
            </div>

            <div className="velora-ludo-discs">
              <span className="disc d-l">L</span>
              <span className="disc d-u">U</span>
              <span className="disc d-d">D</span>
              <span className="disc d-o">O</span>
            </div>

            <div className="velora-wordmark">VELORA</div>
          </div>
          <div className="splash-loading-bar">
            <span />
          </div>
        </div>
      )}

      {(stage === 'creator' || stage === 'fadeout') && (
        <div className="splash-creator-stage">
          <span className="creator-eyebrow">CRAFTED &amp; DESIGNED BY</span>

          <div className="creator-tiles-wrap">
            <div className="creator-row">
              {CREATOR_ROW_1.map((item, idx) => (
                <span
                  key={idx}
                  className="creator-tile"
                  style={
                    {
                      background: item.bg,
                      animationDelay: `${idx * 105}ms`,
                      '--tilt': idx % 2 === 0 ? '-3deg' : '3deg',
                    } as React.CSSProperties
                  }
                >
                  {item.ch}
                </span>
              ))}
            </div>
            <div className="creator-row">
              {CREATOR_ROW_2.map((item, idx) => (
                <span
                  key={idx}
                  className="creator-tile"
                  style={
                    {
                      background: item.bg,
                      animationDelay: `${(idx + 4) * 90}ms`,
                      '--tilt': idx % 2 === 0 ? '2.5deg' : '-2.5deg',
                    } as React.CSSProperties
                  }
                >
                  {item.ch}
                </span>
              ))}
            </div>
          </div>

          <div className="creator-subtitle">Made by Kush Radadiya</div>
        </div>
      )}

      <span className="splash-skip-hint">Tap anywhere to continue</span>
    </div>
  );
};
