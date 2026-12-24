export function rankValues(skill, rank) {
  const effectiveRank = rank?.startsWith("Dan ") ? "1" : rank;
  return skill.ranks[rank] || skill.ranks[effectiveRank] || {};
}

export function selectableRanks(skill, ranks, skillTraining = {}) {
  const maxRank = skill.maxRank || "1";
  const standardRanks = ranks.slice(0, ranks.indexOf(maxRank) + 1);
  const danRanks = ["Dan 1", "Dan 2"].filter((rank) =>
    Object.hasOwn(skillTraining, rank)
  );
  if (Object.hasOwn(skillTraining, "Dan 2")) {
    danRanks.push("Dan 3");
  }
  return [...standardRanks, ...danRanks];
}

export function remainingAp(skill, rank) {
  const targetRank = skill.maxRank || "1";
  const targetAp = Number(skill.ranks[targetRank]?.ap || 0);
  const currentAp = Number(rankValues(skill, rank).ap || 0);
  return Math.max(0, targetAp - currentAp);
}
