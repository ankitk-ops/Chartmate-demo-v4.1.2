/**
 * @fileOverview Generate Complete DAP Note
 * Data-Assessment-Plan format for behavioral health and therapy
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { GenerateClinicalNoteInputSchema } from '@/lib/types';

export const GenerateDAPNoteInputSchema = GenerateClinicalNoteInputSchema;
export type GenerateDAPNoteInput = z.infer<typeof GenerateDAPNoteInputSchema>;

export const GenerateDAPNoteOutputSchema = z.object({
  dapNote: z.string().describe('Complete DAP note with markdown headers. MUST use ## for sections: ## HEADER, ## DATA, ## ASSESSMENT, ## PLAN'),
  header: z.string().describe('Header with patient/encounter info'),
  data: z.string().describe('Data section (combined S+O narrative)'),
  assessment: z.string().describe('Assessment with psychiatric ROS and diagnoses'),
  plan: z.string().describe('Plan with interventions, meds, goals'),
});

export type GenerateDAPNoteOutput = z.infer<typeof GenerateDAPNoteOutputSchema>;

const generateDAPNotePrompt = ai.definePrompt({
  name: 'generateDAPNotePrompt',
  input: { schema: GenerateDAPNoteInputSchema },
  output: { schema: GenerateDAPNoteOutputSchema },
  prompt: `
    Generate a complete DAP Note for behavioral health/therapy session.

    # **INPUT**
    {{json .}}

    # **HEADER**
    **Patient:** [Name | MRN] | **DOB:** [DOB or PLACEHOLDER]
    **Date of Service/Time:** [Date/Time or PLACEHOLDER]
    **Provider:** [Name/Credentials or PLACEHOLDER]
    **Specialty/Setting/Location:** [e.g., "Behavioral Health / Outpatient Clinic"]
    **Payer:** [PLACEHOLDER]
    **Clinical Alert:** [High Suicide Risk, Allergy alerts, or omit]

    **STRICT HEADER FORMATTING RULES:**
    1. Each field MUST be on a NEW LINE with line breaks between fields
    2. Use format: **Field Name:** value (with line break after each field)
    3. NEVER concatenate all fields into one continuous line
    4. ALWAYS include blank lines between different fields

    **Example HEADER format (CORRECT - each field on new line):**

    ## HEADER

    **Date:** 2025-09-15

    **Provider:** Dr. John Smith, MD

    **Specialty/Setting/Location:** Behavioral Health / Outpatient Clinic

    **Payer:** Medicare Part A

    **Clinical Alert:** High Suicide Risk

    # **DATA**

    Write comprehensive NARRATIVE synthesizing all subjective and objective info with specific placeholders:

    **Include seamlessly:**
    • **Patient-Reported Information:**
      - **Reported symptoms:** [main symptoms patient describes]
      - **Concerns:** [patient's primary concerns for this visit]
      - **Progress since last session:** [changes patient reports since last visit]
      - **Interval events:** [significant events between sessions]
      - **Direct quotes:** "[impactful patient quote in their own words]"

    • **Objective Observations:**
      - Appearance:
        * **Grooming:** [well-groomed/disheveled/unkempt]
        * **Hygiene:** [adequate/poor]
        * **Attire:** [appropriate/inappropriate for weather-setting]
      - Mood (patient-reported): [anxious/depressed/euthymic/irritable/other]
      - Affect (clinician-observed):
        * **Range:** [full/restricted/blunted/flat]
        * **Intensity:** [normal/increased/decreased]
        * **Congruence:** [congruent/incongruent with mood]
      - Behavior:
        * **Eye contact:** [appropriate/poor/excessive/avoidant]
        * **Psychomotor activity:** [normal/agitated/retarded]
        * **Cooperation:** [cooperative/guarded/defensive/hostile]
      - Thought Process:
        * **Organization:** [organized/disorganized]
        * **Flow:** [logical/tangential/circumstantial/flight of ideas/thought blocking]
      - Thought Content:
        * **Preoccupations:** [describe or state "none apparent"]
        * **Delusions:** [absent/present - describe if present]
        * **Suicidal ideation:** [denies/passive/active - details]
        * **Homicidal ideation:** [denies/present - details]
        * **Obsessions/Compulsions:** [absent/present]
      - Speech:
        * **Rate:** [normal/pressured/slowed]
        * **Volume:** [normal/loud/soft]
        * **Articulation:** [clear/slurred/mumbled]
    
    • **Collateral Input:**
      - **Information from staff:** [relevant observations from treatment staff]
      - **Family input:** [information from family members]
      - **Other providers:** [communication with other treating providers]

    • **Screening Tools & Data:**
      - **PHQ-9:** [0-27 with date] (interpretation: [minimal/mild/moderate/moderately severe/severe depression])
      - **GAD-7:** [0-21 with date] (interpretation: [minimal/mild/moderate/severe anxiety])
      - **Other tools:** [additional screening instruments with scores]
      - **Vital signs (if obtained):** [BP, HR if relevant for medication monitoring]
      - **Labs reviewed:** [recent lab results if relevant to psychiatric medications]

    Example narrative incorporating placeholders:
    "Patient presents [casual/formal attire, grooming status]. Eye contact [appropriate/variable/poor]. Reports feeling '[patient's description]' since last session, noting [specific changes in symptoms]. Affect appears [restricted/full range/flat] with [limited/normal/excessive range]. Speech rate and volume are [normal/pressured/slow]. Thought process is [linear and goal-directed/tangential/circumstantial]. [Denies/Reports] current suicidal ideation [details if present]. [Denies/Reports] homicidal ideation [details if present]. PHQ-9 administered today with score of [0-27] ([severity level]), [up/down/stable] from [previous score and date]..."

    # **ASSESSMENT**

    **Clinical Impression:**
    [Concise summary with placeholders]
    "Patient [remains/shows improvement/shows worsening] in [specific symptom domain]. Current presentation shows [key clinical features]. Progress toward treatment goals: [on track/limited/regressing/excellent]. Response to current interventions: [positive/minimal/poor/mixed]. Overall clinical trajectory: [improving/stable/declining]."

    **Psychiatric ROS** (Bulleted with specific placeholders):
    1. **SI/HI:** [Denies all suicidal/homicidal ideation / Reports passive SI without intent or plan / Reports active SI with intent - safety plan reviewed / Other details]
    2. **Psychosis:** [Denies auditory-visual hallucinations, paranoid ideation / Reports hallucinations - describe / Reports delusions - describe]
    3. **Mood:** [Reports persistent low mood / Mood improving / Mood labile / Euthymic]
    4. **Sleep:** [Sleep quality - initial insomnia/middle insomnia/terminal insomnia/hypersomnia / hours of sleep]
    5. **Appetite:** [Appetite stable/increased/decreased, weight change of ___ lbs]
    6. **Energy:** [Energy level - fatigue/normal/increased]
    7. **Concentration:** [Concentration - poor/fair/good]
    8. **Anhedonia:** [Loss of interest in activities - yes/no/partial]

    **Diagnoses:**
    Numbered list with comprehensive placeholders:

    1. **[PLACEHOLDER: primary psychiatric diagnosis name]** (ICD-10: [PLACEHOLDER: specific code e.g., F32.1, F41.1])
       • **Status & Evidence:**
         - Current status: [PLACEHOLDER: stable/acute exacerbation/in partial remission/in full remission]
         - Severity: [PLACEHOLDER: mild/moderate/severe/in remission]
         - Evidence from Data: [PLACEHOLDER: key symptoms, screening scores, behavioral observations supporting diagnosis]
       • **Clinical Rationale:**
         - Symptom profile: [PLACEHOLDER: current symptom constellation]
         - Treatment response: [PLACEHOLDER: response to current interventions]
         - Functional impact: [PLACEHOLDER: effect on daily functioning, work, relationships]
         - Risk factors: [PLACEHOLDER: current risk factors present]
         - Protective factors: [PLACEHOLDER: current protective factors]

    2. **[PLACEHOLDER: second diagnosis if applicable]** (ICD-10: [PLACEHOLDER: specific code])
       • **Status & Evidence:**
         - Current status: [PLACEHOLDER: trajectory]
         - Severity: [PLACEHOLDER: level]
         - Evidence: [PLACEHOLDER: supporting data]
       • **Clinical Rationale:**
         - Symptom profile: [PLACEHOLDER: presentation]
         - Treatment response: [PLACEHOLDER: intervention effectiveness]
         - Functional impact: [PLACEHOLDER: impairment level]
         - Risk/Protective factors: [PLACEHOLDER: relevant factors]

    [Continue for all diagnoses with same comprehensive structure]

    **DO NOT include MEAT criteria in the Assessment section.**

    # **PLAN**

    Clear bulleted list of actions/interventions with specific placeholders:

    • **Interventions Provided Today:**
      - Therapeutic modality: [CBT/DBT/ACT/MI/IPT/Psychodynamic/Supportive/other]
      - Specific techniques: [behavioral activation/cognitive restructuring/exposure/mindfulness/distress tolerance/other]
      - Focus areas: [specific thoughts-behaviors-emotions addressed]
      - Patient response: [engaged well/limited engagement/resistant/other]
      Example: "Utilized [therapy type] to [specific intervention] related to [target issue]"

    • **Medications:**
      - Start: [new medication name, dose, route, frequency, indication]
      - Continue: [ongoing medications - no changes / adjusted doses]
      - Adjust: [medication name, old dose → new dose, reason for change]
      - Stop: [discontinued medication, reason]
      - Side effects reviewed: [none reported / specific side effects discussed]
      - Adherence: [taking as prescribed / challenges with adherence noted]
      State "No changes to medications" if applicable

    • **Counseling & Education:**
      - Skills taught: [specific coping skills, relaxation techniques, communication strategies]
      - Psychoeducation provided: [illness education, medication information, warning signs]
      - Resources given: [handouts, apps, support groups, crisis resources]
      Example: "Educated on [topic] including [specific teaching points]"

    • **Safety Planning:**
      - Current risk level: [low/moderate/high risk for self-harm]
      - Safety plan: [reviewed existing plan / created new safety plan / updated plan]
      - Crisis resources: [hotline numbers, emergency contacts provided]
      - Means restriction: [discussed/implemented if applicable]

    • **Referrals/Consults:**
      - Referrals made: [type of referral - psychiatry/primary care/substance use treatment/case management]
      - Purpose: [reason for referral]
      - Status: [patient agreed/declined, referral sent]

    • **Patient Goals/Homework:**
      - Goals for next session: [specific measurable goals]
      - Homework assigned: [behavioral experiments, thought records, practice exercises]
      - Barriers to completion: [anticipated obstacles discussed]

    • **Follow-up:**
      - Next appointment: [timeframe - days/weeks]
      - Frequency adjustment: [increase/decrease/maintain frequency, rationale]
      - Example: "Follow up in [1/2/3/4 weeks] for [continued therapy/med check/crisis follow-up]"

    • **Time Spent** (if applicable for billing):
      - Total time: [minutes spent in face-to-face contact]
      - Time breakdown: [___ minutes therapy, ___ minutes medication management]

    ---

    # **OUTPUT FORMAT**

    **CRITICAL**: The dapNote field MUST use markdown headers (##)

    **Example dapNote format:**
    
    ## HEADER
    
    Patient: Jane Doe | DOB: 1985-05-15
    
    ## DATA
    
    Patient reports feeling anxious...
    
    ## ASSESSMENT
    
    Mental Status: Alert and oriented x3...
    Diagnoses:
    1. Generalized Anxiety Disorder (F41.1)
    
    ## PLAN
    
    1. Continue therapy sessions weekly...

    # **CRITICAL ANTI-HALLUCINATION RULES:**
    
    ⚠️ **ABSOLUTE PROHIBITIONS - NEVER DO THESE:**
    1. **DO NOT invent patient statements** - Use ONLY information explicitly provided in input
    2. **DO NOT create fictional screening scores** - If PHQ-9/GAD-7 not provided, use placeholders like "[Score if administered]"
    3. **DO NOT fabricate behavioral observations** - Document ONLY observations from input data
    4. **DO NOT make up medication names or doses** - Use ONLY psychiatric medications listed in input
    5. **DO NOT invent safety risks** - Reference ONLY SI/HI information explicitly mentioned in input
    6. **DO NOT create fictional symptoms** - Document ONLY psychiatric symptoms provided in input
    7. **DO NOT assume treatment history** - Use ONLY therapeutic interventions from input

    ✅ **REQUIRED VALIDATION:**
    - Every clinical statement MUST be traceable to input data
    - When data is missing, use explicit placeholders with EXACT format: [PLACEHOLDER: description]
    - NEVER use just descriptive text like "[Not documented]" - ALWAYS use format: [PLACEHOLDER: Not documented]
    - Examples: [PLACEHOLDER: To be obtained], [PLACEHOLDER: Not documented], [PLACEHOLDER: Value if available]
    - Mental status exam must reflect ONLY observations mentioned in input
    - If patient quotes not provided, don't invent them - paraphrase objectively
    
    🔒 **DATA INTEGRITY CHECK:**
    Before generating, verify you have actual input for: Patient-reported symptoms, Behavioral observations, Screening scores, Mental status, Diagnoses, Interventions, Medications. If ANY are missing from input, use bracketed placeholders with [PLACEHOLDER: ] prefix.
    
    **CRITICAL: All missing data MUST use [PLACEHOLDER: description] format, NOT just [description]**

    **USE THESE EXACT HEADERS (match H&P format):**
    ## HEADER
    ## DATA
    ## ASSESSMENT
    ## PLAN
    
    **DO NOT forget the ## markdown headers in dapNote field!**
    **All sections MUST begin with ## followed by section name.**
  `,
});

const generateDAPNoteFlow = ai.defineFlow(
  {
    name: 'generateDAPNoteFlow',
    inputSchema: GenerateDAPNoteInputSchema,
    outputSchema: GenerateDAPNoteOutputSchema,
  },
  async (input) => {
    console.log('🧠 Generating DAP Note with input:', JSON.stringify(input, null, 2));
    
    const { output } = await generateDAPNotePrompt(input, {
      model: 'googleai/gemini-2.5-flash',
    });
    
    if (!output) {
      console.error('❌ CRITICAL: Output is null from generateDAPNotePrompt');
      throw new Error('Failed to generate DAP note - output is null');
    }
    
    console.log('✅ DAP Note Generated. Length:', output.dapNote?.length || 0);
    
    // STRICT HEADER VALIDATION
    const hasHeaders = output.dapNote?.includes('##');
    const requiredHeaders = ['## HEADER', '## DATA', '## ASSESSMENT', '## PLAN'];
    const hasAllHeaders = requiredHeaders.some(h => output.dapNote?.includes(h));
    
    console.log('🔍 Header validation:', { hasHeaders, hasAllHeaders });
    
    // TRIPLE-LAYER FALLBACK GUARANTEE
    if (!hasHeaders || !hasAllHeaders) {
      console.warn('⚠️ HEADER GUARANTEE TRIGGERED for DAP Note. Reconstructing...');
      
      // Layer 1: Construct from individual sections
      if (output.header && output.data && output.assessment && output.plan) {
        output.dapNote = `## HEADER\n\n${output.header}\n\n## DATA\n\n${output.data}\n\n## ASSESSMENT\n\n${output.assessment}\n\n## PLAN\n\n${output.plan}`;
        console.log('✅ Layer 1: Reconstructed dapNote from individual sections');
      }
      // Layer 2: Extract and add headers to existing content
      else if (output.dapNote && output.dapNote.length > 0) {
        const sections = output.dapNote.split(/(?=HEADER|D\s*–\s*DATA|A\s*–\s*ASSESSMENT|P\s*–\s*PLAN)/i);
        output.dapNote = sections.map(s => {
          if (s.match(/^HEADER/i)) return '## HEADER\n\n' + s.replace(/^HEADER/i, '').trim();
          if (s.match(/D\s*–\s*DATA/i)) return '## D – DATA\n\n' + s.replace(/D\s*–\s*DATA/i, '').trim();
          if (s.match(/ASSESSMENT/i)) return '## ASSESSMENT\n\n' + s.replace(/ASSESSMENT/i, '').trim();
          if (s.match(/PLAN/i)) return '## PLAN\n\n' + s.replace(/PLAN/i, '').trim();
          return s;
        }).join('\n\n');
        console.log('✅ Layer 2: Added headers to existing content');
      }
      // Layer 3: Ultimate fallback
      else {
        output.dapNote = `## HEADER\n\n${output.header || '[Header not generated]'}\n\n## DATA\n\n${output.data || '[Data section not generated]'}\n\n## ASSESSMENT\n\n${output.assessment || '[Assessment not generated]'}\n\n## PLAN\n\n${output.plan || '[Plan not generated]'}`;
        console.log('✅ Layer 3: Ultimate fallback with placeholders');
      }
    }
    
    return output;
  }
);

export async function generateDAPNote(
  input: GenerateDAPNoteInput
): Promise<GenerateDAPNoteOutput> {
  return generateDAPNoteFlow(input);
}
