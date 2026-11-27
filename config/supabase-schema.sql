-- ========================================================
-- GenGov AI - Supabase Database Schema (Complete V2)
-- Tables: users_new, queries_new
-- Database: Supabase PostgreSQL (Single DB Architecture)
-- ========================================================

-- Enable UUID extension if not enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- --------------------------------------------------------
-- 1. Table: users_new (User Profile Records)
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.users_new (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  role TEXT DEFAULT 'citizen',
  state TEXT DEFAULT 'Karnataka',
  occupation TEXT DEFAULT 'Farmer',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW())
);

-- In case table already exists without state/occupation columns:
ALTER TABLE public.users_new ADD COLUMN IF NOT EXISTS state TEXT DEFAULT 'Karnataka';
ALTER TABLE public.users_new ADD COLUMN IF NOT EXISTS occupation TEXT DEFAULT 'Farmer';

ALTER TABLE public.users_new ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own profile" ON public.users_new;
CREATE POLICY "Users can view own profile" 
  ON public.users_new FOR SELECT 
  USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users can update own profile" ON public.users_new;
CREATE POLICY "Users can update own profile" 
  ON public.users_new FOR UPDATE 
  USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users can insert own profile" ON public.users_new;
CREATE POLICY "Users can insert own profile" 
  ON public.users_new FOR INSERT 
  WITH CHECK (auth.uid() = id);

-- Automatic Trigger to populate users_new upon auth.users signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users_new (id, name, email, role, state, occupation)
  VALUES (
    NEW.id,
    COALESCE(
      NEW.raw_user_meta_data->>'name',
      NEW.raw_user_meta_data->>'display_name',
      split_part(NEW.email, '@', 1)
    ),
    NEW.email,
    COALESCE(NEW.raw_app_meta_data->>'role', 'citizen'),
    COALESCE(NEW.raw_user_meta_data->>'state', 'Karnataka'),
    COALESCE(NEW.raw_user_meta_data->>'occupation', 'Farmer')
  )
  ON CONFLICT (id) DO UPDATE
  SET 
    name = EXCLUDED.name,
    email = EXCLUDED.email,
    state = COALESCE(EXCLUDED.state, public.users_new.state, 'Karnataka'),
    occupation = COALESCE(EXCLUDED.occupation, public.users_new.occupation, 'Farmer'),
    updated_at = TIMEZONE('utc'::text, NOW());
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- --------------------------------------------------------
-- 2. Table: queries_new (Citizen Queries & AI Resolution)
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.queries_new (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  query_text TEXT NOT NULL,
  language TEXT DEFAULT 'en',
  answer TEXT,
  confidence NUMERIC DEFAULT 0.95,
  domain TEXT DEFAULT 'General',
  structured_result JSONB DEFAULT '{}'::jsonb,
  status TEXT DEFAULT 'resolved',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW())
);

ALTER TABLE public.queries_new ENABLE ROW LEVEL SECURITY;

-- Allow users to view their own queries (or allow all if anonymous)
DROP POLICY IF EXISTS "Users can view own queries" ON public.queries_new;
CREATE POLICY "Users can view own queries"
  ON public.queries_new FOR SELECT
  USING (auth.uid() = user_id OR user_id IS NULL);

-- Allow users to insert their queries
DROP POLICY IF EXISTS "Users can insert own queries" ON public.queries_new;
CREATE POLICY "Users can insert own queries"
  ON public.queries_new FOR INSERT
  WITH CHECK (auth.uid() = user_id OR user_id IS NULL);

-- Index for fast user query retrieval sorted by timestamp
CREATE INDEX IF NOT EXISTS idx_queries_new_user_created 
  ON public.queries_new (user_id, created_at DESC);

-- --------------------------------------------------------
-- 3. Table: schemes_new (Version 4 Central & State Welfare Schemes)
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.schemes_new (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  level TEXT NOT NULL DEFAULT 'Central', -- 'Central' or 'State'
  state TEXT DEFAULT 'All India',         -- 'All India' or 'Karnataka', 'Maharashtra', etc.
  occupation TEXT NOT NULL,              -- 'Student', 'Farmer', 'Senior Citizen', 'Women', 'Widow', 'Business Man', 'Entrepreneur'
  category TEXT NOT NULL,                -- 'Education', 'Agriculture', 'Healthcare', 'Social Welfare', 'Financial Support', 'MSME / Business'
  match_percentage INT DEFAULT 90,
  summary TEXT NOT NULL,
  eligibility_criteria TEXT[] DEFAULT '{}',
  benefits TEXT[] DEFAULT '{}',
  required_documents TEXT[] DEFAULT '{}',
  application_steps TEXT[] DEFAULT '{}',
  portal_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW())
);

