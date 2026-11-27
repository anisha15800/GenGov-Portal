// Audio TTS Routes for GenGov AI (V3)
import { Router } from 'express';
import { generateSpeechAudio } from '../services/ttsService.js';

const router = Router();

async function handleTtsRequest(req, res) {
  try {
    const text = (req.method === 'POST' ? req.body?.text : req.query?.text) || '';
    const language = (req.method === 'POST' ? req.body?.language : req.query?.lang) || 'en';

    if (!text || !text.trim()) {
      return res.status(400).json({ message: 'Text query parameter is required for TTS' });
    }

    const { audioBuffer, contentType, detectedLang } = await generateSpeechAudio({
      text,
      language,
    });

    res.set({
      'Content-Type': contentType,
      'Content-Length': audioBuffer.length,
      'Cache-Control': 'public, max-age=86400',
      'X-Detected-Language': detectedLang,
    });

    res.send(audioBuffer);
  } catch (error) {
    console.error('[Audio Route Error]:', error.message || error);
    res.status(500).json({ message: 'Audio synthesis failed', error: error.message });
  }
}

router.get('/tts', handleTtsRequest);
router.post('/tts', handleTtsRequest);

export default router;

