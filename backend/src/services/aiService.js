// GenGov AI - Grounded Gemini AI Civic Intelligence Service (V2)
// Direct Live Gemini LLM Connection with Full Multi-Turn Conversation Context

/**
 * Get Gemini API key dynamically from environment
 */
export function getGeminiApiKey() {
  return (
    process.env.GEMINI_API_KEY ||
    process.env.GOOGLE_API_KEY ||
    process.env.GOOGLE_AI_API_KEY ||
    ''
  ).trim();
}

/**
 * Domain Detection & Entity Mapping for Indian Civic Services & Documents
 */
function detectDomainAndEntities(queryText) {
  const text = queryText.toLowerCase();

  if (text.includes('aadhaar') || text.includes('adhar') || text.includes('uidai') || text.includes('myaadhaar')) {
    return {
      domain: 'Aadhaar Services',
      portal: 'https://myaadhaar.uidai.gov.in',
      authority: 'Unique Identification Authority of India (UIDAI)',
    };
  }
  if (text.includes('pan') || text.includes('nsdl') || text.includes('utiitsl') || text.includes('form 49a')) {
    return {
      domain: 'PAN Card Services',
      portal: 'https://eportal.incometax.gov.in',
      authority: 'Income Tax Department / NSDL / UTIITSL',
    };
  }
  if (text.includes('tax') || text.includes('itr') || text.includes('form 16') || text.includes('26as') || text.includes('ais') || text.includes('income tax')) {
    return {
      domain: 'Tax & ITR Services',
      portal: 'https://www.incometax.gov.in',
      authority: 'Income Tax Department, Government of India',
    };
  }
  if (text.includes('passport') || text.includes('tatkaal') || text.includes('psk') || text.includes('pcc')) {
    return {
      domain: 'Passport Seva',
      portal: 'https://www.passportindia.gov.in',
      authority: 'Ministry of External Affairs (CPV Division)',
    };
  }
  if (text.includes('kisan') || text.includes('farmer') || text.includes('pm-kisan') || text.includes('crop') || text.includes('krishi')) {
    return {
      domain: 'Agriculture & Farmer Welfare',
      portal: 'https://pmkisan.gov.in',
      authority: 'Ministry of Agriculture & Farmers Welfare',
    };
  }
  if (text.includes('ayushman') || text.includes('health') || text.includes('pmjay') || text.includes('golden card')) {
    return {
      domain: 'Healthcare & Health Insurance',
      portal: 'https://beneficiary.nha.gov.in',
      authority: 'National Health Authority (NHA)',
    };
  }
  if (text.includes('ration') || text.includes('pds') || text.includes('bpl') || text.includes('food')) {
    return {
      domain: 'Food & Civil Supplies',
      portal: 'https://nfsa.gov.in',
      authority: 'Department of Food and Public Distribution',
    };
  }
  if (text.includes('ujjwala') || text.includes('gas') || text.includes('lpg')) {
    return {
      domain: 'Energy & Welfare Schemes',
      portal: 'https://www.pmuy.gov.in',
      authority: 'Ministry of Petroleum & Natural Gas',
    };
  }

  return {
    domain: 'Public Services & Governance',
    portal: 'https://www.india.gov.in',
    authority: 'National Portal of India',
  };
}

/**
 * Build System Instruction for Grounded Civic AI
 */
