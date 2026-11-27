# GenGov AI (Jan Seva AI) — Complete Application Guide & Architecture

> **A Next-Generation Citizen-Centric Governance, Welfare Schemes & Municipal Services Platform**  
> *Empowering Indian citizens with simple, AI-guided public services, multi-lingual voice assistance, and end-to-end municipal grievance redressal.*

---

## 📖 Table of Contents
1. [Introduction & Purpose](#1-introduction--purpose)
2. [Technology Stack](#2-technology-stack)
3. [Step-by-Step Evolution: How We Built the Application](#3-step-by-step-evolution-how-we-built-the-application)
   - [Phase 1: Project Setup & Core Citizen Portal (v1)](#phase-1-project-setup--core-citizen-portal-v1)
   - [Phase 2: Multimodal Gemini AI & Document Analysis (v2)](#phase-2-multimodal-gemini-ai--document-analysis-v2)
   - [Phase 3: Real-Time Hands-Free Voice Engine & Camera Scanner (v3)](#phase-3-real-time-hands-free-voice-engine--camera-scanner-v3)
   - [Phase 4: Personalized Welfare Schemes Directory (v4)](#phase-4-personalized-welfare-schemes-directory-v4)
   - [Phase 5: Municipal Services Portal for 11 Major Cities (v5)](#phase-5-municipal-services-portal-for-11-major-cities-v5)
   - [Phase 5.1: End-to-End BBMP Bengaluru Civic Issue Engine (v5.1)](#phase-51-end-to-end-bbmp-bengaluru-civic-issue-engine-v51)
   - [Phase 5.2: Dedicated "Track Request" Workspace Portal](#phase-52-dedicated-track-request-workspace-portal)
   - [Phase 6: Native Android Mobile Application & Mobile-First UX (v6)](#phase-6-native-android-mobile-application--mobile-first-ux-v6)
4. [Detailed Breakdown of Every Section & Feature](#4-detailed-breakdown-of-every-section--feature)
   - [1. Citizen Portal (Main AI Chat & Quick Services)](#1-citizen-portal-main-ai-chat--quick-services)
   - [2. Multi-Lingual Speech & Continuous Voice Assistant](#2-multi-lingual-speech--continuous-voice-assistant)
   - [3. Camera Document Scanner (Live OCR)](#3-camera-document-scanner-live-ocr)
   - [4. Government Schemes Workspace](#4-government-schemes-workspace)
   - [5. Municipal Services Workspace](#5-municipal-services-workspace)
   - [6. BBMP Bengaluru Civic Issue Resolution Wizard](#6-bbmp-bengaluru-civic-issue-resolution-wizard)
   - [7. Track Request Workspace](#7-track-request-workspace)
   - [8. Citizen User Dashboard & Database Integration](#8-citizen-user-dashboard--database-integration)
   - [9. Android Mobile Application & Mobile Experience](#9-android-mobile-application--mobile-experience)
5. [Database Architecture & Security (Supabase PostgreSQL)](#5-database-architecture--security-supabase-postgresql)
6. [API Routes & Backend Endpoints Reference](#6-api-routes--backend-endpoints-reference)
7. [How to Run and Test the Project](#7-how-to-run-and-test-the-project)
   - [7.1 Running the Web Platform](#71-running-the-web-platform)
   - [7.2 Running the Android Mobile Application (APK & Physical Device)](#72-running-the-android-mobile-application-apk--physical-device)
8. [Summary of Key Innovations](#8-summary-of-key-innovations)

---

## 1. Introduction & Purpose

Navigating Indian public administration, government welfare schemes, and municipal civic services is often complex:
- Procedures are scattered across hundreds of departmental websites.
- Jargon-heavy legal documents make it difficult for everyday citizens, farmers, and students to understand what they are eligible for.
- Lodging a civic complaint (such as a dangerous road pothole, overflowing garbage dump, or broken streetlight) often leads to lost tokens and lack of accountability.
- Language barriers prevent millions of citizens from accessing services online.

**GenGov AI (Jan Seva AI)** was engineered to solve these challenges in a single, unified, AI-powered web platform. It acts as an intelligent digital assistant that:
- Answers any civic or public service query in **plain, simple language**.
- Speaks and listens in **multiple regional Indian languages**.
- Matches citizens to **Central and State Government Welfare Schemes** based on their occupation and state.
- Enables **instant photo-based civic complaints** with automatic AI hazard scoring.
- Provides **real-time stage-by-stage tracking** with official printable acknowledgement slips and 1-click escalations to senior municipal officers.

---

## 2. Technology Stack

### Frontend
- **Framework**: React 19 with modern Functional Components and Hooks.
- **Build Tool**: Vite 8 (ultra-fast Hot Module Replacement & production chunking).
- **Icons**: Lucide React (over 40 intuitive, accessible icons).
- **Styling**: Pure responsive CSS with dynamic CSS Variables, Glassmorphism hero cards, and built-in **Dark Mode (`.theme-night`)**.
- **Voice Technologies**: Native Web Speech API (`SpeechRecognition` & `SpeechSynthesis`) with regional accent adaptation.
- **Media**: HTML5 WebRTC Video Stream & Canvas OCR image capture.

### Backend
- **Runtime**: Node.js (v24 LTS).
- **Web Server**: Express.js REST API with CORS, JSON body parsers, and error-handling middleware.
- **AI Engine**: Google Gemini API (`gemini-2.5-flash` and `gemini-pro`) with multimodal vision and natural language processing.
- **Database**: Supabase PostgreSQL with Row Level Security (RLS) policies.
- **Process Management**: Node `--watch` live dev server running on port `5050`.

### Mobile & Native Android
- **Cross-Platform Bridge**: Capacitor Android 8 (`@capacitor/core`, `@capacitor/android`, `@capacitor/cli`).
- **Native Platform & SDK**: Android 16 (API Level 36), Target SDK 35, Min SDK 24 (compatible with Android 7.0+ up to Android 15/16).
- **Build Toolchain**: Gradle 9.5 Wrapper, Android Gradle Plugin (AGP 8.13.0), Java JDK 20 with Java 17/20 bytecode fallback.
- **Mobile UI & Responsive Engine**: 360px viewport optimization for Indian smartphone market (e.g., Realme 8 4G, Xiaomi, Samsung Galaxy), CSS SafeArea insets (`env(safe-area-inset-top)` / `env(safe-area-inset-bottom)`), notch compensation, zero-horizontal-overflow layout.
- **Device Hardware Integrations**: Android Runtime Permissions (`CAMERA`, `RECORD_AUDIO`, `ACCESS_FINE_LOCATION`, `ACCESS_COARSE_LOCATION`), WebRTC Camera Scanner, HTML5 Audio, cleartext local LAN communication.

---

## 3. Step-by-Step Evolution: How We Built the Application

### Phase 1: Project Setup & Core Citizen Portal (v1)
- **What We Did**:
  1. Initialized the repository structure with decoupled `frontend/` and `backend/` environments.
  2. Built the **Citizen Portal UI** with a conversational search bar, quick action pills for essential public services (Driving License, Passport, Ration Card, Voter ID, Aadhaar), and language selector.
  3. Integrated **Supabase Authentication**:
     - User registration with email/password and phone number.
     - Protected routes with JWT session tokens and user state persistence.
     - Dedicated **User Dashboard (`dashboard.html`)** showing user profile, saved queries, and document references.
  4. Configured Supabase PostgreSQL database tables with the `_new` naming convention (`users_new` and `queries_new`).

### Phase 2: Multimodal Gemini AI & Document Analysis (v2)
- **What We Did**:
  1. Connected the backend server to Google Gemini API using secure environment variable configuration (`GEMINI_API_KEY`).
  2. Implemented structured prompt engineering so that every citizen inquiry generates:
     - A concise **Plain Language Summary**.
     - A bulleted list of **Required Documents** with clear criteria.
     - Numbered **Step-by-Step Procedures** with direct official government portal links (e.g., `sarathi.parivahan.gov.in`, `passportindia.gov.in`).
  3. Added **Document Upload & AI Vision Scanner**: Citizens can attach identity proofs, letters, or utility bills for automatic classification and step-by-step guidance.

### Phase 3: Real-Time Hands-Free Voice Engine & Camera Scanner (v3)
- **What We Did**:
  1. Developed `voiceEngine.js` for full two-way voice communication:
     - **Voice Input (STT)**: Speaks directly into the browser microphone in English, Hindi, Bengali, Tamil, Telugu, Kannada, Marathi, or Gujarati.
     - **Voice Output (TTS)**: Built the **"Listen Aloud"** feature with native regional voice mapping so answers are read out naturally in the selected Indian language.
  2. Added **Continuous Conversation Mode**:
     - The AI automatically answers both in text and audio.
     - After reading the answer aloud, the AI asks: *"Do you have any queries?"* and automatically re-activates the microphone for continuous hands-free dialogue.
     - Added an **"Audio Mode / Text-Only Mode"** toggle button in the header so citizens can switch based on their preference.
  3. Built `CameraScanner.jsx`: An in-browser camera scanner that accesses laptop/mobile webcams with a live viewfinder, capture shutter, and auto-OCR extraction.

### Phase 4: Personalized Welfare Schemes Directory (v4)
- **What We Did**:
  1. Added **Interactive Profile Dropdowns** right below the "Curated schemes for you" section:
     - **State Selector**: Supports all Indian States & Union Territories (e.g., Karnataka, Maharashtra, Uttar Pradesh, West Bengal, Delhi, etc.).
     - **Occupation Selector**: Covers Student, Farmer, Senior Citizen, Women / Widow, Business Owner / Entrepreneur, Daily Wage Worker, etc.
  2. Created automated preference persistence: Whenever a logged-in user changes their state or occupation, the data is automatically saved to the Supabase database.
  3. Built the **"Government Schemes" Workspace Section**:
     - AI-powered natural language scheme search engine.
     - Filter tabs: *All Schemes*, *Existing Schemes*, *Upcoming Schemes*, *Central Govt*, *State Govt*.
     - Detailed database of 115+ verified schemes (PM-KISAN, Ayushman Bharat, PM Surya Ghar, Ladli Behna, Gruha Lakshmi, Rythu Bandhu, etc.).
     - Interactive modal displaying exact financial benefits, eligibility criteria, required documents, and an **"Apply on Official Portal"** button.

### Phase 5: Municipal Services Portal for 11 Major Cities (v5)
- **What We Did**:
  1. Added the **"Municipal Services"** section to the workspace sidebar.
  2. Built `CitySelectModal.jsx` displaying a pre-entry city selection popup covering **11 major Indian municipal corporations**:
     - Bengaluru (BBMP), Mumbai (BMC), Delhi (MCD), Kolkata (KMC), Chennai (GCC), Hyderabad (GHMC), Mysuru (MCC), Howrah (HMC), Prayagraj (PMC), Noida (NOIDA), Kochi (KMC).
  3. Curated all **15 Municipal Services** with official portals, local helpline numbers, and AI tools:
     - Property Tax, Birth Certificate, Death Certificate, Trade Licenses, Building Plan Approvals, Water Connections, Waste Management, Streetlights, Road Maintenance, Drainage & Sewerage, Public Health, Marriage Registration, Grievance Portal, Welfare Schemes, Municipal Payments.
  4. Built the **AI Municipal Service Discovery Assistant**: Citizens can ask queries like *"I want water connection for my new house"* and Gemini AI identifies the service, required documents, eligibility, and starts the application.
  5. Built the **Interactive Property Tax Calculator & Local Language Explainer**: Users input plot area and zone to calculate annual tax and can upload property documents for Gemini AI explanation.

### Phase 5.1: End-to-End BBMP Bengaluru Civic Issue Engine (v5.1)
- **What We Did**:
  1. Built a complete end-to-end civic complaint resolution flow specifically for **Bengaluru (BBMP)** covering the 3 critical civic services:
     - **Road Maintenance** (potholes, asphalt erosion, footpaths) — 48h SLA, assigned to Assistant Executive Engineer (AEE).
     - **Garbage & Solid Waste Management** (blackspots, missed tipper, bulk waste) — 24h SLA, assigned to Junior Health Inspector (JHI).
     - **Streetlights** (fused lights, dark roads, broken poles) — 24h SLA, assigned to Assistant Engineer (AE - Electrical).
  2. Created `BBMPCivicIssueWizard.jsx`:
     - **Step 1**: Service selector, sub-issue picker with severity tags, and dropdown of **10 popular BBMP wards** across all Bengaluru zones (HSR Layout, Bellandur, Koramangala, Domlur, BTM Layout, Whitefield, Rajajinagar, Yelahanka, Jayanagar) with auto-GPS coordinates.
     - **Step 2**: Photo evidence with **3 one-click sample photos** + custom upload, integrated with **Gemini AI Vision**:
       - Computes a real-time **Hazard Score** (e.g. `94/100`).
       - Assesses public safety risks (two-wheeler skid, disease vectors, electrical hazard).
       - Provides technical repair recommendations (cold-mix asphalt tamping, hydraulic compactor dispatch, 70W LED driver replacement).
     - **Step 3**: Citizen name & phone verification with simulated SMS alert preview.
     - **Step 4**: Official BBMP Ticket generation (`BBMP-ROD-...`, `BBMP-SWM-...`, `BBMP-LGT-...`), SLA resolution clock, interactive stage timeline, **"Simulate Field Officer Update"**, **"Escalate to Zonal Commissioner"**, and **"Download Official BBMP Slip (PDF)"**.

### Phase 5.2: Dedicated "Track Request" Workspace Portal
- **What We Did**:
  1. Created a dedicated **"Track Request"** section in the main sidebar navigation.
  2. Built `TrackRequestWorkspace.jsx`:
     - Unified search bar supporting tracking tokens, citizen phone numbers, ward names, and keywords.
     - Filter tabs for *All*, *In Progress*, *Registered*, *Inspected*, and *Resolved*.
     - One-click demo chips for instant testing (`BBMP-ROD-2026-1042`, `BBMP-SWM-2026-8819`, `BBMP-LGT-2026-3041`).
     - **Live Inspector Panel**: Shows assigned ward officer with direct phone helpline link, SLA countdown timer, and real-time stage progression notes.
     - **Interactive Controls**: Test field officer stage transitions, escalate tickets, and download formatted PDF slips directly from the tracking dashboard.
     - Recent requests ledger tracking all civic grievances and public service applications.

### Phase 6: Native Android Mobile Application & Mobile-First UX (v6)
- **Why We Built It**: Over 80% of Indian citizens access public services, scheme applications, and grievance portals through mobile phones rather than desktop computers. To provide a truly accessible citizen experience, we transformed GenGov AI into a native Android app that runs smoothly on standard Indian smartphones (such as the Realme 8 4G).
- **What We Did**:
  1. **Initialized Capacitor Android Project (`android/`)**:
     - Created the native Android wrapper with package identifier `com.gengov.ai` and app title **GenGov AI**.
     - Configured `AndroidManifest.xml` with essential permissions (`INTERNET`, `CAMERA`, `RECORD_AUDIO`, `ACCESS_FINE_LOCATION`, `ACCESS_COARSE_LOCATION`) and enabled `usesCleartextTraffic="true"` to support local Wi-Fi backend servers.
     - Configured `MainActivity.java` with automatic hardware runtime permission requests so citizens can use voice chat, document scanning, and GPS location out of the box.
  2. **Automated Asset Sync & Build Pipeline**:
     - Built `sync-android.ps1`: An automated PowerShell script that compiles the React 19 production bundle with Vite and copies web assets into `android/app/src/main/assets/public/`.
     - Built `build-apk.ps1`: One-click script configured with Gradle 9.5 and Java 17 release compatibility to compile `app-debug.apk`.
  3. **Dynamic Mobile Backend Server Bridge (`MobileServerModal.jsx`)**:
     - Physical mobile devices cannot connect to `http://localhost:5050` (since localhost on a phone refers to the phone itself).
     - Created a dedicated **Mobile Server Connection Modal** accessible via the header and the slide-out drawer.
     - Citizens or testers can easily enter their computer's local Wi-Fi IP address (e.g., `http://192.168.1.3:5050`) or click pre-configured presets (Android Emulator `10.0.2.2:5050`, USB Reverse `127.0.0.1:5050`).
     - Includes an interactive **"Test Connection"** ping test with visual status indicators before saving.
  4. **Slide-Out Mobile Drawer Navigation (`.mobile-drawer`)**:
     - Replaced the desktop sidebar on small screens with a slide-out hamburger navigation drawer.
     - Provides 1-tap switching between **Citizen Portal**, **Government Schemes**, **Municipal Services**, and **Track Request**.
     - Integrates regional Indian language selector and mobile backend server indicators.
  5. **Persistent Android Bottom Navigation Bar (`.mobile-bottom-nav`)**:
     - Added an app-style bottom navigation bar with 4 quick-access tabs.
     - Configured concise, localized labels across all 6 Indian languages (**Portal**, **Schemes**, **Municipal**, **Track**).
     - Embedded safe-area padding for Android gesture navigation bars.
  6. **Realme 8 4G Sizing, Alignment & Padding Overhaul**:
     - **Anti-Overflow Reset**: Enforced `width: 100%; max-width: 100vw; overflow-x: hidden !important;` and `viewport-fit=cover` to eliminate viewport panning and left clipping.
     - **Left-Aligned Drawer Icons**: Scoped desktop rail CSS rules to `.sidebar nav button` so drawer buttons align neatly to the left edge with uniform 12px gaps.
     - **Vertical Responsive Query Toolbar**: Redesigned the Ask panel toolbar so action buttons (Voice Chat, Scan Doc, Auto-Read) and the Ask GenGov AI button stack cleanly into a responsive vertical layout.
     - **Schemes Filter Responsiveness**: Made state and occupation dropdowns stack vertically (`flex-direction: column !important; align-items: stretch !important;`) for comfortable touch usage on 360px displays.
     - **Offline-First Municipal Corporation Fallback**: Embedded static `DEFAULT_CITIES` in `CitySelectModal.jsx` covering all 11 metropolitan municipal corporations so the city picker is never empty.

---

## 4. Detailed Breakdown of Every Section & Feature

```mermaid
flowchart TD
    User([Citizen / User]) --> Auth{Signed In?}
    Auth -->|Yes| Dash[User Dashboard & Preferences]
    Auth -->|Guest / User| Portal[Citizen Portal]

    Portal --> Voice[Continuous Voice & AI Chat]
    Portal --> Camera[Camera Document Scanner]
    Portal --> Curated[Curated Schemes for You<br/>State & Occupation Filter]

    Portal --> Nav{Workspace Navigation}
    Nav --> Schemes[Government Schemes Workspace<br/>Central & State Catalog]
    Nav --> Municipal[Municipal Services Workspace<br/>11 Cities & 15 Civic Services]
    Nav --> Track[Track Request Workspace<br/>Live Inspector & SLA Clocks]

    Municipal --> BBMPWizard[BBMP Bengaluru Grievance Wizard<br/>Roads • Garbage • Streetlights]
    BBMPWizard --> Vision[Gemini AI Vision Diagnostic]
    BBMPWizard --> Token[Ticket Generated<br/>BBMP-ROD / SWM / LGT]
    Token --> Track
```

---

### 1. Citizen Portal (Main AI Chat & Quick Services)
- **Natural Language Search Bar**: Citizens can type or paste any question regarding Indian government procedures (e.g., *"How do I apply for an international driving permit in Karnataka?"*).
- **Quick Action Pills**: Instant one-click presets for common documents:
  - 🚗 Driving License & Learner's License
  - 🛂 Passport Application & Renewal
  - 🍚 Ration Card & BPL/APL Enrollment
  - 🗳️ Voter ID Card & Form 6 Correction
  - 🆔 Aadhaar Card Updates & Biometric Locking
- **Document Attachment & Preview**: Citizens can attach an image or PDF of an existing document to receive tailored assistance.
- **Structured AI Answer Card**:
  - Overview badge & category.
  - Plain-language explanation.
  - Required documents checklist.
  - Step-by-step procedure with official URLs.
  - Direct *"Ask GenGov AI"* button for follow-up questions.

---

### 2. Multi-Lingual Speech & Continuous Voice Assistant
- **Voice Recognition (STT)**: Click the microphone icon to speak naturally. Speech is transcribed and processed in real time.
- **Regional Language Speech Synthesis (TTS)**:
  - Supports English (`en-IN`), Hindi (`hi-IN`), Bengali (`bn-IN`), Tamil (`ta-IN`), Telugu (`te-IN`), Kannada (`kn-IN`), Marathi (`mr-IN`), and Gujarati (`gu-IN`).
  - Text cleanup engine strips Markdown symbols, asterisks, and bullets to ensure smooth, natural auditory delivery.
- **Continuous Voice Interaction**:
  - Automatically speaks the answer when voice chat is active.
  - Greets the citizen with a polite conversational prompt: *"Do you have any queries?"*
  - Automatically re-opens speech listening so citizens with limited computer literacy can have an uninterrupted hands-free conversation.
- **Audio Mode vs Text-Only Mode**: A single toggle button in the header allows citizens in public or quiet places to mute audio output while retaining fast text answers.

---

### 3. Camera Document Scanner (Live OCR)
- Accessible via the camera button in the input bar.
- Opens a modal with live webcam video streaming.
- Features a document viewfinder guide box.
- Citizen clicks **"Capture Document"** $\to$ the image is frozen on canvas $\to$ converted to base64 $\to$ sent directly to Gemini AI Vision for document type classification, date extraction, and requirement validation.

---

### 4. Government Schemes Workspace
- **Personalized State & Occupation Filters**:
  - Choose your State (e.g., *Karnataka*, *Maharashtra*, *Uttar Pradesh*).
  - Choose your Occupation (e.g., *Student*, *Farmer*, *Senior Citizen*, *Women / Widow*, *Business Owner*).
  - Preferences are automatically remembered and synced with your database profile.
- **Central vs State Scheme Tabs**:
  - Toggle between **All Schemes**, **Existing Active Schemes**, and **Upcoming Schemes**.
  - Separate views for Central Government initiatives (PM-KISAN, Ayushman Bharat, PM Surya Ghar) and State-specific initiatives (Gruha Lakshmi, Rythu Bandhu, Ladli Behna).
- **AI Scheme Search Bar**:
  - Natural query matching (e.g., *"solar rooftop subsidy for houses"*, *"scholarship for engineering girl students"*).
- **Interactive Scheme Details Modal**:
  - Scheme summary & launch department.
  - Exact financial assistance / subsidy amount.
  - Eligibility checklist.
  - Mandatory documents list.
  - How to apply guide with a 1-click **"Apply on Official Portal"** link.

---

### 5. Municipal Services Workspace
- **Pre-Entry City Selection**:
  - Choose from 11 municipal corporations: Bengaluru (BBMP), Mumbai (BMC), Delhi (MCD), Kolkata (KMC), Chennai (GCC), Hyderabad (GHMC), Mysuru (MCC), Howrah (HMC), Prayagraj (PMC), Noida (NOIDA), Kochi (KMC).
  - Switches corporation logo, helpline numbers (e.g., `1533` or `080-22660000`), ward counts, and official portal URLs.
- **15 Core Civic Services**:
  1. Property Tax Services (Check details, calculate tax, download receipt, pay tax)
  2. Birth Certificate Services (Apply, download, correct details, track status)
  3. Death Certificate Services
  4. Trade License Services (New license, renewal, download certificate)
  5. Building Plan Approval (Check status, download approvals, regulations query)
  6. Water Connection Services (New connection, bill payment, complaints)
  7. Garbage & Waste Management (Collection issues, bulk pickup, illegal dumping)
  8. Streetlight Complaints (Dark stretch, fused bulbs, damaged poles)
  9. Road Maintenance (Potholes, damaged roads, broken footpaths)
  10. Drainage & Sewerage Issues (Blockages, overflow, leakage)
  11. Public Health Services (Mosquito breeding, stray animals, sanitation)
  12. Marriage Registration Services (Eligibility checker, appointments)
  13. Citizen Grievance Redressal Portal
  14. Welfare Scheme Discovery
  15. Municipal Payments (Certified tax receipts)
- **AI Service Discovery**:
  - Type: *"I want water connection for my new house"* $\to$ AI reveals documents required, tariff slab, and launches the application.
- **Interactive Property Tax Calculator**:
  - Calculates annual tax based on built-up area and zone classification.
  - Gemini AI explains property tax computation in local regional language.

---

### 6. BBMP Bengaluru Civic Issue Resolution Wizard
An end-to-end civic complaint lodging wizard grounded in Bruhat Bengaluru Mahanagara Palike standards:
- **Service Switcher**: Instant switching between **Road Maintenance (48h)**, **Garbage & Solid Waste (24h)**, and **Streetlights (24h)**.
- **Sub-Issue & Severity Selection**:
  - Potholes, road erosion, broken footpaths, sinkholes, missed garbage tippers, blackspot dumping, dead streetlights, damaged poles.
- **Geofenced BBMP Wards**:
  - 10 real BBMP wards with ward numbers, designated Assistant Executive Engineers (AEE), Junior Health Inspectors (JHI), and phone helplines.
  - Auto-GPS button to fetch browser location coordinates.
- **Photo Evidence & Gemini AI Vision Assessment**:
  - 3 pre-loaded sample photos for testing (*1.8m crater pothole*, *300kg garbage blackspot*, *fused streetlight pole*) or custom user photo upload.
  - Real-time Gemini AI diagnostic outputs:
    - **Hazard Score** (e.g. `94 / 100`)
    - **Severity Triage** (Critical / High / Medium)
    - **Estimated Dimensions** (e.g. `1.8m diameter x 14cm depth`)
    - **Assigned Department** (BBMP Major Roads Infrastructure Division)
    - **Technical Recommended Action** (Cold-mix bitumen patching + hot-mix asphalt roller dispatch)
    - **Safety Risk Warning** (Vehicular skid, two-wheeler crash hazard)
- **Citizen Verification & Simulated SMS Alert**:
  - Name and 10-digit phone number with realistic simulated SMS confirmation.
- **Official BBMP Ticket Generation**:
  - Prefixes: `BBMP-ROD-xxxxxx` (Roads), `BBMP-SWM-xxxxxx` (Solid Waste), `BBMP-LGT-xxxxxx` (Streetlights).
  - SLA Countdown Clock (24 hours or 48 hours guaranteed resolution).
  - Interactive Stage Progression Timeline:
    - `Stage 1: Complaint Registered & Geotagged`
    - `Stage 2: Field Inspection Completed`
    - `Stage 3: Repair Crew & Equipment Dispatched`
    - `Stage 4: Issue Resolved & Closed`
  - **"Simulate Field Officer Update" Button**: Lets users advance the ticket through its lifecycle in real time without waiting for real-world dispatch.
  - **"Escalate to Zonal Commissioner" Button**: Expedites unresolved tickets with a 12-hour fast-track escalation.
  - **"Download Official BBMP Slip (PDF)" Button**: Opens a printable acknowledgement slip with ticket ID, ward, and officer details.

---

### 7. Track Request Workspace
- **Unified Tracking Search Bar**:
  - Search any tracking ID (e.g., `BBMP-ROD-2026-1042`), citizen phone number, or ward name.
  - Filter tabs: `All Requests`, `In Progress`, `Registered`, `Inspected`, `Resolved`.
- **Quick Demo Chips**:
  - One-click buttons to load sample tickets:
    - `🚧 BBMP-ROD-2026-1042` (Road Pothole - Koramangala)
    - `🗑️ BBMP-SWM-2026-8819` (Garbage Dump - Bellandur)
    - `💡 BBMP-LGT-2026-3041` (Streetlight Outage - Indiranagar)
- **Live Detailed Inspector Panel**:
  - Displays token badge, service category, and current status with live pulsing indicator.
  - SLA Resolution meter (guaranteed turnaround time).
  - Ward geofence & designated officer card with a **clickable phone call link**.
  - Interactive stage timeline with timestamps and officer inspection logs.
  - Quick action toolbar:
    - Advance progress with *"Simulate Field Officer Update"*.
    - *"Escalate to Zonal Commissioner"*.
    - *"Download Official Slip (PDF)"*.
    - *"Ask AI About This Request"*.
- **Recent Requests Ledger**:
  - Displays all active complaints in the system with status pills, creation dates, and quick inspection links.
  - Shortcuts to raise new grievances in Municipal Services or explore Government Schemes.

---

### 8. Citizen User Dashboard & Database Integration
- Accessible by clicking the user profile badge in the bottom-left of the sidebar (`dashboard.html`).
- Displays:
  - Registered citizen name, email, and phone number.
  - Saved preferences: State and Occupation.
  - Past search query history with timestamps.
  - Saved welfare schemes and active complaint references.
  - Sign out button with session token invalidation.

---

### 9. Android Mobile Application & Mobile Experience
The native Android application bridges the web platform with smartphone hardware, creating a responsive, high-performance mobile app tailored for Indian citizens.

- **Mobile-First Responsive Layout (360px Viewport)**:
  - Designed and tested specifically for devices like the **Realme 8 4G** (6.4-inch Super AMOLED, 1080x2400 px, punch-hole notch, ~360px CSS width).
  - Full support for Android edge-to-edge display with `env(safe-area-inset-top)` for camera cutouts and `env(safe-area-inset-bottom)` for Android 3-button or gesture navigation bars.
  - Strict zero-horizontal-overflow architecture preventing accidental side-scrolling or content clipping.

- **Slide-Out Mobile Drawer (`.mobile-drawer`)**:
  - Accessible via the hamburger menu icon on the top-left of the header.
  - Features smooth slide-in backdrop animation (`fadeIn 0.18s`).
  - Contains:
    - Brand identity mark & header with 1-tap close button.
    - Full workspace navigation (Citizen Portal, Schemes with "NEW" badge, Municipal Services, Track Request) with left-aligned icons and active state highlights.
    - Language selection dropdown covering 6 regional Indian languages.
    - Mobile server connection button showing current active backend URL.
    - Citizen authentication profile badge / Sign-in shortcut.

- **Native-Style Bottom Navigation Bar (`.mobile-bottom-nav`)**:
  - Fixed to the bottom of the viewport with frosted glassmorphism effect (`backdrop-filter: blur(14px)`).
  - 4 high-contrast tabs:
    - ⊞ **Portal**: Citizen portal & AI assistant.
    - 🏛️ **Schemes**: Central and state welfare directory.
    - 🏢 **Municipal**: City civic services & grievance reporting.
    - 📋 **Track**: Grievance tracking and SLA countdowns.
  - Touch-optimized 44px+ hit targets with active pill styling.

- **Dynamic Mobile Backend Server Bridge (`MobileServerModal.jsx`)**:
  - Solves the common mobile development challenge of pointing a physical Android phone to a computer's local backend.
  - Accessible by tapping the **Server icon** in the header or drawer.
  - Allows entering any Wi-Fi LAN IP (e.g., `http://192.168.1.3:5050`).
  - Built-in presets for Android Studio Emulator (`http://10.0.2.2:5050`) and USB reverse tethering (`http://127.0.0.1:5050`).
  - Live **Test Connection** button that pings the server's `/api/schemes` endpoint and displays a green confirmation or red diagnostic message.

- **Camera & Hardware Scanner on Mobile**:
  - Directly integrates with the smartphone's high-resolution rear or front camera via WebRTC and Android Camera permissions.
  - Instant snapshot capture for document OCR verification and civic complaint photo evidence (road potholes, garbage dumps, streetlights).

- **Offline-First Resilience**:
  - All city corporations, default welfare schemes, and UI translations are bundled directly inside the APK assets.
  - The application loads instantly even with weak 4G/3G mobile connectivity.

---

## 5. Database Architecture & Security (Supabase PostgreSQL)

All persistent data uses Supabase PostgreSQL following strict database security rules.

### Schema: `users_new`
| Column | Type | Description |
| :--- | :--- | :--- |
| `id` | `UUID (PRIMARY KEY)` | Supabase auth user reference |
| `email` | `VARCHAR(255) UNIQUE` | Citizen email address |
| `display_name`| `VARCHAR(255)` | Citizen full name |
| `phone` | `VARCHAR(20)` | 10-digit Indian phone number |
| `state` | `VARCHAR(100)` | Citizen home state (e.g., Karnataka) |
| `occupation` | `VARCHAR(100)` | Citizen occupation (e.g., Farmer, Student) |
| `created_at` | `TIMESTAMPTZ` | Account creation timestamp |

### Schema: `queries_new`
| Column | Type | Description |
| :--- | :--- | :--- |
| `id` | `UUID (PRIMARY KEY)` | Query log identifier |
| `user_id` | `UUID (REFERENCES users_new)`| Associated citizen user ID |
| `query_text` | `TEXT` | Question asked by citizen |
| `response_summary`| `TEXT` | Plain language summary generated by Gemini |
| `structured_data`| `JSONB` | Required documents, steps, and URLs |
| `language` | `VARCHAR(10)` | Language code (`en`, `hi`, `ta`, etc.) |
| `created_at` | `TIMESTAMPTZ` | Query submission timestamp |

### Security & Row Level Security (RLS)
- RLS is enabled on all tables.
- Citizens can only read and update their own profile and query history (`auth.uid() = user_id`).
- No plain-text passwords or secret keys are stored in the frontend.

---

## 6. API Routes & Backend Endpoints Reference

### Public AI & Services Routes
- `POST /api/query`: Submits citizen query to Gemini AI; returns structured summary, documents, and procedures.
- `POST /api/upload`: Handles document uploads and image OCR analysis.

### Schemes Routes
- `GET /api/schemes`: Returns curated list of welfare schemes filtered by `state`, `occupation`, and `level` (Central vs State).

### Municipal Services Routes (`/api/municipal/`)
- `GET /api/municipal/cities`: Returns list of 11 supported Indian cities and municipal corporations.
- `GET /api/municipal/services?city=<cityId>`: Returns 15 municipal services catalog customized for the city.
- `POST /api/municipal/ai-discover`: Matches natural language queries (e.g. *"water connection for house"*) to municipal services.
- `POST /api/municipal/ai-tax-explain`: Generates plain-language local explanations for property tax assessments.
- `POST /api/municipal/ai-analyze-image`: Gemini AI Vision assessment of civic photos (potholes, garbage, streetlights) returning hazard scores, severity, dimensions, and repair recommendations.
- `GET /api/municipal/complaints`: Lists all active civic complaints with optional search and status filtering.
- `GET /api/municipal/complaints/:trackingId`: Fetches real-time status, timeline, and officer details for a complaint.
- `POST /api/municipal/complaints`: Lodges a new civic complaint and assigns tracking ID (`BBMP-ROD-...`, etc.).
- `PATCH /api/municipal/complaints/:trackingId/progress`: Advances complaint stage (`registered` $\to$ `inspected` $\to$ `in_progress` $\to$ `resolved`).
- `POST /api/municipal/complaints/:trackingId/escalate`: Expedites complaint with 12-hour escalation to the Zonal Joint Commissioner.
- `POST /api/municipal/payments/simulate`: Generates certified municipal tax receipts.

---

## 7. How to Run and Test the Project

### Prerequisites
- Node.js (v18 or higher; v24 recommended)
- Google Gemini API key configured in `backend/.env`
- Supabase credentials configured in `backend/.env` and `frontend/.env`

### 7.1 Running the Web Platform

1. **Start the Backend Server**:
   ```bash
   cd backend
   npm run dev
   ```
   *Runs on `http://127.0.0.1:5050` with live reload.*

2. **Start the Frontend Client**:
   ```bash
   cd frontend
   npm run dev
   ```
   *Runs on `http://localhost:5173` with instant Hot Module Replacement.*

3. **Verify Frontend Production Build**:
   ```bash
   npm --prefix frontend run build
   ```
   *Compiles all assets and bundles into `frontend/dist/` with zero warnings.*

---

### 7.2 Running the Android Mobile Application (APK & Physical Device)

#### Prerequisites for Android
- Android smartphone (e.g. **Realme 8 4G**, Samsung Galaxy, Redmi, OnePlus) running Android 7.0 or higher.
- Java JDK 17 or 20 installed on host PC.
- Android SDK installed (`platform-tools`, `platforms/android-36`, `build-tools/36.0.0`).
- Phone and PC connected to the **same local Wi-Fi network**.

#### Step 1: Start the Backend Server on Your PC
```powershell
npm --prefix backend run dev
```
*The server startup logs will show your PC's local Wi-Fi IP:*  
`Mobile LAN API URL(s): http://192.168.x.x:5050`

#### Step 2: Build the Android Debug APK
Run the automated PowerShell build script:
```powershell
powershell -ExecutionPolicy Bypass -File .\android\build-apk.ps1
```
*This automatically builds the web bundle, syncs assets to the native Android project, and compiles the APK using Gradle 9.5 at:*  
`E:\majorproject\android\app\build\outputs\apk\debug\app-debug.apk`

#### Step 3: Install the APK on Your Mobile Phone
Choose either method:
- **Method A (Direct Transfer - Recommended)**:
  1. Transfer `app-debug.apk` to your phone via USB cable, Google Drive, or WhatsApp Web.
  2. Open your phone's **File Manager** -> tap `app-debug.apk` -> tap **Install** (allow *Install from Unknown Sources* if prompted).
- **Method B (Via ADB over USB Cable)**:
  ```powershell
  & "$env:LOCALAPPDATA\Android\Sdk\platform-tools\adb.exe" install -r "E:\majorproject\android\app\build\outputs\apk\debug\app-debug.apk"
  ```

#### Step 4: Connect the Mobile App to Your Backend
1. Open **GenGov AI** on your phone.
2. Tap the **Server icon** in the top header (or open the left Drawer -> tap **API**).
3. Enter your PC's Wi-Fi IP address: `http://<YOUR-PC-IP>:5050` (e.g. `http://192.168.1.3:5050`).
4. Tap **Test Connection** (turns green once ping succeeds).
5. Tap **Save & Apply**.
6. The app now routes all Gemini AI queries, welfare scheme searches, and civic complaint uploads through your running backend over local Wi-Fi!

---

## 8. Summary of Key Innovations

1. **Inclusive Multimodal Governance**: Any citizen, regardless of literacy level or technical background, can speak, listen, or upload photos to understand and claim their rights.
2. **Local Language Speech Synthesis with Conversational Continuity**: Reads answers aloud in 8 Indian regional languages and continuously listens for follow-up questions.
3. **AI Vision Civic Triage**: Uses Gemini AI Vision to automatically analyze road potholes, garbage dumping, and streetlight outages, computing real hazard scores and assigning the right municipal department.
4. **Transparent Civic Accountability**: Every ticket comes with a strict Citizen Charter SLA countdown clock, direct officer helpline links, and an escalation button to the Zonal Joint Commissioner.
5. **Universal Request Tracking**: A dedicated tracking portal where citizens can search, inspect live field officer notes, simulate updates, and download printable PDF receipts in one unified view.
6. **Native Android Mobile Governance**: Fully packaged Capacitor Android mobile application optimized for 360px portrait smartphone viewports (tested on Realme 8 4G), featuring slide-out drawer navigation, persistent 4-tab bottom navigation, dynamic Wi-Fi LAN server discovery, and offline-first fallbacks.

---
*Created by the GenGov AI Project Team • 2026*

