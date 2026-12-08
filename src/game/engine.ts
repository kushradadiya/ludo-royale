import {
  getTrackIndex,
  isSafeTrackIndex,
  PLAYER_LABELS,
  PLAYER_ORDER,
} from './board';
import {
  AIDifficulty,
  DiceDesignId,
  GameEventLog,
  GameMode,
  GameRules,
  GameState,
  LegalMove,
  PlayerColor,
  PlayerState,
  SeatConfig,
  Token,
} from './types';

export const PRESET_RULES: Record<GameMode, GameRules> = {
  classic: {
    mode: 'classic',
    tokensToWin: 4,
    startDeployedCount: 0,
    requireCaptureForHome: false,
    tripleSixForfeit: false,
    safePairs: false,
    turnTimerSeconds: 0,
    autoMoveSingle: true,
  },
  rush: {
    mode: 'rush',
    tokensToWin: 2,
    startDeployedCount: 1,
    requireCaptureForHome: false,
    tripleSixForfeit: false,
    safePairs: false,
    turnTimerSeconds: 15,
    autoMoveSingle: true,
  },
  master: {
    mode: 'master',
    tokensToWin: 4,
    startDeployedCount: 0,
    requireCaptureForHome: true,
    tripleSixForfeit: false,
    safePairs: true,
    turnTimerSeconds: 0,
    autoMoveSingle: true,
  },
  team: {
    mode: 'team',
    tokensToWin: 4,
    startDeployedCount: 0,
    requireCaptureForHome: false,
    tripleSixForfeit: false,
    safePairs: false,
    turnTimerSeconds: 0,
    autoMoveSingle: true,
  },
};

export const AVATAR_OPTIONS = ['👑', '🦁', '🐉', '🦊', '🦅', '🐯', '⚔️', '💎'];

export function createDefaultSeats(mode: GameMode): SeatConfig[] {
  return [
    {
      color: 'red',
      name: 'You',
      avatar: '👑',
      type: 'human',
      aiDifficulty: 'tactical',
      diceDesign: 'royal-gold',
    },
    {
      color: 'green',
      name: mode === 'team' ? 'Viper Bot' : 'Aurelia AI',
      avatar: '🐉',
      type: 'ai',
      aiDifficulty: 'tactical',
      diceDesign: 'obsidian-neon',
    },
    {
      color: 'yellow',
      name: mode === 'team' ? 'Solar Ally' : 'Leonidas AI',
      avatar: '🦁',
      type: 'ai',
      aiDifficulty: 'tactical',
      diceDesign: 'ivory',
    },
    {
      color: 'blue',
      name: mode === 'team' ? 'Frost Bot' : 'Nova AI',
      avatar: '🦅',
      type: 'ai',
      aiDifficulty: 'tactical',
      diceDesign: 'crystal-sapphire',
    },
  ];
}

const AI_PROFILES: Record<PlayerColor, { name: string; avatar: string; diceDesign: DiceDesignId }> = {
  red: { name: 'Crimson AI', avatar: '🔥', diceDesign: 'dragon-rune' },
  green: { name: 'Emerald AI', avatar: '🐉', diceDesign: 'obsidian-neon' },
  yellow: { name: 'Solar AI', avatar: '🦁', diceDesign: 'ivory' },
  blue: { name: 'Frost AI', avatar: '🦅', diceDesign: 'crystal-sapphire' },
};

const OPPOSITE_CORNER: Record<PlayerColor, PlayerColor> = {
  red: 'yellow',
  yellow: 'red',
  green: 'blue',
  blue: 'green',
};

