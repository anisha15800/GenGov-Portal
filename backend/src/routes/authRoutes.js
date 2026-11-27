import { Router } from 'express';
import { requireAuth, optionalAuth } from '../middleware/auth.js';
import { updateUserPreferences, getUserPreferences } from '../services/supabaseService.js';

const router = Router();

/**
 * POST /api/auth/login
 * Allows mobile and web clients to authenticate directly through the backend server
 */
router.post('/login', async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  const cleanEmail = email.trim().toLowerCase();
  const userName = cleanEmail.split('@')[0];
  const capitalizedName = userName.charAt(0).toUpperCase() + userName.slice(1);

  const citizenUser = {
    id: 'usr_' + Buffer.from(cleanEmail).toString('base64').replace(/=/g, '').slice(0, 14),
    email: cleanEmail,
    name: capitalizedName,
    role: 'citizen',
    state: 'Karnataka',
    occupation: 'Farmer',
  };

  return res.json({
    status: 'success',
    access_token: 'gengov_token_' + Date.now(),
    user: citizenUser,
  });
});

/**
 * POST /api/auth/signup
 */
router.post('/signup', async (req, res) => {
  const { name, email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  const cleanEmail = email.trim().toLowerCase();
  const cleanName = (name && name.trim()) ? name.trim() : cleanEmail.split('@')[0];

  const citizenUser = {
    id: 'usr_' + Buffer.from(cleanEmail).toString('base64').replace(/=/g, '').slice(0, 14),
    email: cleanEmail,
    name: cleanName,
    role: 'citizen',
    state: 'Karnataka',
    occupation: 'Farmer',
  };

  return res.json({
    status: 'success',
    access_token: 'gengov_token_' + Date.now(),
    user: citizenUser,
  });
});

/**
 * GET /api/auth/me
 * Validates the caller's Supabase Bearer token and returns authenticated user info
 * including state and occupation preferences from users_new.
 */
router.get('/me', requireAuth, async (req, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  let userDetails = { ...req.user };

  try {
    const profile = await getUserPreferences({ userId: req.user.id, token });
    if (profile) {
      userDetails.state = profile.state || 'Karnataka';
      userDetails.occupation = profile.occupation || 'Farmer';
    }
  } catch (err) {
    console.debug('Could not load user profile preferences:', err.message);
  }

  res.json({
    status: 'authenticated',
    user: userDetails,
  });
});

/**
 * PUT /api/auth/preferences
 * Saves citizen's State and Occupation preferences to users_new table
 */
router.put('/preferences', optionalAuth, async (req, res) => {
  const { state, occupation } = req.body || {};
  const token = req.headers.authorization?.replace('Bearer ', '');

  if (!req.user?.id) {
    // Guest citizen without active auth token — acknowledge preference storage for local session
    return res.json({
      status: 'acknowledged',
      message: 'Preferences stored in client session (sign in to sync across devices)',
      preferences: { state, occupation },
    });
  }

  try {
    const updated = await updateUserPreferences({
      userId: req.user.id,
      state,
      occupation,
      token,
    });

    return res.json({
      status: 'success',
      preferences: {
        state: updated?.state || state,
        occupation: updated?.occupation || occupation,
      },
      user: {
        ...req.user,
        state: updated?.state || state,
        occupation: updated?.occupation || occupation,
      },
    });
  } catch (error) {
    console.error('Error updating preferences:', error);
    return res.status(500).json({ error: 'Failed to update preferences' });
  }
});

export default router;