ALTER TABLE public.schemes_new ENABLE ROW LEVEL SECURITY;

-- Allow public read access to government welfare schemes
DROP POLICY IF EXISTS "Public can view schemes" ON public.schemes_new;
CREATE POLICY "Public can view schemes"
  ON public.schemes_new FOR SELECT
  USING (true);

CREATE INDEX IF NOT EXISTS idx_schemes_state_occ
  ON public.schemes_new (state, occupation);

-- --------------------------------------------------------
-- 4. Seed Data: Central & State Schemes Across Occupations
-- --------------------------------------------------------
INSERT INTO public.schemes_new (id, title, level, state, occupation, category, match_percentage, summary, eligibility_criteria, benefits, required_documents, application_steps, portal_url)
VALUES
-- FARMER (Central)
('pm-kisan', 'PM-KISAN Samman Nidhi', 'Central', 'All India', 'Farmer', 'Agriculture', 96,
 '₹6,000 annual direct income support credited in 3 equal installments of ₹2,000 to landholding farmer families.',
 ARRAY['Small and marginal farmer families with cultivable landholding', 'Land ownership records in state revenue database', 'Aadhaar linked to active bank account', 'Excludes institutional landholders and income tax payees'],
 ARRAY['₹6,000 direct bank transfer annually (₹2,000 every 4 months)', 'Guaranteed baseline liquidity for seeds and fertilizers', 'DBT direct to bank account without middlemen'],
 ARRAY['Aadhaar Card', 'Land Ownership Records (Pahani / RTC / Khasra / RoR)', 'Active Bank Account Passbook with Aadhaar seeding', 'Valid Mobile Number'],
 ARRAY['Visit official portal pmkisan.gov.in', 'Click on "New Farmer Registration"', 'Enter Aadhaar number and select your State and District', 'Upload land title details and submit', 'Complete eKYC via OTP or CSC biometric scan'],
 'https://pmkisan.gov.in'),

('pm-fasal-bima', 'Pradhan Mantri Fasal Bima Yojana (PMFBY)', 'Central', 'All India', 'Farmer', 'Agriculture', 93,
 'Comprehensive crop insurance covering yield loss due to non-preventable natural risks from pre-sowing to post-harvest.',
 ARRAY['All farmers growing notified crops in notified areas (loanee & non-loanee)', 'Sharecroppers and tenant farmers eligible with tenancy proof'],
 ARRAY['Low premium rate (2% Kharif, 1.5% Rabi, 5% commercial/horticultural crops)', 'Remaining premium heavily subsidized by Central & State governments', 'Coverage for localized calamities, drought, flood, and post-harvest losses'],
 ARRAY['Aadhaar Card', 'Land Possession Certificate / Sowing Certificate', 'Bank Passbook copy', 'Crop Sowing Declaration'],
 ARRAY['Visit pmfby.gov.in or contact your primary agricultural credit society (PACS) / bank', 'Register crop details within deadline', 'Pay nominal farmer premium share', 'Claim processed directly to bank upon crop loss assessment'],
 'https://pmfby.gov.in'),

-- FARMER (State: Karnataka)
('ka-raitha-vidya', 'Karnataka Raitha Vidya Nidhi Scholarship', 'State', 'Karnataka', 'Farmer', 'Agriculture & Education', 95,
 'Annual financial scholarship for the children of farmers in Karnataka to pursue higher education.',
 ARRAY['Children of farmers holding land in Karnataka (registered in e-Sahamathi/FRUITS portal)', 'Enrolled in post-matric / degree / professional courses in recognized institutions'],
 ARRAY['₹2,500 to ₹11,000 annual scholarship based on course level', 'Empowers farm families to fund higher professional and technical degrees'],
 ARRAY['Aadhaar Card of student and parent farmer', 'Karnataka FRUITS Farmer ID (FID)', 'College Admission Fee Receipt / Bonafide Certificate', 'Bank Account details (Aadhaar seeded)'],
 ARRAY['Log in to Karnataka State Scholarship Portal (SSP) at ssp.postmatric.karnataka.gov.in', 'Provide parent FID from Karnataka FRUITS database', 'Verify college registration and course info', 'Submit online for instant DBT verification'],
 'https://fruits.karnataka.gov.in'),