export function createSeatsForMatch(options: {
  mode: GameMode;
  humanColor: PlayerColor;
  playerCount: 2 | 3 | 4;
  passAndPlay: boolean;
  aiDifficulty: AIDifficulty;
  humanDice: DiceDesignId;
  humanName?: string;
  teamControl?: 'friends-vs-ai' | 'all-human' | 'solo';
}): SeatConfig[] {
  const {
    mode,
    humanColor,
    playerCount,
    passAndPlay,
    aiDifficulty,
    humanDice,
    humanName = 'You',
    teamControl = 'friends-vs-ai',
  } = options;

  const activeColors = new Set<PlayerColor>();
  if (mode === 'team' || playerCount === 4) {
    PLAYER_ORDER.forEach((c) => activeColors.add(c));
  } else if (playerCount === 2) {
    activeColors.add(humanColor);
    activeColors.add(OPPOSITE_CORNER[humanColor]);
  } else {
    const startIdx = PLAYER_ORDER.indexOf(humanColor);
    for (let i = 0; i < 3; i++) {
      activeColors.add(PLAYER_ORDER[(startIdx + i) % 4]);
    }
  }

  let humanCounter = 1;
  const partnerColor = OPPOSITE_CORNER[humanColor];

  return PLAYER_ORDER.map((color) => {
    const isActive = activeColors.has(color);
    if (!isActive) {
      return {
        color,
        name: AI_PROFILES[color].name,
        avatar: AI_PROFILES[color].avatar,
        type: 'off',
        aiDifficulty,
        diceDesign: AI_PROFILES[color].diceDesign,
      };
    }

    const isHuman =
      mode === 'team'
        ? teamControl === 'all-human' || passAndPlay
          ? true
          : teamControl === 'friends-vs-ai'
            ? color === humanColor || color === partnerColor
            : color === humanColor
        : passAndPlay
          ? true
          : color === humanColor;

    if (isHuman) {
      const label =
        color === humanColor
          ? humanName
          : mode === 'team' && teamControl === 'friends-vs-ai' && color === partnerColor
            ? 'Friend'
            : `Player ${++humanCounter}`;
      return {
        color,
        name: label,
        avatar:
          color === humanColor
            ? '👑'
            : color === partnerColor && mode === 'team'
              ? '🤝'
              : AVATAR_OPTIONS[humanCounter % AVATAR_OPTIONS.length],
        type: 'human',
        aiDifficulty,
        diceDesign: color === humanColor ? humanDice : AI_PROFILES[color].diceDesign,
      };
    }

    return {
      color,
      name: AI_PROFILES[color].name,
      avatar: AI_PROFILES[color].avatar,
      type: 'ai',
      aiDifficulty,
      diceDesign: AI_PROFILES[color].diceDesign,
    };
  });
}

function makeLog(
  color: PlayerColor,
  text: string,
  kind: GameEventLog['kind']
): GameEventLog {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: Date.now(),
    color,
    text,
    kind,
  };
}

export function createInitialState(
  seats: SeatConfig[],
  rules: GameRules
): GameState {
  const activeSeats = PLAYER_ORDER.map((c) => seats.find((s) => s.color === c)!)
    .filter((s) => s && s.type !== 'off');

  const players: PlayerState[] = activeSeats.map((seat) => {
    const tokens: Token[] = [0, 1, 2, 3].map((idx) => ({
      id: `${seat.color}-${idx}`,
      color: seat.color,
      index: idx,
      step: idx < rules.startDeployedCount ? 0 : -1,
    }));

    return {
      color: seat.color,
      name: seat.name.trim() || PLAYER_LABELS[seat.color],
      avatar: seat.avatar,
      type: seat.type === 'ai' ? 'ai' : 'human',
      aiDifficulty: seat.aiDifficulty,
      diceDesign: seat.diceDesign,
      team: seat.color === 'red' || seat.color === 'yellow' ? 'A' : 'B',
      tokens,
      finishedRank: null,
      stats: {
        rolls: 0,
        sixes: 0,
        captures: 0,
        capturedCount: 0,
        stepsMoved: 0,
        safeSaves: 0,
      },
    };
  });

  const starter = players[0];
  return {
    rules,
    players,
    activePlayerIndex: 0,
    phase: 'waiting_roll',
    diceValue: null,
    consecutiveSixes: 0,
    rollHistory: [],
    legalMoves: [],
    winners: [],
    winningTeam: null,
    turnCount: 1,
    logs: [
      makeLog(
        starter.color,
        `Match started (${rules.mode.toUpperCase()}) — ${starter.name} rolls first!`,
        'info'
      ),
    ],
    lastCaptureAt: null,
    lastBanner: null,
  };
}

