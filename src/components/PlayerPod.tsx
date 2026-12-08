import React from 'react';
import { Bot, Crown, Flame, ShieldCheck, Swords, User } from 'lucide-react';
import { getBoardTheme, getDiceMeta } from '../game/themes';
import { BoardThemeId, PlayerState } from '../game/types';

interface PlayerPodProps {
  player: PlayerState;
  isActive: boolean;
  tokensToWin: number;
  teamMode: boolean;
  themeId: BoardThemeId;
  timerPct: number | null;
  emote: string | null;
  onOpenDiceStudio: () => void;
}

export const PlayerPod: React.FC<PlayerPodProps> = ({
  player,
  isActive,
  tokensToWin,
  teamMode,
  themeId,
  timerPct,
  emote,
  onOpenDiceStudio,
}) => {
  const theme = getBoardTheme(themeId);
  const colorSet = theme.colors[player.color];
  const diceMeta = getDiceMeta(player.diceDesign);
  const homeCount = player.tokens.filter((t) => t.step === 56).length;

  return (
    <div
      className={`player-pod glass-panel pod-${player.color} ${
        isActive ? 'is-active-pod' : ''
      } ${player.finishedRank ? 'is-finished-pod' : ''}`}
      style={
        {
          '--pod-accent': colorSet.main,
          '--pod-glow': colorSet.glow,
        } as React.CSSProperties
      }
    >
      {emote && <div className="pod-emote-bubble">{emote}</div>}

      <div className="pod-header">
        <div className="pod-avatar-wrap">
          <span className="pod-avatar">{player.avatar}</span>
          <span className="pod-type-badge" title={player.type === 'ai' ? `AI (${player.aiDifficulty})` : 'Human Player'}>
            {player.type === 'ai' ? <Bot size={11} /> : <User size={11} />}
          </span>
        </div>

        <div className="pod-identity">
          <div className="pod-name-row">
            <span className="pod-name">{player.name}</span>
            {teamMode && (
              <span className={`team-chip team-${player.team}`}>
                Team {player.team}
              </span>
            )}
          </div>

          <div className="pod-meta-row">
            <button
              type="button"
              className="pod-dice-pill"
              onClick={onOpenDiceStudio}
              title="Change this player's dice design"
            >
              <span
                className="pod-dice-swatch"
                style={{ background: diceMeta.previewBg }}
              />
              <span>{diceMeta.name}</span>
            </button>
          </div>
        </div>

        {player.finishedRank && (
          <div className="pod-rank-medal">
            <Crown size={14} /> #{player.finishedRank}
          </div>
        )}
      </div>

      {/* Token Progress Pips & Combat Stats */}
      <div className="pod-footer">
        <div className="pod-home-pips" title={`${homeCount}/${tokensToWin} tokens home`}>
          {Array.from({ length: tokensToWin }).map((_, i) => (
            <span
              key={i}
              className={`home-pip ${i < homeCount ? 'is-filled' : ''}`}
            />
          ))}
          <span className="home-pip-label">
            {homeCount}/{tokensToWin}
          </span>
        </div>

        <div className="pod-mini-stats">
          <span title="Captures">
            <Swords size={12} /> {player.stats.captures}
          </span>
          <span title="Sixes rolled">
            <Flame size={12} /> {player.stats.sixes}
          </span>
          <span title="Safe zone saves">
            <ShieldCheck size={12} /> {player.stats.safeSaves}
          </span>
        </div>
      </div>

      {/* Active Turn Timer Bar */}
      {isActive && timerPct !== null && (
        <div className="pod-timer-track">
          <div
            className="pod-timer-fill"
            style={{ width: `${Math.max(0, Math.min(100, timerPct))}%` }}
          />
        </div>
      )}
    </div>
  );
};
