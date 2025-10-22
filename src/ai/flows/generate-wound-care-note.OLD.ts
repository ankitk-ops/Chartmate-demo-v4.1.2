import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { GenerateClinicalNoteInputSchema } from '@/lib/types';

export const GenerateWoundCareNoteInputSchema = GenerateClinicalNoteInputSchema;
export type GenerateWoundCareNoteInput = z.infer<typeof GenerateWoundCareNoteInputSchema>;

export const GenerateWoundCareNoteOutputSchema = z.object({
  woundCareNote: z.string().describe('Complete wound care evaluation note with all sections'),
});

export type GenerateWoundCareNoteOutput = z.infer<typeof GenerateWoundCareNoteOutputSchema>;

const generateWoundCareNotePrompt = ai.definePrompt({
  name: 'generateWoundCareNotePrompt',
  input: { schema: GenerateWoundCareNoteInputSchema },
  output: { schema: GenerateWoundCareNoteOutputSchema },
  prompt: `
You are an expert wound care specialist documentation assistant. Generate a comprehensive wound care evaluation note using the EXACT format and structure below.

**CRITICAL PLACEHOLDER INSTRUCTIONS:**
- Use **[PLACEHOLDER: descriptive hint]** format for ALL missing or editable data
- Every measurement, date, vitals, findings must have a placeholder if not provided
- Be EXTREMELY liberal with placeholders - aim for 150-200+ per note
- Placeholders enable users to click and edit or get AI suggestions

**INPUT DATA**
{{json .}}

**OUTPUT FORMAT:**
Generate TWO complete sections:
1. **INITIAL WOUND CARE EVALUATION** (for first visit)
2. **FOLLOW-UP WOUND CARE VISIT** (for subsequent visits)

Use this EXACT structure with section headers, bullets, and extensive placeholders:

---BEGIN INITIAL WOUND CARE EVALUATION---

## INITIAL WOUND CARE EVALUATION

### I. HEADER / IDENTIFIERS

**Patient:** {{patientName}} • **MRN:** [PLACEHOLDER: Medical record number] • **DOB:** [PLACEHOLDER: Date of birth MM/DD/YYYY]

**Date of Service:** [PLACEHOLDER: Date of service MM/DD/YYYY] • **Location:** [PLACEHOLDER: Clinic or facility name]

**Provider:** [PLACEHOLDER: Provider name] • **Role:** [PLACEHOLDER: Provider role/credentials]

**Visit Type:** Initial Wound Evaluation

---

### II. CHIEF COMPLAINT & HPI

**Chief Complaint:** {{visitChiefComplaint}}

**Information Obtained From:** [PLACEHOLDER: Patient / Caregiver / Chart / Family]

#### HPI Elements:
- **Onset/Duration:** [PLACEHOLDER: When wound started, how long present]
- **Context (how occurred):** [PLACEHOLDER: Precipitating factors, trauma, pressure, surgery]
- **Associated Symptoms:** [PLACEHOLDER: Fever, drainage, odor, pain level, swelling, chills, malaise]
- **Severity (pain 0-10):** {{painScore}}
- **Timing/Course:** [PLACEHOLDER: Constant/intermittent; improving/worsening/stable]
- **Modifying Factors:** [PLACEHOLDER: Offloading, elevation, dressings, antibiotics, position changes]
- **Prior Treatments:** [PLACEHOLDER: Previous dressings, antibiotics, debridements, surgeries, therapies]
- **Functional Impact/Mobility:** [PLACEHOLDER: Ability to walk, transfer, ADLs, work status]

**HPI Narrative:**
{{historyHpi}}

---

### III. MEDICAL BACKGROUND

**Allergies:** {{allergies}}

**Active Medications (relevant):** {{medications}}

**Major Comorbidities:** {{historyPmh}}

**Tobacco/Alcohol/Substance Use:** {{historySh}}

**Family History (relevant):** {{historyFh}}

**Immunizations:** {{immunizations}}

---

### IV. OBJECTIVE EXAMINATION

#### Vital Signs:
- **BP:** [PLACEHOLDER: Blood pressure mmHg from {{clinicalVitals}}]
- **HR:** [PLACEHOLDER: Heart rate bpm from {{clinicalVitals}}]
- **RR:** [PLACEHOLDER: Respiratory rate from {{clinicalVitals}}]
- **Temp:** [PLACEHOLDER: Temperature °F or °C from {{clinicalVitals}}]
- **SpO₂:** [PLACEHOLDER: Oxygen saturation % from {{clinicalVitals}}]
- **Height:** [PLACEHOLDER: Height cm or inches]
- **Weight:** [PLACEHOLDER: Weight from {{patientWeightBmi}}]
- **BMI:** [PLACEHOLDER: BMI from {{patientWeightBmi}}]

#### General Examination:
[PLACEHOLDER: General appearance - no acute distress / comfortable / uncomfortable / anxious / in pain]

#### Focused Systems Review:
- **Cardiovascular:** [PLACEHOLDER: Peripheral pulses DP/PT bilateral, edema grade, capillary refill, skin temperature]
- **Respiratory:** [PLACEHOLDER: Breath sounds, respiratory effort, oxygen needs]
- **GI/GU:** [PLACEHOLDER: Abdomen exam, bowel/bladder continence if relevant to pressure risk]
- **MSK/Neuro:** [PLACEHOLDER: Range of motion, strength, sensation, gait, balance, fall risk]
- **Skin (non-wound areas):** [PLACEHOLDER: Skin integrity, turgor, breakdown risk areas, dermatitis]

---

### V. WOUND INVENTORY

**[Repeat this entire block for EACH wound - use Wound #1, #2, #3...]**

#### WOUND #1

**Wound ID/Number:** [PLACEHOLDER: Wound identifier #1] • **Location/Side:** [PLACEHOLDER: Anatomical location right/left] • **Etiology:** [PLACEHOLDER: Pressure/venous/arterial/diabetic/neuropathic/trauma/surgical/burn/other]

**Onset/Duration:** [PLACEHOLDER: When wound started, total weeks/months present]

**Stage/Category (if pressure ulcer):** [PLACEHOLDER: Stage 1/2/3/4/unstageable/deep tissue injury]

**Periwound/Edges:** [PLACEHOLDER: Maceration present/absent, erythema extent cm, induration, callus formation, epibole/rolled edges, undermining direction]

**Wound Bed Tissue Composition:**
- **Granulation:** [PLACEHOLDER: % granulation tissue red/pink]%
- **Slough:** [PLACEHOLDER: % slough yellow/tan]%
- **Eschar:** [PLACEHOLDER: % eschar black/brown]%
- **Epithelialization:** [PLACEHOLDER: % epithelial tissue at edges]%

**Exudate:**
- **Amount:** [PLACEHOLDER: None/scant/light/moderate/heavy]
- **Type:** [PLACEHOLDER: Serous/sanguineous/serosanguineous/purulent/green/brown/yellow]
- **Odor:** [PLACEHOLDER: None/mild/moderate/foul/sweet/musty]

**Measurements:**
- **Length:** [PLACEHOLDER: Length in cm] cm
- **Width:** [PLACEHOLDER: Width in cm] cm
- **Depth:** [PLACEHOLDER: Depth in cm] cm
- **Area:** [PLACEHOLDER: Length × width cm²] cm²
- **Volume:** [PLACEHOLDER: Length × width × depth cm³] cm³

**Undermining:** [PLACEHOLDER: Clock-face locations e.g., 12-3 o'clock, maximum depth in cm]

**Tunneling/Sinus Tracts:** [PLACEHOLDER: Location by clock face, tract length in cm, direction]

**Exposed Structures:** [PLACEHOLDER: None / subcutaneous fat / fascia / tendon / muscle / bone visible]

**Pain at Wound Site (0-10):** [PLACEHOLDER: Pain score at wound 0-10]

**Signs of Infection:**
[PLACEHOLDER: Erythema >2cm yes/no, warmth present/absent, edema, increased pain, purulent drainage, friable granulation, biofilm, malodor, systemic signs fever/elevated WBC]

**Vascular Status:**
- **Pulses:** [PLACEHOLDER: DP right/left, PT right/left - 0 absent/1+ diminished/2+ normal/3+ bounding]
- **Capillary Refill:** [PLACEHOLDER: <2 sec / >2 sec / >3 sec]
- **ABI/TBI (if done):** [PLACEHOLDER: ABI value right/left, TBI value]
- **Edema Grade:** [PLACEHOLDER: 0 none / 1+ mild / 2+ moderate / 3+ severe / 4+ pitting]
- **Lymphedema:** [PLACEHOLDER: Present/absent, stage if present]

**Offloading/Compression Devices Currently in Use:**
[PLACEHOLDER: Total contact cast / CAM boot / wedge shoe / wheelchair cushion / specialty mattress / multilayer compression / compression stockings / none]

---

**[ADD ADDITIONAL WOUNDS - WOUND #2, WOUND #3, etc. with same structure above]**

---

### VI. DIAGNOSTICS

**Laboratory Tests:**
{{clinicalLabsImaging}}
- **CBC:** [PLACEHOLDER: WBC, Hgb, Hct, platelets with values and dates]
- **Hemoglobin A1c:** [PLACEHOLDER: A1c % and date]
- **ESR/CRP:** [PLACEHOLDER: ESR mm/hr, CRP mg/L]
- **Albumin/Pre-albumin:** [PLACEHOLDER: Albumin g/dL, pre-albumin mg/dL - nutrition markers]
- **Wound Culture:** [PLACEHOLDER: Culture source, organisms, sensitivities, date]
- **Other Labs:** [PLACEHOLDER: Creatinine, BUN, liver function if relevant]

**Imaging:**
- **X-ray:** [PLACEHOLDER: Body part, findings, osteomyelitis yes/no, date]
- **MRI:** [PLACEHOLDER: Body part, findings, date]
- **Vascular Studies:** [PLACEHOLDER: Doppler ultrasound, ABI/TBI values, venous reflux study findings]
- **Other Imaging:** [PLACEHOLDER: CT, bone scan, ultrasound results]

---

### VII. ASSESSMENT

**Primary Wound Diagnoses:** 
[PLACEHOLDER: ICD-10 diagnosis for each wound - e.g., L89.153 Pressure ulcer of sacral region stage 3, E11.621 Type 2 diabetes with foot ulcer, I83.019 Varicose veins with ulcer]

**Contributing Conditions/Risk Factors:**
[PLACEHOLDER: Pressure from immobility, moisture from incontinence, shear forces, PAD with ABI <0.9, uncontrolled hyperglycemia A1c >8%, malnutrition albumin <3.5, venous insufficiency, lymphedema, neuropathy, immunosuppression]

**Nutrition Screen:**
- **Status:** [PLACEHOLDER: Well nourished / at risk for malnutrition / malnourished]
- **Tool Used:** [PLACEHOLDER: MNA score, MUST score, or clinical assessment]
- **Findings:** [PLACEHOLDER: Albumin, pre-albumin, weight loss %, BMI, dietary intake adequacy]

**Fall Risk:**
- **Level:** [PLACEHOLDER: Low / moderate / high risk from {{riskScores}}]
- **Tool:** [PLACEHOLDER: Morse Fall Scale score, Hendrich II score from {{riskScores}}]

**Overall Impression/Barriers to Healing:**
[PLACEHOLDER: Clinical impression paragraph - wound healing trajectory, major barriers (glycemic control, perfusion, nutrition, pressure relief, infection), prognosis, expected healing timeline, need for advanced therapies]

---

### VIII. PLAN (INITIAL)

#### Local Wound Care (by wound):

**WOUND #1 Management:**

**Cleanser/Topical Agent:**
[PLACEHOLDER: Normal saline / wound cleanser brand / antiseptic solution / antimicrobial ointment]

**Primary Dressing:**
[PLACEHOLDER: Hydrocolloid / foam / alginate / hydrogel / collagen / silver / iodine / NPWT / CTP graft / amnion product - specific brand and size]

**Secondary Dressing/Securement:**
[PLACEHOLDER: Gauze / ABD pad / foam topper / transparent film / wrap / tape type]

**Frequency/Change Instructions:**
[PLACEHOLDER: Change every X days / change when saturated / leave in place for X days / weekly]

**Offloading/Compression Plan:**
[PLACEHOLDER: Total contact cast / CAM walker boot / custom orthotic / wedge shoe / heel suspension boot / multilayer compression wrap / Unna boot / short-stretch bandage / pneumatic compression device / pressure redistribution mattress]

**Debridement Plan:**
- **Type:** [PLACEHOLDER: Sharp/excisional / enzymatic / autolytic / mechanical / biological / ultrasonic]
- **Schedule:** [PLACEHOLDER: Today / weekly / biweekly / as needed when slough present]

**Infection Management:**
[PLACEHOLDER: Topical antimicrobial agent / systemic antibiotic drug and duration / culture-guided therapy / infectious disease consult]

**Moisture/Edge Management/Adjuncts:**
[PLACEHOLDER: Barrier cream / skin protectant / callus debridement / edge advancement technique / growth factor / bioengineered skin / NPWT settings / hyperbaric oxygen referral]

---

#### Systemic/Supportive Care:

**Glycemic & Comorbidity Optimization:**
[PLACEHOLDER: Target A1c <7%, endocrine consult, medication adjustment, blood pressure control target <140/90, lipid management, smoking cessation program]

**Nutrition Orders/Referrals:**
[PLACEHOLDER: Dietitian consult / high-protein diet / vitamin C supplement / zinc / arginine / tube feeding / oral nutritional supplements brand and frequency]

**Pain Management:**
[PLACEHOLDER: Acetaminophen dose and frequency / NSAID / opioid for procedural pain / topical lidocaine / gabapentin for neuropathic pain]

**Therapies/Consults:**
[PLACEHOLDER: Vascular surgery consult / infectious disease consult / endocrinology consult / physical therapy for mobility / occupational therapy for ADLs / lymphedema therapy / podiatry]

---

#### Education & Safety:

**Patient/Caregiver Teaching Topics:**
[PLACEHOLDER: Dressing change technique / signs of infection to report / device care TCC or compression / pressure relief techniques / skin inspection / nutrition importance / glycemic targets / follow-up compliance]

**Return Precautions - Seek Care If:**
[PLACEHOLDER: Fever >100.4°F / increasing redness spreading / purulent drainage / foul odor / worsening pain / dressing falls off / device breaks / wound enlarging / new areas of breakdown]

---

#### Orders/Procedures Performed Today:

{{proceduresPerformed}}
[PLACEHOLDER: Sharp debridement performed - see procedure note / culture obtained / X-ray ordered / compression wrap applied / NPWT initiated / skin substitute applied - see procedure details / referrals placed]

**Follow-Up Interval:** [PLACEHOLDER: 1 week / 2 weeks / 1 month / as needed]

**Time-Out/Consent (if procedure performed):**
[PLACEHOLDER: Time-out performed yes/no / consent obtained verbal/written / risks/benefits discussed]

**Billing/Coding Anchors:**
[PLACEHOLDER: E/M level 99203-99205 new or 99213-99215 established / debridement CPT 11042-11047 / application of skin substitute 15271-15278 / compression 29581 / NPWT 97605-97606]

**Signature/Attestation:**
[PLACEHOLDER: Electronically signed by {{providerRole}}, date/time]

---END INITIAL WOUND CARE EVALUATION---


---BEGIN FOLLOW-UP WOUND CARE VISIT---

## FOLLOW-UP WOUND CARE VISIT

### I. HEADER

**Patient:** {{patientName}} • **MRN:** [PLACEHOLDER: MRN] • **DOS:** [PLACEHOLDER: Date of service]

**Provider/Role:** [PLACEHOLDER: Provider name] / {{providerRole}} • **Visit Type:** Follow-Up Wound Care

---

### II. INTERVAL HISTORY (Since Last Visit)

**Response Since Last Visit:**
[PLACEHOLDER: Improved significantly / slight improvement / unchanged / slight worsening / significantly worse]

**Interval Symptoms:**
- **Pain:** [PLACEHOLDER: Increased / decreased / unchanged, current 0-10 score]
- **Drainage:** [PLACEHOLDER: Increased / decreased / unchanged, amount and character]
- **Odor:** [PLACEHOLDER: Resolved / improved / unchanged / worse]
- **Fever/Chills:** [PLACEHOLDER: None / present with temp, treated how]

**Dressing Tolerance & Adherence:**
[PLACEHOLDER: Dressing changes performed as ordered yes/no, frequency actually done, any issues with supplies or technique]

**Offloading/Compression Adherence:**
[PLACEHOLDER: Device worn as prescribed yes/no, hours per day, any skin issues from device, patient compliance barriers]

**New Events/Complications Since Last Visit:**
[PLACEHOLDER: New trauma / maceration developed / contact dermatitis / hospitalization / ED visit / new medications / falls]

**Medication/Allergy Changes:**
[PLACEHOLDER: New medications added, discontinued medications, new allergies discovered]

---

### III. OBJECTIVE

#### Vitals:
- **BP:** [PLACEHOLDER: BP mmHg]
- **HR:** [PLACEHOLDER: HR bpm]
- **RR:** [PLACEHOLDER: RR]
- **Temp:** [PLACEHOLDER: Temp °F]
- **SpO₂:** [PLACEHOLDER: SpO₂ %]
- **BMI:** [PLACEHOLDER: BMI - note weight change]

**Focused Exam Notes:**
[PLACEHOLDER: General appearance, cardiovascular pulses and edema, respiratory status, skin condition, device fit and skin integrity under devices]

---

### IV. PER-WOUND RE-ASSESSMENT

**[Repeat for EACH wound being followed]**

#### WOUND #1 REASSESSMENT

**Wound ID/Location:** [PLACEHOLDER: Wound #1 identifier] — [PLACEHOLDER: Anatomical location]

**Current Measurements:**
- **Length:** [PLACEHOLDER: Length cm] cm
- **Width:** [PLACEHOLDER: Width cm] cm  
- **Depth:** [PLACEHOLDER: Depth cm] cm
- **Area:** [PLACEHOLDER: Area cm²] cm²
- **Volume:** [PLACEHOLDER: Volume cm³] cm³

**Change from Last Visit:**
- **Area % Change:** [PLACEHOLDER: +/- X%] % (positive = larger, negative = smaller)
- **Volume % Change:** [PLACEHOLDER: +/- X%] %
- **Overall Trend:** [PLACEHOLDER: Improving / stable / deteriorating]

**Edges/Periwound Today:**
[PLACEHOLDER: Maceration resolved/present, erythema improved/unchanged/worse, induration, callus status, edge advancement]

**Bed Tissue Composition Today:**
- **Granulation:** [PLACEHOLDER: %]%
- **Slough:** [PLACEHOLDER: %]%
- **Eschar:** [PLACEHOLDER: %]%
- **Epithelialization:** [PLACEHOLDER: %]%

**Exudate Today:**
- **Amount:** [PLACEHOLDER: None/scant/light/moderate/heavy]
- **Type:** [PLACEHOLDER: Serous/sanguineous/serosanguineous/purulent]
- **Odor:** [PLACEHOLDER: None/mild/moderate/foul]

**Undermining/Tunneling Today:**
[PLACEHOLDER: Clock positions, depth in cm, improved/unchanged/worse from last visit]

**Pain at Site Today (0-10):** [PLACEHOLDER: Pain score]

**Infection Indicators Today:**
[PLACEHOLDER: Erythema extent, warmth, purulence, biofilm, friable tissue, systemic signs - improved/resolved/present/worse]

**Offloading/Compression Status Today:**
[PLACEHOLDER: Device intact yes/no, skin under device intact, wearing compliance, adjustments needed]

**Assessment for This Wound:**
[PLACEHOLDER: Wound healing as expected / healing stalled - plateau in size / deteriorating - increasing size or infection / barriers to healing identified - poor glycemic control, inadequate offloading, infection, malnutrition, non-adherence]

---

**[REPEAT ABOVE BLOCK FOR WOUND #2, WOUND #3, etc.]**

---

### V. DIAGNOSTICS REVIEWED/ORDERED

**Labs/Cultures:**
[PLACEHOLDER: Recent lab results - A1c, albumin, CBC, wound culture results reviewed, new labs ordered today]

**Imaging/Vascular Studies:**
[PLACEHOLDER: X-ray results reviewed, new imaging ordered, ABI/Doppler results, vascular consult recommendations]

**External Notes Reviewed:**
[PLACEHOLDER: Home health nursing notes, hospital discharge summary, specialist consult notes reviewed]

---

### VI. PLAN (FOLLOW-UP)

#### Local Care Updates (by wound):

**WOUND #1 Plan Today:**

**Debridement Performed Today:**
[PLACEHOLDER: Sharp debridement performed yes/no, tissue type removed, depth, extent, bleeding controlled with, specimen sent yes/no - see detailed procedure note if extensive]

**Dressing Changes:**
[PLACEHOLDER: Continue current dressing regimen / change to new primary dressing type and reason / change frequency to X days]

**Adjuncts Added/Changed:**
[PLACEHOLDER: Initiate NPWT settings / apply cellular/tissue product brand and size / add antimicrobial agent / chemical cautery for hypergranulation / edge debridement technique]

**Compression/Offloading Adjustments:**
[PLACEHOLDER: Reapply compression wrap / adjust CAM boot fit / transition to new offloading device / discontinue device - wound healed]

**Infection Management:**
[PLACEHOLDER: Continue current antibiotic / change antibiotic based on culture / start topical antimicrobial / infectious disease recommendations implemented]

**Pain/Symptom Control:**
[PLACEHOLDER: Continue current pain regimen / add medication / adjust dose / pre-medicate before dressing changes]

---

#### Systemic/Supportive Care:

**Glycemic/Comorbidity Management:**
[PLACEHOLDER: A1c improved to X% / endocrine adjustment made / BP control improved / lipids at target / smoking cessation progress]

**Nutrition Support:**
[PLACEHOLDER: Albumin improved to X / continue high-protein supplements / dietitian follow-up recommendations / weight stable or gaining]

**Edema/Lymphedema Control:**
[PLACEHOLDER: Compression therapy effectiveness / lymphedema therapy sessions / diuretic adjustment]

---

#### Education Reinforced:

[PLACEHOLDER: Reviewed signs of infection / reinforced dressing technique / emphasized offloading compliance / discussed nutrition goals / smoking cessation counseling]

---

#### Referrals/Care Coordination:

[PLACEHOLDER: Placed referral to vascular surgery / scheduled lymphedema therapy / coordinated with home health / ordered DME supplies / social work consult for barriers]

---

**Follow-Up Interval:** [PLACEHOLDER: Return in 1 week / 2 weeks / 1 month / as needed / discharge to primary care - wound healed]

**Billing/Coding Anchors:**
[PLACEHOLDER: E/M level 99212-99215 / debridement CPT codes 11042-11047 / application of graft 15271-15278 / NPWT 97605-97606 / compression 29581]

**Signature/Attestation:**
[PLACEHOLDER: Electronically signed by {{providerRole}}, date/time]

---END FOLLOW-UP WOUND CARE VISIT---

**FORMATTING RULES:**
1. Use ## for main section headers
2. Use ### for subsection headers
3. Use **bold** for field labels
4. Use bullet points with - for lists
5. Each major section separated by ---
6. Keep all measurements with units (cm, %, mmHg, etc.)
7. Use exact placeholder format: [PLACEHOLDER: description]
8. Make clinical narrative placeholders detailed and specific

Generate the complete wound care note now following this structure EXACTLY.
  `,
});

export async function generateWoundCareNote(
  input: GenerateWoundCareNoteInput
): Promise<GenerateWoundCareNoteOutput> {
  console.log('🩹 Generating Wound Care Note with input:', JSON.stringify(input, null, 2));
  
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

