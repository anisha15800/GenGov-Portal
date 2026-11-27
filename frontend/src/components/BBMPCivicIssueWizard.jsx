import React, { useState, useEffect } from 'react';
import {
  Activity, AlertCircle, AlertOctagon, AlertTriangle, ArrowLeft, ArrowRight,
  Camera, Check, CheckCircle2, ChevronRight, Construction, Download, ExternalLink,
  FileCheck, FileText, Info, Lightbulb, MapPin, Phone, RefreshCw, Send,
  ShieldAlert, ShieldCheck, Sparkles, Trash2, Upload, User, X
} from 'lucide-react';

const BBMP_POPULAR_WARDS = [
  { id: 'ward-174', number: 174, name: 'Ward 174 - HSR Layout', zone: 'Bommanahalli Zone', aee: 'AEE K. Suresh (Roads Infrastructure)', jhi: 'JHI Roopa (SWM)', phone: '080-22660012', pincode: '560102' },
  { id: 'ward-150', number: 150, name: 'Ward 150 - Bellandur / Outer Ring Rd', zone: 'Mahadevapura Zone', aee: 'AEE M. Manjunath (Roads Infrastructure)', jhi: 'JHI Siddappa (SWM)', phone: '080-22660034', pincode: '560103' },
  { id: 'ward-176', number: 176, name: 'Ward 176 - BTM Layout', zone: 'South Zone', aee: 'AEE R. Venkatesh (Roads Infrastructure)', jhi: 'JHI Jayashree (SWM)', phone: '080-22660056', pincode: '560068' },
  { id: 'ward-151', number: 151, name: 'Ward 151 - Koramangala', zone: 'South Zone', aee: 'AEE P. Ramesh (Roads Infrastructure)', jhi: 'JHI Lingaraju (SWM)', phone: '080-22660078', pincode: '560034' },
  { id: 'ward-112', number: 112, name: 'Ward 112 - Domlur / Indiranagar', zone: 'East Zone', aee: 'AEE S. Anand (Roads Infrastructure)', jhi: 'JHI Nagaraj (SWM)', phone: '080-22660090', pincode: '560071' },
  { id: 'ward-85', number: 85, name: 'Ward 85 - Doddanekkundi / Marathahalli', zone: 'Mahadevapura Zone', aee: 'AEE V. Gopal (Roads Infrastructure)', jhi: 'JHI Prakash (SWM)', phone: '080-22660021', pincode: '560037' },
  { id: 'ward-149', number: 149, name: 'Ward 149 - Varthur / Whitefield', zone: 'Mahadevapura Zone', aee: 'AEE T. Pradeep (Roads Infrastructure)', jhi: 'JHI Mallikarjun (SWM)', phone: '080-22660043', pincode: '560066' },
  { id: 'ward-160', number: 160, name: 'Ward 160 - Rajajinagar', zone: 'West Zone', aee: 'AEE C. Murthy (Roads Infrastructure)', jhi: 'JHI Shankar (SWM)', phone: '080-22660065', pincode: '560010' },
  { id: 'ward-4', number: 4, name: 'Ward 4 - Yelahanka Satellite Town', zone: 'Yelahanka Zone', aee: 'AEE B. Narayana (Roads Infrastructure)', jhi: 'JHI Geetha (SWM)', phone: '080-22660087', pincode: '560064' },
  { id: 'ward-177', number: 177, name: 'Ward 177 - Jayanagar 4th Block', zone: 'South Zone', aee: 'AEE D. Shivanna (Roads Infrastructure)', jhi: 'JHI Mohan (SWM)', phone: '080-22660099', pincode: '560041' },
];