-- FARMER (State: Maharashtra)
('mh-namo-shetkari', 'Namo Shetkari Mahasanman Nidhi Yojana', 'State', 'Maharashtra', 'Farmer', 'Agriculture', 96,
 'Maharashtra state government scheme providing an additional ₹6,000 annually to farmers on top of the PM-KISAN scheme.',
 ARRAY['Registered beneficiaries of PM-KISAN residing and farming in Maharashtra', 'Land records verified on Bhulekh Maharashtra portal'],
 ARRAY['Additional ₹6,000/year from Maharashtra State Government (Total ₹12,000/year combined with PM-KISAN)', 'Direct DBT transfer into farmer bank accounts in 3 installments'],
 ARRAY['PM-KISAN Registration ID', 'Aadhaar Card', 'Maharashtra 7/12 extract / 8A extract', 'Bank Passbook'],
 ARRAY['Automatic enrollment for verified PM-KISAN beneficiaries in Maharashtra', 'Verify status on mahadbt.maharashtra.gov.in or pmkisan.gov.in', 'Ensure e-KYC and NPCI Aadhaar bank mapping is active'],
 'https://mahadbt.maharashtra.gov.in'),

-- STUDENT (Central)
('central-nsp', 'National Scholarship Portal (NSP Post-Matric & Merit)', 'Central', 'All India', 'Student', 'Education', 97,
 'Unified scholarship gateway for Pre-Matric, Post-Matric, and Higher Education scholarships funded by Central Ministries.',
 ARRAY['Students enrolled in class 11 to Ph.D. in recognized schools, colleges, or universities', 'Annual family income below ₹2.5 Lakhs (varies by scheme)', 'Minimum 50% marks in previous examination'],
 ARRAY['Full course fee reimbursement plus monthly maintenance allowance up to ₹20,000/year', 'Central sector top-class education scholarships for premier institutes'],
 ARRAY['Aadhaar Card', 'Previous Year Marksheet', 'Income Certificate issued by competent revenue authority', 'Caste/Community Certificate (if applicable)', 'Bank Account Passbook in student name'],
 ARRAY['Visit scholarships.gov.in', 'Register under One-Time Registration (OTR)', 'Choose matching Central Sector Scheme', 'Upload documents and submit for Institute verification'],
 'https://scholarships.gov.in'),

('pm-yasasvi', 'PM-YASASVI Scholarship Scheme', 'Central', 'All India', 'Student', 'Education', 91,
 'Merit-cum-means scholarship for OBC, EBC, and DNT students studying in Class 9 to Class 12 in designated top-class schools.',
 ARRAY['Students belonging to OBC, EBC, or Nomadic/Semi-Nomadic tribes (DNT)', 'Annual family income not exceeding ₹2.5 Lakh', 'Studying in identified Top Schools'],
 ARRAY['₹75,000 per annum for Class 9 & 10 students', '₹1,25,000 per annum for Class 11 & 12 students covering school fees and hostel expenses'],
 ARRAY['Aadhaar Card', 'OBC/EBC/DNT Category Certificate', 'Income Certificate', 'Class 8 or 10 passing marksheet'],
 ARRAY['Apply on the National Scholarship Portal (NSP) under Ministry of Social Justice', 'Verify school enrollment code', 'Submit application for district nodal approval'],
 'https://yet.nta.ac.in'),

