export const GameConfig = {
  healingPotionCost: 50,
  cheapItemCost: 100,
  expensiveItemCost: 300,
  reputationThreshold: 5,
  targetScore: 10000,
  baseLifeThreshold: 3,
  apiTimeout: 5000,
  requestDelay: 300, 
  maxRetries: 3,
  defaultApiBase: process.env.DRAGONS_API_BASE || 'https://dragonsofmugloar.com/api/v2'
};
