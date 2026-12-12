import test from "node:test";
import assert from "node:assert/strict";
import {
  conditionalRecovery,
  toyAssignment,
  SYNTHETIC_SINGULAR_VALUES,
  INACCESSIBLE_ERROR,
} from "../research-models.mjs";

test("conditional optimum matches a diagonal matrix construction at every rank", () => {
  // X = [I_8 | 0], Y = [diag(sigma) | sqrt(2.4) e_1].
  // The last sample is outside row(X). Best rank-r approximation keeps r diagonal entries.
  const projectedEnergy = SYNTHETIC_SINGULAR_VALUES.reduce(
    (sum, s) => sum + s * s,
    0,
  );
  for (let rank = 0; rank <= 8; rank++) {
    const recoveredEnergy = SYNTHETIC_SINGULAR_VALUES.slice(0, rank).reduce(
      (sum, s) => sum + s * s,
      0,
    );
    assert.ok(
      Math.abs(
        conditionalRecovery(rank).distortion -
          (INACCESSIBLE_ERROR + projectedEnergy - recoveredEnergy),
      ) < 1e-12,
    );
  }
});
test("adding rank cannot remove input-inaccessible error", () => {
  for (let rank = 0; rank < 8; rank++) {
    const gain =
      conditionalRecovery(rank).distortion -
      conditionalRecovery(rank + 1).distortion;
    assert.ok(Math.abs(gain - SYNTHETIC_SINGULAR_VALUES[rank] ** 2) < 1e-12);
  }
  assert.equal(conditionalRecovery(8).tail, 0);
  assert.equal(conditionalRecovery(8).distortion, 2.4);
  for (const rank of [-1, 0.5, 9, NaN])
    assert.throws(() => conditionalRecovery(rank), RangeError);
});
test("toy sharing preserves depth and uses exactly the requested bank budget", () => {
  for (const banks of [3, 5, 8]) {
    const assignments = toyAssignment(banks);
    assert.equal(assignments.length, 8);
    assert.equal(new Set(assignments).size, banks);
    assert.ok(assignments.every((bank) => bank >= 0 && bank < banks));
  }
  assert.throws(() => toyAssignment(4), RangeError);
});
