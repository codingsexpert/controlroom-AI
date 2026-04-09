import express from 'express';
import { buildInsights } from './orchestrator.js';
import { fetchLiveMatchState } from './liveMatch.js';
import { MatchSimulator } from './matchSimulator.js';

const app = express();
const port = Number(process.env.PORT || 3001);
const simulator = new MatchSimulator();
const liveMode = process.env.LIVE_MODE !== 'false';

simulator.start();

app.use(express.json());

async function resolveMatchState() {
  if (!liveMode) {
    return simulator.getState();
  }

  try {
    return await fetchLiveMatchState();
  } catch {
    return simulator.getState();
  }
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.get('/api/match-state', async (_req, res) => {
  res.json(await resolveMatchState());
});

app.get('/api/insights', async (_req, res) => {
  const matchState = await resolveMatchState();
  const insights = await buildInsights(matchState);
  res.json(insights);
});

app.post('/api/match-step', (_req, res) => {
  const matchState = simulator.step();
  res.json(matchState);
});

app.get('/api/dashboard', async (_req, res) => {
  const matchState = await resolveMatchState();
  const insights = await buildInsights(matchState);
  res.json({ matchState, insights });
});

app.listen(port, () => {
  console.log(`API listening on http://localhost:${port}`);
});