-- STUDENT (State: Karnataka)
('ka-ssp-scholarship', 'Karnataka SSP Post-Matric Scholarship', 'State', 'Karnataka', 'Student', 'Education', 95,
 'Single-window electronic scholarship platform for all post-matric students of Karnataka across SC, ST, OBC, and Minorities.',
 ARRAY['Domicile of Karnataka State', 'Enrolled in PUC, Diploma, Degree, Engineering, Medical, or Post-Graduate courses in Karnataka', 'Family income ceiling as per department criteria'],
 ARRAY['Tuition fee reimbursement directly to educational institution', 'Monthly maintenance stipend credited to student bank account', 'Hostel fee assistance'],
 ARRAY['Aadhaar Card', 'Karnataka RD Number for Caste and Income Certificate', 'College Registration Number (USN / Reg No)', 'SSLC / 10th Marks Card Registration Number', 'Ration Card Number'],
 ARRAY['Visit ssp.postmatric.karnataka.gov.in', 'Create Citizen account using Aadhaar authentication', 'Enter college, course, and hostel details with RD numbers', 'E-attest required certificates through E-Attestation portal and submit'],
 'https://ssp.postmatric.karnataka.gov.in'),

('ka-yuva-nidhi', 'Karnataka Yuva Nidhi Scheme', 'State', 'Karnataka', 'Student', 'Education & Employment', 94,
 'Unemployment assistance for Karnataka degree and diploma holders who graduated in 2023 or later and remain job-seeking.',
 ARRAY['Karnataka domicile graduates or diploma holders who passed in 2023 or subsequent years', 'Unemployed for at least 6 months after passing', 'Not enrolled in higher studies or receiving apprentice stipends'],
 ARRAY['₹3,000 per month for Degree holders for up to 2 years', '₹1,500 per month for Diploma holders for up to 2 years', 'Skill development training support'],
 ARRAY['Degree / Diploma Certificate and Marksheets', 'Karnataka Domicile Proof / 7 years study certificate', 'Aadhaar Card', 'Bank account linked to Aadhaar (NPCI mapped)'],
 ARRAY['Visit Seva Sindhu portal (sevasindhuservices.karnataka.gov.in)', 'Select Yuva Nidhi application under Guarantee Schemes', 'Enter degree registration number to auto-verify results', 'Submit Aadhaar OTP declaration'],
 'https://sevasindhuservices.karnataka.gov.in'),

-- STUDENT (State: Maharashtra)
('mh-mahadbt-edu', 'MahaDBT Post-Matric Scholarship', 'State', 'Maharashtra', 'Student', 'Education', 94,
 'Maharashtra Government scholarship covering tuition fees and exam fees for college and university students.',
 ARRAY['Domicile of Maharashtra', 'Enrolled in recognized diploma, degree, or postgraduate course', 'Category and income eligibility as per Social Justice and Tribal Welfare Dept'],
 ARRAY['50% to 100% tuition and examination fee waiver', 'Hostel maintenance allowance up to ₹1,200/month'],
 ARRAY['Domicile Certificate of Maharashtra', 'Income Certificate issued by Tahsildar', 'Caste and Validity Certificate', 'Previous Year Marksheet', 'College Bonafide'],
 ARRAY['Visit mahadbt.maharashtra.gov.in', 'Register and complete applicant profile with Aadhaar', 'Select applicable welfare department and course', 'Submit online application for college scrutiny'],
 'https://mahadbt.maharashtra.gov.in'),

-- WOMEN (Central)
('pm-ujjwala', 'Pradhan Mantri Ujjwala 2.0 Yojana', 'Central', 'All India', 'Women', 'Social Welfare', 95,
 'Deposit-free LPG cylinder connection with first refill and stove provided free of cost to adult women from poor households.',
 ARRAY['Adult woman (18+ years) from economically disadvantaged household', 'No existing LPG connection in the household', 'Eligible categories: SC/ST, PMAY, Antyodaya Anna Yojana (AAY), or poor household declaration'],
 ARRAY['Deposit-free new LPG gas connection', 'First refill and hotplate (stove) provided 100% free', 'Subsidy of ₹300 per 14.2kg cylinder directly in bank account'],
 ARRAY['Aadhaar Card of the woman applicant and adult family members', 'Ration Card supporting family composition', 'Bank Passbook copy with Aadhaar link', 'Proof of Address'],
 ARRAY['Apply online at pmuy.gov.in or visit local Indane, Bharatgas, or HP Gas distributor', 'Fill Ujjwala 2.0 application form', 'Distributor verifies ration card and installs connection within 7 days'],
 'https://pmuy.gov.in'),

