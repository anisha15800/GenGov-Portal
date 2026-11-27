import { Router } from 'express';
import { createQuery, listQueries } from '../controllers/queryController.js';
import { optionalAuth } from '../middleware/auth.js';

const router = Router();

router.get('/', optionalAuth, listQueries);
router.post('/', optionalAuth, createQuery);

export default router;