const SUB_ISSUES = {
  'road-maintenance': [
    { id: 'pothole-deep', label: 'Deep Pothole (> 6 inches depth, vehicular risk)', severity: 'Critical' },
    { id: 'asphalt-eroded', label: 'Road Surface Erosion / Asphalt Peeled Off', severity: 'High' },
    { id: 'footpath-broken', label: 'Broken Footpath Slab / Missing Drain Cover', severity: 'High' },
    { id: 'utility-trench', label: 'Trench dug by BWSSB / BESCOM left unpaved', severity: 'Medium' },
    { id: 'road-cave-in', label: 'Road Cave-in / Sinkhole formation', severity: 'Critical' },
  ],
  'waste-management': [
    { id: 'missed-door-to-door', label: 'Missed door-to-door auto-tipper collection', severity: 'Medium' },
    { id: 'illegal-dumping', label: 'Illegal roadside blackspot dumping', severity: 'Critical' },
    { id: 'overflow-bin', label: 'Overflowing community dumper bin', severity: 'High' },
    { id: 'bulk-cnd-debris', label: 'Bulk tree branches / Construction debris (C&D)', severity: 'Medium' },
    { id: 'drain-garbage-clog', label: 'Garbage clogged in roadside stormwater drain', severity: 'High' },
  ],
  'streetlight': [
    { id: 'single-dark', label: 'Single streetlight bulb fused / dark', severity: 'Medium' },
    { id: 'street-pitch-dark', label: 'Entire street pitch dark (feeder / phase tripped)', severity: 'Critical' },
    { id: 'pole-damaged', label: 'Damaged streetlight pole / hanging live wire', severity: 'Critical' },
    { id: 'daytime-glowing', label: 'Streetlight glowing during daytime (energy waste)', severity: 'Low' },
    { id: 'tree-obstruction', label: 'Tree branches obstructing streetlight illumination', severity: 'Medium' },
  ],
};

// High-quality sample photos for instant zero-friction demonstration
const SAMPLE_PHOTOS = {
  'road-maintenance': {
    title: 'Pothole on 100ft Road (1.8m crater)',
    dataUrl: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="400" height="240" viewBox="0 0 400 240"><rect width="400" height="240" fill="%232b2e34"/><path d="M40 180 Q120 120 220 150 T360 170" stroke="%23f59e0b" stroke-width="4" stroke-dasharray="10,8"/><ellipse cx="210" cy="140" rx="95" ry="48" fill="%23111317" stroke="%23ef4444" stroke-width="3"/><text x="145" y="145" fill="%23fca5a5" font-family="sans-serif" font-weight="bold" font-size="14">POTHOLE CRATER</text><text x="160" y="165" fill="%2394a3b8" font-family="sans-serif" font-size="11">DEPTH: 14 CM</text></svg>',
  },
  'waste-management': {
    title: 'Garbage Blackspot on 27th Main (300kg)',
    dataUrl: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="400" height="240" viewBox="0 0 400 240"><rect width="400" height="240" fill="%23334155"/><rect x="40" y="160" width="320" height="80" fill="%231e293b"/><path d="M100 170 C120 110, 160 100, 200 120 C240 90, 290 120, 310 170 Z" fill="%23065f46" stroke="%2310b981" stroke-width="3"/><text x="135" y="145" fill="%23a7f3d0" font-family="sans-serif" font-weight="bold" font-size="14">ILLEGAL DUMPING</text><text x="160" y="165" fill="%236ee7b7" font-family="sans-serif" font-size="11">VOLUME: 2.5 CU.M</text></svg>',
  },
  'streetlight': {
    title: 'Dark Streetlight Pole #EL-41 (Feeder Trip)',
    dataUrl: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="400" height="240" viewBox="0 0 400 240"><rect width="400" height="240" fill="%23090d16"/><line x1="200" y1="20" x2="200" y2="230" stroke="%2364748b" stroke-width="8"/><circle cx="200" cy="30" r="18" fill="%231e293b" stroke="%23f59e0b" stroke-width="2"/><text x="130" y="80" fill="%23cbd5e1" font-family="sans-serif" font-weight="bold" font-size="13">POLE #EL-41 (DARK)</text><text x="140" y="100" fill="%23ef4444" font-family="sans-serif" font-size="11">ZERO ILLUMINATION</text></svg>',
  },
};

