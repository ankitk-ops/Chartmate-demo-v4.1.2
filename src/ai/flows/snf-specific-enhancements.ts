'use server';

/**
 * @fileOverview SNF-Specific Flow Enhancements (Step 0.4)
 * Implements Smart SNF Defaults per GPT-ChartMate PRO specifications
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

export const SNFEnhancementInputSchema = z.object({
  patientAge: z.number().describe('Patient age'),
  patientSex: z.string().describe('Patient sex'),
  historyPmh: z.string().describe('Past medical history'),
  medications: z.string().describe('Current medications'),
  clinicalRosPeClues: z.string().describe('ROS/PE clues including mobility, cognition cues'),
  riskScores: z.string().describe('Existing risk scores if any'),
  mentalStatus: z.string().describe('Mental status assessment'),
});

export type SNFEnhancementInput = z.infer<typeof SNFEnhancementInputSchema>;

export const SNFEnhancementOutputSchema = z.object({
  fallsRiskAssessment: z.string().describe('Morse Fall Scale assessment with score/recommendations'),
  pressureInjuryRisk: z.string().describe('Braden Scale assessment with score/interventions'),
  cognitionScreen: z.string().describe('BIMS/CAM screening results or recommendation'),
  polypharmacyReview: z.string().describe('Medication count, high-risk meds, deprescribing opportunities'),
  functionalStatus: z.string().describe('ADLs/iADLs assessment and functional baseline'),
  careCoordination: z.string().describe('IDT communication, family involvement, care planning notes'),
  advanceCarePlanning: z.string().describe('Code status review, goals of care discussion status'),
  nursingOrders: z.string().describe('Recommended nursing interventions and monitoring frequency'),
  therapyOrders: z.string().describe('PT/OT/ST referrals and recommendations'),
  depressionScreening: z.string().describe('PHQ-9 screening status or recommendation (if applicable)'),
});

export type SNFEnhancementOutput = z.infer<typeof SNFEnhancementOutputSchema>;

const snfEnhancementPrompt = ai.definePrompt({
  name: 'snfEnhancementPrompt',
  input: { schema: SNFEnhancementInputSchema },
  output: { schema: SNFEnhancementOutputSchema },
  prompt: `
    You are an expert SNF (Skilled Nursing Facility) clinician specializing in comprehensive geriatric assessment and care planning.

    Your task is to generate SNF-specific care elements based on the patient's clinical information. These elements are PROPOSALS with confirm placeholders, never assertions.

    **ASSESSMENT TOOLS:**
    
    1. **Morse Fall Scale** (Falls Risk):
       - History of falling (25 pts)
       - Secondary diagnosis (15 pts)
       - Ambulatory aid (0-30 pts)
       - IV/Heparin lock (20 pts)
       - Gait (0-20 pts)
       - Mental status (0-15 pts)
       - Total: 0-125 (0-24=low, 25-50=moderate, ≥51=high risk)

    2. **Braden Scale** (Pressure Injury Risk):
       - Sensory perception, Moisture, Activity, Mobility, Nutrition, Friction/Shear
       - Each 1-4 points, Total: 6-23 (≤18 = at risk)

    3. **BIMS/CAM** (Cognition/Delirium):
       - BIMS: Brief Interview for Mental Status (0-15, <13 suggests impairment)
       - CAM: Confusion Assessment Method for delirium

    4. **Polypharmacy Review**:
       - ≥5 medications = polypharmacy risk
       - High-risk meds: anticholinergics, benzodiazepines, opioids, antipsychotics
       - Beers Criteria medications in elderly

    5. **Functional Status**:
       - ADLs: Bathing, Dressing, Toileting, Transferring, Continence, Feeding
       - iADLs: Phone, Shopping, Food prep, Housekeeping, Laundry, Transportation, Medications, Finances

    6. **PHQ-9** (Depression Screening):
       - Only suggest if mood/behavioral cues present OR patient has history of depression
       - Do NOT include if no indication

    **OUTPUT GUIDELINES:**
    - Use format: "[Assessment/Score]: [Finding/Recommendation] — [PLACEHOLDER: confirm/apply specifics]"
    - Base recommendations on actual clinical data provided
    - Be specific about interventions (e.g., "2-person assist for transfers" not just "fall precautions")
    - Include monitoring frequency (e.g., "daily skin checks" not just "monitor skin")
    - Suggest IDT collaboration when appropriate

    **PATIENT DATA:**
    {{json .}}

    Generate comprehensive SNF care elements for all output fields.
  `,
});

const snfEnhancementFlow = ai.defineFlow(
  {
    name: 'snfEnhancementFlow',
    inputSchema: SNFEnhancementInputSchema,
    outputSchema: SNFEnhancementOutputSchema,
  },
  async (input) => {
    const { output } = await snfEnhancementPrompt(input);
    
    if (!output) {
      throw new Error('Failed to generate SNF enhancements');
    }

    return output;
  }
);

/**
 * Main export function for SNF enhancement flow
 */
export async function generateSNFEnhancements(
  input: SNFEnhancementInput
): Promise<SNFEnhancementOutput> {
  return snfEnhancementFlow(input);
}

/**
 * Helper function to format SNF care elements for inclusion in clinical note
 */
export function formatSNFCareElements(snfData: SNFEnhancementOutput): string {
  const sections: string[] = [];

  sections.push('**SNF CARE ELEMENTS:**\n');
  
  if (snfData.fallsRiskAssessment) {
    sections.push(`**Falls Risk:** ${snfData.fallsRiskAssessment}`);
  }
  
  if (snfData.pressureInjuryRisk) {
    sections.push(`**Pressure Injury Risk:** ${snfData.pressureInjuryRisk}`);
  }
  
  if (snfData.cognitionScreen) {
    sections.push(`**Cognition:** ${snfData.cognitionScreen}`);
  }
  
  if (snfData.polypharmacyReview) {
    sections.push(`**Polypharmacy Review:** ${snfData.polypharmacyReview}`);
  }
  
  if (snfData.functionalStatus) {
    sections.push(`**Functional Status:** ${snfData.functionalStatus}`);
  }
  
  if (snfData.depressionScreening && !snfData.depressionScreening.includes('not indicated')) {
    sections.push(`**Depression Screening:** ${snfData.depressionScreening}`);
  }
  
  if (snfData.careCoordination) {
    sections.push(`**Care Coordination:** ${snfData.careCoordination}`);
  }
  
  if (snfData.advanceCarePlanning) {
    sections.push(`**Advance Care Planning:** ${snfData.advanceCarePlanning}`);
  }
  
  if (snfData.nursingOrders) {
    sections.push(`\n**Nursing Orders:** ${snfData.nursingOrders}`);
  }
  
  if (snfData.therapyOrders) {
    sections.push(`**Therapy Orders:** ${snfData.therapyOrders}`);
  }

  return sections.join('\n\n');
}
