import React, { useMemo, useState } from 'react';
import { Crown, Lock, Shield, Star } from 'lucide-react';
import {
  coordKey,
  getTokenCoord,
  getTrackIndex,
  GridCoord,
  HOME_COLUMNS,
  MAIN_TRACK,
  STAR_TRACK_INDICES,
  START_OFFSET,
} from '../game/board';
import { getTeammate } from '../game/engine';
import { getBoardTheme } from '../game/themes';
import {
  BoardThemeId,
  GameState,
  LegalMove,
  PlayerColor,
  Token,
} from '../game/types';

interface LudoBoardProps {
  gameState: GameState;
  themeId: BoardThemeId;
  animatingTokenPos: { tokenId: string; coord: GridCoord } | null;
  captureFlashCoord: GridCoord | null;
  onSelectToken: (tokenId: string) => void;
}

const START_COLORS_BY_INDEX: Record<number, PlayerColor> = {
  0: 'red',
  13: 'green',
  26: 'yellow',
  39: 'blue',
};

const START_ARROW_ROTATION: Record<PlayerColor, number> = {
  red: 0, // pointing right
  green: 90, // pointing down
  yellow: 180, // pointing left
  blue: 270, // pointing up
};

export const LudoBoard: React.FC<LudoBoardProps> = ({
  gameState,
  themeId,
  animatingTokenPos,
  captureFlashCoord,
  onSelectToken,
}) => {
  const [hoveredTokenId, setHoveredTokenId] = useState<string | null>(null);
  const theme = getBoardTheme(themeId);
  const activePlayer = gameState.players[gameState.activePlayerIndex];

  const legalMoveMap = useMemo(() => {
    const map = new Map<string, LegalMove>();
    for (const m of gameState.legalMoves) {
      map.set(m.tokenId, m);
    }
    return map;
  }, [gameState.legalMoves]);

  const hoveredMove = hoveredTokenId ? legalMoveMap.get(hoveredTokenId) : null;
  const previewCoord = useMemo(() => {
    if (!hoveredMove) return null;
    const owner = gameState.players.find(
      (p) => p.color === hoveredMove.tokenColor
    );
    const token = owner?.tokens.find((t) => t.id === hoveredMove.tokenId);
    if (!token) return null;
    return getTokenCoord(token.color, token.index, hoveredMove.toStep);
  }, [hoveredMove, gameState.players]);

  // Flatten all tokens and group by board cell key for smart clustering
  const clusteredTokens = useMemo(() => {
    const groups = new Map<string, Token[]>();
    const allTokens: Token[] = [];
    for (const p of gameState.players) {
      for (const t of p.tokens) {
        allTokens.push(t);
        if (animatingTokenPos?.tokenId === t.id) continue;
        const key =
          t.step === -1 ? `yard-${t.color}-${t.index}` : coordKey(t.color, t.step);
        const arr = groups.get(key) ?? [];
        arr.push(t);
        groups.set(key, arr);
      }
    }

    return allTokens.map((t) => {
      if (animatingTokenPos?.tokenId === t.id) {
        return {
          token: t,
          coord: animatingTokenPos.coord,
          scale: 1.08,
          offsetX: 0,
          offsetY: 0,
          stackCount: 1,
          isAnimating: true,
        };
      }

      const key =
        t.step === -1 ? `yard-${t.color}-${t.index}` : coordKey(t.color, t.step);
      const group = groups.get(key) ?? [t];
      const baseCoord = getTokenCoord(t.color, t.index, t.step);
      const count = group.length;
      const posInGroup = group.findIndex((x) => x.id === t.id);

      let offsetX = 0;
      let offsetY = 0;
      let scale = 1;

      if (t.step === 56) {
        // Fan neatly inside the home triangle
        const idx = t.index;
        const spread = (idx - 1.5) * 0.24;
        if (t.color === 'red' || t.color === 'yellow') {
          offsetY = spread;
        } else {
          offsetX = spread;
        }
        scale = 0.72;
      } else if (count === 2) {
        offsetX = posInGroup === 0 ? -0.18 : 0.18;
        scale = 0.8;
      } else if (count === 3) {
        const offsets = [
          [-0.18, -0.14],
          [0.18, -0.14],
          [0, 0.18],
        ];
        offsetX = offsets[posInGroup][0];
        offsetY = offsets[posInGroup][1];
        scale = 0.72;
      } else if (count >= 4) {
        const angle = (posInGroup / count) * Math.PI * 2;
        offsetX = Math.cos(angle) * 0.2;
        offsetY = Math.sin(angle) * 0.2;
        scale = 0.64;
      }

      return {
        token: t,
        coord: baseCoord,
        scale,
        offsetX,
        offsetY,
        stackCount: count,
        isAnimating: false,
      };
    });
  }, [gameState.players, animatingTokenPos]);

  const playerMap = useMemo(() => {
    const map = new Map<PlayerColor, (typeof gameState.players)[number]>();
    for (const p of gameState.players) map.set(p.color, p);
    return map;
  }, [gameState.players]);

  const isHumanTurn =
    activePlayer?.type === 'human' && gameState.phase === 'selecting_move';

  const canHumanClickToken = (token: Token, legalMove: LegalMove | undefined) => {
    if (!isHumanTurn || !legalMove || !activePlayer) return false;
    if (token.color !== legalMove.tokenColor) return false;
    if (token.color === activePlayer.color) return true;
    return (
      gameState.rules.mode === 'team' && activePlayer.finishedRank !== null
    );
  };

  const renderYard = (
    color: PlayerColor,
    gridRow: string,
    gridCol: string
  ) => {
    const player = playerMap.get(color);
    const isActive = activePlayer?.color === color;
    const isLockedMaster =
      gameState.rules.requireCaptureForHome &&
      player &&
      player.stats.captures === 0 &&
      !(
        gameState.rules.mode === 'team' &&
        (getTeammate(gameState, player)?.stats.captures ?? 0) > 0
      );

    return (
      <div
        key={`yard-${color}`}
        className={`board-yard yard-${color} ${isActive ? 'is-active-yard' : ''} ${
          !player ? 'is-empty-yard' : ''
        }`}
        style={{
          gridRow,
          gridColumn: gridCol,
          '--yard-main': theme.colors[color].main,
          '--yard-light': theme.colors[color].light,
          '--yard-dark': theme.colors[color].dark,
          '--yard-glow': theme.colors[color].glow,
        } as React.CSSProperties}
      >
        <div className="yard-inner-plate">
          {[0, 1, 2, 3].map((slot) => (
            <div key={slot} className="yard-slot-ring" />
          ))}
        </div>

        {player && (
          <div className="yard-label-pill">
            <span>{player.avatar}</span>
            <span className="yard-player-name">{player.name}</span>
            {gameState.rules.mode === 'team' && (
              <span className={`yard-team-tag team-${player.team}`}>
                TEAM {player.team}
              </span>
            )}
          </div>
        )}

        {isLockedMaster && (
          <div
            className="yard-lock-badge"
            title="Master Rule: Capture 1 opponent to unlock your Home Stretch"
          >
            <Lock size={11} /> Home Locked
          </div>
        )}

        {player?.finishedRank && (
          <div className="yard-finished-overlay">
            <Crown size={26} />
            <span>#{player.finishedRank}</span>
          </div>
        )}
      </div>
    );
  };

  return (
    <div
      className="ludo-board-frame"
      style={
        {
          '--c-red': theme.colors.red.main,
          '--c-green': theme.colors.green.main,
          '--c-yellow': theme.colors.yellow.main,
          '--c-blue': theme.colors.blue.main,
        } as React.CSSProperties
      }
    >
      <div className="ludo-grid">
        {/* 4 Corner Yards */}
        {renderYard('red', '1 / 7', '1 / 7')}
        {renderYard('green', '1 / 7', '10 / 16')}
        {renderYard('yellow', '10 / 16', '10 / 16')}
        {renderYard('blue', '10 / 16', '1 / 7')}

        {/* 52 Main Track Cells */}
        {MAIN_TRACK.map((coord, trackIdx) => {
          const startColor = START_COLORS_BY_INDEX[trackIdx];
          const isStar = STAR_TRACK_INDICES.has(trackIdx);
          const isSafe = Boolean(startColor || isStar);

          return (
            <div
              key={`track-${trackIdx}`}
              className={`board-cell ${isSafe ? 'is-safe-cell' : ''} ${
                startColor ? `is-start-cell start-${startColor}` : ''
              }`}
              style={{
                gridRow: coord.row + 1,
                gridColumn: coord.col + 1,
                ...(startColor
                  ? ({
                      '--cell-accent': theme.colors[startColor].main,
                      '--cell-glow': theme.colors[startColor].glow,
                    } as React.CSSProperties)
                  : {}),
              }}
            >
              {startColor && (
                <span
                  className="start-arrow"
                  style={{
                    transform: `rotate(${START_ARROW_ROTATION[startColor]}deg)`,
                  }}
                >
                  ➜
                </span>
              )}
              {isStar && <Star size={14} className="star-icon" strokeWidth={2.4} />}
            </div>
          );
        })}

        {/* 4 x 5 Home Columns */}
        {(['red', 'green', 'yellow', 'blue'] as PlayerColor[]).map((color) =>
          HOME_COLUMNS[color].map((coord, idx) => (
            <div
              key={`homecol-${color}-${idx}`}
              className={`board-cell home-col-cell home-${color}`}
              style={{
                gridRow: coord.row + 1,
                gridColumn: coord.col + 1,
                '--cell-accent': theme.colors[color].main,
                '--cell-light': theme.colors[color].light,
              } as React.CSSProperties}
            >
              {idx === 4 && <span className="home-entry-dot" />}
            </div>
          ))
        )}

        {/* Center 3x3 Home Crown Triangle */}
        <div
          className="board-center-home"
          style={{ gridRow: '7 / 10', gridColumn: '7 / 10' }}
        >
          <svg viewBox="0 0 100 100" className="center-triangles-svg">
            {/* Red (Left) */}
            <polygon points="0,0 50,50 0,100" fill={theme.colors.red.main} />
            {/* Green (Top) */}
            <polygon points="0,0 100,0 50,50" fill={theme.colors.green.main} />
            {/* Yellow (Right) */}
            <polygon points="100,0 100,100 50,50" fill={theme.colors.yellow.main} />
            {/* Blue (Bottom) */}
            <polygon points="0,100 100,100 50,50" fill={theme.colors.blue.main} />
            {/* Crisp diagonal dividers */}
            <line x1="0" y1="0" x2="100" y2="100" stroke="rgba(255,255,255,0.45)" strokeWidth="1.8" />
            <line x1="100" y1="0" x2="0" y2="100" stroke="rgba(255,255,255,0.45)" strokeWidth="1.8" />
          </svg>
          <div className="center-crown-medallion">
            <Crown size={18} />
          </div>
        </div>

        {/* Safe Pair Shield Badges (when safePairs enabled and 2+ same-color on normal track) */}
        {gameState.rules.safePairs &&
          (() => {
            const pairPositions: { key: string; coord: GridCoord; color: PlayerColor }[] = [];
            for (const p of gameState.players) {
              const counts = new Map<number, number>();
              for (const t of p.tokens) {
                const idx = getTrackIndex(t.color, t.step);
                if (idx !== null && !START_OFFSET && idx >= 0) {
                  // no-op
                }
                if (idx !== null) {
                  counts.set(idx, (counts.get(idx) ?? 0) + 1);
                }
              }
              counts.forEach((cnt, idx) => {
                if (cnt >= 2) {
                  pairPositions.push({
                    key: `shield-${p.color}-${idx}`,
                    coord: MAIN_TRACK[idx],
                    color: p.color,
                  });
                }
              });
            }
            return pairPositions.map((sp) => (
              <div
                key={sp.key}
                className="pair-shield-badge"
                style={{
                  left: `${((sp.coord.col + 0.8) / 15) * 100}%`,
                  top: `${((sp.coord.row + 0.18) / 15) * 100}%`,
                  color: theme.colors[sp.color].main,
                }}
                title="Safe Pair Shield active"
              >
                <Shield size={10} fill="currentColor" />
              </div>
            ));
          })()}

        {/* Destination Preview Ghost */}
        {previewCoord && hoveredMove && (
          <div
            className={`move-preview-ring ${
              hoveredMove.captures.length > 0
                ? 'is-capture-target'
                : hoveredMove.isHomeFinish
                  ? 'is-home-target'
                  : ''
            }`}
            style={{
              left: `${((previewCoord.col + 0.5) / 15) * 100}%`,
              top: `${((previewCoord.row + 0.5) / 15) * 100}%`,
            }}
          >
            {hoveredMove.captures.length > 0 && (
              <span className="target-tag">HIT!</span>
            )}
            {hoveredMove.isHomeFinish && (
              <span className="target-tag">CROWN</span>
            )}
          </div>
        )}

        {/* Capture Impact Burst */}
        {captureFlashCoord && (
          <div
            className="capture-burst-ring"
            style={{
              left: `${((captureFlashCoord.col + 0.5) / 15) * 100}%`,
              top: `${((captureFlashCoord.row + 0.5) / 15) * 100}%`,
            }}
          />
        )}

        {/* Animated Token Layer */}
        <div className="token-layer">
          {clusteredTokens.map(
            ({ token, coord, scale, offsetX, offsetY, isAnimating }) => {
              const legalMove = legalMoveMap.get(token.id);
              const isMovable = canHumanClickToken(token, legalMove);
              const colorMeta = theme.colors[token.color];
              const leftPct = ((coord.col + 0.5 + offsetX) / 15) * 100;
              const topPct = ((coord.row + 0.5 + offsetY) / 15) * 100;

              return (
                <button
                  key={token.id}
                  type="button"
                  disabled={!isMovable}
                  onClick={() => isMovable && onSelectToken(token.id)}
                  onMouseEnter={() => isMovable && setHoveredTokenId(token.id)}
                  onMouseLeave={() => setHoveredTokenId(null)}
                  aria-label={`${token.color} token ${token.index + 1}`}
                  className={`ludo-token token-${token.color} ${
                    isMovable ? 'is-movable' : ''
                  } ${isAnimating ? 'is-hopping' : ''} ${
                    legalMove?.captures.length ? 'can-capture' : ''
                  }`}
                  style={
                    {
                      left: `${leftPct}%`,
                      top: `${topPct}%`,
                      '--token-scale': scale,
                      '--t-main': colorMeta.main,
                      '--t-light': colorMeta.light,
                      '--t-dark': colorMeta.dark,
                      '--t-glow': colorMeta.glow,
                      zIndex: isAnimating ? 45 : isMovable ? 35 : token.step === 56 ? 15 : 22,
                    } as React.CSSProperties
                  }
                >
                  <span className="token-halo" />
                  <span className="token-body">
                    <span className="token-cap" />
                  </span>
                </button>
              );
            }
          )}
        </div>
      </div>
    </div>
  );
};
