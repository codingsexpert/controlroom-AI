const DEFAULT_MATCH_URL =
  process.env.CRICBUZZ_MATCH_URL || 'https://www.cricbuzz.com/live-cricket-scores/149746/dc-vs-gt-14th-match-ipl-2026';

function decodeHtml(text) {
  return text
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractMeta(html, property) {
  const regex = new RegExp(`<meta[^>]+(?:name|property)=["']${property}["'][^>]+content=["']([\\s\\S]*?)["']`, 'i');
  const match = html.match(regex);
  return match ? decodeHtml(match[1]) : null;
}

export function extractScore(scoreText) {
  const match = scoreText.match(/([A-Z]{2,4})\s+(\d+)\/(\d+)\s+\((\d+(?:\.\d+)?)\)/);
  if (!match) {
    return null;
  }

  const overs = Number(match[4]);
  const oversCompleted = Math.floor(overs);
  const ballsInOver = Math.round((overs - oversCompleted) * 10);

  return {
    battingCode: match[1],
    runs: Number(match[2]),
    wickets: Number(match[3]),
    oversCompleted,
    ballsInOver
  };
}

function buildTimeline(description, liveScore) {
  return [
    `${liveScore}: Live from Cricbuzz.`,
    description.split('|').slice(2).join('|').replace(/with live Cricket score[\s\S]*$/i, '').trim(),
    'Real score mode enabled with simulator fallback if the feed drops.'
  ];
}

function inferPhase(score) {
  const overs = score.oversCompleted + score.ballsInOver / 6;
  return {
    currentRate: overs > 0 ? Number((score.runs / overs).toFixed(2)) : 0,
    requiredRate: 0
  };
}

export async function fetchLiveMatchState() {
  const response = await fetch(DEFAULT_MATCH_URL, {
    headers: {
      'User-Agent': 'Mozilla/5.0'
    }
  });

  if (!response.ok) {
    throw new Error(`Live score fetch failed with ${response.status}`);
  }

  const html = await response.text();
  const description = extractMeta(html, 'description');
  const ogTitle = extractMeta(html, 'og:title');
  const pageTitle = html.match(/<title>([\s\S]*?)<\/title>/i)?.[1] ? decodeHtml(html.match(/<title>([\s\S]*?)<\/title>/i)[1]) : null;

  if (!description || !ogTitle || !pageTitle) {
    throw new Error('Live score page missing required metadata');
  }

  const teamsMatch = pageTitle.match(/\|\s*(.+?)\s+vs\s+(.+?),\s+\d+(?:st|nd|rd|th)\s+Match/i);
  const liveScore = description.match(/[A-Z]{2,4}\s+\d+\/\d+\s+\(\d+(?:\.\d+)?\)/)?.[0]?.trim();
  const batters = description.match(/\)\s+\(([\s\S]*?)\)\s+\|/)?.[1]?.replace(/\s+/g, ' ').trim();
  const score = liveScore ? extractScore(liveScore) : null;

  if (!teamsMatch || !score) {
    throw new Error('Unable to parse live score details from Cricbuzz');
  }

  const teamA = teamsMatch[1].trim();
  const teamB = teamsMatch[2].trim();
  const codeMap = {
    DC: teamA,
    GT: teamB
  };
  const battingTeam = codeMap[score.battingCode] || teamA;
  const bowlingTeam = battingTeam === teamA ? teamB : teamA;

  return {
    fixture: {
      title: `${teamA} vs ${teamB}`,
      venue: 'Arun Jaitley Stadium, Delhi',
      battingTeam,
      bowlingTeam,
      startTime: '7:30 PM IST',
      matchDate: '2026-04-08',
      liveSource: 'Cricbuzz'
    },
    innings: 1,
    target: 0,
    score: {
      runs: score.runs,
      wickets: score.wickets,
      oversCompleted: score.oversCompleted,
      ballsInOver: score.ballsInOver
    },
    timeline: buildTimeline(description, liveScore),
    lastEvent: batters ? `Set batters: ${batters}` : 'Live score synced from Cricbuzz.',
    status: 'Live',
    phase: inferPhase(score),
    liveScore,
    liveSummary: description
  };
}
