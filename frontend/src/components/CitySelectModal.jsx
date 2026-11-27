import React, { useState } from 'react';
import { Building2, Check, MapPin, Search, X, ArrowRight, ShieldCheck } from 'lucide-react';

export const DEFAULT_CITIES = [
  {
    id: 'bengalore',
    name: 'Bengaluru',
    hindiName: 'बेंगलुरु',
    corporationName: 'Bruhat Bengaluru Mahanagara Palike (BBMP)',
    shortName: 'BBMP',
    state: 'Karnataka',
    logoIcon: '🏢',
    helpline: '1533 / 080-22660000',
    wardCount: 198,
  },
  {
    id: 'mumbai',
    name: 'Mumbai',
    hindiName: 'मुंबई',
    corporationName: 'Brihanmumbai Municipal Corporation (BMC)',
    shortName: 'BMC',
    state: 'Maharashtra',
    logoIcon: '🏛️',
    helpline: '1916 / 022-22620251',
    wardCount: 227,
  },
  {
    id: 'delhi',
    name: 'Delhi',
    hindiName: 'दिल्ली',
    corporationName: 'Municipal Corporation of Delhi (MCD)',
    shortName: 'MCD',
    state: 'Delhi (NCT)',
    logoIcon: '🏛️',
    helpline: '155305 / 011-23220010',
    wardCount: 250,
  },
  {
    id: 'kolkata',
    name: 'Kolkata',
    hindiName: 'कोलकाता',
    corporationName: 'Kolkata Municipal Corporation (KMC)',
    shortName: 'KMC',
    state: 'West Bengal',
    logoIcon: '🌉',
    helpline: '155200 / 033-22861000',
    wardCount: 144,
  },
  {
    id: 'chennai',
    name: 'Chennai',
    hindiName: 'चेन्नई',
    corporationName: 'Greater Chennai Corporation (GCC)',
    shortName: 'GCC',
    state: 'Tamil Nadu',
    logoIcon: '⚓',
    helpline: '1913 / 044-25619206',
    wardCount: 200,
  },
  {
    id: 'hydrabad',
    name: 'Hyderabad',
    hindiName: 'हैदराबाद',
    corporationName: 'Greater Hyderabad Municipal Corporation (GHMC)',
    shortName: 'GHMC',
    state: 'Telangana',
    logoIcon: '💎',
    helpline: '040-21111111',
    wardCount: 150,
  },
  {
    id: 'pune',
    name: 'Pune',
    hindiName: 'पुणे',
    corporationName: 'Pune Municipal Corporation (PMC)',
    shortName: 'PMC',
    state: 'Maharashtra',
    logoIcon: '🏰',
    helpline: '1800-1030-222',
    wardCount: 164,
  },
  {
    id: 'ahmedabad',
    name: 'Ahmedabad',
    hindiName: 'अहमदाबाद',
    corporationName: 'Amdavad Municipal Corporation (AMC)',
    shortName: 'AMC',
    state: 'Gujarat',
    logoIcon: '🪁',
    helpline: '155303 / 079-25391811',
    wardCount: 192,
  },
  {
    id: 'mysuru',
    name: 'Mysuru',
    hindiName: 'मैसूर',
    corporationName: 'Mysuru City Corporation (MCC)',
    shortName: 'MCC',
    state: 'Karnataka',
    logoIcon: '👑',
    helpline: '0821-2440890',
    wardCount: 65,
  },
  {
    id: 'howrah',
    name: 'Howrah',
    hindiName: 'हावड़ा',
    corporationName: 'Howrah Municipal Corporation (HMC)',
    shortName: 'HMC',
    state: 'West Bengal',
    logoIcon: '🚂',
    helpline: '033-26383211',
    wardCount: 50,
  },
  {
    id: 'prayagraj',
    name: 'Prayagraj',
    hindiName: 'प्रयागराज',
    corporationName: 'Prayagraj Municipal Corporation (PMC)',
    shortName: 'PMC',
    state: 'Uttar Pradesh',
    logoIcon: '🕉️',
    helpline: '1533 / 0532-2407983',
    wardCount: 80,
  },
  {
    id: 'noida',
    name: 'Noida',
    hindiName: 'नोएडा',
    corporationName: 'New Okhla Industrial Development Authority (NOIDA)',
    shortName: 'NOIDA',
    state: 'Uttar Pradesh',
    logoIcon: '🏙️',
    helpline: '0120-2425025',
    wardCount: 100,
  },
  {
    id: 'kochi',
    name: 'Kochi',
    hindiName: 'कोच्चि',
    corporationName: 'Kochi Municipal Corporation (KMC)',
    shortName: 'KMC',
    state: 'Kerala',
    logoIcon: '⛵',
    helpline: '0484-2369007',
    wardCount: 74,
  },
];

