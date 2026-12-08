import React from 'react';
import {
  BookOpen,
  Bot,
  Coins,
  Crown,
  Dices,
  Flame,
  Gem,
  Gift,
  Home,
  Maximize2,
  Minimize2,
  Play,
  Shield,
  Sparkles,
  Swords,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { BoardThemeId, EconomyState, GameMode, LifetimeStats } from '../game/types';
import { AdvancedBackdrop2D } from './AdvancedBackdrop2D';
import { Intro2DShowcase } from './Intro2DShowcase';

const SpinWheelLogo: React.FC<{ size?: number }> = ({ size = 24 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 48 48"
    className="spin-wheel-logo"
    aria-hidden="true"
  >
    <g className="spin-wheel-rotor">
      <circle cx="24" cy="24" r="21" fill="#facc15" />
      <path d="M24,24 L24,5 A19,19 0 0,1 40.45,14.5 Z" fill="#ef4444" />
      <path d="M24,24 L40.45,14.5 A19,19 0 0,1 40.45,33.5 Z" fill="#3b82f6" />
      <path d="M24,24 L40.45,33.5 A19,19 0 0,1 24,43 Z" fill="#10b981" />
      <path d="M24,24 L24,43 A19,19 0 0,1 7.55,33.5 Z" fill="#f59e0b" />
      <path d="M24,24 L7.55,33.5 A19,19 0 0,1 7.55,14.5 Z" fill="#8b5cf6" />
      <path d="M24,24 L7.55,14.5 A19,19 0 0,1 24,5 Z" fill="#06b6d4" />
      <circle cx="24" cy="24" r="19" fill="none" stroke="#fef08a" strokeWidth="2.4" />
      <circle cx="24" cy="24" r="5.5" fill="#0f172a" stroke="#fef08a" strokeWidth="2" />
    </g>
    <polygon points="24,10 20,2 28,2" fill="#fde047" stroke="#0f172a" strokeWidth="1" />
  </svg>
);

interface IntroScreenProps {
  lifetimeStats: LifetimeStats;
  economy: EconomyState;
  soundEnabled: boolean;
  isFullscreen: boolean;
  boardTheme: BoardThemeId;
  hasDailyReady: boolean;
  onToggleSound: () => void;
  onToggleFullscreen: () => void;
  onSelectMode: (mode: GameMode, passAndPlay: boolean) => void;
  onQuickPlay: () => void;
  onOpenDiceStudio: () => void;
  onOpenRules: () => void;
  onOpenSpinWheel: () => void;
  onOpenDailyBonus: () => void;
}

export const IntroScreen: React.FC<IntroScreenProps> = ({
  lifetimeStats,
  economy,
  soundEnabled,
  isFullscreen,
  boardTheme,
  hasDailyReady,
  onToggleSound,
  onToggleFullscreen,
  onSelectMode,
  onQuickPlay,
  onOpenDiceStudio,
  onOpenRules,
  onOpenSpinWheel,
  onOpenDailyBonus,
}) => {
  const playerLevel = 1 + Math.floor(lifetimeStats.humanWins / 2);

  return (
    <div className="velora-hub">
      <AdvancedBackdrop2D variant="hub" themeId={boardTheme} />
      <Intro2DShowcase />
      <div className="hub-backdrop-scrim" aria-hidden="true" />

      {/* Top Status Bar (Profile, Gems/Coins, Fullscreen, Sound) */}
      <header className="hub-topbar">
        <div className="hub-profile-pill">
          <div className="hub-avatar">👑</div>
          <div className="hub-profile-info">
            <span className="hub-player-name">Kush / Player</span>
            <span className="hub-level-tag">Lv.{playerLevel} Monarch</span>
          </div>
        </div>

        <div className="hub-currencies">
          <div className="currency-pill" title="Gems">
            <Gem size={14} className="c-cyan" />
            <span>{economy.gems.toLocaleString()}</span>
          </div>
          <div className="currency-pill" title="Coins">
            <Coins size={14} className="c-gold" />
            <span>{economy.coins.toLocaleString()}</span>
          </div>
          <button
            type="button"
            className="hub-icon-btn"
            onClick={onOpenRules}
            title="Rules & Career Stats"
            aria-label="Rules and Stats"
          >
            <BookOpen size={15} />
          </button>
          <button
            type="button"
            className="hub-icon-btn"
            onClick={onToggleFullscreen}
            title={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
            aria-label="Toggle Fullscreen"
          >
            {isFullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
          </button>
          <button
            type="button"
            className="hub-icon-btn"
            onClick={onToggleSound}
            title={soundEnabled ? 'Mute Audio & Music' : 'Enable Audio & Music'}
            aria-label="Toggle Sound"
          >
            {soundEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
          </button>
        </div>
      </header>

      {/* Center Hero: Emblem + Open Window for 3D King Mascot, Coins & Board + Side Spin/Daily Badges */}
      <section className="hub-hero-stage">
        <div className="hub-brand-crest">
          <div className="hub-crown-badge">
            <Crown size={18} />
            <span>LUDO VELORA</span>
          </div>
          <span className="hub-credit-tag">Made by Kush Radadiya</span>
        </div>

        <div className="hub-3d-viewport-window">
          <button
            type="button"
            className="hub-side-reward left-reward"
            onClick={onOpenDailyBonus}
          >
            <Gift size={18} className="c-gold" />
            <span>DAILY</span>
            {hasDailyReady && <i className="reward-dot" />}
          </button>

          <button
            type="button"
            className="hub-side-reward right-reward"
            onClick={onOpenSpinWheel}
          >
            <SpinWheelLogo size={25} />
            <span>SPIN</span>
            {economy.freeSpins > 0 && <i className="reward-dot" />}
          </button>
        </div>
      </section>

      {/* Mode Selection Cards (Ludo King Layout) */}
      <section className="hub-modes-panel">
        <div className="hub-modes-top3">
          <button
            type="button"
            className="hub-mode-tile tile-rush"
            onClick={() => onSelectMode('rush', false)}
          >
            <span className="tile-ribbon">FAST</span>
            <div className="tile-icon-orb">
              <Flame size={22} />
            </div>
            <strong>QUICK RUSH</strong>
            <span>2 Tokens • 15s</span>
          </button>

          <button
            type="button"
            className="hub-mode-tile tile-team"
            onClick={() => onSelectMode('team', false)}
          >
            <span className="tile-ribbon gold">2V2</span>
            <div className="tile-icon-orb">
              <Shield size={22} />
            </div>
            <strong>TEAM UP</strong>
            <span>2v2 Battle</span>
          </button>

          <button
            type="button"
            className="hub-mode-tile tile-master"
            onClick={() => onSelectMode('master', false)}
          >
            <span className="tile-ribbon rose">PRO</span>
            <div className="tile-icon-orb">
              <Swords size={22} />
            </div>
            <strong>CUTTHROAT</strong>
            <span>Hit to Unlock</span>
          </button>
        </div>

        <div className="hub-modes-bottom2">
          <button
            type="button"
            className="hub-hero-btn btn-computer"
            onClick={() => onSelectMode('classic', false)}
          >
            <div className="hero-btn-icon">
              <Bot size={26} />
            </div>
            <div className="hero-btn-copy">
              <strong>VS COMPUTER</strong>
              <span>Solo vs Smart AI</span>
            </div>
          </button>

          <button
            type="button"
            className="hub-hero-btn btn-passplay"
            onClick={() => onSelectMode('classic', true)}
          >
            <div className="hero-btn-icon">
              <Users size={26} />
            </div>
            <div className="hero-btn-copy">
              <strong>PASS N PLAY</strong>
              <span>Local Friends</span>
            </div>
          </button>
        </div>
      </section>

      {/* Bottom 5-Tab Navigation Dock */}
      <nav className="hub-bottom-dock" aria-label="Primary Navigation">
        <button type="button" className="dock-tab is-active">
          <Home size={18} />
          <span>HOME</span>
        </button>
        <button type="button" className="dock-tab" onClick={onOpenDiceStudio}>
          <Dices size={18} />
          <span>DICE</span>
        </button>
        <button type="button" className="dock-tab" onClick={onOpenSpinWheel}>
          <SpinWheelLogo size={19} />
          <span>WHEEL</span>
        </button>
        <button type="button" className="dock-tab" onClick={onOpenRules}>
          <Sparkles size={18} />
          <span>STATS</span>
        </button>
        <button type="button" className="dock-tab dock-play" onClick={onQuickPlay}>
          <Play size={18} fill="currentColor" />
          <span>PLAY</span>
        </button>
      </nav>
    </div>
  );
};