('pm-mahila-samman', 'Mahila Samman Savings Certificate (MSSC)', 'Central', 'All India', 'Women', 'Financial Support', 92,
 'Government-backed high-yield savings certificate exclusively for women and girl children offering 7.5% fixed interest.',
 ARRAY['Any woman for herself, or a guardian on behalf of a minor girl', 'Resident of India'],
 ARRAY['Attractive fixed interest rate of 7.5% per annum compounded quarterly', '2-year tenure with partial withdrawal facility up to 40% after 1 year', 'Sovereign Government of India safety guarantee'],
 ARRAY['Aadhaar Card', 'PAN Card', 'Passport size photographs', 'Account Opening Form (from Post Office or authorized bank)'],
 ARRAY['Visit nearest India Post office or authorized public sector bank', 'Submit MSSC application form with deposit amount (₹1,000 to ₹2 Lakh)', 'Receive official Certificate of Investment'],
 'https://www.indiapost.gov.in'),

-- WOMEN (State: Karnataka)
('ka-gruha-lakshmi', 'Karnataka Gruha Lakshmi Scheme', 'State', 'Karnataka', 'Women', 'Women Empowerment', 97,
 'Monthly financial assistance of ₹2,000 to the woman head of household in Karnataka to enhance economic autonomy.',
 ARRAY['Woman identified as head of household in BPL / APL / Antyodaya ration cards of Karnataka', 'Neither applicant nor her husband must be paying income tax or GST'],
 ARRAY['₹2,000 credited directly into the woman head’s bank account every month', 'Direct Benefit Transfer (DBT) with lifetime tracking'],
 ARRAY['Aadhaar Card of the woman head and husband', 'Karnataka Ration Card Number (Food & Civil Supplies)', 'Aadhaar-seeded Bank Account Passbook'],
 ARRAY['Visit Seva Sindhu / Karnataka-One / Grama-One center or submit via Seva Sindhu portal', 'Enter Ration Card number; family head is auto-populated', 'Authenticate with Aadhaar OTP and link active bank account'],
 'https://sevasindhugs.karnataka.gov.in'),

-- WOMEN (State: Maharashtra)
('mh-ladki-bahin', 'Majhi Ladki Bahin Yojana (Maharashtra)', 'State', 'Maharashtra', 'Women', 'Women Empowerment', 96,
 'Maharashtra State Government cash transfer providing ₹1,500 every month to eligible women aged 21 to 65 years.',
 ARRAY['Resident woman of Maharashtra aged 21 to 65 years', 'Annual family income not exceeding ₹2.5 Lakhs (or holding yellow/orange ration card)', 'Applicant must have an individual Aadhaar-linked bank account'],
 ARRAY['₹1,500 per month direct cash assistance to the woman beneficiary', 'Enhanced financial independence and nutritional support'],
 ARRAY['Aadhaar Card', 'Maharashtra Domicile Certificate or Ration Card issued before 15 years', 'Income Certificate (exempted for Yellow/Orange ration card holders)', 'Bank Passbook copy'],
 ARRAY['Apply on the Nari Shakti Doot App or official portal ladkibahin.maharashtra.gov.in', 'Upload Aadhaar and Ration Card documents', 'Select your Gram Panchayat or Ward for verification'],
 'https://ladkibahin.maharashtra.gov.in'),

-- WIDOW (Central)
('central-ignwps', 'Indira Gandhi National Widow Pension Scheme (IGNWPS)', 'Central', 'All India', 'Widow', 'Social Welfare', 96,
 'Central welfare pension providing monthly financial support to destitute widows living below the poverty line.',
 ARRAY['Widow aged 40 to 79 years', 'Belonging to a household living Below the Poverty Line (BPL) according to criteria prescribed by Govt of India'],
 ARRAY['Monthly pension credited directly via DBT', 'Automatic transition to Senior Citizen Pension upon reaching age 80 with enhanced benefit'],
 ARRAY['Death Certificate of husband', 'Aadhaar Card', 'BPL Ration Card / Income Certificate', 'Bank Account Passbook (Aadhaar linked)', 'Age Proof'],
 ARRAY['Submit application through local Social Welfare Office, Municipal Corporation, or State e-District portal', 'Verification by Revenue Officer / Tehsildar', 'Pension sanction order issued and DBT activated'],
 'https://nsap.nic.in'),

