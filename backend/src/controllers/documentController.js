// Document Intelligence Controller for GenGov AI (V2 & V3 Vision)
// Handles document verification and live camera form inspection for Indian Civic Services

import multer from 'multer';
import { resolveWithAI, analyzeFormVision } from '../services/aiService.js';
import { getSessionHistory, appendSessionTurn } from './queryController.js';
import { saveQueryRecord } from '../services/supabaseService.js';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
});

export const uploadDocument = upload.single('document');

/**
 * Infer civic document type from filename and metadata
 */
function inferDocumentType(fileName) {
  const name = fileName.toLowerCase();
  if (name.includes('aadhaar') || name.includes('adhar') || name.includes('uidai')) {
    return {
      domain: 'Aadhaar Document',
      authority: 'Unique Identification Authority of India (UIDAI)',
      portal: 'https://myaadhaar.uidai.gov.in',
      verificationTips: [
        'Ensure the 12-digit Aadhaar number is readable or masked (VID).',
        'Verify that your registered mobile number is active for OTP-based e-KYC.',
        'Check that the address matches your current residence before applying for welfare schemes.',
      ],
      eligibleServices: ['PM-KISAN', 'Ayushman Bharat', 'Instant e-PAN', 'Passport Application', 'DigiLocker'],
    };
  }

  if (name.includes('pan') || name.includes('49a') || name.includes('nsdl')) {
    return {
      domain: 'PAN Card Document',
      authority: 'Income Tax Department (NSDL / UTIITSL)',
      portal: 'https://www.incometax.gov.in',
      verificationTips: [
        'Confirm that the 10-character alphanumeric PAN is valid and active.',
        'Verify mandatory PAN-Aadhaar linking status on the e-filing portal to prevent inoperative status.',
        'Ensure name spelling matches exactly with your Aadhaar card.',
      ],
      eligibleServices: ['Income Tax Filing (ITR)', 'Opening Bank Accounts', 'Demat & Financial Investments', 'High-Value Transactions'],
    };
  }

  if (name.includes('form 16') || name.includes('form16') || name.includes('tax') || name.includes('26as') || name.includes('ais') || name.includes('itr')) {
    return {
      domain: 'Income Tax & ITR Document',
      authority: 'Income Tax Department, Government of India',
      portal: 'https://www.incometax.gov.in',
      verificationTips: [
        'Cross-verify Part A (TDS summary) and Part B (salary breakdown & deductions).',
        'Reconcile TDS deposited with your Form 26AS on TRACES / e-filing portal.',
        'Check tax deductor TAN and your PAN details.',
      ],
      eligibleServices: ['Filing ITR-1 (Sahaj)', 'Claiming Tax Refunds', 'Applying for Housing & Personal Loans'],
    };
  }

  if (name.includes('passport') || name.includes('psk') || name.includes('arn')) {
    return {
      domain: 'Passport Document',
      authority: 'Ministry of External Affairs (CPV Division)',
      portal: 'https://www.passportindia.gov.in',
      verificationTips: [
        'Check passport validity (must have at least 6 months validity for most international travels).',
        'Verify ECR / Non-ECR status (Emigration Check Not Required).',
        'Ensure data page and signature page are clearly legible.',
      ],
      eligibleServices: ['International Travel', 'Consular Services', 'Primary Proof of Citizenship and Identity'],
    };
  }

  return {
    domain: 'Public Service Document',
    authority: 'Government of India',
    portal: 'https://www.india.gov.in',
    verificationTips: [
      'Ensure the document is a clear, uncropped copy.',
      'Check that the issuing authority stamp and signature/QR code are visible.',
      'Store a verified digital copy in your DigiLocker account.',
    ],
    eligibleServices: ['Citizen Welfare Verification', 'Direct Benefit Transfer (DBT)', 'State & Central Scheme Applications'],
  };
}

export async function understandDocument(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'A PDF or image document is required' });
    }

    const { originalname, size, mimetype } = req.file;
    const extension = originalname.split('.').pop().toUpperCase();
    const docMeta = inferDocumentType(originalname);

    // AI summary generation for document
    const queryPrompt = `Analyze this uploaded civic document named "${originalname}" belonging to category ${docMeta.domain}. Explain what it is used for and what citizen actions are needed.`;
    const aiGuidance = await resolveWithAI(queryPrompt, 'en', req.user);

    res.status(201).json({
      fileName: originalname,
      fileType: extension,
      sizeBytes: size,
      mimeType: mimetype,
      domain: docMeta.domain,
      authority: docMeta.authority,
      portal: docMeta.portal,
      summary: aiGuidance.answer,
      verificationTips: docMeta.verificationTips,
      eligibleServices: docMeta.eligibleServices,
      structuredResult: aiGuidance.structuredResult,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Live Camera & Form Vision Analyzer Endpoint (Version 3)
 * Accepts base64 image or uploaded photo and performs multimodal inspection
 */
export async function analyzeVisionDocument(req, res, next) {
  try {
    let imageBase64 = null;
    let mimeType = 'image/jpeg';

    if (req.file) {
      imageBase64 = req.file.buffer.toString('base64');
      mimeType = req.file.mimetype || 'image/jpeg';
    } else if (req.body?.image) {
      const rawImage = req.body.image;
      if (rawImage.startsWith('data:')) {
        const matches = rawImage.match(/^data:([^;]+);base64,(.+)$/);
        if (matches) {
          mimeType = matches[1];
          imageBase64 = matches[2];
        } else {
          imageBase64 = rawImage.split('base64,')[1] || rawImage;
        }
      } else {
        imageBase64 = rawImage;
      }
    }

    if (!imageBase64) {
      return res.status(400).json({ message: 'A camera snapshot or form image is required' });
    }

    const {
      question = 'Please examine this government form/document, explain what it is, and give step-by-step guidance.',
      language = 'en',
      sessionId: clientSessionId,
    } = req.body;

    const token = req.headers.authorization?.replace('Bearer ', '');
    const userProfile = req.user || { id: null, name: 'Citizen', role: 'citizen' };
    const sessionId = clientSessionId || userProfile.id || 'vision-session';

    const conversationHistory = getSessionHistory(sessionId);

    console.log(`[Vision Controller] Analyzing form for session "${sessionId}" with question: "${question.slice(0, 60)}..."`);

    const visionResult = await analyzeFormVision({
      imageBase64,
      mimeType,
      userQuestion: question,
      language,
      userProfile,
      conversationHistory,
    });

    // Save to session memory
    appendSessionTurn(sessionId, `[Camera Vision Form] ${question}`, visionResult);

    // Save to Supabase (queries_new)
    const savedRecord = await saveQueryRecord({
      userId: userProfile.id,
      queryText: `[Document Camera Scan] ${question}`,
      language,
      answer: visionResult.answer,
      confidence: visionResult.confidence,
      domain: visionResult.domain,
      structuredResult: visionResult.structuredResult,
      token,
    });

    res.status(201).json({
      ...savedRecord,
      sessionId,
      answer: visionResult.answer,
      speechTranscript: visionResult.speechTranscript || visionResult.answer,
      domain: visionResult.domain,
      formName: visionResult.formName,
      authority: visionResult.authority,
      structuredResult: visionResult.structuredResult,
      provider: visionResult.provider,
      model: visionResult.model,
      missingKey: visionResult.missingKey || false,
    });
  } catch (error) {
    console.error('[Vision Controller Error]:', error.message || error);
    next(error);
  }
}
