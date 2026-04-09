const positive = [
  'Virat is pacing this chase like a pro.',
  'This partnership is calming the dressing room and the fans.',
  'Boundary pressure is building nicely for the batting side.',
  'The batting unit looks in control if they avoid one big mistake.'
];

const neutral = [
  'It still feels balanced, one strong over can swing the game.',
  'Fans are split on whether this total is enough.',
  'The match is sitting on a tactical knife edge right now.',
  'Both teams still have a path if they own the next phase.'
];

const negative = [
  'Dot balls are creating panic in the chase.',
  'Fans are nervous about a middle-order wobble.',
  'That wicket has changed the mood in a hurry.',
  'The bowling side has dragged momentum back with discipline.'
];

export function buildFanReactionContext(matchState) {
  const pressure = matchState.phase.requiredRate > matchState.phase.currentRate + 1.2;
  const lostWickets = matchState.score.wickets >= 5;
  const sentimentPool = pressure || lostWickets ? negative : matchState.score.wickets >= 3 ? neutral : positive;

  return [
    sentimentPool[(matchState.score.oversCompleted + matchState.score.wickets) % sentimentPool.length],
    neutral[(matchState.score.runs + matchState.score.wickets) % neutral.length],
    positive[(matchState.score.runs + matchState.score.oversCompleted) % positive.length]
  ];
}