function buildSystemInstruction({ domain, portal, authority, langName, userName }) {
  return `You are GenGov AI, the authoritative, empathetic, and factual Civic Services Intelligence Assistant for Indian citizens.
Your job is to provide specific, step-by-step guidance on Government Welfare Schemes, Public Projects, and Official Identity/Tax Documents (such as Aadhaar, PAN card, Income Tax ITR/Form 16/26AS, Passport Seva, Ration card, PM-KISAN, Ayushman Bharat).

STRICT CONSTRAINTS & RULES:
1. Ground your answers strictly in official Indian administrative processes and genuine portals (.gov.in / .nic.in).
2. Never guarantee approval (only designated government authorities decide).
3. Always supply a clear checklist of REQUIRED DOCUMENTS (identity, address, age, income proof).
4. Detail the STEP-BY-STEP application workflow (online portal steps AND offline Common Service Centre / Post Office / Kendra pathways).
5. Specify standard statutory fees, processing timelines, and official portals when applicable.
6. Address the citizen respectfully (Citizen Name: ${userName || 'Citizen'}).
7. LANGUAGE MIRRORING: If the citizen query is in Hindi, Kannada, Bengali, Tamil, Telugu, Marathi, Gujarati, or English, you MUST respond strictly in that SAME language and native script.
8. SPEECH TRANSCRIPT: Always formulate a dedicated 'speechTranscript' field tailored specifically for Text-To-Speech (TTS) audio playback. It should be warm, concise, conversational, and free of markdown asterisks/brackets.
MANDATORY CLOSING: At the very end of the speech transcript, you MUST ALWAYS explicitly ask the citizen: 'Do you have any more queries or questions?' strictly in their matching language (for example, in Hindi: 'क्या आपका कोई और सवाल या पूछताछ है?', in Kannada: 'ನಿಮಗೆ ಇನ್ನೇನಾದರೂ ಪ್ರಶ್ನೆಗಳಿವೆಯೇ?', in Bengali: 'আপনার কি আরও কোনো প্রশ্ন বা জিজ্ঞাসা আছে?').
9. Retain conversation context from previous turns to understand follow-up questions accurately.
10. OUTPUT FORMAT: Return ONLY valid JSON adhering strictly to the schema below. Do not wrap with markdown blocks or preamble.

JSON SCHEMA:
{
  "domain": "${domain}",
  "summary": "Clear, direct guidance answering the citizen query in the matching language.",
  "speechTranscript": "Conversational, natural spoken answer strictly in the citizen's language for audio narration. No markdown, asterisks, or raw URLs. Mentions official portals by name. Ends with an inviting follow-up prompt for continuous voice chat.",
  "requiredDocuments": [
    "Specific required document 1",
    "Specific required document 2"
  ],
  "applicationSteps": [
    "Step 1: Description of first action or portal visit",
    "Step 2: Verification, document upload or biometric procedure",
    "Step 3: Fee payment or submission",
    "Step 4: Tracking procedure"
  ],
  "officialPortals": [
    { "name": "${authority}", "url": "${portal}" }
  ],
  "suggestedFollowUps": [
    "Contextual follow-up question 1",
    "Contextual follow-up question 2"
  ]
}`;
}

/**
 * Build System Instruction for Multimodal Form & Document Inspection (Version 3 Vision)
 */
function buildVisionSystemInstruction({ domain, portal, authority, langName, userName }) {
  return `You are GenGov AI Vision, an authoritative Government Form & Document Inspection Assistant for Indian citizens.
Your job is to examine the provided physical/digital document or government form image (such as PAN Form 49A, Aadhaar Enrolment/Update form, Passport Application printout, Form 16, Ration Card, Ayushman Card, Caste/Income Certificate, Electricity bill, etc.) and answer the citizen's questions with exact field-by-field guidance.

STRICT INSPECTION RULES:
1. IDENTIFY THE FORM: Determine the exact form name, form number/code, and issuing government authority.
2. CITIZEN GUIDANCE: Address the citizen's specific question (e.g., where to sign, which documents to attach, which checkboxes to tick, whether the form is filled properly).
3. FIELD-BY-FIELD INSTRUCTIONS: Point out crucial sections (Personal Details, Address Proof, Biometric/Photo section, Signature Box, Challan/Fee block).
4. COMPLIANCE & MISTAKES: Point out any visible errors, missing information, improper signatures, or invalid documents.
5. LANGUAGE MIRRORING: Respond in the exact language of the citizen query (${langName} or matching Indian language/script).
6. AUDIO TRANSCRIPT: Provide a warm, conversational spoken transcript ('speechTranscript') that reads like a patient, helpful government helpdesk officer speaking through the speaker. No markdown or raw URLs. At the very end of the speech transcript, you MUST ALWAYS explicitly ask: 'Do you have any more queries or questions?' strictly in the citizen's language (e.g. In Hindi: 'क्या आपका कोई और सवाल या पूछताछ है?').
7. OUTPUT FORMAT: Return ONLY valid JSON adhering strictly to the schema below without markdown formatting.

JSON SCHEMA:
{
  "domain": "${domain}",
  "formName": "Official name and code of the form (e.g. Form 49A - Application for Allotment of Permanent Account Number)",
  "authority": "${authority}",
  "summary": "Clear, direct guidance explaining the form and answering the citizen query in the matching language.",
  "speechTranscript": "Conversational spoken explanation for voice narration. Clearly tells the user where to sign, what to fill, and what to attach. Ends with a friendly offer for follow-up questions.",
  "requiredDocuments": [
    "Specific document to attach 1",
    "Specific document to attach 2"
  ],
  "applicationSteps": [
    "Step 1: Instructions for filling or verifying this form",
    "Step 2: Signature or photograph placement instructions",
    "Step 3: Submission portal or offline center (e.g. NSDL TIN-FC, Aadhaar Seva Kendra, PSK)"
  ],
  "fieldByFieldGuidance": [
    { "field": "Name of section / Box number", "instructions": "How to fill this section", "isCrucial": true }
  ],
  "officialPortals": [
    { "name": "${authority}", "url": "${portal}" }
  ],
  "suggestedFollowUps": [
    "Contextual follow-up question 1",
    "Contextual follow-up question 2"
  ]
}`;
}

