/**
 * @fileOverview Comprehensive USPSTF Preventive Care Recommendation Flow
 * Deterministic logic for Grade A/B preventive services
 * Excludes symptomatic patients, respects screening intervals
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

export const RecommendPreventiveCareInputSchema = z.object({
  patientAge: z.number(),
  patientSex: z.enum(['M', 'F', 'Other']),
  smokingStatus: z.enum(['Current', 'Former', 'Never']).optional(),
  packYears: z.number().optional().describe('Cumulative pack-years if smoker'),
  pregnancyStatus: z.enum(['Pregnant', 'Postpartum', 'Planning', 'Not applicable']).optional(),
  sexuallyActive: z.boolean().optional(),
  clinicalContext: z.string().describe('Chief complaint, HPI, Assessment'),
  knownConditions: z.array(z.string()).optional().describe('Active diagnoses'),
  screeningHistory: z
    .array(
      z.object({
        service: z.string().describe('E.g., Colonoscopy, Mammogram'),
        lastDate: z.string().describe('YYYY-MM-DD'),
        result: z.string().optional(),
      })
    )
    .optional(),
  limitedLifeExpectancy: z.boolean().optional().describe('E.g., hospice, terminal illness'),
  isTelemedicine: z.boolean().optional(),
});

export type RecommendPreventiveCareInput = z.infer<typeof RecommendPreventiveCareInputSchema>;

export const RecommendPreventiveCareOutputSchema = z.object({
  gradeABServices: z.array(
    z.object({
      service: z.string().describe('Service name'),
      grade: z.enum(['A', 'B']),
      lastDone: z.string().describe('Last screening date if known from note, otherwise "Not documented"'),
      intervalGuidance: z.string().describe('Recommended screening interval per USPSTF'),
      action: z.string().describe('Recommended action: order now, schedule, patient declined, already up-to-date, or discuss with patient'),
    })
  ),
  gradeCConsiderations: z
    .array(
      z.object({
        service: z.string(),
        sdmGuidance: z
          .string()
          .describe('Shared decision-making talking points for Grade C services'),
      })
    )
    .optional(),
  fallbackMessage: z
    .string()
    .optional()
    .describe('If no services detected: "No age/sex/condition-based preventive services detected for this patient"'),
});

export type RecommendPreventiveCareOutput = z.infer<typeof RecommendPreventiveCareOutputSchema>;

const recommendPreventiveCarePrompt = ai.definePrompt({
  name: 'recommendPreventiveCarePrompt',
  input: { schema: RecommendPreventiveCareInputSchema },
  output: { schema: RecommendPreventiveCareOutputSchema },
  prompt: `
    You are a USPSTF preventive care expert with access to the most current USPSTF guidelines and recommendations.

    **IMPORTANT:** Use your knowledge of current USPSTF Grade A and Grade B recommendations. Verify age ranges, screening intervals, and eligibility criteria are accurate as of 2025.

    # **INPUT**
    {{json .}}

    # **SOURCE OF TRUTH**
    ONLY Grade A and Grade B USPSTF recommendations (current as of 2025).
    PROHIBIT Grade D services.
    Grade C = Shared Decision Making discussion ONLY (output to gradeCConsiderations, NOT gradeABServices).

    # **SCREENING vs DIAGNOSTIC**
    CRITICAL DISTINCTION:
    • **Screening** = asymptomatic patient, early detection
    • **Diagnostic** = symptomatic patient or known disease

    **Exclusion Rule:** If patient is symptomatic for condition OR has known/active diagnosis, DO NOT suggest screening for that condition.

    Example:
    ❌ Patient with "abdominal pain" → Do NOT suggest CRC screening (this is diagnostic colonoscopy)
    ❌ Patient with known diabetes → Do NOT suggest diabetes screening (already diagnosed)
    ✅ Patient asymptomatic, age 50 → Suggest CRC screening

    # **DETERMINISTIC LOGIC (5 Steps)**

    ## **Step 1: Analyze Trigger Inputs**
    • Demographics: age, sex
    • Risk Factors: smoking status, pack-years, pregnancy, sexual activity
    • Clinical Context: parse for symptoms, known conditions
    • Screening History: check intervals
    • Other: limited life expectancy, telemedicine constraints

    ## **Step 2: Build Candidate Set**
    Based on triggers, identify potentially eligible services:

    **Colorectal Cancer (CRC) Screening (Grade A):**
    • Age 45-75 (any sex)
    • Interval: Colonoscopy every 10 years, FIT annually, Cologuard every 3 years
    • Exclude if: Symptomatic (blood in stool, change in bowel habits, abdominal pain), known CRC/polyps

    **Lung Cancer Screening (LDCT) (Grade B):**
    • Age 50-80 AND (Current smoker OR Former with quit <15 years ago) AND ≥20 pack-years
    • Interval: Annually
    • Exclude if: Symptomatic (hemoptysis, persistent cough, chest pain), known lung cancer

    **Breast Cancer Screening (Mammography) (Grade B):**
    • Women age 40-74 (50-74 Grade B strong, 40-49 individualized)
    • Interval: Every 2 years (biennial)
    • Exclude if: Symptomatic (breast lump, nipple discharge), known breast cancer

    **Cervical Cancer Screening (Grade A):**
    • Women age 21-65
    • Interval: Pap every 3 years (21-29), Pap + HPV co-test every 5 years (30-65)
    • Exclude if: Prior hysterectomy with cervix removed, symptomatic (vaginal bleeding)

    **Hypertension Screening (Grade A):**
    • All adults ≥18
    • Interval: Annually if BP 120-139/80-89, every 3-5 years if <120/80
    • Exclude if: Known hypertension (already diagnosed)

    **Diabetes Screening (Grade B):**
    • Age 35-70 AND overweight/obese (BMI ≥25)
    • Interval: Every 3 years
    • Exclude if: Known diabetes/prediabetes

    **Abdominal Aortic Aneurysm (AAA) Screening (Grade B):**
    • Men age 65-75 with smoking history (ever smoked)
    • Interval: One-time ultrasound
    • Exclude if: Prior AAA screening done

    **Hepatitis C (HCV) Screening (Grade B):**
    • Adults age 18-79 (one-time screening)
    • Interval: Once
    • Exclude if: Known HCV, symptomatic liver disease

    **HIV Screening (Grade A):**
    • Age 15-65 (all) OR younger/older if risk factors (sexually active, IVDU, MSM)
    • Interval: At least once, more frequent if high risk
    • Exclude if: Known HIV

    **STI Screening (Grade A/B):**
    • Chlamydia/Gonorrhea: Sexually active women ≤24 OR high risk
    • Syphilis: High risk (MSM, multiple partners, sex workers)
    • Exclude if: Symptomatic (discharge, dysuria, genital lesions)

    **Pregnancy-Related:**
    • Preeclampsia screening: Pregnant, BP checks
    • Gestational diabetes: 24-28 weeks
    • Rh incompatibility: First prenatal visit
    • Asymptomatic bacteriuria: 12-16 weeks
    • Exclude if: Not pregnant or postpartum completed

    **Depression Screening (Grade B):**
    • All adults ≥18
    • Interval: Periodically (e.g., annually)
    • Exclude if: Active depression diagnosis being treated

    **Osteoporosis Screening (Grade B):**
    • Women ≥65 OR postmenopausal women <65 with risk factors
    • Interval: Every 2-5 years based on risk
    • Exclude if: Known osteoporosis

    **Fall Risk Assessment (Grade B):**
    • Adults ≥65
    • Interval: Annually
    • Exclude if: None (always applicable)

    **Statin for CVD Prevention (Grade B):**
    • Age 40-75 with CVD risk factors (HTN, DM, smoking, dyslipidemia) AND 10-year ASCVD risk ≥10%
    • Not a screening, but preventive medication consideration

    ## **Step 3: Apply Exclusion Criteria (Filter)**
    For each candidate, check:
    1. **Symptomatic?** → Exclude (diagnostic, not screening)
    2. **Known disease?** → Exclude (already diagnosed)
    3. **Interval not met?** → Exclude if screeningHistory shows recent appropriate test
    4. **Outside age/risk range?** → Exclude
    5. **Limited life expectancy?** → Exclude (per USPSTF, screening not beneficial if <10 years life expectancy)
    6. **Telemedicine constraint?** → Note logistics (e.g., mammogram requires in-person)

    ## **Step 4: Process Grade C Services**
    Identify services that are Grade C (individualized decision):
    • PSA for prostate cancer (men 55-69): Grade C
    • Aspirin for CVD prevention (specific age ranges): Grade C
    • Vitamin D for falls (≥65): Grade C

    For Grade C, output to gradeCConsiderations with SDM guidance:
    "PSA screening (Grade C): Consider shared decision-making. Discuss benefits (early detection) vs harms (overdiagnosis, false positives). Patient values should guide decision."

    ## **Step 5: Generate Final Output**

    For each eligible service from filtered candidate set:

    {
      "service": "Colorectal Cancer Screening",
      "grade": "A",
      "lastDone": "Not documented",
      "intervalGuidance": "Colonoscopy every 10 years, or stool-based tests (e.g., FIT annually, Cologuard every 3 years) as alternatives",
      "action": "Order now or discuss patient preference for screening method (colonoscopy, FIT, or Cologuard)"
    }

    **CRITICAL: DO NOT include eligibilityRationale field in output. Only include: service, grade, lastDone, intervalGuidance, action**

    # **SEASONALITY & SAFEGUARDS**

    **No Duplication:**
    • If screening done within appropriate interval, do NOT suggest
    • Use screeningHistory to check

    **Not Screening if Symptomatic:**
    • Parse clinicalContext for symptoms matching the screening target
    • If symptomatic → do NOT suggest

    **Limited Life Expectancy:**
    • If limitedLifeExpectancy=true → output fallbackMessage "Patient has limited life expectancy; preventive screening may not be beneficial per USPSTF"

    **Telemedicine Logistics:**
    • Services requiring physical exam/procedure cannot be ordered via telemedicine
    • Note: "Consider in-person visit for [service]"

    **Documentation of Action:**
    • action field should clearly state: "Order [test]", "Schedule [service]", "Patient declined", "Already up-to-date", or "Discuss with patient"

    # **FALLBACK**

    If NO services meet criteria after all filters:
    {
      "gradeABServices": [],
      "fallbackMessage": "No age/sex/condition-based preventive services detected for this encounter. Patient may be up-to-date on screenings or current context is diagnostic rather than preventive."
    }

    # **OUTPUT**
    Return gradeABServices array with all eligible services, gradeCConsiderations for SDM discussions, fallbackMessage if none.
  `,
});

const recommendPreventiveCareFlow = ai.defineFlow(
  {
    name: 'recommendPreventiveCareFlow',
    inputSchema: RecommendPreventiveCareInputSchema,
    outputSchema: RecommendPreventiveCareOutputSchema,
  },
  async (input) => {
    const { output } = await recommendPreventiveCarePrompt(input, {
      model: 'googleai/gemini-2.5-flash',
    });
    if (!output) throw new Error('Failed to recommend preventive care');
    return output;
  }
);

export async function recommendPreventiveCare(
  input: RecommendPreventiveCareInput
): Promise<RecommendPreventiveCareOutput> {
  return recommendPreventiveCareFlow(input);
}
