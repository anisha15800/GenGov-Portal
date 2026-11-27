# GenGov AI — Technical Explanation & Architecture Documentation

This directory contains the detailed documentation explaining the internal workings of the Large Language Model (LLM) integration, prompt engineering, multi-turn conversation memory, and answer retrieval pipeline in **GenGov AI**.

## Documents in this Directory

- **[LLM Architecture & Answer Retrieval System](./llm_and_answer_retrieval.md)**  
  *Complete, comprehensive guide detailing:*
  1. The 8-stage answer retrieval pipeline.
  2. Domain and entity extraction for Indian government schemes and identity documents (Aadhaar, PAN, ITR, Passport, PM-KISAN, Ayushman Bharat).
  3. Multi-turn conversation context retention (session cache and Supabase hydration).
  4. Prompt augmentation and grounded system instruction engineering.
  5. Live Google Gemini API integration with automatic multi-model failover (`gemini-3.5-flash-lite`, `gemini-3.5-flash`, `gemini-3.8-flash`, etc.).
  6. Strict JSON schema enforcement and response normalization.
  7. End-to-end multi-turn concrete walkthrough with real request/response payloads.
  8. Multi-language processing (English, Hindi, Kannada) and document verification workflows.

