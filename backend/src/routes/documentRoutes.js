import { Router } from 'express';
import { understandDocument, analyzeVisionDocument, uploadDocument } from '../controllers/documentController.js';

const router = Router();

router.post('/understand', uploadDocument, understandDocument);
router.post('/vision', uploadDocument, analyzeVisionDocument);

export default router;
