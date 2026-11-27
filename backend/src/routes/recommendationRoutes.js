import { Router } from 'express';
import { getRecommendations, searchSchemesWithAi } from '../services/recommendationService.js';

const router = Router();

/**
 * GET /api/recommendations
 * Filter schemes by State, Occupation, Status (existing/upcoming), Level (Central/State), and Search keyword
 */
router.get('/', async (req, res) => {
  try {
    const result = await getRecommendations(req.query);
    res.json(result);
  } catch (error) {
    console.error('Error fetching recommendations:', error);
    res.status(500).json({ error: 'Failed to fetch recommendations' });
  }
});

/**
 * POST /api/recommendations/ai-search
 * AI-powered natural language scheme search with intent analysis and relevance scoring
 */
router.post('/ai-search', async (req, res) => {
  try {
    const { query, state, occupation, status, level } = req.body || {};
    const result = await searchSchemesWithAi({
      query,
      state,
      occupation,
      status,
      level,
    });
    res.json(result);
  } catch (error) {
    console.error('Error executing AI scheme search:', error);
    res.status(500).json({ error: 'Failed to execute AI scheme search' });
  }
});

export default router;
