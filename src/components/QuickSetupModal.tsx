import React, { useState } from 'react';
import {
  ArrowLeft,
  Check,
  ChevronLeft,
  ChevronRight,
  Play,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import { createSeatsForMatch, PRESET_RULES } from '../game/engine';
import { BOARD_THEMES, DICE_DESIGNS, getBoardTheme, getDiceMeta } from '../game/themes';
import {
  AIDifficulty,
  BoardThemeId,
  DiceDesignId,
  GameMode,
  GameRules,
  PlayerColor,
  SeatConfig,
} from '../game/types';

interface QuickSetupModalProps {
  isOpen: boolean;
  mode: GameMode;
  passAndPlay: boolean;
  boardTheme: BoardThemeId;
  initialDice: DiceDesignId;
  onChangeBoardTheme: (theme: BoardThemeId) => void;
  onClose: () => void;
  onOpenDiceStudio: () => void;
  onStartMatch: (seats: SeatConfig[], rules: GameRules) => void;
}

const COLOR_ORDER: PlayerColor[] = ['blue', 'red', 'green', 'yellow'];

const TEAM_PARTNER: Record<PlayerColor, PlayerColor> = {
  red: 'yellow',
  yellow: 'red',
  green: 'blue',
  blue: 'green',
};

const COLOR_NAMES: Record<PlayerColor, string> = {
  red: 'Crimson',
  green: 'Emerald',
  yellow: 'Gold',
  blue: 'Sapphire',
};

export const QuickSetupModal: React.FC<QuickSetupModalProps> = ({
  isOpen,
  mode,
  passAndPlay,
  boardTheme,
  initialDice,
  onChangeBoardTheme,
  onClose,
  onOpenDiceStudio,
  onStartMatch,
}) => {
  const [humanColor, setHumanColor] = useState<PlayerColor>('blue');
  const [playerCount, setPlayerCount] = useState<2 | 3 | 4>(
    mode === 'team' ? 4 : 4
  );
  const [teamControl, setTeamControl] = useState<
    'friends-vs-ai' | 'all-human' | 'solo'
  >('friends-vs-ai');
  const [aiDifficulty, setAiDifficulty] = useState<AIDifficulty>('tactical');
  const [selectedDice, setSelectedDice] = useState<DiceDesignId>(initialDice);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [customRules, setCustomRules] = useState<GameRules>(() => ({
    ...PRESET_RULES[mode],
  }));

  // Keep customRules synced when mode prop changes while opening
  React.useEffect(() => {
    if (isOpen) {
      setCustomRules({ ...PRESET_RULES[mode] });
      if (mode === 'team') setPlayerCount(4);
      setSelectedDice(initialDice);
    }
  }, [isOpen, mode, initialDice]);

  if (!isOpen) return null;

  const theme = getBoardTheme(boardTheme);
  const diceMeta = getDiceMeta(selectedDice);

  const cycleDice = (dir: -1 | 1) => {
    const idx = DICE_DESIGNS.findIndex((d) => d.id === selectedDice);
    const nextIdx = (idx + dir + DICE_DESIGNS.length) % DICE_DESIGNS.length;
    setSelectedDice(DICE_DESIGNS[nextIdx].id);
  };

  const handleLaunch = () => {
    const seats = createSeatsForMatch({
      mode,
      humanColor,
      playerCount: mode === 'team' ? 4 : playerCount,
      passAndPlay,
      aiDifficulty,
      humanDice: selectedDice,
      humanName: passAndPlay ? 'Player 1' : 'You',
      teamControl,
    });
    onStartMatch(seats, customRules);
  };

  const titleText = passAndPlay
    ? 'Pass N Play Setup'
    : mode === 'team'
      ? '2v2 Team Up Setup'
      : mode === 'rush'
        ? 'Quick Rush Setup'
        : mode === 'master'
          ? 'Cutthroat Master Setup'
          : 'Vs Computer Setup';

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="velora-setup-modal glass-panel"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={titleText}
      >
        <div className="setup-header-bar">
          <h2>{titleText}</h2>
          <span className="setup-mode-tag">
            {mode === 'team'
              ? teamControl === 'all-human'
                ? '4 Friends Manual'
                : teamControl === 'friends-vs-ai'
                  ? 'You + Friend vs AI'
                  : 'Solo vs AI'
              : passAndPlay
                ? 'Local Friends'
                : 'Solo vs AI'}
          </span>
        </div>

        {/* 1. Select Theme */}
        <div className="setup-box">
          <div className="setup-box-title">SELECT THEME</div>
          <div className="setup-theme-strip">
            {BOARD_THEMES.map((t) => {
              const active = boardTheme === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  className={`setup-theme-chip ${active ? 'is-selected' : ''}`}
                  onClick={() => onChangeBoardTheme(t.id)}
                >
                  <span className="chip-swatches">
                    {t.swatch.map((hex, i) => (
                      <i key={i} style={{ background: hex }} />
                    ))}
                  </span>
                  <span className="chip-name">{t.name.split(' ')[0]}</span>
                  {active && <Check size={13} className="chip-check" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. Select Token / Color + Dice Design */}
        <div className="setup-box">
          <div className="setup-box-title">
            {passAndPlay ? 'STARTING COLOR & DICE' : 'SELECT YOUR TOKEN / COLOR'}
          </div>

          <div className="setup-color-row">
            {COLOR_ORDER.map((col) => {
              const selected = humanColor === col;
              const isPartner = mode === 'team' && TEAM_PARTNER[humanColor] === col;
              const palette = theme.colors[col];
              return (
                <button
                  key={col}
                  type="button"
                  className={`setup-color-btn ${selected ? 'is-selected' : ''} ${
                    isPartner ? 'is-partner' : ''
                  }`}
                  onClick={() => setHumanColor(col)}
                  aria-label={`Select ${col} token`}
                  style={
                    {
                      '--btn-c': palette.main,
                      '--btn-light': palette.light,
                      '--btn-dark': palette.dark,
                    } as React.CSSProperties
                  }
                >
                  <span className="setup-pawn-preview">
                    {selected && <Check size={18} strokeWidth={3} />}
                  </span>
                  {isPartner && <span className="partner-tag">ALLY</span>}
                </button>
              );
            })}
          </div>

          {mode === 'team' && (
            <div className="team-pairing-banner">
              <span>
                Your Team: <b>{COLOR_NAMES[humanColor]}</b> +{' '}
                <b>{COLOR_NAMES[TEAM_PARTNER[humanColor]]}</b> (Diagonal Ally)
              </span>
            </div>
          )}

          <div className="setup-dice-bar">
            <button
              type="button"
              className="dice-arrow-btn"
              onClick={() => cycleDice(-1)}
              aria-label="Previous dice design"
            >
              <ChevronLeft size={16} />
            </button>

            <button
              type="button"
              className="setup-dice-current"
              onClick={onOpenDiceStudio}
            >
              <span
                className="pod-dice-swatch"
                style={{ background: diceMeta.previewBg }}
              />
              <span>Die: {diceMeta.name}</span>
              <Sparkles size={13} className="c-gold" />
            </button>

            <button
              type="button"
              className="dice-arrow-btn"
              onClick={() => cycleDice(1)}
              aria-label="Next dice design"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>

        {/* 3. Select Players & AI Difficulty */}
        <div className="setup-box">
          <div className="setup-box-title">
            {mode === 'team' ? '2V2 TEAM BATTLE (4 PLAYERS)' : 'SELECT PLAYERS'}
          </div>

          {mode === 'team' ? (
            <div className="team-control-pills">
              {(
                [
                  { id: 'friends-vs-ai', label: 'You + Friend', sub: 'vs 2 AI' },
                  { id: 'all-human', label: '4 Friends', sub: 'All Manual' },
                  { id: 'solo', label: 'Solo + AI', sub: '1 Human' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className={`team-ctrl-btn ${
                    teamControl === opt.id ? 'is-active' : ''
                  }`}
                  onClick={() => setTeamControl(opt.id)}
                >
                  <strong>{opt.label}</strong>
                  <span>{opt.sub}</span>
                </button>
              ))}
            </div>
          ) : (
            <div className="setup-players-radios">
              {([2, 3, 4] as const).map((cnt) => {
                const active = playerCount === cnt;
                return (
                  <button
                    key={cnt}
                    type="button"
                    className={`player-radio-row ${active ? 'is-selected' : ''}`}
                    onClick={() => setPlayerCount(cnt)}
                  >
                    <span className="radio-circle">
                      {active && <Check size={13} strokeWidth={3} />}
                    </span>
                    <span>{cnt} PLAYERS</span>
                  </button>
                );
              })}
            </div>
          )}

          {!passAndPlay && !(mode === 'team' && teamControl === 'all-human') && (
            <div className="setup-ai-row">
              <span>AI Difficulty</span>
              <div className="ai-pills">
                {(['casual', 'tactical', 'grandmaster'] as const).map((diff) => (
                  <button
                    key={diff}
                    type="button"
                    className={`ai-pill ${aiDifficulty === diff ? 'is-active' : ''}`}
                    onClick={() => setAiDifficulty(diff)}
                  >
                    {diff === 'casual'
                      ? 'Casual'
                      : diff === 'tactical'
                        ? 'Smart'
                        : 'Master'}
                  </button>
                ))}
              </div>
            </div>
          )}

          <button
            type="button"
            className="setup-advanced-toggle"
            onClick={() => setShowAdvanced((s) => !s)}
          >
            <SlidersHorizontal size={13} />
            <span>{showAdvanced ? 'Hide House Rules' : 'House Rules'}</span>
          </button>

          {showAdvanced && (
            <div className="setup-advanced-grid">
              <label className="rule-toggle">
                <input
                  type="checkbox"
                  checked={customRules.safePairs}
                  onChange={(e) =>
                    setCustomRules((r) => ({
                      ...r,
                      safePairs: e.target.checked,
                    }))
                  }
                />
                <span>Safe Pair Shield</span>
              </label>
              <label className="rule-toggle">
                <input
                  type="checkbox"
                  checked={customRules.autoMoveSingle}
                  onChange={(e) =>
                    setCustomRules((r) => ({
                      ...r,
                      autoMoveSingle: e.target.checked,
                    }))
                  }
                />
                <span>Auto-Move Single</span>
              </label>
              <div className="rule-select-row">
                <span>Turn Timer</span>
                <select
                  value={customRules.turnTimerSeconds}
                  onChange={(e) =>
                    setCustomRules((r) => ({
                      ...r,
                      turnTimerSeconds: Number(e.target.value) as 0 | 15 | 30,
                    }))
                  }
                >
                  <option value={0}>Off</option>
                  <option value={15}>15s</option>
                  <option value={30}>30s</option>
                </select>
              </div>
            </div>
          )}
        </div>

        {/* Footer: Back Button + Play CTA */}
        <div className="setup-footer-row">
          <button
            type="button"
            className="setup-back-circle"
            onClick={onClose}
            aria-label="Back to Home"
          >
            <ArrowLeft size={20} />
          </button>

          <button
            type="button"
            className="setup-play-btn"
            onClick={handleLaunch}
          >
            <Play size={18} fill="currentColor" />
            <span>PLAY</span>
          </button>
        </div>
      </div>
    </div>
  );
};
