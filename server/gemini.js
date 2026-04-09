function safeParse(text, fallback) {
  try {
    return JSON.parse(text);
  } catch {
    return fallback;
  }
}

function buildFallbackCommentary(matchState, pressureLine) {
  return {
    text: `${matchState.fixture.battingTeam} are ${matchState.score.runs}/${matchState.score.wickets} after ${matchState.score.oversCompleted}.${matchState.score.ballsInOver}. ${pressureLine}`,
    source: 'fallback'
  };
}

function buildFallbackSentiment(matchState, reactions) {
  const label =
    matchState.phase.requiredRate > matchState.phase.currentRate + 1.2 ? 'Anxious' : matchState.score.wickets <= 3 ? 'Confident' : 'Tense';

  return {
    label,
    summary: reactions[0],
    source: 'fallback'
  };
}

function buildFallbackStrategy(matchState) {
  const oversBowled = matchState.score.oversCompleted + matchState.score.ballsInOver / 6;
  const oversRemaining = Number(Math.max(0, 20 - oversBowled).toFixed(1));
  const runsNeeded = Math.max(0, matchState.target - matchState.score.runs);

  let title = 'Keep the chase breathing';
  let action = `Target the gaps for the next ${Math.min(2, Math.max(1, Math.ceil(oversRemaining / 2)))} overs and avoid gifting a wicket.`;

  if (matchState.phase.requiredRate > matchState.phase.currentRate + 1) {
    title = 'Release pressure this over';
    action = `With ${runsNeeded} needed, hunt one boundary early and keep the required rate from spiking.`;
  } else if (matchState.phase.requiredRate <= matchState.phase.currentRate && matchState.score.wickets <= 4) {
    title = 'Control is with the batting side';
    action = `Stay calm, rotate strike, and cash in on one loose ball rather than forcing hero shots.`;
  } else if (matchState.score.wickets >= 6) {
    title = 'Protect the last scoring pair';
    action = 'Preserve wickets, run hard, and take the bigger risk only when the matchup clearly favors it.';
  }

  return {
    title,
    action,
    source: 'fallback'
  };
}

export async function generateGeminiInsights({ matchState, pressureLine, reactions }) {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    return {
      commentary: buildFallbackCommentary(matchState, pressureLine),
      sentiment: buildFallbackSentiment(matchState, reactions),
      strategy: buildFallbackStrategy(matchState)
    };
  }

  const context = {
    fixture: matchState.fixture,
    innings: matchState.innings,
    target: matchState.target,
    score: matchState.score,
    status: matchState.status,
    lastEvent: matchState.lastEvent,
    recentTimeline: matchState.timeline.slice(0, 3),
    rates: matchState.phase,
    fanReactions: reactions
  };

  const prompt = `
You are generating structured cricket insights for a live demo dashboard.
Return only valid JSON with this shape:
{
  "commentary": { "text": "..." },
  "sentiment": { "label": "Confident|Tense|Anxious|Balanced", "summary": "..." },
  "strategy": { "title": "...", "action": "..." }
}

Rules:
- Keep commentary under 28 words.
- Keep sentiment summary under 20 words.
- Keep strategy title under 6 words.
- Keep strategy action under 22 words.
- Use the data provided, do not invent players.
- Make it vivid and broadcast-style but concise.

Context:
${JSON.stringify(context, null, 2)}
`;

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            responseMimeType: 'application/json',
            temperature: 0.6
          }
        })
      }
    );

    if (!response.ok) {
      throw new Error(`Gemini request failed: ${response.status}`);
    }

    const data = await response.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    const parsed = safeParse(text, null);

    if (
      !parsed?.commentary?.text ||
      !parsed?.sentiment?.label ||
      !parsed?.sentiment?.summary ||
      !parsed?.strategy?.title ||
      !parsed?.strategy?.action
    ) {
      throw new Error('Gemini response missing required fields');
    }

    return {
      commentary: { ...parsed.commentary, source: 'gemini' },
      sentiment: { ...parsed.sentiment, source: 'gemini' },
      strategy: { ...parsed.strategy, source: 'gemini' }
    };
  } catch {
    return {
      commentary: buildFallbackCommentary(matchState, pressureLine),
      sentiment: buildFallbackSentiment(matchState, reactions),
      strategy: buildFallbackStrategy(matchState)
    };
  }
}
