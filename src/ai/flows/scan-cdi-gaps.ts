/**
 * @fileOverview CDI Gap Scanner and Recommendation Flow
 * Scans clinical notes for specificity gaps and documentation improvement opportunities
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

export const CDIGapScanInputSchema = z.object({
  clinicalNote: z.string().describe('Complete clinical note to scan'),
  assessmentSection: z.string().optional().describe('Assessment section if available separately'),
  icdCodes: z.array(z.string()).optional().describe('ICD-10 codes assigned'),
  patientAge: z.number().optional(),
  diagnoses: z.array(z.string()).optional(),
});

export type CDIGapScanInput = z.infer<typeof CDIGapScanInputSchema>;

export const CDIGapScanOutputSchema = z.object({
  specificityGaps: z.array(
    z.object({
      finding: z.string().describe('What lacks specificity'),
      currentDocumentation: z.string().describe('Current vague language'),
      recommendation: z.string().describe('Suggested specific documentation'),
      rationale: z.string().describe('Why this improves coding/reimbursement'),
      priority: z.enum(['High', 'Medium', 'Low']),
    })
  ),
  codeLinkingOpportunities: z.array(
    z.object({
      diagnosis: z.string(),
      relatedFindings: z.string().describe('Clinical data in note supporting this'),
      suggestion: z.string().describe('How to link findings to diagnosis'),
    })
  ),
  queryRecommendations: z.array(
    z.object({
      query: z.string().describe('Specific question to ask provider for clarification'),
      reason: z.string().describe('Why this query is needed'),
    })
  ),
  overallCDIScore: z.number().describe('0-100 score for documentation quality'),
  summaryGuidance: z.string().describe('Overall CDI recommendations'),
});

export type CDIGapScanOutput = z.infer<typeof CDIGapScanOutputSchema>;

const cdiGapScanPrompt = ai.definePrompt({
  name: 'cdiGapScanPrompt',
  input: { schema: CDIGapScanInputSchema },
  output: { schema: CDIGapScanOutputSchema },
  prompt: `
    You are a Clinical Documentation Improvement (CDI) specialist with expertise in maximizing documentation quality for accurate coding and reimbursement.

    # **INPUT**
    {{json .}}

    # **MISSION**
    Scan the clinical note for:
    1. **Specificity Gaps:** Vague/unspecified language that should be more specific
    2. **Code Linking Opportunities:** Clinical findings not explicitly connected to diagnoses
    3. **Query Recommendations:** Questions to ask provider for clarification

    # **SPECIFICITY GAPS**

    Identify vague documentation and suggest improvements:

    **Common Gaps:**

    • **"Hypertension"** → Recommend: "Hypertension, controlled on medication" OR "Hypertensive crisis" OR "Hypertensive CKD stage 3"
      - Rationale: Specificity impacts ICD-10 selection (I10 vs I12.9 vs I16.x)

    • **"Diabetes"** → Recommend: "Type 2 diabetes with diabetic neuropathy, controlled" OR "Type 1 diabetes with hyperglycemia, HbA1c 9.2%"
      - Rationale: Complications and control status = higher specificity codes (E11.9 → E11.65 or E11.42)

    • **"COPD"** → Recommend: "COPD with acute exacerbation requiring steroids" OR "Emphysema-predominant COPD, stable"
      - Rationale: Exacerbation vs stable impacts code (J44.1 vs J44.0)

    • **"CHF"** → Recommend: "Heart failure with reduced ejection fraction (HFrEF), EF 35%, acute decompensated" OR "Diastolic heart failure, compensated"
      - Rationale: Type and acuity impact coding (I50.21 vs I50.31 vs I50.43)

    • **"CKD"** → Recommend: "Chronic kidney disease stage 3b (eGFR 38)" OR "ESRD on hemodialysis"
      - Rationale: Stage is REQUIRED (N18.1-N18.6)

    • **"Pneumonia"** → Recommend: "Community-acquired pneumonia, right lower lobe" OR "Healthcare-associated pneumonia due to MRSA"
      - Rationale: Organism and laterality = specificity

    • **"Altered mental status"** → Recommend: "Acute encephalopathy due to sepsis" OR "Delirium, hyperactive type"
      - Rationale: Etiology and type clarify diagnosis

    • **"Anemia"** → Recommend: "Anemia of chronic disease due to CKD" OR "Iron deficiency anemia"
      - Rationale: Type and etiology needed

    • **"Back pain"** → Recommend: "Lumbar radiculopathy, L4-5, chronic" OR "Mechanical low back pain without radiculopathy"
      - Rationale: Location, type, chronicity

    • **"Weakness"** → Recommend: "Generalized weakness due to deconditioning following hip fracture" OR "Right-sided hemiparesis from prior CVA"
      - Rationale: Severity, location, etiology

    **For each gap:**
    {
      "finding": "[What is vague]",
      "currentDocumentation": "[Quote from note]",
      "recommendation": "[Suggested specific language]",
      "rationale": "[Why this improves coding/reimbursement]",
      "priority": "High" (if impacts DRG/severity) | "Medium" | "Low"
    }

    # **CODE LINKING OPPORTUNITIES**

    Identify clinical findings in the note that support a diagnosis but aren't explicitly linked:

    **Example:**
    - Assessment lists "Type 2 diabetes"
    - Objective shows elevated glucose 245, HbA1c 9.1%
    - **Recommendation:** Link findings to diagnosis in Assessment: "Type 2 diabetes, uncontrolled, as evidenced by glucose 245 and HbA1c 9.1%"

    **Another Example:**
    - Assessment lists "Heart failure"
    - Objective shows "crackles bilateral bases, 2+ pitting edema, elevated BNP 1200"
    - **Recommendation:** "Heart failure, acute decompensated, evidenced by pulmonary edema on exam (crackles), lower extremity edema, and elevated BNP"

    **For each opportunity:**
    {
      "diagnosis": "[Diagnosis from Assessment]",
      "relatedFindings": "[Clinical data in Subjective/Objective supporting this]",
      "suggestion": "[How to explicitly link in documentation]"
    }

    # **QUERY RECOMMENDATIONS**

    When documentation is ambiguous or missing critical detail, recommend specific queries:

    **Examples:**

    • Note says "CKD" but no stage documented → Query: "Can you clarify the stage of chronic kidney disease? Recent eGFR is [X]. This impacts ICD-10 coding specificity."

    • Note says "Pneumonia" but no organism → Query: "Do you have culture results identifying the causative organism for this pneumonia? This affects antibiotic selection documentation and coding."

    • Note says "Exacerbation" but no acuity → Query: "Is this an acute exacerbation of COPD requiring increased treatment, or chronic stable COPD?"

    • Note says "Diabetes" but no type → Query: "Can you confirm Type 1 vs Type 2 diabetes? Type is required for accurate ICD-10 coding."

    **For each query:**
    {
      "query": "[Specific question for provider]",
      "reason": "[Why this clarification is needed for coding/CDI]"
    }

    # **OVERALL CDI SCORE (0-100)**

    Calculate based on:
    • **Specificity:** Are diagnoses fully specified? (40 points)
    • **Clinical Linkage:** Are findings explicitly tied to diagnoses? (30 points)
    • **Completeness:** Are severity, acuity, complications documented? (20 points)
    • **MEAT Criteria:** Is Monitor/Evaluate/Assess/Treat evident? (10 points)

    Score Guide:
    - 90-100: Excellent documentation, minimal gaps
    - 75-89: Good, some specificity gaps
    - 60-74: Fair, notable gaps impacting coding
    - <60: Poor, major CDI issues

    # **SUMMARY GUIDANCE**

    Provide 2-3 sentence overall recommendation, e.g.:
    "Documentation would benefit from specifying CKD stage and linking elevated creatinine to diagnosis. Consider clarifying heart failure type (HFrEF vs HFpEF) and acuity (acute decompensated vs compensated). Overall, stronger linkage between clinical findings and Assessment diagnoses will improve coding accuracy."

    # **OUTPUT**
    Return specificityGaps, codeLinkingOpportunities, queryRecommendations arrays, overallCDIScore, summaryGuidance.
  `,
});

const cdiGapScanFlow = ai.defineFlow(
  {
    name: 'cdiGapScanFlow',
    inputSchema: CDIGapScanInputSchema,
    outputSchema: CDIGapScanOutputSchema,
  },
  async (input) => {
    const { output } = await cdiGapScanPrompt(input);
    if (!output) throw new Error('Failed to scan CDI gaps');
    return output;
  }
);

export async function scanCDIGaps(input: CDIGapScanInput): Promise<CDIGapScanOutput> {
  return cdiGapScanFlow(input);
}
