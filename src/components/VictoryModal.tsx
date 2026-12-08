import React from 'react';
import { Crown, Flame, RotateCcw, Settings2, Swords, Trophy } from 'lucide-react';
import { GameState } from '../game/types';

interface VictoryModalProps {
  isOpen: boolean;
  gameState: GameState;
  canContinue: boolean;
  onContinue: () => void;
  onRematch: () => void;
  onOpenLobby: () => void;
}

const RANK_BADGES = ['🥇', '🥈', '🥉', '4th'];

export const VictoryModal: React.FC<VictoryModalProps> = ({
  isOpen,
  gameState,
  canContinue,
  onContinue,
  onRematch,
  onOpenLobby,
}) => {
  if (!isOpen) return null;

  const sortedPlayers = [...gameState.players].sort((a, b) => {
    const ra = a.finishedRank ?? 99;
    const rb = b.finishedRank ?? 99;
    if (ra !== rb) return ra - rb;
    const ah = a.tokens.filter((t) => t.step === 56).length;
    const bh = b.tokens.filter((t) => t.step === 56).length;
    return bh - ah;
  });

  const champion = sortedPlayers[0];

  return (
    <div className="modal-backdrop">
      <div
        className="victory-modal glass-panel"
        role="dialog"
        aria-modal="true"
        aria-label="Match Victory Podium"
      >
        <div className="victory-hero">
          <div className="victory-crown-glow">
            <Trophy size={40} />
          </div>
          {gameState.winningTeam ? (
            <>
              <span className="victory-kicker">2v2 Team Battle Champions</span>
              <h2>Team {gameState.winningTeam} Reigns Supreme!</h2>
            </>
          ) : (
            <>
              <span className="victory-kicker">
                {gameState.phase === 'game_over'
                  ? 'Grand Match Complete'
                  : 'First Crown Claimed!'}
              </span>
              <h2>
                {champion.avatar} {champion.name} Wins!
              </h2>
            </>
          )}
        </div>

        <div className="podium-list">
          {sortedPlayers.map((p, idx) => {
            const rankIdx = (p.finishedRank ?? idx + 1) - 1;
            const homeCount = p.tokens.filter((t) => t.step === 56).length;
            return (
              <div
                key={p.color}
                className={`podium-row seat-${p.color} ${
                  rankIdx === 0 ? 'is-first' : ''
                }`}
              >
                <span className="podium-rank">
                  {RANK_BADGES[rankIdx] ?? `#${rankIdx + 1}`}
                </span>
                <span className="podium-avatar">{p.avatar}</span>
                <div className="podium-info">
                  <strong>{p.name}</strong>
                  <span>
                    {homeCount}/{gameState.rules.tokensToWin} Home •{' '}
                    {p.stats.stepsMoved} steps
                  </span>
                </div>
                <div className="podium-metrics">
                  <span title="Captures">
                    <Swords size={13} /> {p.stats.captures}
                  </span>
                  <span title="Sixes">
                    <Flame size={13} /> {p.stats.sixes}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        <div className="victory-actions">
          {canContinue && (
            <button
              type="button"
              className="btn-secondary"
              onClick={onContinue}
            >
              <Crown size={16} /> Continue for 2nd / 3rd
            </button>
          )}
          <button type="button" className="btn-primary" onClick={onRematch}>
            <RotateCcw size={16} /> Rematch
          </button>
          <button type="button" className="btn-ghost" onClick={onOpenLobby}>
            <Settings2 size={16} /> New Setup
          </button>
        </div>
      </div>
    </div>
  );
};
