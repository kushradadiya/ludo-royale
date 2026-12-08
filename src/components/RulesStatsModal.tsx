import React from 'react';
import { Award, BookOpen, Shield, Sparkles, Swords, X } from 'lucide-react';
import { LifetimeStats } from '../game/types';

interface RulesStatsModalProps {
  isOpen: boolean;
  onClose: () => void;
  lifetimeStats: LifetimeStats;
  onResetStats: () => void;
}

export const RulesStatsModal: React.FC<RulesStatsModalProps> = ({
  isOpen,
  onClose,
  lifetimeStats,
  onResetStats,
}) => {
  if (!isOpen) return null;

  const winRate =
    lifetimeStats.gamesPlayed > 0
      ? Math.round((lifetimeStats.humanWins / lifetimeStats.gamesPlayed) * 100)
      : 0;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="rules-modal glass-panel"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Rules and Career Stats"
      >
        <div className="modal-header">
          <div className="modal-title-group">
            <div className="modal-icon-badge">
              <BookOpen size={18} />
            </div>
            <div>
              <h2>Rules &amp; Career Stats</h2>
              <p>Everything you need to dominate Ludo Velora</p>
            </div>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        <div className="rules-body">
          <div className="career-stats-grid">
            <div className="stat-box">
              <Award size={18} />
              <strong>{lifetimeStats.gamesPlayed}</strong>
              <span>Matches</span>
            </div>
            <div className="stat-box">
              <Sparkles size={18} />
              <strong>{lifetimeStats.humanWins} ({winRate}%)</strong>
              <span>Human Wins</span>
            </div>
            <div className="stat-box">
              <Swords size={18} />
              <strong>{lifetimeStats.totalCaptures}</strong>
              <span>Captures</span>
            </div>
            <div className="stat-box">
              <Shield size={18} />
              <strong>{lifetimeStats.totalSixes}</strong>
              <span>Sixes Rolled</span>
            </div>
          </div>

          <div className="rules-list">
            <div className="rule-item">
              <strong>Deploying &amp; Bonus Rolls</strong>
              <p>
                Roll a <b>6</b> to deploy a token from your corner yard. Rolling
                a <b>6</b>, capturing an enemy token, or landing a token inside
                the center Home Crown grants an instant <b>Bonus Roll</b>!
              </p>
            </div>
            <div className="rule-item">
              <strong>8 Safe Zones</strong>
              <p>
                All 4 colored Start Squares and all 4 Star (★) Squares are
                completely safe. Multiple players can share them peacefully.
              </p>
            </div>
            <div className="rule-item">
              <strong>Triple-6 Forfeit</strong>
              <p>
                Rolling three consecutive 6s in one turn cancels the third 6 and
                passes the dice to the next player.
              </p>
            </div>
            <div className="rule-item">
              <strong>Master &amp; Rush Modes</strong>
              <p>
                <b>Quick Rush</b> starts 1 token out and requires only 2 tokens
                home. <b>Master Cutthroat</b> locks your Home Stretch until you
                score at least 1 capture, and activates <b>Safe Pair Shields</b>{' '}
                when 2+ friendly tokens stack on a tile!
              </p>
            </div>
            <div className="rule-item">
              <strong>Keyboard Shortcuts</strong>
              <p>
                Press <kbd>Space</kbd> or <kbd>Enter</kbd> to roll the dice on
                your turn!
              </p>
            </div>
          </div>

          <div className="rules-footer">
            <button type="button" className="btn-ghost-sm" onClick={onResetStats}>
              Reset Career Stats
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
