function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

export function projectTotal(matchState) {
  const oversBowled = matchState.score.oversCompleted + matchState.score.ballsInOver / 6;
  const oversRemaining = Math.max(0, 20 - oversBowled);
  const wicketsInHand = 10 - matchState.score.wickets;
  const currentRate = oversBowled > 0 ? matchState.score.runs / oversBowled : 0;
  const finishingBoost = wicketsInHand >= 6 ? 1.28 : wicketsInHand >= 4 ? 1.18 : 1.06;
  const extraRuns = oversRemaining * currentRate * finishingBoost;

  return Math.round(matchState.score.runs + extraRuns);
}

export function computeWinProbability(matchState) {
  const wicketsInHand = 10 - matchState.score.wickets;
  const oversBowled = matchState.score.oversCompleted + matchState.score.ballsInOver / 6;
  const oversRemaining = Math.max(0.1, 20 - oversBowled);
  const currentRate = oversBowled > 0 ? matchState.score.runs / oversBowled : 0;

  if (matchState.innings === 1) {
    const projected = projectTotal(matchState);
    const base = 30 + (projected - 165) * 0.8 + wicketsInHand * 2.4;
    return clamp(Math.round(base), 5, 95);
  }

  const runsNeeded = Math.max(0, matchState.target - matchState.score.runs);
  const requiredRate = runsNeeded / oversRemaining;
  const rateGap = currentRate - requiredRate;
  const wicketFactor = wicketsInHand * 5.5;
  const base = 50 + rateGap * 14 + wicketFactor - runsNeeded * 0.12;

  return clamp(Math.round(base), 2, 98);
}

export function describePressure(matchState) {
  const winProbability = computeWinProbability(matchState);

  if (winProbability >= 70) {
    return 'The batting side has control if it avoids a collapse.';
  }

  if (winProbability <= 35) {
    return 'The bowling side is on top and every dot ball hurts now.';
  }

  return 'This is finely balanced and one over can flip the script.';
}
