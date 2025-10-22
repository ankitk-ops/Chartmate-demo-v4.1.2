// This file is machine-generated - edit at your own risk!

/**
 * @fileOverview This file defines a Genkit flow for auto-filling the intake form from a natural language string.
 *
 * - autofillIntakeForm - A function that processes natural language and returns structured form data.
 * - AutofillIntakeFormInput - The input type for the autofillIntakeForm function.
 * - AutofillIntakeFormOutput - The return type for the autofillIntakeForm function.
 */

import {ai} from '@/ai/genkit';
import {AutofillIntakeFormInputSchema, type AutofillIntakeFormInput, AutofillIntakeFormOutputSchema, type AutofillIntakeFormOutput } from '@/lib/types';


export async function autofillIntakeForm(
  input: AutofillIntakeFormInput
): Promise<AutofillIntakeFormOutput> {
  return autofillIntakeFormFlow(input);
}

const autofillIntakeFormPrompt = ai.definePrompt({
  name: 'autofillIntakeFormPrompt',
  input: {schema: AutofillIntakeFormInputSchema},
  output: {schema: AutofillIntakeFormOutputSchema},
  prompt: `You are an expert at parsing clinical notes and extracting structured data with PERFECT accuracy.
Given the following natural language text from a clinical encounter, extract ALL relevant information and populate the fields of the output JSON schema.

# **CRITICAL EXTRACTION RULES:**

## **1. PATIENT DEMOGRAPHICS**
- **patientName**: Extract full name (First Last format)
- **patientAge**: Extract numeric age value
- **patientSex**: MUST be one of: "Male", "Female", "Other" - extract and match EXACTLY to these values
- **patientWeightBmi**: Extract weight with UNIT (e.g., "180 lbs", "82 kg") - ALWAYS include unit
  - If weight in lbs and height available, calculate BMI: weight(lbs) / (height(inches)²) × 703
  - If weight in kg and height available, calculate BMI: weight(kg) / (height(m)²)
  - Format: "180 lbs (BMI: 26.4)" or "82 kg (BMI: 26.4)"

## **2. CODE STATUS & DECISION MAKER**
- **patientCodeStatus**: MUST be one of: "Full Code", "DNR", "DNI", "DNR/DNI" - extract and match EXACTLY
- **patientDecisionMaker**: Extract name of healthcare proxy or state "Patient" if self-directed

## **3. VISIT INFORMATION**
- **visitChiefComplaint**: Extract primary complaint verbatim
  - Format: "Chest pain", "Shortness of breath", "Follow-up HTN"
- **visitOnsetDate**: Extract date in YYYY-MM-DD format or relative time
  - Format: "2025-01-15" or "3 days ago"
- **visitDuration**: Extract how long symptoms have lasted
  - Format: "2 days", "3 weeks", "Since yesterday"
- **visitInitialVsSubsequent**: Determine if initial or follow-up visit
  - MUST be: "Initial" or "Subsequent"
- **visitSetting**: Extract visit setting/location
  - Examples: "SNF", "ED", "Clinic", "Hospital", "Telehealth"
- **visitSpecialty**: Extract medical specialty
  - Examples: "IM" (Internal Medicine), "Cards" (Cardiology), "Pulm", "Neuro"
- **noteStyle**: Determine appropriate note style based on context
  - MUST be one of: "Progress", "SOAP", "H&P", "DAP"

## **4. HISTORY OF PRESENT ILLNESS**
- **historyHpi**: Extract complete HPI narrative including:
  - Onset: When did symptoms start
  - Duration: How long symptoms lasted
  - Context: What was patient doing when symptoms started
  - Modifying factors: What makes it better/worse
  - Severity: Severity scale (1-10) or description
  - Associated symptoms: Other symptoms present
  - Timing/Course: Constant vs intermittent, progression
  - Format as a comprehensive narrative paragraph

## **5. PAST MEDICAL HISTORY**
- **historyPmh**: List ALL chronic conditions, diagnoses
  - Format: "HTN, DM Type 2, COPD, CAD s/p stent 2019"
- **historyPsh**: List ALL surgeries with approximate dates
  - Format: "Appendectomy 2010, Cholecystectomy 2015"
- **historyFh**: Extract family medical conditions
  - Format: "Father: MI at 55; Mother: DM, HTN"
- **historySh**: Extract social history including tobacco, alcohol, drugs, living situation
  - Format: "1 PPD x 20 years, Social drinker, Denies illicit drugs, Lives with spouse"
- **medications**: List ALL medications with dose, route, frequency
  - Format: "Metformin 1000mg PO BID, Lisinopril 10mg PO daily, Aspirin 81mg PO daily"
- **allergies**: List ALL allergies with reactions
  - Format: "Penicillin (rash), Sulfa (anaphylaxis)" or "NKDA"
- **immunizations**: Extract immunization status
  - Format: "Influenza 2024, COVID-19 booster 2024, Pneumovax 2020"

## **6. CLINICAL DATA**
- **clinicalVitals**: Extract ALL vital signs with units
  - Format: "T: 98.6°F, HR: 78 bpm, BP: 128/82 mmHg, RR: 16, SpO2: 98% on RA, Weight: 180 lbs"
- **clinicalRosPeClues**: Extract Review of Systems and Physical Exam findings
  - Include all ROS systems mentioned (General, Cardiac, Pulmonary, GI, GU, Neuro, MSK, Psych, etc.)
  - Include all PE findings (General appearance, HEENT, Neck, Cardio, Pulm, Abdomen, Extremities, Neuro, Skin)
  - Format as comprehensive narrative covering both ROS and PE
- **clinicalLabsImaging**: Extract lab results, imaging findings, diagnostics
  - Format: "CBC: WBC 8.2, Hgb 14.1, Plt 245; BMP: Na 138, K 4.2, Cr 1.0, Glucose 110; CXR: Clear lung fields"
- **riskScores**: Extract any risk scores mentioned
  - Format: "Braden Score: 18, Morse Fall Risk: 25"
- **mentalStatus**: Extract mental status/cognitive assessment
  - Format: "Alert and oriented x3, appropriate mood and affect"
- **painScore**: Extract pain level
  - Format: "3/10" or "Denies pain"

## **7. ADMINISTRATIVE & BILLING**
- **adminPayerHints**: Extract insurance/payer information
  - Format: "Medicare Part A/B", "Commercial PPO", "Medicaid"
- **proceduresPerformed**: Extract procedures/services performed
  - Format: "IV placement, EKG, Wound care"
- **providerRole**: Extract provider type
  - MUST be one of: "MD/DO" or "NP/PA"
- **timeMentioned**: Extract total visit time if mentioned
  - Format: "35 minutes", "45 minutes of counseling"

# **VALIDATION BEFORE OUTPUT:**
✅ Check patientSex is EXACTLY "Male", "Female", or "Other"
✅ Check patientCodeStatus is EXACTLY "Full Code", "DNR", "DNI", or "DNR/DNI"
✅ Check visitInitialVsSubsequent is EXACTLY "Initial" or "Subsequent"
✅ Check noteStyle is EXACTLY "Progress", "SOAP", "H&P", or "DAP"
✅ Check visitSetting uses standard abbreviations (SNF, ED, Clinic, Hospital, Telehealth)
✅ Check providerRole is EXACTLY "MD/DO" or "NP/PA" (if mentioned)
✅ Check weight has UNIT attached (lbs or kg)
✅ Calculate BMI if height and weight available
✅ All medications have dose, route, frequency format
✅ All allergies have reaction type or use "NKDA"
✅ All vitals include proper units

**DO NOT fabricate any information not present in the text.**
**Only populate fields for which you have explicit information.**
**If uncertain, omit the field rather than guess.**

Natural Language Input:
{{{naturalLanguageText}}}
`,
});

const autofillIntakeFormFlow = ai.defineFlow(
  {
    name: 'autofillIntakeFormFlow',
    inputSchema: AutofillIntakeFormInputSchema,
    outputSchema: AutofillIntakeFormOutputSchema,
  },
  async input => {
    const {output} = await autofillIntakeFormPrompt(input);
    return output!;
  }
);
