// GenGov AI - High-Fidelity Multi-Lingual Indian Audio Speech Synthesis Service (V3)
// Provides crystal-clear native speech playback for Hindi, Kannada, Bengali, Tamil, Telugu, English, etc.

const SCRIPT_RANGES = {
  hi: /[\u0904-\u0939]/, // Devanagari letters (Hindi, Marathi)
  bn: /[\u0985-\u09B9]/, // Bengali letters
  kn: /[\u0C85-\u0CB9]/, // Kannada letters
  ta: /[\u0B85-\u0BB9]/, // Tamil letters
  te: /[\u0C05-\u0C39]/, // Telugu letters
  gu: /[\u0A85-\u0AB9]/, // Gujarati letters
  ml: /[\u0D05-\u0D39]/, // Malayalam letters
};

const CLOSING_QUERIES = {
  hi: 'क्या आपका कोई और सवाल या पूछताछ है?',
  kn: 'ನಿಮಗೆ ಇನ್ನೇನಾದರೂ ಪ್ರಶ್ನೆಗಳಿವೆಯೇ?',
  bn: 'আপনার কি আরও কোনো প্রশ্ন বা জিজ্ঞাসা আছে?',
  ta: 'உங்களுக்கு வேறு ஏதேனும் கேள்விகள் உள்ளதா?',
  te: 'మీకు ఇంకా ఏవైనా సందేಹాలు ఉన్నాయా?',
  gu: 'શું તમારી પાસે કોઈ વધુ પ્રશ્નો છે?',
  mr: 'तुमचा आणखी काही प्रश्न किंवा चौकशी आहे का?',
  en: 'Do you have any more queries or questions?',
};

// In-memory cache for generated MP3 buffers (keyed by text + lang)
const audioBufferCache = new Map();

/**
 * Automatically detect script language from content
 */
export function detectScriptLanguage(text, defaultLang = 'en') {
  if (!text) return defaultLang || 'en';
  const cleanLang = (defaultLang || '').toLowerCase().split('-')[0];

  // If requested language matches script, honor it
  if (cleanLang && SCRIPT_RANGES[cleanLang] && SCRIPT_RANGES[cleanLang].test(text)) {
    return cleanLang;
  }

  // Otherwise detect from actual script characters
  for (const [lang, regex] of Object.entries(SCRIPT_RANGES)) {
    if (regex.test(text)) {
      return lang;
    }
  }

  return cleanLang || 'en';
}

/**
 * Split long text into natural sentences of <= 180 characters each
 */
function splitTextIntoSentences(text) {
  if (!text) return [];

  // Match sentences ending with danda (।), period, question mark, or exclamation mark
  const rawSegments = text.match(/[^।?!.,;:\n]+[।?!.,;:\n]?/g) || [text];
  const results = [];

  for (const seg of rawSegments) {
    const trimmed = seg.trim();
    if (!trimmed) continue;

    if (trimmed.length <= 180) {
      results.push(trimmed);
    } else {
      // Split by words
      const words = trimmed.split(' ');
      let current = '';
      for (const w of words) {
        if ((current + ' ' + w).trim().length <= 180) {
          current = (current + ' ' + w).trim();
        } else {
          if (current) results.push(current);
          current = w;
        }
      }
      if (current) results.push(current);
    }
  }

  return results.length > 0 ? results : [text.slice(0, 180)];
}

/**
 * Generate native MP3 audio buffer for given text in Indian or English languages
 */
export async function generateSpeechAudio({ text, language = 'en' }) {
  if (!text || !text.trim()) {
    throw new Error('Text is required for audio synthesis');
  }

  // 1. Clean text: strip raw URLs, markdown, brackets
  let cleanText = text
    .replace(/```[\s\S]*?```/g, '')
    .replace(/https?:\/\/[^\s]+/g, 'official portal')
    .replace(/[*#_`~>\[\]\(\)\{\}]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  // 2. Detect script language from actual characters
  const detectedLang = detectScriptLanguage(cleanText, language);

  // 3. Ensure closing query prompt is present at end
  const lower = cleanText.toLowerCase();
  const hasQuestion =
    lower.includes('queries') ||
    lower.includes('questions') ||
    lower.includes('सवाल') ||
    lower.includes('पूछताछ') ||
    lower.includes('प्रश्न') ||
    lower.includes('ಪ್ರಶ್ನೆ') ||
    lower.includes('প্রশ্ন') ||
    lower.endsWith('?');

  if (!hasQuestion) {
    const closing = CLOSING_QUERIES[detectedLang] || CLOSING_QUERIES.en;
    cleanText = `${cleanText} ${closing}`;
  }

  // Check cache
  const cacheKey = `${detectedLang}::${cleanText}`;
  if (audioBufferCache.has(cacheKey)) {
    return {
      audioBuffer: audioBufferCache.get(cacheKey),
      contentType: 'audio/mpeg',
      detectedLang,
    };
  }

  // 4. Split into sentence chunks
  const segments = splitTextIntoSentences(cleanText);
  const chunks = [];

  for (const segment of segments) {
    const trimmed = segment.trim();
    if (!trimmed) continue;

    const ttsUrl = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(trimmed)}&tl=${detectedLang}&client=tw-ob`;

    try {
      const response = await fetch(ttsUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          'Referer': 'https://translate.google.com/',
        },
      });

      if (response.ok) {
        const arrayBuf = await response.arrayBuffer();
        chunks.push(Buffer.from(arrayBuf));
      } else {
        console.warn(`[TTS] Failed segment for ${detectedLang}: status ${response.status}`);
      }
    } catch (err) {
      console.warn(`[TTS] Error fetching chunk for ${detectedLang}:`, err.message);
    }
  }

  if (chunks.length === 0) {
    throw new Error('Failed to generate speech audio chunks');
  }

  const combinedBuffer = Buffer.concat(chunks);

  // Cache buffer (limit cache size to 50 items to avoid RAM bloat)
  if (audioBufferCache.size > 50) {
    const firstKey = audioBufferCache.keys().next().value;
    audioBufferCache.delete(firstKey);
  }
  audioBufferCache.set(cacheKey, combinedBuffer);

  return {
    audioBuffer: combinedBuffer,
    contentType: 'audio/mpeg',
    detectedLang,
  };
}
