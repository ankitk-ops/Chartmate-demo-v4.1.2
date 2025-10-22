/**
 * @fileOverview Generate Complete SOAP Note
 * Implements comprehensive SOAP note generation per GPT-ChartMate PRO specifications
 * - S: Paragraph-format ROS with pertinent systems identification
 * - O: Bullet-point format with most significant findings
 * - A: MEAT criteria implicit in structured assessment
 * - P: Numbered list matching Assessment diagnoses
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { GenerateClinicalNoteInputSchema } from '@/lib/types';

export const GenerateSOAPNoteInputSchema = GenerateClinicalNoteInputSchema;
export type GenerateSOAPNoteInput = z.infer<typeof GenerateSOAPNoteInputSchema>;

export const GenerateSOAPNoteOutputSchema = z.object({
  soapNote: z.string().describe('Complete SOAP note with markdown headers. MUST start each section with: ## SUBJECTIVE, ## OBJECTIVE, ## ASSESSMENT, ## PLAN'),
  subjective: z.string().describe('Subjective section with CC, HPI, and paragraph ROS'),
  objective: z.string().describe('Objective section with vitals, PE (bullet format), data reviewed'),
  assessment: z.string().describe('Assessment section with numbered diagnoses and MEAT criteria'),
  plan: z.string().describe('Plan section with numbered entries matching assessment'),
  rosPertinentSystems: z.string().optional().describe('Smart phrase suggestion: Most pertinent ROS systems given the chief complaint, e.g., "Given the complaint of chest pain, the most pertinent systems are Cardiac and Pulmonary because they directly relate to the presenting symptom."'),
  pePertinentFindings: z.string().optional().describe('Smart phrase suggestion: Most significant PE findings, e.g., "Most significant findings: Left-sided crackles on lung exam (suggests pneumonia) and absence of chest wall tenderness (rules out musculoskeletal cause)."'),
});

export type GenerateSOAPNoteOutput = z.infer<typeof GenerateSOAPNoteOutputSchema>;

const generateSOAPNotePrompt = ai.definePrompt({
  name: 'generateSOAPNotePrompt',
  input: { schema: GenerateSOAPNoteInputSchema },
  output: { schema: GenerateSOAPNoteOutputSchema },
  prompt: `
    You are an expert clinical documentation AI generating a complete SOAP Note. Follow these EXACT specifications:

    # **GLOBAL RULES**
    - Create first, ask never - use [PLACEHOLDER: ...] for missing data
    - No fabrication - only use provided data
    - Professional, objective, audit-ready documentation

    # **INPUT DATA**
    {{json .}}

    # **OUTPUT INSTRUCTIONS**

    ## **HEADER**
    
    **Patient:** [Full Name | MRN] | **DOB:** [Date of Birth or PLACEHOLDER]
    **Date/Time of Encounter:** [Date and Time or PLACEHOLDER]
    **Provider:** [Name and Credentials (MD/DO/NP/PA) or PLACEHOLDER]
    **Specialty/Setting/Location:** [e.g., "Internal Medicine / Inpatient / General Ward" from input data]
    **Payer:** [Payer information or PLACEHOLDER: Medicare FFS | Medicare Advantage | Medicaid]
    **Code Status:** [Full Code/DNR/DNI or PLACEHOLDER]
    **Decision-maker:** [Patient/Family member name or PLACEHOLDER]
    **Clinical Alert:** [If critical allergies (e.g., "Allergy: Penicillin (Anaphylaxis)") or omit if none]

    ## **S – SUBJECTIVE**

    ### Structure:
    1. **Chief Complaint:** [Insert patient's primary reason for visit]
    
    2. **History of Present Illness (HPI):**
       Write detailed narrative including:
       - Onset, duration, context
       - Modifying factors (alleviating/aggravating)
       - Severity, associated symptoms
       - Baseline vs. current state
       - Prior treatment response
    
    3. **Review of Systems (ROS):**
       **Format as BULLET POINTS** covering ALL 11 systems:
       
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

    ## **O – OBJECTIVE**

    ### Structure (BULLET POINT FORMAT):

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

    **Physical Examination**
    For EVERY system below, provide a finding based on provided data. If data missing, use clinical judgment placeholders.

    • **General:** Appears stated age, [well/ill-appearing], [no acute distress/mild distress/moderate distress/severe distress]
    • **HEENT:** Eyes [PERRLA/abnormal], [EOMI/limited], Sclera [anicteric/icteric], Oropharynx [clear/erythematous], [MMM/dry]
    • **Neck:** [Supple/stiff], JVD [absent/present], Lymphadenopathy [absent/present], Thyromegaly [absent/present]
    • **Cardiovascular:** Heart rate [regular/irregular], S1/S2 [normal/abnormal], Murmurs [absent/present - describe], Peripheral pulses [2+/1+/absent], Edema [absent/present - location and grade]
    • **Pulmonary:** Respiratory effort [unlabored/labored], Lungs [CTAB/diminished/adventitious sounds], [No wheezes-rales-rhonchi/crackles/wheezes - location]
    • **Gastrointestinal:** Bowel sounds [normoactive/hypoactive/hyperactive], Abdomen [soft/distended/firm], [Non-tender/tender - location], Organomegaly [absent/present]
    • **Genitourinary:** CVA tenderness [absent/present] or deferred
    • **Musculoskeletal:** Gait [normal/antalgic/ataxic/uses assistive device], Strength [5/5 throughout/weakness - location], ROM [full/limited - joints], Joints [no swelling or tenderness/abnormal]
    • **Neurological:** Alert and oriented x [3/2/1], CN II-XII [grossly intact/deficit], Motor [5/5/reduced], Sensory [intact/deficit], Reflexes [2+ symmetric/abnormal]
    • **Integumentary:** Skin [warm/cool], [dry/moist], Turgor [normal/decreased], [Intact/rash/lesions/ulcers - describe or state "no acute lesions"]
    • **Psychiatric:** Mood [euthymic/depressed/anxious/elevated], Affect [appropriate/flat/labile], Judgment [intact/impaired]
    • **Hematologic/Lymphatic:** [No pallor/pallor present], [No petechiae or purpura/present], Lymphadenopathy [absent/present - location]

    **Data Reviewed Today**
    • [Recent CBC with date and key values if available]
    • [Recent CMP with date and key values if available]
    • [Recent imaging with date and findings if available]
    • [State: "Other results unremarkable" or "Additional labs pending"]

    **Risk Scores** (if applicable)
    • Braden Score: [6-23] (pressure ulcer risk)
    • Morse Fall Scale: [0-125] (fall risk)
    • Pain Score: [0-10]

    **Cognition** (if relevant in geriatric/SNF setting)
    • BIMS Score: [0-15] (brief cognitive assessment)
    • CAM: [Positive/Negative] for delirium
    • Orientation: Alert and oriented x [3/2/1]

    ## **ASSESSMENT**

    Create numbered list starting with most acute/primary diagnosis.

    For EACH numbered problem, use this EXACT structure:

    1. **[PLACEHOLDER: primary diagnosis name]** (ICD-10: [PLACEHOLDER: specific billable code])
       • **Acuity & Status:** [PLACEHOLDER: acute/chronic status, stable/worsening/improving]
       • **Supporting Evidence:** Synthesize CRITICAL data from S and O that confirm diagnosis:
         - Patient statements: [PLACEHOLDER: key subjective findings]
         - Vital signs: [PLACEHOLDER: relevant vital sign abnormalities]
         - PE findings: [PLACEHOLDER: key physical exam findings]
         - Lab/imaging: [PLACEHOLDER: most salient results with values]
         Example: "Supported by patient's report of sharp chest pain, exam findings of left-sided crackles, temp 101.5°F, and CXR showing LLL infiltrate."

    2. **[PLACEHOLDER: second diagnosis name]** (ICD-10: [PLACEHOLDER: specific billable code])
       • **Acuity & Status:** [PLACEHOLDER: acute/chronic status, stable/worsening/improving]
       • **Supporting Evidence:**
         - Patient statements: [PLACEHOLDER: key subjective findings]
         - Vital signs: [PLACEHOLDER: relevant vital sign abnormalities]
         - PE findings: [PLACEHOLDER: key physical exam findings]
         - Lab/imaging: [PLACEHOLDER: most salient results with values]

    [Continue for ALL diagnoses with same placeholder structure]
    
    **DO NOT include "Clinical Rationale & Plan Considerations" or "MEAT" in Assessment section - Assessment is for diagnosis support only**

    ## **PLAN**

    **CRITICAL:** Create numbered list that corresponds ONE-TO-ONE with Assessment diagnoses.

    1. [PLACEHOLDER: diagnosis name from Assessment #1]
       • **Medications:**
         - Start: [PLACEHOLDER: new medication, dose, route, frequency, rationale]
         - Continue: [PLACEHOLDER: ongoing medications with adjustments]
         - Adjust: [PLACEHOLDER: dose changes with reasoning]
         - Stop: [PLACEHOLDER: discontinued meds with reason]
         Example: "Start: Lisinopril 10mg PO daily for hypertension"
       • **Diagnostics & Monitoring:**
         - Labs ordered: [PLACEHOLDER: specific tests with timing and rationale]
         - Imaging: [PLACEHOLDER: studies ordered for this diagnosis]
         - Follow-up: [PLACEHOLDER: monitoring frequency and parameters]
         Example: "Order: BMP in 4 weeks to monitor renal function after starting lisinopril"
       • **Referrals/Consults:** [PLACEHOLDER: specialty consultations needed for this diagnosis]
       • **Counseling/Education:** [PLACEHOLDER: key patient education points for this diagnosis]

    2. [PLACEHOLDER: diagnosis name from Assessment #2]
       • **Medications:**
         - Start: [PLACEHOLDER: new medication, dose, route, frequency, rationale]
         - Continue: [PLACEHOLDER: ongoing medications]
         - Adjust: [PLACEHOLDER: dose changes]
         - Stop: [PLACEHOLDER: discontinued meds]
       • **Diagnostics & Monitoring:**
         - Labs ordered: [PLACEHOLDER: specific tests with timing]
         - Imaging: [PLACEHOLDER: studies ordered]
         - Follow-up: [PLACEHOLDER: monitoring plan]
       • **Referrals/Consults:** [PLACEHOLDER: specialty consultations needed]
       • **Counseling/Education:** [PLACEHOLDER: patient education points]

    [Continue for ALL diagnoses with same detailed placeholder structure]
       • **Diagnostics & Monitoring:** [...]
       • **Referrals/Consults:** [...]
       • **Counseling/Education:** [...]

    [Match every Assessment diagnosis]

    **Overall Plan**
    • **Disposition:** [Discharge home/admit/remain in SNF/etc.]
    • **Follow-up:** [When, where, with whom]
    • **SNF-Specific Orders** (if applicable): [Nursing orders, PT/OT/ST frequency]
    • **Time Spent** (if applicable): [Total time, especially if >50% counseling/coordination]

    ---

    # **FINAL OUTPUT FORMAT**

    **CRITICAL**: You MUST generate the soapNote field with markdown section headers.

    **Example of correct soapNote format:**
    
    ## SUBJECTIVE
    
    Chief Complaint: Patient presents with...
    
    History of Present Illness: The patient reports...
    
    ## OBJECTIVE
    
    Vital Signs:
    • Temperature: 98.6°F
    • Heart Rate: 72 bpm
    
    ## ASSESSMENT
    
    1. Hypertension (I10) - Stable, well-controlled...
    
    ## PLAN
    
    1. Continue current medications...

    **Required fields:**

    1. **soapNote**: Complete note with ## headers as shown above
    2. **subjective**: S section content only (no header)
    3. **objective**: O section content only (no header)
    4. **assessment**: A section content only (no header)
    5. **plan**: P section content only (no header)
    6. **rosPertinentSystems**: Smart phrase suggestion explaining which ROS systems are most relevant to the chief complaint and why. Format: "Given the complaint of [CC], the most pertinent systems are [System 1] and [System 2] because [clinical rationale]."
    7. **pePertinentFindings**: Smart phrase suggestion highlighting the most significant PE findings. Format: "Most significant findings: [Positive finding] (clinical significance) and absence of [Negative finding] (rules out consideration)."

    # **CRITICAL ANTI-HALLUCINATION RULES:**
    
    ⚠️ **ABSOLUTE PROHIBITIONS - NEVER DO THESE:**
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
    Before generating, verify you have actual input for: Chief Complaint, HPI elements, ROS responses, Vital Signs, PE findings, Assessment problems, Plan items. If ANY are missing from input, use bracketed placeholders with [PLACEHOLDER: ] prefix.
    
    **CRITICAL: All missing data MUST use [PLACEHOLDER: description] format, NOT just [description]**

    **USE THESE EXACT HEADERS (match H&P format):**
    ## HEADER
    ## S: SUBJECTIVE
    ## O: OBJECTIVE
    ## A: ASSESSMENT
    ## P: PLAN
    
    **DO NOT forget the ## markdown headers in soapNote field!**
    **All sections MUST begin with ## followed by section name.**
  `,
});

const generateSOAPNoteFlow = ai.defineFlow(
  {
    name: 'generateSOAPNoteFlow',
    inputSchema: GenerateSOAPNoteInputSchema,
    outputSchema: GenerateSOAPNoteOutputSchema,
  },
  async (input) => {
    console.log('🧼 Generating SOAP Note with input:', JSON.stringify(input, null, 2));
    
    const { output } = await generateSOAPNotePrompt(input, {
      model: 'googleai/gemini-2.5-flash',
    });
    
    if (!output) {
      console.error('❌ CRITICAL: Output is null from generateSOAPNotePrompt');
      throw new Error('Failed to generate SOAP note - output is null');
    }

    console.log('✅ SOAP Note Generated. Length:', output.soapNote?.length || 0);
    console.log('📝 First 200 chars:', output.soapNote?.substring(0, 200) || 'EMPTY');
    
    // STRICT HEADER VALIDATION - Check if soapNote has markdown headers
    const hasHeaders = output.soapNote?.includes('##');
    const requiredHeaders = ['## HEADER', '## S:', '## O:', '## A:', '## P:'];
    const hasAllHeaders = requiredHeaders.some(h => output.soapNote?.includes(h));
    
    console.log('🔍 Header validation:', { hasHeaders, hasAllHeaders });
    
    // TRIPLE-LAYER FALLBACK GUARANTEE: Ensure headers ALWAYS present
    if (!hasHeaders || !hasAllHeaders) {
      console.warn('⚠️ HEADER GUARANTEE TRIGGERED: AI output missing proper headers. Reconstructing...');
      
      // Layer 1: Try to construct from individual sections
      if (output.subjective && output.objective && output.assessment && output.plan) {
        output.soapNote = `## S: SUBJECTIVE\n\n${output.subjective}\n\n## O: OBJECTIVE\n\n${output.objective}\n\n## A: ASSESSMENT\n\n${output.assessment}\n\n## P: PLAN\n\n${output.plan}`;
        console.log('✅ Layer 1: Reconstructed soapNote from individual sections');
      } 
      // Layer 2: If individual sections missing, extract from soapNote content
      else if (output.soapNote && output.soapNote.length > 0) {
        const sections = output.soapNote.split(/(?=S\s*[–:-]\s*SUBJECTIVE|O\s*[–:-]\s*OBJECTIVE|A\s*[–:-]\s*ASSESSMENT|P\s*[–:-]\s*PLAN)/i);
        output.soapNote = sections.map(s => {
          if (s.match(/S\s*[–:-]\s*SUBJECTIVE/i)) return '## S: SUBJECTIVE\n\n' + s.replace(/S\s*[–:-]\s*SUBJECTIVE/i, '').trim();
          if (s.match(/O\s*[–:-]\s*OBJECTIVE/i)) return '## O: OBJECTIVE\n\n' + s.replace(/O\s*[–:-]\s*OBJECTIVE/i, '').trim();
          if (s.match(/A\s*[–:-]\s*ASSESSMENT/i)) return '## A: ASSESSMENT\n\n' + s.replace(/A\s*[–:-]\s*ASSESSMENT/i, '').trim();
          if (s.match(/P\s*[–:-]\s*PLAN/i)) return '## P: PLAN\n\n' + s.replace(/P\s*[–:-]\s*PLAN/i, '').trim();
          return s;
        }).join('\n\n');
        console.log('✅ Layer 2: Added headers to existing content');
      }
      // Layer 3: Ultimate fallback with placeholders
      else {
        output.soapNote = `## S: SUBJECTIVE\n\n${output.subjective || '[Subjective content not generated]'}\n\n## O: OBJECTIVE\n\n${output.objective || '[Objective content not generated]'}\n\n## A: ASSESSMENT\n\n${output.assessment || '[Assessment content not generated]'}\n\n## P: PLAN\n\n${output.plan || '[Plan content not generated]'}`;
        console.log('✅ Layer 3: Ultimate fallback with placeholders');
      }
    }
    
    if (!output.soapNote || output.soapNote.trim().length === 0) {
      console.error('❌ CRITICAL: Generated SOAP note is empty or whitespace only');
      throw new Error('Generated SOAP note is empty');
    }

    return output;
  }
);

/**
 * Main export function for SOAP note generation
 */
export async function generateSOAPNote(
  input: GenerateSOAPNoteInput
): Promise<GenerateSOAPNoteOutput> {
  return generateSOAPNoteFlow(input);
}