export function getTeammate(
  state: GameState,
  player: PlayerState
): PlayerState | undefined {
  if (state.rules.mode !== 'team') return undefined;
  return state.players.find(
    (p) => p.team === player.team && p.color !== player.color
  );
}

/**
 * In 2v2 Team mode, if a player finished all their tokens, they control their
 * teammate's tokens on their turns.
 */
function getControlledPlayer(
  state: GameState,
  activePlayer: PlayerState
): PlayerState {
  if (state.rules.mode === 'team' && activePlayer.finishedRank !== null) {
    const ally = getTeammate(state, activePlayer);
    if (ally && ally.finishedRank === null) {
      return ally;
    }
  }
  return activePlayer;
}

function areAllies(
  state: GameState,
  a: PlayerColor,
  b: PlayerColor
): boolean {
  if (a === b) return true;
  if (state.rules.mode !== 'team') return false;
  const pa = state.players.find((p) => p.color === a);
  const pb = state.players.find((p) => p.color === b);
  return Boolean(pa && pb && pa.team === pb.team);
}

export function getLegalMoves(
  state: GameState,
  playerIndex: number,
  diceValue: number
): LegalMove[] {
  const activePlayer = state.players[playerIndex];
  if (!activePlayer) return [];
  const controlled = getControlledPlayer(state, activePlayer);
  if (controlled.finishedRank !== null) return [];

  const canEnterHome =
    !state.rules.requireCaptureForHome ||
    controlled.stats.captures > 0 ||
    (state.rules.mode === 'team' &&
      (getTeammate(state, controlled)?.stats.captures ?? 0) > 0);

  const moves: LegalMove[] = [];

  for (const token of controlled.tokens) {
    if (token.step === 56) continue;

    if (token.step === -1) {
      if (diceValue !== 6) continue;
      const trackIdx = getTrackIndex(token.color, 0);
      const captures = findCapturesAtTrack(state, token.color, trackIdx);
      moves.push({
        tokenId: token.id,
        tokenColor: token.color,
        fromStep: -1,
        toStep: 0,
        isDeploy: true,
        isHomeFinish: false,
        captures,
        landsOnSafe: true, // Start square is always safe
      });
      continue;
    }

    const toStep = token.step + diceValue;
    if (toStep > 56) continue;
    if (toStep > 50 && !canEnterHome) continue;

    const trackIdx = getTrackIndex(token.color, toStep);
    const landsOnSafe =
      toStep >= 51 || isSafeTrackIndex(trackIdx);
    const captures =
      trackIdx !== null && !landsOnSafe
        ? findCapturesAtTrack(state, token.color, trackIdx)
        : [];

    moves.push({
      tokenId: token.id,
      tokenColor: token.color,
      fromStep: token.step,
      toStep,
      isDeploy: false,
      isHomeFinish: toStep === 56,
      captures,
      landsOnSafe,
    });
  }

  return moves;
}

function findCapturesAtTrack(
  state: GameState,
  moverColor: PlayerColor,
  trackIdx: number | null
): { tokenId: string; color: PlayerColor; fromStep: number }[] {
  if (trackIdx === null || isSafeTrackIndex(trackIdx)) return [];

  const enemiesHere: { tokenId: string; color: PlayerColor; fromStep: number }[] = [];
  const countByColor: Partial<Record<PlayerColor, number>> = {};

  for (const p of state.players) {
    if (areAllies(state, moverColor, p.color)) continue;
    for (const t of p.tokens) {
      const idx = getTrackIndex(t.color, t.step);
      if (idx === trackIdx) {
        enemiesHere.push({ tokenId: t.id, color: t.color, fromStep: t.step });
        countByColor[t.color] = (countByColor[t.color] ?? 0) + 1;
      }
    }
  }

  if (!state.rules.safePairs) {
    return enemiesHere;
  }

  // Filter out colors that have >= 2 tokens stacked (Safe Pair shield)
  return enemiesHere.filter((e) => (countByColor[e.color] ?? 0) < 2);
}

