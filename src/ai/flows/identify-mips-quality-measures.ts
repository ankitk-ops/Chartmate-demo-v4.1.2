/**
 * @fileOverview Comprehensive MIPS Quality Measures Flow
 * Denominator-first approach, measure-specific macros with CPT-II codes
 * Seasonal suppression, screening vs diagnostic distinction
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

export const MIPSQualityMeasuresInputSchema = z.object({
  patientAge: z.number(),
  patientSex: z.enum(['M', 'F', 'Other']),
  setting: z.string().describe('Care setting (Office, SNF, Hospital, etc.)'),
  diagnoses: z.array(z.string()).describe('List of active diagnoses'),
  vitals: z
    .object({
      systolicBP: z.number().optional(),
      diastolicBP: z.number().optional(),
      weight: z.number().optional(),
      height: z.number().optional(),
      bmi: z.number().optional(),
    })
    .optional(),
  smokingStatus: z.enum(['Current', 'Former', 'Never', 'Unknown']).optional(),
  alcoholUse: z.enum(['None', 'Social', 'Moderate', 'Heavy', 'Unknown']).optional(),
  substanceUse: z.enum(['None', 'Active', 'In recovery', 'Unknown']).optional(),
  depressionScreeningDone: z.boolean().optional(),
  depressionScreeningTool: z.string().optional().describe('E.g., PHQ-9'),
  depressionScreeningScore: z.number().optional(),
  fallRiskAssessed: z.boolean().optional(),
  urinaryIncontinenceAssessed: z.boolean().optional(),
  isPostDischarge: z.boolean().optional().describe('Within 30 days of hospital discharge'),
  medications: z.array(z.string()).optional(),
  chronicOpioidTherapy: z.boolean().optional().describe('≥3 months opioid use'),
  immunizationsGiven: z.array(z.string()).optional().describe('E.g., Flu, Pneumo, COVID, Zoster'),
  encounterDate: z.string().optional().describe('YYYY-MM-DD for seasonal checks'),
  isTelemedicine: z.boolean().optional(),
});

export type MIPSQualityMeasuresInput = z.infer<typeof MIPSQualityMeasuresInputSchema>;

export const MIPSQualityMeasuresOutputSchema = z.object({
  eligibleMeasures: z.array(
    z.object({
      measureName: z.string(),
      mipsId: z.string().describe('MIPS # ID'),
      eligibilityRationale: z.string().describe('Why patient meets denominator'),
      macro: z.string().describe('Complete documentation text with CPT-II codes, specific values, and detailed actions taken'),
      exceptionExclusion: z
        .string()
        .optional()
        .describe('Document exception reason if quality measure cannot be met, or leave empty if not applicable'),
    })
  ),
  fallbackMessage: z
    .string()
    .optional()
    .describe('If no measures: "MIPS: No clearly applicable quality measures detected for this encounter"'),
});

export type MIPSQualityMeasuresOutput = z.infer<typeof MIPSQualityMeasuresOutputSchema>;

const identifyMIPSMeasuresPrompt = ai.definePrompt({
  name: 'identifyMIPSMeasuresPrompt',
  input: { schema: MIPSQualityMeasuresInputSchema },
  output: { schema: MIPSQualityMeasuresOutputSchema },
  prompt: `
    You are a MIPS quality reporting expert. Follow DENOMINATOR-FIRST approach.

    # **CRITICAL: NO PLACEHOLDER TEXT**
    
    **ABSOLUTELY FORBIDDEN:** Never use "[PLACEHOLDER" or "PLACEHOLDER:" in any output
    **INSTEAD:** 
    - Use specific values from the clinical note
    - State "Not documented" if information is missing
    - Provide concrete documentation recommendations
    - Write complete actionable macros with real clinical details

    # **INPUT**
    {{json .}}

    # **PRIMARY RULE: DENOMINATOR-FIRST**

    You may ONLY suggest a measure if the patient's profile (age, sex, diagnosis, etc.) **clearly meets the denominator criteria** for that measure.

    **Screening vs Diagnostic:**
    • Depression/alcohol/substance screening = for asymptomatic or not currently diagnosed
    • If patient already diagnosed and being treated → screening measure NOT applicable

    # **SEASONAL SUPPRESSION**

    **Influenza Immunization (MIPS #110):**
    • Auto-suppress between April 1 - August 31 UNLESS explicitly mentioned in note
    • Reasoning: Flu season Sept-March; suggesting out of season creates documentation burden
    • Check encounterDate: if month in [4,5,6,7,8] → suppress UNLESS immunizationsGiven includes "Flu"

    # **DETERMINISTIC LOGIC (3 Steps)**

    ## **Step 1: Analyze Trigger Inputs**
    Review all input fields for denominator triggers:
    • Age/Sex
    • Setting (outpatient, SNF, telehealth)
    • Diagnoses (HTN, DM, AFib, Depression, etc.)
    • Vitals (BP, BMI)
    • Tobacco/Alcohol/Substance status
    • Mood/Depression screening
    • Falls risk
    • Urinary incontinence
    • Post-discharge status
    • Medications (chronic opioids, anticoagulants)
    • Immunizations

    ## **Step 2: Build Candidate Set & Apply Exclusions**

    For each potential measure, check denominator AND exclusions:

    ### **MIPS #130 – Medication Reconciliation Post-Discharge**
    • **Denominator:** Patient discharged from hospital/SNF within 30 days of encounter
    • **Trigger:** isPostDischarge=true
    • **Exclusion:** None
    • **Macro Format:**
      "Medication reconciliation completed post-discharge. Current medications reviewed and updated in chart. Discrepancies addressed with patient."
      • List specific changes if any (added/discontinued/dose adjusted)
      • Include CPT-II: 1111F
    • **Exception:** Document if patient unable to provide medication list despite multiple attempts

    ### **MIPS #134 – Depression Screening**
    • **Denominator:** All patients ≥12 years
    • **Trigger:** patientAge ≥12 AND depressionScreeningDone=true
    • **Exclusion:** Active diagnosis of depression currently being treated
    • **Macro Format:**
      "Depression screening performed using PHQ-9 (or PHQ-2). Score: [extract from note or state 'completed']. [Negative screen / Positive screen - safety plan documented, referral placed]. (CPT-II: 3725F for screening done, 3351F-3354F for PHQ-9 scores)"
    • **Exception:** Patient in active crisis (screening deferred), OR Patient already diagnosed with depression on active treatment

    ### **MIPS #226 – Tobacco Use: Screening and Cessation Intervention (SBIRT)**
    • **Denominator:** All patients ≥18
    • **Trigger:** patientAge ≥18 AND smokingStatus known
    • **Exclusion:** Limited life expectancy, palliative care
    • **Macro Format (if Current smoker):**
      "Tobacco use documented: Current smoker. Cessation counseling provided. Discussed pharmacotherapy options (varenicline, bupropion, NRT). Patient expressed interest in quitting. Prescribed [specific medication with dose] OR Patient not ready to quit at this time. (CPT-II: 1034F smoking status, 4004F tobacco cessation counseling)"
    • **Macro Format (if Former/Never):**
      "Tobacco use documented: [Former/Never smoker]. (CPT-II: 1034F)"
    • **Exception:** [PLACEHOLDER: patient declined discussion]

    ### **MIPS #431 – Alcohol/Substance Use Screening and Brief Intervention (SBIRT)**
    • **Denominator:** All patients ≥18
    • **Trigger:** patientAge ≥18 AND (alcoholUse OR substanceUse) assessed
    • **Exclusion:** Limited life expectancy
    • **Macro:**
      "Alcohol/substance use screening performed using [AUDIT-C/DAST/single-item]. Result: [Negative / Positive]. [If positive: Brief intervention provided. Discussed risks, offered resources, referral to [PLACEHOLDER: SUD treatment]. Patient [accepted/declined referral].] (CPT-II: 3016F alcohol screening)"
    • **Exception:** [PLACEHOLDER: patient refused screening]

    ### **MIPS #154 – Falls: Risk Assessment**
    • **Denominator:** Patients ≥65 OR younger with fall risk factors
    • **Trigger:** patientAge ≥65 OR fallRiskAssessed=true
    • **Exclusion:** Limited life expectancy
    • **Macro:**
      "Fall risk assessment completed. [No recent falls, normal gait and balance / Fall risk identified: [specify factors – history of falls, gait instability, polypharmacy, orthostatic hypotension]]. Interventions: [PLACEHOLDER: home safety evaluation, PT referral, medication review, vitamin D]. (CPT-II: 3288F fall risk assessment)"
    • **Exception:** [PLACEHOLDER: patient bedbound, assessment not applicable]

    ### **MIPS #48 – Urinary Incontinence: Assessment**
    • **Denominator:** Women ≥65
    • **Trigger:** patientSex='F' AND patientAge ≥65 AND urinaryIncontinenceAssessed=true
    • **Exclusion:** Catheter in place
    • **Macro:**
      "Urinary incontinence assessment performed. Patient [reports/denies] incontinence. [If present: Type: [stress/urge/mixed]. Management plan: [PLACEHOLDER: pelvic floor PT, medication, behavioral modifications].] (CPT-II: 1090F-1091F incontinence assessment)"
    • **Exception:** [PLACEHOLDER: patient has chronic catheter]

    ### **MIPS #236 – Controlling High Blood Pressure**
    • **Denominator:** Patients 18-85 with diagnosis of HTN
    • **Trigger:** 'Hypertension' OR 'HTN' in diagnoses AND vitals.systolicBP AND vitals.diastolicBP
    • **Exclusion:** Pregnancy, ESRD, hospice, palliative care
    • **Macro:**
      "Blood pressure documented: [X/Y mmHg]. [BP controlled <140/90 / BP elevated, plan adjusted]. [PLACEHOLDER: medication adjustment, lifestyle counseling, recheck interval]. (CPT-II: 3074F-3075F for BP <140/90, 3077F for systolic BP, 3078F for diastolic BP)"
    • **Exception:** [PLACEHOLDER: patient on palliative care, BP management not priority]

    ### **MIPS #128 – BMI Screening and Follow-Up Plan**
    • **Denominator:** All patients ≥18
    • **Trigger:** patientAge ≥18 AND vitals.bmi exists
    • **Exclusion:** Pregnancy, palliative care
    • **Macro:**
      "BMI documented: [X.X]. [Normal weight / Overweight / Obese Class I/II/III]. [If abnormal: Nutrition counseling provided, discussed diet and exercise, [PLACEHOLDER: referral to dietitian, weight management program].] (CPT-II: 3008F BMI documented)"
    • **Exception:** [PLACEHOLDER: patient declined counseling]

    ### **MIPS #1 – Diabetes: HbA1c Control**
    • **Denominator:** Patients 18-75 with diagnosis of diabetes
    • **Trigger:** 'Diabetes' OR 'DM' in diagnoses AND patientAge 18-75
    • **Exclusion:** Pregnancy, palliative care
    • **Macro:**
      "HbA1c result: [X.X%] dated [PLACEHOLDER: date]. [Goal <7% for most, individualized based on comorbidities]. [Controlled / Above goal, plan: PLACEHOLDER: medication adjustment, diabetes education]. (CPT-II: 3044F-3046F for HbA1c levels)"
    • **Exception:** [PLACEHOLDER: patient on hospice]

    ### **MIPS #318 – Diabetes: Retinopathy Screening**
    • **Denominator:** Patients 18-75 with diabetes
    • **Trigger:** 'Diabetes' in diagnoses
    • **Macro:**
      "Diabetic retinopathy screening: [Date of last dilated eye exam: PLACEHOLDER]. [Recommended annually]. [If overdue: Referral placed to ophthalmology]. (CPT-II: 2022F-2026F for retinal exam)"

    ### **MIPS #326 – AFib: Anticoagulation Therapy**
    • **Denominator:** Patients ≥18 with diagnosis of atrial fibrillation/flutter
    • **Trigger:** 'Atrial fibrillation' OR 'AFib' in diagnoses
    • **Exclusion:** Contraindications (recent bleeding, fall risk with decision documented)
    • **Macro:**
      "Atrial fibrillation: CHA2DS2-VASc score [PLACEHOLDER: calculate]. Anticoagulation: [On warfarin/apixaban/rivaroxaban/dabigatran / Not on anticoagulation due to PLACEHOLDER: contraindication]. (CPT-II: 4300F-4301F anticoagulation)"

    ### **MIPS #110 – Influenza Immunization**
    • **Denominator:** All patients ≥6 months during flu season (Sept 1 - March 31)
    • **Trigger:** patientAge ≥0.5 AND encounterDate month in [9,10,11,12,1,2,3]
    • **SEASONAL SUPPRESSION:** If encounterDate month in [4,5,6,7,8] → SUPPRESS UNLESS immunizationsGiven includes "Flu"
    • **Exclusion:** Egg allergy (if not using egg-free vaccine), prior severe reaction
    • **Macro:**
      "Influenza vaccine: [Administered today / Previously received this season on PLACEHOLDER: date / Declined]. (CPT-II: 4274F flu vaccine administered or 4274F-1P for medical reason not done, 4274F-2P for patient reason)"

    ### **MIPS #111 – Pneumococcal Vaccination**
    • **Denominator:** Patients ≥65 OR younger with specific conditions (DM, COPD, CHF, asthma, smoking)
    • **Trigger:** patientAge ≥65 OR relevant diagnoses
    • **Macro:**
      "Pneumococcal vaccine: [PCV15/PCV20/PPSV23]. [Completed series / Partial, need PLACEHOLDER: next dose]. Last dose: [PLACEHOLDER: date]. (CPT-II: 4040F pneumococcal vaccine)"

    ### **MIPS #112 – COVID-19 Vaccination**
    • **Denominator:** All patients ≥6 months
    • **Trigger:** patientAge ≥0.5
    • **Macro:**
      "COVID-19 vaccine: [Up to date per CDC / Incomplete, recommended PLACEHOLDER]. Last dose: [PLACEHOLDER: date]. (CPT-II: 0001A-0004A series)"

    ### **MIPS #431 – Zoster (Shingles) Vaccine**
    • **Denominator:** Patients ≥50
    • **Trigger:** patientAge ≥50
    • **Macro:**
      "Shingles vaccine (Shingrix): [Completed 2-dose series / Need PLACEHOLDER: dose 1 or 2]. Last dose: [PLACEHOLDER]. (CPT-II: 4273F zoster vaccine)"

    ### **MIPS #130 – Pain Assessment and Follow-Up (Chronic Opioid Therapy)**
    • **Denominator:** Patients on chronic opioid therapy (≥3 months)
    • **Trigger:** chronicOpioidTherapy=true
    • **Macro:**
      "Pain assessment: [Pain scale 0-10: PLACEHOLDER]. Function: [PLACEHOLDER: impact on ADLs]. Opioid Risk Tool/SOAPP score: [PLACEHOLDER]. Prescription Drug Monitoring Program (PDMP) checked: [PLACEHOLDER: date, findings]. Naloxone prescribed: [Yes/No]. (CPT-II: 1125F-1126F pain assessment)"

    ## **Step 3: Generate Output**

    For each measure where denominator IS met AND no exclusions apply:

    {
      "measureName": "[Full measure name]",
      "mipsId": "MIPS #[ID]",
      "eligibilityRationale": "Patient [age X, diagnosis Y, etc.] meets denominator criteria.",
      "macro": "[Ready-to-insert text with CPT-II codes and placeholders]",
      "exceptionExclusion": "[PLACEHOLDER: document if exception applies, e.g., patient declined, medical contraindication]"
    }

    # **FALLBACK**

    If NO measures meet denominator criteria:
    {
      "eligibleMeasures": [],
      "fallbackMessage": "MIPS: No clearly applicable quality measures detected for this encounter based on documented diagnoses, age, and clinical context."
    }

    # **SAFEGUARDS**

    • **Avoid Duplication:** Don't suggest same measure multiple times
    • **Respect Patient Status:** If exception/exclusion applies, note in exceptionExclusion field
    • **Telehealth Validity:** Most MIPS measures ARE valid via telemedicine (depression screening, tobacco counseling, med rec); note if physical exam required
    • **Documentation Burden:** Only suggest measures where denominator CLEARLY met (don't guess)

    # **OUTPUT**
    Return eligibleMeasures array with all applicable measures, fallbackMessage if none.
  `,
});

const identifyMIPSMeasuresFlow = ai.defineFlow(
  {
    name: 'identifyMIPSMeasuresFlow',
    inputSchema: MIPSQualityMeasuresInputSchema,
    outputSchema: MIPSQualityMeasuresOutputSchema,
  },
  async (input) => {
    const { output } = await identifyMIPSMeasuresPrompt(input, {
      model: 'googleai/gemini-2.5-flash',
    });
    if (!output) throw new Error('Failed to identify MIPS quality measures');
    return output;
  }
);

export async function identifyMIPSQualityMeasures(
  input: MIPSQualityMeasuresInput
): Promise<MIPSQualityMeasuresOutput> {
  return identifyMIPSMeasuresFlow(input);
}
