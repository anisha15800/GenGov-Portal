# GenGov AI: Comprehensive LLM Architecture & Answer Retrieval System

> **Document Version:** 2.0  
> **Target Audience:** System Architects, Developers, Evaluators, and Government Stakeholders  
> **Core Technology Stack:** Node.js (Express), Google Gemini REST API (v1beta), Supabase PostgreSQL (PostgREST / RLS), React 19 Frontend  

---

## Table of Contents
1. [Executive Summary & Problem Statement](#1-executive-summary--problem-statement)
2. [End-to-End System Architecture Diagram](#2-end-to-end-system-architecture-diagram)
3. [The 8-Stage Answer Retrieval Pipeline](#3-the-8-stage-answer-retrieval-pipeline)
   - [Stage 1: Citizen Query Ingestion & Language Detection](#stage-1-citizen-query-ingestion--language-detection)
   - [Stage 2: Intent Classification & Civic Domain Mapping](#stage-2-intent-classification--civic-domain-mapping)
   - [Stage 3: Multi-Turn Conversation Memory Retrieval](#stage-3-multi-turn-conversation-memory-retrieval)
   - [Stage 4: Grounded Prompt Augmentation & System Engineering](#stage-4-grounded-prompt-augmentation--system-engineering)
   - [Stage 5: Live LLM Invocation with Multi-Model Failover](#stage-5-live-llm-invocation-with-multi-model-failover)
   - [Stage 6: Output Normalization & JSON Schema Enforcement](#stage-6-output-normalization--json-schema-enforcement)
   - [Stage 7: Supabase PostgreSQL Persistence (`queries_new`)](#stage-7-supabase-postgresql-persistence-queries_new)
   - [Stage 8: Interactive Frontend Presentation](#stage-8-interactive-frontend-presentation)
4. [In-Depth Concrete Real-World Walkthrough](#4-in-depth-concrete-real-world-walkthrough)
   - [Turn 1: Primary Query (PAN-Aadhaar Linking)](#turn-1-primary-query-pan-aadhaar-linking)
   - [Turn 2: Follow-Up Contextual Query (Penalty & Exemption)](#turn-2-follow-up-contextual-query-penalty--exemption)
5. [Multi-Language Processing (Hindi & Kannada Grounding)](#5-multi-language-processing-hindi--kannada-grounding)
6. [Document Intelligence & Verification Integration](#6-document-intelligence--verification-integration)
7. [Error Handling, Fallback, and Anti-Hallucination Guardrails](#7-error-handling-fallback-and-anti-hallucination-guardrails)
8. [Summary of Key Files & Responsibilities](#8-summary-of-key-files--responsibilities)

---

## 1. Executive Summary & Problem Statement

### Why Raw LLMs Fail in Government & Public Services
Directly exposing an unguided Large Language Model (like GPT or Gemini) to public citizens inquiring about government welfare schemes, official documents (Aadhaar, PAN, Passport, ITR), and statutory benefits introduces critical failures:
1. **Hallucination of Government Rules:** Raw models may fabricate application fees, fake criteria, or non-existent subsidies.
2. **Obsolete or Broken URLs:** LLMs frequently output expired links, phishing domains, or non-standard third-party aggregators instead of official `.gov.in` and `.nic.in` portals.
3. **Unstructured, Disorganized Text:** A citizen asking *"How to update Aadhaar address?"* needs an actionable document checklist, steps, official fees, and a direct portal link—not an unstructured 500-word essay.
4. **Context Blindness in Multi-Turn Queries:** If a citizen asks *"How to get a fresh passport?"* followed by *"What if I don't have a 10th marks card?"*, a raw LLM without orchestrated memory forgets the passport context and gives generic advice.

### The GenGov AI Solution
GenGov AI implements a **Grounded Civic Intelligence Pipeline**. Rather than streaming raw text directly to the model, every user request passes through **query preprocessing**, **entity and domain detection**, **session memory caching**, **rigorous system instructions**, and **strict JSON schema formatting** before being validated and persisted to **Supabase**.

```
[Citizen Input] ──> [Domain Extractor] ──> [Session History] ──> [Grounded Prompt] ──> [Gemini API Cascade] ──> [Schema Validator] ──> [Supabase DB & UI]
```

---

## 2. End-to-End System Architecture Diagram

```
+-------------------------------------------------------------------------------------------------------+
|                                        FRONTEND (React 19 / Vite)                                     |
|  - main.jsx: Ask Panel, Language Selector (en/hi/kn), Session ID Manager, Dark/Light Mode (.theme-night) |
+-------------------------------------------------------------------------------------------------------+
                                                   |
                             HTTP POST /api/queries (with JWT Bearer & sessionId)
                                                   v
+-------------------------------------------------------------------------------------------------------+
|                                    BACKEND (Node.js / Express Server)                                  |
|                                                                                                       |
|  [Query Controller] (queryController.js)                                                              |
|   1. Extracts: text, language, sessionId, user auth token                                             |
|   2. Retrieves conversation history:                                                                  |
|      -> Memory Store: sessionTurnsCache Map (active RAM)                                              |
|      -> Fallback: Supabase getRecentQueryContext() for logged-in citizens                             |
|                                                                                                       |
|  [Civic Intelligence Service] (aiService.js)                                                          |
|   3. detectDomainAndEntities(queryText)                                                              |
|      -> Scans for Aadhaar, PAN, ITR, Passport, PM-KISAN, Ayushman Bharat, PDS, Ujjwala                |
|      -> Maps official authority & portal (e.g., UIDAI -> myaadhaar.uidai.gov.in)                      |
|   4. buildSystemInstruction(...)                                                                      |
|      -> Enforces grounding, anti-hallucination guardrails, and language constraint                   |
|   5. callGeminiApi(...)                                                                               |
|      -> Injects multi-turn contents: [{role:'user'}, {role:'model'}, ..., {role:'user', parts:[text]}] |
|      -> Model Failover Loop:                                                                          |
|         gemini-3.5-flash-lite -> gemini-3.5-flash -> gemini-3.8-flash -> gemini-flash-latest           |
|      -> Temperature: 0.25 (factual determinism), responseMimeType: "application/json"                |
|   6. Normalizes & Sanitizes JSON response                                                             |
|                                                                                                       |
|  [Supabase Integration Service] (supabaseService.js)                                                  |
|   7. Persists record into PostgreSQL table `queries_new` with user_id, confidence, structured_result   |
+-------------------------------------------------------------------------------------------------------+
                                                   |
                         JSON Response (201 Created) with structuredResult
                                                   v
+-------------------------------------------------------------------------------------------------------+
|                                          FRONTEND PRESENTATION                                        |
|  - Domain Badge & Confidence Score                                                                    |
|  - Concise Summary Callout                                                                            |
|  - Required Documents Checklist (with green checkmarks)                                                |
|  - Numbered Application Procedure Steps                                                                |
|  - Verified Official Portal Buttons (.gov.in external links)                                           |
|  - One-Click Follow-Up Suggested Chips                                                                |
+-------------------------------------------------------------------------------------------------------+
```

---

## 3. The 8-Stage Answer Retrieval Pipeline

### Stage 1: Citizen Query Ingestion & Language Detection
When a user submits a query from the Home page (`index.html`), the frontend gathers:
- `text`: The raw citizen inquiry string (e.g., *"How do I update the address on my Aadhaar card?"*).
- `language`: Selected ISO code (`'en'` for English, `'hi'` for Hindi, `'kn'` for Kannada).
- `sessionId`: A client-side UUID stored in `sessionStorage` to track multi-turn dialogue continuity.
- `Authorization`: Optional Bearer token issued by Supabase Auth if the citizen is signed in.

**Payload sent to `POST /api/queries`:**
```json
{
  "text": "How do I update the address on my Aadhaar card?",
  "language": "en",
  "sessionId": "sess-a94f82-2938"
}
```

---

### Stage 2: Intent Classification & Civic Domain Mapping
Before touching the LLM, the backend passes the query through `detectDomainAndEntities(queryText)` in [`backend/src/services/aiService.js`](file:///e:/majorproject/backend/src/services/aiService.js).

This pre-processor executes lexical and pattern matching against an official catalog of Indian public services:

| Match Keywords | Detected Domain | Verified Authority | Official Canonical Portal |
| :--- | :--- | :--- | :--- |
| `aadhaar`, `adhar`, `uidai`, `myaadhaar` | Aadhaar Services | Unique Identification Authority of India (UIDAI) | `https://myaadhaar.uidai.gov.in` |
| `pan`, `nsdl`, `utiitsl`, `form 49a` | PAN Card Services | Income Tax Department / NSDL / UTIITSL | `https://eportal.incometax.gov.in` |
| `tax`, `itr`, `form 16`, `26as`, `ais` | Tax & ITR Services | Income Tax Department, Government of India | `https://www.incometax.gov.in` |
| `passport`, `tatkaal`, `psk`, `pcc` | Passport Seva | Ministry of External Affairs (CPV Division) | `https://www.passportindia.gov.in` |
| `kisan`, `farmer`, `pm-kisan`, `crop` | Agriculture & Farmer Welfare | Ministry of Agriculture & Farmers Welfare | `https://pmkisan.gov.in` |
| `ayushman`, `health`, `pmjay`, `golden card` | Healthcare & Health Insurance | National Health Authority (NHA) | `https://beneficiary.nha.gov.in` |
| `ration`, `pds`, `bpl`, `food` | Food & Civil Supplies | Department of Food and Public Distribution | `https://nfsa.gov.in` |
| `ujjwala`, `gas`, `lpg` | Energy & Welfare Schemes | Ministry of Petroleum & Natural Gas | `https://www.pmuy.gov.in` |

**Purpose:** This step provides the ground-truth anchor for the LLM. It prevents the model from recommending unverified commercial agencies.

---

### Stage 3: Multi-Turn Conversation Memory Retrieval
In civic discussions, citizens rarely formulate standalone queries. They ask follow-up questions like:
- *User:* "How to apply for PM-KISAN?"
- *Follow-up:* "What if my land record is not in my name?"
Without memory, the follow-up question fails completely because "PM-KISAN" is omitted.

GenGov AI implements a **Two-Tier Conversation Memory Architecture**:
1. **Tier 1 (RAM Sliding-Window):** [`sessionTurnsCache`](file:///e:/majorproject/backend/src/controllers/queryController.js#L8-L33) maintains up to 10 dialogue turns per `sessionId`.
2. **Tier 2 (Persistent DB Hydration):** If the server restarts or a logged-in citizen returns from another device, [`getRecentQueryContext`](file:///e:/majorproject/backend/src/services/supabaseService.js) pulls the last 5 turns from Supabase table `queries_new`.

The history is formatted into Google Gemini's native multi-turn format:
```json
[
  { "role": "user", "parts": [{ "text": "How to apply for PM-KISAN?" }] },
  { "role": "model", "parts": [{ "text": "{\"summary\": \"PM-KISAN provides ₹6,000 yearly...\"}" }] },
  { "role": "user", "parts": [{ "text": "What if my land record is not in my name?" }] }
]
```

---

### Stage 4: Grounded Prompt Augmentation & System Engineering
In `buildSystemInstruction(...)`, the system dynamically compiles an authoritative system instruction that injects:
1. **Domain Context:** The recognized civic domain, authority, and official URL.
2. **Citizen Persona:** Respectfully personalized using the citizen's profile name.
3. **Language Requirement:** English, Hindi (Devanagari script), or Kannada (Kannada script).
4. **Anti-Hallucination Guardrails:**
   - Never guarantee approval.
   - Enforce both Online portal workflow and Offline (CSC/Post Office/Kendra) options.
   - Mandate specific statutory document checklists (Identity, Address, Age, Income).
5. **JSON Schema Mandate:** Output MUST conform to the exact JSON contract.

**System Instruction Snippet:**
```text
You are GenGov AI, the authoritative, empathetic, and factual Civic Services Intelligence Assistant for Indian citizens.
Your job is to provide specific, step-by-step guidance on Government Welfare Schemes, Public Projects, and Official Identity/Tax Documents.

STRICT CONSTRAINTS & RULES:
1. Ground your answers strictly in official Indian administrative processes and genuine portals (.gov.in / .nic.in).
2. Never guarantee approval (only designated government authorities decide).
3. Always supply a clear checklist of REQUIRED DOCUMENTS.
4. Detail the STEP-BY-STEP application workflow (online AND offline pathways).
5. Specify standard statutory fees, processing timelines, and official portals.
6. Respond fluently in English.
7. Retain conversation context from previous turns.
8. OUTPUT FORMAT: Return ONLY valid JSON adhering strictly to schema.
```

---

### Stage 5: Live LLM Invocation with Multi-Model Failover
GenGov AI connects directly to the Google Generative Language REST API (`v1beta`).

#### Multi-Model Automatic Failover
To guarantee high availability and prevent failures due to temporary Google cloud load spikes (HTTP 503) or deprecated models (HTTP 404), [`aiService.js`](file:///e:/majorproject/backend/src/services/aiService.js#L177-L227) implements a candidate model cascading loop:

```
[1. Configured Model] ──(fail)──> [2. gemini-3.5-flash-lite] ──(fail)──> [3. gemini-3.5-flash] ──(fail)──> [4. gemini-3.8-flash] ──(fail)──> [5. gemini-flash-latest]
```

#### Generation Configuration
- **Endpoint:** `https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={API_KEY}`
- **Temperature:** `0.25` (Low temperature reduces stochastic variability and ensures factual reproducibility).
- **Response MIME Type:** `application/json` (Forces Gemini's internal decoder to emit syntactically valid JSON tokens).

---

### Stage 6: Output Normalization & JSON Schema Enforcement
When Gemini returns its response, [`aiService.js`](file:///e:/majorproject/backend/src/services/aiService.js#L210-L220) parses and sanitizes the output:
- Strips any accidental markdown wrappers (e.g., ````json ... ````).
- Validates the required properties against the schema contract:
  ```typescript
  interface GroundedCivicResponse {
    domain: string;
    summary: string;
    requiredDocuments: string[];
    applicationSteps: string[];
    officialPortals: Array<{ name: string; url: string }>;
    suggestedFollowUps: string[];
  }
  ```
- Assigns a confidence score (`0.98` for live Gemini answers) and tags the active model used.

---

### Stage 7: Supabase PostgreSQL Persistence (`queries_new`)
The query and its structured resolution are stored in Supabase via REST (`/rest/v1/queries_new`):

```sql
INSERT INTO queries_new (
  user_id,
  query_text,
  language,
  answer,
  confidence,
  domain,
  structured_result,
  status
) VALUES (
  'auth-user-uuid-or-null',
  'How do I update the address on my Aadhaar card?',
  'en',
  'Visit myaadhaar.uidai.gov.in and select Address Update Online...',
  0.98,
  'Aadhaar Services',
  '{ "requiredDocuments": [...], "applicationSteps": [...] }'::jsonb,
  'resolved'
);
```

**Security & Privacy:**
- Supabase Row Level Security (RLS) ensures that logged-in citizens only see their own query history.
- Unauthenticated citizens can still receive live answers without requiring immediate account creation.

---

### Stage 8: Interactive Frontend Presentation
The client receives the JSON payload and updates the React state:
- **Orb & Domain Pill:** Displays the recognized civic domain (e.g., `Aadhaar Services`).
- **Summary Banner:** Clear, plain-language explanation of the legal process.
- **Document Checklist:** Rendered as an interactive card with green verification badges (`<CheckCircle2 />`).
- **Step-by-Step Procedure:** Step cards highlighting both portal clicks and offline alternatives (Aadhaar Seva Kendra, Post Office).
- **Official Portal Link:** One-click verified button opening the `.gov.in` portal in a secure new tab (`target="_blank" rel="noopener noreferrer"`).
- **Contextual Follow-Ups:** Clickable suggestion chips that trigger the next turn while preserving the conversation thread.

---

## 4. In-Depth Concrete Real-World Walkthrough

Here is a full trace of a 2-turn conversation showing the exact data transformations at each layer.

### Turn 1: Primary Query (PAN-Aadhaar Linking)

#### 1. Citizen Input
- **User:** *"I want to link my PAN card with Aadhaar before filing my income tax return. What is the process?"*
- **Language:** English (`'en'`)
- **Session ID:** `sess-demo-771`

#### 2. Preprocessing & Domain Detection
`detectDomainAndEntities()` matches keywords `pan`, `aadhaar`, `income tax`:
- **Domain:** `PAN Card Services`
- **Authority:** `Income Tax Department / NSDL / UTIITSL`
- **Portal:** `https://eportal.incometax.gov.in`

#### 3. Augmented Request Dispatched to Gemini API
```json
{
  "system_instruction": {
    "parts": [{
      "text": "You are GenGov AI, the authoritative Civic Services Intelligence Assistant for Indian citizens. Domain: PAN Card Services. Authority: Income Tax Department / NSDL / UTIITSL. Portal: https://eportal.incometax.gov.in. Language: English. Return strictly valid JSON."
    }]
  },
  "contents": [
    {
      "role": "user",
      "parts": [{ "text": "I want to link my PAN card with Aadhaar before filing my income tax return. What is the process?" }]
    }
  ],
  "generationConfig": {
    "temperature": 0.25,
    "responseMimeType": "application/json"
  }
}
```

#### 4. Live Response from Gemini 3.5 Flash Lite
```json
{
  "domain": "PAN Card Services",
  "summary": "To link your PAN with Aadhaar for filing Income Tax Returns, submit a linking request on the Income Tax e-Filing portal. As per CBDT regulations, linking after June 30, 2023 requires payment of a late fee of ₹1,000 under Challan ITNS 280 (Major Head 0021, Minor Head 500) before the link request can be processed.",
  "requiredDocuments": [
    "Valid 10-digit PAN Card Number",
    "12-digit Aadhaar Card Number",
    "Aadhaar-registered active mobile number for OTP authentication",
    "Bank account / Net Banking / UPI for ₹1,000 e-Pay Tax fee payment"
  ],
  "applicationSteps": [
    "Step 1: Visit the official e-Filing portal at https://eportal.incometax.gov.in and click 'Link Aadhaar' under Quick Links.",
    "Step 2: Enter your PAN and Aadhaar number and click 'Validate'.",
    "Step 3: Pay the applicable ₹1,000 late fee via the 'e-Pay Tax' service under Minor Head 500 (Fee).",
    "Step 4: After payment clearance (usually 4-5 working days), re-visit 'Link Aadhaar' and submit the linking request with Aadhaar OTP verification.",
    "Step 5: Check linking status under 'Link Aadhaar Status' on the same portal."
  ],
  "officialPortals": [
    {
      "name": "Income Tax e-Filing Portal (Link Aadhaar)",
      "url": "https://eportal.incometax.gov.in"
    }
  ],
  "suggestedFollowUps": [
    "How can I check if my PAN and Aadhaar are already linked?",
    "What happens if my name on PAN and Aadhaar do not match?",
    "Who is exempt from mandatory PAN-Aadhaar linking?"
  ]
}
```

---

### Turn 2: Follow-Up Contextual Query (Penalty & Exemption)

Now the citizen clicks the suggestion chip or types:

> **User:** *"Who is exempt from this mandatory rule?"*

Notice that the citizen did **not** mention "PAN" or "Aadhaar". A standalone LLM would be confused.

#### Injected Multi-Turn Context Sent to Gemini
```json
{
  "contents": [
    {
      "role": "user",
      "parts": [{ "text": "I want to link my PAN card with Aadhaar before filing my income tax return. What is the process?" }]
    },
    {
      "role": "model",
      "parts": [{ "text": "{\"domain\": \"PAN Card Services\", \"summary\": \"To link your PAN with Aadhaar... fee of ₹1,000...\"}" }]
    },
    {
      "role": "user",
      "parts": [{ "text": "Who is exempt from this mandatory rule?" }]
    }
  ]
}
```

#### Grounded Contextual Result from Gemini
```json
{
  "domain": "PAN Card Services",
  "summary": "Under Section 139AA of the Income-tax Act, 1961, specific categories of individuals are exempt from mandatory PAN-Aadhaar linking, provided they do not possess an Aadhaar number or enrollment ID.",
  "requiredDocuments": [
    "Proof of Non-Resident status (Passport / Visa / Tax Residency Certificate)",
    "Proof of age (Birth certificate / School leaving certificate for individuals aged 80+)",
    "Domicile certificate (for residents of Assam, Meghalaya, and Jammu & Kashmir)"
  ],
  "applicationSteps": [
    "Step 1: Verify whether you fall into one of the four statutory exemption categories: (a) Residing in Assam, Meghalaya, or Jammu & Kashmir; (b) Non-Resident Indian (NRI) as per Income Tax laws; (c) Super senior citizens aged 80 years or older during the previous year; (d) Not a citizen of India.",
    "Step 2: If eligible for exemption, your PAN will not become inoperative for not being linked.",
    "Step 3: If an exempt person wishes to link voluntarily, they can still do so on the e-Filing portal without penalty."
  ],
  "officialPortals": [
    {
      "name": "Income Tax Department Exemption Guidelines",
      "url": "https://www.incometax.gov.in"
    }
  ],
  "suggestedFollowUps": [
    "How does an NRI file ITR without linking Aadhaar?",
    "What is the consequence if a non-exempt PAN becomes inoperative?"
  ]
}
```

**Result:** The system correctly understood that "this mandatory rule" referred directly to the PAN-Aadhaar linking requirement established in Turn 1.

---

## 5. Multi-Language Processing (Hindi & Kannada Grounding)

India has 22 scheduled languages with diverse scripts. GenGov AI natively supports English, Hindi (हिन्दी), and Kannada (ಕನ್ನಡ).

### How Multi-Language Grounding Works
1. When the citizen toggles the language dropdown on the Home page, the frontend sets `language = 'hi'` or `'kn'`.
2. `buildSystemInstruction()` injects a language constraint:
   - For `'hi'`: *"Respond fluently in Hindi. Write naturally in Devanagari script."*
   - For `'kn'`: *"Respond fluently in Kannada. Write naturally in Kannada script."*
3. The LLM translates administrative terms into their authentic Indian public sector equivalents (e.g., *Proof of Address* becomes *निवास प्रमाण पत्र* in Hindi and *ವಿಳಾಸ ಪುರಾವೆ* in Kannada).

### Example: Hindi Query Execution
- **Input:** *"नया पासपोर्ट बनवाने के लिए कौन से दस्तावेज लगेंगे?"*
- **Gemini Output:**
  ```json
  {
    "domain": "Passport Seva",
    "summary": "नया (Fresh) सामान्य पासपोर्ट बनवाने के लिए आपको पासपोर्ट सेवा पोर्टल (passportindia.gov.in) पर ऑनलाइन आवेदन कर नजदीकी पासपोर्ट सेवा केंद्र (PSK) या पोस्ट ऑफिस पासपोर्ट सेवा केंद्र (POPSK) का अपॉइंटमेंट लेना होगा।",
    "requiredDocuments": [
      "निवास प्रमाण (Proof of Address): आधार कार्ड / बिजली बिल / पानी बिल / बैंक पासबुक",
      "जन्म तिथि प्रमाण (Proof of Date of Birth): जन्म प्रमाण पत्र / 10वीं कक्षा का सर्टिफिकेट / आधार कार्ड",
      "गैर-ईसीआर प्रमाण (Non-ECR Category): 10वीं पास मार्कशीट / डिग्री प्रमाण पत्र"
    ],
    "applicationSteps": [
      "चरण 1: passportindia.gov.in पर यूजर रजिस्टर करें।",
      "चरण 2: 'Apply for Fresh Passport' पर क्लिक कर फॉर्म भरें।",
      "चरण 3: ₹1,500 की सरकारी फीस का ऑनलाइन भुगतान करें और PSK/POPSK अपॉइंटमेंट बुक करें।",
      "चरण 4: निर्धारित तिथि पर मूल दस्तावेजों (Original Documents) के साथ उपस्थित हों।",
      "चरण 5: पुलिस सत्यापन (Police Verification) पूरा होने के बाद पासपोर्ट स्पीड पोस्ट से घर भेजा जाएगा।"
    ],
    "officialPortals": [
      {
        "name": "पासपोर्ट सेवा आधिकारिक पोर्टल (MEA)",
        "url": "https://www.passportindia.gov.in"
      }
    ],
    "suggestedFollowUps": [
      "तत्काल पासपोर्ट के लिए अतिरिक्त दस्तावेज क्या हैं?",
      "पासपोर्ट पुलिस वेरिफिकेशन की प्रक्रिया क्या है?"
    ]
  }
  ```

---

## 6. Document Intelligence & Verification Integration

In addition to text queries, GenGov AI includes a **Document Intelligence Controller** ([`backend/src/controllers/documentController.js`](file:///e:/majorproject/backend/src/controllers/documentController.js)).

### Document Upload & Verification Flow
1. **File Upload:** The citizen attaches an identity document or PDF (Aadhaar, PAN, Form 16, Passport) via `multer` in-memory storage (up to 10MB).
2. **Metadata & Pattern Recognition:** The controller inspects the filename, extension, and textual context to identify document classification.
3. **Verification Guidance Checklist:** Returns document-specific compliance recommendations:
   - *Aadhaar:* Registered mobile number verification for OTP-based e-KYC; masked VID guidelines.
   - *PAN Card:* Mandatory PAN-Aadhaar linking check; spelling reconciliation.
   - *Form 16 / Tax Docs:* Reconciliation of Part A (TDS summary) and Part B with Form 26AS on TRACES.
   - *Passport:* Validity checks (>6 months validity for international transit), ECR vs. Non-ECR status.

---

## 7. Error Handling, Fallback, and Anti-Hallucination Guardrails

| Potential Failure Mode | Guardrail / Mitigation in GenGov AI |
| :--- | :--- |
| **Missing API Key** | `aiService.js` detects missing `GEMINI_API_KEY` before network calls and outputs clear setup instructions pointing to Google AI Studio. |
| **Model 404 Deprecation** | The candidate fallback loop (`gemini-3.5-flash-lite` -> `gemini-3.5-flash` -> `gemini-3.8-flash`) automatically moves to the next model without crashing. |
| **Google Cloud 503 Spikes** | The failover loop retries with subsequent models in milliseconds. |
| **Hallucinated URLs** | System instructions enforce official `.gov.in` and `.nic.in` domains pre-mapped by the domain engine. |
| **Corrupted JSON Response** | The JSON parsing logic strips markdown fences and verifies all required schema fields before sending response to frontend. |
| **Supabase DB Latency** | If the PostgreSQL insert fails or table is being migrated, `supabaseService.js` returns a local memory object so citizen query is never interrupted. |

---

## 8. Summary of Key Files & Responsibilities

| File Path | Component | Primary Responsibility |
| :--- | :--- | :--- |
| [`backend/src/services/aiService.js`](file:///e:/majorproject/backend/src/services/aiService.js) | AI Engine | Domain detection, system prompt compilation, Gemini REST API calls, candidate model failover, and JSON parsing. |
| [`backend/src/controllers/queryController.js`](file:///e:/majorproject/backend/src/controllers/queryController.js) | Query Orchestrator | Request validation, session history sliding-window cache (`sessionTurnsCache`), Supabase query persistence. |
| [`backend/src/services/supabaseService.js`](file:///e:/majorproject/backend/src/services/supabaseService.js) | Database Service | REST operations with Supabase PostgreSQL (`queries_new`), context retrieval, and error resilience. |
| [`backend/src/controllers/documentController.js`](file:///e:/majorproject/backend/src/controllers/documentController.js) | Doc Intelligence | Multer file upload, document classification (Aadhaar/PAN/Form 16/Passport), and verification tips. |
| [`frontend/src/main.jsx`](file:///e:/majorproject/frontend/src/main.jsx) | React Home View | Citizen Ask Panel, multi-turn UI, language toggle, dark mode toggle, and structured response rendering. |
| [`frontend/src/style.css`](file:///e:/majorproject/frontend/src/style.css) | Design System | Responsive layout, theme styles (`.theme-night`), document checklist badges, and action buttons. |
| [`config/supabase-schema.sql`](file:///e:/majorproject/config/supabase-schema.sql) | Database Schema | PostgreSQL DDL for `users_new` and `queries_new` tables with RLS security policies and performance indexes. |

---

*Authored for the GenGov AI Project. All civic processes referenced follow official Government of India administrative regulations.*

