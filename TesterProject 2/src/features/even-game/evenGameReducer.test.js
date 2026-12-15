const test = require("node:test");
const assert = require("node:assert/strict");
const { evenGameReducer, createInitialState } = require("./evenGameReducer");
const { randomSpinCount, isBalanced, MIN_SPIN_COUNT, MAX_SPIN_COUNT } = require("./evenGameUtils");

function start(mode = "single", players = ["You"]) {
  return evenGameReducer(createInitialState(mode), {
    type: "START_MATCH",
    mode,
    players,
  });
}

function completeRequired(state) {
  let next = state;
  for (let i = 0; i < next.requiredCount; i += 1) {
    next = evenGameReducer(next, { type: "SPIN_CLOCKWISE" });
  }
  for (let i = 0; i < next.requiredCount; i += 1) {
    next = evenGameReducer(next, { type: "SPIN_COUNTERCLOCKWISE" });
  }
  return next;
}

test("random count stays within inclusive bounds", () => {
  assert.equal(randomSpinCount(() => 0), MIN_SPIN_COUNT);
  assert.equal(randomSpinCount(() => 0.999999), MAX_SPIN_COUNT);
});

test("exact counts balance and partial counts do not", () => {
  assert.equal(isBalanced(2, 2, 2), true);
  assert.equal(isBalanced(1, 2, 2), false);
  assert.equal(isBalanced(3, 3, 2), false);
});

test("undo and reset affect only the current turn", () => {
  let state = start();
  state = evenGameReducer(state, { type: "SPIN_CLOCKWISE" });
  state = evenGameReducer(state, { type: "UNDO_CLOCKWISE" });
  assert.equal(state.clockwiseCount, 0);

  state = evenGameReducer(state, { type: "SPIN_COUNTERCLOCKWISE" });
  assert.equal(state.counterclockwiseCount, 0);
  state = evenGameReducer(state, { type: "SPIN_CLOCKWISE" });
  state = evenGameReducer(state, { type: "SPIN_COUNTERCLOCKWISE" });
  assert.equal(state.counterclockwiseCount, 1);
  state = evenGameReducer(state, { type: "RESET_TURN" });
  assert.equal(state.counterclockwiseCount, 1);

  state = start();
  state = evenGameReducer(state, { type: "SPIN_COUNTERCLOCKWISE" });
  state = evenGameReducer(state, { type: "RESET_TURN" });
  assert.equal(state.clockwiseCount, 0);
  assert.equal(state.counterclockwiseCount, 0);
});

test("counterclockwise starts only after clockwise and locks clockwise spins", () => {
  let state = start();
  const initial = state;
  state = evenGameReducer(state, { type: "SPIN_COUNTERCLOCKWISE" });
  assert.equal(state, initial);

  state = evenGameReducer(state, { type: "SPIN_CLOCKWISE" });
  state = evenGameReducer(state, { type: "SPIN_COUNTERCLOCKWISE" });
  assert.equal(state.counterclockwiseStarted, true);
  assert.equal(state.counterclockwiseCount, 1);

  state = evenGameReducer(state, { type: "SPIN_CLOCKWISE" });
  assert.equal(state.clockwiseCount, 1);
  state = evenGameReducer(state, { type: "SPIN_COUNTERCLOCKWISE" });
  assert.equal(state.counterclockwiseCount, 2);

  state = evenGameReducer(state, { type: "UNDO_COUNTERCLOCKWISE" });
  state = evenGameReducer(state, { type: "UNDO_CLOCKWISE" });
  state = evenGameReducer(state, { type: "RESET_TURN" });
  state = evenGameReducer(state, { type: "SPIN_CLOCKWISE" });
  assert.equal(state.clockwiseCount, 1);
  assert.equal(state.counterclockwiseCount, 1);
  assert.equal(state.counterclockwiseStarted, true);
});

test("submitting an incomplete round is allowed and records a loss", () => {
  const state = evenGameReducer(start(), { type: "SUBMIT_RESULT" });
  assert.equal(state.phase, "gameOver");
  assert.equal(state.lastResult.balanced, false);
});

test("balanced single-player round increments rounds completed", () => {
  let state = completeRequired(start());
  state = evenGameReducer(state, { type: "SUBMIT_RESULT" });
  assert.equal(state.phase, "result");
  assert.equal(state.lastResult.balanced, true);
  assert.equal(state.players[0].roundsCompleted, 1);
});

test("single-player mismatch ends the run", () => {
  let state = start();
  state = evenGameReducer(state, { type: "SPIN_CLOCKWISE" });
  state = evenGameReducer(state, { type: "SUBMIT_RESULT" });
  assert.equal(state.phase, "gameOver");
  assert.equal(state.lastResult.balanced, false);
});

test("multiplayer mismatch eliminates a player", () => {
  let state = start("multiplayer", ["Ada", "Lin"]);
  state = evenGameReducer(state, { type: "SPIN_CLOCKWISE" });
  state = evenGameReducer(state, { type: "SUBMIT_RESULT" });
  assert.equal(state.players[0].eliminated, true);
  assert.equal(state.phase, "gameOver");
  assert.equal(state.winner, "Lin");
});

test("two mismatching multiplayer players produce a draw", () => {
  let state = start("multiplayer", ["Ada"]);
  state = evenGameReducer(state, { type: "SUBMIT_RESULT" });
  assert.equal(state.phase, "gameOver");
  assert.equal(state.winner, null);
  assert.equal(state.players.every((player) => player.eliminated), true);
});

test("last remaining multiplayer player wins", () => {
  let state = start("multiplayer", ["Ada", "Lin", "Grace"]);
  state = evenGameReducer(state, { type: "SPIN_CLOCKWISE" });
  state = evenGameReducer(state, { type: "SUBMIT_RESULT" });
  assert.equal(state.phase, "result");

  state = evenGameReducer(state, { type: "CONTINUE" });
  state = completeRequired(state);
  state = evenGameReducer(state, { type: "SUBMIT_RESULT" });
  assert.equal(state.phase, "result");
  state = evenGameReducer(state, { type: "CONTINUE" });
  state = completeRequired(state);
  state = evenGameReducer(state, { type: "SUBMIT_RESULT" });
  assert.equal(state.phase, "result");

  state = evenGameReducer(state, { type: "CONTINUE" });
  assert.equal(state.phase, "playing");
});
