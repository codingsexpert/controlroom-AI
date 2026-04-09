import { useEffect, useState } from 'react';

const initialData = {
  matchState: null,
  insights: null
};

function formatOvers(score) {
  return `${score.oversCompleted}.${score.ballsInOver}`;
}

function getSentimentTone(label) {
  if (label === 'Confident') return 'from-emerald-400/30 to-emerald-200/10';
  if (label === 'Anxious') return 'from-rose-400/30 to-amber-200/10';
  if (label === 'Tense') return 'from-orange-400/30 to-yellow-200/10';
  return 'from-sky-400/30 to-slate-200/10';
}

function StatCard({ eyebrow, title, value, detail }) {
  return (
    <div className="rounded-3xl border border-white/10 bg-white/6 p-5 shadow-stadium backdrop-blur">
      <p className="text-xs uppercase tracking-[0.24em] text-sky/70">{eyebrow}</p>
      <h3 className="mt-3 text-2xl font-semibold text-white">{title}</h3>
      <p className="mt-4 text-4xl font-black text-gold">{value}</p>
      <p className="mt-3 text-sm text-slate-300">{detail}</p>
    </div>
  );
}

function StrategyCard({ strategy, pressureLine }) {
  return (
    <div className="rounded-[2rem] border border-white/10 bg-gradient-to-br from-fire/20 via-white/5 to-gold/10 p-6 shadow-stadium">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm uppercase tracking-[0.28em] text-orange-100/75">Strategy Agent</p>
          <h2 className="mt-2 text-2xl font-black text-white">{strategy.title}</h2>
        </div>
        <span className="rounded-full bg-black/15 px-3 py-1 text-xs uppercase tracking-[0.2em] text-white/80">{strategy.source}</span>
      </div>
      <p className="mt-4 text-base leading-7 text-slate-100">{strategy.action}</p>
      <p className="mt-4 text-sm text-orange-50/80">{pressureLine}</p>
    </div>
  );
}

