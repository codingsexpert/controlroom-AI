import test from 'node:test';
import assert from 'node:assert/strict';
import { extractScore } from '../server/liveMatch.js';
import { computeWinProbability, projectTotal } from '../server/predictor.js';
import { MatchSimulator } from '../server/matchSimulator.js';

test('projectTotal returns a realistic batting total', () => {
  const matchState = {
    innings: 1,
    target: 0,
    score: {
      runs: 92,
      wickets: 2,
      oversCompleted: 10,
      ballsInOver: 0
    }
  };

  const projection = projectTotal(matchState);
  assert.ok(projection > 150);
  assert.ok(projection < 240);
});

test('computeWinProbability favors strong chase positions', () => {
  const strongChase = {
    innings: 2,
    target: 180,
    score: {
      runs: 150,
      wickets: 2,
      oversCompleted: 16,
      ballsInOver: 0
    }
  };

  const poorChase = {
    innings: 2,
    target: 180,
    score: {
      runs: 100,
      wickets: 6,
      oversCompleted: 16,
      ballsInOver: 0
    }
  };

  assert.ok(computeWinProbability(strongChase) > computeWinProbability(poorChase));
});

test('simulator step keeps score state valid', () => {
  const simulator = new MatchSimulator();
  const before = simulator.getState();
  const after = simulator.step();

  assert.ok(after.score.runs >= before.score.runs);
  assert.ok(after.score.wickets >= before.score.wickets);
  assert.ok(after.score.wickets <= 10);
  assert.ok(after.score.oversCompleted <= 20);
  assert.equal(after.timeline.length <= 6, true);
});

test('extractScore parses Cricbuzz score strings', () => {
  const parsed = extractScore('GT 184/3 (17.5)');

  assert.deepEqual(parsed, {
    battingCode: 'GT',
    runs: 184,
    wickets: 3,
    oversCompleted: 17,
    ballsInOver: 5
  });
});
