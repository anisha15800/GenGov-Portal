import React, { useState, useEffect } from 'react';
import {
  Activity, AlertCircle, AlertOctagon, AlertTriangle, ArrowRight, ArrowUpRight,
  Baby, Bot, Building2, Calculator, Calendar, Camera, Check, CheckCircle2,
  ChevronRight, Construction, CreditCard, Download, DraftingCompass, Droplets,
  ExternalLink, FileCheck, FileEdit, FileHeart, FilePlus, FileText, Filter,
  Heart, HelpCircle, Lightbulb, MapPin, MessageSquareWarning, Phone, PlusCircle,
  RefreshCw, Search, ShieldAlert, ShieldCheck, Sparkles, Stethoscope, Store,
  Trash2, Truck, Upload, UserCheck, Wallet, X
} from 'lucide-react';
import BBMPCivicIssueWizard from './BBMPCivicIssueWizard.jsx';
import { getTranslations } from '../services/translations.js';

const QUICK_AI_PROMPTS = [
  { label: '🚰 Water connection for new house', query: 'I want water connection for my new house' },
  { label: '🏠 Property tax calculation & rebate', query: 'Calculate property tax rebate discount' },
  { label: '👶 Apply birth certificate from hospital slip', query: 'Apply birth certificate from hospital slip' },
  { label: '🚧 Report pothole on main road', query: 'Report dangerous pothole on main road' },
  { label: '🗑️ Garbage dumping outside gate', query: 'Report illegal garbage dumping on my street' },
  { label: '🏪 Renew trade license for grocery shop', query: 'Renew trade license for grocery shop' },
  { label: '🏗️ Building plan setback and FAR rules', query: 'Explain building plan setback and FAR rules' },
  { label: '💡 Non-working streetlight repair', query: 'Report non working streetlight on street pole' },
];