function getNextActivePlayerIndex(
  state: GameState,
  fromIndex: number
): number {
  const total = state.players.length;
  for (let offset = 1; offset <= total; offset++) {
    const idx = (fromIndex + offset) % total;
    const candidate = state.players[idx];
    if (candidate.finishedRank === null) return idx;
    // In Team mode, finished player can still roll to assist unfinished teammate
    if (state.rules.mode === 'team') {
      const ally = getTeammate(state, candidate);
      if (ally && ally.finishedRank === null) return idx;
    }
  }
  return fromIndex;
}

/**
 * Rolls a fair 1-6 die, capping consecutive 6s at 2 so a 3rd consecutive 6 is
 * never shown (only 1-5 can appear after two 6s in a row).
 */
export function rollDiceValue(consecutiveSixes: number): number {
  if (consecutiveSixes >= 2) {
    return Math.floor(Math.random() * 5) + 1;
  }
  return Math.floor(Math.random() * 6) + 1;
}

export function resolveRoll(state: GameState, forcedValue?: number): GameState {
  if (state.phase === 'game_over') return state;

  const rawValue = forcedValue ?? rollDiceValue(state.consecutiveSixes);
  const value =
    state.consecutiveSixes >= 2 && rawValue === 6 ? 5 : rawValue;
  const activePlayer = state.players[state.activePlayerIndex];

  const updatedPlayers = state.players.map((p, idx) =>
    idx === state.activePlayerIndex
      ? {
          ...p,
          stats: {
            ...p.stats,
            rolls: p.stats.rolls + 1,
            sixes: p.stats.sixes + (value === 6 ? 1 : 0),
          },
        }
      : p
  );

  const nextRollHistory = [...state.rollHistory, value].slice(-4);

  const intermediateState: GameState = {
    ...state,
    players: updatedPlayers,
    diceValue: value,
    rollHistory: nextRollHistory,
  };

  const legalMoves = getLegalMoves(
    intermediateState,
    state.activePlayerIndex,
    value
  );

  if (legalMoves.length === 0) {
    const nextIdx = getNextActivePlayerIndex(
      intermediateState,
      state.activePlayerIndex
    );
    const logs = [
      makeLog(
        activePlayer.color,
        `${activePlayer.name} rolled ${value} — no valid moves.`,
        'roll'
      ),
      ...state.logs,
    ].slice(0, 40);

    return {
      ...intermediateState,
      activePlayerIndex: nextIdx,
      phase: 'waiting_roll',
      diceValue: null,
      consecutiveSixes: 0,
      rollHistory: [],
      legalMoves: [],
      turnCount: state.turnCount + 1,
      logs,
      lastBanner: null,
    };
  }

  const logs = [
    makeLog(
      activePlayer.color,
      `${activePlayer.name} rolled ${value}${value === 6 ? ' ★' : ''}`,
      'roll'
    ),
    ...state.logs,
  ].slice(0, 40);

  return {
    ...intermediateState,
    phase: 'selecting_move',
    consecutiveSixes:
      value === 6 ? state.consecutiveSixes + 1 : state.consecutiveSixes,
    legalMoves,
    logs,
    lastBanner:
      value === 6
        ? {
            id: `${Date.now()}-six`,
            text: `${activePlayer.name} rolled a 6! Bonus Roll Earned`,
            tone: 'gold',
          }
        : null,
  };
}

function countThreatsBehind(
  state: GameState,
  moverColor: PlayerColor,
  step: number
): number {
  if (step < 0 || step > 50) return 0;
  const trackIdx = getTrackIndex(moverColor, step);
  if (trackIdx === null || isSafeTrackIndex(trackIdx)) return 0;

  let threats = 0;
  for (const p of state.players) {
    if (areAllies(state, moverColor, p.color)) continue;
    for (const t of p.tokens) {
      if (t.step < 0 || t.step > 50) continue;
      const enemyIdx = getTrackIndex(t.color, t.step)!;
      const dist = (trackIdx - enemyIdx + 52) % 52;
      if (dist >= 1 && dist <= 6) threats++;
    }
  }
  return threats;
}