/**
 * Call Live Google Gemini API with Native Multi-Turn Conversation History & Model Fallback
 */
async function callGeminiApi({ systemInstruction, userQuery, conversationHistory = [], image = null }) {
  const apiKey = getGeminiApiKey();
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in backend/.env');
  }

  // Construct true multi-turn contents array
  const contents = [];

  if (Array.isArray(conversationHistory) && conversationHistory.length > 0) {
    for (const turn of conversationHistory) {
      if (turn.query) {
        contents.push({
          role: 'user',
          parts: [{ text: turn.query }],
        });
      }
      if (turn.answer) {
        const answerText = typeof turn.answer === 'string'
          ? turn.answer
          : JSON.stringify(turn.answer);
        contents.push({
          role: 'model',
          parts: [{ text: answerText }],
        });
      }
    }
  }

  // Current turn parts (support text + optional image)
  const currentParts = [];
  if (image && image.data) {
    const rawData = image.data.includes('base64,')
      ? image.data.split('base64,')[1]
      : image.data;
    currentParts.push({
      inline_data: {
        mime_type: image.mimeType || 'image/jpeg',
        data: rawData.trim(),
      },
    });
  }
  if (userQuery) {
    currentParts.push({ text: userQuery });
  }

  contents.push({
    role: 'user',
    parts: currentParts,
  });

  const payload = {
    system_instruction: {
      parts: [{ text: systemInstruction }],
    },
    contents,
    generationConfig: {
      temperature: 0.25,
      responseMimeType: 'application/json',
    },
  };

  const candidateModels = [
    process.env.GEMINI_MODEL,
    'gemini-3.5-flash-lite',
    'gemini-3.5-flash',
    'gemini-3.8-flash',
    'gemini-flash-latest',
  ].filter(Boolean);

  let lastError = null;

  for (const model of candidateModels) {
    try {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
      console.log(`[Gemini Live] Sending query to ${model} with ${contents.length} turns in context...`);

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorBody = await response.text();
        let errorMsg = errorBody;
        try {
          const parsed = JSON.parse(errorBody);
          errorMsg = parsed.error?.message || errorBody;
        } catch {}
        lastError = new Error(`Gemini API Error [${response.status}] for ${model}: ${errorMsg}`);
        console.warn(`[Gemini Live] ${model} note: [${response.status}] ${errorMsg.slice(0, 80)}, trying next...`);
        continue;
      }

      const data = await response.json();
      const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!rawText) throw new Error(`Empty response received from ${model}`);

      try {
        return { result: JSON.parse(rawText), activeModel: model };
      } catch {
        const clean = rawText.replace(/```json/gi, '').replace(/```/g, '').trim();
        return { result: JSON.parse(clean), activeModel: model };
      }
    } catch (err) {
      lastError = err;
      console.warn(`[Gemini Live] Exception with ${model}:`, err.message);
    }
  }

  throw lastError || new Error('All Gemini candidate models failed');
}

/**
 * Main Civic AI Resolution Pipeline (Version 2 Live)
 * Directly connects to Google Gemini with context retention.
 */
