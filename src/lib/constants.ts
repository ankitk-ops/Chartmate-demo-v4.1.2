// Note Styles
export const NOTE_STYLE_OPTIONS = ['Progress', 'SOAP', 'H&P', 'DAP', 'Wound Care'] as const;

// Care Settings - Comprehensive list per GPT-ChartMate PRO specifications
export const SETTING_OPTIONS = [
  'SNF',                    // Skilled Nursing Facility
  'ALF',                    // Assisted Living Facility
  'Behavioral Health',
  'ED',                     // Emergency Department
  'Home Health',
  'Hospice',
  'Hospital IP',            // Hospital Inpatient
  'Hospital OP',            // Hospital Outpatient
  'Private Practice',
  'Community Health',
  'Inpatient Rehab',
  'Nursing Home',
  'Specialty Clinic',
  'Telemedicine',
  'Urgent Care',
  'ASC',                    // Ambulatory Surgery Center
] as const;

// Medical Specialties - Complete scope per GPT-ChartMate PRO
export const SPECIALTY_OPTIONS = [
  'Internal Medicine',
  'Family Medicine',
  'Geriatrics',
  'Pediatrics',
  'Allergy/Immunology',
  'Anesthesiology',
  'Cardiology',
  'Interventional Cardiology',
  'Electrophysiology',
  'Critical Care',
  'Dermatology',
  'Endocrinology',
  'Hematology/Oncology',
  'Infectious Disease',
  'Neurology',
  'Neurosurgery',
  'OB/GYN',
  'Reproductive Endocrinology',
  'Ophthalmology',
  'Orthopedics',
  'ENT',
  'Pain Management',
  'Palliative Care',
  'Pathology',
  'Pediatric Subspecialties',
  'PM&R',                   // Physical Medicine & Rehabilitation
  'Psychiatry',
  'Addiction Medicine',
  'Pulmonology',
  'Sleep Medicine',
  'Radiology',
  'Sports Medicine',
  'Urology',
  'Vascular Surgery',
  'Wound Care',
  'General Surgery',
  'Surgical Subspecialties',
] as const;

// Visit Types
export const VISIT_TYPE_OPTIONS = ['Initial', 'Subsequent', 'Follow-up', 'Consultation'] as const;

// Provider Roles
export const PROVIDER_ROLE_OPTIONS = ['MD', 'DO', 'NP', 'PA'] as const;

// Payer Types
export const PAYER_OPTIONS = [
  'Medicare FFS',           // Fee-For-Service
  'Medicare Advantage',
  'Medicaid',
  'Commercial',
  'Self-Pay',
  'Other',
] as const;

// SNF-Specific Risk Assessment Tools
export const SNF_RISK_SCORES = {
  MORSE_FALL: 'Morse Fall Scale',
  BRADEN: 'Braden Scale (Pressure Injury)',
  BIMS: 'BIMS (Cognition)',
  CAM: 'CAM (Delirium)',
  PHQ9: 'PHQ-9 (Depression)',
} as const;

// Common ICD-10 Code Categories
export const ICD10_CATEGORIES = {
  // Chronic Conditions
  HYPERTENSION: {
    I10: 'Essential (primary) hypertension',
    I11: 'Hypertensive heart disease',
    I12: 'Hypertensive chronic kidney disease',
    I13: 'Hypertensive heart and chronic kidney disease',
  },
  DIABETES: {
    E11: 'Type 2 diabetes mellitus',
    E119: 'Type 2 DM without complications',
    E1165: 'Type 2 DM with hyperglycemia',
    E1122: 'Type 2 DM with diabetic chronic kidney disease',
  },
  CHF: {
    I5020: 'Unspecified systolic (congestive) heart failure',
    I5030: 'Unspecified diastolic (congestive) heart failure',
    I5040: 'Unspecified combined systolic and diastolic heart failure',
  },
  CKD: {
    N18: 'Chronic kidney disease',
    N181: 'CKD, stage 1',
    N182: 'CKD, stage 2 (mild)',
    N183: 'CKD, stage 3 (moderate)',
    N184: 'CKD, stage 4 (severe)',
    N185: 'CKD, stage 5',
    N186: 'End stage renal disease',
  },
  COPD: {
    J44: 'Other chronic obstructive pulmonary disease',
    J449: 'COPD, unspecified',
    J440: 'COPD with acute lower respiratory infection',
    J441: 'COPD with acute exacerbation',
  },
} as const;

