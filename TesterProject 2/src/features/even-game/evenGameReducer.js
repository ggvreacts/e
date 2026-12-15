const { randomSpinCount, isBalanced } = require("./evenGameUtils");

function createInitialState(mode = "single") {
  return {
    mode,
    phase: "setup",
    roundNumber: 0,
    requiredCount: randomSpinCount(),
    currentPlayerIndex: 0,
    clockwiseCount: 0,
    counterclockwiseCount: 0,
    counterclockwiseStarted: false,
    players: [],
    winner: null,
    lastResult: null,
  };
}

function startMatch(state, action) {
  const names = action.players || [];
  const players = names.map((name, index) => ({
    id: `player-${index + 1}`,
    name: name.trim(),
    eliminated: false,
    roundsCompleted: 0,
  }));

  return {
    ...state,
    mode: action.mode,
    phase: "playing",
    roundNumber: 1,
    requiredCount: randomSpinCount(),
    currentPlayerIndex: 0,
    clockwiseCount: 0,
    counterclockwiseCount: 0,
    counterclockwiseStarted: false,
    players,
    winner: null,
    lastResult: null,
  };
}

function resetTurn(state) {
  if (state.phase !== "playing" || state.counterclockwiseStarted) return state;
  return {
    ...state,
    clockwiseCount: 0,
    counterclockwiseCount: 0,
    counterclockwiseStarted: false,
  };
}

function spinClockwise(state) {
  if (state.phase !== "playing") return state;
  if (state.counterclockwiseStarted) return state;
  return { ...state, clockwiseCount: state.clockwiseCount + 1 };
}

function spinCounterclockwise(state) {
  if (state.phase !== "playing" || state.clockwiseCount === 0) return state;
  return {
    ...state,
    counterclockwiseCount: state.counterclockwiseCount + 1,
    counterclockwiseStarted: true,
  };
}

function undoCount(state, key) {
  if (state.phase !== "playing") return state;
  if (key === "clockwiseCount" && state.counterclockwiseStarted) return state;
  return { ...state, [key]: Math.max(0, state[key] - 1) };
}

function findNextRemainingIndex(players, fromIndex) {
  for (let offset = 1; offset <= players.length; offset += 1) {
    const index = (fromIndex + offset) % players.length;
    if (!players[index].eliminated) return { index, wrapped: offset > 1 ? true : false };
  }
  return { index: fromIndex, wrapped: true };
}

function submitResult(state) {
  if (state.phase !== "playing") return state;

  const balanced = isBalanced(
    state.clockwiseCount,
    state.counterclockwiseCount,
    state.requiredCount
  );

  if (state.mode === "single") {
    if (!balanced) {
      return {
        ...state,
        phase: "gameOver",
        winner: null,
        lastResult: { balanced: false, name: "You" },
      };
    }
    const players = state.players.map((player, index) =>
      index === 0
        ? { ...player, roundsCompleted: player.roundsCompleted + 1 }
        : player
    );
    return {
      ...state,
      players,
      phase: "result",
      lastResult: { balanced: true, name: "You" },
    };
  }

  const players = state.players.map((player, index) => {
    if (index !== state.currentPlayerIndex) return player;
    return {
      ...player,
      eliminated: !balanced,
      roundsCompleted: balanced ? player.roundsCompleted + 1 : player.roundsCompleted,
    };
  });

  const remaining = players.filter((player) => !player.eliminated);
  if (remaining.length === 0) {
    return {
      ...state,
      players,
      phase: "gameOver",
      winner: null,
      lastResult: { balanced, name: players[state.currentPlayerIndex].name },
    };
  }
  if (remaining.length === 1) {
    return {
      ...state,
      players,
      phase: "gameOver",
      winner: remaining[0].name,
      lastResult: { balanced, name: players[state.currentPlayerIndex].name },
    };
  }

  return {
    ...state,
    players,
    phase: "result",
    lastResult: { balanced, name: players[state.currentPlayerIndex].name },
  };
}

function continueGame(state) {
  if (state.phase === "gameOver") return state;
  if (state.phase !== "result") return state;

  if (state.mode === "single") {
    return {
      ...state,
      phase: "playing",
      roundNumber: state.roundNumber + 1,
      requiredCount: randomSpinCount(),
      clockwiseCount: 0,
      counterclockwiseCount: 0,
      counterclockwiseStarted: false,
      lastResult: null,
    };
  }

  const remaining = state.players.filter((player) => !player.eliminated);
  if (remaining.length <= 1) return state;

  let nextIndex = state.currentPlayerIndex;
  let wrapped = false;
  for (let offset = 1; offset <= state.players.length; offset += 1) {
    const index = (state.currentPlayerIndex + offset) % state.players.length;
    if (!state.players[index].eliminated) {
      nextIndex = index;
      wrapped = index <= state.currentPlayerIndex;
      break;
    }
  }

  const thisWasFullRound = wrapped;
  return {
    ...state,
    phase: "playing",
    roundNumber: thisWasFullRound ? state.roundNumber + 1 : state.roundNumber,
    requiredCount: thisWasFullRound ? randomSpinCount() : state.requiredCount,
    currentPlayerIndex: nextIndex,
    clockwiseCount: 0,
    counterclockwiseCount: 0,
    counterclockwiseStarted: false,
    lastResult: null,
  };
}

function evenGameReducer(state, action) {
  switch (action.type) {
    case "START_MATCH":
      return startMatch(state, action);
    case "SPIN_CLOCKWISE":
      return spinClockwise(state);
    case "SPIN_COUNTERCLOCKWISE":
      return spinCounterclockwise(state);
    case "UNDO_CLOCKWISE":
      return undoCount(state, "clockwiseCount");
    case "UNDO_COUNTERCLOCKWISE":
      return undoCount(state, "counterclockwiseCount");
    case "RESET_TURN":
      return resetTurn(state);
    case "SUBMIT_RESULT":
      return submitResult(state);
    case "CONTINUE":
      return continueGame(state);
    case "PLAY_AGAIN":
      return createInitialState(state.mode);
    case "RESET":
      return createInitialState(action.mode || state.mode);
    default:
      return state;
  }
}

module.exports = {
  createInitialState,
  evenGameReducer,
};
