import test from "node:test";
import assert from "node:assert/strict";
import { rankValues, remainingAp, selectableRanks } from "../src/planner.js";

const ranks = ["N", "F", "E", "D", "C", "B", "A", "9", "8", "7", "6", "5", "4", "3", "2", "1"];

test("rank values use Dan-specific stats and fall back to Rank 1", () => {
  const skill = {
    ranks: {
      "1": { ap: 120, str: 10 },
      "Dan 1": { str: 12 },
    },
  };

  assert.deepEqual(rankValues(skill, "Dan 1"), { str: 12 });
  assert.deepEqual(rankValues(skill, "Dan 2"), { ap: 120, str: 10 });
  assert.deepEqual(rankValues(skill, "N"), {});
});

test("selectable ranks stop at the skill's maximum rank", () => {
  assert.deepEqual(
    selectableRanks({ maxRank: "A" }, ranks),
    ["N", "F", "E", "D", "C", "B", "A"],
  );
});

test("Dan 3 is available when Dan 2 training exists", () => {
  assert.deepEqual(
    selectableRanks({ maxRank: "1" }, ranks, { "Dan 2": "Complete" }),
    [...ranks, "Dan 2", "Dan 3"],
  );
});

test("remaining AP subtracts current AP from the target rank AP", () => {
  const skill = {
    maxRank: "1",
    ranks: {
      "1": { ap: 150 },
      "2": { ap: 120 },
      "Dan 1": { ap: 120 },
    },
  };

  assert.equal(remainingAp(skill, null), 150);
  assert.equal(remainingAp(skill, "2"), 30);
  assert.equal(remainingAp(skill, "Dan 1"), 30);
  assert.equal(remainingAp(skill, "1"), 0);
});

test("remaining AP never goes below zero", () => {
  const skill = { maxRank: "1", ranks: { "1": { ap: 50 }, "2": { ap: 75 } } };

  assert.equal(remainingAp(skill, "2"), 0);
});
