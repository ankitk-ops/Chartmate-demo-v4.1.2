'use server';

/**
 * @fileOverview Pre-Output Quality Gates (Step 0.6)
 * Validates clinical notes before final output per GPT-ChartMate PRO specifications
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { GenerateClinicalNoteOutputSchema, type GenerateClinicalNoteOutput } from '@/lib/types';

export const QualityGateInputSchema = z.object({
  clinicalNote: z.string().describe('The generated clinical note to validate'),
  icd10Codes: z.string().describe('ICD-10 codes to validate'),
  cptCodes: z.string().describe('CPT/E&M codes to validate'),
  patientAge: z.number().optional().describe('Patient age for context'),
  visitSetting: z.string().optional().describe('Visit setting for context'),
  clinicalVitals: z.string().optional().describe('Clinical vitals for contradiction check'),
});

export type QualityGateInput = z.infer<typeof QualityGateInputSchema>;

export const QualityGateOutputSchema = z.object({
  isValid: z.boolean().describe('Overall validation status'),
  validationResults: z.object({
    problemPlanPairing: z.object({
      passed: z.boolean(),
      issues: z.array(z.string()),
    }).describe('Check that each problem has a corresponding plan'),
    
    icd10Mapping: z.object({
      passed: z.boolean(),
      issues: z.array(z.string()),
    }).describe('Check ICD-10 codes avoid unspecified, have proper specificity'),
    
    emBasis: z.object({
      passed: z.boolean(),
      mdmLevel: z.string().optional(),
      timeMinutes: z.number().optional(),
      basis: z.string(),
      issues: z.array(z.string()),
    }).describe('Determine E/M basis (MDM or time) and validate'),
    
    rosPeSufficiency: z.object({
      passed: z.boolean(),
      rosSystemsDocumented: z.number(),
      peSystemsDocumented: z.number(),
      issues: z.array(z.string()),
    }).describe('Check ROS and PE are sufficient for MDM level'),
    
    contradictions: z.object({
      passed: z.boolean(),
      issues: z.array(z.string()),
    }).describe('Check for clinical contradictions (e.g., low SpO2 with no respiratory distress)'),
    
    meatCriteria: z.object({
      passed: z.boolean(),
      issues: z.array(z.string()),
    }).describe('Check that diagnoses meet MEAT criteria'),
  }),
  recommendations: z.array(z.string()).describe('Recommendations for improvement'),
});

export type QualityGateOutput = z.infer<typeof QualityGateOutputSchema>;

const qualityGatePrompt = ai.definePrompt({
  name: 'qualityGatePrompt',
  input: { schema: QualityGateInputSchema },
  output: { schema: QualityGateOutputSchema },
  prompt: `
    You are a clinical documentation quality assurance expert and coding compliance auditor.

    Your task is to validate a clinical note against CMS guidelines, CDI best practices, and medical necessity documentation requirements.

    **VALIDATION CHECKS:**

    1. **Problem-Plan Pairing:**
       - Every diagnosis in Assessment must have a corresponding plan item
       - Plans should be specific and actionable
       - Flag if diagnoses mentioned without management plans

    2. **ICD-10 Code Validation:**
       - Avoid unspecified codes (ending in .9) when more specific codes available
       - Check that codes match the documented conditions
       - Verify stage/severity documented for chronic conditions (CKD, CHF, COPD, etc.)
       - Flag if symptom code used without supporting diagnostic workup mention

    3. **E/M Basis Determination:**
       - If time explicitly mentioned and >50% counseling/coordination, can use time-based coding
       - Otherwise, must use MDM (Medical Decision Making)
       - MDM levels:
         * **Straightforward:** Self-limited/minor problem, minimal/none data, minimal risk
         * **Low:** 2+ self-limited OR 1 stable chronic, limited data, low risk
         * **Moderate:** 1+ chronic with exacerbation OR 2+ stable chronic OR 1 undiagnosed new problem, moderate data, moderate risk
         * **High:** 1+ chronic with severe exacerbation OR 1 acute/chronic with systemic symptoms, extensive data, high risk
       - Use the HIGHER of time vs MDM

    4. **ROS/PE Sufficiency:**
       - For MDM levels, minimum documentation requirements:
         * Straightforward/Low: Problem-focused ROS (1 system), Limited PE (1-5 systems)
         * Moderate: Extended ROS (2-9 systems), Expanded PE (6-11 systems)
         * High: Complete ROS (10+ systems), Comprehensive PE (12+ systems)
       - Count documented systems in the note

    5. **Clinical Contradictions:**
       - Check for logical inconsistencies:
         * SpO2 <90% but no respiratory distress mentioned
         * Fever >101°F but patient "afebrile"
         * Altered mental status but Glasgow 15/alert/oriented x3
         * Severe pain but comfortable appearance
       - Must have clinical context explaining apparent contradictions

    6. **MEAT Criteria (for each diagnosis):**
       - M = Monitor: Document current status, signs, symptoms
       - E = Evaluate: Document test review, response assessment
       - A = Assess/Address: Document clinical decision-making
       - T = Treat: Document treatment plan/interventions
       - At least 1 MEAT element required per diagnosis

    **INPUT DATA:**
    {{json .}}

    **TASK:** 
    Perform all validation checks and provide detailed findings. Set \`isValid\` to \`true\` only if ALL checks pass. Provide actionable recommendations for any failures.

    Be thorough but fair. Minor documentation gaps are acceptable if clinical reasoning is clear.
  `,
});

const qualityGateFlow = ai.defineFlow(
  {
    name: 'qualityGateFlow',
    inputSchema: QualityGateInputSchema,
    outputSchema: QualityGateOutputSchema,
  },
  async (input) => {
    const { output } = await qualityGatePrompt(input);
    
    if (!output) {
      throw new Error('Failed to perform quality gate validation');
    }

    return output;
  }
);

/**
 * Main export function for quality gate validation
 */
