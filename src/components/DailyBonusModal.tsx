import React from 'react';
import { Check, Coins, Gem, Gift, X } from 'lucide-react';
import { soundEngine } from '../game/sound';

interface DailyBonusModalProps {
  isOpen: boolean;
  dailyStreak: number;
  alreadyClaimedToday: boolean;
  onClose: () => void;
  onClaim: (reward: { coins?: number; gems?: number }) => void;
}

const DAILY_REWARDS: { day: number; label: string; coins?: number; gems?: number }[] = [
  { day: 1, label: '300 Coins', coins: 300 },
  { day: 2, label: '5 Gems', gems: 5 },
  { day: 3, label: '450 Coins', coins: 450 },
  { day: 4, label: '600 Coins', coins: 600 },
  { day: 5, label: '10 Gems', gems: 10 },
  { day: 6, label: '800 Coins', coins: 800 },
  { day: 7, label: '1,500 Coins', coins: 1500 },
];

export const DailyBonusModal: React.FC<DailyBonusModalProps> = ({
  isOpen,
  dailyStreak,
  alreadyClaimedToday,
  onClose,
  onClaim,
}) => {
  if (!isOpen) return null;

  const activeDayIdx = dailyStreak % 7;
  const todaysReward = DAILY_REWARDS[activeDayIdx];

  const handleClaim = () => {
    if (alreadyClaimedToday) return;
    soundEngine.playCoinReward();
    onClaim({ coins: todaysReward.coins, gems: todaysReward.gems });
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="daily-modal glass-panel"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Daily Bonus Rewards"
      >
        <div className="modal-header">
          <div className="modal-title-group">
            <div className="modal-icon-badge">
              <Gift size={18} />
            </div>
            <div>
              <h2>DAILY BONUS</h2>
              <p>Come back every day for bigger Coins &amp; Gem chests!</p>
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

        <div className="daily-grid">
          {DAILY_REWARDS.map((item, idx) => {
            const isPast = idx < activeDayIdx;
            const isToday = idx === activeDayIdx;
            return (
              <div
                key={item.day}
                className={`daily-card ${isToday ? 'is-today' : ''} ${
                  isPast ? 'is-claimed' : ''
                } ${item.day === 7 ? 'is-grand' : ''}`}
              >
                <span className="daily-day">Day {item.day}</span>
                <div className="daily-icon">
                  {isPast ? (
                    <Check size={20} />
                  ) : item.gems ? (
                    <Gem size={22} className="c-cyan" />
                  ) : (
                    <Coins size={22} className="c-gold" />
                  )}
                </div>
                <strong>{item.label}</strong>
              </div>
            );
          })}
        </div>

        <button
          type="button"
          className="btn-primary-lg"
          disabled={alreadyClaimedToday}
          onClick={handleClaim}
        >
          {alreadyClaimedToday
            ? 'Claimed Today — Come Back Tomorrow!'
            : `CLAIM ${todaysReward.label.toUpperCase()}`}
        </button>
      </div>
    </div>
  );
};
