// Supabase Service for GenGov AI Backend
// Handles queries and user data persistence in Supabase PostgreSQL (queries_new)

const SUPABASE_URL = (
  process.env.SUPABASE_URL ||
  process.env.NEXT_PUBLIC_SUPABASE_URL ||
  'https://gstjeacgctzmsdzrxjdd.supabase.co'
).replace(/\/$/, '');

const SUPABASE_ANON_KEY = (
  process.env.SUPABASE_ANON_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  'sb_publishable_WQ1chRkoyPtiCe8uGD1wGg_4zgnU-H3'
);

function getHeaders(token = null) {
  const headers = {
    'apikey': SUPABASE_ANON_KEY,
    'Content-Type': 'application/json',
    'Prefer': 'return=representation',
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
}

/**
 * Save a new query and AI resolution to `queries_new`
 */
export async function saveQueryRecord({ userId, queryText, language, answer, confidence, domain, structuredResult, token }) {
  const payload = {
    user_id: userId || null,
    query_text: queryText,
    language: language || 'en',
    answer: answer || '',
    confidence: confidence || 0.95,
    domain: domain || 'General',
    structured_result: structuredResult || {},
    status: 'resolved',
  };

  try {
    const response = await fetch(`${SUPABASE_URL}/rest/v1/queries_new`, {
      method: 'POST',
      headers: getHeaders(token),
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errText = await response.text();
      console.warn('Supabase saveQuery warning:', response.status, errText);
      // Return payload as memory object if table is not yet created in Supabase
      return { id: `local-${Date.now()}`, ...payload, created_at: new Date().toISOString() };
    }

    const inserted = await response.json();
    return Array.isArray(inserted) && inserted.length > 0 ? inserted[0] : payload;
  } catch (error) {
    console.warn('Supabase saveQuery network note:', error.message);
    return { id: `local-${Date.now()}`, ...payload, created_at: new Date().toISOString() };
  }
}

/**
 * Fetch recent queries for a user from `queries_new`
 */
export async function listUserQueries({ userId, token, limit = 20 }) {
  try {
    let url = `${SUPABASE_URL}/rest/v1/queries_new?select=*&order=created_at.desc&limit=${limit}`;
    if (userId) {
      url += `&user_id=eq.${encodeURIComponent(userId)}`;
    }

    const response = await fetch(url, {
      method: 'GET',
      headers: getHeaders(token),
    });

    if (!response.ok) {
      console.warn('Supabase listQueries warning:', response.status);
      return [];
    }

    const data = await response.json();
    return Array.isArray(data) ? data : [];
  } catch (error) {
    console.warn('Supabase listQueries network note:', error.message);
    return [];
  }
}

/**
 * Retrieve recent turns for context augmentation
 */
export async function getRecentQueryContext({ userId, token, limit = 3 }) {
  if (!userId) return [];
  const list = await listUserQueries({ userId, token, limit });
  return list.map(q => ({
    query: q.query_text,
    answer: q.answer,
    domain: q.domain,
  }));
}

/**
 * Fetch schemes from `schemes_new` table in Supabase
 */
export async function fetchSchemesFromSupabase({ state, occupation } = {}) {
  try {
    let url = `${SUPABASE_URL}/rest/v1/schemes_new?select=*`;
    if (occupation && occupation !== 'All' && occupation !== 'Any') {
      url += `&occupation=ilike.*${encodeURIComponent(occupation)}*`;
    }

    const response = await fetch(url, {
      method: 'GET',
      headers: getHeaders(),
    });

    if (!response.ok) {
      return [];
    }

    const data = await response.json();
    return Array.isArray(data) ? data : [];
  } catch (error) {
    console.debug('Supabase fetchSchemes note:', error.message);
    return [];
  }
}

/**
 * Update user state and occupation preferences in `users_new` table
 */
export async function updateUserPreferences({ userId, state, occupation, token }) {
  if (!userId) {
    throw new Error('User ID is required to update preferences');
  }

  const payload = {
    updated_at: new Date().toISOString(),
  };
  if (state) payload.state = state;
  if (occupation) payload.occupation = occupation;

  try {
    const response = await fetch(`${SUPABASE_URL}/rest/v1/users_new?id=eq.${encodeURIComponent(userId)}`, {
      method: 'PATCH',
      headers: {
        ...getHeaders(token),
        'Prefer': 'return=representation',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errText = await response.text();
      console.warn('Supabase updateUserPreferences error:', response.status, errText);
      return { id: userId, state, occupation, fallback: true };
    }

    const data = await response.json();
    return Array.isArray(data) && data.length > 0 ? data[0] : { id: userId, state, occupation };
  } catch (error) {
    console.warn('Supabase updateUserPreferences network note:', error.message);
    return { id: userId, state, occupation, fallback: true };
  }
}

/**
 * Get user state and occupation preferences from `users_new` table
 */
export async function getUserPreferences({ userId, token }) {
  if (!userId) return null;

  try {
    const response = await fetch(`${SUPABASE_URL}/rest/v1/users_new?id=eq.${encodeURIComponent(userId)}&select=id,name,email,state,occupation,role`, {
      method: 'GET',
      headers: getHeaders(token),
    });

    if (!response.ok) {
      return null;
    }

    const data = await response.json();
    return Array.isArray(data) && data.length > 0 ? data[0] : null;
  } catch (error) {
    console.debug('Supabase getUserPreferences note:', error.message);
    return null;
  }
}


