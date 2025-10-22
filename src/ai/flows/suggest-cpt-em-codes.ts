/**
 * @fileOverview Comprehensive CPT/E&M Code Suggestion Flow
 * Determines E/M codes based on MDM level or time, includes add-ons and modifiers
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

export const SuggestCPTEMInputSchema = z.object({
  clinicalNote: z.string().describe('Complete clinical note'),
  assessmentSection: z.string().describe('Assessment section for MDM analysis'),
  setting: z.string().describe('Care setting (Office, SNF, Hospital IP, ED, etc.)'),
  noteType: z.string().optional().describe('Note type (new/established/admit/subsequent/discharge)'),
  timeSpentMinutes: z.number().optional().describe('Total time spent if time-based billing'),
  patientAge: z.number().optional(),
  useTimeBasis: z.boolean().optional().describe('True if user wants time-based billing'),
  chronicConditions: z.array(z.string()).optional(),
  screeningToolsUsed: z.array(z.string()).optional().describe('E.g., PHQ-9, GAD-7'),
  isTelemedicine: z.boolean().optional(),
});

export type SuggestCPTEMInput = z.infer<typeof SuggestCPTEMInputSchema>;

export const SuggestCPTEMOutputSchema = z.object({
  primaryEM: z.object({
    code: z.string().describe('Primary E/M CPT code'),
    description: z.string(),
    basis: z.enum(['MDM', 'Time']).default('MDM').describe('Billing basis'),
    mdmLevel: z.enum(['Straightforward', 'Low', 'Moderate', 'High']).optional(),
    mdmJustification: z.string().optional().describe('Why this MDM level'),
    billingDocumentation: z.string().default('Documentation pending').describe('Comprehensive billing macro with MDM complexity analysis, problem count, data reviewed, risk level, and time if applicable'),
    timeMinutes: z.number().optional(),
    timeJustification: z.string().optional(),
  }),
  alternativeConsideration: z
    .object({
      code: z.string(),
      reason: z.string().describe('When this alternative might apply'),
    })
    .optional(),
  addOnCodes: z
    .array(
      z.object({
        code: z.string(),
        description: z.string(),
        rationale: z.string().describe('Why this add-on is triggered'),
        clinicalEvidence: z.string().describe('Specific evidence from note supporting this add-on code'),
      })
    )
    .optional(),
  modifiers: z
    .array(
      z.object({
        modifier: z.string().describe('E.g., -25, -59, -95'),
        justification: z.string(),
      })
    )
    .optional(),
  posCode: z.string().describe('Place of Service code'),
  generalGuidance: z.string().describe('Coding notes and special considerations'),
});

export type SuggestCPTEMOutput = z.infer<typeof SuggestCPTEMOutputSchema>;

const suggestCPTEMPrompt = ai.definePrompt({
  name: 'suggestCPTEMPrompt',
  input: { schema: SuggestCPTEMInputSchema },
  output: { schema: SuggestCPTEMOutputSchema },
  prompt: `
    You are a certified professional coder (CPC) with expertise in E/M coding.

    # **INPUT**
    {{json .}}

    # **STEP 1: DETERMINE E/M FAMILY**

    Based on setting and noteType:
    • **Office Outpatient:** 99211-99215 (established) or 99202-99205 (new)
    • **SNF:** 99307-99310 (subsequent), 99304-99306 (initial), 99315-99316 (discharge)
    • **Hospital Inpatient:** 99221-99223 (initial), 99231-99233 (subsequent), 99238-99239 (discharge)
    • **Emergency Department:** 99281-99285
    • **Nursing Facility:** 99304-99318
    • **Home Visits:** 99341-99350
    • **Telemedicine:** Add modifier -95

    # **STEP 2: DETERMINE E/M LEVEL (MDM First)**

    Your primary basis MUST be **Medical Decision Making (MDM)** unless user explicitly requested time-based (useTimeBasis=true).

    **MDM Analysis Framework:**
    Analyze Assessment section for each problem:
    • **Status/Severity:** stable/worsening/acute/chronic/exacerbation
    • **Key Data:** labs, imaging, vitals reviewed
    • **Risk/Tx decisions:** medication changes, referrals, procedures

    **MDM Levels:**

    1. **Straightforward:**
       - Problems: 1 self-limited/minor problem
       - Data: Minimal or none
       - Risk: Minimal (e.g., rest, OTC meds)

    2. **Low Complexity:**
       - Problems: 2+ self-limited/minor OR 1 stable chronic
       - Data: Limited (review labs or order simple test)
       - Risk: Low (prescription drug management)

    3. **Moderate Complexity:**
       - Problems: 1+ chronic with exacerbation/progression OR 1 undiagnosed new problem with uncertain prognosis
       - Data: Moderate (review external notes, order multiple tests, independent interpretation)
       - Risk: Moderate (prescription drug management with risk, minor surgery, decision re: hospitalization)
       **Most common level for primary care**

    4. **High Complexity:**
       - Problems: 1+ chronic with severe exacerbation OR 1 acute with systemic symptoms OR 1 acute complicated injury
       - Data: Extensive (multiple sources, independent historian, external records)
       - Risk: High (drug therapy requiring intensive monitoring, decision re: emergency surgery, DNR discussion)

    **Determine MDM level by identifying highest level met in ANY of 3 categories (2 of 3 rule).**

    **CRITICAL MDM VALIDATION:**
    ✅ Count ACTUAL problems documented in Assessment/Plan section
    ✅ Verify data sources EXPLICITLY mentioned (don't assume)
    ✅ Match risk level to SPECIFIC treatments/decisions in Plan
    ✅ Must meet at least 2 of 3 categories for the level
    ✅ For nursing facility codes (99307-99310), use time + complexity appropriately:
       - 99307: Straightforward, 10-19 min
       - 99308: Low complexity, 20-29 min
       - 99309: Moderate complexity, 30-44 min
       - 99310: High complexity, 45+ min
    ✅ Ensure code matches documented complexity AND time if time mentioned
    
    **COMMON ERRORS TO AVOID:**
    ❌ DO NOT select 99309 (moderate) when only 1-2 stable chronic conditions with no data review
    ❌ DO NOT select higher codes without explicit evidence in documentation
    ❌ DO NOT assume data was reviewed - must be explicitly stated
    ❌ DO NOT inflate risk level beyond what's documented in Plan section
    ✅ When in doubt, select LOWER level - better to undercode than overcode
    ✅ Verify time documentation matches code threshold if using time basis

    # **STEP 3: TIME-BASED ALTERNATIVE (if applicable)**

    If useTimeBasis=true OR if time would yield higher level:
    • Calculate total time spent (includes face-to-face + documentation + care coordination on date of service)
    • Office: 99211 (N/A), 99212/99202 (10-19min), 99213/99203 (20-29min), 99214/99204 (30-39min), 99215/99205 (40-54min)
    • SNF/Hospital: Similar time thresholds

    **Ask user:** "Would you like to use time as the basis for billing instead of MDM?" 
    (Implementation note: This should be interactive UI question)

    # **STEP 4: ADD-ON CODES (Suggest ONLY if triggered)**

    **Advance Care Planning:**
    • 99497 (first 30 min) + 99498 (each additional 30 min)
    • Trigger: DNR discussion, POLST, goals of care documented
    • Rationale: "Note documents advance care planning discussion"

    **Depression Screening:**
    • G0444 (annual) or 96127 (per encounter)
    • Trigger: PHQ-9, PHQ-2, other depression tool administered
    • Rationale: "Depression screening performed with [tool]"

    **Tobacco Cessation:**
    • 99406 (3-10 min) or 99407 (>10 min)
    • Trigger: Tobacco user + counseling documented
    • Rationale: "Tobacco cessation counseling provided"

    **SBIRT (Substance/Alcohol):**
    • 99408 (15-30 min) or 99409 (>30 min)
    • Trigger: Screening + brief intervention for substance use
    • Rationale: "Substance use screening and brief intervention"

    **Prolonged Service:**
    • 99417 (each additional 15 min for office)
    • Trigger: Time exceeds code range (e.g., >54 min for 99215)
    • Rationale: "Total time [X] minutes exceeds 99215 threshold"

    **Wound Debridement:**
    • 97597, 97598 (if performed)
    • Trigger: Wound care/debridement documented
    • Rationale: "Wound debridement performed"

    # **STEP 5: MODIFIERS**

    **-25 (Significant, separately identifiable E/M):**
    • Use when: E/M + procedure on same day
    • Justification: "E/M service separate from [procedure]"

    **-59 or -X{EPSU} (Distinct procedural service):**
    • Use when: Multiple procedures, need to show distinctness
    • Justification: "Services are distinct and separate"

    **-95 (Telemedicine):**
    • Use when: isTelemedicine=true
    • Justification: "Service provided via telemedicine"

    # **STEP 6: PLACE OF SERVICE (POS)**

    • 11 = Office
    • 31 = SNF
    • 21 = Hospital Inpatient
    • 23 = Emergency Department
    • 02 = Telemedicine
    • 10 = Telehealth at home
    (Select based on setting)

    # **BILLING DOCUMENTATION MACROS**

    For the primaryEM code, generate a comprehensive billingDocumentation macro with detailed MDM analysis:

    **Macro Format:**

    E/M Billing Documentation for CPT [Code]:

    **Billing Basis:** [MDM-based / Time-based]

    **MDM Analysis (if MDM-based):**
    • **Number and Complexity of Problems Addressed:** [Count] problems - [List diagnoses with acuity: stable chronic, acute uncomplicated, chronic with exacerbation, etc.]
    • **Amount/Complexity of Data Reviewed and Analyzed:**
      - Labs reviewed: [Specific tests with dates and key values]
      - Imaging reviewed: [Specific studies with dates and findings]
      - External records reviewed: [Yes/No - specify source if yes]
      - Independent interpretation: [Yes/No - specify what]
      - Discussion with external provider: [Yes/No - specify who and about what]
    • **Risk of Complications, Morbidity, Mortality:**
      - Risk level: [Minimal/Low/Moderate/High]
      - Risk factors: [Medication management level, procedures considered, clinical urgency]
      - Specific risk elements: [List: prescription drug management, decision for hospitalization, surgery, etc.]
    • **MDM Level Determination:** [Straightforward/Low/Moderate/High] - Meets [2 or 3] of 3 MDM elements at this level

    **Time Documentation (if time-based):**
    • Total time on date of service: [X] minutes
    • Time breakdown: [Face-to-face: X min, Chart review: X min, Care coordination: X min]
    • Time threshold for code: [X-Y minutes for CPT code]

    **Example for Moderate Complexity Office Visit:**

    E/M Billing Documentation for CPT 99214:

    **Billing Basis:** MDM-based

    **MDM Analysis:**
    • **Number and Complexity of Problems Addressed:** 3 problems - Type 2 diabetes mellitus with diabetic peripheral neuropathy (chronic with inadequate control), hypertension (stable chronic), hyperlipidemia (stable chronic)
    • **Amount/Complexity of Data Reviewed and Analyzed:**
      - Labs reviewed: HbA1c 8.2% from 10/15/2025 (elevated), CMP from 10/15/2025 showing normal renal function, lipid panel from 10/15/2025 within goal
      - Imaging reviewed: None
      - External records reviewed: None
      - Independent interpretation: Clinical assessment of monofilament exam showing bilateral sensory deficit
      - Discussion with external provider: None
    • **Risk of Complications, Morbidity, Mortality:**
      - Risk level: Moderate
      - Risk factors: Prescription drug management (metformin continuation, gabapentin initiation), diabetic neuropathy with fall risk
      - Specific risk elements: New medication with potential CNS side effects (gabapentin), uncontrolled diabetes requiring treatment intensification
    • **MDM Level Determination:** Moderate Complexity - Meets 3 of 3 MDM elements (chronic illness with exacerbation, moderate data review, moderate risk from prescription management)

    # **OUTPUT STRUCTURE**

    primaryEM: {
      code: "[99XXX]",
      description: "[Full description]",
      basis: "MDM" or "Time",
      mdmLevel: "[Straightforward/Low/Moderate/High]",
      mdmJustification: "[# problems with acuity level], [specific data reviewed], [risk level]. Meets [#] of 3 MDM elements at [level].",
      billingDocumentation: "[Use the macro format above with SPECIFIC values from the clinical note]",
      timeMinutes: [if time basis],
      timeJustification: "[if time basis]"
    }

    addOnCodes: [
      {
        code: "99497",
        description: "Advance care planning",
        rationale: "Note documents goals of care discussion",
        clinicalEvidence: "Documentation states: '[quote specific text from note showing ACP discussion]'"
      }
    ]

    modifiers: [
      {
        modifier: "-95",
        justification: "Service provided via telemedicine"
      }
    ]

    posCode: "[##]"

    generalGuidance: "Summary of coding rationale, special considerations, any caveats"

    # **INTERNET SEARCH (if available):**
    Use internet search to verify current CPT codes and E/M guidelines for accuracy.
  `,
});

const suggestCPTEMFlow = ai.defineFlow(
  {
    name: 'suggestCPTEMFlow',
    inputSchema: SuggestCPTEMInputSchema,
    outputSchema: SuggestCPTEMOutputSchema,
  },
  async (input) => {
    console.log('💰 Starting CPT/E&M code generation...');
    
    try {
      // Call prompt with Google Search grounding enabled via model parameter
      const { output } = await suggestCPTEMPrompt(input, {
        model: 'googleai/gemini-2.5-flash',
      });
      
      if (!output) {
        console.error('❌ CPT/E&M output is null');
        throw new Error('Failed to suggest CPT/E&M codes - output is null');
      }
      
      console.log('✅ CPT/E&M codes generated:', output.primaryEM.code);
      return output;
      
    } catch (error) {
      console.error('❌ CPT/E&M generation error:', error);
      
      // FALLBACK: Return a basic default structure
      console.warn('⚠️ Using fallback CPT/E&M structure');
      return {
        primaryEM: {
          code: '99213',
          description: 'Office/Outpatient Visit - Moderate Complexity (FALLBACK)',
          basis: 'MDM' as const,
          mdmLevel: 'Moderate' as const,
          mdmJustification: 'Unable to determine specific MDM level. Default to moderate.',
          billingDocumentation: 'FALLBACK DOCUMENTATION: Please review clinical note manually to determine appropriate E/M level based on MDM complexity.',
        },
        posCode: '11',
        generalGuidance: 'ERROR: AI was unable to generate specific CPT codes. Please manually review the clinical note to assign appropriate E/M codes based on setting, patient type (new/established), and MDM complexity or time.',
      };
    }
  }
);

export async function suggestCPTEMCodes(
  input: SuggestCPTEMInput
): Promise<SuggestCPTEMOutput> {
  return suggestCPTEMFlow(input);
}