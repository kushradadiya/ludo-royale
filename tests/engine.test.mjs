import assert from 'node:assert/strict';
import test from 'node:test';
import { buildSync } from 'esbuild';
import { pathToFileURL } from 'node:url';
import fs from 'node:fs';
import path from 'node:path';

// Bundle TypeScript engine & board modules on the fly for clean Node testing
const outDir = path.resolve('.test-dist');
fs.mkdirSync(outDir, { recursive: true });
buildSync({
  entryPoints: ['src/game/board.ts', 'src/game/engine.ts'],
  outdir: outDir,
  bundle: true,
  format: 'esm',
  platform: 'node',
});

const board = await import(pathToFileURL(path.join(outDir, 'board.js')).href);
const engine = await import(pathToFileURL(path.join(outDir, 'engine.js')).href);

test('52-cell main track has unique coordinates and 8 symmetric safe tiles', () => {
  assert.equal(board.MAIN_TRACK.length, 52);
  const unique = new Set(board.MAIN_TRACK.map((c) => `${c.row},${c.col}`));
  assert.equal(unique.size, 52);
  assert.equal(board.SAFE_TRACK_INDICES.size, 8);
  assert.equal(board.getTrackIndex('red', 0), 0);
  assert.equal(board.getTrackIndex('green', 0), 13);
  assert.equal(board.getTrackIndex('yellow', 0), 26);
  assert.equal(board.getTrackIndex('blue', 0), 39);
});

test('deploy requires 6 and rolling 6 grants bonus roll', () => {
  const seats = engine.createDefaultSeats('classic');
  let state = engine.createInitialState(seats, engine.PRESET_RULES.classic);

  // Roll 4 with all tokens in yard -> no moves, advances turn
  state = engine.resolveRoll(state, 4);
  assert.equal(state.activePlayerIndex, 1);
  assert.equal(state.phase, 'waiting_roll');

  // Roll 6 for Green -> 4 legal deploy moves
  state = engine.resolveRoll(state, 6);
  assert.equal(state.phase, 'selecting_move');
  assert.equal(state.legalMoves.length, 4);
  assert.ok(state.legalMoves.every((m) => m.isDeploy && m.toStep === 0));

  // Deploy token -> keeps turn (bonus roll for rolling 6)
  state = engine.applyMove(state, 'green-0');
  assert.equal(state.activePlayerIndex, 1);
  assert.equal(state.phase, 'waiting_roll');
  assert.equal(state.players[1].tokens[0].step, 0);
});

test('at most two consecutive 6s are allowed and triple-6 forfeit is removed', () => {
  const seats = engine.createDefaultSeats('classic');
  let state = engine.createInitialState(seats, engine.PRESET_RULES.classic);
  assert.equal(state.rules.tripleSixForfeit, false);
  state.players[0].tokens[0].step = 10;

  state = engine.resolveRoll(state, 6);
  state = engine.applyMove(state, 'red-0'); // step 16, consecutiveSixes = 1

  state = engine.resolveRoll(state, 6);
  state = engine.applyMove(state, 'red-0'); // step 22, consecutiveSixes = 2
  assert.equal(state.consecutiveSixes, 2);

  for (let i = 0; i < 100; i += 1) {
    const nextRoll = engine.rollDiceValue(state.consecutiveSixes);
    assert.ok(nextRoll >= 1 && nextRoll <= 5, `expected 1-5, got ${nextRoll}`);
  }

  state = engine.resolveRoll(state, 6); // capped to 5, never forfeits
  assert.equal(state.diceValue, 5);
  assert.equal(state.consecutiveSixes, 2);
  assert.equal(state.phase, 'selecting_move');
});

test('capturing opponent sends victim to yard and grants bonus roll, safe zones protect', () => {
  const seats = engine.createDefaultSeats('classic');
  let state = engine.createInitialState(seats, engine.PRESET_RULES.classic);

  // Red at step 14 (track 14, unsafe) and Green at step 1 (track 14)
  // Put Green at step 1 (track 14), Red at step 10 (track 10) -> Red rolls 4 -> lands on 14!
  state.players[0].tokens[0].step = 10;
  state.players[1].tokens[0].step = 1;

  state = engine.resolveRoll(state, 4);
  assert.equal(state.legalMoves[0].captures.length, 1);
  state = engine.applyMove(state, 'red-0');

  assert.equal(state.players[1].tokens[0].step, -1); // Green captured back to yard
  assert.equal(state.players[0].stats.captures, 1);
  assert.equal(state.activePlayerIndex, 0); // Bonus roll on capture!

  // Now test Safe Star tile (track 8): Red at step 4, Green at step 47 (track (13+47)%52 = 8)
  state.players[0].tokens[0].step = 4;
  state.players[1].tokens[0].step = 47;
  state = engine.resolveRoll(state, 4);
  assert.equal(state.legalMoves[0].landsOnSafe, true);
  assert.equal(state.legalMoves[0].captures.length, 0);
  state = engine.applyMove(state, 'red-0');
  assert.equal(state.players[1].tokens[0].step, 47); // Still safe!
});

