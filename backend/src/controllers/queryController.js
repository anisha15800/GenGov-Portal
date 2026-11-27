// Query Controller for GenGov AI (V2 Live Gemini)
// Connects Live Gemini AI with Session-Based Context Retention & Supabase Storage

import { resolveWithAI } from '../services/aiService.js';
import { saveQueryRecord, listUserQueries, getRecentQueryContext } from '../services/supabaseService.js';

// In-memory conversation context store for active sessions
const sessionTurnsCache = new Map();

export function getSessionHistory(sessionId) {
  if (!sessionId) return [];
  if (!sessionTurnsCache.has(sessionId)) {
    sessionTurnsCache.set(sessionId, []);
  }
  return sessionTurnsCache.get(sessionId);
}

export function appendSessionTurn(sessionId, queryText, aiResult) {
  if (!sessionId) return;
  const turns = getSessionHistory(sessionId);
  const answerText = aiResult.answer || aiResult.structuredResult?.summary || '';
  turns.push({
    query: queryText,
    answer: answerText,
    domain: aiResult.domain,
    timestamp: new Date().toISOString(),
  });
  // Keep last 10 turns per session
  if (turns.length > 10) {
    turns.shift();
  }
  sessionTurnsCache.set(sessionId, turns);
}

export async function createQuery(req, res, next) {
  try {
    const { text, language = 'en', sessionId: clientSessionId } = req.body;
    if (!text?.trim()) {
      return res.status(400).json({ message: 'Query text is required' });
    }

    const token = req.headers.authorization?.replace('Bearer ', '');
    const userProfile = req.user || { id: null, name: 'Citizen', role: 'citizen' };

    // Determine session ID
    const sessionId = clientSessionId || userProfile.id || 'default-session';

    // 1. Retrieve session history for multi-turn context
    let conversationHistory = getSessionHistory(sessionId);

    // If session memory is empty and user is logged in, pull from Supabase
    if (conversationHistory.length === 0 && userProfile.id) {
      conversationHistory = await getRecentQueryContext({
        userId: userProfile.id,
        token,
        limit: 5,
      });
    }

    console.log(`[Query Controller] Resolving query "${text}" with ${conversationHistory.length} context turns...`);

    // 2. Run Live Grounded Gemini AI with context
    const aiResult = await resolveWithAI(text, language, userProfile, conversationHistory);

    // 3. Save turn to session memory
    appendSessionTurn(sessionId, text, aiResult);

    // 4. Save record to Supabase (queries_new)
    const savedRecord = await saveQueryRecord({
      userId: userProfile.id,
      queryText: text,
      language,
      answer: aiResult.answer,
      confidence: aiResult.confidence,
      domain: aiResult.domain,
      structuredResult: aiResult.structuredResult,
      token,
    });

    res.status(201).json({
      ...savedRecord,
      sessionId,
      answer: aiResult.answer,
      speechTranscript: aiResult.speechTranscript || aiResult.structuredResult?.speechTranscript || aiResult.answer,
      domain: aiResult.domain,
      structuredResult: aiResult.structuredResult,
      provider: aiResult.provider,
      missingKey: aiResult.missingKey || false,
    });
  } catch (error) {
    console.error('[Query Controller Error]:', error.message || error);
    res.status(500).json({
      message: error.message || 'Error communicating with Live Gemini AI',
      error: error.message,
    });
  }
}

export async function listQueries(req, res, next) {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    const userId = req.user?.id;

    const queries = await listUserQueries({
      userId,
      token,
      limit: 20,
    });

    res.json(queries);
  } catch (error) {
    next(error);
  }
}