export default function CitySelectModal({
  isOpen,
  onClose,
  cities = [],
  selectedCityId,
  onSelectCity,
}) {
  const [search, setSearch] = useState('');

  if (!isOpen) return null;

  // Always fallback safely to 13 metropolitan cities master list
  const activeCities = (Array.isArray(cities) && cities.length > 0) ? cities : DEFAULT_CITIES;

  const filteredCities = activeCities.filter((c) => {
    const q = search.toLowerCase().trim();
    if (!q) return true;
    return (
      (c.name && c.name.toLowerCase().includes(q)) ||
      (c.corporationName && c.corporationName.toLowerCase().includes(q)) ||
      (c.state && c.state.toLowerCase().includes(q)) ||
      (c.shortName && c.shortName.toLowerCase().includes(q)) ||
      (c.hindiName && c.hindiName.includes(q)) ||
      (c.kannadaName && c.kannadaName.includes(q)) ||
      (c.bengaliName && c.bengaliName.includes(q)) ||
      (c.teluguName && c.teluguName.includes(q))
    );
  });

  return (
    <div className="scheme-modal-backdrop" onClick={onClose}>
      <div className="city-modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="city-modal-header">
          <div className="city-modal-header-icon">
            <Building2 size={24} />
          </div>
          <div className="city-modal-header-text">
            <h2>Select Your City Municipal Corporation</h2>
            <p>
              Choose your city to explore official civic services, property tax, certificates, civic issue reporting, and payments.
            </p>
          </div>
          <button className="scheme-modal-close" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        {/* City Search Bar */}
        <div className="city-search-box">
          <Search size={16} className="city-search-icon" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search city, state or BBMP, BMC, MCD..."
            className="city-search-input"
          />
          {search && (
            <button
              type="button"
              className="search-clear-btn"
              onClick={() => setSearch('')}
            >
              <X size={14} />
            </button>
          )}
        </div>

        {/* City Cards Grid */}
        <div className="city-cards-grid">
          {filteredCities.map((c) => {
            const isSelected = selectedCityId === c.id;
            return (
              <button
                key={c.id}
                type="button"
                className={`city-select-card ${isSelected ? 'selected' : ''}`}
                onClick={() => {
                  onSelectCity(c.id);
                  onClose();
                }}
              >
                <div className="city-card-top">
                  <span className="city-logo-emoji">{c.logoIcon || '🏢'}</span>
                  <span className="city-state-pill">{c.state}</span>
                  {isSelected && (
                    <span className="city-selected-check">
                      <Check size={14} /> Active
                    </span>
                  )}
                </div>

                <div className="city-card-body">
                  <h3 className="city-title">{c.name}</h3>
                  <div className="city-corp-name">{c.corporationName}</div>
                  <div className="city-meta-row">
                    <span className="city-helpline">📞 {c.helpline.split('/')[0].trim()}</span>
                    <span className="city-wards">{c.wardCount || '150+'} Wards</span>
                  </div>
                </div>

                <div className="city-card-footer">
                  <span>Open {c.shortName} Portal</span>
                  <ArrowRight size={13} />
                </div>
              </button>
            );
          })}
        </div>

        {filteredCities.length === 0 && (
          <div className="city-empty-state">
            <MapPin size={32} />
            <h4>No matching municipal corporation found</h4>
            <p>Try searching with another city name or select from the 11 supported metropolitan cities.</p>
          </div>
        )}

        <div className="city-modal-footer-note">
          <ShieldCheck size={14} />
          <span>Grounded in official municipal regulations and state urban development acts across India.</span>
        </div>
      </div>
    </div>
  );
}

