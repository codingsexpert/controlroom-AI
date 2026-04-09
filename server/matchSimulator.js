const battingFirstEvents = [
  { runs: 1, wickets: 0, label: 'nudged for a single' },
  { runs: 4, wickets: 0, label: 'crunched for four' },
  { runs: 6, wickets: 0, label: 'launched into the crowd' },
  { runs: 0, wickets: 0, label: 'beaten outside off' },
  { runs: 2, wickets: 0, label: 'quick running brings two' },
  { runs: 0, wickets: 1, label: 'wicket falls under pressure' }
];

const chasingEvents = [
  { runs: 1, wickets: 0, label: 'keeps the board moving' },
  { runs: 4, wickets: 0, label: 'finds the boundary with authority' },
  { runs: 0, wickets: 0, label: 'dot ball, pressure rises' },
  { runs: 2, wickets: 0, label: 'turns the strike over smartly' },
  { runs: 6, wickets: 0, label: 'massive hit into the stands' },
  { runs: 0, wickets: 1, label: 'mistimed and taken in the deep' }
];

function createInitialState() {
  return {
    fixture: {
      title: 'Delhi Capitals vs Gujarat Titans',
      venue: 'Arun Jaitley Stadium, Delhi',
      battingTeam: 'Delhi Capitals',
      bowlingTeam: 'Gujarat Titans',
      startTime: '7:30 PM IST',
      matchDate: '2026-04-08'
    },
    innings: 2,
    target: 186,
    score: {
      runs: 146,
      wickets: 4,
      oversCompleted: 15,
      ballsInOver: 2
    },
    timeline: [
      '15.0: Delhi Capitals are holding the chase together with smart strike rotation.',
      '15.1: A slot ball disappears through extra cover for four.',
      '15.2: Gujarat Titans pull things back with a sharp dot ball.'
    ],
    lastEvent: 'Dot ball tightens the chase for a moment.',
    status: 'Live',
    phase: {
      currentRate: 9.52,
      requiredRate: 9.23
    }
  };
}

function formatOver(oversCompleted, ballsInOver) {
  return `${oversCompleted}.${ballsInOver}`;
}

function updateRates(matchState) {
  const oversBowled = matchState.score.oversCompleted + matchState.score.ballsInOver / 6;
  matchState.phase.currentRate = oversBowled > 0 ? Number((matchState.score.runs / oversBowled).toFixed(2)) : 0;

  if (matchState.innings === 2) {
    const oversRemaining = Math.max(0.1, 20 - oversBowled);
    matchState.phase.requiredRate = Number(
      (Math.max(0, matchState.target - matchState.score.runs) / oversRemaining).toFixed(2)
    );
  } else {
    matchState.phase.requiredRate = 0;
  }
}

function pickEvent(matchState) {
  const pool = matchState.innings === 2 ? chasingEvents : battingFirstEvents;
  const seed = (matchState.score.runs + matchState.score.wickets + matchState.score.oversCompleted * 3) % pool.length;
  return pool[seed];
}

export class MatchSimulator {
  constructor() {
    this.state = createInitialState();
    this.interval = null;
  }

  getState() {
    return JSON.parse(JSON.stringify(this.state));
  }

  step() {
    const state = this.state;

    if (state.score.oversCompleted >= 20 || state.score.wickets >= 10 || state.score.runs >= state.target) {
      state.status = state.score.runs >= state.target ? 'Chase complete' : 'Innings complete';
      return this.getState();
    }

    const event = pickEvent(state);
    state.score.runs += event.runs;
    state.score.wickets = Math.min(10, state.score.wickets + event.wickets);
    state.lastEvent = event.label;
    state.timeline.unshift(
      `${formatOver(state.score.oversCompleted, state.score.ballsInOver)}: ${state.fixture.battingTeam} ${event.label}.`
    );
    state.timeline = state.timeline.slice(0, 6);

    state.score.ballsInOver += 1;
    if (state.score.ballsInOver === 6) {
      state.score.oversCompleted += 1;
      state.score.ballsInOver = 0;
    }

    updateRates(state);

    if (state.score.runs >= state.target) {
      state.status = `${state.fixture.battingTeam} won`;
    } else if (state.score.oversCompleted >= 20 || state.score.wickets >= 10) {
      state.status = 'Innings complete';
    }

    return this.getState();
  }

  start() {
    if (this.interval) {
      return;
    }

    this.interval = setInterval(() => {
      this.step();
    }, 9000);
  }
}
