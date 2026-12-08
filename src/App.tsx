import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  LogOut,
  Maximize2,
  Minimize2,
  Palette,
  Smile,
  Smartphone,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { AdvancedBackdrop2D, BackdropVariant } from './components/AdvancedBackdrop2D';
import { CornerDicePod } from './components/CornerDicePod';
import { DailyBonusModal } from './components/DailyBonusModal';
import { DiceStudioModal } from './components/DiceStudioModal';
import { IntroScreen } from './components/IntroScreen';
import { LobbyModal } from './components/LobbyModal';
import { LudoBoard } from './components/LudoBoard';
import { QuickSetupModal } from './components/QuickSetupModal';
import { QuitConfirmModal } from './components/QuitConfirmModal';
import { RulesStatsModal } from './components/RulesStatsModal';
import { SpinWheelModal } from './components/SpinWheelModal';
import { SplashSequence } from './components/SplashSequence';
import { VictoryModal } from './components/VictoryModal';
import { getHopSequence, GridCoord } from './game/board';
import {
  applyMove,
  areLegalMovesEquivalent,
  createDefaultSeats,
  createInitialState,
  rollDiceValue,
  pickAIMove,
  PRESET_RULES,
  resolveRoll,
} from './game/engine';
import { haptics, soundEngine } from './game/sound';
import { getDiceMeta } from './game/themes';
import {
  BoardThemeId,
  DiceDesignId,
  EconomyState,
  GameMode,
  GameRules,
  GameState,
  LifetimeStats,
  PlayerColor,
  SeatConfig,
} from './game/types';

const STORAGE_KEY_PREFS = 'ludo_velora_prefs_v1';
const STORAGE_KEY_STATS = 'ludo_velora_stats_v1';
const STORAGE_KEY_ECONOMY = 'ludo_velora_economy_v1';
const QUICK_EMOTES = ['👏', '🔥', '😎', '😱', '🍀', '💀'];

interface SavedPrefs {
  boardTheme: BoardThemeId;
  soundEnabled: boolean;
  hapticsEnabled?: boolean;
  seats: SeatConfig[];
}

function todayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

function loadPrefs(): SavedPrefs {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_PREFS);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SavedPrefs>;
      return {
        boardTheme: parsed.boardTheme ?? 'royal-emerald',
        soundEnabled: parsed.soundEnabled ?? true,
        seats:
          Array.isArray(parsed.seats) && parsed.seats.length === 4
            ? parsed.seats
            : createDefaultSeats('classic'),
      };
    }
  } catch {
    // ignore
  }
  return {
    boardTheme: 'royal-emerald',
    soundEnabled: true,
    seats: createDefaultSeats('classic'),
  };
}

function loadStats(): LifetimeStats {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_STATS);
    if (raw) {
      return JSON.parse(raw) as LifetimeStats;
    }
  } catch {
    // ignore
  }
  return { gamesPlayed: 0, humanWins: 0, totalCaptures: 0, totalSixes: 0 };
}

function loadEconomy(): EconomyState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_ECONOMY);
    if (raw) {
      return JSON.parse(raw) as EconomyState;
    }
  } catch {
    // ignore
  }
  return {
    coins: 2250,
    gems: 50,
    lastDailyClaimDate: null,
    dailyStreak: 0,
    freeSpins: 1,
  };
}

