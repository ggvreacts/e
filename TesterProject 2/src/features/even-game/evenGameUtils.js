const MIN_SPIN_COUNT = 2;
const MAX_SPIN_COUNT = 20;

function randomSpinCount(random = Math.random) {
  return MIN_SPIN_COUNT + Math.floor(random() * (MAX_SPIN_COUNT - MIN_SPIN_COUNT + 1));
}

function isBalanced(clockwiseCount, counterclockwiseCount, requiredCount) {
  return (
    clockwiseCount === requiredCount &&
    counterclockwiseCount === requiredCount
  );
}

module.exports = {
  MIN_SPIN_COUNT,
  MAX_SPIN_COUNT,
  randomSpinCount,
  isBalanced,
};