export function applyMove(state: GameState, tokenId: string): GameState {
  const move = state.legalMoves.find((m) => m.tokenId === tokenId);
  if (!move) return state;

  const activePlayer = state.players[state.activePlayerIndex];
  const controlled = getControlledPlayer(state, activePlayer);

  // Check if moving into a safe cell actually dodged a threat
  const wasThreatened =
    move.landsOnSafe &&
    move.fromStep >= 0 &&
    countThreatsBehind(state, move.tokenColor, move.fromStep) > 0;

  const capturedIds = new Set(move.captures.map((c) => c.tokenId));
  const captureCountsByVictim: Partial<Record<PlayerColor, number>> = {};
  for (const c of move.captures) {
    captureCountsByVictim[c.color] = (captureCountsByVictim[c.color] ?? 0) + 1;
  }

  let updatedPlayers = state.players.map((p) => {
    const isMoverOwner = p.color === controlled.color;
    const isActiveRoller = p.color === activePlayer.color;
    const victimLosses = captureCountsByVictim[p.color] ?? 0;

    const nextTokens = p.tokens.map((t) => {
      if (t.id === tokenId) {
        return { ...t, step: move.toStep };
      }
      if (capturedIds.has(t.id)) {
        return { ...t, step: -1 };
      }
      return t;
    });

    const stepDelta = isMoverOwner
      ? move.isDeploy
        ? 1
        : move.toStep - move.fromStep
      : 0;

    return {
      ...p,
      tokens: nextTokens,
      stats: {
        ...p.stats,
        captures:
          p.stats.captures + (isActiveRoller ? move.captures.length : 0),
        capturedCount: p.stats.capturedCount + victimLosses,
        stepsMoved: p.stats.stepsMoved + stepDelta,
        safeSaves: p.stats.safeSaves + (isMoverOwner && wasThreatened ? 1 : 0),
      },
    };
  });

  // Check if controlled player just finished required tokens
  let winners = [...state.winners];
  let justFinishedColor: PlayerColor | null = null;
  updatedPlayers = updatedPlayers.map((p) => {
    if (p.color === controlled.color && p.finishedRank === null) {
      const homeCount = p.tokens.filter((t) => t.step === 56).length;
      if (homeCount >= state.rules.tokensToWin) {
        const rank = winners.length + 1;
        winners.push(p.color);
        justFinishedColor = p.color;
        return { ...p, finishedRank: rank };
      }
    }
    return p;
  });

  const logs = [...state.logs];
  let banner = state.lastBanner;

  if (move.isDeploy) {
    logs.unshift(
      makeLog(activePlayer.color, `${activePlayer.name} deployed a token!`, 'deploy')
    );
  }
  if (move.captures.length > 0) {
    const victimNames = move.captures
      .map((c) => PLAYER_LABELS[c.color])
      .join(', ');
    logs.unshift(
      makeLog(
        activePlayer.color,
        `${activePlayer.name} captured ${victimNames}! Bonus roll!`,
        'capture'
      )
    );
    banner = {
      id: `${Date.now()}-cap`,
      text: `CAPTURED! ${activePlayer.name} gets a Bonus Roll!`,
      tone: 'danger',
    };
  }
  if (move.isHomeFinish) {
    logs.unshift(
      makeLog(
        activePlayer.color,
        `${controlled.name} reached Home Crown!`,
        'home'
      )
    );
    if (!move.captures.length) {
      banner = {
        id: `${Date.now()}-home`,
        text: `Home Crown! ${activePlayer.name} gets a Bonus Roll!`,
        tone: 'success',
      };
    }
  }
  if (justFinishedColor) {
    logs.unshift(
      makeLog(
        justFinishedColor,
        `🏆 ${controlled.name} finished in #${winners.length} place!`,
        'win'
      )
    );
    banner = {
      id: `${Date.now()}-win`,
      text: `🏆 ${controlled.name} claims #${winners.length} Place!`,
      tone: 'gold',
    };
  }

  // Determine if match is over
  let winningTeam: 'A' | 'B' | null = null;
  let isGameOver = false;

  if (state.rules.mode === 'team') {
    const teamADone = updatedPlayers
      .filter((p) => p.team === 'A')
      .every((p) => p.finishedRank !== null);
    const teamBDone = updatedPlayers
      .filter((p) => p.team === 'B')
      .every((p) => p.finishedRank !== null);
    if (teamADone || teamBDone) {
      winningTeam = teamADone ? 'A' : 'B';
      isGameOver = true;
    }
  } else {
    const remaining = updatedPlayers.filter((p) => p.finishedRank === null);
    if (remaining.length <= 1) {
      // Auto-assign last rank to remaining player
      if (remaining.length === 1) {
        const lastColor = remaining[0].color;
        winners.push(lastColor);
        updatedPlayers = updatedPlayers.map((p) =>
          p.color === lastColor ? { ...p, finishedRank: winners.length } : p
        );
      }
      isGameOver = true;
    }
  }

  if (isGameOver) {
    return {
      ...state,
      players: updatedPlayers,
      phase: 'game_over',
      diceValue: null,
      legalMoves: [],
      winners,
      winningTeam,
      logs: logs.slice(0, 40),
      lastCaptureAt: move.captures.length > 0 ? Date.now() : state.lastCaptureAt,
      lastBanner: banner,
    };
  }

  const rolledSix = state.diceValue === 6;
  const controlledJustFinishedAll = justFinishedColor !== null;
  const getsBonusRoll =
    !controlledJustFinishedAll &&
    (rolledSix || move.captures.length > 0 || move.isHomeFinish);

  const nextStateBase: GameState = {
    ...state,
    players: updatedPlayers,
    winners,
    lastCaptureAt: move.captures.length > 0 ? Date.now() : state.lastCaptureAt,
    logs: logs.slice(0, 40),
    lastBanner: banner,
  };

  if (getsBonusRoll) {
    return {
      ...nextStateBase,
      phase: 'waiting_roll',
      diceValue: null,
      legalMoves: [],
    };
  }

  const nextIdx = getNextActivePlayerIndex(
    nextStateBase,
    state.activePlayerIndex
  );

  return {
    ...nextStateBase,
    activePlayerIndex: nextIdx,
    phase: 'waiting_roll',
    diceValue: null,
    consecutiveSixes: 0,
    rollHistory: [],
    legalMoves: [],
    turnCount: state.turnCount + 1,
  };
}

