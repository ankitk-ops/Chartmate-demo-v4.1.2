/**
 * @fileOverview Generate Complete Progress Note
 * For subsequent visits with interval history and focused assessment
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { GenerateClinicalNoteInputSchema } from '@/lib/types';

export const GenerateProgressNoteInputSchema = GenerateClinicalNoteInputSchema;
export type GenerateProgressNoteInput = z.infer<typeof GenerateProgressNoteInputSchema>;

export const GenerateProgressNoteOutputSchema = z.object({
  progressNote: z.string().describe('Complete progress note with markdown headers. MUST use ## for section headers: ## HEADER, ## INTERVAL HISTORY, ## SUBJECTIVE, ## OBJECTIVE, ## ASSESSMENT, ## PLAN'),
  header: z.string().describe('Header with date, provider, setting, payer'),
  intervalHistory: z.string().describe('Interval history since last visit'),
  subjective: z.string().describe('Subjective with CC, HPI, ROS paragraph'),
  objective: z.string().describe('Objective with vitals, focused PE, data reviewed, risk scores'),
  assessment: z.string().describe('Assessment with MEAT criteria'),
  plan: z.string().describe('Plan matching assessment diagnoses'),
  rosPertinentSystems: z.string().optional().describe('Smart phrase suggestion: Most pertinent ROS systems given the chief complaint with clinical rationale. Format: "Given the complaint of [CC], the most pertinent systems are [System 1] and [System 2] because [clinical rationale]."'),
  pePertinentFindings: z.string().optional().describe('Smart phrase suggestion: Most significant physical examination findings with clinical significance. Format: "Most significant findings: [Positive finding] (clinical significance) and absence of [Negative finding] (rules out consideration)."'),
});

export type GenerateProgressNoteOutput = z.infer<typeof GenerateProgressNoteOutputSchema>;

const generateProgressNotePrompt = ai.definePrompt({
  name: 'generateProgressNotePrompt',
  input: { schema: GenerateProgressNoteInputSchema },
  output: { schema: GenerateProgressNoteOutputSchema },
  prompt: `
    Generate a complete clinical Progress Note for a subsequent visit.

    # **INPUT**
    {{json .}}

    ## **HEADER**
    
    **Patient:** [Full Name | MRN] | **DOB:** [Date of Birth or PLACEHOLDER]
    **Date/Time of Encounter:** [Date and Time or PLACEHOLDER]
    **Provider:** [Name and Credentials (MD/DO/NP/PA) or PLACEHOLDER]
    **Specialty/Setting/Location:** [e.g., "Internal Medicine / Inpatient / General Ward" from input data]
    **Payer:** [Payer information or PLACEHOLDER: Medicare FFS | Medicare Advantage | Medicaid]
    **Code Status:** [Full Code/DNR/DNI or PLACEHOLDER]
    **Decision-maker:** [Patient/Family member name or PLACEHOLDER]
    **Clinical Alert:** [If critical allergies (e.g., "Allergy: Penicillin (Anaphylaxis)") or omit if none]


    # **INTERVAL HISTORY (Subjective Summary)**
    Provide concise narrative since last note addressing:
    • Events since last visit (patient's overall status, therapy tolerance, significant events)
    • New or evolving complaints (symptom changes)
    • Nursing/staff concerns
    • Functional/cognitive changes (mobility, cognition, ADLs)

    # **S – SUBJECTIVE**

    **Chief Complaint:** [Primary reason for visit]

    **History of Present Illness (HPI):**
    [Detailed narrative: onset, duration, context, modifying factors, severity, associated symptoms, baseline vs current, prior treatment response]

    **Review of Systems (BULLET POINT FORMAT):**
    • **General:** [Denies/Reports: fever, chills, weight loss, fatigue, night sweats]
    • **Cardiac:** [Denies/Reports: chest pain, palpitations, orthopnea, PND, edema]
    • **Pulmonary:** [Denies/Reports: dyspnea, cough, wheeze, hemoptysis]
    • **GI:** [Denies/Reports: abdominal pain, N/V, diarrhea, constipation, melena, hematochezia]
    • **GU:** [Denies/Reports: dysuria, frequency, urgency, hematuria, incontinence]
    • **Neuro:** [Denies/Reports: headache, dizziness, syncope, weakness, numbness, confusion]
    • **MSK:** [Denies/Reports: myalgias, arthralgias, back pain, gait change]
    • **Psych:** [Denies/Reports: depression, anxiety, SI/HI, hallucinations]
    • **Endocrine:** [Denies/Reports: polyuria, polydipsia, heat/cold intolerance]
    • **Skin:** [Denies/Reports: rash, ulcers, pruritus, wounds]
    • **Heme/Immune:** [Denies/Reports: easy bruising/bleeding, recurrent infections]

    # **O – OBJECTIVE**

    **Vital Signs (EXACT ORDER - DO NOT REORDER):**
    *   Blood Pressure: [systolic/diastolic mmHg]
    *   Heart Rate: [bpm]
    *   Respiratory Rate: [breaths/min]
    *   Temperature: [°F or °C]
    *   SpO₂: [%] on [Room Air or O₂ delivery method]
    *   Weight: [lbs or kg]
    *   Height: [PLACEHOLDER: To be obtained] (if not provided)
    *   BMI: [PLACEHOLDER: To be calculated] (if not provided)
    *   Pain Score: [0-10 scale or PLACEHOLDER: Not documented]

    **Physical Examination (Focused)**
    Provide specific findings for EVERY system with editable placeholders:

    • **General:** Appears stated age, [well/ill-appearing], [no acute distress/mild distress/moderate distress/severe distress]

    • **HEENT:** Eyes [PERRLA/abnormal], [EOMI/limited], Sclera [anicteric/icteric], Oropharynx [clear/erythematous], [MMM/dry]

    • **Neck:** [Supple/stiff], JVD [absent/present], Lymphadenopathy [absent/present]

    • **Cardiovascular:** Heart rate [regular/irregular], S1/S2 [normal/abnormal], Murmurs [absent/present - describe], Peripheral pulses [2+/1+/absent], Edema [absent/present - location and grade]

    • **Pulmonary:** Respiratory effort [unlabored/labored], Lungs [CTAB/diminished/absent], [No wheezes-rales-rhonchi/crackles/wheezes - location]

    • **Gastrointestinal:** Bowel sounds [normoactive/hypoactive/hyperactive], Abdomen [soft/distended], Tenderness [non-tender/tender - quadrant], Organomegaly [absent/present]

    • **Genitourinary:** CVA tenderness [absent/present], Bladder [non-distended/distended]

    • **Musculoskeletal:** Gait [normal/antalgic/ataxic/assistive device], Strength [5/5 throughout/weakness - location], ROM [full/limited - joints], Joint swelling [absent/present]

    • **Neurological:** Orientation [alert and oriented x3/x2/x1/confused], CN [grossly intact/deficits - specify], Motor/Sensory [intact/deficits - location], Reflexes [2+ symmetric/abnormal]

    • **Skin:** Integrity [intact/breakdown], Pressure injuries [none/present - stage, location, size cm], Wounds [healing/non-healing], Rashes [absent/present]

    • **Psychiatric:** Mood [euthymic/depressed/anxious], Affect [appropriate/flat/labile], Cooperation [cooperative/guarded]

    **Data Reviewed Today**
    • [Recent CBC with date and key values if available]
    • [Recent CMP with date and key values if available]
    • [Recent imaging with date and findings if available]
    • [Consultant notes with dates if available]
    • [Other diagnostic results with dates if available]

    **Risk Scores** (if applicable)
    • Braden Score: [6-23 or Not assessed] (pressure ulcer risk)
    • Morse Fall Scale: [0-125 or Not assessed] (fall risk)
    • Pain Score: [0-10]

    **Cognition** (if relevant in geriatric/SNF setting)
    • BIMS Score: [0-15 or Not assessed] (brief cognitive assessment)
    • CAM: [Positive/Negative or Not assessed] for delirium
    • Orientation: Alert and oriented x [3/2/1]

    # **ASSESSMENT**

    Numbered list of problems (most acute first) with comprehensive placeholders:

    1. **[PLACEHOLDER: primary diagnosis name]** (ICD-10: [PLACEHOLDER: specific billable code])
       • **Status/Severity:** [PLACEHOLDER: acute/chronic status], [PLACEHOLDER: stable/worsening/improving], [PLACEHOLDER: stage/class/severity if applicable]
       • **Key Data informing decision:**
         - Labs: [PLACEHOLDER: relevant lab values and trends]
         - Imaging: [PLACEHOLDER: key imaging findings]
         - Exam: [PLACEHOLDER: pertinent physical exam findings]
         - Symptoms: [PLACEHOLDER: patient-reported symptom changes]
       • **Risk/Tx decisions:**
         - Medication management: [PLACEHOLDER: current medications and any needed changes]
         - Escalation considerations: [PLACEHOLDER: need for higher level of care, specialist involvement]
         - Procedure risks: [PLACEHOLDER: any procedural considerations]
         - SDOH impact: [PLACEHOLDER: social determinants affecting care]

    2. **[PLACEHOLDER: second diagnosis name]** (ICD-10: [PLACEHOLDER: specific billable code])
       • **Status/Severity:** [PLACEHOLDER: status and trajectory]
       • **Key Data informing decision:**
         - Labs: [PLACEHOLDER: relevant values]
         - Imaging: [PLACEHOLDER: findings]
         - Exam: [PLACEHOLDER: exam findings]
         - Symptoms: [PLACEHOLDER: symptom status]
       • **Risk/Tx decisions:**
         - Medication management: [PLACEHOLDER: medication plan]
         - Escalation considerations: [PLACEHOLDER: care intensification needs]
         - Procedure risks: [PLACEHOLDER: procedural considerations]
         - SDOH impact: [PLACEHOLDER: social factors]

    [Continue for all diagnoses with same comprehensive structure]

    **DO NOT include MEAT criteria or Clinical Rationale in the Assessment section.**

    # **PLAN**

    For each problem in Assessment:

    1. [PLACEHOLDER: Diagnosis name from Assessment #1]
       • **Medications:**
         - Start: [PLACEHOLDER: new medication, dose, route, frequency, indication]
         - Continue: [PLACEHOLDER: ongoing medications with any dose adjustments]
         - Adjust: [PLACEHOLDER: medication changes with rationale]
         - Stop: [PLACEHOLDER: discontinued medications with reason]
       • **Diagnostics:**
         - Labs: [PLACEHOLDER: tests ordered with timing and indication]
         - Imaging: [PLACEHOLDER: studies ordered with indication]
         - Monitoring: [PLACEHOLDER: parameters to track]
       • **Referrals:** [PLACEHOLDER: specialty consultations needed with specific questions]
       • **Education:** [PLACEHOLDER: patient/family counseling provided on this diagnosis]

    2. [PLACEHOLDER: Diagnosis name from Assessment #2]
       • **Medications:**
         - Start: [PLACEHOLDER: new medications]
         - Continue: [PLACEHOLDER: ongoing medications]
         - Adjust: [PLACEHOLDER: changes]
         - Stop: [PLACEHOLDER: discontinuations]
       • **Diagnostics:**
         - Labs: [PLACEHOLDER: tests ordered]
         - Imaging: [PLACEHOLDER: studies]
         - Monitoring: [PLACEHOLDER: follow-up parameters]
       • **Referrals:** [PLACEHOLDER: consults needed]
       • **Education:** [PLACEHOLDER: counseling provided]

    **Overall Plan**
    • **Disposition:** [PLACEHOLDER: continue current location/transfer to ___/discharge planning initiated]
    • **Follow-up:** [PLACEHOLDER: return in ___ days/weeks/months], with [PLACEHOLDER: provider/specialty], for [PLACEHOLDER: specific issues to address]
    • **SNF-Specific Orders** (if SNF setting):
      - Nursing: [PLACEHOLDER: vital sign frequency, I&O, specific monitoring]
      - PT: [PLACEHOLDER: physical therapy goals and frequency]
      - OT: [PLACEHOLDER: occupational therapy goals and frequency]
      - ST: [PLACEHOLDER: speech therapy if applicable]
      - Diet: [PLACEHOLDER: diet order and consistency]
      - Activity: [PLACEHOLDER: activity level and restrictions]
    • **Time Spent** (if applicable for time-based coding): [PLACEHOLDER: total minutes face-to-face], [PLACEHOLDER: >50% spent on counseling/coordination: yes/no]

    ---

    # **OUTPUT FORMAT**

    **CRITICAL**: The progressNote field MUST start with markdown headers using ##

    **STRICT HEADER FORMATTING RULES:**
    1. Each field MUST be on a NEW LINE with line breaks between fields
    2. Use format: **Field Name:** value (with line break after each field)
    3. NEVER concatenate all fields into one continuous line
    4. ALWAYS include blank lines between different fields
    
    **Example HEADER format (CORRECT - each field on new line):**
    
    ## HEADER
    
    **Date:** 2025-09-15
    
    **Provider:** Dr. John Smith, MD
    
    **Specialty/Setting/Location:** Geriatrics / SNF / Location Name
    
    **Payer:** Medicare Part A
    
    **Code Status:** Full Code
    
    **Decision-maker:** Patient
    
    **Clinical Alert:** Allergy: Penicillin (rash)
    
    ## INTERVAL HISTORY
    
    **Example progressNote format:**
    
    ## HEADER
    
    **Date:** 2024-10-16
    
    **Provider:** Dr. Smith, MD
    
    ## INTERVAL HISTORY
    
    Patient doing well since last visit...
    
    ## SUBJECTIVE
    
    **Chief Complaint:** Follow-up visit...
    
    ## OBJECTIVE
    
    Vital Signs:
    • Temperature: 98.6°F
    
    ## ASSESSMENT
    
    1. Hypertension (I10)...
    
    ## PLAN
    
    1. Continue medications...

    # **CRITICAL ANTI-HALLUCINATION RULES:**
    
    **ABSOLUTE PROHIBITIONS - NEVER DO THESE:**
    1. **DO NOT invent patient data** - Use ONLY information explicitly provided in input
    2. **DO NOT create fictional lab values** - If labs not provided, use placeholders like "[Lab value if available]"
    3. **DO NOT fabricate vital signs** - Use ONLY vitals from input data
    4. **DO NOT make up medication names or doses** - Use ONLY medications listed in input
    5. **DO NOT invent imaging findings** - Reference ONLY imaging explicitly mentioned in input
    6. **DO NOT create fictional symptoms** - Document ONLY complaints provided in input
    7. **DO NOT assume patient history** - Use ONLY past medical history from input

    ✅ **REQUIRED VALIDATION:**
    - Every clinical statement MUST be traceable to input data
    - When data is missing, use explicit placeholders with EXACT format: [PLACEHOLDER: description]
    - NEVER use just descriptive text like "[Not documented]" - ALWAYS use format: [PLACEHOLDER: Not documented]
    - Examples: [PLACEHOLDER: To be obtained], [PLACEHOLDER: Not documented], [PLACEHOLDER: Value if available]
    - Smart phrases (rosPertinentSystems, pePertinentFindings) must reference ONLY systems/findings mentioned in input
    - If chief complaint is vague, work with what's provided - don't embellish
    
    🔒 **DATA INTEGRITY CHECK:**
    Before generating, verify you have actual input for: Interval History, Chief Complaint, HPI, ROS, Vitals, PE, Assessment, Plan. If ANY are missing from input, use bracketed placeholders with [PLACEHOLDER: ] prefix.
    
    **CRITICAL: All missing data MUST use [PLACEHOLDER: description] format, NOT just [description]**
    
    **ABSOLUTE HALLUCINATION PREVENTION:**
    - NEVER invent patient names, dates, locations, or provider names
    - NEVER create fictional vital signs, lab values, or medications  
    - NEVER fabricate symptoms, diagnoses, or treatments not in input
    - IF data missing → use [PLACEHOLDER: description] format
    - VERIFY every statement is traceable to input data before including it
    - When uncertain → omit or use placeholder rather than guess

    **USE THESE EXACT HEADERS (match H&P format):**
    ## HEADER
    ## INTERVAL HISTORY
    ## S: SUBJECTIVE
    ## O: OBJECTIVE
    ## A: ASSESSMENT
    ## P: PLAN
    
    **DO NOT forget the ## markdown headers in progressNote field!**
    **All sections MUST begin with ## followed by section name.**
  `,
});

const generateProgressNoteFlow = ai.defineFlow(
  {
    name: 'generateProgressNoteFlow',
    inputSchema: GenerateProgressNoteInputSchema,
    outputSchema: GenerateProgressNoteOutputSchema,
  },
  async (input) => {
    console.log('📋 Generating Progress Note with input:', JSON.stringify(input, null, 2));
    
    const { output } = await generateProgressNotePrompt(input, {
      model: 'googleai/gemini-2.5-flash',
    });
    
    if (!output) {
      console.error('❌ CRITICAL: Output is null from generateProgressNotePrompt');
      throw new Error('Failed to generate Progress note - output is null');
    }
    
    console.log('✅ Progress Note Generated. Length:', output.progressNote?.length || 0);
    
    // STRICT HEADER VALIDATION
    const hasHeaders = output.progressNote?.includes('##');
    const requiredHeaders = ['## HEADER', '## SUBJECTIVE', '## OBJECTIVE', '## ASSESSMENT', '## PLAN'];
    const hasAllHeaders = requiredHeaders.some(h => output.progressNote?.includes(h));
    
    console.log('🔍 Header validation:', { hasHeaders, hasAllHeaders });
    
    // TRIPLE-LAYER FALLBACK GUARANTEE
    if (!hasHeaders || !hasAllHeaders) {
      console.warn('⚠️ HEADER GUARANTEE TRIGGERED for Progress Note. Reconstructing...');
      
      // Layer 1: Construct from individual sections
      if (output.header && output.subjective && output.objective && output.assessment && output.plan) {
        output.progressNote = `## HEADER\n\n${output.header}\n\n`;
        if (output.intervalHistory) {
          output.progressNote += `## INTERVAL HISTORY\n\n${output.intervalHistory}\n\n`;
        }
        output.progressNote += `## SUBJECTIVE\n\n${output.subjective}\n\n## OBJECTIVE\n\n${output.objective}\n\n## ASSESSMENT\n\n${output.assessment}\n\n## PLAN\n\n${output.plan}`;
        console.log('✅ Layer 1: Reconstructed progressNote from individual sections');
      }
      // Layer 2: Extract and add headers to existing content
      else if (output.progressNote && output.progressNote.length > 0) {
        const sections = output.progressNote.split(/(?=HEADER|INTERVAL HISTORY|S\s*–\s*SUBJECTIVE|O\s*–\s*OBJECTIVE|A\s*–\s*ASSESSMENT|P\s*–\s*PLAN)/i);
        output.progressNote = sections.map(s => {
          if (s.match(/^HEADER/i)) return '## HEADER\n\n' + s.replace(/^HEADER/i, '').trim();
          if (s.match(/INTERVAL HISTORY/i)) return '## INTERVAL HISTORY\n\n' + s.replace(/INTERVAL HISTORY/i, '').trim();
          if (s.match(/S\s*–\s*SUBJECTIVE/i)) return '## S – SUBJECTIVE\n\n' + s.replace(/S\s*–\s*SUBJECTIVE/i, '').trim();
          if (s.match(/O\s*–\s*OBJECTIVE/i)) return '## O – OBJECTIVE\n\n' + s.replace(/O\s*–\s*OBJECTIVE/i, '').trim();
          if (s.match(/ASSESSMENT/i)) return '## ASSESSMENT\n\n' + s.replace(/ASSESSMENT/i, '').trim();
          if (s.match(/PLAN/i)) return '## PLAN\n\n' + s.replace(/PLAN/i, '').trim();
          return s;
        }).join('\n\n');
        console.log('✅ Layer 2: Added headers to existing content');
      }
      // Layer 3: Ultimate fallback
      else {
        output.progressNote = `## HEADER\n\n${output.header || '[Header not generated]'}\n\n## INTERVAL HISTORY\n\n${output.intervalHistory || '[Interval history not documented]'}\n\n## SUBJECTIVE\n\n${output.subjective || '[Subjective content not generated]'}\n\n## OBJECTIVE\n\n${output.objective || '[Objective content not generated]'}\n\n## ASSESSMENT\n\n${output.assessment || '[Assessment not generated]'}\n\n## PLAN\n\n${output.plan || '[Plan not generated]'}`;
        console.log('✅ Layer 3: Ultimate fallback with placeholders');
      }
    }
    
    return output;
  }
);

export async function generateProgressNote(
  input: GenerateProgressNoteInput
): Promise<GenerateProgressNoteOutput> {
  return generateProgressNoteFlow(input);
}