test('safe pairs (Jodi Shield) protects stacked opponent tokens', () => {
  const seats = engine.createDefaultSeats('classic');
  const rules = { ...engine.PRESET_RULES.classic, safePairs: true };
  let state = engine.createInitialState(seats, rules);

  state.players[0].tokens[0].step = 10;
  // Two Green tokens stacked on track 14 (step 1)
  state.players[1].tokens[0].step = 1;
  state.players[1].tokens[1].step = 1;

  state = engine.resolveRoll(state, 4);
  assert.equal(state.legalMoves[0].captures.length, 0);
});

test('master cutthroat requires capture to unlock home stretch', () => {
  const seats = engine.createDefaultSeats('master');
  let state = engine.createInitialState(seats, engine.PRESET_RULES.master);
  state.players[0].tokens[0].step = 49; // 1 step before home stretch (51)

  // 0 captures -> rolling 3 cannot enter step 52
  const blocked = engine.resolveRoll(state, 3);
  assert.equal(blocked.activePlayerIndex, 1); // No legal moves -> passed

  // With 1 capture -> allowed to enter home stretch!
  state.players[0].stats.captures = 1;
  const allowed = engine.resolveRoll(state, 3);
  assert.equal(allowed.phase, 'selecting_move');
  assert.equal(allowed.legalMoves[0].toStep, 52);
});

test('2v2 team battle prevents friendly fire and awards team victory', () => {
  const seats = engine.createDefaultSeats('team');
  let state = engine.createInitialState(seats, engine.PRESET_RULES.team);

  // Red at step 25 (track 25), Yellow (Red's teammate) at step 2 (track 28) -> Red rolls 3 -> track 28
  state.players[0].tokens[0].step = 25;
  state.players[2].tokens[0].step = 2; // Yellow is index 2
  state = engine.resolveRoll(state, 3);
  assert.equal(state.legalMoves[0].captures.length, 0);

  // Mark Red finished (all 4 at 56) and Yellow 1 step from winning
  state.players[0].tokens.forEach((t) => (t.step = 56));
  state.players[0].finishedRank = 1;
  state.winners = ['red'];
  state.players[2].tokens.slice(0, 3).forEach((t) => (t.step = 56));
  state.players[2].tokens[3].step = 54;

  // Red's turn assists Yellow!
  state.activePlayerIndex = 0;
  state = engine.resolveRoll(state, 2);
  assert.equal(state.legalMoves[0].tokenId, 'yellow-3');
  state = engine.applyMove(state, 'yellow-3');
  assert.equal(state.phase, 'game_over');
  assert.equal(state.winningTeam, 'A');
});

test('quick rush mode starts 1 deployed token and wins with 2 home tokens', () => {
  const seats = engine.createDefaultSeats('rush');
  let state = engine.createInitialState(seats, engine.PRESET_RULES.rush);
  assert.equal(state.players[0].tokens[0].step, 0);
  assert.equal(state.players[0].tokens[1].step, -1);

  state.players[0].tokens[0].step = 56;
  state.players[0].tokens[1].step = 53;
  state = engine.resolveRoll(state, 3);
  state = engine.applyMove(state, 'red-1');
  assert.equal(state.players[0].finishedRank, 1);
  assert.equal(state.winners[0], 'red');
});

test('createSeatsForMatch in solo mode gives only humanColor human control', () => {
  const seats = engine.createSeatsForMatch({
    mode: 'classic',
    humanColor: 'blue',
    playerCount: 4,
    passAndPlay: false,
    aiDifficulty: 'tactical',
    humanDice: 'royal-gold',
  });
  const humans = seats.filter((s) => s.type === 'human');
  const ais = seats.filter((s) => s.type === 'ai');
  assert.equal(humans.length, 1);
  assert.equal(humans[0].color, 'blue');
  assert.equal(ais.length, 3);
});

test('createSeatsForMatch in team friends-vs-ai gives both teammates manual human control', () => {
  const seats = engine.createSeatsForMatch({
    mode: 'team',
    humanColor: 'blue',
    playerCount: 4,
    passAndPlay: false,
    aiDifficulty: 'tactical',
    humanDice: 'royal-gold',
    teamControl: 'friends-vs-ai',
  });
  const humans = seats.filter((s) => s.type === 'human');
  const ais = seats.filter((s) => s.type === 'ai');
  assert.equal(humans.length, 2);
  assert.deepEqual(
    humans.map((h) => h.color).sort(),
    ['blue', 'green']
  );
  assert.equal(ais.length, 2);
});

test('autoMoveSingle is enabled by default and detects single-option moves', () => {
  assert.equal(engine.PRESET_RULES.classic.autoMoveSingle, true);
  assert.equal(engine.PRESET_RULES.team.autoMoveSingle, true);

  const seats = engine.createDefaultSeats('classic');
  let state = engine.createInitialState(seats, engine.PRESET_RULES.classic);
  state.players[0].tokens[0].step = 5;
  state = engine.resolveRoll(state, 3);
  assert.equal(state.legalMoves.length, 1);
  assert.equal(engine.areLegalMovesEquivalent(state, state.legalMoves), true);

  // When 2 tokens are at different positions, player must choose
  state.players[0].tokens[1].step = 12;
  state = engine.resolveRoll(state, 3);
  assert.equal(state.legalMoves.length, 2);
  assert.equal(engine.areLegalMovesEquivalent(state, state.legalMoves), false);
});
