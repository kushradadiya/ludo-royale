export type PlayerColor = 'red' | 'green' | 'yellow' | 'blue';

export type GameMode = 'classic' | 'rush' | 'master' | 'team';

export type AIDifficulty = 'casual' | 'tactical' | 'grandmaster';

export type SeatType = 'human' | 'ai' | 'off';

export type DiceDesignId =
  | 'ivory'
  | 'royal-gold'
  | 'obsidian-neon'
  | 'crystal-sapphire'
  | 'carved-wood'
  | 'dragon-rune'
  | 'bauhaus-matte'
  | 'holo-prism';

export type BoardThemeId =
  | 'royal-emerald'
  | 'heritage-wood'
  | 'cyber-arcade'
  | 'nordic-marble';

export interface GameRules {
  mode: GameMode;
  tokensToWin: number; // 4 in classic/master/team, 2 in rush
  startDeployedCount: number; // 0 normally, 1 in rush
  requireCaptureForHome: boolean; // true in master
  tripleSixForfeit: boolean; // true by default
  safePairs: boolean; // optional house rule: 2+ same-color tokens form a shield
  turnTimerSeconds: 0 | 15 | 30;
  autoMoveSingle: boolean;
}

export interface SeatConfig {
  color: PlayerColor;
  name: string;
  avatar: string;
  type: SeatType;
  aiDifficulty: AIDifficulty;
  diceDesign: DiceDesignId;
}

export interface Token {
  id: string; // e.g., "red-0"
  color: PlayerColor;
  index: number; // 0..3
  /**
   * -1 = in corner yard
   * 0..50 = steps along the 52-cell main track from this player's startOffset
   * 51..55 = colored home stretch (5 cells)
   * 56 = reached center home triangle
   */
  step: number;
}

export interface PlayerStats {
  rolls: number;
  sixes: number;
  captures: number;
  capturedCount: number;
  stepsMoved: number;
  safeSaves: number;
}

export interface PlayerState {
  color: PlayerColor;
  name: string;
  avatar: string;
  type: 'human' | 'ai';
  aiDifficulty: AIDifficulty;
  diceDesign: DiceDesignId;
  team: 'A' | 'B';
  tokens: Token[];
  finishedRank: number | null; // 1, 2, 3, 4
  stats: PlayerStats;
}

export interface LegalMove {
  tokenId: string;
  tokenColor: PlayerColor;
  fromStep: number;
  toStep: number;
  isDeploy: boolean;
  isHomeFinish: boolean;
  captures: { tokenId: string; color: PlayerColor; fromStep: number }[];
  landsOnSafe: boolean;
}

export type TurnPhase =
  | 'waiting_roll'
  | 'rolling'
  | 'selecting_move'
  | 'animating_move'
  | 'game_over';

export interface GameEventLog {
  id: string;
  timestamp: number;
  color: PlayerColor;
  text: string;
  kind: 'roll' | 'deploy' | 'capture' | 'home' | 'forfeit' | 'win' | 'info';
}

export interface GameState {
  rules: GameRules;
  players: PlayerState[];
  activePlayerIndex: number;
  phase: TurnPhase;
  diceValue: number | null;
  consecutiveSixes: number;
  rollHistory: number[]; // recent rolls for current turn streak
  legalMoves: LegalMove[];
  winners: PlayerColor[]; // ordered 1st, 2nd, 3rd...
  winningTeam: 'A' | 'B' | null;
  turnCount: number;
  logs: GameEventLog[];
  lastCaptureAt: number | null;
  lastBanner: {
    id: string;
    text: string;
    tone: 'gold' | 'danger' | 'success' | 'info';
  } | null;
}

export interface LifetimeStats {
  gamesPlayed: number;
  humanWins: number;
  totalCaptures: number;
  totalSixes: number;
}

export interface EconomyState {
  coins: number;
  gems: number;
  lastDailyClaimDate: string | null;
  dailyStreak: number;
  freeSpins: number;
}