function App() {
  const [data, setData] = useState(initialData);
  const [loading, setLoading] = useState(true);
  const [stepping, setStepping] = useState(false);

  async function loadDashboard() {
    const response = await fetch('/api/dashboard');
    const payload = await response.json();
    setData(payload);
    setLoading(false);
  }

  async function handleStep() {
    setStepping(true);
    await fetch('/api/match-step', { method: 'POST' });
    await loadDashboard();
    setStepping(false);
  }

  useEffect(() => {
    loadDashboard();
    const interval = setInterval(loadDashboard, 8000);
    return () => clearInterval(interval);
  }, []);

  if (loading || !data.matchState || !data.insights) {
    return <div className="flex min-h-screen items-center justify-center bg-night text-lg text-white">Loading match engine...</div>;
  }

  const { matchState, insights } = data;
  const overs = formatOvers(matchState.score);
  const chaseText =
    matchState.innings === 2
      ? `${Math.max(0, matchState.target - matchState.score.runs)} needed from ${(20 - (matchState.score.oversCompleted + matchState.score.ballsInOver / 6)).toFixed(1)} overs`
      : `Target estimate: ${insights.projectedScore + 1}`;

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,#164e63,transparent_35%),linear-gradient(135deg,#08131f_0%,#0f2740_45%,#092032_100%)] text-white">
      <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8 lg:px-10">
        <div className="rounded-[2rem] border border-white/10 bg-white/6 p-6 shadow-stadium backdrop-blur-xl">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.36em] text-sky/70">Build with AI: Agentic Premier League</p>
              <h1 className="mt-3 text-4xl font-black tracking-tight text-white sm:text-5xl">{matchState.fixture.title}</h1>
              <p className="mt-3 max-w-2xl text-base text-slate-300">
                {matchState.fixture.venue} · {matchState.fixture.startTime} · {matchState.status} · Commentary and sentiment powered for a live demo flow.
              </p>
              {matchState.fixture.liveSource ? (
                <p className="mt-2 text-sm text-emerald-200/85">Live source: {matchState.fixture.liveSource} with simulator fallback.</p>
              ) : null}
            </div>
            <div className="flex flex-wrap gap-3">
              {!matchState.fixture.liveSource ? (
                <button
                  onClick={handleStep}
                  disabled={stepping}
                  className="rounded-full bg-fire px-5 py-3 text-sm font-semibold text-white transition hover:bg-orange-500 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {stepping ? 'Advancing...' : 'Advance Match'}
                </button>
              ) : null}
              <button
                onClick={loadDashboard}
                className="rounded-full border border-white/15 bg-white/8 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/12"
              >
                Refresh Feed
              </button>
            </div>
          </div>

          <div className="mt-8 grid gap-5 lg:grid-cols-[1.6fr,1fr,1fr]">
            <div className="rounded-[2rem] bg-gradient-to-br from-pitch/80 via-emerald-800/70 to-night p-6 ring-1 ring-white/10">
              <p className="text-sm uppercase tracking-[0.28em] text-emerald-100/70">Live Score</p>
              <div className="mt-5 flex flex-wrap items-end gap-4">
                <div className="text-6xl font-black text-white">
                  {matchState.score.runs}/{matchState.score.wickets}
                </div>
                <div className="pb-2 text-lg text-emerald-100/85">{overs} overs</div>
              </div>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl bg-black/15 p-4">
                  <p className="text-xs uppercase tracking-[0.2em] text-emerald-100/60">Batting</p>
                  <p className="mt-2 text-lg font-semibold text-white">{matchState.fixture.battingTeam}</p>
                </div>
                <div className="rounded-2xl bg-black/15 p-4">
                  <p className="text-xs uppercase tracking-[0.2em] text-emerald-100/60">Bowling</p>
                  <p className="mt-2 text-lg font-semibold text-white">{matchState.fixture.bowlingTeam}</p>
                </div>
              </div>
              <p className="mt-5 text-sm text-emerald-50/80">{chaseText}</p>
            </div>

            <StatCard
              eyebrow="Win Predictor"
              title="Victory Pulse"
              value={`${insights.winProbability}%`}
              detail={insights.pressureLine}
            />
            <StatCard
              eyebrow="Projected Score"
              title={matchState.innings === 2 ? 'Chase Projection' : 'First Innings Finish'}
              value={insights.projectedScore}
              detail={`Current RR ${matchState.phase.currentRate} · Required RR ${matchState.phase.requiredRate}`}
            />
          </div>

          <div className="mt-6 grid gap-5 lg:grid-cols-[1.35fr,0.9fr]">
            <div className="rounded-[2rem] border border-white/10 bg-black/15 p-6">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm uppercase tracking-[0.28em] text-sky/70">AI Commentary</p>
                  <h2 className="mt-2 text-2xl font-bold text-white">Broadcast Feed</h2>
                </div>
                <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs uppercase tracking-[0.2em] text-slate-300">
                  {insights.commentary.source}
                </span>
              </div>
              <div className="mt-6 rounded-[1.5rem] bg-gradient-to-r from-white/8 to-white/4 p-5">
                <p className="text-xl font-semibold leading-8 text-white">{insights.commentary.text}</p>
                <p className="mt-4 text-sm text-slate-300">Latest event: {matchState.lastEvent}</p>
                {matchState.liveScore ? <p className="mt-2 text-sm text-emerald-200/85">Live score sync: {matchState.liveScore}</p> : null}
              </div>
              <div className="mt-5 space-y-3">
                {matchState.timeline.map((item) => (
                  <div key={item} className="rounded-2xl border border-white/8 bg-white/[0.03] px-4 py-3 text-sm text-slate-300">
                    {item}
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-5">
              <StrategyCard strategy={insights.strategy} pressureLine={insights.pressureLine} />

              <div className={`rounded-[2rem] border border-white/10 bg-gradient-to-br ${getSentimentTone(insights.sentiment.label)} p-6`}>
                <p className="text-sm uppercase tracking-[0.28em] text-slate-100/75">Sentiment Meter</p>
                <div className="mt-4 flex items-center justify-between gap-4">
                  <h2 className="text-3xl font-black text-white">{insights.sentiment.label}</h2>
                  <span className="rounded-full bg-black/15 px-3 py-1 text-xs uppercase tracking-[0.2em] text-white/80">
                    {insights.sentiment.source}
                  </span>
                </div>
                <p className="mt-4 text-base text-slate-50/90">{insights.sentiment.summary}</p>
              </div>

              <div className="rounded-[2rem] border border-white/10 bg-black/15 p-6">
                <p className="text-sm uppercase tracking-[0.28em] text-sky/70">Fan Reaction Stream</p>
                <div className="mt-5 space-y-3">
                  {insights.fanReactions.map((reaction) => (
                    <div key={reaction} className="rounded-2xl bg-white/[0.04] px-4 py-3 text-sm text-slate-300">
                      {reaction}
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-[2rem] border border-white/10 bg-white/6 p-6">
                <p className="text-sm uppercase tracking-[0.28em] text-sky/70">Match Engine</p>
                <div className="mt-4 grid grid-cols-2 gap-3 text-sm text-slate-300">
                  <div className="rounded-2xl bg-black/15 p-4">Current RR: {matchState.phase.currentRate}</div>
                  <div className="rounded-2xl bg-black/15 p-4">Required RR: {matchState.phase.requiredRate}</div>
                  <div className="rounded-2xl bg-black/15 p-4">Target: {matchState.target}</div>
                  <div className="rounded-2xl bg-black/15 p-4">Status: {matchState.status}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