-- WIDOW (State: Uttar Pradesh)
('up-widow-pension', 'UP Nirashrit Mahila Pension Yojana (Widow Pension)', 'State', 'Uttar Pradesh', 'Widow', 'Social Welfare', 97,
 'Uttar Pradesh State Government financial assistance of ₹1,000 per month for destitute widows.',
 ARRAY['Destitute widow permanently residing in Uttar Pradesh', 'Age 18 years or above', 'Annual household income from all sources not exceeding ₹2 Lakhs in urban or rural areas', 'Not receiving any other state or central pension'],
 ARRAY['₹1,000 per month (₹3,000 quarterly) transferred directly to beneficiary bank account', 'Financial security and dignity for surviving dependents'],
 ARRAY['Death Certificate of deceased husband', 'Aadhaar Card', 'Income Certificate certified by Tehsildar', 'Bank Passbook with IFSC', 'Passport size photograph'],
 ARRAY['Apply online on UP Social Welfare Portal sspy-up.gov.in', 'Select "Nirashrit Mahila Pension" and fill registration form', 'Upload documents and submit for BDO / SDM verification', 'Track status online with Application ID'],
 'https://sspy-up.gov.in'),

-- WIDOW (State: Maharashtra)
('mh-sanjay-gandhi-widow', 'Sanjay Gandhi Niradhar Anudan Yojana', 'State', 'Maharashtra', 'Widow', 'Social Welfare', 95,
 'Maharashtra state pension of ₹1,500 per month for destitute widows, orphans, and persons with severe disabilities.',
 ARRAY['Destitute widow residing in Maharashtra for at least 15 years', 'Family income below ₹21,000 to ₹50,000 per annum', 'Age below 65 years (post 65 covered under Old Age Pension)'],
 ARRAY['₹1,500 per month for single beneficiary, or up to ₹2,000/month if having two or more minor children', 'Free healthcare benefits at district civil hospitals'],
 ARRAY['Husband Death Certificate', '15-Year Maharashtra Domicile / Residence Proof', 'Income Certificate issued by Tehsildar', 'Aadhaar Card', 'Bank Account details'],
 ARRAY['Obtain application form from Tahsil Office or apply on Aaple Sarkar portal aaplesarkar.mahaonline.gov.in', 'Attach required affidavits and certificates', 'Sanctioned by local Sanjay Gandhi Niradhar Committee'],
 'https://aaplesarkar.mahaonline.gov.in'),

-- SENIOR CITIZEN (Central)
('central-ignoa-pension', 'Indira Gandhi National Old Age Pension Scheme (IGNOAPS)', 'Central', 'All India', 'Senior Citizen', 'Social Welfare', 95,
 'National social assistance pension providing monthly financial support to senior citizens from BPL families.',
 ARRAY['Citizen aged 60 years or above', 'Belonging to a household living Below the Poverty Line (BPL) as per central/state guidelines'],
 ARRAY['Monthly pension credited through DBT direct to bank or post office account', 'Higher rate for super-seniors aged 80+ years', 'Co-funded by Central and State Governments'],
 ARRAY['Aadhaar Card', 'Age Proof (Birth certificate, Voter ID, or School certificate)', 'BPL Ration Card', 'Bank Account Passbook'],
 ARRAY['Apply online via National Social Assistance Programme (nsap.nic.in) or state social welfare department', 'Local revenue inspector conducts field verification', 'Approval by Sub-Divisional Officer'],
 'https://nsap.nic.in'),

('central-ayushman-70plus', 'Ayushman Bharat Senior Citizens (70+) Free Healthcare', 'Central', 'All India', 'Senior Citizen', 'Healthcare', 98,
 'Universal ₹5 Lakh free cashless hospital treatment cover for all Indian senior citizens aged 70 and above, regardless of income.',
 ARRAY['Any citizen of India who has completed 70 years of age (based on Aadhaar)', 'No income, economic, or category restrictions', 'Valid for all senior citizens across India'],
 ARRAY['₹5 Lakh per year shared/exclusive cashless hospitalization cover', 'Access to 29,000+ empaneled government and private hospitals across India', 'Coverage for pre-existing diseases from day one'],
 ARRAY['Aadhaar Card (with correct Date of Birth)', 'Active mobile number linked to Aadhaar for OTP verification'],
 ARRAY['Download the Ayushman App from Google Play Store or visit beneficiary.nha.gov.in', 'Select "Senior Citizen 70+" category and enter Aadhaar number', 'Authenticate via Aadhaar e-KYC', 'Download instant Ayushman Vaya Vandana card with unique 70+ green border'],
 'https://beneficiary.nha.gov.in'),