export default function BBMPCivicIssueWizard({
  initialServiceId = 'road-maintenance',
  userName = 'Citizen',
  onClose,
  onComplaintRegistered,
}) {
  const [activeStep, setActiveStep] = useState(1); // 1: Issue & Ward | 2: Photo & AI Vision | 3: Contact & Submit | 4: Live Tracking
  const [selectedService, setSelectedService] = useState(initialServiceId);
  const [subIssue, setSubIssue] = useState('');
  const [selectedWard, setSelectedWard] = useState(BBMP_POPULAR_WARDS[0]);
  const [streetAddress, setStreetAddress] = useState('100 Feet Road, near Sony World Signal');
  const [landmark, setLandmark] = useState('Opposite SBI Bank ATM, 4th Block');
  const [pincode, setPincode] = useState('560034');
  const [gpsLocation, setGpsLocation] = useState('12.9344° N, 77.6288° E (Bengaluru South)');
  const [gpsLoading, setGpsLoading] = useState(false);

  // Photo & Vision state
  const [imageEvidence, setImageEvidence] = useState(SAMPLE_PHOTOS[initialServiceId]?.dataUrl);
  const [visionAnalysis, setVisionAnalysis] = useState(null);
  const [visionLoading, setVisionLoading] = useState(false);

  // Contact state
  const [citizenName, setCitizenName] = useState(userName || 'Citizen');
  const [citizenPhone, setCitizenPhone] = useState('9845012345');
  const [urgentPriority, setUrgentPriority] = useState(true);

  // Ticket & Lifecycle state
  const [submitting, setSubmitting] = useState(false);
  const [createdComplaint, setCreatedComplaint] = useState(null);
  const [simulatingUpdate, setSimulatingUpdate] = useState(false);
  const [escalating, setEscalating] = useState(false);

  // Update sub-issues default whenever service changes
  useEffect(() => {
    const list = SUB_ISSUES[selectedService] || [];
    if (list.length > 0) setSubIssue(list[0].label);
    setImageEvidence(SAMPLE_PHOTOS[selectedService]?.dataUrl || null);
    setVisionAnalysis(null);
  }, [selectedService]);

  // Auto-detect GPS Location
  const handleAutoDetectGps = () => {
    setGpsLoading(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setGpsLocation(`${pos.coords.latitude.toFixed(4)}° N, ${pos.coords.longitude.toFixed(4)}° E`);
          setGpsLoading(false);
        },
        () => {
          // Fallback to Bengaluru Koramangala coordinate
          setGpsLocation('12.9352° N, 77.6245° E (Bengaluru South Geofenced)');
          setGpsLoading(false);
        },
        { timeout: 4000 }
      );
    } else {
      setGpsLocation('12.9352° N, 77.6245° E (Bengaluru South Geofenced)');
      setGpsLoading(false);
    }
  };

  // Run Gemini AI Vision Analysis
  const handleRunAiVision = async () => {
    setVisionLoading(true);
    try {
      const issueTypeParam = selectedService === 'road-maintenance' ? 'road' : selectedService === 'waste-management' ? 'garbage' : 'streetlight';
      const res = await fetch('/api/municipal/ai-analyze-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          issueType: issueTypeParam,
          imageBase64: imageEvidence,
          text: `${subIssue} at ${streetAddress}, ${selectedWard.name}`,
          cityId: 'bengalore',
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setVisionAnalysis(data);
      }
    } catch (e) {
      console.warn('Vision analysis failed:', e);
    } finally {
      setVisionLoading(false);
    }
  };

  // Submit Complaint
  const handleSubmitComplaint = async () => {
    setSubmitting(true);
    try {
      const serviceNameMap = {
        'road-maintenance': 'Road Maintenance & Pothole Patching',
        'waste-management': 'Garbage & Solid Waste Management',
        'streetlight': 'Streetlight Repair & Feeder Restoration',
      };

      const res = await fetch('/api/municipal/complaints', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          serviceId: selectedService,
          serviceName: serviceNameMap[selectedService],
          subIssueType: subIssue,
          cityId: 'bengalore',
          category: selectedService === 'waste-management' ? 'Civic & Sanitation' : 'Civic Infrastructure',
          description: `${subIssue}. Located at ${streetAddress}, Landmark: ${landmark}, GPS: ${gpsLocation}.`,
          landmark: `${streetAddress}, ${landmark}`,
          ward: selectedWard.name,
          contactName: citizenName,
          contactPhone: citizenPhone,
          imageBase64: imageEvidence,
          severity: visionAnalysis?.severity || 'Critical',
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setCreatedComplaint(data.complaint);
        setActiveStep(4);
        if (onComplaintRegistered) onComplaintRegistered(data.complaint);
      }
    } catch (e) {
      console.warn('Submit complaint error:', e);
    } finally {
      setSubmitting(false);
    }
  };

  // Simulate Field Officer Stage Transition (Live lifecycle testing)
  const handleSimulateFieldUpdate = async () => {
    if (!createdComplaint?.trackingId) return;
    setSimulatingUpdate(true);
    try {
      const res = await fetch(`/api/municipal/complaints/${createdComplaint.trackingId}/progress`, {
        method: 'PATCH',
      });
      if (res.ok) {
        const data = await res.json();
        setCreatedComplaint(data.complaint);
      }
    } catch (e) {
      console.warn('Field progress error:', e);
    } finally {
      setSimulatingUpdate(false);
    }
  };

  // Escalate to Zonal Commissioner
  const handleEscalateComplaint = async () => {
    if (!createdComplaint?.trackingId) return;
    setEscalating(true);
    try {
      const res = await fetch(`/api/municipal/complaints/${createdComplaint.trackingId}/escalate`, {
        method: 'POST',
      });
      if (res.ok) {
        const data = await res.json();
        setCreatedComplaint(data.complaint);
      }
    } catch (e) {
      console.warn('Escalation error:', e);
    } finally {
      setEscalating(false);
    }
  };

  const handleDownloadSlip = () => {
    if (!createdComplaint) return;
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert(`Official BBMP Acknowledgement Slip for ${createdComplaint.trackingId} downloaded!`);
      return;
    }
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>BBMP Grievance Slip - ${createdComplaint.trackingId}</title>
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; padding: 32px; color: #0f172a; max-width: 680px; margin: 0 auto; border: 2px solid #059669; border-radius: 12px; }
          .header { text-align: center; border-bottom: 2px solid #e2e8f0; padding-bottom: 16px; margin-bottom: 20px; }
          .title { font-size: 20px; font-weight: 800; color: #047857; margin: 0; letter-spacing: 0.5px; }
          .sub { font-size: 13px; color: #64748b; margin-top: 4px; }
          .badge { display: inline-block; background: #ecfdf5; color: #065f46; border: 1.5px solid #10b981; padding: 6px 14px; border-radius: 6px; font-size: 14px; font-weight: 700; margin-top: 12px; }
          .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-top: 20px; font-size: 13px; }
          .field { background: #f8fafc; padding: 10px 14px; border-radius: 8px; border: 1px solid #e2e8f0; }
          .label { font-size: 11px; text-transform: uppercase; color: #64748b; font-weight: 700; letter-spacing: 0.5px; }
          .val { font-size: 14px; font-weight: 600; color: #0f172a; margin-top: 4px; }
          .location-box { margin-top: 18px; padding: 12px; background: #f1f5f9; border-radius: 8px; font-size: 13px; line-height: 1.5; }
          .footer { text-align: center; margin-top: 28px; font-size: 11px; color: #94a3b8; border-top: 1px solid #e2e8f0; padding-top: 12px; }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="title">BRUHAT BENGALURU MAHANAGARA PALIKE</div>
          <div class="sub">Official Citizen Grievance Acknowledgement Slip • Karnataka</div>
          <div class="badge">TICKET #${createdComplaint.trackingId}</div>
        </div>
        <div class="grid">
          <div class="field"><div class="label">Service Category</div><div class="val">${createdComplaint.serviceName || createdComplaint.serviceId}</div></div>
          <div class="field"><div class="label">Issue Type</div><div class="val">${createdComplaint.subIssueType || 'Civic Issue'}</div></div>
          <div class="field"><div class="label">Ward & Zone</div><div class="val">${createdComplaint.ward || 'Bengaluru'}</div></div>
          <div class="field"><div class="label">Citizen Charter SLA</div><div class="val">${createdComplaint.slaHours || 24} Hours Guaranteed</div></div>
          <div class="field"><div class="label">Assigned Field Officer</div><div class="val">${createdComplaint.assignedOfficer || 'Ward Officer'}</div></div>
          <div class="field"><div class="label">Officer Helpline</div><div class="val">${createdComplaint.officerPhone || '080-22660000'}</div></div>
          <div class="field"><div class="label">Complainant</div><div class="val">${createdComplaint.contactName || 'Citizen'} (${createdComplaint.contactPhone || 'N/A'})</div></div>
          <div class="field"><div class="label">Current Status</div><div class="val">${createdComplaint.status}</div></div>
        </div>
        <div class="location-box">
          <strong>Incident Location / Landmark:</strong><br/>
          ${createdComplaint.landmark || createdComplaint.ward}
        </div>
        <div class="footer">
          Generated automatically by GenGov AI BBMP Civic Engine on ${new Date().toLocaleString('en-IN')}.<br/>
          Track online anytime or call BBMP Control Room Helpline: 080-22660000 / 1533.
        </div>
        <script>window.onload = function() { window.print(); };</script>
      </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <div className="scheme-modal-backdrop" onClick={onClose}>
      <div className="bbmp-wizard-modal-card" onClick={(e) => e.stopPropagation()}>
        {/* Wizard Header */}
        <div className="wizard-modal-header">
          <div className="wizard-corp-tag">
            <span className="corp-circle-icon">🏢</span>
            <div>
              <h3>Bruhat Bengaluru Mahanagara Palike (BBMP)</h3>
              <small>End-to-End Citizen Grievance Redressal Portal • Bengaluru</small>
            </div>
          </div>
          <button className="scheme-modal-close" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        {/* Wizard Step Progress Tracker */}
        <div className="wizard-stepper-bar">
          <div className={`step-item ${activeStep >= 1 ? 'active' : ''} ${activeStep > 1 ? 'completed' : ''}`}>
            <span className="step-num">{activeStep > 1 ? <Check size={12} /> : '1'}</span>
            <span className="step-label">Issue & Ward</span>
          </div>
          <div className="step-divider" />
          <div className={`step-item ${activeStep >= 2 ? 'active' : ''} ${activeStep > 2 ? 'completed' : ''}`}>
            <span className="step-num">{activeStep > 2 ? <Check size={12} /> : '2'}</span>
            <span className="step-label">Photo & AI Vision</span>
          </div>
          <div className="step-divider" />
          <div className={`step-item ${activeStep >= 3 ? 'active' : ''} ${activeStep > 3 ? 'completed' : ''}`}>
            <span className="step-num">{activeStep > 3 ? <Check size={12} /> : '3'}</span>
            <span className="step-label">Verification</span>
          </div>
          <div className="step-divider" />
          <div className={`step-item ${activeStep === 4 ? 'active completed' : ''}`}>
            <span className="step-num">4</span>
            <span className="step-label">Ticket & Tracking</span>
          </div>
        </div>

        {/* Wizard Step Body */}
        <div className="wizard-modal-body">
          {/* STEP 1: ISSUE SELECTION & WARD */}
          {activeStep === 1 && (
            <div className="wizard-step-content">
              <div className="section-title-box">
                <h4>Select BBMP Service Domain to Raise</h4>
                <p>Choose from the 3 priority municipal services in Bengaluru:</p>
              </div>

              {/* Service Selection Tabs */}
              <div className="service-pick-grid">
                <button
                  type="button"
                  className={`service-pick-card ${selectedService === 'road-maintenance' ? 'selected' : ''}`}
                  onClick={() => setSelectedService('road-maintenance')}
                >
                  <div className="pick-icon road"><Construction size={22} /></div>
                  <div className="pick-info">
                    <strong>Road Maintenance</strong>
                    <small>Potholes, asphalt erosion, broken footpath</small>
                  </div>
                  <span className="sla-tag">48h SLA</span>
                </button>

                <button
                  type="button"
                  className={`service-pick-card ${selectedService === 'waste-management' ? 'selected' : ''}`}
                  onClick={() => setSelectedService('waste-management')}
                >
                  <div className="pick-icon garbage"><Trash2 size={22} /></div>
                  <div className="pick-info">
                    <strong>Garbage & Waste</strong>
                    <small>Blackspot dumping, missed auto-tipper, bulk waste</small>
                  </div>
                  <span className="sla-tag">24h SLA</span>
                </button>

                <button
                  type="button"
                  className={`service-pick-card ${selectedService === 'streetlight' ? 'selected' : ''}`}
                  onClick={() => setSelectedService('streetlight')}
                >
                  <div className="pick-icon light"><Lightbulb size={22} /></div>
                  <div className="pick-info">
                    <strong>Streetlight Repair</strong>
                    <small>Fused bulb, dark road stretch, damaged pole</small>
                  </div>
                  <span className="sla-tag">24h SLA</span>
                </button>
              </div>

              {/* Sub-Issue Classification */}
              <div className="form-sub-block">
                <label className="field-label">Specific Issue Category (BBMP Citizen Charter):</label>
                <div className="sub-issues-pill-grid">
                  {(SUB_ISSUES[selectedService] || []).map((sub) => (
                    <button
                      key={sub.id}
                      type="button"
                      className={`sub-issue-pill ${subIssue === sub.label ? 'active' : ''}`}
                      onClick={() => setSubIssue(sub.label)}
                    >
                      <span className={`severity-dot ${sub.severity.toLowerCase()}`} />
                      <span>{sub.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Bengaluru Ward & Geofencing */}
              <div className="form-sub-block">
                <label className="field-label">Select BBMP Ward / Layout in Bengaluru:</label>
                <select
                  value={selectedWard.id}
                  onChange={(e) => {
                    const found = BBMP_POPULAR_WARDS.find((w) => w.id === e.target.value);
                    if (found) {
                      setSelectedWard(found);
                      setPincode(found.pincode);
                    }
                  }}
                  className="wizard-select-input"
                >
                  {BBMP_POPULAR_WARDS.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.name} ({w.zone}) — Pincode: {w.pincode}
                    </option>
                  ))}
                </select>

                <div className="officer-assigned-preview">
                  <Info size={14} className="info-icon" />
                  <span>
                    Assigned Officer: <strong>{selectedService === 'waste-management' ? selectedWard.jhi : selectedWard.aee}</strong> (Helpline: {selectedWard.phone})
                  </span>
                </div>
              </div>

              {/* Exact Location & GPS */}
              <div className="form-row-2">
                <div className="field-group">
                  <label>Street Name & Cross Road</label>
                  <input
                    type="text"
                    value={streetAddress}
                    onChange={(e) => setStreetAddress(e.target.value)}
                    placeholder="e.g. 100 Feet Road, 14th Main"
                    className="wizard-text-input"
                  />
                </div>
                <div className="field-group">
                  <label>Nearest Landmark</label>
                  <input
                    type="text"
                    value={landmark}
                    onChange={(e) => setLandmark(e.target.value)}
                    placeholder="e.g. Near Sony World Signal / Opposite Bus Stop"
                    className="wizard-text-input"
                  />
                </div>
              </div>

              <div className="gps-coordinate-bar">
                <div className="gps-text">
                  <MapPin size={15} />
                  <span>Geofenced GPS: <strong>{gpsLocation}</strong></span>
                </div>
                <button
                  type="button"
                  className="gps-refresh-btn"
                  onClick={handleAutoDetectGps}
                  disabled={gpsLoading}
                >
                  {gpsLoading ? <RefreshCw size={13} className="spin-icon" /> : <MapPin size={13} />}
                  <span>Auto-Detect GPS</span>
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: PHOTO EVIDENCE & AI VISION */}
          {activeStep === 2 && (
            <div className="wizard-step-content">
              <div className="section-title-box">
                <h4>Upload Photo Evidence & AI Vision Diagnosis</h4>
                <p>Gemini analyzes the image, measures hazard dimensions, and estimates severity rating.</p>
              </div>

              {/* Sample Photo Helper Pills */}
              <div className="sample-photo-pill-row">
                <span className="sample-label">Quick Test Photos:</span>
                <button
                  type="button"
                  className="sample-pick-btn"
                  onClick={() => {
                    setImageEvidence(SAMPLE_PHOTOS['road-maintenance'].dataUrl);
                    setVisionAnalysis(null);
                  }}
                >
                  📸 Sample Pothole (1.8m crater)
                </button>
                <button
                  type="button"
                  className="sample-pick-btn"
                  onClick={() => {
                    setImageEvidence(SAMPLE_PHOTOS['waste-management'].dataUrl);
                    setVisionAnalysis(null);
                  }}
                >
                  📸 Sample Garbage Dump (300kg)
                </button>
                <button
                  type="button"
                  className="sample-pick-btn"
                  onClick={() => {
                    setImageEvidence(SAMPLE_PHOTOS['streetlight'].dataUrl);
                    setVisionAnalysis(null);
                  }}
                >
                  📸 Sample Dark Streetlight
                </button>
              </div>

              {/* Photo Preview & Upload Box */}
              <div className="photo-preview-grid">
                <div className="photo-preview-card">
                  {imageEvidence ? (
                    <img src={imageEvidence} alt="Evidence preview" className="evidence-img" />
                  ) : (
                    <div className="photo-placeholder">
                      <Camera size={36} />
                      <span>No image uploaded</span>
                    </div>
                  )}
                  <div className="photo-actions-row">
                    <label className="file-upload-label">
                      <Upload size={14} /> Upload Custom Photo
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            const reader = new FileReader();
                            reader.onload = (ev) => {
                              setImageEvidence(ev.target?.result);
                              setVisionAnalysis(null);
                            };
                            reader.readAsDataURL(file);
                          }
                        }}
                        style={{ display: 'none' }}
                      />
                    </label>
                  </div>
                </div>

                {/* Gemini AI Vision Diagnostic Box */}
                <div className="vision-diagnostic-card">
                  <div className="diagnostic-head">
                    <Sparkles size={16} />
                    <h5>Gemini AI Vision Diagnostic Engine</h5>
                  </div>

                  {!visionAnalysis ? (
                    <div className="vision-pre-run">
                      <p>Run Gemini Vision to automatically determine problem severity, hazard rating, and work crew dispatch requirements.</p>
                      <button
                        type="button"
                        className="run-vision-btn"
                        onClick={handleRunAiVision}
                        disabled={visionLoading}
                      >
                        {visionLoading ? (
                          <>
                            <RefreshCw size={15} className="spin-icon" />
                            <span>Inspecting Image with Gemini...</span>
                          </>
                        ) : (
                          <>
                            <Sparkles size={15} />
                            <span>Analyze Photo with Gemini AI Vision</span>
                          </>
                        )}
                      </button>
                    </div>
                  ) : (
                    <div className="vision-results-breakdown">
                      <div className="diag-row">
                        <span>Detected Issue:</span>
                        <strong>{visionAnalysis.detectedIssue}</strong>
                      </div>
                      <div className="diag-row">
                        <span>Severity Rating:</span>
                        <span className={`severity-badge ${visionAnalysis.severity?.toLowerCase()}`}>
                          {visionAnalysis.severity}
                        </span>
                      </div>
                      <div className="diag-row">
                        <span>Hazard Index:</span>
                        <strong>{visionAnalysis.hazardScore} / 100</strong>
                      </div>
                      <div className="diag-row">
                        <span>Estimated Dimensions:</span>
                        <strong>{visionAnalysis.estimatedDimensions}</strong>
                      </div>
                      <div className="diag-row">
                        <span>Assigned BBMP Unit:</span>
                        <strong>{visionAnalysis.assignedDepartment}</strong>
                      </div>
                      <div className="diag-warning">
                        <ShieldAlert size={14} />
                        <span>{visionAnalysis.safetyWarning}</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: CONTACT & VERIFICATION */}
          {activeStep === 3 && (
            <div className="wizard-step-content">
              <div className="section-title-box">
                <h4>Citizen Contact & Verification</h4>
                <p>Confirm your phone number for real-time BBMP SMS updates and inspection alerts.</p>
              </div>

              <div className="form-row-2">
                <div className="field-group">
                  <label>Citizen Name</label>
                  <input
                    type="text"
                    value={citizenName}
                    onChange={(e) => setCitizenName(e.target.value)}
                    className="wizard-text-input"
                  />
                </div>
                <div className="field-group">
                  <label>Mobile Number (for SMS & OTP)</label>
                  <input
                    type="tel"
                    value={citizenPhone}
                    onChange={(e) => setCitizenPhone(e.target.value)}
                    className="wizard-text-input"
                  />
                </div>
              </div>

              <div className="complaint-summary-card">
                <h5>Summary of BBMP Grievance:</h5>
                <div className="summary-grid">
                  <div><strong>Service:</strong> {selectedService.replace('-', ' ').toUpperCase()}</div>
                  <div><strong>Issue:</strong> {subIssue}</div>
                  <div><strong>Ward:</strong> {selectedWard.name}</div>
                  <div><strong>Location:</strong> {streetAddress}, {landmark}</div>
                  <div><strong>SLA Commitment:</strong> {selectedService === 'road-maintenance' ? '48 Hours' : '24 Hours'}</div>
                  <div><strong>Severity:</strong> {visionAnalysis?.severity || 'High'}</div>
                </div>
              </div>

              <div className="sms-preview-card">
                <span className="sms-pill">Simulated SMS Alert Preview</span>
                <p>
                  "BBMP Alert: Your grievance for {subIssue} has been recorded. Reference token will be sent shortly. Inspection assigned to {selectedWard.name} engineering cell."
                </p>
              </div>
            </div>
          )}

          {/* STEP 4: TICKET GENERATED & LIVE LIFECYCLE TRACKING */}
          {activeStep === 4 && createdComplaint && (
            <div className="wizard-step-content">
              <div className="ticket-success-hero">
                <div className="success-check-badge">
                  <CheckCircle2 size={32} />
                </div>
                <div className="success-copy">
                  <span className="official-pill">Bruhat Bengaluru Mahanagara Palike (BBMP) Official Ticket</span>
                  <h3>Ticket #{createdComplaint.trackingId} Successfully Lodged</h3>
                  <p>Geofenced to <strong>{createdComplaint.ward}</strong>. Assigned to {createdComplaint.assignedOfficer}.</p>
                </div>
              </div>

              {/* SLA Banner */}
              <div className="sla-countdown-banner">
                <div className="sla-time-col">
                  <Activity size={18} />
                  <div>
                    <span>Mandated Citizen Charter SLA:</span>
                    <strong>{createdComplaint.slaHours} Hours Resolution Guarantee</strong>
                  </div>
                </div>
                <div className="sla-target-col">
                  <span>Target Completion:</span>
                  <strong>{new Date(createdComplaint.expectedResolution).toLocaleString()}</strong>
                </div>
              </div>

              {/* Interactive Stage Timeline */}
              <div className="lifecycle-timeline-box">
                <div className="timeline-head-row">
                  <h5>Real-Time Redressal Timeline ({createdComplaint.timeline.length} Stages Completed)</h5>
                  <button
                    type="button"
                    className="simulate-advance-btn"
                    onClick={handleSimulateFieldUpdate}
                    disabled={simulatingUpdate || createdComplaint.statusCode === 'resolved'}
                  >
                    {simulatingUpdate ? <RefreshCw size={13} className="spin-icon" /> : <ChevronRight size={13} />}
                    <span>{createdComplaint.statusCode === 'resolved' ? 'Resolved & Inspected' : 'Simulate Field Officer Update'}</span>
                  </button>
                </div>

                <div className="timeline-stages-flow">
                  {createdComplaint.timeline.map((event, idx) => (
                    <div key={idx} className="timeline-step-row done">
                      <div className="step-marker-col">
                        <span className="marker-dot" />
                        {idx < createdComplaint.timeline.length - 1 && <span className="marker-line" />}
                      </div>
                      <div className="step-content-col">
                        <div className="step-time-badge">{new Date(event.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                        <strong>{event.stage}</strong>
                        <p>{event.note}</p>
                      </div>
                    </div>
                  ))}

                  {createdComplaint.statusCode !== 'resolved' && (
                    <div className="timeline-step-row next-up">
                      <div className="step-marker-col">
                        <span className="marker-dot pending" />
                      </div>
                      <div className="step-content-col">
                        <div className="step-time-badge pending">Pending Next Action</div>
                        <strong>Field Quality Verification & Closeout</strong>
                        <p>AEE inspection report and before/after repair photo upload.</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Escalation & Download Actions */}
              <div className="ticket-action-bar">
                <button
                  type="button"
                  className="download-ack-btn"
                  onClick={handleDownloadSlip}
                >
                  <Download size={14} />
                  <span>Download Official BBMP Slip (PDF)</span>
                </button>

                {!createdComplaint.isEscalated ? (
                  <button
                    type="button"
                    className="escalate-commissioner-btn"
                    onClick={handleEscalateComplaint}
                    disabled={escalating}
                  >
                    {escalating ? <RefreshCw size={14} className="spin-icon" /> : <ShieldAlert size={14} />}
                    <span>Escalate to Zonal Joint Commissioner</span>
                  </button>
                ) : (
                  <div className="escalated-status-chip">
                    <ShieldCheck size={14} />
                    <span>Escalated to Zonal Commissioner • Ref: {createdComplaint.escalationRef}</span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Wizard Footer Navigation */}
        <div className="wizard-modal-footer">
          {activeStep < 4 ? (
            <>
              {activeStep > 1 ? (
                <button
                  type="button"
                  className="wizard-back-btn"
                  onClick={() => setActiveStep((prev) => prev - 1)}
                >
                  <ArrowLeft size={15} /> Back
                </button>
              ) : (
                <div />
              )}

              {activeStep < 3 ? (
                <button
                  type="button"
                  className="wizard-next-btn"
                  onClick={() => setActiveStep((prev) => prev + 1)}
                >
                  <span>Continue</span>
                  <ArrowRight size={15} />
                </button>
              ) : (
                <button
                  type="button"
                  className="wizard-submit-btn"
                  onClick={handleSubmitComplaint}
                  disabled={submitting}
                >
                  {submitting ? (
                    <>
                      <RefreshCw size={15} className="spin-icon" />
                      <span>Lodging Ticket with BBMP...</span>
                    </>
                  ) : (
                    <>
                      <Send size={15} />
                      <span>Lodge BBMP Complaint Now</span>
                    </>
                  )}
                </button>
              )}
            </>
          ) : (
            <button
              type="button"
              className="wizard-submit-btn"
              onClick={onClose}
            >
              <Check size={15} /> Done & Close
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