export default function MunicipalWorkspace({
  t,
  userName,
  selectedCityId = 'bengalore',
  cities = [],
  onChangeCity,
  onAskAi,
  language = 'en',
  onBackToPortal,
}) {
  const [cityData, setCityData] = useState(null);
  const [services, setServices] = useState([]);
  const [loadingServices, setLoadingServices] = useState(true);
  const [activeCategory, setActiveCategory] = useState('all');

  // AI Service Discovery State
  const [searchQuery, setSearchQuery] = useState('');
  const [aiDiscoverLoading, setAiDiscoverLoading] = useState(false);
  const [aiDiscoveryResult, setAiDiscoveryResult] = useState(null);

  // Active Interactive Modals
  const [activeServiceModal, setActiveServiceModal] = useState(null);
  const [activeModalTab, setActiveModalTab] = useState('overview'); // 'overview' | 'ai-feature' | 'action'
  const [bbmpWizardOpen, setBbmpWizardOpen] = useState(false);
  const [bbmpWizardService, setBbmpWizardService] = useState('road-maintenance');

  // Sub-feature states: Property Tax Calculator
  const [taxInputArea, setTaxInputArea] = useState(1200);
  const [taxInputZone, setTaxInputZone] = useState('Zone A (Prime)');
  const [taxCalculated, setTaxCalculated] = useState(null);
  const [taxExplainText, setTaxExplainText] = useState('');
  const [taxExplainResult, setTaxExplainResult] = useState(null);
  const [taxExplainLoading, setTaxExplainLoading] = useState(false);

  // Sub-feature states: Birth Certificate Hospital Extractor
  const [hospitalSlipText, setHospitalSlipText] = useState('');
  const [extractedHospitalData, setExtractedHospitalData] = useState(null);
  const [extractLoading, setExtractLoading] = useState(false);
  const [birthFormSubmitted, setBirthFormSubmitted] = useState(false);

  // Sub-feature states: Civic Issue / Grievance Reporter
  const [complaintIssueType, setComplaintIssueType] = useState('road');
  const [complaintDesc, setComplaintDesc] = useState('');
  const [complaintLandmark, setComplaintLandmark] = useState('');
  const [complaintImage, setComplaintImage] = useState(null);
  const [complaintVisionAnalysis, setComplaintVisionAnalysis] = useState(null);
  const [visionLoading, setVisionLoading] = useState(false);
  const [lodgedComplaint, setLodgedComplaint] = useState(null);
  const [trackingIdInput, setTrackingIdInput] = useState('');
  const [trackedStatus, setTrackedStatus] = useState(null);

  // Sub-feature states: Municipal Payments
  const [paymentType, setPaymentType] = useState('property-tax');
  const [consumerIdInput, setConsumerIdInput] = useState('PID-908412');
  const [paymentAmount, setPaymentAmount] = useState(4850);
  const [paymentReceipt, setPaymentReceipt] = useState(null);
  const [paymentLoading, setPaymentLoading] = useState(false);

  // Fetch Services & City details whenever selectedCityId changes
  useEffect(() => {
    async function loadCityServices() {
      setLoadingServices(true);
      try {
        const res = await fetch(`/api/municipal/services?city=${selectedCityId}`);
        if (res.ok) {
          const data = await res.json();
          setServices(data.services || []);
        }
      } catch (err) {
        console.warn('Failed to load municipal services:', err);
      } finally {
        setLoadingServices(false);
      }
    }

    const currentCity = cities.find((c) => c.id === selectedCityId) || cities[0];
    setCityData(currentCity);
    loadCityServices();
  }, [selectedCityId, cities]);

  // Handle AI Service Discovery Search
  async function handleAiDiscover(queryOverride) {
    const q = (queryOverride !== undefined ? queryOverride : searchQuery).trim();
    if (!q) return;

    setAiDiscoverLoading(true);
    setAiDiscoveryResult(null);

    try {
      const res = await fetch('/api/municipal/ai-discover', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: q,
          cityId: selectedCityId,
          language,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setAiDiscoveryResult(data.matchedService || null);
      }
    } catch (err) {
      console.warn('AI discovery failed:', err);
    } finally {
      setAiDiscoverLoading(false);
    }
  }

  // Handle Property Tax Calculation
  function calculateTaxEstimate() {
    const area = Number(taxInputArea) || 1200;
    const rate = taxInputZone.includes('A') ? 4.5 : taxInputZone.includes('B') ? 3.5 : 2.5;
    const base = Math.round(area * rate);
    const swm = 600;
    const cess = Math.round(area * 0.4);
    const rebate = Math.round(base * 0.05);
    const net = base - rebate + swm + cess;

    setTaxCalculated({
      baseTax: base,
      swmCess: swm,
      infraCess: cess,
      rebateDiscount: rebate,
      netPayable: net,
    });
  }

  // Handle Gemini Tax Explainer
  async function handleExplainTax() {
    setTaxExplainLoading(true);
    try {
      const res = await fetch('/api/municipal/ai-tax-explain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: taxExplainText || 'Explain 5% early rebate and unit area calculation for residential flat.',
          propertyData: { area: taxInputArea, zone: taxInputZone },
          language,
          cityId: selectedCityId,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setTaxExplainResult(data);
      }
    } catch (e) {
      console.warn('Explain tax failed:', e);
    } finally {
      setTaxExplainLoading(false);
    }
  }

  // Handle Hospital Slip Extraction
  async function handleExtractHospitalSlip() {
    setExtractLoading(true);
    try {
      const res = await fetch('/api/municipal/ai-hospital-extract', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: hospitalSlipText || 'Baby of Sunita Sharma, Male, born 14-Feb-2026 at 08:42 AM at Apollo Cradle Hospital. Father: Rajesh Sharma, Reg IP/2026/89412, Weight 3.1kg.',
          language,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setExtractedHospitalData(data);
      }
    } catch (e) {
      console.warn('Extract failed:', e);
    } finally {
      setExtractLoading(false);
    }
  }

  // Handle Civic Issue Image Analysis
  async function handleAnalyzeCivicImage() {
    setVisionLoading(true);
    try {
      const res = await fetch('/api/municipal/ai-analyze-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          issueType: complaintIssueType,
          imageBase64: complaintImage,
          text: complaintDesc,
          cityId: selectedCityId,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setComplaintVisionAnalysis(data);
      }
    } catch (e) {
      console.warn('Image analysis failed:', e);
    } finally {
      setVisionLoading(false);
    }
  }

  // Handle Lodge Complaint
  async function handleLodgeComplaint() {
    try {
      const res = await fetch('/api/municipal/complaints', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          serviceId: complaintIssueType === 'road' ? 'road-maintenance' : complaintIssueType === 'garbage' ? 'waste-management' : 'grievance-portal',
          serviceName: complaintIssueType === 'road' ? 'Road & Pothole Repair' : complaintIssueType === 'garbage' ? 'Garbage & Waste Clearance' : 'Civic Grievance',
          cityId: selectedCityId,
          description: complaintDesc || 'Civic infrastructure repair required.',
          landmark: complaintLandmark || 'Near Main Gate / Cross Road',
          contactName: userName || 'Citizen',
          contactPhone: '9876543210',
          imageBase64: complaintImage,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setLodgedComplaint(data.complaint);
      }
    } catch (e) {
      console.warn('Lodge complaint error:', e);
    }
  }

  // Handle Track Complaint Status
  async function handleTrackComplaint() {
    const id = trackingIdInput.trim() || 'MUNI-BBMP-894120';
    try {
      const res = await fetch(`/api/municipal/complaints/${encodeURIComponent(id)}`);
      if (res.ok) {
        const data = await res.json();
        setTrackedStatus(data);
      }
    } catch (e) {
      console.warn('Track failed:', e);
    }
  }

  // Handle Municipal Payment Simulation
  async function handleSimulatePayment() {
    setPaymentLoading(true);
    try {
      const res = await fetch('/api/municipal/payments/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          serviceId: paymentType,
          serviceTitle: paymentType === 'property-tax' ? 'Annual Property Tax' : paymentType === 'water' ? 'Monthly Water Utility Bill' : 'Municipal Trade License Fee',
          consumerId: consumerIdInput,
          cityId: selectedCityId,
          amount: paymentAmount,
          payerName: userName || 'Citizen',
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setPaymentReceipt(data.receipt);
      }
    } catch (e) {
      console.warn('Payment failed:', e);
    } finally {
      setPaymentLoading(false);
    }
  }

  const currentCityName = cityData?.name || 'Bengaluru';
  const currentCorpName = cityData?.corporationName || 'Bruhat Bengaluru Mahanagara Palike (BBMP)';
  const mt = t?.municipal || getTranslations(language).municipal;

  const categoryTabs = [
    { id: 'all', label: mt.allServices || 'All Services (15)' },
    { id: 'taxes', label: mt.taxesCategory || 'Taxes & Payments' },
    { id: 'certificates', label: mt.civilCategory || 'Certificates & Civil Reg' },
    { id: 'business', label: mt.licensesCategory || 'Business & Trade' },
    { id: 'infrastructure', label: mt.civicCategory || 'Civic Infrastructure' },
    { id: 'sanitation', label: mt.civicCategory || 'Sanitation & Health' },
    { id: 'governance', label: mt.publicWorksCategory || 'Grievances & Welfare' },
  ];

  const END_TO_END_IDS = ['garbage-waste', 'waste-management', 'streetlight', 'street-light', 'road-maintenance', 'pothole-repair'];

  const filteredServices = services.filter((s) => {
    if (activeCategory === 'all') return true;
    if (activeCategory === 'taxes') return s.category.includes('Taxes');
    if (activeCategory === 'certificates') return s.category.includes('Certificates');
    if (activeCategory === 'business') return s.category.includes('Business');
    if (activeCategory === 'infrastructure') return s.category.includes('Infrastructure') || s.category.includes('Urban');
    if (activeCategory === 'sanitation') return s.category.includes('Sanitation') || s.category.includes('Health');
    if (activeCategory === 'governance') return s.category.includes('Governance') || s.category.includes('Welfare');
    return true;
  });

  const sortedServices = [
    ...filteredServices.filter((s) => END_TO_END_IDS.includes(s.id)),
    ...filteredServices.filter((s) => !END_TO_END_IDS.includes(s.id))
  ];

  return (
    <div className="content municipal-workspace-content">
      {/* City Corporation Hero Banner */}
      <section className="municipal-hero-banner">
        <div className="municipal-hero-left">
          <div className="corp-badge-row">
            <span className="corp-logo-icon">{cityData?.logoIcon || '🏢'}</span>
            <span className="corp-state-tag">{cityData?.state || 'State'}</span>
          </div>

          <h1 className="corp-title">{currentCorpName}</h1>
          <p className="corp-subtitle">
            {mt.officialPortalFor} <strong>{currentCityName}</strong>. {mt.portalSubtitle}
          </p>

          <div className="corp-meta-tags">
            <span className="meta-tag">
              <Phone size={13} /> {mt.helpline} <strong>{cityData?.helpline || '1533'}</strong>
            </span>
            <span className="meta-tag">
              <MapPin size={13} /> {cityData?.wardCount || 198} {mt.wards}
            </span>
            <span className="meta-tag highlight">
              <CheckCircle2 size={13} /> {cityData?.resolvedRate || '93.5%'} {mt.slaResolution}
            </span>
          </div>
        </div>

        <div className="municipal-hero-actions">
          <button
            type="button"
            className="change-city-btn"
            onClick={onChangeCity}
            title={mt.switchCity || 'Change City'}
          >
            <MapPin size={15} />
            <span>{mt.switchCity || 'Change City'}</span>
            <span className="current-city-chip">{currentCityName}</span>
          </button>

          {cityData?.portalUrl && (
            <a
              href={cityData.portalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="official-portal-link-btn"
              title="Open corporation official website"
            >
              <span>Visit Official Website</span>
              <ExternalLink size={14} />
            </a>
          )}
        </div>
      </section>

      {/* AI Service Discovery */}
      <section className="ai-discovery-panel">
        <div className="ai-discovery-header">
          <div className="ai-discovery-input-box">
            <Search size={18} className="search-lead-icon" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAiDiscover()}
              placeholder={mt.aiDiscoverPlaceholder}
              className="ai-discovery-input"
            />
            {searchQuery && (
              <button
                type="button"
                className="clear-search-btn"
                onClick={() => {
                  setSearchQuery('');
                  setAiDiscoveryResult(null);
                }}
              >
                <X size={15} />
              </button>
            )}
            <button
              type="button"
              className="ai-discover-trigger-btn"
              onClick={() => handleAiDiscover()}
              disabled={aiDiscoverLoading}
            >
              {aiDiscoverLoading ? (
                <>
                  <RefreshCw size={15} className="spin-icon" />
                  <span>Identifying...</span>
                </>
              ) : (
                <>
                  <Sparkles size={15} />
                  <span>{mt.aiDiscoverBtn}</span>
                </>
              )}
            </button>
          </div>

          {/* Quick AI Prompt Pills */}
          <div className="quick-prompt-chips">
            <span className="chips-label">Try asking:</span>
            {QUICK_AI_PROMPTS.map((p, idx) => (
              <button
                key={idx}
                type="button"
                className="quick-chip"
                onClick={() => {
                  setSearchQuery(p.query);
                  handleAiDiscover(p.query);
                }}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {/* AI Discovery Structured Result Banner */}
        {aiDiscoveryResult && (
          <div className="ai-discovery-result-card">
            <div className="result-top-bar">
              <div className="result-matched-title">
                <span className="confidence-pill">
                  <CheckCircle2 size={13} /> Verified Service
                </span>
                <h3>{aiDiscoveryResult.serviceName || aiDiscoveryResult.title}</h3>
                <span className="dept-pill">{aiDiscoveryResult.officialDepartment || `${currentCorpName} Operations`}</span>
              </div>
              <button
                type="button"
                className="close-result-btn"
                onClick={() => setAiDiscoveryResult(null)}
              >
                <X size={16} />
              </button>
            </div>

            <p className="result-explanation">
              {aiDiscoveryResult.citizenExplanation}
            </p>

            <div className="result-grid-columns">
              <div className="result-col">
                <h4><FileCheck size={14} /> Required Documents</h4>
                <ul>
                  {(aiDiscoveryResult.requiredDocuments || []).map((doc, i) => (
                    <li key={i}>{doc}</li>
                  ))}
                </ul>
              </div>

              <div className="result-col">
                <h4><CheckCircle2 size={14} /> Eligibility Criteria</h4>
                <ul>
                  {(aiDiscoveryResult.eligibility || [
                    `Property or residence located under ${currentCorpName} jurisdiction`,
                    'Valid Aadhaar or national identity proof',
                  ]).map((el, i) => (
                    <li key={i}>{el}</li>
                  ))}
                </ul>
              </div>

              <div className="result-col">
                <h4><Activity size={14} /> Estimated Fees & Details</h4>
                <div className="meta-stat">
                  <span>Fees:</span> <strong>{aiDiscoveryResult.estimatedFees || 'Nominal municipal fee'}</strong>
                </div>
                <div className="meta-stat">
                  <span>Action:</span> <strong>{aiDiscoveryResult.actionRecommended || 'Apply Online'}</strong>
                </div>
              </div>
            </div>

            <div className="result-actions-row">
              <button
                type="button"
                className="start-application-btn"
                onClick={() => {
                  const sId = aiDiscoveryResult.identifiedServiceId;
                  if (sId === 'road-maintenance' || sId === 'waste-management' || sId === 'streetlight') {
                    setBbmpWizardService(sId);
                    setBbmpWizardOpen(true);
                  } else {
                    const full = services.find((s) => s.id === sId) || services[0];
                    setActiveServiceModal(full);
                    setActiveModalTab('action');
                  }
                }}
              >
                <ArrowRight size={15} />
                <span>Start Application / Action</span>
              </button>

              <button
                type="button"
                className="ask-ai-followup-btn"
                onClick={() => {
                  onAskAi(`How do I apply for ${aiDiscoveryResult.serviceName} in ${currentCityName} and what are the exact fees and documents required?`);
                }}
              >
                <Bot size={15} />
                <span>Ask GenGov AI Assistant</span>
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Category Tabs */}
      <section className="municipal-category-bar">
        <div className="category-tabs-scroll">
          {categoryTabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={`cat-tab ${activeCategory === tab.id ? 'active' : ''}`}
              onClick={() => setActiveCategory(tab.id)}
            >
              <span>{tab.label}</span>
            </button>
          ))}
        </div>
      </section>

      {/* 15 Services Grid */}
      <section className="municipal-services-grid-section">
        <div className="services-grid-header">
          <h2>Official Municipal Services for {currentCityName}</h2>
          <span className="services-count-badge">{filteredServices.length} Services Available</span>
        </div>

        {loadingServices ? (
          <div className="municipal-loading-box">
            <RefreshCw size={24} className="spin-icon" />
            <p>Loading verified {currentCorpName} service catalog...</p>
          </div>
        ) : (
          <div className="municipal-cards-grid">
            {sortedServices.map((service) => {
              const isEndToEnd = service.id === 'road-maintenance' || service.id === 'waste-management' || service.id === 'streetlight' || service.id === 'garbage-waste' || service.id === 'street-light' || service.id === 'pothole-repair';

              return (
                <article className={`muni-card ${service.color || 'emerald'}`} key={service.id}>
                  <div className="muni-card-top">
                    <span className="muni-cat-tag">{service.category}</span>
                  </div>

                  <div className="muni-card-title-row">
                    <div className="muni-card-icon-wrap">
                      {service.id === 'property-tax' && <Building2 size={20} />}
                      {service.id === 'birth-certificate' && <Baby size={20} />}
                      {service.id === 'death-certificate' && <FileHeart size={20} />}
                      {service.id === 'trade-license' && <Store size={20} />}
                      {service.id === 'building-plan' && <DraftingCompass size={20} />}
                      {service.id === 'water-connection' && <Droplets size={20} />}
                      {service.id === 'waste-management' && <Trash2 size={20} />}
                      {service.id === 'streetlight' && <Lightbulb size={20} />}
                      {service.id === 'road-maintenance' && <Construction size={20} />}
                      {service.id === 'drainage-sewerage' && <Droplets size={20} />}
                      {service.id === 'public-health' && <Stethoscope size={20} />}
                      {service.id === 'marriage-registration' && <Heart size={20} />}
                      {service.id === 'grievance-portal' && <MessageSquareWarning size={20} />}
                      {service.id === 'welfare-discovery' && <Sparkles size={20} />}
                      {service.id === 'municipal-payments' && <Wallet size={20} />}
                    </div>
                    <div>
                      <h3 className="muni-card-title">{service.title}</h3>
                      {service.targetUsers && (
                        <span className="target-users-pill">👤 {service.targetUsers}</span>
                      )}
                    </div>
                  </div>

                  <p className="muni-card-desc">{service.description}</p>

                  {/* Available Actions Checklist */}
                  <div className="muni-actions-checklist">
                    <div className="checklist-heading">Available Actions:</div>
                    <ul className="actions-list">
                      {service.actions.map((act) => (
                        <li key={act.id}>
                          <Check size={13} className="action-check-icon" />
                          <span>{act.label}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="muni-card-footer">
                    <div className="card-buttons-row">
                      {isEndToEnd ? (
                        <button
                          type="button"
                          className="muni-open-modal-btn"
                          onClick={() => {
                            setBbmpWizardService(service.id === 'garbage-waste' ? 'waste-management' : service.id === 'street-light' ? 'streetlight' : service.id === 'pothole-repair' ? 'road-maintenance' : service.id);
                            setBbmpWizardOpen(true);
                          }}
                        >
                          <span>{mt.raiseGrievance || 'Raise Complaint'}</span>
                          <ArrowRight size={13} />
                        </button>
                      ) : (
                        <>
                          <button
                            type="button"
                            className="muni-open-modal-btn muni-portal-direct-btn"
                            onClick={() => {
                              if (service.officialPortalUrl) {
                                window.open(service.officialPortalUrl, '_blank', 'noopener,noreferrer');
                              } else {
                                setActiveServiceModal(service);
                                setActiveModalTab('action');
                              }
                            }}
                          >
                            <span>{mt.applyService || 'Apply on Portal'}</span>
                            <ExternalLink size={13} />
                          </button>

                          <button
                            type="button"
                            className="muni-ask-ai-card-btn"
                            title={`Ask AI for help with ${service.title}`}
                            onClick={() => {
                              const promptText = `How do I apply for ${service.title} in ${currentCityName}? Please list the required documents, eligibility, and step-by-step process.`;
                              if (typeof onAskAi === 'function') {
                                onAskAi(promptText);
                              } else if (typeof onAskAiQuery === 'function') {
                                onAskAiQuery(promptText);
                              } else {
                                alert(`AI Assistance:\n\n${promptText}`);
                              }
                            }}
                          >
                            <Bot size={13} />
                            <span>Ask AI</span>
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Version 5.1: BBMP Quick Priority Services Bar (Roads • Garbage • Streetlights) */}
      <section className="bbmp-priority-banner">
        <div className="priority-banner-left">
          <h3>{mt.quickPriorityTitle || 'Civic Grievance Desk'}</h3>
          <p>
            {mt.portalSubtitle}
          </p>
        </div>

        <div className="priority-action-buttons">
          <button
            type="button"
            className="priority-btn road"
            onClick={() => {
              setBbmpWizardService('road-maintenance');
              setBbmpWizardOpen(true);
            }}
          >
            <Construction size={18} />
            <div className="btn-text">
              <strong>{mt.reportRoad}</strong>
              <small>Potholes & Road Repairs</small>
            </div>
            <ArrowRight size={14} className="arrow" />
          </button>

          <button
            type="button"
            className="priority-btn garbage"
            onClick={() => {
              setBbmpWizardService('waste-management');
              setBbmpWizardOpen(true);
            }}
          >
            <Trash2 size={18} />
            <div className="btn-text">
              <strong>{mt.reportGarbage}</strong>
              <small>Blackspots & Waste Pickup</small>
            </div>
            <ArrowRight size={14} className="arrow" />
          </button>

          <button
            type="button"
            className="priority-btn light"
            onClick={() => {
              setBbmpWizardService('streetlight');
              setBbmpWizardOpen(true);
            }}
          >
            <Lightbulb size={18} />
            <div className="btn-text">
              <strong>{mt.reportLight}</strong>
              <small>Fused Lamps & Dark Roads</small>
            </div>
            <ArrowRight size={14} className="arrow" />
          </button>
        </div>
      </section>

      {/* ======================================================== */}
      {/* INTERACTIVE SERVICE MODAL                                */}
      {/* ======================================================== */}
      {activeServiceModal && (
        <div className="scheme-modal-backdrop" onClick={() => setActiveServiceModal(null)}>
          <div className="service-interactive-modal" onClick={(e) => e.stopPropagation()}>
            <div className="service-modal-header">
              <div className="service-modal-title-area">
                <span className="modal-service-badge">{activeServiceModal.category}</span>
                <h2>{activeServiceModal.title}</h2>
                <div className="modal-corp-info">
                  <Building2 size={14} /> {currentCorpName} • {currentCityName}
                </div>
              </div>
              <button
                type="button"
                className="scheme-modal-close"
                onClick={() => setActiveServiceModal(null)}
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Navigation Tabs */}
            <div className="service-modal-tabs-nav">
              <button
                type="button"
                className={`modal-tab-btn ${activeModalTab === 'action' ? 'active' : ''}`}
                onClick={() => setActiveModalTab('action')}
              >
                <FileEdit size={14} /> Interactive Action & Forms
              </button>
              <button
                type="button"
                className={`modal-tab-btn ${activeModalTab === 'ai-feature' ? 'active' : ''}`}
                onClick={() => setActiveModalTab('ai-feature')}
              >
                <Sparkles size={14} /> ⭐ {activeServiceModal.aiFeature?.tag || 'AI Feature'}
              </button>
              <button
                type="button"
                className={`modal-tab-btn ${activeModalTab === 'overview' ? 'active' : ''}`}
                onClick={() => setActiveModalTab('overview')}
              >
                <FileCheck size={14} /> Required Documents & SLA
              </button>
            </div>

            <div className="service-modal-body">
              {/* TAB 1: OVERVIEW & DOCUMENTS */}
              {activeModalTab === 'overview' && (
                <div className="modal-tab-content">
                  <div className="modal-section">
                    <h3>Service Description</h3>
                    <p>{activeServiceModal.description}</p>
                  </div>

                  <div className="modal-section">
                    <h3>Mandatory Required Documents</h3>
                    <ul className="doc-bullet-list">
                      {activeServiceModal.requiredDocuments.map((doc, idx) => (
                        <li key={idx}>
                          <CheckCircle2 size={15} className="check-icon" />
                          <span>{doc}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="modal-section">
                    <h3>Service Actions Available</h3>
                    <div className="action-chips-grid">
                      {activeServiceModal.actions.map((act) => (
                        <div key={act.id} className="action-chip-card">
                          <Check size={14} />
                          <span>{act.label}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: AI FEATURE */}
              {activeModalTab === 'ai-feature' && (
                <div className="modal-tab-content">
                  {/* Property Tax AI Explainer */}
                  {activeServiceModal.id === 'property-tax' && (
                    <div className="ai-sub-feature-panel">
                      <div className="ai-panel-head">
                        <Sparkles size={18} />
                        <h4>Gemini Property Tax Document Explainer</h4>
                      </div>
                      <p>Enter property details or paste your tax notice text. Gemini will explain your unit area base tax, SWM cess, and 5% early rebate in plain words.</p>

                      <div className="form-row-2">
                        <div className="input-group">
                          <label>Built-up Area (Sq. Ft)</label>
                          <input
                            type="number"
                            value={taxInputArea}
                            onChange={(e) => setTaxInputArea(e.target.value)}
                            className="text-input"
                          />
                        </div>
                        <div className="input-group">
                          <label>Municipal Valuation Zone</label>
                          <select
                            value={taxInputZone}
                            onChange={(e) => setTaxInputZone(e.target.value)}
                            className="select-input"
                          >
                            <option value="Zone A (Prime)">Zone A (Prime Commercial / Residential)</option>
                            <option value="Zone B (Intermediate)">Zone B (Intermediate Residential)</option>
                            <option value="Zone C (Outer)">Zone C (Outer Ward Suburbs)</option>
                          </select>
                        </div>
                      </div>

                      <div className="input-group">
                        <label>Notes / Paste Tax Bill Text</label>
                        <textarea
                          rows={3}
                          value={taxExplainText}
                          onChange={(e) => setTaxExplainText(e.target.value)}
                          placeholder="e.g. 'I own a 1200 sqft apartment in South Zone. What is the early payment discount deadline and SWM cess?'"
                          className="textarea-input"
                        />
                      </div>

                      <button
                        type="button"
                        className="ai-action-btn"
                        onClick={handleExplainTax}
                        disabled={taxExplainLoading}
                      >
                        {taxExplainLoading ? <RefreshCw size={15} className="spin-icon" /> : <Sparkles size={15} />}
                        <span>Explain Property Tax with Gemini</span>
                      </button>

                      {taxExplainResult && (
                        <div className="ai-result-explanation-card">
                          <h5>Gemini Tax Assessment Breakdown:</h5>
                          <p>{taxExplainResult.explanation}</p>
                          {taxExplainResult.calculatedEstimate && (
                            <div className="tax-summary-pills">
                              <span>Base Tax: ₹{taxExplainResult.calculatedEstimate.baseTax}</span>
                              <span className="rebate">5% Early Rebate: -₹{taxExplainResult.calculatedEstimate.rebateDiscount}</span>
                              <span>SWM Cess: ₹{taxExplainResult.calculatedEstimate.swmCess}</span>
                              <span className="total">Net Payable: ₹{taxExplainResult.calculatedEstimate.netPayable}</span>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Birth Certificate Hospital Extractor */}
                  {activeServiceModal.id === 'birth-certificate' && (
                    <div className="ai-sub-feature-panel">
                      <div className="ai-panel-head">
                        <Sparkles size={18} />
                        <h4>Gemini Hospital Slip Extractor</h4>
                      </div>
                      <p>Paste or describe hospital discharge record. Gemini will extract child, parents, DoB, and hospital reg ID to auto-fill the birth certificate form.</p>

                      <textarea
                        rows={4}
                        value={hospitalSlipText}
                        onChange={(e) => setHospitalSlipText(e.target.value)}
                        placeholder="e.g. Baby of Priya Sharma, Male, Born 14-Feb-2026 at 08:42 AM at Apollo Cradle Hospital. Father: Rajesh Sharma, Hospital IP Reg No: IP/2026/89412, Birth Weight: 3.1kg..."
                        className="textarea-input"
                      />

                      <button
                        type="button"
                        className="ai-action-btn"
                        onClick={handleExtractHospitalSlip}
                        disabled={extractLoading}
                      >
                        {extractLoading ? <RefreshCw size={15} className="spin-icon" /> : <Sparkles size={15} />}
                        <span>Extract Details & Pre-fill Form</span>
                      </button>

                      {extractedHospitalData && (
                        <div className="ai-result-explanation-card">
                          <h5>Auto-Extracted Hospital Form Data ({extractedHospitalData.confidenceScore || 96}% confidence):</h5>
                          <div className="extracted-fields-grid">
                            <div><strong>Child Name:</strong> {extractedHospitalData.childName}</div>
                            <div><strong>Gender:</strong> {extractedHospitalData.gender}</div>
                            <div><strong>Date of Birth:</strong> {extractedHospitalData.dateOfBirth}</div>
                            <div><strong>Time:</strong> {extractedHospitalData.timeOfBirth}</div>
                            <div><strong>Mother:</strong> {extractedHospitalData.motherName}</div>
                            <div><strong>Father:</strong> {extractedHospitalData.fatherName}</div>
                            <div><strong>Hospital:</strong> {extractedHospitalData.hospitalName}</div>
                            <div><strong>IP Reg No:</strong> {extractedHospitalData.hospitalRegNumber}</div>
                          </div>
                          <button
                            type="button"
                            className="apply-extracted-btn"
                            onClick={() => setActiveModalTab('action')}
                          >
                            <Check size={14} /> Pre-fill Official Form with Extracted Data
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Civic Vision Issue Analyzer for Roads, Waste, Streetlights */}
                  {(activeServiceModal.id === 'road-maintenance' || activeServiceModal.id === 'waste-management' || activeServiceModal.id === 'streetlight') && (
                    <div className="ai-sub-feature-panel">
                      <div className="ai-panel-head">
                        <Sparkles size={18} />
                        <h4>Gemini Civic Vision Analysis</h4>
                      </div>
                      <p>Gemini analyzes photos of road damage, potholes, or uncollected garbage to estimate hazard severity and dispatch crews.</p>

                      <div className="vision-demo-prompt">
                        <textarea
                          rows={3}
                          value={complaintDesc}
                          onChange={(e) => setComplaintDesc(e.target.value)}
                          placeholder={`Describe the ${activeServiceModal.title} issue, or describe photo (e.g. 'Large pothole measuring approx 4 feet across on 80ft road near bus stop, water accumulated')...`}
                          className="textarea-input"
                        />

                        <button
                          type="button"
                          className="ai-action-btn"
                          onClick={() => {
                            setComplaintIssueType(activeServiceModal.id === 'road-maintenance' ? 'road' : 'garbage');
                            handleAnalyzeCivicImage();
                          }}
                          disabled={visionLoading}
                        >
                          {visionLoading ? <RefreshCw size={15} className="spin-icon" /> : <Camera size={15} />}
                          <span>Run Gemini Vision Issue Assessment</span>
                        </button>
                      </div>

                      {complaintVisionAnalysis && (
                        <div className="ai-result-explanation-card">
                          <h5>Gemini Civic Vision Assessment:</h5>
                          <div className="vision-results-grid">
                            <div><strong>Detected Issue:</strong> {complaintVisionAnalysis.detectedIssue}</div>
                            <div><strong>Severity Rating:</strong> <span className="severity-badge">{complaintVisionAnalysis.severity}</span></div>
                            <div><strong>Hazard Score:</strong> {complaintVisionAnalysis.hazardScore}/100</div>
                            <div><strong>Dimensions:</strong> {complaintVisionAnalysis.estimatedDimensions}</div>
                            <div><strong>Assigned Division:</strong> {complaintVisionAnalysis.assignedDepartment}</div>
                            <div><strong>Action Recommended:</strong> {complaintVisionAnalysis.recommendedAction}</div>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* General AI Helper for Other Services */}
                  {activeServiceModal.id !== 'property-tax' && activeServiceModal.id !== 'birth-certificate' && activeServiceModal.id !== 'road-maintenance' && activeServiceModal.id !== 'waste-management' && activeServiceModal.id !== 'streetlight' && (
                    <div className="ai-sub-feature-panel">
                      <div className="ai-panel-head">
                        <Sparkles size={18} />
                        <h4>{activeServiceModal.aiFeature?.tag}</h4>
                      </div>
                      <p>{activeServiceModal.aiFeature?.description}</p>
                      <button
                        type="button"
                        className="ai-action-btn"
                        onClick={() => {
                          onAskAi(`Explain the rules, requirements, and citizen procedures for ${activeServiceModal.title} in ${currentCityName} (${currentCorpName}).`);
                          setActiveServiceModal(null);
                        }}
                      >
                        <Bot size={15} />
                        <span>Consult GenGov AI on this Service</span>
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 3: INTERACTIVE ACTION & FORMS */}
              {activeModalTab === 'action' && (
                <div className="modal-tab-content">
                  {/* Property Tax: Calculate & Pay */}
                  {activeServiceModal.id === 'property-tax' && (
                    <div className="modal-interactive-form">
                      <h4>Annual Property Tax Self-Assessment & Online Payment</h4>
                      <div className="form-grid">
                        <div className="input-group">
                          <label>Property Identification Number (PID / SAS / Khata)</label>
                          <input
                            type="text"
                            value={consumerIdInput}
                            onChange={(e) => setConsumerIdInput(e.target.value)}
                            placeholder="e.g. PID-104-W20-891"
                            className="text-input"
                          />
                        </div>
                        <div className="input-group">
                          <label>Built-up Area (Sq.Ft)</label>
                          <input
                            type="number"
                            value={taxInputArea}
                            onChange={(e) => setTaxInputArea(e.target.value)}
                            className="text-input"
                          />
                        </div>
                        <div className="input-group">
                          <label>Municipal Valuation Zone</label>
                          <select
                            value={taxInputZone}
                            onChange={(e) => setTaxInputZone(e.target.value)}
                            className="select-input"
                          >
                            <option value="Zone A (Prime)">Zone A (Prime Commercial / Residential)</option>
                            <option value="Zone B (Intermediate)">Zone B (Intermediate Residential)</option>
                            <option value="Zone C (Outer)">Zone C (Outer Ward Suburbs)</option>
                          </select>
                        </div>
                        <div className="input-group">
                          <label>Occupancy Status</label>
                          <select className="select-input">
                            <option>Self-Occupied Residential</option>
                            <option>Tenanted / Rented</option>
                            <option>Commercial / Retail</option>
                          </select>
                        </div>
                      </div>

                      <div className="form-action-row">
                        <button
                          type="button"
                          className="calculate-btn"
                          onClick={calculateTaxEstimate}
                        >
                          <Calculator size={15} />
                          <span>Calculate Tax Amount</span>
                        </button>

                        <button
                          type="button"
                          className="pay-btn"
                          onClick={() => {
                            setPaymentType('property-tax');
                            setPaymentAmount(taxCalculated ? taxCalculated.netPayable : 4850);
                            handleSimulatePayment();
                          }}
                          disabled={paymentLoading}
                        >
                          <CreditCard size={15} />
                          <span>Pay Property Tax Now</span>
                        </button>
                      </div>

                      {taxCalculated && (
                        <div className="tax-calculation-card">
                          <div className="calc-row"><span>Base Unit Area Tax:</span> <strong>₹{taxCalculated.baseTax}</strong></div>
                          <div className="calc-row green"><span>5% Early Payment Rebate:</span> <strong>-₹{taxCalculated.rebateDiscount}</strong></div>
                          <div className="calc-row"><span>Solid Waste Management (SWM) Cess:</span> <strong>₹{taxCalculated.swmCess}</strong></div>
                          <div className="calc-row"><span>Civic Infrastructure Cess:</span> <strong>₹{taxCalculated.infraCess}</strong></div>
                          <div className="calc-row total"><span>Net Payable Tax:</span> <strong>₹{taxCalculated.netPayable}</strong></div>
                        </div>
                      )}

                      {paymentReceipt && (
                        <div className="payment-receipt-card">
                          <div className="receipt-head">
                            <CheckCircle2 size={18} className="receipt-ok" />
                            <h5>Official Municipal Corporation Tax Receipt</h5>
                          </div>
                          <div className="receipt-meta">
                            <div>Receipt No: <strong>{paymentReceipt.receiptNumber}</strong></div>
                            <div>Transaction ID: <strong>{paymentReceipt.transactionId}</strong></div>
                            <div>PID: <strong>{paymentReceipt.consumerId}</strong></div>
                            <div>Amount Paid: <strong>₹{paymentReceipt.amount}</strong></div>
                            <div>Status: <span className="status-ok">PAID & CERTIFIED</span></div>
                          </div>
                          <p className="receipt-sign">{paymentReceipt.digitalSign}</p>
                          <button
                            type="button"
                            className="download-receipt-btn"
                            onClick={() => alert(`Receipt ${paymentReceipt.receiptNumber} downloaded successfully!`)}
                          >
                            <Download size={14} /> Download Certified Municipal Tax Receipt
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Birth Certificate Application Form */}
                  {activeServiceModal.id === 'birth-certificate' && (
                    <div className="modal-interactive-form">
                      <h4>Newborn Birth Certificate Registration</h4>
                      <p>Fill out the registration details. If you extracted data using the AI tab, the fields are pre-filled below.</p>

                      <div className="form-grid">
                        <div className="input-group">
                          <label>Child Full Name</label>
                          <input
                            type="text"
                            defaultValue={extractedHospitalData?.childName || 'Aarav Sharma'}
                            className="text-input"
                          />
                        </div>
                        <div className="input-group">
                          <label>Gender</label>
                          <select className="select-input" defaultValue={extractedHospitalData?.gender || 'Male'}>
                            <option>Male</option>
                            <option>Female</option>
                            <option>Other</option>
                          </select>
                        </div>
                        <div className="input-group">
                          <label>Date of Birth</label>
                          <input
                            type="date"
                            defaultValue={extractedHospitalData?.dateOfBirth || '2026-02-14'}
                            className="text-input"
                          />
                        </div>
                        <div className="input-group">
                          <label>Time of Birth</label>
                          <input
                            type="text"
                            defaultValue={extractedHospitalData?.timeOfBirth || '08:42 AM'}
                            className="text-input"
                          />
                        </div>
                        <div className="input-group">
                          <label>Mother Full Name</label>
                          <input
                            type="text"
                            defaultValue={extractedHospitalData?.motherName || 'Priya Sharma'}
                            className="text-input"
                          />
                        </div>
                        <div className="input-group">
                          <label>Father Full Name</label>
                          <input
                            type="text"
                            defaultValue={extractedHospitalData?.fatherName || 'Rajesh Sharma'}
                            className="text-input"
                          />
                        </div>
                        <div className="input-group full-width">
                          <label>Hospital / Place of Birth</label>
                          <input
                            type="text"
                            defaultValue={extractedHospitalData?.hospitalName || 'Apollo Cradle Hospital / Government General Hospital'}
                            className="text-input"
                          />
                        </div>
                      </div>

                      <div className="form-action-row">
                        <button
                          type="button"
                          className="pay-btn"
                          onClick={() => setBirthFormSubmitted(true)}
                        >
                          <FilePlus size={15} />
                          <span>Submit Birth Certificate Application</span>
                        </button>
                      </div>

                      {birthFormSubmitted && (
                        <div className="payment-receipt-card">
                          <div className="receipt-head">
                            <CheckCircle2 size={18} className="receipt-ok" />
                            <h5>Application Submitted to {currentCorpName} Registrar</h5>
                          </div>
                          <p>Reference Token: <strong>BC-REG-{Date.now().toString().slice(-7)}</strong></p>
                          <p>The digitally signed birth certificate with QR verification will be issued within <strong>3 to 7 working days</strong>.</p>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Civic Issue & Complaint Lodger */}
                  {(activeServiceModal.id === 'road-maintenance' || activeServiceModal.id === 'waste-management' || activeServiceModal.id === 'streetlight' || activeServiceModal.id === 'drainage-sewerage' || activeServiceModal.id === 'public-health' || activeServiceModal.id === 'grievance-portal') && (
                    <div className="modal-interactive-form">
                      <h4>Lodge Complaint & Request Field Inspection</h4>
                      <div className="form-grid">
                        <div className="input-group">
                          <label>Complaint Type</label>
                          <select
                            value={complaintIssueType}
                            onChange={(e) => setComplaintIssueType(e.target.value)}
                            className="select-input"
                          >
                            <option value="road">Road & Pothole Repair</option>
                            <option value="garbage">Garbage & Waste Clearance</option>
                            <option value="streetlight">Non-Working Streetlight / Dark Spot</option>
                            <option value="drainage">Sewer Blockage / Drain Overflow</option>
                            <option value="health">Mosquito Breeding / Stray Animals</option>
                          </select>
                        </div>

                        <div className="input-group">
                          <label>Municipal Ward / Zone</label>
                          <select className="select-input">
                            {(cityData?.zones || ['Ward 1', 'Ward 2', 'Central Zone']).map((z) => (
                              <option key={z} value={z}>{z}</option>
                            ))}
                          </select>
                        </div>

                        <div className="input-group full-width">
                          <label>Street Address & Nearest Landmark</label>
                          <input
                            type="text"
                            value={complaintLandmark}
                            onChange={(e) => setComplaintLandmark(e.target.value)}
                            placeholder="e.g. 5th Main, near City Hospital, opposite SBI ATM"
                            className="text-input"
                          />
                        </div>

                        <div className="input-group full-width">
                          <label>Detailed Description</label>
                          <textarea
                            rows={3}
                            value={complaintDesc}
                            onChange={(e) => setComplaintDesc(e.target.value)}
                            placeholder="Describe the issue, exact location, and urgency..."
                            className="textarea-input"
                          />
                        </div>
                      </div>

                      <div className="form-action-row">
                        <button
                          type="button"
                          className="pay-btn"
                          onClick={handleLodgeComplaint}
                        >
                          <AlertTriangle size={15} />
                          <span>Lodge Complaint with {cityData?.shortName || 'Municipal Corp'}</span>
                        </button>
                      </div>

                      {lodgedComplaint && (
                        <div className="payment-receipt-card">
                          <div className="receipt-head">
                            <CheckCircle2 size={18} className="receipt-ok" />
                            <h5>Complaint Successfully Registered</h5>
                          </div>
                          <div className="receipt-meta">
                            <div>Tracking ID: <strong>{lodgedComplaint.trackingId}</strong></div>
                            <div>Assigned SLA: <strong>{lodgedComplaint.slaHours} Hours</strong></div>
                            <div>Expected Resolution: <strong>{new Date(lodgedComplaint.expectedResolution).toLocaleString()}</strong></div>
                            <div>Status: <span className="status-ok">{lodgedComplaint.status}</span></div>
                          </div>
                          <p>SMS notification dispatched to ward engineer. Track progress using the token.</p>
                        </div>
                      )}

                      {/* Complaint Status Tracker */}
                      <div className="complaint-track-subbox">
                        <h5>Already have a Complaint Token? Track Live Status:</h5>
                        <div className="track-input-row">
                          <input
                            type="text"
                            value={trackingIdInput}
                            onChange={(e) => setTrackingIdInput(e.target.value)}
                            placeholder="Enter Token e.g. MUNI-BBMP-894120"
                            className="text-input"
                          />
                          <button
                            type="button"
                            className="calculate-btn"
                            onClick={handleTrackComplaint}
                          >
                            <Activity size={15} />
                            <span>Track Status</span>
                          </button>
                        </div>

                        {trackedStatus && (
                          <div className="status-timeline-card">
                            <div className="timeline-item done">
                              <span className="dot" />
                              <div className="timeline-info">
                                <strong>Complaint Lodged</strong>
                                <small>Token verified on municipal server</small>
                              </div>
                            </div>
                            <div className="timeline-item in-progress">
                              <span className="dot" />
                              <div className="timeline-info">
                                <strong>Field Inspection in Progress</strong>
                                <small>Assigned to Ward Assistant Executive Engineer</small>
                              </div>
                            </div>
                            <div className="timeline-item pending">
                              <span className="dot" />
                              <div className="timeline-info">
                                <strong>Work Order & Resolution Verification</strong>
                                <small>Scheduled within mandated SLA ({trackedStatus.slaHours || 24} hours)</small>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Water Connection Service */}
                  {activeServiceModal.id === 'water-connection' && (
                    <div className="modal-interactive-form">
                      <h4>New Water Connection & Meter Application</h4>
                      <div className="form-grid">
                        <div className="input-group">
                          <label>Connection Type</label>
                          <select className="select-input">
                            <option>Domestic Residential (15mm pipe)</option>
                            <option>Commercial / Apartment Bulk (20mm pipe)</option>
                            <option>Industrial Meter (25mm pipe)</option>
                          </select>
                        </div>
                        <div className="input-group">
                          <label>Property Tax PID Number</label>
                          <input type="text" placeholder="e.g. PID-902148" className="text-input" />
                        </div>
                        <div className="input-group full-width">
                          <label>Site Address</label>
                          <input type="text" placeholder="Plot / Door No, Street, Ward" className="text-input" />
                        </div>
                      </div>

                      <div className="form-action-row">
                        <button
                          type="button"
                          className="pay-btn"
                          onClick={() => alert('New water connection application submitted! Inspection scheduled.')}
                        >
                          <PlusCircle size={15} />
                          <span>Submit Water Connection Request</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Trade License Application */}
                  {activeServiceModal.id === 'trade-license' && (
                    <div className="modal-interactive-form">
                      <h4>Municipal Trade License Application & Renewal</h4>
                      <p>For shop owners, retail stores, eateries, bakeries, and small businesses.</p>
                      <div className="form-grid">
                        <div className="input-group">
                          <label>Establishment Name</label>
                          <input type="text" placeholder="e.g. Sri Lakshmi Supermarket" className="text-input" />
                        </div>
                        <div className="input-group">
                          <label>Business Category</label>
                          <select className="select-input">
                            <option>Grocery / Supermarket</option>
                            <option>Restaurant / Tea Stall (Food & Beverage)</option>
                            <option>Salon / Beauty Parlour</option>
                            <option>Stationery & Printing</option>
                            <option>Pharmacy & Medical Stores</option>
                          </select>
                        </div>
                        <div className="input-group">
                          <label>Shop Area (Sq.Ft)</label>
                          <input type="number" placeholder="e.g. 450" className="text-input" />
                        </div>
                        <div className="input-group">
                          <label>Power Load (HP / kW)</label>
                          <input type="number" placeholder="e.g. 5 HP" className="text-input" />
                        </div>
                      </div>

                      <div className="form-action-row">
                        <button
                          type="button"
                          className="pay-btn"
                          onClick={() => alert('Trade License application generated! Ready for ward scrutiny.')}
                        >
                          <Store size={15} />
                          <span>Submit Trade License Application</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Municipal Payments Center */}
                  {activeServiceModal.id === 'municipal-payments' && (
                    <div className="modal-interactive-form">
                      <h4>Consolidated Civic Payments Gateway</h4>
                      <div className="form-grid">
                        <div className="input-group">
                          <label>Payment Category</label>
                          <select
                            value={paymentType}
                            onChange={(e) => setPaymentType(e.target.value)}
                            className="select-input"
                          >
                            <option value="property-tax">Property Tax</option>
                            <option value="water">Water Utility Bill</option>
                            <option value="trade-license">Trade License Renewal</option>
                            <option value="building-plan">Building Scrutiny Fee</option>
                            <option value="parking">Parking Fines</option>
                          </select>
                        </div>
                        <div className="input-group">
                          <label>Consumer / Assessment / Vehicle No</label>
                          <input
                            type="text"
                            value={consumerIdInput}
                            onChange={(e) => setConsumerIdInput(e.target.value)}
                            className="text-input"
                          />
                        </div>
                        <div className="input-group">
                          <label>Amount (₹)</label>
                          <input
                            type="number"
                            value={paymentAmount}
                            onChange={(e) => setPaymentAmount(e.target.value)}
                            className="text-input"
                          />
                        </div>
                        <div className="input-group">
                          <label>Payment Method</label>
                          <select className="select-input">
                            <option>UPI (Google Pay / PhonePe / Paytm)</option>
                            <option>Net Banking (All Indian Banks)</option>
                            <option>Credit / Debit Card</option>
                          </select>
                        </div>
                      </div>

                      <div className="form-action-row">
                        <button
                          type="button"
                          className="pay-btn"
                          onClick={handleSimulatePayment}
                          disabled={paymentLoading}
                        >
                          <CreditCard size={15} />
                          <span>Pay ₹{paymentAmount} & Download Official Receipt</span>
                        </button>
                      </div>

                      {paymentReceipt && (
                        <div className="payment-receipt-card">
                          <div className="receipt-head">
                            <CheckCircle2 size={18} className="receipt-ok" />
                            <h5>Official Municipal Payment Certified</h5>
                          </div>
                          <div className="receipt-meta">
                            <div>Receipt No: <strong>{paymentReceipt.receiptNumber}</strong></div>
                            <div>Transaction ID: <strong>{paymentReceipt.transactionId}</strong></div>
                            <div>Service: <strong>{paymentReceipt.serviceTitle}</strong></div>
                            <div>Amount: <strong>₹{paymentReceipt.amount}</strong></div>
                            <div>Status: <span className="status-ok">SUCCESSFUL</span></div>
                          </div>
                          <p className="receipt-sign">{paymentReceipt.digitalSign}</p>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Fallback Action for Remaining Services */}
                  {activeServiceModal.id !== 'property-tax' && activeServiceModal.id !== 'birth-certificate' && activeServiceModal.id !== 'water-connection' && activeServiceModal.id !== 'trade-license' && activeServiceModal.id !== 'municipal-payments' && activeServiceModal.id !== 'road-maintenance' && activeServiceModal.id !== 'waste-management' && activeServiceModal.id !== 'streetlight' && activeServiceModal.id !== 'drainage-sewerage' && activeServiceModal.id !== 'public-health' && activeServiceModal.id !== 'grievance-portal' && (
                    <div className="modal-interactive-form">
                      <h4>Start Official Application on {cityData?.shortName} Portal</h4>
                      <p>You can proceed directly with your official municipal credentials or ask GenGov AI for assistance with documentation.</p>

                      <div className="form-action-row">
                        {activeServiceModal.officialPortalUrl && (
                          <a
                            href={activeServiceModal.officialPortalUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="pay-btn"
                          >
                            <span>Open Official Corporation Portal</span>
                            <ExternalLink size={15} />
                          </a>
                        )}

                        <button
                          type="button"
                          className="calculate-btn"
                          onClick={() => {
                            onAskAi(`What is the step-by-step application procedure for ${activeServiceModal.title} under ${currentCorpName}?`);
                            setActiveServiceModal(null);
                          }}
                        >
                          <Bot size={15} />
                          <span>Ask AI Guide for this Service</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="service-modal-footer">
              <span className="corp-footer-helpline">
                Helpline: <strong>{cityData?.helpline || '1533'}</strong>
              </span>
              <button
                type="button"
                className="close-bottom-btn"
                onClick={() => setActiveServiceModal(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Version 5.1 End-to-End BBMP Civic Issue Wizard */}
      {bbmpWizardOpen && (
        <BBMPCivicIssueWizard
          initialServiceId={bbmpWizardService}
          userName={userName}
          onClose={() => setBbmpWizardOpen(false)}
          onComplaintRegistered={(cmp) => {
            setLodgedComplaint(cmp);
          }}
        />
      )}
    </div>
  );
}

