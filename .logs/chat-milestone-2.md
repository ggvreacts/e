# Chat History — Milestone 2

## 2026-12-15

### Turn 1

**User:** Hooray, the game works!…except:

- can’t submit result until it's correct, makeing it impossible to lose
- the counterclockwise icon, though it spins in that direction, isn’t flipped accordingly
- could we also make it so that each round, the user must click the clockwise button first, and then the user is allowed to click the counterclockwise button, and once they do they can only click the counterclockwise button before submitting
- finally, make the colors more stupid
- lez go (log this chat history as `.logs/chat-milestone-2.md` as well)

**Assistant:** Updated the game so results can be submitted at any time, incorrect or incomplete rounds can lose, and the spin controls enforce clockwise-first then counterclockwise-only ordering. Mirrored the counterclockwise icon and changed the palette to clashing neon colors. Added reducer tests for the new sequence and early submission behavior.

Verification: all 10 game reducer tests passed, and the Expo web export completed successfully.

Files changed:

- `TesterProject 2/App.js`
- `TesterProject 2/src/features/even-game/evenGameReducer.js`
- `TesterProject 2/src/features/even-game/evenGameReducer.test.js`
- `.logs/chat-milestone-2.md`
