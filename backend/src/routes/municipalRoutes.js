// Municipal Services API Routes - Version 5
import { Router } from 'express';
import {
  CITIES_DATABASE,
  MUNICIPAL_SERVICES,
  discoverMunicipalServiceWithAI,
  explainPropertyTaxWithAI,
  extractHospitalSlipForBirth,
  analyzeCivicIssueImageWithAI,
} from '../services/municipalService.js';

const router = Router();

// In-memory complaint & payment ledger for session continuity
const COMPLAINTS_LEDGER = new Map();
const PAYMENTS_LEDGER = new Map();

// Initial complaints ledger starts empty for citizen-generated tickets


// City matching helper that handles spellings like 'bengaluru' vs 'bengalore'
function findCity(cityId = '') {
  const norm = String(cityId).trim().toLowerCase();
  return (
    CITIES_DATABASE.find(
      (c) =>
        c.id === norm ||
        c.name.toLowerCase() === norm ||
        (norm === 'bengaluru' && c.id === 'bengalore') ||
        (norm === 'hyderabad' && c.id === 'hydrabad')
    ) || CITIES_DATABASE[0]
  );
}

function getServicePrefix(serviceId = '') {
  const s = String(serviceId).toLowerCase();
  if (s.includes('road')) return 'ROD';
  if (s.includes('waste') || s.includes('garbage')) return 'SWM';
  if (s.includes('light') || s.includes('street')) return 'LGT';
  return 'GRV';
}

function getServiceSla(serviceId = '') {
  const s = String(serviceId).toLowerCase();
  if (s.includes('light') || s.includes('street')) return 24;
  if (s.includes('waste') || s.includes('garbage')) return 24;
  return 48;
}

function getServiceOfficer(serviceId = '') {
  const s = String(serviceId).toLowerCase();
  if (s.includes('road')) return 'AEE K. Suresh (Roads Infrastructure)';
  if (s.includes('waste') || s.includes('garbage')) return 'JHI Roopa (Solid Waste Management)';
  if (s.includes('light') || s.includes('street')) return 'AE S. Anand (Electrical Division)';
  return 'Grievance Officer (Public Works)';
}

/**
 * GET /api/municipal/cities
 * Returns the 11 major Indian cities & municipal corporations
 */
router.get('/cities', (_req, res) => {
  res.json({
    totalCities: CITIES_DATABASE.length,
    cities: CITIES_DATABASE,
  });
});

/**
 * GET /api/municipal/services
 * Returns the 15 municipal services catalog, customized for the selected city
 */
router.get('/services', (req, res) => {
  const cityId = req.query.city || 'bengalore';
  const category = (req.query.category || 'all').toLowerCase();
  const city = findCity(cityId);

  let services = MUNICIPAL_SERVICES;
  if (category && category !== 'all') {
    services = services.filter((s) => s.category.toLowerCase().includes(category));
  }

  // Augment services with city-specific links & corporation contacts
  const augmented = services.map((s) => ({
    ...s,
    city: city.name,
    corporation: city.corporationName,
    helpline: city.helpline,
    officialPortalUrl:
      s.id === 'property-tax'
        ? city.propertyTaxPortal
        : s.id === 'water-connection'
        ? city.waterPortal
        : s.id === 'birth-certificate' || s.id === 'death-certificate'
        ? city.birthDeathPortal
        : city.portalUrl,
  }));

  res.json({
    city: city.name,
    corporation: city.corporationName,
    totalServices: augmented.length,
    services: augmented,
  });
});

/**
 * POST /api/municipal/ai-discover
 * Citizen asks: "I want water connection for my new house"
 * AI automatically identifies service, checks required documents, shows eligibility, starts application
 */
router.post('/ai-discover', async (req, res) => {
  try {
    const { query, cityId = 'bengalore', language = 'en' } = req.body;
    const result = await discoverMunicipalServiceWithAI({ query, cityId, language });
    res.json(result);
  } catch (err) {
    console.error('Municipal AI discovery error:', err);
    res.status(500).json({ error: err.message || 'Service discovery failed' });
  }
});

/**
 * POST /api/municipal/ai-tax-explain
 * Gemini explains property tax breakdown & rebate rules in citizen language
 */
router.post('/ai-tax-explain', async (req, res) => {
  try {
    const { text, propertyData, language = 'en', cityId = 'bengalore' } = req.body;
    const result = await explainPropertyTaxWithAI({ text, propertyData, language, cityId });
    res.json(result);
  } catch (err) {
    console.error('Property tax AI explainer error:', err);
    res.status(500).json({ error: err.message || 'Tax explanation failed' });
  }
});

/**
 * POST /api/municipal/ai-hospital-extract
 * Gemini extracts hospital slip data to auto-fill birth certificate form
 */
router.post('/ai-hospital-extract', async (req, res) => {
  try {
    const { text, imageBase64, language = 'en' } = req.body;
    const result = await extractHospitalSlipForBirth({ text, imageBase64, language });
    res.json(result);
  } catch (err) {
    console.error('Hospital slip extraction error:', err);
    res.status(500).json({ error: err.message || 'Hospital slip extraction failed' });
  }
});

