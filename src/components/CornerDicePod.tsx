import React from 'react';
import { Crown } from 'lucide-react';
import { getBoardTheme } from '../game/themes';
import { BoardThemeId, PlayerState } from '../game/types';
import { Dice3D } from './Dice3D';

interface CornerDicePodProps {
  player?: PlayerState;
  side: 'left' | 'right';
  isActive: boolean;
  canHumanRoll: boolean;
  isRolling: boolean;
  diceValue: number | null;
  statusHint: string | null;
  teamMode: boolean;
  humanTeam: 'A' | 'B' | null;
  themeId: BoardThemeId;
  timerPct: number | null;
  emote: string | null;
  onRoll: () => void;
  onOpenDiceStudio: () => void;
}

export const CornerDicePod: React.FC<CornerDicePodProps> = ({
  player,
  side,
  isActive,
  canHumanRoll,
  isRolling,
  diceValue,
  teamMode,
  humanTeam,
  themeId,
  timerPct,
  emote,
  onRoll,
  onOpenDiceStudio,
}) => {
  if (!player) {
    return <div className={`lk-corner-dock lk-empty side-${side}`} />;
  }

  const theme = getBoardTheme(themeId);
  const colorSet = theme.colors[player.color];
  const isAlly =
    teamMode &&
    humanTeam !== null &&
    player.team === humanTeam &&
    player.name !== 'You' &&
    player.name !== 'Player 1';

  return (
    <div
      className={`lk-corner-dock side-${side} pod-${player.color} ${
        isActive ? 'is-active-dock' : ''
      } ${isAlly ? 'is-ally-dock' : ''}`}
      style={
        {
          '--pod-accent': colorSet.main,
          '--pod-light': colorSet.light,
          '--pod-dark': colorSet.dark,
          '--pod-glow': colorSet.glow,
        } as React.CSSProperties
      }
    >
      {emote && <div className="corner-emote-bubble">{emote}</div>}

      {/* Outer Token Pin / Avatar Emblem */}
      <button
        type="button"
        className="lk-token-badge"
        onClick={onOpenDiceStudio}
        title={`${player.name} — Tap to customize dice`}
      >
        <span className="lk-pin-drop">
          <span className="lk-pin-inner">{player.avatar}</span>
        </span>
        {teamMode && (
          <span className={`lk-team-chip team-${player.team}`}>
            {isAlly ? 'ALLY' : `T${player.team}`}
          </span>
        )}
        {player.finishedRank && (
          <span className="lk-rank-chip">
            <Crown size={9} /> #{player.finishedRank}
          </span>
        )}
      </button>

      {/* Inner Square Dice Box (Ludo King style) */}
      <div
        className={`lk-dice-box ${isActive ? 'is-active-box' : ''} ${
          canHumanRoll ? 'is-roll-ready' : ''
        }`}
        onClick={canHumanRoll ? onRoll : undefined}
        role={canHumanRoll ? 'button' : undefined}
        tabIndex={canHumanRoll ? 0 : undefined}
        aria-label={
          canHumanRoll
            ? `Roll ${player.name}'s dice`
            : `${player.name}'s dice box`
        }
      >
        {isActive ? (
          <Dice3D
            value={diceValue}
            design={player.diceDesign}
            rolling={isRolling}
            size={44}
            playerColor={player.color}
            disabled={!canHumanRoll}
            onClick={canHumanRoll ? onRoll : undefined}
          />
        ) : (
          <div className="lk-resting-dice">
            <Dice3D
              value={6}
              design={player.diceDesign}
              rolling={false}
              size={34}
              playerColor={player.color}
              disabled={true}
            />
          </div>
        )}

        {isActive && timerPct !== null && (
          <div className="lk-box-timer">
            <div
              className="lk-box-timer-fill"
              style={{ width: `${Math.max(0, Math.min(100, timerPct))}%` }}
            />
          </div>
        )}
      </div>

      {/* Animated Pointer Arrow toward Active Rollable Dice (just like Ludo King) */}
      {canHumanRoll && (
        <span
          className={`lk-turn-arrow arrow-${side}`}
          aria-hidden="true"
        />
      )}
    </div>
  );
};
