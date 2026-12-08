import React, { useState } from 'react';
import {
  Bot,
  Crown,
  Flame,
  Play,
  Shield,
  Sparkles,
  Swords,
  User,
  Users,
  X,
} from 'lucide-react';
import { AVATAR_OPTIONS, PRESET_RULES } from '../game/engine';
import { DICE_DESIGNS, getDiceMeta } from '../game/themes';
import {
  AIDifficulty,
  DiceDesignId,
  GameMode,
  GameRules,
  PlayerColor,
  SeatConfig,
} from '../game/types';

interface LobbyModalProps {
  isOpen: boolean;
  canClose: boolean;
  initialSeats: SeatConfig[];
  initialRules: GameRules;
  onClose: () => void;
  onStartMatch: (seats: SeatConfig[], rules: GameRules) => void;
  onOpenDiceStudio: () => void;
}

const MODE_CARDS: {
  id: GameMode;
  title: string;
  desc: string;
  badge: string;
  icon: React.ReactNode;
}[] = [
  {
    id: 'classic',
    title: 'Classic Ludo',
    desc: 'Authentic 4-token tournament rules with 8 safe zones & bonus rolls',
    badge: 'Standard',
    icon: <Crown size={18} />,
  },
  {
    id: 'rush',
    title: 'Quick Rush',
    desc: 'Start 1 token deployed, race 2 tokens home, fast 15s turn clock',
    badge: 'Fast 3-Min',
    icon: <Flame size={18} />,
  },
  {
    id: 'master',
    title: 'Master Cutthroat',
    desc: 'Capture an opponent to unlock Home Stretch + Safe Pair shields',
    badge: 'Pro Rule',
    icon: <Swords size={18} />,
  },
  {
    id: 'team',
    title: '2v2 Team Battle',
    desc: 'Crimson + Gold vs Emerald + Sapphire — assist partner when finished',
    badge: '2 vs 2',
    icon: <Users size={18} />,
  },
];