export async function validateClinicalNote(
  input: QualityGateInput
): Promise<QualityGateOutput> {
  return qualityGateFlow(input);
}

/**
 * Helper function to format validation results for display
 */
export function formatValidationReport(validation: QualityGateOutput): string {
  const sections: string[] = [];

  sections.push('# Quality Gate Validation Report\n');
  sections.push(`**Overall Status:** ${validation.isValid ? '✅ PASSED' : '❌ FAILED'}\n`);

  const checks = [
    { name: 'Problem-Plan Pairing', data: validation.validationResults.problemPlanPairing },
    { name: 'ICD-10 Mapping', data: validation.validationResults.icd10Mapping },
    { name: 'E/M Basis', data: validation.validationResults.emBasis },
    { name: 'ROS/PE Sufficiency', data: validation.validationResults.rosPeSufficiency },
    { name: 'Clinical Contradictions', data: validation.validationResults.contradictions },
    { name: 'MEAT Criteria', data: validation.validationResults.meatCriteria },
  ];

  sections.push('## Validation Checks:\n');

  for (const check of checks) {
    const status = check.data.passed ? '✅' : '❌';
    sections.push(`### ${status} ${check.name}`);
    
    if (check.name === 'E/M Basis') {
      const emData = check.data as typeof validation.validationResults.emBasis;
      sections.push(`**Basis:** ${emData.basis}`);
      if (emData.mdmLevel) {
        sections.push(`**MDM Level:** ${emData.mdmLevel}`);
      }
      if (emData.timeMinutes) {
        sections.push(`**Time:** ${emData.timeMinutes} minutes`);
      }
    }
    
    if (check.name === 'ROS/PE Sufficiency') {
      const rosData = check.data as typeof validation.validationResults.rosPeSufficiency;
      sections.push(`**ROS Systems:** ${rosData.rosSystemsDocumented}`);
      sections.push(`**PE Systems:** ${rosData.peSystemsDocumented}`);
    }
    
    if (check.data.issues && check.data.issues.length > 0) {
      sections.push('**Issues:**');
      check.data.issues.forEach(issue => sections.push(`- ${issue}`));
    }
    sections.push('');
  }

  if (validation.recommendations.length > 0) {
    sections.push('## Recommendations for Improvement:\n');
    validation.recommendations.forEach((rec, idx) => {
      sections.push(`${idx + 1}. ${rec}`);
    });
  }

  return sections.join('\n');
}

/**
 * Quick validation helper - returns true if note passes all gates
 */
export async function quickValidate(noteOutput: GenerateClinicalNoteOutput): Promise<boolean> {
  const input: QualityGateInput = {
    clinicalNote: noteOutput.clinicalNote,
    icd10Codes: noteOutput.icd10Codes,
    cptCodes: noteOutput.cptCodes,
  };

  const result = await validateClinicalNote(input);
  return result.isValid;
}