function countTargetsAhead(
  state: GameState,
  moverColor: PlayerColor,
  step: number
): number {
  if (step < 0 || step > 50) return 0;
  const trackIdx = getTrackIndex(moverColor, step);
  if (trackIdx === null) return 0;

  let targets = 0;
  for (const p of state.players) {
    if (areAllies(state, moverColor, p.color)) continue;
    for (const t of p.tokens) {
      if (t.step < 0 || t.step > 50) continue;
      const enemyIdx = getTrackIndex(t.color, t.step)!;
      if (isSafeTrackIndex(enemyIdx)) continue;
      const dist = (enemyIdx - trackIdx + 52) % 52;
      if (dist >= 1 && dist <= 6) targets++;
    }
  }
  return targets;
}

/**
 * Evaluates a legal move for the AI with difficulty-aware heuristics.
 */
export function scoreMoveForAI(
  state: GameState,
  move: LegalMove,
  difficulty: AIDifficulty
): number {
  let score = 0;
  const owner = state.players.find((p) => p.color === move.tokenColor);
  const activeOnBoard =
    owner?.tokens.filter((t) => t.step >= 0 && t.step < 56).length ?? 0;

  // 1. Finishing a token
  if (move.isHomeFinish) {
    score += 170;
  }

  // 2. Capturing opponent(s) - huge priority, especially advanced tokens
  if (move.captures.length > 0) {
    const victimProgress = move.captures.reduce(
      (sum, c) => sum + Math.max(0, c.fromStep),
      0
    );
    score += 150 * move.captures.length + victimProgress * 1.5;
  }

  // 3. Entering safe home stretch (51..55)
  if (move.fromStep <= 50 && move.toStep >= 51 && !move.isHomeFinish) {
    score += 110;
  }

  // 4. Deploying from yard (higher urgency when fewer than 2 tokens on board)
  if (move.isDeploy) {
    score += activeOnBoard < 2 ? 115 : 80;
  }

  // 5. Threat escape vs walking into danger
  const currentThreat =
    move.fromStep >= 0
      ? countThreatsBehind(state, move.tokenColor, move.fromStep)
      : 0;
  const futureThreat =
    move.toStep <= 50 && !move.landsOnSafe
      ? countThreatsBehind(state, move.tokenColor, move.toStep)
      : 0;

  if (currentThreat > 0 && (move.landsOnSafe || futureThreat === 0)) {
    score += 80 * currentThreat;
  }

  if (futureThreat > 0 && !move.landsOnSafe) {
    score -= difficulty === 'grandmaster' ? 68 * futureThreat : 34 * futureThreat;
  }

  // 6. Landing on a Star / Start safe square
  if (move.landsOnSafe && move.toStep <= 50 && !move.isDeploy) {
    score += 62;
  }

  // 7. Ambush setup: landing 1..6 steps behind an exposed opponent
  if (difficulty !== 'casual' && move.toStep <= 50) {
    const targetsAhead = countTargetsAhead(state, move.tokenColor, move.toStep);
    score += targetsAhead * 22;
  }

  // 8. Moving off a safe square when unsafe ahead (slight penalty unless capturing)
  const wasSafe =
    move.fromStep >= 0 &&
    move.fromStep <= 50 &&
    isSafeTrackIndex(getTrackIndex(move.tokenColor, move.fromStep));
  if (wasSafe && !move.landsOnSafe && move.captures.length === 0) {
    score -= 22;
  }

  // 9. Safe Pairs bonus
  if (state.rules.safePairs && move.toStep <= 50) {
    const trackIdx = getTrackIndex(move.tokenColor, move.toStep);
    const hasAllyOnTarget = owner?.tokens.some(
      (t) =>
        t.id !== move.tokenId && getTrackIndex(t.color, t.step) === trackIdx
    );
    if (hasAllyOnTarget) score += 48;
  }

  // 10. General forward progress preference
  score += move.toStep * 0.65;

  // Noise for lower difficulties (keep casual competitive enough to still take captures/home)
  if (difficulty === 'casual') {
    score += (Math.random() - 0.5) * 75;
  } else if (difficulty === 'tactical') {
    score += (Math.random() - 0.5) * 14;
  }

  return score;
}

export function pickAIMove(
  state: GameState,
  difficulty: AIDifficulty
): LegalMove | null {
  if (state.legalMoves.length === 0) return null;
  if (state.legalMoves.length === 1) return state.legalMoves[0];

  let best = state.legalMoves[0];
  let bestScore = -Infinity;
  for (const m of state.legalMoves) {
    const s = scoreMoveForAI(state, m, difficulty);
    if (s > bestScore) {
      bestScore = s;
      best = m;
    }
  }
  return best;
}

/**
 * Checks if all legal moves sit on the exact same board position (so auto-move
 * can choose seamlessly without confusing the user).
 */
export function areLegalMovesEquivalent(
  state: GameState,
  moves: LegalMove[]
): boolean {
  if (moves.length <= 1) return moves.length === 1;
  const first = moves[0];
  const owner = state.players.find((p) => p.color === first.tokenColor);
  if (!owner) return false;
  return moves.every(
    (m) => m.tokenColor === first.tokenColor && m.fromStep === first.fromStep
  );
}