-- SENIOR CITIZEN (State: Karnataka)
('ka-sandhya-suraksha', 'Karnataka Sandhya Suraksha Yojana', 'State', 'Karnataka', 'Senior Citizen', 'Social Welfare', 96,
 'Karnataka State old-age financial support scheme providing ₹1,200 per month for destitute senior citizens.',
 ARRAY['Permanent resident of Karnataka aged 65 years or older', 'Combined annual income of beneficiary and spouse not exceeding ₹20,000', 'Bank deposit does not exceed ₹10,000'],
 ARRAY['₹1,200 monthly pension transferred directly via Direct Benefit Transfer', 'Concessional bus pass on KSRTC and BMTC buses', 'Free medical treatment at government general hospitals'],
 ARRAY['Aadhaar Card', 'Age Certificate issued by government medical officer or Voter ID', 'Income Certificate issued by Revenue Authority', 'Bank Account Passbook'],
 ARRAY['Apply through Seva Sindhu / Nada Kacheri portal (nadakacheri.karnataka.gov.in)', 'Select Sandhya Suraksha Yojana under Social Security pensions', 'Submit application with village accountant verification'],
 'https://nadakacheri.karnataka.gov.in'),

-- BUSINESS MAN (Central)
('central-pm-mudra', 'Pradhan Mantri MUDRA Yojana (PMMY)', 'Central', 'All India', 'Business Man', 'Financial Support', 97,
 'Collateral-free business loans up to ₹20 Lakhs for micro and small enterprises, traders, retailers, and service units.',
 ARRAY['Non-corporate, non-farm small/micro enterprises engaged in manufacturing, trading, or services', 'New or existing businesses seeking working capital or equipment expansion'],
 ARRAY['Shishu: Loans up to ₹50,000 for early-stage setups', 'Kishore: Loans from ₹50,000 to ₹5 Lakhs', 'Tarun: Loans from ₹5 Lakhs to ₹10-20 Lakhs', 'Zero collateral or third-party guarantee required'],
 ARRAY['Aadhaar Card & PAN Card of business owner', 'Business Proof (Udyam Registration, Trade License, GSTIN)', 'Last 6 months Bank Account Statement', 'Project report / quotation for machinery'],
 ARRAY['Visit any commercial bank, RRB, MFI or apply online at udyamimitra.in', 'Fill MUDRA loan application form with category (Shishu/Kishore/Tarun)', 'Submit business plan and bank sanction within 14 days'],
 'https://www.mudra.org.in'),

('central-pm-svanidhi', 'PM SVANidhi Scheme (Street Vendors & Retailers)', 'Central', 'All India', 'Business Man', 'Financial Support', 94,
 'Affordable working capital collateral-free credit for urban street vendors, shopkeepers, and micro-business owners.',
 ARRAY['Street vendors and micro-retailers in urban and peri-urban areas', 'Possessing Certificate of Vending / ID card issued by Urban Local Bodies (ULBs)'],
 ARRAY['First tranche: ₹10,000 interest-subsidized loan', 'Second tranche: ₹20,000 upon timely repayment', 'Third tranche: ₹50,000 with 7% interest subsidy', 'Cashback up to ₹1,200/year on digital transactions'],
 ARRAY['Aadhaar Card', 'Vending Certificate / Letter of Recommendation (LoR)', 'Bank Account details', 'Mobile number linked to Aadhaar'],
 ARRAY['Apply on pmsvanidhi.mohua.gov.in or through Common Service Center (CSC)', 'Choose lending institution and verify vending status', 'Loan disbursed directly into bank account'],
 'https://pmsvanidhi.mohua.gov.in'),

