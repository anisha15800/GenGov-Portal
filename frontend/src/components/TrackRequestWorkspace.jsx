import React, { useState, useEffect } from 'react';
import {
  Activity, AlertCircle, AlertOctagon, AlertTriangle, ArrowLeft, ArrowRight,
  ArrowUpRight, Bot, Building2, Calendar, Check, CheckCircle2, ChevronRight,
  ClipboardList, Clock, Construction, Download, ExternalLink, FileSearch,
  FileText, Filter, HelpCircle, Lightbulb, MapPin, MessageSquare, Phone,
  Radio, RefreshCw, Search, ShieldAlert, ShieldCheck, Sparkles, Trash2,
  TrendingUp, User, UserCheck, X
} from 'lucide-react';
import { getTranslations } from '../services/translations.js';

export default function TrackRequestWorkspace({
  onAskAi,
  onNavigateToMunicipal,
  onNavigateToSchemes,
  language = 'en',
  t,
}) {
  const tt = t?.track || getTranslations(language).track;
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [simulatingUpdate, setSimulatingUpdate] = useState(false);
  const [escalating, setEscalating] = useState(false);
  const [actionSuccessMessage, setActionSuccessMessage] = useState('');

  // Fetch complaints from server
  const fetchComplaints = async (query = '', status = 'all') => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (query.trim()) params.append('search', query.trim());
      if (status !== 'all') params.append('status', status);

      const res = await fetch(`/api/municipal/complaints?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setComplaints(data.complaints || []);
        // If we currently have a selected complaint, keep it updated
        if (selectedComplaint) {
          const updated = (data.complaints || []).find(c => c.trackingId === selectedComplaint.trackingId);
          if (updated) setSelectedComplaint(updated);
        }
      }
    } catch (e) {
      console.warn('Failed to fetch complaints:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints(searchQuery, statusFilter);
  }, [statusFilter]);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchComplaints(searchQuery, statusFilter);
    }, 250);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Direct tracking lookup
  const handleDirectLookup = async (token) => {
    setSearchQuery(token);
    try {
      const res = await fetch(`/api/municipal/complaints/${token}`);
      if (res.ok) {
        const data = await res.json();
        setSelectedComplaint(data);
      }
    } catch (e) {
      console.warn('Direct lookup failed:', e);
    }
  };

  // Simulate Field Officer Stage Transition
  const handleSimulateFieldUpdate = async (trackingId) => {
    if (!trackingId) return;
    setSimulatingUpdate(true);
    setActionSuccessMessage('');
    try {
      const res = await fetch(`/api/municipal/complaints/${trackingId}/progress`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ officerNote: 'Inspected and work progress logged by field unit' }),
      });
      if (res.ok) {
        const data = await res.json();
        setSelectedComplaint(data.complaint);
        setActionSuccessMessage(`Updated status to: "${data.complaint.status}"`);
        setTimeout(() => setActionSuccessMessage(''), 4000);
        fetchComplaints(searchQuery, statusFilter);
      }
    } catch (e) {
      console.warn('Field progress error:', e);
    } finally {
      setSimulatingUpdate(false);
    }
  };

  // Escalate Complaint to Zonal Commissioner
  const handleEscalate = async (trackingId) => {
    if (!trackingId) return;
    setEscalating(true);
    setActionSuccessMessage('');
    try {
      const res = await fetch(`/api/municipal/complaints/${trackingId}/escalate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason: 'Escalated by citizen via Track Request workspace' }),
      });
      if (res.ok) {
        const data = await res.json();
        setSelectedComplaint(data.complaint);
        setActionSuccessMessage(`Complaint successfully expedited to Zonal Commissioner!`);
        setTimeout(() => setActionSuccessMessage(''), 4500);
        fetchComplaints(searchQuery, statusFilter);
      }
    } catch (e) {
      console.warn('Escalation error:', e);
    } finally {
      setEscalating(false);
    }
  };

  // Official PDF Slip Printable Receipt
  const handleDownloadSlip = (c) => {
    if (!c) return;
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert(`Official Acknowledgement Slip for ${c.trackingId} downloaded!`);
      return;
    }
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Grievance Tracking Slip - ${c.trackingId}</title>
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; padding: 32px; color: #0f172a; max-width: 680px; margin: 0 auto; border: 2px solid #059669; border-radius: 12px; }
          .header { text-align: center; border-bottom: 2px solid #e2e8f0; padding-bottom: 16px; margin-bottom: 20px; }
          .title { font-size: 20px; font-weight: 800; color: #047857; margin: 0; }
          .sub { font-size: 13px; color: #64748b; margin-top: 4px; }
          .badge { display: inline-block; background: #ecfdf5; color: #065f46; border: 1.5px solid #10b981; padding: 6px 14px; border-radius: 6px; font-size: 14px; font-weight: 700; margin-top: 12px; }
          .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-top: 20px; font-size: 13px; }
          .field { background: #f8fafc; padding: 10px 14px; border-radius: 8px; border: 1px solid #e2e8f0; }
          .label { font-size: 11px; text-transform: uppercase; color: #64748b; font-weight: 700; }
          .val { font-size: 14px; font-weight: 600; color: #0f172a; margin-top: 4px; }
          .timeline { margin-top: 22px; border-top: 1px dashed #cbd5e1; padding-top: 16px; }
          .footer { text-align: center; margin-top: 28px; font-size: 11px; color: #94a3b8; border-top: 1px solid #e2e8f0; padding-top: 12px; }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="title">${c.corporation || 'MUNICIPAL CORPORATION'}</div>
          <div class="sub">Official Citizen Grievance Acknowledgement Slip • ${c.city || 'India'}</div>
          <div class="badge">TICKET #${c.trackingId}</div>
        </div>
        <div class="grid">
          <div class="field"><div class="label">Service Category</div><div class="val">${c.serviceName || c.serviceId}</div></div>
          <div class="field"><div class="label">Issue Type</div><div class="val">${c.subIssueType || 'Reported Issue'}</div></div>
          <div class="field"><div class="label">Ward & Zone</div><div class="val">${c.ward || 'Municipal Ward'}</div></div>
          <div class="field"><div class="label">SLA Resolution Guarantee</div><div class="val">${c.slaHours || 24} Hours Guaranteed</div></div>
          <div class="field"><div class="label">Assigned Field Officer</div><div class="val">${c.assignedOfficer || 'Ward Officer'}</div></div>
          <div class="field"><div class="label">Officer Helpline</div><div class="val">${c.officerPhone || '080-22660000'}</div></div>
          <div class="field"><div class="label">Complainant</div><div class="val">${c.contactName || 'Citizen'} (${c.contactPhone || 'N/A'})</div></div>
          <div class="field"><div class="label">Current Status</div><div class="val">${c.status}</div></div>
        </div>
        <div class="timeline">
          <strong>Incident Location / Landmark:</strong><br/>
          ${c.landmark || c.ward}
        </div>
        <div class="footer">
          Generated automatically by GenGov AI Civic Engine on ${new Date().toLocaleString('en-IN')}.<br/>
          Helpline: 1533 / ${c.officerPhone || 'Municipal Helpline'}.
        </div>
        <script>window.onload = function() { window.print(); };</script>
      </body>
      </html>
    `);
    printWindow.document.close();
  };

  const getServiceIcon = (sId = '') => {
    const s = String(sId).toLowerCase();
    if (s.includes('road')) return <Construction size={18} className="service-icon road" />;
    if (s.includes('waste') || s.includes('garbage')) return <Trash2 size={18} className="service-icon waste" />;
    if (s.includes('light') || s.includes('street')) return <Lightbulb size={18} className="service-icon light" />;
    return <Building2 size={18} className="service-icon default" />;
  };

  return (
    <div className="content track-request-workspace-content">
      {/* Hero Header */}
      <section className="track-hero-banner">
        <div className="track-hero-left">
          <h1 className="track-hero-title">{tt.heroTitle || 'Track Citizen Requests'}</h1>
          <p className="track-hero-subtitle">
            {tt.heroSubtitle || 'Enter your Tracking Token ID or 10-digit mobile number to check live field officer inspections, work crew dispatches, SLA countdown clocks, and escalation status.'}
          </p>
        </div>
      </section>

      {/* Search & Filter Toolbar */}
      <section className="track-filter-toolbar">
        <div className="track-search-input-wrap">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            className="track-search-input"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={tt.searchPlaceholder || "Search by Tracking ID (e.g. BBMP-ROD-...), phone number, ward, or keyword..."}
          />
          {searchQuery && (
            <button className="clear-search-btn" onClick={() => setSearchQuery('')}>
              <X size={15} />
            </button>
          )}
        </div>

        <div className="track-status-filters">
          {[
            { id: 'all', label: tt.allRequests || 'All Requests' },
            { id: 'in_progress', label: tt.inProgress || 'In Progress' },
            { id: 'registered', label: tt.registered || 'Registered' },
            { id: 'inspected', label: tt.inspected || 'Inspected' },
            { id: 'resolved', label: tt.resolved || 'Resolved' },
          ].map((f) => (
            <button
              key={f.id}
              type="button"
              className={`track-filter-tab ${statusFilter === f.id ? 'active' : ''}`}
              onClick={() => setStatusFilter(f.id)}
            >
              {f.label}
            </button>
          ))}
        </div>
      </section>

      {/* Action Notification Alert */}
      {actionSuccessMessage && (
        <div className="track-action-alert">
          <CheckCircle2 size={16} />
          <span>{actionSuccessMessage}</span>
        </div>
      )}

      {/* Main Grid: Active Detailed Viewer & Requests List */}
      <div className="track-workspace-grid">
        {/* Left Column: Live Inspector / Selected Complaint Card */}
        <div className="track-inspector-col">
          {selectedComplaint ? (
            <div className="detailed-tracker-card">
              <div className="tracker-card-header">
                <div className="header-left">
                  <div className="tracking-token-badge">
                    <ClipboardList size={14} />
                    <span>{selectedComplaint.trackingId}</span>
                  </div>
                  <h3>{selectedComplaint.serviceName || selectedComplaint.serviceId}</h3>
                  <p className="corp-label">{selectedComplaint.corporation || 'Municipal Corporation'} • {selectedComplaint.city}</p>
                </div>

                <div className="header-right">
                  <span className={`status-pill ${selectedComplaint.statusCode || 'registered'}`}>
                    <span className="pulse-indicator"></span>
                    {selectedComplaint.status}
                  </span>
                  {selectedComplaint.isEscalated && (
                    <span className="escalated-pill">
                      <ShieldAlert size={12} /> Escalated
                    </span>
                  )}
                </div>
              </div>

              {/* SLA & Geofence Highlight Bar */}
              <div className="tracker-meta-banner">
                <div className="meta-item">
                  <Clock size={15} />
                  <div>
                    <label>{tt.resolutionSla || 'Resolution SLA'}</label>
                    <strong>{selectedComplaint.slaHours || 24} Hours Guaranteed</strong>
                  </div>
                </div>

                <div className="meta-item">
                  <MapPin size={15} />
                  <div>
                    <label>{tt.wardGeofence || 'Ward Geofencing'}</label>
                    <strong>{selectedComplaint.ward || 'Bengaluru Ward'}</strong>
                  </div>
                </div>

                <div className="meta-item">
                  <UserCheck size={15} />
                  <div>
                    <label>{tt.assignedOfficer || 'Assigned Officer'}</label>
                    <strong>{selectedComplaint.assignedOfficer || 'Ward AEE'}</strong>
                  </div>
                </div>
              </div>

              {/* Issue Details & Complainant Info */}
              <div className="tracker-details-box">
                <div className="detail-row">
                  <span className="detail-key">{tt.specificIssue || 'Specific Issue:'}</span>
                  <span className="detail-val highlight">{selectedComplaint.subIssueType || 'Reported Issue'}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-key">{tt.landmark || 'Incident Landmark:'}</span>
                  <span className="detail-val">{selectedComplaint.landmark || selectedComplaint.ward}</span>
                </div>
                {selectedComplaint.description && (
                  <div className="detail-row">
                    <span className="detail-key">Description:</span>
                    <span className="detail-val">{selectedComplaint.description}</span>
                  </div>
                )}
                <div className="detail-row">
                  <span className="detail-key">Complainant Contact:</span>
                  <span className="detail-val">{selectedComplaint.contactName || 'Citizen'} ({selectedComplaint.contactPhone || 'N/A'})</span>
                </div>
                {selectedComplaint.assignedOfficer && (
                  <div className="detail-row officer-row">
                    <span className="detail-key">{tt.officerHelpline || 'Direct Officer Helpline:'}</span>
                    <span className="detail-val">
                      <a href={`tel:${selectedComplaint.officerPhone || '080-22660000'}`} className="officer-phone-link">
                        <Phone size={13} /> {selectedComplaint.officerPhone || '080-22660000'}
                      </a>
                    </span>
                  </div>
                )}
              </div>

              {/* Live Stage Progression Timeline */}
              <div className="tracker-timeline-section">
                <h4>
                  <Activity size={16} /> {tt.timelineTitle || 'Real-Time Stage Progression'}
                </h4>

                <div className="stage-timeline-list">
                  {selectedComplaint.timeline && selectedComplaint.timeline.length > 0 ? (
                    selectedComplaint.timeline.map((step, idx) => (
                      <div className="timeline-node active" key={idx}>
                        <div className="node-marker">
                          <Check size={12} />
                        </div>
                        <div className="node-content">
                          <div className="node-title-row">
                            <strong>{step.stage}</strong>
                            <small>{new Date(step.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</small>
                          </div>
                          <p>{step.note}</p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="timeline-node active">
                      <div className="node-marker"><Check size={12} /></div>
                      <div className="node-content">
                        <strong>Complaint Registered</strong>
                        <p>Ticket generated & notification sent</p>
                      </div>
                    </div>
                  )}

                  {/* Pending Next Stages */}
                  {selectedComplaint.statusCode !== 'resolved' && (
                    <div className="timeline-node pending">
                      <div className="node-marker pending-dot"></div>
                      <div className="node-content">
                        <strong>Field Resolution & Quality Sign-Off</strong>
                        <p>BBMP inspection sign-off and geotagged before/after photo evidence.</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Action Toolbar */}
              <div className="tracker-action-buttons">
                <button
                  type="button"
                  className="simulate-stage-btn"
                  onClick={() => handleSimulateFieldUpdate(selectedComplaint.trackingId)}
                  disabled={simulatingUpdate || selectedComplaint.statusCode === 'resolved'}
                >
                  {simulatingUpdate ? <RefreshCw size={14} className="spin-icon" /> : <RefreshCw size={14} />}
                  <span>{selectedComplaint.statusCode === 'resolved' ? (tt.resolved || 'Request Fully Resolved') : (tt.simulateBtn || 'Simulate Field Officer Update')}</span>
                </button>

                {!selectedComplaint.isEscalated && selectedComplaint.statusCode !== 'resolved' && (
                  <button
                    type="button"
                    className="escalate-action-btn"
                    onClick={() => handleEscalate(selectedComplaint.trackingId)}
                    disabled={escalating}
                  >
                    {escalating ? <RefreshCw size={14} className="spin-icon" /> : <ShieldAlert size={14} />}
                    <span>{tt.escalateBtn || 'Escalate to Zonal Commissioner'}</span>
                  </button>
                )}

                <button
                  type="button"
                  className="download-slip-action-btn"
                  onClick={() => handleDownloadSlip(selectedComplaint)}
                >
                  <Download size={14} />
                  <span>{tt.downloadSlipBtn || 'Download Official Slip (PDF)'}</span>
                </button>

                {onAskAi && (
                  <button
                    type="button"
                    className="ask-ai-action-btn"
                    onClick={() => onAskAi(`What is the current status and next action for civic complaint ${selectedComplaint.trackingId} (${selectedComplaint.subIssueType})?`)}
                  >
                    <Bot size={14} />
                    <span>{tt.askAiBtn || 'Ask AI About This'}</span>
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="no-selection-placeholder">
              <FileSearch size={44} className="placeholder-icon" />
              <h3>Select a Request to View Live Tracking</h3>
              <p>
                Click any request card from the list on the right, or enter your token ID in the search bar above to view complete inspection updates, officer contacts, and timeline logs.
              </p>
            </div>
          )}
        </div>

        {/* Right Column: Ledger / List of Requests */}
        <div className="track-list-col">
          <div className="list-col-header">
            <h3>{tt.recentRequests || 'Recent Citizen Requests'} ({complaints.length})</h3>
            <button
              type="button"
              className="refresh-list-btn"
              onClick={() => fetchComplaints(searchQuery, statusFilter)}
              title="Refresh request list"
            >
              <RefreshCw size={14} />
            </button>
          </div>

          {loading ? (
            <div className="track-loading-state">
              <RefreshCw size={24} className="spin-icon" />
              <span>Loading civic requests ledger...</span>
            </div>
          ) : complaints.length === 0 ? (
            <div className="track-empty-state">
              <AlertCircle size={36} className="empty-icon" />
              <h4>{tt.emptyTitle || 'No matching requests found'}</h4>
              <p>{tt.emptyDesc || "We couldn't find any complaints or requests matching your filter or search query."}</p>
              <div className="empty-actions">
                {searchQuery && (
                  <button
                    type="button"
                    className="empty-action-secondary"
                    onClick={() => setSearchQuery('')}
                  >
                    {tt.clearSearch || 'Clear Search Query'}
                  </button>
                )}
                {onNavigateToMunicipal && (
                  <button
                    type="button"
                    className="empty-action-primary"
                    onClick={onNavigateToMunicipal}
                  >
                    <Building2 size={14} />
                    <span>{tt.raiseMunicipalBtn || 'Raise Municipal Grievance'}</span>
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="complaints-card-list">
              {complaints.map((c) => {
                const isSelected = selectedComplaint?.trackingId === c.trackingId;
                return (
                  <article
                    key={c.trackingId}
                    className={`request-summary-card ${isSelected ? 'selected' : ''}`}
                    onClick={() => setSelectedComplaint(c)}
                  >
                    <div className="card-top-row">
                      <div className="card-service-meta">
                        {getServiceIcon(c.serviceId)}
                        <div>
                          <span className="card-token-pill">{c.trackingId}</span>
                          <h4 className="card-service-title">{c.serviceName || c.serviceId}</h4>
                        </div>
                      </div>

                      <span className={`status-pill small ${c.statusCode || 'registered'}`}>
                        {c.status}
                      </span>
                    </div>

                    <p className="card-sub-issue">{c.subIssueType || c.description}</p>

                    <div className="card-footer-row">
                      <span className="footer-meta-item">
                        <MapPin size={12} /> {c.ward || c.city}
                      </span>
                      <span className="footer-meta-item">
                        <Clock size={12} /> {c.slaHours || 24}h SLA
                      </span>
                      <span className="footer-meta-item">
                        <Calendar size={12} /> {c.createdAt ? new Date(c.createdAt).toLocaleDateString() : 'Active'}
                      </span>
                    </div>

                    <div className="card-hover-action">
                      <span>View Live Stage Progress</span>
                      <ChevronRight size={14} />
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {/* Quick Shortcuts Section */}
          <div className="track-shortcuts-card">
            <h4>Need to Submit a New Request?</h4>
            <p>Report potholes, garbage blackspots, fused streetlights, or discover welfare schemes:</p>
            <div className="shortcuts-btn-row">
              {onNavigateToMunicipal && (
                <button type="button" className="shortcut-btn" onClick={onNavigateToMunicipal}>
                  <Building2 size={14} />
                  <span>Municipal Grievances (BBMP)</span>
                </button>
              )}
              {onNavigateToSchemes && (
                <button type="button" className="shortcut-btn secondary" onClick={onNavigateToSchemes}>
                  <Sparkles size={14} />
                  <span>Government Schemes</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