export async function resolveWithAI(queryText, language = 'en', userProfile = null, conversationHistory = []) {
  if (!queryText || !queryText.trim()) {
    throw new Error('Query text is required');
  }

  const { domain, portal, authority } = detectDomainAndEntities(queryText);
  const langName = language === 'hi' ? 'Hindi' : language === 'kn' ? 'Kannada' : 'English';
  const userName = userProfile?.name || 'Citizen';

  const systemInstruction = buildSystemInstruction({
    domain,
    portal,
    authority,
    langName,
    userName,
  });

  const apiKey = getGeminiApiKey();

  // If Gemini API Key is missing, inform citizen clearly instead of giving fake generic answer
  if (!apiKey) {
    console.warn('[Gemini Live] GEMINI_API_KEY is not set in backend/.env');
    return {
      answer: `Live Gemini AI is not connected yet because GEMINI_API_KEY is empty in backend/.env.`,
      confidence: 0,
      domain: domain,
      provider: 'key-missing',
      missingKey: true,
      structuredResult: {
        summary: `To get live, real-time responses from Google Gemini for "${queryText}", please add your Gemini API key in backend/.env under GEMINI_API_KEY=. You can get a free key from Google AI Studio.`,
        requiredDocuments: [
          'Google Gemini API Key from https://aistudio.google.com/app/apikey',
          'Add GEMINI_API_KEY=your_key in backend/.env',
        ],
        applicationSteps: [
          'Step 1: Visit https://aistudio.google.com/app/apikey to create your free Gemini API key',
          'Step 2: Open backend/.env in your project folder',
          'Step 3: Paste your key on line 5: GEMINI_API_KEY=AIzaSy...',
          'Step 4: Save the file; the server will automatically connect to Live Gemini immediately!',
        ],
        officialPortals: [
          { name: 'Google AI Studio (Get API Key)', url: 'https://aistudio.google.com/app/apikey' },
        ],
        suggestedFollowUps: [],
      },
    };
  }

  // Call Live Gemini API
  try {
    const { result: geminiResult, activeModel } = await callGeminiApi({
      systemInstruction,
      userQuery: queryText,
      conversationHistory,
    });

    console.log(`[Gemini Live] Successfully received response from ${activeModel} for domain: ${geminiResult.domain || domain}`);

    return {
      answer: geminiResult.summary || '',
      speechTranscript: geminiResult.speechTranscript || geminiResult.summary || '',
      confidence: 0.98,
      domain: geminiResult.domain || domain,
      provider: 'gemini-live',
      model: activeModel,
      structuredResult: geminiResult,
    };
  } catch (err) {
    console.error('[Gemini Live Error]:', err.message);
    throw err;
  }
}

/**
 * Multimodal Form and Document Vision Analysis Pipeline (Version 3 Vision)
 * Analyzes citizen-uploaded camera frames / documents using Gemini Multimodal
 */
export async function analyzeFormVision({
  imageBase64,
  mimeType = 'image/jpeg',
  userQuestion = 'Please examine this government form or document and explain how to complete it properly.',
  language = 'en',
  userProfile = null,
  conversationHistory = [],
}) {
  if (!imageBase64) {
    throw new Error('Image data is required for vision analysis');
  }

  const { domain, portal, authority } = detectDomainAndEntities(userQuestion || 'document form');
  const langName = language === 'hi' ? 'Hindi' : language === 'kn' ? 'Kannada' : language === 'bn' ? 'Bengali' : 'English';
  const userName = userProfile?.name || 'Citizen';

  const systemInstruction = buildVisionSystemInstruction({
    domain,
    portal,
    authority,
    langName,
    userName,
  });

  const apiKey = getGeminiApiKey();
  if (!apiKey) {
    return {
      answer: 'Gemini API key is required for live document vision inspection.',
      speechTranscript: 'Please configure your Gemini API key to use live document vision inspection.',
      confidence: 0,
      domain,
      formName: 'Civic Document',
      provider: 'key-missing',
      missingKey: true,
      structuredResult: {
        summary: 'To use live camera and document vision inspection, please provide a valid GEMINI_API_KEY in backend/.env.',
        requiredDocuments: [],
        applicationSteps: [],
        officialPortals: [],
        suggestedFollowUps: [],
      },
    };
  }

  try {
    const { result: geminiResult, activeModel } = await callGeminiApi({
      systemInstruction,
      userQuery: userQuestion,
      conversationHistory,
      image: {
        data: imageBase64,
        mimeType,
      },
    });

    console.log(`[Gemini Vision Live] Successfully analyzed form with ${activeModel}: ${geminiResult.formName || domain}`);

    return {
      answer: geminiResult.summary || '',
      speechTranscript: geminiResult.speechTranscript || geminiResult.summary || '',
      confidence: 0.98,
      domain: geminiResult.domain || domain,
      formName: geminiResult.formName || 'Civic Document / Form',
      authority: geminiResult.authority || authority,
      provider: 'gemini-vision-live',
      model: activeModel,
      structuredResult: geminiResult,
    };
  } catch (err) {
    console.error('[Gemini Vision Error]:', err.message);
    throw err;
  }
}