// CPT/E&M Code Categories
export const CPT_CODE_CATEGORIES = {
  // Office/Outpatient Visit - Established Patient
  OFFICE_ESTABLISHED: {
    99211: 'Office/OP visit, est, minimal',
    99212: 'Office/OP visit, est, straightforward MDM, 10-19 min',
    99213: 'Office/OP visit, est, low MDM, 20-29 min',
    99214: 'Office/OP visit, est, moderate MDM, 30-39 min',
    99215: 'Office/OP visit, est, high MDM, 40-54 min',
  },
  // Office/Outpatient Visit - New Patient
  OFFICE_NEW: {
    99202: 'Office/OP visit, new, straightforward MDM, 15-29 min',
    99203: 'Office/OP visit, new, low MDM, 30-44 min',
    99204: 'Office/OP visit, new, moderate MDM, 45-59 min',
    99205: 'Office/OP visit, new, high MDM, 60-74 min',
  },
  // SNF Care
  SNF: {
    99304: 'Initial nursing facility care, straightforward MDM',
    99305: 'Initial nursing facility care, low MDM',
    99306: 'Initial nursing facility care, moderate MDM',
    99307: 'Subsequent nursing facility care, straightforward MDM, 10-19 min',
    99308: 'Subsequent nursing facility care, low MDM, 20-29 min',
    99309: 'Subsequent nursing facility care, moderate MDM, 30-44 min',
    99310: 'Subsequent nursing facility care, high MDM, 45+ min',
  },
  // Hospital Inpatient/Observation
  INPATIENT: {
    99221: 'Initial hospital care, straightforward or low MDM',
    99222: 'Initial hospital care, moderate MDM',
    99223: 'Initial hospital care, high MDM',
    99231: 'Subsequent hospital care, straightforward or low MDM',
    99232: 'Subsequent hospital care, moderate MDM',
    99233: 'Subsequent hospital care, high MDM',
  },
  // Emergency Department
  ED: {
    99281: 'ED visit, straightforward MDM',
    99282: 'ED visit, low MDM',
    99283: 'ED visit, moderate MDM',
    99284: 'ED visit, moderate MDM (higher complexity)',
    99285: 'ED visit, high MDM',
  },
} as const;

// USPSTF Grade A/B Preventive Services
export const USPSTF_RECOMMENDATIONS = {
  // Screening by Age/Sex
  COLORECTAL_SCREENING: {
    ageRange: '45-75',
    grade: 'A',
    description: 'Colorectal cancer screening',
  },
  BREAST_CANCER_SCREENING: {
    ageRange: '50-74',
    sex: 'Female',
    grade: 'B',
    description: 'Mammography for breast cancer screening',
  },
  LUNG_CANCER_SCREENING: {
    ageRange: '50-80',
    criteria: '20 pack-year smoking history',
    grade: 'B',
    description: 'Low-dose CT for lung cancer screening',
  },
  AAA_SCREENING: {
    ageRange: '65-75',
    sex: 'Male',
    criteria: 'Ever smoked',
    grade: 'B',
    description: 'Abdominal aortic aneurysm screening',
  },
  DIABETES_SCREENING: {
    ageRange: '35-70',
    criteria: 'Overweight/obese',
    grade: 'B',
    description: 'Type 2 diabetes screening',
  },
  DEPRESSION_SCREENING: {
    ageRange: 'All adults',
    grade: 'B',
    description: 'Depression screening (PHQ-9)',
  },
} as const;

// MIPS Quality Measures (Common)
export const MIPS_MEASURES = {
  M236: {
    id: 'MIPS #236',
    name: 'Controlling High Blood Pressure',
    description: 'BP <140/90 for patients 18-85 with HTN diagnosis',
  },
  M1: {
    id: 'MIPS #1',
    name: 'Diabetes: Hemoglobin A1c (HbA1c) Poor Control (>9%)',
    description: 'Patients with diabetes whose most recent HbA1c >9% or missing',
  },
  M134: {
    id: 'MIPS #134',
    name: 'Preventive Care and Screening: Screening for Depression',
    description: 'Depression screening using standardized tool (PHQ-9)',
  },
  M226: {
    id: 'MIPS #226',
    name: 'Preventive Care and Screening: Tobacco Use',
    description: 'Screening and cessation intervention if tobacco user',
  },
  M130: {
    id: 'MIPS #130',
    name: 'Documentation of Current Medications',
    description: 'Documentation of current medications with dosages',
  },
} as const;

// MDM Complexity Levels
export const MDM_LEVELS = [
  'Straightforward',
  'Low',
  'Moderate',
  'High',
] as const;

// MEAT Criteria Components
export const MEAT_CRITERIA = {
  M: 'Monitor - signs, symptoms, disease progression, health status',
  E: 'Evaluate - test results, response to treatment, effectiveness of management plan',
  A: 'Assess/Address - ordering tests, discussion, counseling, management decisions',
  T: 'Treat - medications, therapies, other therapeutic interventions',
} as const;
