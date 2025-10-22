'use server';

/**
 * @fileOverview Parse and normalize clinical data (Step 0.1)
 * Implements GPT-ChartMate PRO specifications for data extraction and normalization
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { 
  normalizeDate, 
  convertToFahrenheit, 
  convertToPounds, 
  normalizeMedication,
  parseTimeToMinutes 
} from '@/lib/utils';

// Input schema for raw clinical text
export const ParseAndNormalizeInputSchema = z.object({
  rawClinicalText: z.string().describe('Raw clinical text containing patient information, visit details, history, and clinical data'),
});

export type ParseAndNormalizeInput = z.infer<typeof ParseAndNormalizeInputSchema>;

// Output schema matching GenerateClinicalNoteInput structure
export const ParseAndNormalizeOutputSchema = z.object({
  // Patient Demographics
  patientName: z.string().describe('Patient name/ID'),
  patientAge: z.number().describe('Patient age in years'),
  patientSex: z.string().describe('Patient sex (M/F/Other)'),
  patientWeightBmi: z.string().describe('Patient weight/BMI'),
  patientCodeStatus: z.string().describe('Patient code status (Full Code/DNR/DNI/etc.)'),
  patientDecisionMaker: z.string().describe('Patient POA/decision-maker'),
  
  // Visit Information
  visitChiefComplaint: z.string().describe('Chief complaint or reason for visit'),
  visitOnsetDate: z.string().describe('Onset date normalized to YYYY-MM-DD'),
  visitDuration: z.string().describe('Duration of symptoms/complaint'),
  visitInitialVsSubsequent: z.string().describe('Initial or Subsequent visit'),
  visitSetting: z.string().describe('Care setting (SNF, ED, Clinic, etc.)'),
  visitSpecialty: z.string().describe('Medical specialty'),
  noteStyle: z.string().describe('Note style (Progress, SOAP, H&P, DAP)'),
  
  // History
  historyHpi: z.string().describe('History of Present Illness'),
  historyPmh: z.string().describe('Past Medical History'),
  historyPsh: z.string().describe('Past Surgical History'),
  historyFh: z.string().describe('Family History'),
  historySh: z.string().describe('Social History (tobacco/alcohol/drugs/living situation)'),
  allergies: z.string().describe('Allergies'),
  medications: z.string().describe('Current medications normalized (name dose route frequency)'),
  immunizations: z.string().describe('Immunization history'),
  
  // Clinical Data
  clinicalVitals: z.string().describe('Vital signs normalized (T in °F, HR, BP, RR, SpO2%, Weight in lb)'),
  clinicalRosPeClues: z.string().describe('Review of Systems and Physical Exam clues'),
  clinicalLabsImaging: z.string().describe('Labs and imaging results'),
  riskScores: z.string().describe('Risk assessment scores (Braden, Morse, etc.)'),
  mentalStatus: z.string().describe('Mental status assessment'),
  painScore: z.string().describe('Pain score (0-10 scale)'),
  
  // Administrative
  adminPayerHints: z.string().describe('Payer information'),
  proceduresPerformed: z.string().describe('Procedures or services performed'),
  providerRole: z.string().describe('Provider role (MD/DO/NP/PA)'),
  timeMentioned: z.string().describe('Time spent (only if explicitly mentioned)'),
});

export type ParseAndNormalizeOutput = z.infer<typeof ParseAndNormalizeOutputSchema>;

const parseAndNormalizePrompt = ai.definePrompt({
  name: 'parseAndNormalizePrompt',
  input: { schema: ParseAndNormalizeInputSchema },
  output: { schema: ParseAndNormalizeOutputSchema },
  prompt: `
    You are a clinical data extraction and normalization expert. Your task is to parse raw clinical text and extract structured, normalized data.

    **EXTRACTION RULES:**
    - Be case-insensitive and accept common abbreviations (e.g., HTN=hypertension, DM=diabetes, SNF=skilled nursing facility)
    - Extract all available information; use "[PLACEHOLDER: ...]" for missing fields
    - Do NOT fabricate information not present in the input

    **NORMALIZATION RULES:**
    
    1. **Dates:** Convert to YYYY-MM-DD format
    2. **Vitals:** 
       - Temperature MUST be in °F (convert if in °C)
       - SpO2 as percentage
       - Weight MUST be in lb (convert if in kg)
       - Format: "T: 98.6°F, HR: 72, BP: 120/80, RR: 16, SpO2: 98%, Weight: 165 lb"
    3. **Medications:** Normalize to "name dose route frequency" format
       - Example: "Lisinopril 10mg PO daily"
    4. **Time:** Convert to minutes if mentioned (e.g., "1.5 hours" → "90 minutes")
    5. **Settings:** Normalize common abbreviations:
       - SNF = Skilled Nursing Facility
       - ALF = Assisted Living Facility
       - ED = Emergency Department
       - IP = Inpatient
       - OP = Outpatient
    6. **Specialties:** Use full names:
       - IM = Internal Medicine
       - Cards = Cardiology
       - Neuro = Neurology
       - Psych = Psychiatry, etc.

    **INPUT:**
    {{json .rawClinicalText}}

    **TASK:** Extract and normalize all fields in the output schema. For any missing information, use descriptive placeholders like "[PLACEHOLDER: Patient name]".
  `,
});

const parseAndNormalizeFlow = ai.defineFlow(
  {
    name: 'parseAndNormalizeFlow',
    inputSchema: ParseAndNormalizeInputSchema,
    outputSchema: ParseAndNormalizeOutputSchema,
  },
  async (input) => {
    const { output } = await parseAndNormalizePrompt(input);
    
    if (!output) {
      throw new Error('Failed to parse and normalize clinical data');
    }

    // Post-processing: additional normalization using utility functions
    const normalized = { ...output };

    // Normalize onset date if present
    if (normalized.visitOnsetDate && !normalized.visitOnsetDate.includes('PLACEHOLDER')) {
      normalized.visitOnsetDate = normalizeDate(normalized.visitOnsetDate);
    }

    // Parse time to minutes if mentioned
    if (normalized.timeMentioned && !normalized.timeMentioned.includes('PLACEHOLDER')) {
      const minutes = parseTimeToMinutes(normalized.timeMentioned);
      if (minutes) {
        normalized.timeMentioned = `${minutes} minutes`;
      }
    }

    return normalized;
  }
);

/**
 * Main export function for parse and normalize flow
 */
export async function parseAndNormalize(
  input: ParseAndNormalizeInput
): Promise<ParseAndNormalizeOutput> {
  return parseAndNormalizeFlow(input);
}
