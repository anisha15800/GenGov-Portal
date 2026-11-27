import React, { useState, useEffect, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import {
  ArrowUpRight, Bell, Bot, Briefcase, Building2, Camera, Check, CheckCircle2, ChevronRight,
  ClipboardList, ExternalLink, FileCheck, FileText, Filter, Globe2, Landmark, LayoutDashboard,
  LogIn, MapPin, Menu, MessageSquare, Mic, MicOff, Moon, Radio, RefreshCw,
  Search, Server, ShieldCheck, Smartphone, Sparkles, Sun, Upload, Users, Volume2, VolumeX, X
} from 'lucide-react'
import { voiceEngine } from './services/voiceEngine.js'
import CameraScanner from './components/CameraScanner.jsx'
import MunicipalWorkspace from './components/MunicipalWorkspace.jsx'
import CitySelectModal, { DEFAULT_CITIES } from './components/CitySelectModal.jsx'
import TrackRequestWorkspace from './components/TrackRequestWorkspace.jsx'
import MobileServerModal from './components/MobileServerModal.jsx'
import { getTranslations } from './services/translations.js'
import { installApiFetchInterceptor, isNativeMobileApp, getApiBaseUrl } from './services/apiConfig.js'
import './style.css'

// Ensure all relative /api/... requests route cleanly to configured backend on Android mobile
installApiFetchInterceptor()

const INDIAN_STATES = [
  'Karnataka',
  'Maharashtra',
  'Uttar Pradesh',
  'Tamil Nadu',
  'West Bengal',
  'Delhi (NCT)',
  'Bihar',
  'Gujarat',
  'Rajasthan',
  'Kerala',
  'Telangana',
  'Andhra Pradesh',
  'Madhya Pradesh',
  'Punjab',
  'Haryana',
  'Odisha',
  'Assam',
  'Jharkhand',
  'All India / Central',
]

const OCCUPATIONS = [
  { id: 'Student', label: 'Student', icon: '🎓' },
  { id: 'Farmer', label: 'Farmer', icon: '🌾' },
  { id: 'Senior Citizen', label: 'Senior Citizen', icon: '👴' },
  { id: 'Women', label: 'Women', icon: '👩' },
  { id: 'Widow', label: 'Widow', icon: '🕊️' },
  { id: 'Business Man', label: 'Business Man', icon: '💼' },
  { id: 'Entrepreneur', label: 'Entrepreneur', icon: '🚀' },
]

// Translations are centralized and dynamically resolved from ./services/translations.js
const copy = new Proxy({}, {
  get: (_, prop) => getTranslations(prop).portal
});

const schemes = [
  { id: 'pm-kisan', title: 'PM-KISAN Samman Nidhi', type: 'Agriculture', category: 'Agriculture', level: 'Central', state: 'All India', match: '96%', matchPercentage: 96, text: '₹6,000 annual income support for eligible farmer families', summary: '₹6,000 annual direct income support credited in 3 equal installments of ₹2,000 directly into bank accounts of landholding farmer families.', color: 'mint', portalUrl: 'https://pmkisan.gov.in' },
  { id: 'ayushman-bharat', title: 'Ayushman Bharat (PM-JAY)', type: 'Healthcare', category: 'Healthcare', level: 'Central', state: 'All India', match: '92%', matchPercentage: 92, text: '₹5 Lakh cashless health cover per family per year', summary: 'Universal health coverage offering ₹5 Lakhs per family per year cashless treatment in empanelled hospitals across India.', color: 'peach', portalUrl: 'https://pmjay.gov.in' },
  { id: 'pm-ujjwala', title: 'PM Ujjwala 2.0', type: 'Energy', category: 'Energy & Social Welfare', level: 'Central', state: 'All India', match: '84%', matchPercentage: 84, text: 'Deposit-free LPG cylinder connection for eligible households', summary: 'Deposit-free LPG cooking gas connection along with first cylinder refill and stove free of cost for adult women of BPL households.', color: 'lavender', portalUrl: 'https://pmuy.gov.in' },
]

const DEFAULT_STATE_SCHEMES = [
  {
    id: 'karnataka-raitha-vidya-nidhi',
    title: 'Karnataka Raitha Vidya Nidhi Scholarship',
    level: 'State',
    state: 'Karnataka',
    status: 'existing',
    launchTimeline: 'Currently Active',
    occupation: 'Farmer',
    category: 'Education & Agriculture',
    matchPercentage: 97,
    color: 'mint',
    summary: 'Direct annual scholarship of ₹2,000 to ₹11,000 transferred into bank accounts of children of farmers pursuing higher education in Karnataka.',
    eligibilityCriteria: ['Wards / children of farmers residing in Karnataka enrolled in Class 11, Diploma, ITI, Degree or PG'],
    benefits: ['Direct annual education aid between ₹2,000 and ₹11,000 transferred via DBT'],
    requiredDocuments: ['Farmer Certificate / RTC land record of parent', 'Student College ID', 'Aadhaar Card', 'Bank Passbook'],
    applicationSteps: ['Apply on the Karnataka State Scholarship Portal (ssp.postmatric.karnataka.gov.in)'],
    portalUrl: 'https://ssp.postmatric.karnataka.gov.in',
  },
  {
    id: 'gruha-lakshmi-ka',
    title: 'Karnataka Gruha Lakshmi Scheme',
    level: 'State',
    state: 'Karnataka',
    status: 'existing',
    launchTimeline: 'Currently Active',
    occupation: 'Women',
    category: 'Social Welfare & Direct Cash',
    matchPercentage: 96,
    color: 'lavender',
    summary: '₹2,000 monthly direct financial assistance deposited into bank accounts of women heads of households across Karnataka.',
    eligibilityCriteria: ['Woman recognized as woman head of family on BPL / APL / Antyodaya ration cards in Karnataka'],
    benefits: ['₹2,000 monthly direct bank transfer (₹24,000 annually) for family household needs'],
    requiredDocuments: ['Karnataka Ration Card', 'Aadhaar Card of woman and husband', 'Bank Passbook copy'],
    applicationSteps: ['Apply at Karnataka One / Grama One / Bapuji Seva Kendra or Seva Sindhu portal'],
    portalUrl: 'https://sevasindhu.karnataka.gov.in',
  },
  {
    id: 'sandhya-suraksha-ka',
    title: 'Karnataka Sandhya Suraksha Yojana',
    level: 'State',
    state: 'Karnataka',
    status: 'existing',
    launchTimeline: 'Currently Active',
    occupation: 'Senior Citizen',
    category: 'Social Welfare & Old Age',
    matchPercentage: 95,
    color: 'mint',
    summary: 'Monthly old age pension of ₹1,200 for senior citizens aged 65 and above in Karnataka from economically weaker backgrounds.',
    eligibilityCriteria: ['Permanent resident of Karnataka aged 65 years or above with annual income under ₹20,000'],
    benefits: ['₹1,200 monthly pension credited directly to the senior citizen bank account'],
    requiredDocuments: ['Aadhaar Card / Age Proof', 'Income & Caste Certificate', 'Bank Passbook', 'Domicile Proof'],
    applicationSteps: ['Submit application form at Nadakacheri or Atalji Janasnehi Kendra'],
    portalUrl: 'https://nadakacheri.karnataka.gov.in',
  },
]

/**
 * Version 4: In-Depth Scheme Details Modal
 * Displays comprehensive eligibility criteria, required documents, benefits, and how to apply.
 */
function SchemeModal({ scheme, onClose, onAskAi, t }) {
  if (!scheme) return null

  return (
    <div className="scheme-modal-backdrop" onClick={onClose}>
      <div className="scheme-modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="scheme-modal-header">
          <div className="scheme-modal-badges">
            <span className={`scheme-level-badge ${scheme.level === 'State' ? 'state-badge' : 'central-badge'}`}>
              <Landmark size={12} />
              {scheme.level === 'State' ? `${scheme.state} State Scheme` : 'Central Government Initiative'}
            </span>
            <span className="scheme-cat-badge">{scheme.category}</span>
          </div>
          <button className="scheme-modal-close" onClick={onClose} aria-label="Close modal">
            <X size={18} />
          </button>
        </div>

        <h2 className="scheme-modal-title">{scheme.title}</h2>
        <p className="scheme-modal-summary">{scheme.summary || scheme.text}</p>

        <div className="scheme-modal-body">
          {scheme.benefits && scheme.benefits.length > 0 && (
            <div className="scheme-modal-section">
              <h3><Sparkles size={16} /> {t?.schemes?.financialBenefit || 'Key Benefits & Assistance'}</h3>
              <ul className="scheme-detail-list">
                {scheme.benefits.map((item, idx) => (
                  <li key={idx}>
                    <Check size={14} className="check-icon" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {scheme.eligibilityCriteria && scheme.eligibilityCriteria.length > 0 && (
            <div className="scheme-modal-section">
              <h3><CheckCircle2 size={16} /> {t?.schemes?.eligibility || 'Eligibility Criteria'}</h3>
              <ul className="scheme-detail-list">
                {scheme.eligibilityCriteria.map((item, idx) => (
                  <li key={idx}>
                    <Check size={14} className="check-icon" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {scheme.requiredDocuments && scheme.requiredDocuments.length > 0 && (
            <div className="scheme-modal-section">
              <h3><FileText size={16} /> {t?.schemes?.requiredDocs || 'Required Documents'}</h3>
              <ul className="scheme-detail-list">
                {scheme.requiredDocuments.map((item, idx) => (
                  <li key={idx}>
                    <FileCheck size={14} className="check-icon" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {scheme.applicationSteps && scheme.applicationSteps.length > 0 && (
            <div className="scheme-modal-section">
              <h3><ChevronRight size={16} /> {t?.schemes?.applyProcedure || 'Step-by-Step Application Procedure'}</h3>
              <ol className="scheme-steps-numbered">
                {scheme.applicationSteps.map((step, idx) => (
                  <li key={idx}>
                    <span className="step-idx">{idx + 1}</span>
                    <span>{step.replace(/^Step \d+:\s*/i, '')}</span>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>

        <div className="scheme-modal-footer">
          {scheme.portalUrl && (
            <a
              href={scheme.portalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="scheme-portal-link"
            >
              <span>{t?.schemes?.applyOfficial || 'Visit Official Government Portal'}</span>
              <ExternalLink size={14} />
            </a>
          )}
          <button
            type="button"
            className="scheme-ask-ai-btn"
            onClick={() => {
              onAskAi(`How do I apply for ${scheme.title} and what are the exact eligibility documents required?`)
              onClose()
            }}
          >
            <Bot size={15} />
            <span>{t?.schemes?.askAi || 'Ask AI Assistant'}</span>
          </button>
        </div>
      </div>
    </div>
  )
}

const SCHEME_CATEGORIES = [
  'All Categories',
  'Agriculture',
  'Education',
  'Healthcare',
  'Social Welfare',
  'Women Empowerment',
  'MSME & Entrepreneurship',
  'Renewable Energy & Sustainability',
]

const SAMPLE_AI_PROMPTS = [
  { label: '☀️ Solar rooftop subsidy', query: 'solar rooftop subsidy muft bijli' },
  { label: '🌾 Farmer crop support', query: 'farmer crop loan and insurance' },
  { label: '🎓 Student scholarship', query: 'higher education college scholarship' },
  { label: '👵 Senior citizen 70+ healthcare', query: 'senior citizen free hospital treatment' },
  { label: '💼 Business loan without collateral', query: 'collateral free business loan MUDRA' },
  { label: '👩 Women monthly cash grant', query: 'women direct financial assistance' },
  { label: '🛸 Agriculture drone subsidy', query: 'agriculture drone subsidy Drone Didi' },
]

/**
 * Dedicated Schemes Workspace Component
 * Shows upcoming and existing welfare schemes by Central and State Governments
 * Features an AI-powered search bar with instant semantic relevance scoring.
 */
function SchemesWorkspace({
  t,
  userName,
  onOpenSchemeModal,
  onAskAi,
  selectedState: initialPrefState,
  selectedOccupation: initialPrefOcc,
  onBackToPortal,
  language = 'en',
}) {
  const st = t?.schemes || getTranslations(language).schemes
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all') // 'all' | 'existing' | 'upcoming'
  const [levelFilter, setLevelFilter] = useState('all') // 'all' | 'central' | 'state'
  const [stateFilter, setStateFilter] = useState(initialPrefState || 'All India / Central')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [schemes, setSchemes] = useState([])
  const [loading, setLoading] = useState(false)
  const [stats, setStats] = useState({ totalCount: 0, existingCount: 0, upcomingCount: 0 })
  const [aiSearchSummary, setAiSearchSummary] = useState('')

  // Fetch schemes from backend API
  const fetchSchemes = async () => {
    setLoading(true)
    try {
      if (searchQuery.trim().length > 1) {
        const res = await fetch('/api/recommendations/ai-search', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            query: searchQuery,
            state: stateFilter,
            status: statusFilter,
            level: levelFilter,
          }),
        })
        if (res.ok) {
          const data = await res.json()
          setSchemes(data.schemes || [])
          setAiSearchSummary(data.interpretedIntent || '')
          setStats({
            totalCount: data.totalMatches || 0,
            existingCount: (data.schemes || []).filter((s) => s.status === 'existing').length,
            upcomingCount: (data.schemes || []).filter((s) => s.status === 'upcoming').length,
          })
        }
      } else {
        setAiSearchSummary('')
        const params = new URLSearchParams()
        if (statusFilter !== 'all') params.set('status', statusFilter)
        if (levelFilter !== 'all') params.set('level', levelFilter)
        if (stateFilter && stateFilter !== 'All India / Central') params.set('state', stateFilter)
        if (categoryFilter !== 'all') params.set('category', categoryFilter)

        const res = await fetch(`/api/recommendations?${params.toString()}`)
        if (res.ok) {
          const data = await res.json()
          setSchemes(data.schemes || [])
          setStats({
            totalCount: data.totalCount || 0,
            existingCount: data.existingCount || 0,
            upcomingCount: data.upcomingCount || 0,
          })
        }
      }
    } catch (err) {
      console.warn('Error fetching schemes workspace data:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchSchemes()
    }, 200)
    return () => clearTimeout(timer)
  }, [searchQuery, statusFilter, levelFilter, stateFilter, categoryFilter])

  return (
    <div className="content schemes-workspace-content">
      {/* Workspace Banner */}
      <section className="schemes-hero-banner">
        <div className="schemes-hero-copy">
          <p className="eyebrow"><Landmark size={13} /> {st.eyebrow}</p>
          <h1>{st.title}</h1>
        </div>
      </section>

      {/* AI Powered Search Engine Bar */}
      <section className="schemes-search-section">
        <div className="ai-search-box-wrapper">
          <div className="ai-search-input-row">
            <span className="search-lead-icon"><Search size={18} /></span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={st.searchPlaceholder}
              className="ai-search-input"
            />
            {searchQuery && (
              <button
                type="button"
                className="search-clear-btn"
                onClick={() => setSearchQuery('')}
                title="Clear search"
              >
                <X size={15} />
              </button>
            )}
            <button
              type="button"
              className="ai-search-trigger-btn"
              onClick={fetchSchemes}
            >
              <Sparkles size={15} />
              <span>{st.aiSearch || 'AI Search'}</span>
            </button>
          </div>

          {/* Quick AI Prompt Pills */}
          <div className="ai-quick-prompts">
            <span className="quick-label">{st.tryAsking || 'Try asking:'}</span>
            {SAMPLE_AI_PROMPTS.map((p, idx) => (
              <button
                key={idx}
                type="button"
                className="ai-prompt-chip"
                onClick={() => setSearchQuery(p.query)}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {/* AI Intent & Match Summary Banner */}
        {aiSearchSummary && (
          <div className="ai-search-intent-banner">
            <Sparkles size={15} className="sparkle-icon" />
            <span>{aiSearchSummary}</span>
          </div>
        )}
      </section>

      {/* Filter Toolbar: Level, State, Category */}
      <section className="schemes-filter-toolbar">
        {/* Level, State & Category Selectors */}
        <div className="secondary-filters-row">
          <div className="filter-select-group">
            <label htmlFor="level-filter">
              <Landmark size={14} /> {st.level || 'Level'}
            </label>
            <select
              id="level-filter"
              value={levelFilter}
              onChange={(e) => setLevelFilter(e.target.value)}
            >
              <option value="all">{st.allLevels || 'All Levels (Central & State)'}</option>
              <option value="central">{st.centralGovt || 'Central Government'}</option>
              <option value="state">{st.stateGovt || 'State Government'}</option>
            </select>
          </div>

          <div className="filter-select-group">
            <label htmlFor="state-filter-dir">
              <MapPin size={14} /> {st.state || 'State'}
            </label>
            <select
              id="state-filter-dir"
              value={stateFilter}
              onChange={(e) => setStateFilter(e.target.value)}
            >
              {INDIAN_STATES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-select-group">
            <label htmlFor="category-filter-dir">
              <Filter size={14} /> {st.category || 'Category'}
            </label>
            <select
              id="category-filter-dir"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              {SCHEME_CATEGORIES.map((c) => (
                <option key={c} value={c === 'All Categories' ? 'all' : c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Directory Grid of Schemes */}
      <section className="schemes-directory-results">
        <div className="results-meta-row">
          <span>
            Showing <strong>{schemes.length}</strong> schemes
            {stateFilter !== 'All India / Central' ? ` for ${stateFilter}` : ''}
          </span>
          {(searchQuery || statusFilter !== 'all' || levelFilter !== 'all' || categoryFilter !== 'all' || stateFilter !== 'All India / Central') && (
            <button
              type="button"
              className="clear-all-filters-btn"
              onClick={() => {
                setSearchQuery('')
                setStatusFilter('all')
                setLevelFilter('all')
                setCategoryFilter('all')
                setStateFilter('All India / Central')
              }}
            >
              {st.resetFilters || 'Reset Filters'}
            </button>
          )}
        </div>

        {loading ? (
          <div className="schemes-loading-state">
            <div className="ai-spinner" />
            <span>{st.scanningSchemes || 'Scanning verified Central and State scheme databases...'}</span>
          </div>
        ) : schemes.length === 0 ? (
          <div className="schemes-empty-state">
            <div className="empty-icon"><Landmark size={32} /></div>
            <h3>{st.noSchemesFound || 'No matching welfare schemes found'}</h3>
            <p>Try searching with another keyword or resetting the filters to view all initiatives.</p>
            <button
              type="button"
              className="ask-button"
              onClick={() => {
                setSearchQuery('')
                setStatusFilter('all')
                setLevelFilter('all')
                setCategoryFilter('all')
                setStateFilter('All India / Central')
              }}
            >
              {st.viewAll || 'View All Schemes'}
            </button>
          </div>
        ) : (
          <div className="schemes-directory-grid">
            {schemes.map((s) => (
              <article
                className="scheme-directory-card"
                key={s.id || s.title}
              >
                <div className="dir-card-level-row">
                  <span className={`level-pill ${s.level === 'State' ? 'state' : 'central'}`}>
                    <Landmark size={12} />
                    {s.level === 'State' ? `${s.state} State` : 'Central Govt'}
                  </span>
                  <span className="category-pill">{s.category}</span>
                </div>

                <h3 className="dir-card-title">{s.title}</h3>

                {/* AI Match Reason Highlight */}
                {s.aiMatchReason && searchQuery && (
                  <div className="dir-card-ai-reason">
                    <Sparkles size={12} />
                    <span>{s.aiMatchReason}</span>
                  </div>
                )}

                <p className="dir-card-summary">{s.summary}</p>

                {/* Key Benefits Preview */}
                {s.benefits && s.benefits.length > 0 && (
                  <div className="dir-card-benefits">
                    <div className="benefits-label"><CheckCircle2 size={13} /> Key Benefits:</div>
                    <ul>
                      {s.benefits.slice(0, 2).map((b, bIdx) => (
                        <li key={bIdx}>{b}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="dir-card-actions">
                  <button
                    type="button"
                    className="dir-view-btn"
                    onClick={() => onOpenSchemeModal(s)}
                  >
                    {st.viewDetails} <ArrowUpRight size={14} />
                  </button>

                  <div className="dir-action-icons">
                    <button
                      type="button"
                      className="dir-ask-ai-icon-btn"
                      title={st.askAi}
                      onClick={() => onAskAi(`Explain full details, documents, and application steps for ${s.title}`)}
                    >
                      <Bot size={15} />
                    </button>
                    {s.portalUrl && (
                      <a
                        href={s.portalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="dir-portal-icon-link"
                        title="Visit Official Government Portal"
                      >
                        <ExternalLink size={14} />
                      </a>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

function App() {
  const [activeWorkspace, setActiveWorkspace] = useState('citizen') // 'citizen' | 'schemes' | 'municipal' | 'track'
  const [language, setLanguage] = useState(() => {
    try {
      return localStorage.getItem('gengov.language') || 'en'
    } catch {
      return 'en'
    }
  })
  const handleLanguageChange = (newLang) => {
    setLanguage(newLang)
    try {
      localStorage.setItem('gengov.language', newLang)
    } catch (e) {
      console.warn('Failed to persist language preference:', e)
    }
  }
  const [query, setQuery] = useState('')
  const [uploaded, setUploaded] = useState(false)
  const [attachedFile, setAttachedFile] = useState(null)
  const [loading, setLoading] = useState(false)
  const [aiResult, setAiResult] = useState(null)
  const [user, setUser] = useState(null)

  // Version 3 - Voice & Multimodal Vision State
  const [isVoiceActive, setIsVoiceActive] = useState(false)
  const [voiceStatus, setVoiceStatus] = useState('idle') // 'idle' | 'listening' | 'thinking' | 'speaking'
  const [voiceTranscript, setVoiceTranscript] = useState('')
  const [isAudioPlaying, setIsAudioPlaying] = useState(false)
  const [isCameraOpen, setIsCameraOpen] = useState(false)
  const [autoReadAloud, setAutoReadAloud] = useState(() => {
    try {
      return localStorage.getItem('gengov.autoread') !== 'false'
    } catch {
      return true
    }
  })

  // Persist autoReadAloud preference
  useEffect(() => {
    try {
      localStorage.setItem('gengov.autoread', autoReadAloud ? 'true' : 'false')
    } catch {}
  }, [autoReadAloud])

  // Version 5 - Municipal Services State
  const [selectedCityId, setSelectedCityId] = useState(() => {
    try {
      return localStorage.getItem('gengov.municipal.city') || ''
    } catch {
      return ''
    }
  })
  const [isCityModalOpen, setIsCityModalOpen] = useState(false)
  const [municipalCities, setMunicipalCities] = useState(() => DEFAULT_CITIES)
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false)
  const [isServerModalOpen, setIsServerModalOpen] = useState(false)
  const [apiBaseUrl, setApiBaseUrlState] = useState(() => getApiBaseUrl())

  useEffect(() => {
    fetch('/api/municipal/cities')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (Array.isArray(data?.cities) && data.cities.length > 0) {
          setMunicipalCities(data.cities)
        }
      })
      .catch((err) => console.debug('Could not load municipal cities:', err))
  }, [apiBaseUrl])

  const handleOpenMunicipal = () => {
    setIsMobileDrawerOpen(false)
    if (!selectedCityId) {
      setIsCityModalOpen(true)
    } else {
      setActiveWorkspace('municipal')
    }
  }

  const handleSelectWorkspace = (ws) => {
    setIsMobileDrawerOpen(false)
    if (ws === 'municipal') {
      handleOpenMunicipal()
    } else {
      setActiveWorkspace(ws)
    }
  }

  const handleSelectCity = (cityId) => {
    setSelectedCityId(cityId)
    localStorage.setItem('gengov.municipal.city', cityId)
    setActiveWorkspace('municipal')
  }

  const voiceSessionActiveRef = useRef(false)
  voiceSessionActiveRef.current = isVoiceActive

  const [isDark, setIsDark] = useState(() => {
    try {
      return localStorage.getItem('gengov.theme') === 'night'
    } catch {
      return false
    }
  })

  // Sync dark theme with body class and localStorage
  useEffect(() => {
    try {
      document.body.classList.toggle('theme-night', isDark)
      localStorage.setItem('gengov.theme', isDark ? 'night' : 'day')
    } catch (err) {
      console.debug('Failed to sync theme preference', err)
    }
  }, [isDark])

  const [queriesList, setQueriesList] = useState([
    {
      query_text: 'How to update address in Aadhaar card?',
      answer: 'Visit myaadhaar.uidai.gov.in and select Address Update Online with valid Proof of Address.',
      domain: 'Aadhaar Services',
      created_at: new Date().toISOString(),
      language: 'en',
    },
    {
      query_text: 'How to link PAN with Aadhaar?',
      answer: 'Go to incometax.gov.in, submit PAN and Aadhaar, and complete Aadhaar OTP verification.',
      domain: 'PAN Card Services',
      created_at: new Date().toISOString(),
      language: 'en',
    },
    {
      query_text: 'Documents needed for fresh Passport',
      answer: 'Aadhaar (PoA & DoB) and 10th standard certificate (Non-ECR) at Passport Seva Kendra.',
      domain: 'Passport Seva',
      created_at: new Date().toISOString(),
      language: 'en',
    },
  ])

  const fullTranslations = getTranslations(language)
  const t = { ...fullTranslations.portal, ...fullTranslations }

  // Version 4 - Citizen Profile State & Scheme Recommendations
  const [selectedState, setSelectedState] = useState(() => {
    try {
      return localStorage.getItem('gengov.citizen.state') || 'Karnataka'
    } catch {
      return 'Karnataka'
    }
  })
  const [selectedOccupation, setSelectedOccupation] = useState(() => {
    try {
      return localStorage.getItem('gengov.citizen.occupation') || 'Farmer'
    } catch {
      return 'Farmer'
    }
  })
  const [schemesData, setSchemesData] = useState({
    totalCount: 6,
    stateSchemesCount: DEFAULT_STATE_SCHEMES.length,
    centralSchemesCount: schemes.length,
    schemes: [...DEFAULT_STATE_SCHEMES, ...schemes],
    stateSchemes: DEFAULT_STATE_SCHEMES,
    centralSchemes: schemes,
  })
  const [loadingSchemes, setLoadingSchemes] = useState(false)
  const [activeSchemeModal, setActiveSchemeModal] = useState(null)
  const [prefSyncStatus, setPrefSyncStatus] = useState('')

  // Load user session and fetch past queries + preferences from Supabase backend
  useEffect(() => {
    try {
      const stored = localStorage.getItem('gengov.auth.user')
      if (stored) {
        const parsed = JSON.parse(stored)
        setUser(parsed)
        if (parsed.state) setSelectedState(parsed.state)
        if (parsed.occupation) setSelectedOccupation(parsed.occupation)
      }
    } catch (e) {
      console.debug('Failed to load local user', e)
    }

    // Load recent queries and profile preferences from backend
    const sessionRaw = localStorage.getItem('gengov.auth.session')
    let token = null
    try {
      if (sessionRaw) {
        token = JSON.parse(sessionRaw)?.access_token
      }
    } catch {}

    if (token) {
      fetch('/api/auth/me', {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data?.user) {
            setUser(data.user)
            if (data.user.state) {
              setSelectedState(data.user.state)
              localStorage.setItem('gengov.citizen.state', data.user.state)
            }
            if (data.user.occupation) {
              setSelectedOccupation(data.user.occupation)
              localStorage.setItem('gengov.citizen.occupation', data.user.occupation)
            }
          }
        })
        .catch(() => {})
    }

    fetch('/api/queries', {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setQueriesList(data)
        }
      })
      .catch((err) => console.debug('Could not load query history:', err))
  }, [])

  // Fetch Central and State Schemes based on State and Occupation
  const fetchCuratedSchemes = async (st, occ) => {
    setLoadingSchemes(true)
    try {
      const res = await fetch(`/api/recommendations?state=${encodeURIComponent(st)}&occupation=${encodeURIComponent(occ)}`)
      if (res.ok) {
        const data = await res.json()
        setSchemesData(data)
      }
    } catch (err) {
      console.warn('Could not load recommendations:', err)
    } finally {
      setLoadingSchemes(false)
    }
  }

  // Trigger scheme update on state/occupation change
  useEffect(() => {
    fetchCuratedSchemes(selectedState, selectedOccupation)
  }, [selectedState, selectedOccupation])

  // Handle user updating State or Occupation preferences
  const handlePreferenceChange = async (newState, newOccupation) => {
    const s = newState !== undefined ? newState : selectedState
    const o = newOccupation !== undefined ? newOccupation : selectedOccupation

    if (newState !== undefined) setSelectedState(s)
    if (newOccupation !== undefined) setSelectedOccupation(o)

    localStorage.setItem('gengov.citizen.state', s)
    localStorage.setItem('gengov.citizen.occupation', o)

    // Update currentUser in localStorage if exists
    try {
      const userRaw = localStorage.getItem('gengov.auth.user')
      if (userRaw) {
        const u = JSON.parse(userRaw)
        u.state = s
        u.occupation = o
        localStorage.setItem('gengov.auth.user', JSON.stringify(u))
        setUser(u)
      }
    } catch {}

    setPrefSyncStatus('Saving...')

    // Persist to Supabase users_new table via backend API
    const sessionRaw = localStorage.getItem('gengov.auth.session')
    let token = null
    try {
      if (sessionRaw) {
        token = JSON.parse(sessionRaw)?.access_token
      }
    } catch {}

    try {
      await fetch('/api/auth/preferences', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ state: s, occupation: o }),
      })
      setPrefSyncStatus('Saved')
      setTimeout(() => setPrefSyncStatus(''), 2500)
    } catch (err) {
      console.warn('Preference sync note:', err)
      setPrefSyncStatus('')
    }
  }

  // Handle Document Upload Verification
  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    setAttachedFile(file)
    setUploaded(true)
    setLoading(true)

    const formData = new FormData()
    formData.append('document', file)

    try {
      const res = await fetch('/api/documents/understand', {
        method: 'POST',
        body: formData,
      })
      if (!res.ok) throw new Error('Document analysis failed')
      const doc = await res.json()
      setAiResult({
        answer: doc.summary,
        domain: doc.domain,
        speechTranscript: doc.summary,
        structuredResult: {
          ...doc.structuredResult,
          requiredDocuments: doc.verificationTips,
          applicationSteps: [
            `Detected Document: ${doc.fileName} (${doc.fileType})`,
            `Issuing Authority: ${doc.authority}`,
            `Eligible for Services: ${doc.eligibleServices?.join(', ')}`,
            `Official verification portal: ${doc.portal}`,
          ],
          officialPortals: [{ name: doc.authority, url: doc.portal }],
          suggestedFollowUps: [
            `What schemes can I apply for with my ${doc.domain}?`,
            `How to verify validity of my ${doc.fileName}?`,
          ],
        },
      })
    } catch (err) {
      console.warn('Doc upload error:', err)
    } finally {
      setLoading(false)
    }
  }

  // Execute Grounded Civic AI Query
  const handleAsk = async (textOverride = null, options = {}) => {
    const questionText = (typeof textOverride === 'string' ? textOverride : query).trim()
    if (!questionText || loading) return null

    const fullQuestion = attachedFile
      ? `${questionText} [Referencing attached document: ${attachedFile.name}]`
      : questionText

    setLoading(true)
    setQuery('')

    const sessionRaw = localStorage.getItem('gengov.auth.session')
    let token = null
    try {
      if (sessionRaw) {
        token = JSON.parse(sessionRaw)?.access_token
      }
    } catch {}

    let clientSessionId = sessionStorage.getItem('gengov.session.id')
    if (!clientSessionId) {
      clientSessionId = `sess_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`
      sessionStorage.setItem('gengov.session.id', clientSessionId)
    }

    try {
      const res = await fetch('/api/queries', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          text: fullQuestion,
          language,
          sessionId: clientSessionId,
        }),
      })

      if (!res.ok) {
        throw new Error('Failed to resolve query with AI service')
      }

      const result = await res.json()
      setAiResult(result)

      // Add to recent queries feed
      setQueriesList((prev) => [
        {
          id: result.id || `q-${Date.now()}`,
          query_text: questionText,
          answer: result.answer,
          domain: result.domain,
          structured_result: result.structuredResult,
          created_at: new Date().toISOString(),
          language,
        },
        ...prev.slice(0, 19),
      ])

      // Every time an inquiry is resolved, read aloud in text + audio mode
      if (autoReadAloud && !options.skipSpeech) {
        toggleSpeakAnswer(result.speechTranscript || result.answer)
      }

      return result
    } catch (err) {
      console.error('Ask error:', err)
      const errorResult = {
        answer: 'GenGov AI was unable to reach the resolution engine. Please ensure the backend is running.',
        domain: 'System Note',
      }
      setAiResult(errorResult)
      return errorResult
    } finally {
      setLoading(false)
    }
  }

  // --- Version 3: Continuous Voice Chat Engine ---
  function stopContinuousVoiceSession() {
    setIsVoiceActive(false)
    voiceSessionActiveRef.current = false
    setVoiceStatus('idle')
    setVoiceTranscript('')
    voiceEngine.stopListening()
    voiceEngine.stopSpeech()
    setIsAudioPlaying(false)
  }

  function startContinuousVoiceSession() {
    if (!voiceEngine.isSpeechRecognitionSupported()) {
      alert('Speech recognition is not supported in this browser. Please use Google Chrome, Edge, or Safari.')
      return
    }

    setIsVoiceActive(true)
    voiceSessionActiveRef.current = true
    setVoiceStatus('listening')
    setVoiceTranscript('')
    voiceEngine.stopSpeech()
    setIsAudioPlaying(false)

    listenTurn()
  }

  function listenTurn() {
    if (!voiceSessionActiveRef.current) return
    setVoiceStatus('listening')
    setVoiceTranscript('')

    voiceEngine.startListening({
      language,
      onResult: ({ transcript }) => {
        setVoiceTranscript(transcript)
        setQuery(transcript)
      },
      onError: (err) => {
        console.warn('Voice error:', err)
        if (voiceSessionActiveRef.current) {
          // Retry after brief pause if still in voice mode
          setTimeout(() => {
            if (voiceSessionActiveRef.current) listenTurn()
          }, 1400)
        }
      },
      onEnd: async (finalText) => {
        const textToProcess = (finalText || voiceTranscript).trim()
        if (!voiceSessionActiveRef.current) return

        if (!textToProcess) {
          // No speech detected, keep listening
          listenTurn()
          return
        }

        // Check if citizen wants to conclude conversation
        if (voiceEngine.isCompletionIntent(textToProcess)) {
          setVoiceStatus('speaking')
          const farewell =
            language === 'hi'
              ? 'आपका बहुत-बहुत धन्यवाद! सरकारी सेवाओं में किसी भी अन्य सहायता के लिए आप कभी भी पूछ सकते हैं।'
              : language === 'kn'
              ? 'ಧನ್ಯವಾದಗಳು! ಸರ್ಕಾರಿ ಸೇವೆಗಳ ಯಾವುದೇ ಸಹಾಯಕ್ಕಾಗಿ ನೀವು ಯಾವಾಗ ಬೇಕಾದರೂ ಕೇಳಬಹುದು.'
              : language === 'bn'
              ? 'আপনাকে ধন্যবাদ! সরকারি পরিষেবা এবং তথ্যের জন্য আপনি যে কোনো সময় জিজ্ঞাসা করতে পারেন।'
              : "You're welcome! Feel free to ask whenever you need guidance with government services."

          voiceEngine.speak({
            text: farewell,
            language,
            onStart: () => setIsAudioPlaying(true),
            onEnd: () => {
              setIsAudioPlaying(false)
              stopContinuousVoiceSession()
            },
            onError: () => {
              setIsAudioPlaying(false)
              stopContinuousVoiceSession()
            },
          })
          return
        }

        // Process citizen's spoken inquiry
        setVoiceStatus('thinking')
        try {
          const res = await handleAsk(textToProcess)
          if (!voiceSessionActiveRef.current) return

          const textToSpeak = res?.speechTranscript || res?.answer || ''
          if (textToSpeak) {
            setVoiceStatus('speaking')
            voiceEngine.speak({
              text: textToSpeak,
              language,
              onStart: () => setIsAudioPlaying(true),
              onEnd: () => {
                setIsAudioPlaying(false)
                // When AI finishes speaking, wait 800ms and re-activate microphone for continuous dialogue!
                if (voiceSessionActiveRef.current) {
                  setTimeout(() => {
                    if (voiceSessionActiveRef.current) {
                      listenTurn()
                    }
                  }, 800)
                }
              },
              onError: () => {
                setIsAudioPlaying(false)
                if (voiceSessionActiveRef.current) listenTurn()
              },
            })
          } else {
            if (voiceSessionActiveRef.current) listenTurn()
          }
        } catch (err) {
          console.error('Voice ask error:', err)
          if (voiceSessionActiveRef.current) listenTurn()
        }
      },
    })
  }

  // --- Version 3: Audio TTS Playback Control ---
  const toggleSpeakAnswer = (textOverride = null) => {
    if (voiceEngine.isSpeaking()) {
      voiceEngine.stopSpeech()
      setIsAudioPlaying(false)
      return
    }

    const textToSpeak = textOverride || aiResult?.speechTranscript || aiResult?.answer || ''
    if (!textToSpeak) return

    voiceEngine.speak({
      text: textToSpeak,
      language,
      onStart: () => setIsAudioPlaying(true),
      onEnd: () => setIsAudioPlaying(false),
      onError: () => setIsAudioPlaying(false),
    })
  }

  // --- Version 3: Camera Vision Document Inspection Handler ---
  const handleVisionAnalyze = async ({ imageBase64, question }) => {
    setLoading(true)
    stopContinuousVoiceSession()

    const sessionRaw = localStorage.getItem('gengov.auth.session')
    let token = null
    try {
      if (sessionRaw) {
        token = JSON.parse(sessionRaw)?.access_token
      }
    } catch {}

    let clientSessionId = sessionStorage.getItem('gengov.session.id')
    if (!clientSessionId) {
      clientSessionId = `sess_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`
      sessionStorage.setItem('gengov.session.id', clientSessionId)
    }

    try {
      const res = await fetch('/api/documents/vision', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          image: imageBase64,
          question,
          language,
          sessionId: clientSessionId,
        }),
      })

      if (!res.ok) {
        throw new Error('Failed to analyze form image with Gemini Vision')
      }

      const result = await res.json()
      setAiResult(result)

      // Add to recent feed
      setQueriesList((prev) => [
        {
          id: result.id || `vision-${Date.now()}`,
          query_text: `[Camera Scan] ${question}`,
          answer: result.answer,
          domain: result.domain || 'Form Vision Analysis',
          structured_result: result.structuredResult,
          created_at: new Date().toISOString(),
          language,
        },
        ...prev.slice(0, 19),
      ])

      // Speak answer automatically upon camera inspection
      const speech = result.speechTranscript || result.answer
      if (speech) {
        toggleSpeakAnswer(speech)
      }

      window.scrollTo({ top: 120, behavior: 'smooth' })
    } catch (err) {
      console.error('Vision analysis error:', err)
      setAiResult({
        answer: 'Failed to inspect document via Gemini Vision. Please verify your backend server.',
        domain: 'Vision Inspection Error',
      })
    } finally {
      setLoading(false)
    }
  }

  const userDisplayName = user?.name || 'Citizen'
  const initials = (userDisplayName.split(' ').map((n) => n[0]).join('') || 'C').slice(0, 2).toUpperCase()

  const handleSelectRecentQuery = (item) => {
    const answerText = item.speechTranscript || item.answer
    setAiResult({
      answer: item.answer,
      domain: item.domain,
      speechTranscript: answerText,
      confidence: item.confidence,
      audioUrl: item.audioUrl,
      related_schemes: item.related_schemes || [],
      steps: item.steps || [],
      portalLinks: item.portalLinks || [],
      faq: item.faq || []
    })
    setActiveWorkspace('citizen')
    setTimeout(() => {
      const card = document.querySelector('.card')
      if (card) {
        card.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }
    }, 50)
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark"><Landmark size={19} /></div>
          <span>GenGov <b>Portal</b></span>
        </div>
        <div className="workspace-label">SERVICES & DIRECTORY</div>
        <nav>
          <button
            type="button"
            className={activeWorkspace === 'citizen' ? 'nav-active' : ''}
            onClick={() => setActiveWorkspace('citizen')}
          >
            <LayoutDashboard size={18} />
            <span>{t.nav?.citizen || t.citizen}</span>
          </button>

          <button
            type="button"
            className={activeWorkspace === 'schemes' ? 'nav-active' : ''}
            onClick={() => setActiveWorkspace('schemes')}
          >
            <Landmark size={18} />
            <span>{t.nav?.schemes || 'Government Schemes'}</span>
          </button>

          <button
            type="button"
            className={activeWorkspace === 'municipal' ? 'nav-active' : ''}
            onClick={handleOpenMunicipal}
          >
            <Building2 size={18} />
            <span>{t.nav?.municipal || 'Municipal Services'}</span>
          </button>

          <button
            type="button"
            className={activeWorkspace === 'track' ? 'nav-active' : ''}
            onClick={() => setActiveWorkspace('track')}
          >
            <ClipboardList size={18} />
            <span>{t.nav?.track || 'Track Request'}</span>
          </button>
        </nav>

        {/* Recent Queries in Left Drawer */}
        <div className="sidebar-recent-section">
          <div className="workspace-label recent-label">
            <span>{t.portal?.historyEyebrow || 'Your recent search'}</span>
          </div>
          <div className="sidebar-recent-list">
            {queriesList && queriesList.length > 0 ? (
              queriesList.slice(0, 10).map((item, idx) => (
                <button
                  key={item.id || idx}
                  type="button"
                  className="sidebar-recent-item"
                  onClick={() => handleSelectRecentQuery(item)}
                  title={item.query_text}
                >
                  <MessageSquare size={13} className="recent-item-icon" />
                  <span className="recent-item-text">{item.query_text}</span>
                </button>
              ))
            ) : (
              <p className="sidebar-recent-empty">No recent queries</p>
            )}
          </div>
        </div>
        <div className="sidebar-bottom">
          {user ? (
            <button className="profile-mini" title={t.nav?.userDetails || 'Click to view User Details'} onClick={() => window.location.href = './dashboard.html'}>
              <span className="avatar">{initials}</span>
              <span><strong>{userDisplayName}</strong><small>{t.nav?.userDetails || 'View User Details'}</small></span>
              <span className="dots">...</span>
            </button>
          ) : (
            <button className="profile-mini" onClick={() => window.location.href = './login.html'}>
              <span className="avatar"><LogIn size={15} /></span>
              <span><strong>{t.nav?.signIn || 'Sign in'}</strong><small>{t.nav?.accessServices || 'Access your services'}</small></span>
              <ArrowUpRight size={15} />
            </button>
          )}
        </div>
      </aside>

      <main className="main">
        <header>
          <button
            type="button"
            className="mobile-menu"
            onClick={() => setIsMobileDrawerOpen(true)}
            aria-label="Open navigation menu"
          >
            <Menu size={20} />
          </button>
          <div className="breadcrumb">
            {t.nav?.home || 'Home'} <span>/</span> {
              activeWorkspace === 'citizen' ? (t.nav?.citizen || 'Citizen portal') :
              activeWorkspace === 'schemes' ? (t.nav?.schemes || 'Government Schemes') :
              activeWorkspace === 'municipal' ? (t.nav?.municipal || 'Municipal Services') : (t.nav?.track || 'Track Request')
            }
          </div>
          <div className="header-actions">
            {/* Mobile / Remote Server Connection Button */}
            <button
              type="button"
              className="icon-btn mobile-server-btn"
              onClick={() => setIsServerModalOpen(true)}
              title={apiBaseUrl ? `Backend API: ${apiBaseUrl}` : 'Configure Mobile Backend URL'}
              aria-label="Mobile Backend Server Settings"
            >
              <Server size={18} />
            </button>
            {/* Continuous Voice Chat Quick Toggle */}
            <button
              type="button"
              className={`icon-btn voice-header-btn ${isVoiceActive ? 'active-pulse' : ''}`}
              onClick={isVoiceActive ? stopContinuousVoiceSession : startContinuousVoiceSession}
              title={isVoiceActive ? 'Stop Continuous Voice Chat' : 'Start Continuous Voice Chat'}
              aria-label="Toggle Voice Chat"
            >
              {isVoiceActive ? <Radio size={19} style={{ color: '#e97563' }} /> : <Mic size={19} />}
            </button>

            {/* Audio + Text vs Text Only Mode Toggle */}
            <button
              type="button"
              className={`mode-toggle-btn ${autoReadAloud ? 'active-audio' : 'text-only'}`}
              onClick={() => {
                if (autoReadAloud) {
                  voiceEngine.stopSpeech()
                  setIsAudioPlaying(false)
                  setAutoReadAloud(false)
                } else {
                  setAutoReadAloud(true)
                  if (aiResult) {
                    toggleSpeakAnswer()
                  }
                }
              }}
              title={autoReadAloud ? 'Audio + Text Mode: Answers are read aloud automatically. Click to switch to Text Only.' : 'Text Only Mode. Click to enable Auto-Read Aloud.'}
              aria-label="Toggle audio mode"
            >
              {autoReadAloud ? <Volume2 size={16} /> : <VolumeX size={16} />}
              <span>{autoReadAloud ? 'Audio + Text' : 'Text Only'}</span>
            </button>

            {/* Dark Mode Toggle */}
            <button
              type="button"
              className="icon-btn theme-toggle-btn"
              onClick={() => setIsDark((prev) => !prev)}
              title={isDark ? 'Switch to daylight mode' : 'Switch to night mode'}
              aria-label="Toggle dark mode"
            >
              {isDark ? <Sun size={19} style={{ color: '#f5d76e' }} /> : <Moon size={19} />}
            </button>

            {/* Indian Multi-Lingual Selector */}
            <div className="language">
              <Globe2 size={17} />
              <select value={language} onChange={(e) => handleLanguageChange(e.target.value)}>
                <option value="en">English (India)</option>
                <option value="hi">हिन्दी (Hindi)</option>
                <option value="kn">ಕನ್ನಡ (Kannada)</option>
                <option value="bn">বাংলা (Bengali)</option>
                <option value="ta">தமிழ் (Tamil)</option>
                <option value="te">తెలుగు (Telugu)</option>
              </select>
            </div>

            {user ? (
              <a href="./dashboard.html" className="header-avatar" title={`User details: ${userDisplayName}`}>{initials}</a>
            ) : (
              <a href="./login.html" className="header-avatar" title="Sign in to your account"><LogIn size={16} /></a>
            )}
          </div>
        </header>

        {activeWorkspace === 'citizen' ? (
          <Citizen
            t={t}
            userName={userDisplayName}
            query={query}
            setQuery={setQuery}
            handleAsk={handleAsk}
            handleFileUpload={handleFileUpload}
            attachedFile={attachedFile}
            setAttachedFile={setAttachedFile}
            loading={loading}
            aiResult={aiResult}
            uploaded={uploaded}
            setUploaded={setUploaded}
            queriesList={queriesList}
            // Version 3 props
            isVoiceActive={isVoiceActive}
            voiceStatus={voiceStatus}
            voiceTranscript={voiceTranscript}
            startContinuousVoiceSession={startContinuousVoiceSession}
            stopContinuousVoiceSession={stopContinuousVoiceSession}
            isAudioPlaying={isAudioPlaying}
            toggleSpeakAnswer={toggleSpeakAnswer}
            openCamera={() => setIsCameraOpen(true)}
            language={language}
            autoReadAloud={autoReadAloud}
            setAutoReadAloud={setAutoReadAloud}
            // Version 4 props
            selectedState={selectedState}
            selectedOccupation={selectedOccupation}
            schemesData={schemesData}
            loadingSchemes={loadingSchemes}
            activeSchemeModal={activeSchemeModal}
            setActiveSchemeModal={setActiveSchemeModal}
            prefSyncStatus={prefSyncStatus}
            handlePreferenceChange={handlePreferenceChange}
            onOpenSchemesWorkspace={() => setActiveWorkspace('schemes')}
            onSelectQuery={(item) => {
              const answerText = item.speechTranscript || item.answer
              setAiResult({
                answer: item.answer,
                domain: item.domain,
                speechTranscript: answerText,
                structuredResult: item.structured_result || item.structuredResult,
              })
              if (autoReadAloud) {
                toggleSpeakAnswer(answerText)
              }
              window.scrollTo({ top: 120, behavior: 'smooth' })
            }}
          />
        ) : activeWorkspace === 'schemes' ? (
          <SchemesWorkspace
            t={t}
            userName={userDisplayName}
            onOpenSchemeModal={(s) => setActiveSchemeModal(s)}
            onAskAi={(q) => {
              setActiveWorkspace('citizen')
              handleAsk(q)
            }}
            selectedState={selectedState}
            selectedOccupation={selectedOccupation}
            onBackToPortal={() => setActiveWorkspace('citizen')}
            language={language}
          />
        ) : activeWorkspace === 'municipal' ? (
          <MunicipalWorkspace
            t={t}
            userName={userDisplayName}
            selectedCityId={selectedCityId || 'bengalore'}
            cities={municipalCities}
            onChangeCity={() => setIsCityModalOpen(true)}
            onAskAi={(q) => {
              setActiveWorkspace('citizen')
              handleAsk(q)
            }}
            language={language}
            onBackToPortal={() => setActiveWorkspace('citizen')}
          />
        ) : (
          <TrackRequestWorkspace
            onAskAi={(q) => {
              setActiveWorkspace('citizen')
              handleAsk(q)
            }}
            onNavigateToMunicipal={() => setActiveWorkspace('municipal')}
            onNavigateToSchemes={() => setActiveWorkspace('schemes')}
            language={language}
            t={t}
          />
        )}

        {/* Version 5 City Selection Popup Modal */}
        <CitySelectModal
          isOpen={isCityModalOpen}
          onClose={() => setIsCityModalOpen(false)}
          cities={municipalCities}
          selectedCityId={selectedCityId}
          onSelectCity={handleSelectCity}
        />

        {/* Version 3 Camera Document Scanner Modal */}
        <CameraScanner
          isOpen={isCameraOpen}
          onClose={() => setIsCameraOpen(false)}
          onAnalyze={handleVisionAnalyze}
          language={language}
        />

        {/* Mobile Backend Server Connection Modal */}
        <MobileServerModal
          isOpen={isServerModalOpen}
          onClose={() => setIsServerModalOpen(false)}
          onSaved={(newUrl) => setApiBaseUrlState(newUrl)}
        />
      </main>

      {/* Mobile Slide-Out Navigation Drawer */}
      {isMobileDrawerOpen && (
        <div className="mobile-drawer-backdrop" onClick={() => setIsMobileDrawerOpen(false)}>
          <aside className="mobile-drawer" onClick={(e) => e.stopPropagation()} aria-label="Mobile navigation">
            <div className="mobile-drawer-head">
              <div className="brand" style={{ padding: 0 }}>
                <div className="brand-mark"><Landmark size={18} /></div>
                <span>GenGov <b>Portal</b></span>
              </div>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setIsMobileDrawerOpen(false)}
                aria-label="Close navigation menu"
              >
                <X size={20} />
              </button>
            </div>

            <div className="workspace-label">SERVICES & DIRECTORY</div>
            <nav className="mobile-drawer-nav">
              <button
                type="button"
                className={activeWorkspace === 'citizen' ? 'nav-active' : ''}
                onClick={() => handleSelectWorkspace('citizen')}
              >
                <LayoutDashboard size={18} />
                <span>{t.nav?.citizen || t.citizen}</span>
              </button>
              <button
                type="button"
                className={activeWorkspace === 'schemes' ? 'nav-active' : ''}
                onClick={() => handleSelectWorkspace('schemes')}
              >
                <Landmark size={18} />
                <span>{t.nav?.schemes || 'Government Schemes'}</span>
              </button>
              <button
                type="button"
                className={activeWorkspace === 'municipal' ? 'nav-active' : ''}
                onClick={() => handleSelectWorkspace('municipal')}
              >
                <Building2 size={18} />
                <span>{t.nav?.municipal || 'Municipal Services'}</span>
              </button>
              <button
                type="button"
                className={activeWorkspace === 'track' ? 'nav-active' : ''}
                onClick={() => handleSelectWorkspace('track')}
              >
                <ClipboardList size={18} />
                <span>{t.nav?.track || 'Track Request'}</span>
              </button>
            </nav>

            {/* Recent Queries in Mobile Navigation Drawer */}
            <div className="mobile-drawer-recent-section">
              <div className="workspace-label recent-label">
                <span>{t.portal?.historyEyebrow || 'Your recent search'}</span>
              </div>
              <div className="sidebar-recent-list">
                {queriesList && queriesList.length > 0 ? (
                  queriesList.slice(0, 10).map((item, idx) => (
                    <button
                      key={item.id || idx}
                      type="button"
                      className="sidebar-recent-item"
                      onClick={() => {
                        setIsMobileDrawerOpen(false)
                        handleSelectRecentQuery(item)
                      }}
                      title={item.query_text}
                    >
                      <MessageSquare size={14} className="recent-item-icon" />
                      <span className="recent-item-text">{item.query_text}</span>
                    </button>
                  ))
                ) : (
                  <p className="sidebar-recent-empty">No recent queries</p>
                )}
              </div>
            </div>

            <div className="mobile-drawer-controls">
              <label className="mobile-drawer-label" htmlFor="mobile-lang-select">
                <Globe2 size={15} /> Language
              </label>
              <select
                id="mobile-lang-select"
                className="mobile-drawer-select"
                value={language}
                onChange={(e) => handleLanguageChange(e.target.value)}
              >
                <option value="en">English (India)</option>
                <option value="hi">हिन्दी (Hindi)</option>
                <option value="kn">ಕನ್ನಡ (Kannada)</option>
                <option value="bn">বাংলা (Bengali)</option>
                <option value="ta">தமிழ் (Tamil)</option>
                <option value="te">తెలుగు (Telugu)</option>
              </select>

              {isNativeMobileApp() && (
                <button
                  type="button"
                  className="mobile-drawer-server-btn"
                  onClick={() => {
                    setIsMobileDrawerOpen(false)
                    setIsServerModalOpen(true)
                  }}
                >
                  <Smartphone size={16} />
                  <span>
                    {apiBaseUrl ? `API: ${apiBaseUrl.replace(/^https?:\/\//, '')}` : 'Configure Backend URL'}
                  </span>
                </button>
              )}
            </div>

            <div className="mobile-drawer-footer">
              {user ? (
                <button
                  type="button"
                  className="profile-mini"
                  onClick={() => window.location.href = './dashboard.html'}
                >
                  <span className="avatar">{initials}</span>
                  <span><strong>{userDisplayName}</strong><small>{t.nav?.userDetails || 'View User Details'}</small></span>
                </button>
              ) : (
                <button
                  type="button"
                  className="profile-mini"
                  onClick={() => window.location.href = './login.html'}
                >
                  <span className="avatar"><LogIn size={15} /></span>
                  <span><strong>{t.nav?.signIn || 'Sign in'}</strong><small>{t.nav?.accessServices || 'Access your services'}</small></span>
                </button>
              )}
            </div>
          </aside>
        </div>
      )}

      {/* Android-Style Mobile Bottom Navigation Bar */}
      <nav className="mobile-bottom-nav" aria-label="Mobile quick workspace bar">
        <button
          type="button"
          className={activeWorkspace === 'citizen' ? 'active' : ''}
          onClick={() => handleSelectWorkspace('citizen')}
        >
          <LayoutDashboard size={20} />
          <span>{t.nav?.bottomPortal || 'Portal'}</span>
        </button>
        <button
          type="button"
          className={activeWorkspace === 'schemes' ? 'active' : ''}
          onClick={() => handleSelectWorkspace('schemes')}
        >
          <Landmark size={20} />
          <span>{t.nav?.bottomSchemes || 'Schemes'}</span>
        </button>
        <button
          type="button"
          className={activeWorkspace === 'municipal' ? 'active' : ''}
          onClick={() => handleSelectWorkspace('municipal')}
        >
          <Building2 size={20} />
          <span>{t.nav?.bottomMunicipal || 'Municipal'}</span>
        </button>
        <button
          type="button"
          className={activeWorkspace === 'track' ? 'active' : ''}
          onClick={() => handleSelectWorkspace('track')}
        >
          <ClipboardList size={20} />
          <span>{t.nav?.bottomTrack || 'Track'}</span>
        </button>
      </nav>
    </div>
  )
}

function Citizen({
  t,
  userName,
  query,
  setQuery,
  handleAsk,
  handleFileUpload,
  attachedFile,
  setAttachedFile,
  loading,
  aiResult,
  uploaded,
  setUploaded,
  queriesList,
  onSelectQuery,
  // Version 3 props
  isVoiceActive,
  voiceStatus,
  voiceTranscript,
  startContinuousVoiceSession,
  stopContinuousVoiceSession,
  isAudioPlaying,
  toggleSpeakAnswer,
  openCamera,
  language,
  autoReadAloud,
  setAutoReadAloud,
  // Version 4 props
  selectedState,
  selectedOccupation,
  schemesData,
  loadingSchemes,
  activeSchemeModal,
  setActiveSchemeModal,
  prefSyncStatus,
  handlePreferenceChange,
  onOpenSchemesWorkspace,
}) {
  const structured = aiResult?.structuredResult || {}

  return (
    <div className="content">
      <section className="intro">
        <div>
          <p className="eyebrow">{t.greeting}, {userName}</p>
          <p className="subtitle">{t.subtitle}</p>
        </div>
      </section>

      {/* Version 3: Continuous Voice Chat Active Bar */}
      {isVoiceActive && (
        <section className={`voice-session-bar voice-state-${voiceStatus}`}>
          <div className="voice-session-info">
            <div className="voice-wave-animation">
              <span className="bar" />
              <span className="bar" />
              <span className="bar" />
              <span className="bar" />
              <span className="bar" />
            </div>
            <div>
              <strong>
                {voiceStatus === 'listening' && 'Listening to you...'}
                {voiceStatus === 'thinking' && 'Analyzing with Gemini AI...'}
                {voiceStatus === 'speaking' && 'GenGov AI is speaking...'}
              </strong>
              <small>
                {voiceStatus === 'listening'
                  ? voiceTranscript || 'Speak now in Hindi, Kannada, Bengali, or English (continuous hands-free loop active)'
                  : voiceStatus === 'thinking'
                  ? 'Retrieving verified government rules...'
                  : 'Microphone will automatically re-open after speaking finishes.'}
              </small>
            </div>
          </div>
          <button
            type="button"
            className="voice-stop-btn"
            onClick={stopContinuousVoiceSession}
          >
            <MicOff size={15} />
            <span>End Voice Mode</span>
          </button>
        </section>
      )}

      {/* Query Engine Panel */}
      <section className="ask-panel">
        <div className="ask-copy">
          <div className="civic-search-orb"><Search size={22} /></div>
          <div>
            <h2>{t.ask}</h2>
          </div>
        </div>

        <div className="query-box">
          <textarea
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                handleAsk()
              }
            }}
            placeholder={t.placeholder}
          />
          <div className="query-toolbar">
            <div className="query-left-controls">
              {/* Text Only vs Audio + Text Mode Toggle Button */}
              <button
                type="button"
                className={`mode-toggle-btn-small ${autoReadAloud ? 'active-audio' : 'text-only'}`}
                onClick={() => {
                  if (autoReadAloud) {
                    voiceEngine.stopSpeech()
                    setAutoReadAloud(false)
                  } else {
                    setAutoReadAloud(true)
                    if (aiResult) {
                      toggleSpeakAnswer()
                    }
                  }
                }}
                title={autoReadAloud ? 'Audio + Text Mode: Answers are read aloud automatically. Click to switch to Text Only mode.' : 'Text Only Mode: Silent answers. Click to enable Auto-Read Aloud.'}
              >
                {autoReadAloud ? <Volume2 size={15} /> : <VolumeX size={15} />}
                <span>{autoReadAloud ? 'Auto-Read: ON' : 'Text Only'}</span>
              </button>

              {/* Voice Chat Button */}
              <button
                type="button"
                className={`voice-action-btn ${isVoiceActive ? 'active' : ''}`}
                onClick={isVoiceActive ? stopContinuousVoiceSession : startContinuousVoiceSession}
                title="Continuous hands-free voice chat"
              >
                {isVoiceActive ? <MicOff size={15} /> : <Mic size={15} />}
                <span>{isVoiceActive ? 'Voice Active' : 'Voice Chat'}</span>
              </button>

              {/* Camera Scanner Button */}
              <button
                type="button"
                className="camera-action-btn"
                onClick={openCamera}
                title="Point camera at physical form or document"
              >
                <Camera size={15} />
                <span>Scan Form / Doc</span>
              </button>

              {/* File Attachment Upload */}
              <label className="upload-control">
                <Upload size={15} />
                {attachedFile ? (
                  <span style={{ color: '#13877b', fontWeight: 600 }}>
                    {attachedFile.name}
                  </span>
                ) : (
                  'Upload File'
                )}
                <input type="file" accept=".pdf,.doc,.docx,.png,.jpg,.jpeg" onChange={handleFileUpload} />
              </label>

              {attachedFile && (
                <button
                  type="button"
                  style={{ border: 0, background: 'none', color: '#c55342', fontSize: '11px', display: 'flex', alignItems: 'center', gap: '3px', cursor: 'pointer' }}
                  onClick={() => {
                    setAttachedFile(null)
                    setUploaded(false)
                  }}
                >
                  <X size={13} /> Remove
                </button>
              )}
            </div>

            <button className="ask-button" disabled={loading} onClick={() => handleAsk()}>
              <Search size={16} />
              <span>{loading ? 'Searching...' : (t.askButton || 'Search Services')}</span>
            </button>
          </div>
        </div>

        {/* AI Loading State */}
        {loading && (
          <div className="ai-loading-box">
            <div className="ai-spinner" />
            <span>GenGov AI is preprocessing your query and retrieving official government requirements...</span>
          </div>
        )}

        {/* Structured AI Response Card */}
        {aiResult && !loading && (
          <div className="ai-response-container">
            <div className="ai-response-header">
              <span className="ai-domain-badge">
                <FileCheck size={14} />
                {aiResult.domain || 'Government Service Guidance'}
              </span>

              {/* Form Name Badge if Vision Analysis */}
              {aiResult.formName && (
                <span className="ai-form-badge">
                  <Camera size={13} /> {aiResult.formName}
                </span>
              )}

              <div className="ai-header-right">
                {/* Auto-Read Aloud vs Text Only Mode Toggle Pill */}
                <button
                  type="button"
                  className={`audio-badge-toggle ${autoReadAloud ? 'active' : 'muted'}`}
                  onClick={() => {
                    if (autoReadAloud) {
                      voiceEngine.stopSpeech()
                      setIsAudioPlaying(false)
                      setAutoReadAloud(false)
                    } else {
                      setAutoReadAloud(true)
                      toggleSpeakAnswer()
                    }
                  }}
                  title={autoReadAloud ? 'Auto-Read Aloud is ON. Click for Text Only mode.' : 'Text Only Mode. Click to enable Auto-Read Aloud.'}
                >
                  {autoReadAloud ? '🔊 Auto-Read ON' : '🔇 Text Only'}
                </button>

                {/* Dedicated Audio Speech Synthesis Controller */}
                <button
                  type="button"
                  className={`audio-listen-btn ${isAudioPlaying ? 'playing' : ''}`}
                  onClick={() => toggleSpeakAnswer()}
                  title={isAudioPlaying ? 'Stop Audio' : 'Listen to guidance aloud'}
                >
                  {isAudioPlaying ? <VolumeX size={15} /> : <Volume2 size={15} />}
                  <span>{isAudioPlaying ? 'Pause Audio' : 'Listen Aloud'}</span>
                </button>

                <span
                  className="ai-confidence-badge"
                  style={{
                    color: aiResult.provider?.includes('live') ? '#13877b' : aiResult.missingKey ? '#c54e3f' : '#5d7570',
                    fontWeight: 600,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '5px',
                  }}
                >
                  {aiResult.provider?.includes('live') ? '🟢 Live Gemini AI' : aiResult.missingKey ? '⚠️ Live LLM Key Missing' : 'Official Portal Grounded'}
                </span>
              </div>
            </div>

            <p className="ai-response-summary">{aiResult.answer}</p>

            {aiResult.missingKey && (
              <div style={{ background: '#fff7f5', border: '1px solid #f9d5ce', padding: '14px 16px', borderRadius: '8px', margin: '14px 0', fontSize: '12px', color: '#683e38' }}>
                <strong style={{ color: '#b93826', display: 'block', fontSize: '13px', marginBottom: '6px' }}>
                  To activate Live Gemini Responses:
                </strong>
                <div>1. Get your API key from <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'underline', color: '#b93826', fontWeight: 600 }}>Google AI Studio (free)</a>.</div>
                <div>2. Open <code>backend/.env</code> in this project and paste it: <code>GEMINI_API_KEY=your_key_here</code>.</div>
                <div>3. Save the file. Queries will immediately be sent directly to Live Gemini with conversation context!</div>
              </div>
            )}

            {/* Field-by-Field Vision Guidance (when inspecting physical form / document) */}
            {structured.fieldByFieldGuidance && structured.fieldByFieldGuidance.length > 0 && (
              <div className="ai-form-guidance-panel">
                <div className="ai-sub-title">
                  <Camera size={14} /> Form Inspection: Field-by-Field Instructions
                </div>
                <div className="ai-field-grid">
                  {structured.fieldByFieldGuidance.map((f, idx) => (
                    <div key={idx} className={`ai-field-card ${f.isCrucial ? 'crucial' : ''}`}>
                      <div className="ai-field-name">
                        <span>{f.field}</span>
                        {f.isCrucial && <span className="crucial-tag">Must Check</span>}
                      </div>
                      <p className="ai-field-desc">{f.instructions}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {(structured.requiredDocuments || structured.applicationSteps) && (
              <div className="ai-grid-details">
                {structured.requiredDocuments && structured.requiredDocuments.length > 0 && (
                  <div className="ai-sub-panel">
                    <div className="ai-sub-title">
                      <FileText size={14} /> Required Documents
                    </div>
                    <ul className="ai-checklist">
                      {structured.requiredDocuments.map((doc, idx) => (
                        <li key={idx}>
                          <CheckCircle2 size={15} />
                          <span>{doc}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {structured.applicationSteps && structured.applicationSteps.length > 0 && (
                  <div className="ai-sub-panel">
                    <div className="ai-sub-title">
                      <ChevronRight size={14} /> Step-by-Step Procedure
                    </div>
                    <ul className="ai-steps-list">
                      {structured.applicationSteps.map((step, idx) => (
                        <li key={idx}>
                          <span className="ai-step-num">{idx + 1}</span>
                          <span>{step.replace(/^Step \d+:\s*/i, '')}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {structured.officialPortals && structured.officialPortals.length > 0 && (
              <div className="ai-portal-action">
                {structured.officialPortals.map((p, idx) => (
                  <a
                    key={idx}
                    href={p.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ai-portal-btn"
                  >
                    <span>Visit {p.name}</span>
                    <ExternalLink size={13} />
                  </a>
                ))}
              </div>
            )}

            {structured.suggestedFollowUps && structured.suggestedFollowUps.length > 0 && (
              <div className="ai-followup-container">
                <span className="ai-followup-label">Follow-up inquiries:</span>
                {structured.suggestedFollowUps.map((item, idx) => (
                  <button
                    key={idx}
                    className="ai-followup-chip"
                    onClick={() => handleAsk(item)}
                  >
                    {item}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Domain-Focused Topic Suggestions */}
        <div className="suggestions">
          <span>{t.portal?.exploreTopics || 'Explore Topics'}</span>
          <button onClick={() => handleAsk('How to update address in Aadhaar card online?')}>Aadhaar Address Update</button>
          <button onClick={() => handleAsk('How to link PAN card with Aadhaar card?')}>PAN-Aadhaar Linking</button>
          <button onClick={() => handleAsk('Documents needed to file Income Tax ITR with Form 16')}>ITR Filing Documents</button>
          <button onClick={() => handleAsk('What documents are required for fresh Passport application?')}>Passport Requirements</button>
          <button onClick={() => handleAsk('Am I eligible for PM-KISAN farmer financial support?')}>PM-KISAN Eligibility</button>
        </div>
      </section>

      {/* Government Schemes Showcase - Version 4 Dynamic State & Occupation Engine */}
      <div className="section-heading schemes-section-head">
        <div>
          <h2>{t.recommendations}</h2>
          <p className="schemes-subheading">
            {t.portal?.schemesSubheading || 'Personalized Central and State schemes matching your citizen profile.'}
          </p>
        </div>
        <div className="schemes-header-right">
          {prefSyncStatus && (
            <span className="pref-sync-badge">
              <CheckCircle2 size={13} /> {prefSyncStatus}
            </span>
          )}
          <button
            className="text-button"
            onClick={() => {
              if (onOpenSchemesWorkspace) {
                onOpenSchemesWorkspace()
              } else {
                handleAsk(`What are all the government welfare schemes available for a ${selectedOccupation} in ${selectedState}?`)
              }
            }}
          >
            {t.view} ({schemesData.totalCount || 0}) <ArrowUpRight size={15} />
          </button>
        </div>
      </div>

      {/* Two Interactive Dropdown Menus: State & Occupation */}
      <div className="schemes-filter-panel">
        <div className="filter-item">
          <label htmlFor="state-dropdown" className="filter-label">
            <MapPin size={15} className="filter-icon" />
            <span>{t.portal?.stateDropdown || 'State / Union Territory'}</span>
          </label>
          <div className="select-container">
            <select
              id="state-dropdown"
              value={selectedState}
              onChange={(e) => handlePreferenceChange(e.target.value, undefined)}
              className="scheme-select"
            >
              {INDIAN_STATES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="filter-item">
          <label htmlFor="occupation-dropdown" className="filter-label">
            <Briefcase size={15} className="filter-icon" />
            <span>{t.portal?.occupationDropdown || 'Occupation / Category'}</span>
          </label>
          <div className="select-container">
            <select
              id="occupation-dropdown"
              value={selectedOccupation}
              onChange={(e) => handlePreferenceChange(undefined, e.target.value)}
              className="scheme-select"
            >
              {OCCUPATIONS.map((occ) => (
                <option key={occ.id} value={occ.id}>
                  {occ.icon} {occ.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* State Government Schemes */}
      {schemesData.stateSchemes && schemesData.stateSchemes.length > 0 ? (
        <div className="schemes-subdivision">
          <div className="subdivision-header">
            <span className="subdivision-icon state"><Landmark size={15} /></span>
            <div className="subdivision-title">
              <h3>{selectedState && selectedState !== 'All India / Central' ? `${selectedState} ${t.portal?.stateGovtSchemes || 'State Government Schemes'}` : (t.portal?.stateGovtSchemes || 'Featured State Government Schemes')}</h3>
              <small>{selectedState && selectedState !== 'All India / Central' ? `Exclusive welfare programs and benefits for ${selectedOccupation}s in ${selectedState}` : `Top state welfare programs across India for ${selectedOccupation}s`}</small>
            </div>
            <span className="subdivision-badge">{schemesData.stateSchemes.length} Available</span>
          </div>

          <div className="scheme-grid">
            {schemesData.stateSchemes.map((s) => (
              <article className={`scheme-card ${s.color || 'mint'}`} key={s.id || s.title}>
                <div className="card-top">
                  <span className="scheme-icon state-icon"><Landmark size={17} /></span>
                </div>
                <div className="card-tag-row">
                  <span className="tag state-tag">{s.state || selectedState} State</span>
                  <span className="tag cat-tag">{s.category}</span>
                </div>
                <h3>{s.title}</h3>
                <p>{s.summary || s.text}</p>
                <div className="card-actions-row">
                  <button
                    type="button"
                    className="apply-details-btn"
                    onClick={() => setActiveSchemeModal(s)}
                  >
                    {t.portal?.applyDocs || 'Apply & documents'} <ArrowUpRight size={14} />
                  </button>
                  {s.portalUrl && (
                    <a
                      href={s.portalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="portal-quick-link"
                      title="Open official government portal"
                    >
                      <ExternalLink size={13} />
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      ) : (
        <div className="schemes-subdivision">
          <div className="subdivision-header">
            <span className="subdivision-icon state"><Landmark size={15} /></span>
            <div className="subdivision-title">
              <h3>{selectedState && selectedState !== 'All India / Central' ? `${selectedState} ${t.portal?.stateGovtSchemes || 'State Government Schemes'}` : (t.portal?.stateGovtSchemes || 'State Government Schemes')}</h3>
              <small>Syncing official welfare programs...</small>
            </div>
            <span className="subdivision-badge">Updating</span>
          </div>
          <div className="scheme-empty-notice">
            <RefreshCw size={15} className="spin-icon" />
            <span>Scanning verified {selectedState} portals for eligible citizen welfare schemes...</span>
          </div>
        </div>
      )}

      {/* Central Government Schemes */}
      <div className="schemes-subdivision">
        <div className="subdivision-header">
          <span className="subdivision-icon central"><ShieldCheck size={15} /></span>
          <div className="subdivision-title">
            <h3>{t.portal?.centralGovtSchemes || 'Central Government Schemes'} ({selectedOccupation})</h3>
            <small>{t.portal?.panIndiaSub || 'Pan-India national initiatives applicable across all states'}</small>
          </div>
          <span className="subdivision-badge">{schemesData.centralSchemes?.length || schemesData.totalCount || 3} Available</span>
        </div>

        <div className="scheme-grid">
          {(schemesData.centralSchemes && schemesData.centralSchemes.length > 0
            ? schemesData.centralSchemes
            : schemes
          ).map((s) => (
            <article className={`scheme-card ${s.color || 'peach'}`} key={s.id || s.title}>
              <div className="card-top">
                <span className="scheme-icon central-icon"><FileText size={17} /></span>
              </div>
              <div className="card-tag-row">
                <span className="tag central-tag">Central Govt</span>
                <span className="tag cat-tag">{s.category || s.type}</span>
              </div>
              <h3>{s.title}</h3>
              <p>{s.summary || s.text}</p>
              <div className="card-actions-row">
                <button
                  type="button"
                  className="apply-details-btn"
                  onClick={() => setActiveSchemeModal(s)}
                >
                  {t.portal?.applyDocs || 'Apply & documents'} <ArrowUpRight size={14} />
                </button>
                {s.portalUrl && (
                  <a
                    href={s.portalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="portal-quick-link"
                    title="Open official government portal"
                  >
                    <ExternalLink size={13} />
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Version 4 In-Depth Scheme Details Modal */}
      {activeSchemeModal && (
        <SchemeModal
          scheme={activeSchemeModal}
          onClose={() => setActiveSchemeModal(null)}
          onAskAi={(q) => handleAsk(q)}
          t={t}
        />
      )}
    </div>
  )
}

createRoot(document.getElementById('app')).render(<App />)
