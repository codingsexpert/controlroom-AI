import { buildFanReactionContext } from './fanReactions.js';
import { generateGeminiInsights } from './gemini.js';
import { computeWinProbability, describePressure, projectTotal } from './predictor.js';

export async function buildInsights(matchState) {
  const projectedScore = projectTotal(matchState);
  const winProbability = computeWinProbability(matchState);
  const pressureLine = describePressure(matchState);
  const reactions = buildFanReactionContext(matchState);
  const ai = await generateGeminiInsights({ matchState, pressureLine, reactions });

  return {
    winProbability,
    projectedScore,
    pressureLine,
    commentary: ai.commentary,
    sentiment: ai.sentiment,
    strategy: ai.strategy,
    fanReactions: reactions
  };
}