-- ENTREPRENEUR (Central)
('central-pmegp', 'Prime Minister Employment Generation Programme (PMEGP)', 'Central', 'All India', 'Entrepreneur', 'MSME / Business', 98,
 'Major credit-linked government subsidy scheme providing 15% to 35% capital subsidy for setting up new micro-enterprises.',
 ARRAY['Any individual above 18 years of age', 'Minimum 8th standard pass for project cost above ₹10 Lakh in manufacturing or ₹5 Lakh in service sector', 'Only new projects eligible for first loan'],
 ARRAY['Manufacturing projects eligible up to ₹50 Lakhs project cost', 'Service sector projects eligible up to ₹20 Lakhs project cost', 'Government subsidy: 25% to 35% in rural areas, 15% to 25% in urban areas (higher for women/SC/ST)'],
 ARRAY['Aadhaar Card', 'Detailed Project Report (DPR)', 'Educational Qualification Certificates', 'EDP Training Certificate', 'Caste / Special Category Certificate (if applicable)'],
 ARRAY['Apply online on KVIC PMEGP e-portal (kviconline.gov.in)', 'Upload DPR and choose financing bank branch', 'District Level Task Force Committee (DLTFC) evaluates application', 'Bank releases sanctioned funds and KVIC deposits margin money subsidy'],
 'https://www.kviconline.gov.in/pmegpeportal'),

('central-startup-seed', 'Startup India Seed Fund Scheme (SISFS)', 'Central', 'All India', 'Entrepreneur', 'MSME / Business', 95,
 'Government financial assistance of up to ₹50 Lakhs for early-stage startups for proof of concept, prototype development, and market entry.',
 ARRAY['DPIIT recognized startup incorporated not more than 2 years ago', 'Must have a business idea to develop a product or service with market fit and scalable business model', 'Should not have received more than ₹10 Lakh of monetary support under any other Central/State scheme'],
 ARRAY['Up to ₹20 Lakhs as grant for validation of Proof of Concept or prototype development', 'Up to ₹50 Lakhs of investment for market entry, commercialization, or scaling via convertible debentures or debt'],
 ARRAY['DPIIT Certificate of Recognition', 'Company Incorporation Certificate (MCA)', 'Pitch Deck / Project Plan', 'Founder Aadhaar & PAN Cards'],
 ARRAY['Register on startupindia.gov.in and obtain DPIIT startup recognition', 'Login to SISFS portal and select eligible incubators across India', 'Pitch before the Incubator Seed Management Committee (ISMC)'],
 'https://seedfund.startupindia.gov.in'),

-- ENTREPRENEUR (State: Karnataka)
('ka-elevate-startup', 'Elevate Karnataka Startup Grant Scheme', 'State', 'Karnataka', 'Entrepreneur', 'MSME / Business', 96,
 'Prestigious Karnataka Innovation & Technology Society (KITS) initiative providing up to ₹50 Lakhs equity-free grant to innovative startups.',
 ARRAY['Startups registered and operating in Karnataka with registered office in the state', 'Incorporated within last 10 years and working on novel tech or innovative business solutions'],
 ARRAY['Up to ₹50 Lakhs equity-free government grant fund', 'Mentorship and incubation support from government incubation centers', 'Free IP patent filing reimbursement and cloud credits'],
 ARRAY['Company Registration Certificate', 'Pitch Deck with Problem Statement, Solution, and Milestones', 'Audited Financials / CA Net Worth Certificate', 'Karnataka GST Registration'],
 ARRAY['Apply on Karnataka Startup Portal (missionstartupkarnataka.org)', 'Submit application during active Elevate cohort window', 'Present live pitch before domain expert grand jury'],
 'https://missionstartupkarnataka.org')
ON CONFLICT (id) DO UPDATE
SET
  title = EXCLUDED.title,
  level = EXCLUDED.level,
  state = EXCLUDED.state,
  occupation = EXCLUDED.occupation,
  category = EXCLUDED.category,
  match_percentage = EXCLUDED.match_percentage,
  summary = EXCLUDED.summary,
  eligibility_criteria = EXCLUDED.eligibility_criteria,
  benefits = EXCLUDED.benefits,
  required_documents = EXCLUDED.required_documents,
  application_steps = EXCLUDED.application_steps,
  portal_url = EXCLUDED.portal_url;