export const LobbyModal: React.FC<LobbyModalProps> = ({
  isOpen,
  canClose,
  initialSeats,
  initialRules,
  onClose,
  onStartMatch,
  onOpenDiceStudio,
}) => {
  const [rules, setRules] = useState<GameRules>(initialRules);
  const [seats, setSeats] = useState<SeatConfig[]>(initialSeats);

  if (!isOpen) return null;

  const activeCount = seats.filter((s) => s.type !== 'off').length;

  const handleModeSelect = (mode: GameMode) => {
    const preset = PRESET_RULES[mode];
    setRules(preset);
    if (mode === 'team') {
      // 2v2 requires all 4 seats active
      setSeats((prev) =>
        prev.map((s) => (s.type === 'off' ? { ...s, type: 'ai' } : s))
      );
    }
  };

  const applyPlayerCountPreset = (count: 2 | 3 | 4) => {
    if (rules.mode === 'team') return;
    setSeats((prev) =>
      prev.map((s) => {
        if (count === 2) {
          // Opposite corners Red & Yellow
          return s.color === 'red' || s.color === 'yellow'
            ? { ...s, type: s.color === 'red' ? 'human' : 'ai' }
            : { ...s, type: 'off' };
        }
        if (count === 3) {
          return s.color === 'blue'
            ? { ...s, type: 'off' }
            : { ...s, type: s.color === 'red' ? 'human' : s.type === 'off' ? 'ai' : s.type };
        }
        return { ...s, type: s.type === 'off' ? 'ai' : s.type };
      })
    );
  };

  const updateSeat = (color: PlayerColor, patch: Partial<SeatConfig>) => {
    setSeats((prev) =>
      prev.map((s) => (s.color === color ? { ...s, ...patch } : s))
    );
  };

  const cycleAvatar = (color: PlayerColor, current: string) => {
    const idx = AVATAR_OPTIONS.indexOf(current);
    const next = AVATAR_OPTIONS[(idx + 1) % AVATAR_OPTIONS.length];
    updateSeat(color, { avatar: next });
  };

  const cycleDice = (color: PlayerColor, current: DiceDesignId) => {
    const idx = DICE_DESIGNS.findIndex((d) => d.id === current);
    const next = DICE_DESIGNS[(idx + 1) % DICE_DESIGNS.length].id;
    updateSeat(color, { diceDesign: next });
  };

  const canStart = activeCount >= 2 && (rules.mode !== 'team' || activeCount === 4);

  return (
    <div className="modal-backdrop" onClick={canClose ? onClose : undefined}>
      <div
        className="lobby-modal glass-panel"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Match Setup"
      >
        <div className="modal-header">
          <div className="modal-title-group">
            <div className="modal-icon-badge gold">
              <Crown size={20} />
            </div>
            <div>
              <h2>Ludo Velora Match Setup</h2>
              <p>Choose a mode, customize seats &amp; equip signature dice</p>
            </div>
          </div>
          {canClose && (
            <button
              type="button"
              className="icon-btn"
              onClick={onClose}
              aria-label="Close Setup"
            >
              <X size={18} />
            </button>
          )}
        </div>

        <div className="lobby-body">
          {/* Mode Selection */}
          <div className="lobby-section">
            <div className="section-label-row">
              <span className="section-label">Game Mode</span>
              {rules.mode !== 'team' && (
                <div className="count-preset-pills">
                  {([2, 3, 4] as const).map((n) => (
                    <button
                      key={n}
                      type="button"
                      className={`mini-pill ${activeCount === n ? 'is-active' : ''}`}
                      onClick={() => applyPlayerCountPreset(n)}
                    >
                      {n}P
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="mode-grid">
              {MODE_CARDS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  className={`mode-card ${rules.mode === m.id ? 'is-selected' : ''}`}
                  onClick={() => handleModeSelect(m.id)}
                >
                  <div className="mode-card-top">
                    <span className="mode-icon">{m.icon}</span>
                    <span className="mode-badge">{m.badge}</span>
                  </div>
                  <strong>{m.title}</strong>
                  <p>{m.desc}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Players / Seats */}
          <div className="lobby-section">
            <div className="section-label-row">
              <span className="section-label">Players &amp; Dice Loadout</span>
              <button
                type="button"
                className="link-btn"
                onClick={onOpenDiceStudio}
              >
                <Sparkles size={13} /> Preview All 8 Dice in 3D
              </button>
            </div>

            <div className="seats-grid">
              {seats.map((seat) => {
                const diceMeta = getDiceMeta(seat.diceDesign);
                const isTeamA = seat.color === 'red' || seat.color === 'yellow';
                return (
                  <div
                    key={seat.color}
                    className={`seat-card seat-${seat.color} ${
                      seat.type === 'off' ? 'is-off' : ''
                    }`}
                  >
                    <div className="seat-card-top">
                      <button
                        type="button"
                        className="seat-avatar-btn"
                        onClick={() => cycleAvatar(seat.color, seat.avatar)}
                        title="Click to change avatar"
                      >
                        {seat.avatar}
                      </button>

                      <input
                        type="text"
                        className="seat-name-input"
                        value={seat.name}
                        maxLength={14}
                        disabled={seat.type === 'off'}
                        onChange={(e) =>
                          updateSeat(seat.color, { name: e.target.value })
                        }
                        aria-label={`${seat.color} player name`}
                      />

                      {rules.mode === 'team' && (
                        <span
                          className={`team-chip team-${isTeamA ? 'A' : 'B'}`}
                        >
                          T{isTeamA ? 'A' : 'B'}
                        </span>
                      )}
                    </div>

                    <div className="seat-controls-row">
                      <div className="seat-type-toggle">
                        {(['human', 'ai', 'off'] as const).map((t) => {
                          const disabledOff =
                            t === 'off' &&
                            (rules.mode === 'team' ||
                              (seat.type !== 'off' && activeCount <= 2));
                          return (
                            <button
                              key={t}
                              type="button"
                              disabled={disabledOff}
                              className={`seg-btn ${
                                seat.type === t ? 'is-active' : ''
                              }`}
                              onClick={() => updateSeat(seat.color, { type: t })}
                            >
                              {t === 'human' && <User size={12} />}
                              {t === 'ai' && <Bot size={12} />}
                              <span>{t === 'off' ? 'Off' : t === 'human' ? 'Human' : 'AI'}</span>
                            </button>
                          );
                        })}
                      </div>

                      {seat.type === 'ai' && (
                        <select
                          className="ai-diff-select"
                          value={seat.aiDifficulty}
                          onChange={(e) =>
                            updateSeat(seat.color, {
                              aiDifficulty: e.target.value as AIDifficulty,
                            })
                          }
                          aria-label={`${seat.color} AI difficulty`}
                        >
                          <option value="casual">Casual</option>
                          <option value="tactical">Tactical</option>
                          <option value="grandmaster">Grandmaster</option>
                        </select>
                      )}
                    </div>

                    {seat.type !== 'off' && (
                      <button
                        type="button"
                        className="seat-dice-cycle"
                        onClick={() => cycleDice(seat.color, seat.diceDesign)}
                        title="Click to cycle dice design"
                      >
                        <span
                          className="pod-dice-swatch"
                          style={{ background: diceMeta.previewBg }}
                        />
                        <span>Die: {diceMeta.name}</span>
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* House Rules */}
          <div className="lobby-section">
            <div className="section-label-row">
              <span className="section-label">
                <Shield size={14} /> Advanced House Rules
              </span>
            </div>
            <div className="rules-toggles-grid">
              <label className="rule-toggle">
                <input
                  type="checkbox"
                  checked={rules.safePairs}
                  onChange={(e) =>
                    setRules((r) => ({ ...r, safePairs: e.target.checked }))
                  }
                />
                <span>Safe Pair Shield (Jodi)</span>
              </label>

              <label className="rule-toggle">
                <input
                  type="checkbox"
                  checked={rules.requireCaptureForHome}
                  onChange={(e) =>
                    setRules((r) => ({
                      ...r,
                      requireCaptureForHome: e.target.checked,
                    }))
                  }
                />
                <span>Capture to Unlock Home</span>
              </label>

              <label className="rule-toggle">
                <input
                  type="checkbox"
                  checked={rules.autoMoveSingle}
                  onChange={(e) =>
                    setRules((r) => ({ ...r, autoMoveSingle: e.target.checked }))
                  }
                />
                <span>Auto-Move Single Option</span>
              </label>

              <div className="rule-select-row">
                <span>Turn Clock</span>
                <select
                  value={rules.turnTimerSeconds}
                  onChange={(e) =>
                    setRules((r) => ({
                      ...r,
                      turnTimerSeconds: Number(e.target.value) as 0 | 15 | 30,
                    }))
                  }
                >
                  <option value={0}>No Limit</option>
                  <option value={15}>15s Blitz</option>
                  <option value={30}>30s Standard</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        <div className="lobby-footer">
          <button
            type="button"
            className="btn-primary-lg"
            disabled={!canStart}
            onClick={() => onStartMatch(seats, rules)}
          >
            <Play size={18} fill="currentColor" />
            <span>Launch Match ({activeCount} Players)</span>
          </button>
        </div>
      </div>
    </div>
  );
};
