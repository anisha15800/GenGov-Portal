// GenGov AI - Voice Engine Service (Version 3)
// Multi-Tier Speech Engine: High-Fidelity Native Indian Audio Stream + Web Speech API Fallback

const SCRIPT_RANGES = {
  hi: /[\u0904-\u0939]/, // Devanagari letters (Hindi, Marathi)
  bn: /[\u0985-\u09B9]/, // Bengali letters
  kn: /[\u0C85-\u0CB9]/, // Kannada letters
  ta: /[\u0B85-\u0BB9]/, // Tamil letters
  te: /[\u0C05-\u0C39]/, // Telugu letters
  gu: /[\u0A85-\u0AB9]/, // Gujarati letters
  ml: /[\u0D05-\u0D39]/, // Malayalam letters
};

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

const LANGUAGE_CODE_MAP = {
  en: 'en-IN',
  hi: 'hi-IN',
  kn: 'kn-IN',
  bn: 'bn-IN',
  ta: 'ta-IN',
  te: 'te-IN',
  mr: 'mr-IN',
  gu: 'gu-IN',
};

const CLOSING_QUERIES = {
  en: 'Do you have any more queries or questions?',
  hi: 'क्या आपका कोई और सवाल या पूछताछ है?',
  kn: 'ನಿಮಗೆ ಇನ್ನೇನಾದರೂ ಪ್ರಶ್ನೆಗಳಿವೆಯೇ?',
  bn: 'আপনার কি আরও কোনো প্রশ্ন বা জিজ্ঞাসা আছে?',
  ta: 'உங்களுக்கு வேறு ஏதேனும் கேள்விகள் உள்ளதா?',
  te: 'మీకు ఇంకా ఏవైనా సందేహాలు ఉన్నాయా?',
  mr: 'तुमची आणखी काही चौकशी किंवा प्रश्न आहेत का?',
  gu: 'શું તમારી પાસે કોઈ વધુ પ્રશ્નો છે?',
};

const COMPLETION_KEYWORDS = [
  'thank you',
  'thanks',
  'that is all',
  "that's all",
  'done',
  'bye',
  'goodbye',
  'bas itna hi',
  'dhanyavad',
  'dhanyawad',
  'धन्यवाद',
  'बस इतना ही',
  'ಧನ್ಯವಾದ',
  'ಸಾಕು',
];

