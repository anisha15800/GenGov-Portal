import 'dotenv/config';
import { saveQueryRecord } from './services/supabaseService.js';

console.log('Seeding sample civic queries into Supabase queries_new table...');

const samples = [
  {
    userId: null,
    queryText: 'How to update address in Aadhaar card?',
    language: 'en',
    domain: 'Aadhaar Services',
    answer: 'Visit myaadhaar.uidai.gov.in and select Address Update Online. You need valid Proof of Address (Electricity bill, Bank passbook) and mobile OTP verification.',
    confidence: 0.98,
    structuredResult: {
      domain: 'Aadhaar Services',
      summary: 'Address update can be done online on myaadhaar.uidai.gov.in with valid address proof and Aadhaar OTP.',
      requiredDocuments: ['Valid Proof of Address (PoA)', 'Registered Mobile for OTP'],
      applicationSteps: ['Login to myAadhaar', 'Select Address Update', 'Upload Proof', 'Pay ₹50 fee'],
    },
  },
  {
    userId: null,
    queryText: 'How to link PAN with Aadhaar?',
    language: 'en',
    domain: 'PAN Card Services',
    answer: 'Go to incometax.gov.in -> Link Aadhaar. Pay the ₹1,000 late fee challan and authenticate via Aadhaar OTP.',
    confidence: 0.99,
    structuredResult: {
      domain: 'PAN Card Services',
      summary: 'Linking PAN with Aadhaar is mandatory under Section 139AA on the Income Tax e-filing portal.',
      requiredDocuments: ['PAN Number', 'Aadhaar Number'],
      applicationSteps: ['Visit incometax.gov.in', 'Click Link Aadhaar', 'Pay fee', 'Verify OTP'],
    },
  },
];

for (const s of samples) {
  await saveQueryRecord(s);
}

console.log('Sample civic queries seeded successfully.');