export function App() {
  const initialPrefs = useMemo(() => loadPrefs(), []);
  const [boardTheme, setBoardTheme] = useState<BoardThemeId>(
    initialPrefs.boardTheme
  );
  const [soundEnabled, setSoundEnabled] = useState<boolean>(
    initialPrefs.soundEnabled
  );
  const [hapticsEnabled, setHapticsEnabled] = useState<boolean>(
    initialPrefs.hapticsEnabled ?? true
  );
  const [showEmoteMenu, setShowEmoteMenu] = useState<boolean>(false);
  const [savedSeats, setSavedSeats] = useState<SeatConfig[]>(initialPrefs.seats);
  const [currentRules, setCurrentRules] = useState<GameRules>(
    PRESET_RULES.classic
  );
  const [gameState, setGameState] = useState<GameState>(() =>
    createInitialState(initialPrefs.seats, PRESET_RULES.classic)
  );
  const [lifetimeStats, setLifetimeStats] = useState<LifetimeStats>(() =>
    loadStats()
  );
  const [economy, setEconomy] = useState<EconomyState>(() => loadEconomy());

  // Startup Splash -> Home Hub -> Setup / Match
  const [showSplash, setShowSplash] = useState<boolean>(true);
  const [showIntro, setShowIntro] = useState<boolean>(true);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [quickSetup, setQuickSetup] = useState<{
    open: boolean;
    mode: GameMode;
    passAndPlay: boolean;
  }>({ open: false, mode: 'classic', passAndPlay: false });
  const [isLobbyOpen, setIsLobbyOpen] = useState<boolean>(false);
  const [isStudioOpen, setIsStudioOpen] = useState<boolean>(false);
  const [isRulesOpen, setIsRulesOpen] = useState<boolean>(false);
  const [isSpinOpen, setIsSpinOpen] = useState<boolean>(false);
  const [isDailyOpen, setIsDailyOpen] = useState<boolean>(false);
  const [isQuitOpen, setIsQuitOpen] = useState<boolean>(false);
  const [showVictoryModal, setShowVictoryModal] = useState<boolean>(false);
  const [dismissedFirstWinModal, setDismissedFirstWinModal] =
    useState<boolean>(false);

  // Animation & transient visual states
  const [isRolling, setIsRolling] = useState<boolean>(false);
  const [rollingDisplayVal, setRollingDisplayVal] = useState<number>(6);
  const [holdDiceState, setHoldDiceState] = useState<{
    value: number;
    message: string;
  } | null>(null);
  const [isAnimatingMove, setIsAnimatingMove] = useState<boolean>(false);
  const [animatingTokenPos, setAnimatingTokenPos] = useState<{
    tokenId: string;
    coord: GridCoord;
  } | null>(null);
  const [captureFlashCoord, setCaptureFlashCoord] = useState<GridCoord | null>(
    null
  );
  const [boardShake, setBoardShake] = useState<boolean>(false);
  const [emotes, setEmotes] = useState<Partial<Record<PlayerColor, string>>>(
    {}
  );
  const [timeLeftMs, setTimeLeftMs] = useState<number>(0);

  const matchIdRef = useRef<number>(1);
  const busyRef = useRef<boolean>(false);
  const statsRecordedMatchRef = useRef<number>(0);
  const gameStateRef = useRef<GameState>(gameState);
  gameStateRef.current = gameState;

  // Sync audio/haptics flags and persistence
  useEffect(() => {
    soundEngine.setEnabled(soundEnabled);
    haptics.enabled = hapticsEnabled;
    try {
      localStorage.setItem(
        STORAGE_KEY_PREFS,
        JSON.stringify({ boardTheme, soundEnabled, hapticsEnabled, seats: savedSeats })
      );
    } catch {
      // ignore
    }
  }, [boardTheme, soundEnabled, hapticsEnabled, savedSeats]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_STATS, JSON.stringify(lifetimeStats));
    } catch {
      // ignore
    }
  }, [lifetimeStats]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_ECONOMY, JSON.stringify(economy));
    } catch {
      // ignore
    }
  }, [economy]);

  // Global button click sound + unlock WebAudio on first user gesture
  useEffect(() => {
    const onPointerDown = (e: PointerEvent) => {
      soundEngine.unlock();
      const target = e.target as HTMLElement | null;
      const btn = target?.closest('button');
      if (btn && !btn.hasAttribute('disabled')) {
        soundEngine.playClick();
        haptics.tap();
      }
    };
    window.addEventListener('pointerdown', onPointerDown, true);
    return () => window.removeEventListener('pointerdown', onPointerDown, true);
  }, []);

  const userExitedFullscreenRef = useRef(false);

  // Fullscreen sync & auto-enter fullscreen on first tap/gesture
  useEffect(() => {
    const isStandalonePwa =
      window.matchMedia?.('(display-mode: fullscreen)')?.matches ||
      window.matchMedia?.('(display-mode: standalone)')?.matches ||
      Boolean((window.navigator as Navigator & { standalone?: boolean }).standalone);

    const requestFs = () => {
      if (isStandalonePwa || userExitedFullscreenRef.current) return;
      if (document.fullscreenElement || !document.fullscreenEnabled) return;
      const el = document.documentElement as HTMLElement & {
        webkitRequestFullscreen?: () => Promise<void> | void;
      };
      if (el.requestFullscreen) {
        el.requestFullscreen({ navigationUI: 'hide' } as FullscreenOptions).catch(
          () => {}
        );
      } else if (el.webkitRequestFullscreen) {
        try {
          el.webkitRequestFullscreen();
        } catch {
          // Ignore browsers that block webkit fullscreen
        }
      }
    };

    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement) || isStandalonePwa);
    };

    onFsChange();
    requestFs();

    const onFirstGesture = () => {
      requestFs();
    };

    window.addEventListener('pointerdown', onFirstGesture, {
      capture: true,
      passive: true,
    });
    window.addEventListener('keydown', onFirstGesture, {
      capture: true,
      passive: true,
    });
    document.addEventListener('fullscreenchange', onFsChange);
    return () => {
      window.removeEventListener('pointerdown', onFirstGesture, {
        capture: true,
      });
      window.removeEventListener('keydown', onFirstGesture, {
        capture: true,
      });
      document.removeEventListener('fullscreenchange', onFsChange);
    };
  }, []);

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      userExitedFullscreenRef.current = false;
      document.documentElement
        .requestFullscreen?.({ navigationUI: 'hide' } as FullscreenOptions)
        .catch(() => {});
    } else {
      userExitedFullscreenRef.current = true;
      document.exitFullscreen?.().catch(() => {});
    }
  }, []);

  const triggerEmote = useCallback((color: PlayerColor, emoji: string) => {
    setEmotes((prev) => ({ ...prev, [color]: emoji }));
    window.setTimeout(() => {
      setEmotes((prev) => {
        if (prev[color] !== emoji) return prev;
        const copy = { ...prev };
        delete copy[color];
        return copy;
      });
    }, 2200);
  }, []);

  // Record stats & award win Coins/Gems once per finished match
  useEffect(() => {
    if (
      gameState.winners.length > 0 &&
      statsRecordedMatchRef.current !== matchIdRef.current &&
      gameState.phase === 'game_over'
    ) {
      statsRecordedMatchRef.current = matchIdRef.current;
      const firstWinner = gameState.players.find(
        (p) => p.color === gameState.winners[0]
      );
      const totalCaptures = gameState.players.reduce(
        (s, p) => s + p.stats.captures,
        0
      );
      const totalSixes = gameState.players.reduce(
        (s, p) => s + p.stats.sixes,
        0
      );
      setLifetimeStats((prev) => ({
        gamesPlayed: prev.gamesPlayed + 1,
        humanWins: prev.humanWins + (firstWinner?.type === 'human' ? 1 : 0),
        totalCaptures: prev.totalCaptures + totalCaptures,
        totalSixes: prev.totalSixes + totalSixes,
      }));

      if (firstWinner?.type === 'human') {
        setEconomy((prev) => ({
          ...prev,
          coins: prev.coins + 500,
          gems: prev.gems + 10,
        }));
      }
    }
  }, [gameState]);

  useEffect(() => {
    if (gameState.phase === 'game_over') {
      setShowVictoryModal(true);
    } else if (gameState.winners.length === 1 && !dismissedFirstWinModal) {
      setShowVictoryModal(true);
    }
  }, [gameState.phase, gameState.winners.length, dismissedFirstWinModal]);

  const executeAnimatedMove = useCallback(
    (tokenId: string, source: 'human' | 'ai' | 'timer' = 'human') => {
      const state = gameStateRef.current;
      const activePlayer = state.players[state.activePlayerIndex];
      const move = state.legalMoves.find((m) => m.tokenId === tokenId);
      if (!move || !activePlayer || busyRef.current) return;

      if (source === 'human') {
        if (activePlayer.type !== 'human') return;
        const isAllowedColor =
          move.tokenColor === activePlayer.color ||
          (state.rules.mode === 'team' && activePlayer.finishedRank !== null);
        if (!isAllowedColor) return;
      }

      const owner = state.players.find((p) => p.color === move.tokenColor);
      const token = owner?.tokens.find((t) => t.id === tokenId);
      if (!token) return;

      const activeMatch = matchIdRef.current;
      busyRef.current = true;
      setIsAnimatingMove(true);

      const hops = getHopSequence(
        token.color,
        token.index,
        move.fromStep,
        move.toStep
      );

      let stepIdx = 0;
      const hopInterval = hops.length > 1 ? 175 : 220;

      const stepForward = () => {
        if (matchIdRef.current !== activeMatch) {
          busyRef.current = false;
          setIsAnimatingMove(false);
          setAnimatingTokenPos(null);
          return;
        }

        if (stepIdx < hops.length) {
          setAnimatingTokenPos({ tokenId, coord: hops[stepIdx] });
          soundEngine.playHop(stepIdx);
          haptics.hop();
          stepIdx++;
          window.setTimeout(stepForward, hopInterval);
          return;
        }

        const nextState = applyMove(gameStateRef.current, tokenId);
        setGameState(nextState);
        setAnimatingTokenPos(null);

        if (
          nextState.phase === 'game_over' ||
          nextState.winners.length > state.winners.length
        ) {
          soundEngine.playWin();
          haptics.win();
          triggerEmote(move.tokenColor, '🏆');
        } else if (move.captures.length > 0) {
          soundEngine.playCapture();
          haptics.capture();
          if (activePlayer.type === 'human') {
            setEconomy((prev) => ({
              ...prev,
              coins: prev.coins + 25 * move.captures.length,
            }));
          }
          const targetCoord = hops[hops.length - 1];
          setCaptureFlashCoord(targetCoord);
          setBoardShake(true);
          window.setTimeout(() => {
            setCaptureFlashCoord(null);
            setBoardShake(false);
          }, 520);
          triggerEmote(move.tokenColor, '🔥');
          if (move.captures[0]) {
            triggerEmote(move.captures[0].color, '😱');
          }
        } else if (move.isHomeFinish) {
          soundEngine.playHome();
          triggerEmote(move.tokenColor, '👑');
        } else if (move.landsOnSafe && !move.isDeploy) {
          soundEngine.playSafe();
        }

        window.setTimeout(() => {
          if (matchIdRef.current === activeMatch) {
            setIsAnimatingMove(false);
            busyRef.current = false;
          }
        }, 420);
      };

      stepForward();
    },
    [triggerEmote]
  );

  const triggerRoll = useCallback(
    (source: 'human' | 'ai' | 'timer' = 'human') => {
      const state = gameStateRef.current;
      const activePlayer = state.players[state.activePlayerIndex];
      if (
        !activePlayer ||
        busyRef.current ||
        state.phase !== 'waiting_roll' ||
        showSplash ||
        showIntro ||
        isLobbyOpen ||
        quickSetup.open ||
        isQuitOpen ||
        showVictoryModal
      ) {
        return;
      }

      if (source === 'human' && activePlayer.type !== 'human') {
        return;
      }

      const diceMeta = getDiceMeta(activePlayer.diceDesign);
      const activeMatch = matchIdRef.current;

      busyRef.current = true;
      setIsRolling(true);
      soundEngine.playDiceRoll(diceMeta.soundMaterial);
      haptics.roll();

      const rolledVal = rollDiceValue(gameStateRef.current.consecutiveSixes);
      setRollingDisplayVal(rolledVal);

      window.setTimeout(() => {
        if (matchIdRef.current !== activeMatch) {
          busyRef.current = false;
          setIsRolling(false);
          return;
        }

        const nextState = resolveRoll(gameStateRef.current, rolledVal);
        setIsRolling(false);

        const turnEndedImmediately = nextState.phase === 'waiting_roll';
        if (turnEndedImmediately) {
          // Hold the rolled face visibly on screen before advancing turn
          const isForfeit = nextState.lastBanner?.tone === 'danger';
          if (isForfeit) {
            soundEngine.playForfeit();
          } else {
            soundEngine.playDiceLand(rolledVal === 6);
          }

          setHoldDiceState({
            value: rolledVal,
            message: isForfeit
              ? 'Triple 6! Turn forfeited'
              : `Rolled ${rolledVal} — No valid moves`,
          });

          window.setTimeout(() => {
            if (matchIdRef.current !== activeMatch) {
              busyRef.current = false;
              setHoldDiceState(null);
              return;
            }
            setHoldDiceState(null);
            setGameState(nextState);
            busyRef.current = false;
          }, 980);
          return;
        }

        setGameState(nextState);
        busyRef.current = false;
        soundEngine.playDiceLand(rolledVal === 6);
        if (rolledVal === 6) {
          haptics.six();
        }
        if (rolledVal === 6 && activePlayer.type === 'ai') {
          triggerEmote(activePlayer.color, '😎');
        }

        if (
          nextState.phase === 'selecting_move' &&
          activePlayer.type === 'human' &&
          nextState.rules.autoMoveSingle &&
          areLegalMovesEquivalent(nextState, nextState.legalMoves)
        ) {
          const onlyTokenId = nextState.legalMoves[0].tokenId;
          window.setTimeout(() => {
            if (matchIdRef.current === activeMatch && !busyRef.current) {
              executeAnimatedMove(onlyTokenId, 'human');
            }
          }, 340);
        }
      }, 760);
    },
    [
      executeAnimatedMove,
      showSplash,
      showIntro,
      isLobbyOpen,
      quickSetup.open,
      isQuitOpen,
      showVictoryModal,
      triggerEmote,
    ]
  );

  // Realistic human-paced AI turn loop
  useEffect(() => {
    if (
      showSplash ||
      showIntro ||
      isLobbyOpen ||
      quickSetup.open ||
      isStudioOpen ||
      isRulesOpen ||
      isQuitOpen ||
      showVictoryModal
    ) {
      return;
    }
    if (isRolling || isAnimatingMove || holdDiceState || busyRef.current) return;

    const activePlayer = gameState.players[gameState.activePlayerIndex];
    if (!activePlayer || activePlayer.type !== 'ai') return;
    if (gameState.phase === 'game_over') return;

    const activeMatch = matchIdRef.current;

    if (gameState.phase === 'waiting_roll') {
      const thinkRollMs = 950 + Math.floor(Math.random() * 280);
      const timer = window.setTimeout(() => {
        if (matchIdRef.current === activeMatch) {
          triggerRoll('ai');
        }
      }, thinkRollMs);
      return () => window.clearTimeout(timer);
    }

    if (gameState.phase === 'selecting_move') {
      const thinkMoveMs =
        gameState.legalMoves.length > 1
          ? 1100 + Math.floor(Math.random() * 300)
          : 820;
      const timer = window.setTimeout(() => {
        if (matchIdRef.current !== activeMatch) return;
        const aiMove = pickAIMove(
          gameStateRef.current,
          activePlayer.aiDifficulty
        );
        if (aiMove) {
          executeAnimatedMove(aiMove.tokenId, 'ai');
        }
      }, thinkMoveMs);
      return () => window.clearTimeout(timer);
    }
  }, [
    gameState,
    showSplash,
    showIntro,
    isLobbyOpen,
    quickSetup.open,
    isStudioOpen,
    isRulesOpen,
    isQuitOpen,
    showVictoryModal,
    isRolling,
    isAnimatingMove,
    holdDiceState,
    triggerRoll,
    executeAnimatedMove,
  ]);

  // Optional Turn Timer for human turns
  useEffect(() => {
    const limit = gameState.rules.turnTimerSeconds;
    const activePlayer = gameState.players[gameState.activePlayerIndex];
    const shouldRun =
      limit > 0 &&
      !showSplash &&
      !showIntro &&
      !isLobbyOpen &&
      !quickSetup.open &&
      !isStudioOpen &&
      !isRulesOpen &&
      !isQuitOpen &&
      !showVictoryModal &&
      !isRolling &&
      !isAnimatingMove &&
      !holdDiceState &&
      activePlayer?.type === 'human' &&
      (gameState.phase === 'waiting_roll' ||
        gameState.phase === 'selecting_move');

    if (!shouldRun) {
      setTimeLeftMs(0);
      return;
    }

    const totalMs = limit * 1000;
    const startedAt = Date.now();
    setTimeLeftMs(totalMs);

    const interval = window.setInterval(() => {
      const elapsed = Date.now() - startedAt;
      const remaining = Math.max(0, totalMs - elapsed);
      setTimeLeftMs(remaining);

      if (remaining <= 0) {
        window.clearInterval(interval);
        const cur = gameStateRef.current;
        if (cur.phase === 'waiting_roll') {
          triggerRoll('timer');
        } else if (cur.phase === 'selecting_move' && cur.legalMoves[0]) {
          executeAnimatedMove(cur.legalMoves[0].tokenId, 'timer');
        }
      }
    }, 100);

    return () => window.clearInterval(interval);
  }, [
    gameState.activePlayerIndex,
    gameState.phase,
    gameState.turnCount,
    gameState.rules.turnTimerSeconds,
    gameState.players,
    showSplash,
    showIntro,
    isLobbyOpen,
    quickSetup.open,
    isStudioOpen,
    isRulesOpen,
    isQuitOpen,
    showVictoryModal,
    isRolling,
    isAnimatingMove,
    holdDiceState,
    triggerRoll,
    executeAnimatedMove,
  ]);

  // Space / Enter shortcut to roll
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        showSplash ||
        showIntro ||
        isLobbyOpen ||
        quickSetup.open ||
        isStudioOpen ||
        isRulesOpen ||
        isQuitOpen ||
        showVictoryModal
      ) {
        return;
      }
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }
      if (e.code === 'Space' || e.code === 'Enter') {
        const activePlayer =
          gameStateRef.current.players[gameStateRef.current.activePlayerIndex];
        if (
          activePlayer?.type === 'human' &&
          gameStateRef.current.phase === 'waiting_roll'
        ) {
          e.preventDefault();
          triggerRoll('human');
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    triggerRoll,
    showSplash,
    showIntro,
    isLobbyOpen,
    quickSetup.open,
    isStudioOpen,
    isRulesOpen,
    isQuitOpen,
    showVictoryModal,
  ]);

  // Screen Wake Lock during active smartphone match
  useEffect(() => {
    if (showIntro || showSplash) return;
    let sentinel: { release?: () => Promise<void> } | null = null;
    const nav = navigator as Navigator & {
      wakeLock?: { request: (type: 'screen') => Promise<{ release?: () => Promise<void> }> };
    };
    nav.wakeLock
      ?.request('screen')
      .then((s) => {
        sentinel = s;
      })
      .catch(() => {});

    return () => {
      sentinel?.release?.().catch(() => {});
    };
  }, [showIntro, showSplash]);

  // Shake-to-Roll gesture on smartphones
  useEffect(() => {
    if (showIntro || showSplash || typeof window === 'undefined') return;
    let lastShakeAt = 0;
    let lastMag = 0;

    const onMotion = (e: DeviceMotionEvent) => {
      const acc = e.accelerationIncludingGravity;
      if (!acc) return;
      const x = acc.x ?? 0;
      const y = acc.y ?? 0;
      const z = acc.z ?? 0;
      const mag = Math.sqrt(x * x + y * y + z * z);
      const delta = Math.abs(mag - lastMag);
      lastMag = mag;

      const now = Date.now();
      if (delta > 16 && now - lastShakeAt > 1200) {
        const cur = gameStateRef.current;
        const ap = cur.players[cur.activePlayerIndex];
        if (
          ap?.type === 'human' &&
          cur.phase === 'waiting_roll' &&
          !busyRef.current
        ) {
          lastShakeAt = now;
          triggerRoll('human');
        }
      }
    };

    window.addEventListener('devicemotion', onMotion);
    return () => window.removeEventListener('devicemotion', onMotion);
  }, [showIntro, showSplash, triggerRoll]);

  const startNewMatch = (seats: SeatConfig[], rules: GameRules) => {
    matchIdRef.current += 1;
    busyRef.current = false;
    setIsRolling(false);
    setHoldDiceState(null);
    setIsAnimatingMove(false);
    setAnimatingTokenPos(null);
    setCaptureFlashCoord(null);
    setDismissedFirstWinModal(false);
    setShowVictoryModal(false);
    setIsQuitOpen(false);
    setSavedSeats(seats);
    setCurrentRules(rules);
    setGameState(createInitialState(seats, rules));
    setQuickSetup((q) => ({ ...q, open: false }));
    setIsLobbyOpen(false);
    setShowIntro(false);
  };

  const handleRematch = () => {
    startNewMatch(savedSeats, currentRules);
  };

  const handleRequestQuit = () => {
    if (gameState.phase === 'game_over') {
      setShowIntro(true);
    } else {
      setIsQuitOpen(true);
    }
  };

  const handleConfirmQuit = () => {
    matchIdRef.current += 1;
    busyRef.current = false;
    setIsRolling(false);
    setHoldDiceState(null);
    setIsAnimatingMove(false);
    setAnimatingTokenPos(null);
    setIsQuitOpen(false);
    setShowVictoryModal(false);
    setShowIntro(true);
  };

  const handleAssignDice = (
    target: PlayerColor | 'all',
    design: DiceDesignId
  ) => {
    setSavedSeats((prev) =>
      prev.map((s) =>
        target === 'all' || s.color === target ? { ...s, diceDesign: design } : s
      )
    );
    setGameState((prev) => ({
      ...prev,
      players: prev.players.map((p) =>
        target === 'all' || p.color === target ? { ...p, diceDesign: design } : p
      ),
    }));
  };

  const activePlayer = gameState.players[gameState.activePlayerIndex];
  const isHumanCanRoll =
    activePlayer?.type === 'human' &&
    gameState.phase === 'waiting_roll' &&
    !isRolling &&
    !isAnimatingMove &&
    !holdDiceState;

  const timerPct =
    gameState.rules.turnTimerSeconds > 0 && timeLeftMs > 0
      ? (timeLeftMs / (gameState.rules.turnTimerSeconds * 1000)) * 100
      : null;

  const playerByColor = (color: PlayerColor) =>
    gameState.players.find((p) => p.color === color);

  const isTeamMode = gameState.rules.mode === 'team';
  const humanPlayerTeam =
    gameState.players.find((p) => p.type === 'human')?.team ?? null;

  const activeDiceDisplay = isRolling
    ? rollingDisplayVal
    : holdDiceState
      ? holdDiceState.value
      : gameState.diceValue;

  const activeStatusHint = isRolling
    ? 'Rolling...'
    : holdDiceState
      ? holdDiceState.message
      : isAnimatingMove
        ? 'Moving...'
        : gameState.phase === 'selecting_move'
          ? activePlayer?.type === 'human'
            ? `Move token (${gameState.diceValue})`
            : `Rolled ${gameState.diceValue}`
          : activePlayer?.type === 'human'
            ? 'Your Roll'
            : 'Thinking...';

  const canContinuePodium =
    gameState.phase !== 'game_over' &&
    gameState.players.filter((p) => p.finishedRank === null).length >= 2;

  const primaryHumanDice =
    savedSeats.find((s) => s.type === 'human')?.diceDesign ?? 'royal-gold';

  const hasDailyReady = economy.lastDailyClaimDate !== todayKey();

  const backdropVariant: BackdropVariant =
    gameState.rules.mode !== 'team' &&
    gameState.players.every((p) => p.type === 'human')
      ? 'passplay'
      : gameState.rules.mode;

  return (
    <div className={`app-shell theme-${boardTheme}`}>
      {showSplash && (
        <SplashSequence onComplete={() => setShowSplash(false)} />
      )}

      {showIntro ? (
        <IntroScreen
          lifetimeStats={lifetimeStats}
          economy={economy}
          soundEnabled={soundEnabled}
          isFullscreen={isFullscreen}
          boardTheme={boardTheme}
          hasDailyReady={hasDailyReady}
          onToggleSound={() => setSoundEnabled((s) => !s)}
          onToggleFullscreen={toggleFullscreen}
          onSelectMode={(mode, passAndPlay) =>
            setQuickSetup({ open: true, mode, passAndPlay })
          }
          onQuickPlay={() => startNewMatch(savedSeats, PRESET_RULES.classic)}
          onOpenDiceStudio={() => setIsStudioOpen(true)}
          onOpenRules={() => setIsRulesOpen(true)}
          onOpenSpinWheel={() => setIsSpinOpen(true)}
          onOpenDailyBonus={() => setIsDailyOpen(true)}
        />
      ) : (
        <div className="match-viewport clean-match-viewport">
          <AdvancedBackdrop2D
            variant={backdropVariant}
            themeId={boardTheme}
          />
          {/* Live Event Banner */}
          {gameState.lastBanner && (
            <div
              key={gameState.lastBanner.id}
              className={`live-toast toast-${gameState.lastBanner.tone}`}
            >
              {gameState.lastBanner.text}
            </div>
          )}

          {/* Clean Ludo King Arena: Top 2 Corner Dice | 15x15 Board | Bottom 2 Corner Dice */}
          <main className="clean-board-arena">
            <div className="corner-row corner-row-top">
              <CornerDicePod
                player={playerByColor('red')}
                side="left"
                isActive={activePlayer?.color === 'red'}
                canHumanRoll={isHumanCanRoll && activePlayer?.color === 'red'}
                isRolling={isRolling}
                diceValue={activeDiceDisplay}
                statusHint={activeStatusHint}
                teamMode={isTeamMode}
                humanTeam={humanPlayerTeam}
                themeId={boardTheme}
                timerPct={activePlayer?.color === 'red' ? timerPct : null}
                emote={emotes.red ?? null}
                onRoll={() => triggerRoll('human')}
                onOpenDiceStudio={() => setIsStudioOpen(true)}
              />
              <CornerDicePod
                player={playerByColor('green')}
                side="right"
                isActive={activePlayer?.color === 'green'}
                canHumanRoll={isHumanCanRoll && activePlayer?.color === 'green'}
                isRolling={isRolling}
                diceValue={activeDiceDisplay}
                statusHint={activeStatusHint}
                teamMode={isTeamMode}
                humanTeam={humanPlayerTeam}
                themeId={boardTheme}
                timerPct={activePlayer?.color === 'green' ? timerPct : null}
                emote={emotes.green ?? null}
                onRoll={() => triggerRoll('human')}
                onOpenDiceStudio={() => setIsStudioOpen(true)}
              />
            </div>

            <section
              className={`board-stage ${boardShake ? 'is-shaking' : ''}`}
              aria-label="Ludo Game Board"
            >
              <LudoBoard
                gameState={gameState}
                themeId={boardTheme}
                animatingTokenPos={animatingTokenPos}
                captureFlashCoord={captureFlashCoord}
                onSelectToken={(id) => executeAnimatedMove(id, 'human')}
              />
            </section>

            <div className="corner-row corner-row-bottom">
              <CornerDicePod
                player={playerByColor('blue')}
                side="left"
                isActive={activePlayer?.color === 'blue'}
                canHumanRoll={isHumanCanRoll && activePlayer?.color === 'blue'}
                isRolling={isRolling}
                diceValue={activeDiceDisplay}
                statusHint={activeStatusHint}
                teamMode={isTeamMode}
                humanTeam={humanPlayerTeam}
                themeId={boardTheme}
                timerPct={activePlayer?.color === 'blue' ? timerPct : null}
                emote={emotes.blue ?? null}
                onRoll={() => triggerRoll('human')}
                onOpenDiceStudio={() => setIsStudioOpen(true)}
              />
              <CornerDicePod
                player={playerByColor('yellow')}
                side="right"
                isActive={activePlayer?.color === 'yellow'}
                canHumanRoll={isHumanCanRoll && activePlayer?.color === 'yellow'}
                isRolling={isRolling}
                diceValue={activeDiceDisplay}
                statusHint={activeStatusHint}
                teamMode={isTeamMode}
                humanTeam={humanPlayerTeam}
                themeId={boardTheme}
                timerPct={activePlayer?.color === 'yellow' ? timerPct : null}
                emote={emotes.yellow ?? null}
                onRoll={() => triggerRoll('human')}
                onOpenDiceStudio={() => setIsStudioOpen(true)}
              />
            </div>
          </main>

          {/* Minimal Bottom Bar: Leave on Bottom-Left, Compact Dice/Fullscreen/Audio on Bottom-Right */}
          <footer className="match-bottom-bar">
            <button
              type="button"
              className="leave-match-btn"
              onClick={handleRequestQuit}
              aria-label="Leave Match"
            >
              <LogOut size={16} />
              <span>Leave</span>
            </button>

            <div className="match-turn-pill">
              <span>{activePlayer?.name === 'You' ? 'Your Turn' : activePlayer?.name}</span>
              <span className="pill-dot">•</span>
              <span>{activeStatusHint}</span>
            </div>

            <div className="match-bottom-tools">
              <div className="emote-popover-wrap">
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => setShowEmoteMenu((v) => !v)}
                  title="Send Emote"
                  aria-label="Send Emote"
                >
                  <Smile size={16} />
                </button>
                {showEmoteMenu && (
                  <div className="emote-popover glass-panel">
                    {QUICK_EMOTES.map((em) => (
                      <button
                        key={em}
                        type="button"
                        className="emote-pop-btn"
                        onClick={() => {
                          const targetColor =
                            activePlayer?.type === 'human'
                              ? activePlayer.color
                              : gameState.players.find((p) => p.type === 'human')
                                  ?.color;
                          if (targetColor) triggerEmote(targetColor, em);
                          setShowEmoteMenu(false);
                        }}
                      >
                        {em}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <button
                type="button"
                className={`icon-btn ${hapticsEnabled ? 'is-active-tool' : ''}`}
                onClick={() => setHapticsEnabled((h) => !h)}
                title={hapticsEnabled ? 'Vibration On' : 'Vibration Off'}
                aria-label="Toggle Vibration"
              >
                <Smartphone size={16} />
              </button>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setIsStudioOpen(true)}
                title="Dice & Themes"
                aria-label="Dice and Themes"
              >
                <Palette size={16} />
              </button>
              <button
                type="button"
                className="icon-btn"
                onClick={toggleFullscreen}
                title={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
                aria-label="Toggle Fullscreen"
              >
                {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
              </button>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setSoundEnabled((s) => !s)}
                title={soundEnabled ? 'Mute Audio' : 'Enable Audio'}
                aria-label="Toggle Sound"
              >
                {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
              </button>
            </div>
          </footer>
        </div>
      )}

      {/* Modals */}
      <QuickSetupModal
        isOpen={quickSetup.open}
        mode={quickSetup.mode}
        passAndPlay={quickSetup.passAndPlay}
        boardTheme={boardTheme}
        initialDice={primaryHumanDice}
        onChangeBoardTheme={setBoardTheme}
        onClose={() => setQuickSetup((q) => ({ ...q, open: false }))}
        onOpenDiceStudio={() => setIsStudioOpen(true)}
        onStartMatch={startNewMatch}
      />

      <LobbyModal
        isOpen={isLobbyOpen}
        canClose={true}
        initialSeats={savedSeats}
        initialRules={currentRules}
        onClose={() => setIsLobbyOpen(false)}
        onStartMatch={startNewMatch}
        onOpenDiceStudio={() => setIsStudioOpen(true)}
      />

      <DiceStudioModal
        isOpen={isStudioOpen}
        onClose={() => setIsStudioOpen(false)}
        players={gameState.players}
        activePlayerColor={activePlayer?.color ?? 'red'}
        boardTheme={boardTheme}
        onChangeBoardTheme={setBoardTheme}
        onAssignDice={handleAssignDice}
      />

      <SpinWheelModal
        isOpen={isSpinOpen}
        coins={economy.coins}
        freeSpins={economy.freeSpins}
        onClose={() => setIsSpinOpen(false)}
        onClaimSpin={({ coins: c = 0, gems: g = 0, costCoins }) =>
          setEconomy((prev) => ({
            ...prev,
            coins: Math.max(0, prev.coins - costCoins) + c,
            gems: prev.gems + g,
            freeSpins: prev.freeSpins > 0 ? prev.freeSpins - 1 : 0,
          }))
        }
      />

      <DailyBonusModal
        isOpen={isDailyOpen}
        dailyStreak={economy.dailyStreak}
        alreadyClaimedToday={!hasDailyReady}
        onClose={() => setIsDailyOpen(false)}
        onClaim={({ coins: c = 0, gems: g = 0 }) =>
          setEconomy((prev) => ({
            ...prev,
            coins: prev.coins + c,
            gems: prev.gems + g,
            lastDailyClaimDate: todayKey(),
            dailyStreak: prev.dailyStreak + 1,
          }))
        }
      />

      <QuitConfirmModal
        isOpen={isQuitOpen}
        onStay={() => setIsQuitOpen(false)}
        onQuit={handleConfirmQuit}
      />

      <VictoryModal
        isOpen={showVictoryModal}
        gameState={gameState}
        canContinue={canContinuePodium}
        onContinue={() => {
          setDismissedFirstWinModal(true);
          setShowVictoryModal(false);
        }}
        onRematch={handleRematch}
        onOpenLobby={() => {
          setShowVictoryModal(false);
          setShowIntro(true);
        }}
      />

      <RulesStatsModal
        isOpen={isRulesOpen}
        onClose={() => setIsRulesOpen(false)}
        lifetimeStats={lifetimeStats}
        onResetStats={() =>
          setLifetimeStats({
            gamesPlayed: 0,
            humanWins: 0,
            totalCaptures: 0,
            totalSixes: 0,
          })
        }
      />
    </div>
  );
}

export default App;
