# Even Steven's Stupid Spinning Game

## Overview

Build “# - # = 0,” also known as Even Game or Even Steven's Stupid Spinning Game.

A round has a randomly generated spin count between 2 and 20. The player(s) spin in one direction, then spin the same number of times in the opposite direction. A player is balanced only when clockwise and counterclockwise counts match exactly.

The app will use Expo and React Native, support Android and iOS, and use on-screen controls. There is no round timer.

## Core Modes

### Single-player

- Play consecutive rounds.
- The spin count changes randomly after each balanced round.
- An incorrect result eliminates the player and ends the run.
- Display the number of rounds completed and the highest round count reached.

### Local multiplayer

- Enter 2 or more player names before starting.
- All remaining players receive the same spin count for a round.
- Players complete a round one at a time on the same device.
- After a player submits, the app indicates whether that player balanced correctly.
- Incorrect players are eliminated.
- If only one player remains, that player wins.
- If no players remain, announce a draw and allow replay.
- Remove eliminated players from subsequent rounds.

## Game Rules

1. The app randomly selects an integer from 2 through 20.
2. The app displays the required count for the current round.
3. A player presses the clockwise control for the required number of spins.
4. The player presses the counterclockwise control for the required number of spins.
5. The app balances if both counters equal the required number exactly.
6. The app presents the next random count only after the round is resolved.
7. Counts may be corrected by an undo action and reset for the current turn.

## User Flow

### Home

- Display game title.
- Provide options for Single Player and Local Multiplayer.
- Provide a How to Play action.

### Player Setup

- For local multiplayer, add and remove 2 or more named players.
- Prevent duplicate or empty names.
- Start the match once the player list is valid.

### Round

- Display the active player name.
- Display the required spin count.
- Display clockwise and counterclockwise progress.
- Display two large controls:
  - `Spin Clockwise`
  - `Spin Counterclockwise`
- Provide `Undo` and `Reset Turn` controls.
- Provide a `Submit Result` action.
- Disable submission while either count is incomplete or while a turn is already resolving.

### Result

- Clearly display balanced or eliminated status.
- Balanced: show the result and continue button.
- Eliminated: show the result and continue button.
- At match end: show the winner and an option to play again.

## State Model

Use a small state machine or reducer instead of spreading round logic across components.

Suggested state:

- `mode`: `single` or `multiplayer`
- `phase`: `setup`, `playing`, `result`, or `gameOver`
- `roundNumber`
- `requiredCount`
- `currentPlayerIndex`
- `clockwiseCount`
- `counterclockwiseCount`
- `players`
- `winner`

Suggested player shape:

```ts
type Player = {
  id: string;
  name: string;
  eliminated: boolean;
  roundsCompleted: number;
};
```

Round resolution should be derived from:

```ts
clockwiseCount === requiredCount &&
counterclockwiseCount === requiredCount
```

No point is awarded or elimination performed until the result is submitted.

## Architecture

Use a feature-oriented structure:

```text
app/
  index.tsx
  setup.tsx
  game.tsx
src/
  components/
  features/even-game/
    evenGameReducer.ts
    evenGameTypes.ts
    evenGameUtils.ts
    evenGameReducer.test.ts
  hooks/
  theme/
```

Recommended dependencies:

- Expo Router for navigation
- React Native `Pressable` and `Text`
- `expo-haptics` for optional button feedback
- `expo-av` or no audio initially
- React Native Reanimated only if the spin animation is necessary

Keep the first implementation dependency-light. State and navigation should not depend on animation libraries.

## Spin Interaction and Animation

- Buttons increment their respective counter immediately.
- Add a short, low-amplitude spin icon animation between 150 ms and 300 ms.
- Never animate in a loop or make movement so fast that it may cause discomfort.
- Respect reduced motion settings with `AccessibilityInfo.isReduceMotionEnabled`.
- Add visible count and text updates in addition to animation.
- Use haptic feedback only as a short light tap and provide no repeated haptic loop.

## Accessibility

- Large, clearly labeled controls and adequate hit areas.
- Separate clockwise and counterclockwise controls.
- Screen-reader labels describing each action and updated counter values.
- No interaction that relies on color alone.
- A high-contrast status indicator.
- Support dynamic text and landscape/portrait layouts.

## Safety

Include a brief warning in How to Play: stop if dizzy, discomfort occurs, or it is unsafe to spin or rotate. Use only in a safe, open environment. This is an interface prototype first; the app does not need to use device motion.

## Technical Decisions

- Use TypeScript.
- Use a reducer for deterministic game transitions.
- Generate the next count in a pure utility function.
- Use a cryptographically secure or standard random source only for count generation.
- Persist the in-progress game only if later requirements call for it.
- Keep state local to the app; no backend is required.
- Use fixed values for a complete initial UI pass, then wire random generation.

## Implementation Phases

### 1. Project setup

- Create or verify the Expo app structure.
- Add Expo Router.
- Add basic theme values and shared components.

### 2. Game logic

- Implement types and pure utilities.
- Implement the reducer.
- Add unit tests for exact balance, undo, reset, elimination, and winner selection.

### 3. Single-player UI

- Build home, how-to-play, game, result, and game-over screens.
- Add random round counts and run tracking.

### 4. Multiplayer UI

- Build player setup.
- Track eliminations and remaining players.
- Implement round turn transitions and winner announcement.

### 5. Interaction polish

- Add restrained spin animations.
- Add haptics.
- Add accessibility labels and reduced-motion handling.

### 6. Verification

- Test Android and iOS layouts.
- Test 2- and 20-spin boundaries.
- Test exact-match success and mismatch failure.
- Test single-player game-over behavior.
- Test multiplayer with no remaining or one remaining player.
- Test undo and reset edge cases.
- Run lint, typecheck, and unit tests.

## Test Cases

### Game logic

- Random count remains within the inclusive range 2-20.
- One clockwise increment does not balance.
- A complete clockwise and counterclockwise sequence balances.
- Mismatches eliminate a player.
- A player can undo or reset only the current turn.
- The last remaining player wins.
- A single-player mismatch ends the run.
- A correctly balanced single-player round increments the round count.

### UI

- Submission is unavailable before exact counts are reached.
- Result screen distinguishes balanced and eliminated states.
- Multiplayer turn handoff has the active player's name.
- Eliminated players do not receive later turns.
- Playing again resets all transient round state.

## Acceptance Criteria

- Runs in Expo on both Android and iOS.
- Supports single-player and local multiplayer modes.
- Generates a random required count from 2 through 20 after every completed round.
- Uses exact clockwise and counterclockwise matching.
- Eliminates incorrect players and declares the last remaining player the winner.
- Ends a single-player run after an incorrect result.
- Uses on-screen buttons with readable counts and restrained animation.
- Includes How to Play and replay behavior.
- Has passing unit tests for core game transitions.

is not ai slop but like when you read it you know it's ai :[