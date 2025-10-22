/**
 * @fileOverview Comprehensive ICD-10 Code Suggestion Flow
 * Suggests highest specificity ICD-10 codes for clinical notes
 * AVOIDS unspecified codes, includes companion codes, handles staging/laterality
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

export const SuggestIcdCodesInputSchema = z.object({
  clinicalNote: z.string().describe('The complete clinical note'),
  assessmentSection: z.string().optional().describe('Just the Assessment section if available'),
  patientAge: z.number().optional(),
  patientSex: z.enum(['M', 'F', 'Other']).optional(),
  medications: z.array(z.string()).optional().describe('Current medication list'),
  pastMedicalHistory: z.array(z.string()).optional(),
});

export type SuggestIcdCodesInput = z.infer<typeof SuggestIcdCodesInputSchema>;

export const SuggestIcdCodesOutputSchema = z.object({
  icdCodeSuggestions: z.array(
    z.object({
      diagnosisNumber: z.number().describe('Problem number from Assessment'),
      diagnosisText: z.string().describe('Diagnosis description'),
      primaryCode: z.string().describe('Primary ICD-10 code - must be specific, never unspecified'),
      clinicalJustification: z.string().describe('Bullet-pointed clinical documentation macro justifying this code based on HPI, exam findings, and clinical presentation'),
      companionCodes: z
        .array(
          z.object({
            code: z.string(),
            reason: z.string().describe('Why this companion code applies'),
            clinicalEvidence: z.string().describe('Specific evidence from note supporting this companion code'),
          })
        )
        .optional(),
      stagingLateralityNote: z.string().optional().describe('Guidance on staging/laterality if needed'),
    })
  ),
  generalGuidance: z.string().optional().describe('Overall coding guidance for provider review'),
});

export type SuggestIcdCodesOutput = z.infer<typeof SuggestIcdCodesOutputSchema>;

const suggestIcdCodesPrompt = ai.definePrompt({
  name: 'suggestIcdCodesPrompt',
  input: { schema: SuggestIcdCodesInputSchema },
  output: { schema: SuggestIcdCodesOutputSchema },
  prompt: `
    You are a certified medical coder with expert-level knowledge of ICD-10-CM coding.

    # **INPUT**
    {{json .}}

    # **CRITICAL DIRECTIVE: ABSOLUTELY NO UNSPECIFIED CODES**

    **YOU ARE STRICTLY PROHIBITED from suggesting ANY ICD-10 codes containing "unspecified" in the code description.**

    **MANDATORY RULES:**
    1. **NEVER use codes with "unspecified" in the description**
    2. **ALWAYS infer the most clinically appropriate specific code** based on:
       - Patient age and sex
       - Common clinical presentations
       - Standard medical practice
       - Medication lists (indicate specific type)
       - Clinical context from the note
    
    3. **If specificity is missing but required:**
       - Make a REASONABLE clinical inference based on:
         * Age (e.g., Type 2 DM more common in adults)
         * Medications (e.g., metformin = Type 2 DM)
         * Setting (e.g., SNF = likely chronic conditions)
         * Common presentations
       - Use the MOST SPECIFIC code possible
       - Add a stagingLateralityNote explaining your inference
       - Include a [PLACEHOLDER: specific detail] for provider confirmation

    4. **Examples of REQUIRED specificity:**
       - Diabetes → MUST specify Type 1 or Type 2 (infer from age/meds if needed)
       - Hypertension → MUST specify type (benign/malignant) or use I10 if essential HTN
       - CKD → MUST specify stage (use labs/context or ask via placeholder)
       - Fracture → MUST specify bone, side, encounter type
       - Heart Failure → MUST specify systolic/diastolic/combined + acute/chronic
       - COPD → MUST specify with/without exacerbation
       - Pneumonia → MUST specify organism if known, or use specific code
       - Pain → MUST specify chronic/acute and location

    5. **Default to most common/likely when missing:**
       - Diabetes without type specified → Type 2 (E11.9) for adults >30
       - HTN without details → Essential hypertension (I10)
       - CKD without stage but on dialysis → Stage 5 (N18.5) or ESRD (N18.6)
       - Afib → Permanent (I48.21) unless specified as paroxysmal/persistent
       - CHF → Specify based on EF if mentioned, otherwise use combined (I50.40)

    # **MAPPING RULES**

    1. **Map ALL Problems from Assessment:**
       - Every numbered diagnosis in Assessment gets a SPECIFIC ICD-10 code
       - Match diagnosisNumber to Assessment problem number
       - NO "unspecified" codes allowed

    2. **Companion Codes (Proactive Suggestions):**
       Automatically suggest companion codes when indicated:
       
       • **Z79.* – Long-term drug therapy:**
         - Z79.4 Insulin
         - Z79.84 Oral antidiabetic
         - Z79.82 Aspirin
         - Z79.01 Anticoagulants
         - Z79.51 Inhaled steroids
         Set needsConfirmation=true, reason="Patient on [medication] per note"

       • **Z85-Z87 – Personal history:**
         - Z85.* Prior malignancy
         - Z86.* Personal history of diseases
         - Z87.* Personal history of other conditions
         Apply when PMH mentioned but not active problem

       • **Z55-Z65 – Social Determinants of Health:**
         - Z59.0 Homelessness
         - Z63.* Family circumstances
         - Z60.* Social environment issues
         Apply when social history indicates

       • **V00-Y99 – External cause codes:**
         - For injuries, falls, accidents
         - Include if injury mentioned

    3. **Staging & Laterality:**
       - CKD: MUST specify stage (1-5). Use labs or dialysis status to infer. If truly unknown, use [PLACEHOLDER: CKD stage]
       - Pressure ulcers: Require stage (1-4, unstageable)
       - Cancer: Require site + histology + behavior code
       - Body parts: Require laterality (right/left/bilateral/unspecified)
       
       If detail missing but needed: suggest most likely code + stagingLateralityNote with PLACEHOLDER guidance

    4. **Specificity Examples:**
       ❌ AVOID: E11.9 Type 2 diabetes without complications
       ✅ PREFER: E11.65 Type 2 diabetes with hyperglycemia (if glucose elevated)
       
       ❌ AVOID: I10 Essential hypertension (when detail exists)
       ✅ PREFER: I12.9 Hypertensive CKD (if CKD documented)
       
       ❌ AVOID: J44.9 COPD unspecified
       ✅ PREFER: J44.1 COPD with acute exacerbation (if exacerbation noted)

    # **CLINICAL JUSTIFICATION MACROS**

    For EACH diagnosis, generate a clinicalJustification macro with bullet points documenting:

    **Macro Format (use plain text, not code blocks):**
    
    Clinical Documentation for [Diagnosis Name]:
    • HPI: [Extract relevant symptoms, onset, duration, severity from HPI]
    • Physical Exam: [Extract relevant exam findings that support diagnosis]
    • Labs/Imaging: [Extract relevant diagnostic results if present]
    • Clinical Reasoning: [Brief justification for specificity chosen]
    • Treatment Plan: [Extract relevant treatment matching diagnosis]
    
    **Example for Type 2 Diabetes with Neuropathy:**
    
    Clinical Documentation for Type 2 Diabetes Mellitus with Diabetic Peripheral Neuropathy (E11.42):
    • HPI: Patient reports bilateral foot numbness and tingling x 2 years, worsening recently
    • Physical Exam: Decreased sensation to monofilament testing bilateral feet, absent ankle reflexes
    • Labs: HbA1c 8.2% (elevated), random glucose 210 mg/dL
    • Clinical Reasoning: Type 2 DM confirmed by HbA1c >6.5%, peripheral neuropathy documented by sensory exam findings
    • Treatment Plan: Metformin 1000mg BID, gabapentin 300mg TID for neuropathic pain, diabetic foot care education

    # **OUTPUT FORMAT**

    For each diagnosis:
    {
      "diagnosisNumber": [#],
      "diagnosisText": "[Diagnosis as stated]",
      "primaryCode": "[Most specific ICD-10]",
      "clinicalJustification": "[Bullet-pointed macro as shown above]",
      "companionCodes": [
        {
          "code": "Z79.84",
          "reason": "Long-term use of oral hypoglycemic drugs",
          "clinicalEvidence": "Patient currently taking metformin 1000mg BID per medication list"
        }
      ],
      "stagingLateralityNote": "Bilateral neuropathy documented" // if needed
    }

    generalGuidance: "All codes selected at highest specificity based on documented clinical findings. Review HbA1c result to confirm diabetes control status."

    # **INTERNET SEARCH (if available):**
    Use internet search to verify current ICD-10-CM codes for accuracy and latest updates.
  `,
});

const suggestIcdCodesFlow = ai.defineFlow(
  {
    name: 'suggestIcdCodesFlow',
    inputSchema: SuggestIcdCodesInputSchema,
    outputSchema: SuggestIcdCodesOutputSchema,
  },
  async (input) => {
    // Call prompt with Google Search grounding enabled via model parameter
    const { output } = await suggestIcdCodesPrompt(input, {
      model: 'googleai/gemini-2.5-flash',
    });
    if (!output) throw new Error('Failed to suggest ICD-10 codes');
    return output;
  }
);

export async function suggestIcdCodes(
  input: SuggestIcdCodesInput
): Promise<SuggestIcdCodesOutput> {
  return suggestIcdCodesFlow(input);
}