/**
 * POST /api/municipal/ai-analyze-image
 * Gemini Vision analyzes pothole / garbage / streetlight image
 */
router.post('/ai-analyze-image', async (req, res) => {
  try {
    const { issueType, imageBase64, text, cityId = 'bengalore' } = req.body;
    const result = await analyzeCivicIssueImageWithAI({ issueType, imageBase64, text, cityId });
    res.json(result);
  } catch (err) {
    console.error('Civic image analysis error:', err);
    res.status(500).json({ error: err.message || 'Image analysis failed' });
  }
});

/**
 * POST /api/municipal/complaints
 * Lodge a municipal complaint with tracking reference & SLA countdown
 */
router.post('/complaints', (req, res) => {
  try {
    const {
      serviceId = 'road-maintenance',
      serviceName = 'Road Maintenance',
      subIssueType = 'Pothole Repair',
      cityId = 'bengalore',
      category = 'Civic Infrastructure',
      description,
      landmark,
      ward,
      contactName,
      contactPhone,
      imageBase64,
      severity = 'High',
    } = req.body;

    const city = findCity(cityId);
    const prefix = getServicePrefix(serviceId);
    const trackingId = `${city.shortName}-${prefix}-${Date.now().toString().slice(-6)}`;

    const slaHours = getServiceSla(serviceId);
    const now = new Date();

    const newComplaint = {
      trackingId,
      serviceId,
      serviceName,
      subIssueType,
      city: city.name,
      corporation: city.corporationName,
      category,
      severity,
      description: description || `Civic issue reported under ${city.corporationName}`,
      landmark: landmark || `${city.name} Ward Area`,
      ward: ward || (city.popularWards ? city.popularWards[0].name : city.zones[0]),
      assignedOfficer: getServiceOfficer(serviceId),
      officerPhone: '080-22660012',
      contactName: contactName || 'Citizen',
      contactPhone: contactPhone || '9876543210',
      hasImage: Boolean(imageBase64),
      status: 'Complaint Registered',
      statusCode: 'registered',
      slaHours,
      createdAt: now.toISOString(),
      expectedResolution: new Date(now.getTime() + slaHours * 3600 * 1000).toISOString(),
      timeline: [
        {
          time: now.toISOString(),
          stage: 'Complaint Registered',
          note: `Logged via GenGov AI. Geofenced to ${city.shortName} ${ward || city.zones[0]}.`,
        },
        {
          time: new Date(now.getTime() + 10 * 60 * 1000).toISOString(),
          stage: 'Automated Routing Completed',
          note: `Assigned to ${serviceId === 'road-maintenance' ? 'AEE Roads' : serviceId === 'waste-management' ? 'JHI SWM' : 'AE Electrical'}. SMS acknowledgement sent to citizen.`,
        },
      ],
    };

    COMPLAINTS_LEDGER.set(trackingId, newComplaint);

    res.json({
      success: true,
      message: 'Complaint successfully registered with municipal authority',
      complaint: newComplaint,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * PATCH /api/municipal/complaints/:trackingId/progress
 * Simulates real-time workflow transition for demonstration
 */
router.patch('/complaints/:trackingId/progress', (req, res) => {
  const { trackingId } = req.params;
  const complaint = COMPLAINTS_LEDGER.get(trackingId);

  if (!complaint) {
    return res.status(404).json({ error: 'Complaint not found' });
  }

  const now = new Date();
  if (complaint.statusCode === 'registered') {
    complaint.statusCode = 'inspected';
    complaint.status = 'Field Inspection Completed';
    complaint.timeline.push({
      time: now.toISOString(),
      stage: 'Field Inspection Completed',
      note: `Officer visited site. Work order #${complaint.city.toUpperCase()}-WO-${Date.now().toString().slice(-4)} sanctioned with priority dispatch.`,
    });
  } else if (complaint.statusCode === 'inspected') {
    complaint.statusCode = 'in_progress';
    complaint.status = 'Work in Progress (Crew on Site)';
    complaint.timeline.push({
      time: now.toISOString(),
      stage: 'Crew Dispatched to Location',
      note: 'Municipal repair vehicle and equipment deployed at site.',
    });
  } else if (complaint.statusCode === 'in_progress') {
    complaint.statusCode = 'resolved';
    complaint.status = 'Resolved & Quality Certified';
    complaint.resolvedAt = now.toISOString();
    complaint.timeline.push({
      time: now.toISOString(),
      stage: 'Work Completed & Inspected',
      note: 'Field repair successfully finished. Quality certification uploaded by Zonal Executive Engineer.',
    });
  }

  COMPLAINTS_LEDGER.set(trackingId, complaint);

  res.json({
    success: true,
    message: `Complaint status updated to "${complaint.status}"`,
    complaint,
  });
});

/**
 * POST /api/municipal/complaints/:trackingId/escalate
 * Escalates unresolved complaint to Zonal Joint Commissioner / Chief Commissioner
 */
router.post('/complaints/:trackingId/escalate', (req, res) => {
  const { trackingId } = req.params;
  const complaint = COMPLAINTS_LEDGER.get(trackingId);

  if (!complaint) {
    return res.status(404).json({ error: 'Complaint not found' });
  }

  const now = new Date();
  const escalationRef = `ESC-COMM-${Date.now().toString().slice(-6)}`;

  complaint.isEscalated = true;
  complaint.escalationRef = escalationRef;
  complaint.escalatedTo = `Zonal Joint Commissioner, ${complaint.corporation}`;
  complaint.status = 'Escalated to Zonal Commissioner';
  complaint.timeline.push({
    time: now.toISOString(),
    stage: 'Citizen Charter Escalation Filed',
    note: `Escalated directly to Zonal Commissioner under Citizen Grievance Redressal Act. Expedited 12-hour resolution SLA activated. Ref: ${escalationRef}.`,
  });

  COMPLAINTS_LEDGER.set(trackingId, complaint);

  res.json({
    success: true,
    message: 'Complaint escalated to Zonal Joint Commissioner',
    escalationRef,
    complaint,
  });
});

/**
 * GET /api/municipal/complaints
 * Returns all active complaints in the ledger with search and status filters
 */
router.get('/complaints', (req, res) => {
  const { status, search, phone } = req.query;
  let items = Array.from(COMPLAINTS_LEDGER.values());

  if (phone) {
    items = items.filter((c) => c.contactPhone && c.contactPhone.includes(phone));
  }
  if (status && status !== 'all') {
    const s = status.toLowerCase();
    items = items.filter(
      (c) =>
        (c.statusCode && c.statusCode.toLowerCase() === s) ||
        (c.status && c.status.toLowerCase().includes(s))
    );
  }
  if (search) {
    const q = search.trim().toLowerCase();
    items = items.filter(
      (c) =>
        (c.trackingId && c.trackingId.toLowerCase().includes(q)) ||
        (c.serviceName && c.serviceName.toLowerCase().includes(q)) ||
        (c.subIssueType && c.subIssueType.toLowerCase().includes(q)) ||
        (c.ward && c.ward.toLowerCase().includes(q)) ||
        (c.landmark && c.landmark.toLowerCase().includes(q)) ||
        (c.contactName && c.contactName.toLowerCase().includes(q)) ||
        (c.contactPhone && c.contactPhone.includes(q))
    );
  }

  // Sort newest first
  items.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());

  res.json({
    total: items.length,
    complaints: items,
  });
});

/**
 * GET /api/municipal/complaints/:trackingId
 * Track real-time status of lodged municipal complaint
 */
router.get('/complaints/:trackingId', (req, res) => {
  const { trackingId } = req.params;
  const complaint = COMPLAINTS_LEDGER.get(trackingId);

  if (!complaint) {
    // Generate realistic active tracking for demo/mock IDs
    return res.json({
      trackingId,
      status: 'Active Investigation',
      statusCode: 'in_progress',
      serviceName: 'Municipal Grievance',
      slaHours: 24,
      createdAt: new Date(Date.now() - 6 * 3600 * 1000).toISOString(),
      expectedResolution: new Date(Date.now() + 18 * 3600 * 1000).toISOString(),
      timeline: [
        { time: new Date(Date.now() - 6 * 3600 * 1000).toISOString(), stage: 'Complaint Lodged', note: 'Token generated' },
        { time: new Date(Date.now() - 3 * 3600 * 1000).toISOString(), stage: 'Under Field Inspection', note: 'Sanitation / Engineering crew dispatched' },
      ],
    });
  }

  res.json(complaint);
});

/**
 * POST /api/municipal/payments/simulate
 * Process civic payments (Property Tax, Water Bill, Trade License) and generate receipt
 */
router.post('/payments/simulate', (req, res) => {
  try {
    const {
      serviceId = 'property-tax',
      serviceTitle = 'Property Tax Payment',
      consumerId = 'PID-894120',
      cityId = 'bengalore',
      amount = 4500,
      paymentMethod = 'UPI / NetBanking',
      payerName = 'Citizen',
    } = req.body;

    const city = CITIES_DATABASE.find((c) => c.id === cityId) || CITIES_DATABASE[0];
    const receiptNumber = `RCPT-${city.shortName}-${Date.now().toString().slice(-8)}`;
    const transactionId = `TXN_${Math.random().toString(36).substring(2, 10).toUpperCase()}`;

    const receipt = {
      receiptNumber,
      transactionId,
      serviceTitle,
      serviceId,
      city: city.name,
      corporation: city.corporationName,
      consumerId,
      payerName,
      amount: Number(amount) || 4500,
      paymentMethod,
      timestamp: new Date().toISOString(),
      financialYear: '2025-2026',
      status: 'SUCCESSFUL',
      digitalSign: `DIGI-CERT-${city.shortName}-OFFICIAL-${Date.now()}`,
      note: 'Statutory receipt under Municipal Corporation Act. Download or print for official records.',
    };

    PAYMENTS_LEDGER.set(receiptNumber, receipt);

    res.json({
      success: true,
      message: 'Municipal payment confirmed and digitally certified',
      receipt,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;

