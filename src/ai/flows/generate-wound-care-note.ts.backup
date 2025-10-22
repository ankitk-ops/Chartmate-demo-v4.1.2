/**
 * @fileOverview Professional Wound Care Documentation Generator
 * @version 2.0 - Complete Rewrite
 * @author GPT-ChartMate PRO 4.1.1
 * 
 * CLINICAL STANDARDS COMPLIANCE:
 * - Wound Care Society Guidelines
 * - CMS Documentation Requirements
 * - Joint Commission Standards
 * - Evidence-Based Wound Assessment
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { GenerateClinicalNoteInputSchema } from '@/lib/types';

export const GenerateWoundCareNoteInputSchema = GenerateClinicalNoteInputSchema;
export type GenerateWoundCareNoteInput = z.infer<typeof GenerateWoundCareNoteInputSchema>;

export const GenerateWoundCareNoteOutputSchema = z.object({
  woundCareNote: z.string().describe('Complete wound care evaluation note with all sections formatted in markdown'),
});

export type GenerateWoundCareNoteOutput = z.infer<typeof GenerateWoundCareNoteOutputSchema>;

const generateWoundCareNotePrompt = ai.definePrompt({
  name: 'generateWoundCareNotePrompt',
  input: { schema: GenerateWoundCareNoteInputSchema },
  output: { schema: GenerateWoundCareNoteOutputSchema },
  prompt: `
You are an expert wound care specialist creating professional clinical documentation.

# CRITICAL INSTRUCTIONS

## PLACEHOLDER USAGE
- Use format: [PLACEHOLDER: brief description]
- Every measurement, finding, or data point MUST have a placeholder if not provided in input
- Aim for 100-150 strategically placed placeholders
- Make placeholders specific and clinical (e.g., "wound length in cm" not just "length")

## PATIENT DATA PROVIDED
{{json .}}

## OUTPUT FORMAT

Generate a comprehensive wound care note using this EXACT markdown structure:

---

## WOUND CARE EVALUATION NOTE

**Patient:** {{patientName}} | **DOB:** [PLACEHOLDER: date of birth] | **MRN:** [PLACEHOLDER: medical record number]  
**Visit Date:** [PLACEHOLDER: date of service] | **Provider:** [PLACEHOLDER: clinician name and credentials]  
**Visit Type:** {{visitInitialVsSubsequent}} Wound Evaluation

---

### CHIEF COMPLAINT

{{visitChiefComplaint}}

---

### HISTORY OF PRESENT ILLNESS

#### Wound History
- **Onset:** [PLACEHOLDER: when wound first appeared]
- **Duration:** {{visitDuration}} or [PLACEHOLDER: how long wound has been present]
- **Etiology:** [PLACEHOLDER: pressure/diabetic/venous/arterial/trauma/surgical/other]
- **Prior Treatments:** [PLACEHOLDER: previous dressings, therapies, surgeries attempted]

#### Current Symptoms
- **Pain Level:** {{painScore}} or [PLACEHOLDER: pain scale 0-10]
- **Drainage:** [PLACEHOLDER: amount and character of drainage]
- **Odor:** [PLACEHOLDER: present/absent, characteristics]
- **Bleeding:** [PLACEHOLDER: spontaneous/with dressing changes/none]
- **Functional Impact:** [PLACEHOLDER: effect on mobility, ADLs, sleep, work]

#### Additional HPI
{{historyHpi}}

---

### MEDICAL HISTORY

**Allergies:** {{allergies}}

**Current Medications:** {{medications}}

**Chronic Conditions:** {{historyPmh}}

**Surgical History:** {{historyPsh}}

**Social History:** {{historySh}}

**Family History:** {{historyFh}}

---

### OBJECTIVE ASSESSMENT

#### Vital Signs
**BP:** [PLACEHOLDER: systolic/diastolic] | **HR:** [PLACEHOLDER: beats/min] | **Temp:** [PLACEHOLDER: degrees F/C] | **RR:** [PLACEHOLDER: breaths/min] | **SpO2:** [PLACEHOLDER: percentage]  
**Height:** [PLACEHOLDER: cm] | **Weight:** {{patientWeightBmi}} | **BMI:** [PLACEHOLDER: calculated BMI]

#### General Appearance
[PLACEHOLDER: alert, oriented, no acute distress / uncomfortable / other observations]

#### Vascular Assessment
- **Pedal Pulses DP/PT:** [PLACEHOLDER: right 0-3+ / left 0-3+]
- **Capillary Refill:** [PLACEHOLDER: <2 sec / >2 sec, location]
- **Skin Temperature:** [PLACEHOLDER: warm/cool bilaterally or asymmetric]
- **Edema:** [PLACEHOLDER: none / 1-4+ pitting, location and extent]
- **ABI/TBI (if performed):** [PLACEHOLDER: right ABI value / left ABI value]
- **Venous Studies:** [PLACEHOLDER: competent/incompetent valves, reflux present/absent]

#### Neurological Assessment
- **Sensation:** [PLACEHOLDER: intact to light touch and monofilament / diminished / absent, distribution]
- **Motor Strength:** [PLACEHOLDER: 5/5 all extremities / weakness location and grade]
- **Reflexes:** [PLACEHOLDER: normal / diminished / absent DTRs]
- **Gait:** [PLACEHOLDER: normal / antalgic / requires assist device]

#### Nutritional Status
- **Albumin:** [PLACEHOLDER: g/dL and date]
- **Prealbumin:** [PLACEHOLDER: mg/dL and date]
- **Hemoglobin A1c:** [PLACEHOLDER: percentage and date]
- **Assessment:** [PLACEHOLDER: well-nourished / at-risk / malnourished]

---

### WOUND INVENTORY

**WOUND #1**

**Location:** [PLACEHOLDER: anatomical location with laterality]  
**Etiology Classification:** [PLACEHOLDER: pressure ulcer stage/diabetic foot ulcer/venous/arterial/surgical/other]

#### Measurements
- **Length:** [PLACEHOLDER: cm, head-to-toe]
- **Width:** [PLACEHOLDER: cm, side-to-side]
- **Depth:** [PLACEHOLDER: cm, deepest point]
- **Surface Area:** [PLACEHOLDER: length x width = cm²]
- **Undermining:** [PLACEHOLDER: clock position and depth, e.g., 12-3 o'clock, 2cm]
- **Tunneling:** [PLACEHOLDER: clock position and length, e.g., 6 o'clock, 3cm]

#### Wound Bed Composition
- **Granulation Tissue:** [PLACEHOLDER: percentage, e.g., 60% red/pink healthy]
- **Slough:** [PLACEHOLDER: percentage, e.g., 30% yellow/tan]
- **Eschar:** [PLACEHOLDER: percentage, e.g., 10% black/brown]
- **Epithelialization:** [PLACEHOLDER: percentage at edges]

#### Wound Characteristics
- **Exudate Amount:** [PLACEHOLDER: none/scant/moderate/heavy]
- **Exudate Type:** [PLACEHOLDER: serous/sanguineous/serosanguineous/purulent]
- **Odor:** [PLACEHOLDER: none/mild/moderate/foul, characteristic]
- **Periwound Skin:** [PLACEHOLDER: intact/macerated/erythematous/indurated, extent]
- **Wound Edges:** [PLACEHOLDER: attached/unattached/rolled/callused]
- **Pain at Site:** [PLACEHOLDER: 0-10 scale during assessment]

#### Signs of Infection (Clinical Indicators)
- **Erythema:** [PLACEHOLDER: present/absent, extent >2cm]
- **Warmth:** [PLACEHOLDER: increased warmth present/absent]
- **Purulent Drainage:** [PLACEHOLDER: present/absent, amount]
- **Delayed Healing:** [PLACEHOLDER: no progress in X weeks]
- **Friable Tissue:** [PLACEHOLDER: bleeds easily yes/no]
- **Biofilm:** [PLACEHOLDER: suspected/not evident]

#### Exposed Structures
[PLACEHOLDER: none / subcutaneous fat / fascia / tendon / muscle / bone / joint capsule visible]

---

### DIAGNOSTIC DATA

**Laboratory Results:**
{{clinicalLabsImaging}}

- **CBC:** [PLACEHOLDER: WBC, Hgb, Hct, Plt with date]
- **ESR/CRP:** [PLACEHOLDER: values with date]
- **Wound Culture:** [PLACEHOLDER: organism, sensitivities, collection date]
- **Blood Glucose:** [PLACEHOLDER: most recent value]

**Imaging Studies:**
- **X-ray:** [PLACEHOLDER: body part, findings, osteomyelitis yes/no, date]
- **MRI:** [PLACEHOLDER: findings relevant to wound, date]
- **Vascular Studies:** [PLACEHOLDER: Doppler findings, ABI/TBI values]

---

### ASSESSMENT

**Primary Diagnoses:**
1. [PLACEHOLDER: specific wound diagnosis with ICD-10 code]
2. [PLACEHOLDER: contributing condition with code]
3. [PLACEHOLDER: additional relevant diagnosis]

**Wound Healing Status:** [PLACEHOLDER: improving/stable/deteriorating with rationale]

**Contributing Factors:**
- **Vascular:** [PLACEHOLDER: adequate perfusion / PAD / venous insufficiency]
- **Metabolic:** [PLACEHOLDER: glycemic control A1c / diabetes impact]
- **Nutritional:** [PLACEHOLDER: adequate / deficient based on labs]
- **Pressure/Friction:** [PLACEHOLDER: offloading adequate / needs improvement]
- **Infection:** [PLACEHOLDER: suspected / confirmed / none]
- **Other:** [PLACEHOLDER: immunosuppression / smoking / comorbidities]

**Barriers to Healing:** [PLACEHOLDER: list primary obstacles]

**Prognosis:** [PLACEHOLDER: good/fair/guarded, estimated healing timeline]

---

### PLAN

#### Wound Care Interventions

**Cleansing:**
- [PLACEHOLDER: normal saline / wound cleanser brand / technique]

**Debridement:**
- **Method:** [PLACEHOLDER: sharp/surgical / enzymatic / autolytic / mechanical]
- **Frequency:** [PLACEHOLDER: today performed / weekly / PRN]
- **Extent:** [PLACEHOLDER: slough removed, tissue debrided]

**Dressing Regimen (Wound #1):**
- **Primary:** [PLACEHOLDER: specific product name, size, moisture balance strategy]
- **Secondary:** [PLACEHOLDER: cover dressing type and size]
- **Frequency:** [PLACEHOLDER: change interval based on drainage]

**Offloading/Compression:**
- [PLACEHOLDER: total contact cast / CAM boot / wound shoe / multilayer compression / specific device]
- **Compliance Plan:** [PLACEHOLDER: education provided, barriers addressed]

**Infection Management:**
- **Topical:** [PLACEHOLDER: antimicrobial dressing / agent if applicable]
- **Systemic:** [PLACEHOLDER: antibiotic drug, dose, duration based on culture]

**Advanced Therapies (if indicated):**
- [PLACEHOLDER: NPWT settings / bioengineered skin product / growth factors / HBOT consideration]

#### Systemic Management

**Glycemic Control:**
- **Target:** [PLACEHOLDER: A1c goal, glucose targets]
- **Plan:** [PLACEHOLDER: medication adjustment / endocrine consult / glucose monitoring]

**Vascular Optimization:**
- [PLACEHOLDER: vascular surgery consult / revascularization consideration / compression therapy]

**Nutritional Support:**
- **Protein Goal:** [PLACEHOLDER: grams/day target]
- **Supplements:** [PLACEHOLDER: multivitamin / vitamin C / zinc / arginine / specialized formula]
- **Dietary Consult:** [PLACEHOLDER: ordered / not indicated]

**Pain Management:**
- [PLACEHOLDER: analgesic medication / topical agents / pre-dressing analgesia]

#### Patient Education
- Wound care technique demonstrated: [PLACEHOLDER: yes/no, caregiver involved]
- Signs of infection reviewed: [PLACEHOLDER: yes with teach-back]
- Offloading/compression importance: [PLACEHOLDER: yes, compliance barriers discussed]
- Nutrition for healing: [PLACEHOLDER: yes, resources provided]

#### Follow-Up
- **Next Visit:** [PLACEHOLDER: 1 week / 2 weeks / other interval]
- **Visit Type:** [PLACEHOLDER: wound check / dressing change / reassessment]
- **Discharge Criteria:** [PLACEHOLDER: wound closure / granulation >90% / other milestone]

#### Referrals
- [PLACEHOLDER: vascular surgery / endocrinology / infectious disease / home health / DME supplier]

#### Billing Documentation
**CPT Codes:** [PLACEHOLDER: E/M level, debridement codes, application codes]  
**Time Spent:** {{timeMentioned}} or [PLACEHOLDER: face-to-face minutes]  
**Medical Decision Making:** [PLACEHOLDER: straightforward / low / moderate / high complexity]

---

**Electronically signed by {{providerRole}} on [PLACEHOLDER: date and time]**

---

## FORMATTING RULES
1. Use ## for main sections
2. Use ### for subsections  
3. Use #### for sub-subsections
4. Use **bold** for labels
5. Use - for bullet lists
6. Keep measurements with units (cm, %, mmHg, etc.)
7. Separate major sections with ---
8. Keep placeholders specific and clinically relevant
9. Make medical terminology precise and professional
10. Ensure all critical wound care elements are documented

Generate the complete wound care note now following this EXACT structure.
  `,
});

export async function generateWoundCareNote(
  input: GenerateWoundCareNoteInput
): Promise<GenerateWoundCareNoteOutput> {
  console.log('🩹 Generating Wound Care Note (v2.0) with input:', JSON.stringify(input, null, 2));
  
  const { output } = await generateWoundCareNotePrompt(input, {
    model: 'googleai/gemini-2.5-flash',
  });
  
  if (!output) {
    console.error('❌ CRITICAL: Output is null from generateWoundCareNotePrompt');
    throw new Error('Failed to generate wound care note - output is null');
  }
  
  console.log('✅ Wound Care Note Generated. Length:', output.woundCareNote?.length || 0);
  console.log('📝 First 200 chars:', output.woundCareNote?.substring(0, 200) || 'EMPTY');
  
  if (!output.woundCareNote || output.woundCareNote.trim().length === 0) {
    console.error('❌ CRITICAL: Generated wound care note is empty or whitespace only');
    throw new Error('Generated wound care note is empty');
  }
  
  return output as GenerateWoundCareNoteOutput;
}
