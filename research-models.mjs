// A diagonal synthetic example of the conditional identity, not checkpoint data.
export const SYNTHETIC_SINGULAR_VALUES = Object.freeze([
  4, 3.1, 2.4, 1.8, 1.3, 0.9, 0.55, 0.25,
]);
export const INACCESSIBLE_ERROR = 2.4;

export function conditionalRecovery(rank) {
  if (
    !Number.isInteger(rank) ||
    rank < 0 ||
    rank > SYNTHETIC_SINGULAR_VALUES.length
  ) {
    throw new RangeError("Rank must be an integer between 0 and 8.");
  }
  const tail = SYNTHETIC_SINGULAR_VALUES.slice(rank).reduce(
    (sum, sigma) => sum + sigma ** 2,
    0,
  );
  return {
    rank,
    inaccessible: INACCESSIBLE_ERROR,
    tail,
    distortion: INACCESSIBLE_ERROR + tail,
  };
}

// Mechanism-only assignments: these are not optimized replacement groupings.
export function toyAssignment(banks) {
  const assignments = {
    8: [0, 1, 2, 3, 4, 5, 6, 7],
    5: [0, 1, 2, 2, 3, 3, 3, 4],
    3: [0, 0, 1, 1, 1, 2, 2, 2],
  };
  if (!assignments[banks])
    throw new RangeError("Toy bank count must be 3, 5, or 8.");
  return [...assignments[banks]];
}