class VoiceEngine {
  constructor() {
    const SpeechRecognition =
      typeof window !== 'undefined'
        ? window.SpeechRecognition || window.webkitSpeechRecognition
        : null;

    this.SpeechRecognition = SpeechRecognition;
    this.recognition = null;
    this.isListening = false;
    this.currentUtterance = null;
    this.currentAudio = null;
    this.audioBlobUrl = null;
    this.activeSession = false;
    this.voices = [];

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      this.loadVoices();
      window.speechSynthesis.onvoiceschanged = () => this.loadVoices();
    }
  }

  loadVoices() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      this.voices = window.speechSynthesis.getVoices() || [];
    }
  }

  isSpeechRecognitionSupported() {
    return Boolean(this.SpeechRecognition);
  }

  isSpeechSynthesisSupported() {
    return typeof window !== 'undefined' && 'speechSynthesis' in window;
  }

  getBestVoice(langCode) {
    if (!this.voices || this.voices.length === 0) {
      this.loadVoices();
    }
    const target = (langCode || 'en-IN').toLowerCase();
    const primary = target.split('-')[0];

    // 1. Exact match e.g. hi-IN
    let match = this.voices.find(
      (v) => v.lang.toLowerCase() === target || v.lang.toLowerCase().replace('_', '-') === target
    );
    if (match) return match;

    // 2. Prefix match e.g. hi
    match = this.voices.find((v) => v.lang.toLowerCase().startsWith(primary));
    if (match) return match;

    // 3. Fallback to default
    return this.voices.find((v) => v.default) || this.voices[0] || null;
  }

  /**
   * Start listening for citizen voice input
   */
  startListening({ language = 'en', onResult, onError, onEnd }) {
    if (!this.isSpeechRecognitionSupported()) {
      if (onError) onError(new Error('Speech recognition is not supported in this browser. Please use Chrome, Edge, or Safari.'));
      return null;
    }

    this.stopListening();
    this.stopSpeech();

    const SpeechRec = this.SpeechRecognition;
    this.recognition = new SpeechRec();
    this.recognition.lang = LANGUAGE_CODE_MAP[language] || language || 'en-IN';
    this.recognition.continuous = false;
    this.recognition.interimResults = true;
    this.recognition.maxAlternatives = 1;

    let finalTranscript = '';

    this.recognition.onstart = () => {
      this.isListening = true;
    };

    this.recognition.onresult = (event) => {
      let interim = '';
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        const item = event.results[i];
        if (item.isFinal) {
          finalTranscript += item[0].transcript;
        } else {
          interim += item[0].transcript;
        }
      }

      if (onResult) {
        onResult({
          transcript: (finalTranscript + ' ' + interim).trim(),
          isFinal: Boolean(event.results[0]?.isFinal),
        });
      }
    };

    this.recognition.onerror = (event) => {
      this.isListening = false;
      console.warn('[VoiceEngine] Recognition error:', event.error);
      if (onError) onError(event);
    };

    this.recognition.onend = () => {
      this.isListening = false;
      if (onEnd) onEnd(finalTranscript.trim());
    };

    try {
      this.recognition.start();
      return this.recognition;
    } catch (err) {
      console.error('[VoiceEngine] Failed to start recognition:', err);
      if (onError) onError(err);
      return null;
    }
  }

  /**
   * Stop speech recognition
   */
  stopListening() {
    if (this.recognition) {
      try {
        this.recognition.abort();
      } catch {}
      this.recognition = null;
    }
    this.isListening = false;
  }

  /**
   * High-Fidelity Speech Playback (Native Audio Stream + Browser SpeechSynthesis Fallback)
   */
  async speak({ text, language = 'en', onStart, onEnd, onError }) {
    if (!text || !text.trim()) {
      if (onEnd) onEnd();
      return;
    }

    this.stopSpeech();

    // 1. Clean text: strip raw markdown formatting and URLs for natural speaking
    let cleanText = text
      .replace(/```[\s\S]*?```/g, '')
      .replace(/https?:\/\/[^\s]+/g, 'official government portal')
      .replace(/[*#_`~>\[\]\(\)\{\}]/g, '')
      .replace(/\s+/g, ' ')
      .trim();

    if (!cleanText) {
      if (onEnd) onEnd();
      return;
    }

    // 2. Detect script language from actual text characters
    const detectedLang = detectScriptLanguage(cleanText, language);

    // 3. Ensure it always concludes by asking if the citizen has any queries
    const lower = cleanText.toLowerCase();
    const hasClosingQuestion =
      lower.includes('any queries') ||
      lower.includes('any more questions') ||
      lower.includes('कोई और सवाल') ||
      lower.includes('कोई और प्रश्न') ||
      lower.includes('पूछताछ') ||
      lower.includes('ಇನ್ನೇನಾದರೂ ಪ್ರಶ್ನೆ') ||
      lower.includes('আরও কোনো প্রশ্ন') ||
      lower.endsWith('?');

    if (!hasClosingQuestion) {
      const closing = CLOSING_QUERIES[detectedLang] || CLOSING_QUERIES.en;
      cleanText = `${cleanText} ${closing}`;
    }

    // 4. Primary: Try high-fidelity native audio stream endpoint (/api/audio/tts)
    try {
      const response = await fetch('/api/audio/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: cleanText,
          language: detectedLang,
        }),
      });

      if (response.ok) {
        const audioBlob = await response.blob();
        if (this.audioBlobUrl) {
          URL.revokeObjectURL(this.audioBlobUrl);
        }
        this.audioBlobUrl = URL.createObjectURL(audioBlob);
        const audio = new Audio(this.audioBlobUrl);
        this.currentAudio = audio;

        audio.onplay = () => {
          if (onStart) onStart();
        };

        audio.onended = () => {
          this.currentAudio = null;
          if (this.audioBlobUrl) {
            URL.revokeObjectURL(this.audioBlobUrl);
            this.audioBlobUrl = null;
          }
          if (onEnd) onEnd();
        };

        audio.onerror = (e) => {
          console.warn('[VoiceEngine] Audio stream error, falling back to browser synthesis:', e);
          this.currentAudio = null;
          this.fallbackBrowserSpeech({ cleanText, detectedLang, onStart, onEnd, onError });
        };

        await audio.play();
        return;
      }
    } catch (err) {
      console.warn('[VoiceEngine] Audio stream unavailable, using browser synthesis:', err);
    }

    // 5. Fallback: Browser Web SpeechSynthesis
    this.fallbackBrowserSpeech({ cleanText, detectedLang, onStart, onEnd, onError });
  }

  fallbackBrowserSpeech({ cleanText, detectedLang, onStart, onEnd, onError }) {
    if (!this.isSpeechSynthesisSupported()) {
      if (onEnd) onEnd();
      return;
    }

    const langCode = LANGUAGE_CODE_MAP[detectedLang] || detectedLang || 'en-IN';
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = langCode;
    utterance.rate = 0.95;

    const matchedVoice = this.getBestVoice(langCode);
    if (matchedVoice) {
      utterance.voice = matchedVoice;
    }

    const clearKeepAlive = () => {
      if (this.keepAliveTimer) {
        clearInterval(this.keepAliveTimer);
        this.keepAliveTimer = null;
      }
    };

    utterance.onstart = () => {
      clearKeepAlive();
      this.keepAliveTimer = setInterval(() => {
        if (typeof window !== 'undefined' && window.speechSynthesis && window.speechSynthesis.speaking) {
          window.speechSynthesis.pause();
          window.speechSynthesis.resume();
        } else {
          clearKeepAlive();
        }
      }, 10000);

      if (onStart) onStart();
    };

    utterance.onend = () => {
      clearKeepAlive();
      this.currentUtterance = null;
      if (onEnd) onEnd();
    };

    utterance.onerror = (err) => {
      clearKeepAlive();
      this.currentUtterance = null;
      console.warn('[VoiceEngine] Synthesis error:', err);
      if (onError) onError(err);
    };

    this.currentUtterance = utterance;
    window.speechSynthesis.speak(utterance);
  }

  /**
   * Stop current speech playback (both HTML5 audio and SpeechSynthesis)
   */
  stopSpeech() {
    if (this.currentAudio) {
      try {
        this.currentAudio.pause();
        this.currentAudio.currentTime = 0;
      } catch {}
      this.currentAudio = null;
    }

    if (this.audioBlobUrl) {
      try {
        URL.revokeObjectURL(this.audioBlobUrl);
      } catch {}
      this.audioBlobUrl = null;
    }

    if (this.keepAliveTimer) {
      clearInterval(this.keepAliveTimer);
      this.keepAliveTimer = null;
    }

    if (this.isSpeechSynthesisSupported()) {
      try {
        window.speechSynthesis.cancel();
      } catch {}
    }
    this.currentUtterance = null;
  }

  pauseSpeech() {
    if (this.currentAudio) {
      try {
        this.currentAudio.pause();
      } catch {}
    }
    if (this.isSpeechSynthesisSupported()) {
      try {
        window.speechSynthesis.pause();
      } catch {}
    }
  }

  resumeSpeech() {
    if (this.currentAudio) {
      try {
        this.currentAudio.play();
      } catch {}
    }
    if (this.isSpeechSynthesisSupported()) {
      try {
        window.speechSynthesis.resume();
      } catch {}
    }
  }

  isSpeaking() {
    const isAudioPlaying = Boolean(this.currentAudio && !this.currentAudio.paused && !this.currentAudio.ended);
    const isSynthesisSpeaking = Boolean(typeof window !== 'undefined' && window.speechSynthesis?.speaking);
    return isAudioPlaying || isSynthesisSpeaking;
  }

  /**
   * Check if user utterance indicates they are finished with conversation
   */
  isCompletionIntent(transcript) {
    if (!transcript) return false;
    const lower = transcript.toLowerCase().trim();
    return COMPLETION_KEYWORDS.some((kw) => lower.includes(kw));
  }
}

export const voiceEngine = new VoiceEngine();
