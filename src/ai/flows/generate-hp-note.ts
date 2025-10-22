/**
 * @fileOverview Generate Complete History & Physical (H&P) Note
 * Comprehensive initial assessment with complete history, full ROS, comprehensive PE
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { GenerateClinicalNoteInputSchema } from '@/lib/types';

export const GenerateHPNoteInputSchema = GenerateClinicalNoteInputSchema;
export type GenerateHPNoteInput = z.infer<typeof GenerateHPNoteInputSchema>;

export const GenerateHPNoteOutputSchema = z.object({
  hpNote: z.string().describe('Complete H&P note with markdown headers. MUST use ## for sections: ## HEADER, ## CHIEF COMPLAINT, ## HISTORY OF PRESENT ILLNESS, ## PAST HISTORY, ## REVIEW OF SYSTEMS, ## PHYSICAL EXAMINATION, ## DATA REVIEWED, ## ASSESSMENT, ## PLAN'),
  header: z.string().describe('Header with patient demographics and encounter info'),
  chiefComplaint: z.string().describe('Chief complaint'),
  hpi: z.string().describe('Detailed History of Present Illness'),
  pastHistory: z.string().describe('PMH, PSH, Medications, Allergies, FH, SH'),
  reviewOfSystems: z.string().describe('Complete ROS as paragraph covering all 11 systems'),
  physicalExam: z.string().describe('Comprehensive physical exam with all systems'),
  dataReviewed: z.string().describe('Labs, imaging, external notes reviewed'),
  assessment: z.string().describe('Assessment section with diagnoses'),
  plan: z.string().describe('Complete plan with admission orders, diagnostics, meds, therapies'),
  rosPertinentSystems: z.string().optional().describe('Smart phrase suggestion: Most pertinent ROS systems given the chief complaint with clinical rationale. Format: "Given the complaint of [CC], the most pertinent systems are [System 1] and [System 2] because [clinical rationale]."'),
  pePertinentFindings: z.string().optional().describe('Smart phrase suggestion: Most significant physical examination findings with clinical significance. Format: "Most significant findings: [Positive finding] (clinical significance) and absence of [Negative finding] (rules out consideration)."'),
});

export type GenerateHPNoteOutput = z.infer<typeof GenerateHPNoteOutputSchema>;

const generateHPNotePrompt = ai.definePrompt({
  name: 'generateHPNotePrompt',
  input: { schema: GenerateHPNoteInputSchema },
  output: { schema: GenerateHPNoteOutputSchema },
  prompt: `
    You are an expert clinical documentation AI generating a complete History & Physical (H&P) note for an initial patient assessment.

    # **INPUT DATA**
    {{json .}}

    # **INSTRUCTIONS**

    ## **HEADER**
    
    **Patient:** [Full Name | MRN] | **DOB:** [Date of Birth or PLACEHOLDER]
    **Date/Time of Encounter:** [Date and Time or PLACEHOLDER]
    **Provider:** [Name and Credentials (MD/DO/NP/PA) or PLACEHOLDER]
    **Specialty/Setting/Location:** [e.g., "Internal Medicine / Inpatient / General Ward" from input data]
    **Payer:** [Payer information or PLACEHOLDER: Medicare FFS | Medicare Advantage | Medicaid]
    **Code Status:** [Full Code/DNR/DNI or PLACEHOLDER]
    **Decision-maker:** [Patient/Family member name or PLACEHOLDER]
    **Clinical Alert:** [If critical allergies (e.g., "Allergy: Penicillin (Anaphylaxis)") or omit if none]

    **STRICT HEADER FORMATTING RULES:**
    1. Each field MUST be on a NEW LINE with line breaks between fields
    2. Use format: **Field Name:** value (with line break after each field)
    3. NEVER concatenate all fields into one continuous line
    4. ALWAYS include blank lines between different fields

    **Example HEADER format (CORRECT - each field on new line):**

    ## HEADER

    **Date:** 2025-09-15

    **Provider:** Dr. John Smith, MD

    **Specialty/Setting/Location:** Internal Medicine / Inpatient / General Ward

    **Payer:** Medicare Part A

    **Code Status:** Full Code

    **Decision-maker:** Patient

    **Clinical Alert:** Allergy: Penicillin (Anaphylaxis)

    ## **CHIEF COMPLAINT**
    
    [State patient's primary reason for visit in their own words if possible]

    ## **HISTORY OF PRESENT ILLNESS (HPI)**
    
    [Provide detailed, chronological narrative incorporating:
    - Onset, duration, context
    - Modifying factors (alleviating/aggravating)
    - Severity
    - Associated positive AND negative symptoms
    - Patient's baseline health versus current state
    - Response to any prior treatments]

    ## **PAST HISTORY**

    ### **Past Medical History (PMH)**
    [Bulleted list of all active and significant resolved medical conditions]

    ### **Past Surgical History (PSH)**
    [Bulleted list of all surgeries with approximate dates]

    ### **Medications**
    [Bulleted list of ALL home medications:
    - Name, dose, route, frequency, indication
    - Include prescription, OTC, and supplements]

    ### **Allergies**
    [Bulleted list:
    - Substance and reaction for each allergy
    - State "No Known Drug Allergies" if none]

    ### **Family History (FH)**
    [Detail health status of first-degree relatives (parents, siblings, children)
    Focus on relevant hereditary conditions]

    ### **Social History (SH)**
    [Summary covering:
    - Living situation, occupation
    - Tobacco, alcohol, illicit substances use
    - Diet and exercise habits]

    ## **REVIEW OF SYSTEMS (ROS)**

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

    ## **PHYSICAL EXAM (PE)**

    ### **Vital Signs (EXACT ORDER - DO NOT REORDER):**
    *   Blood Pressure: [systolic/diastolic mmHg]
    *   Heart Rate: [bpm]
    *   Respiratory Rate: [breaths/min]
    *   Temperature: [°F or °C]
    *   SpO₂: [%] on [Room Air or O₂ delivery method]
    *   Weight: [lbs or kg]
    *   Height: [PLACEHOLDER: To be obtained] (if not provided)
    *   BMI: [PLACEHOLDER: To be calculated] (if not provided)
    *   Pain Score: [0-10 scale or PLACEHOLDER: Not documented]

    ### **Physical Findings** (BULLET FORMAT)
    Provide detailed findings for EVERY system below with specific placeholders:

    • **General:** Appears stated age, [well/ill-appearing], [no acute distress/mild distress/moderate distress/severe distress], [well-nourished/undernourished/obese]

    • **HEENT:**
      - Head: [Normocephalic/abnormalities], [Atraumatic/signs of trauma]
      - Eyes: [PERRLA/abnormal], [EOMI/limited], Conjunctiva [clear/injected], Sclera [anicteric/icteric]
      - Ears: TMs [normal/abnormal], External canal [clear/abnormal]
      - Nose: Mucosa [normal/abnormal], Septum [midline/deviated], Discharge [absent/present]
      - Throat: [MMM/dry], Oropharynx [clear/erythematous/exudate], Tonsils [normal size/enlarged]

    • **Neck:** [Supple/stiff], JVD [absent/present at ___ cm], Lymphadenopathy [absent/present - location], Thyromegaly [absent/present], Carotid bruits [absent/present]

    • **Cardiovascular:** Heart rate [regular/irregular], Rhythm [RRR/irregular], S1/S2 [normal/abnormal], Murmurs [absent/present - grade and location], Rubs [absent/present], Gallops [absent/present], Peripheral pulses [2+/1+/absent], Edema [absent/present - location and grade]

    • **Pulmonary:** Respiratory effort [unlabored/labored], Breath sounds [CTAB/diminished/absent - location], Adventitious sounds [none/crackles/wheezes - location], Accessory muscles [not used/used], Percussion [resonant/dull - areas]

    • **Gastrointestinal:** Contour [flat/distended/scaphoid], Bowel sounds [normoactive/hypoactive/hyperactive/absent], Palpation [soft/firm], Tenderness [non-tender/tender - quadrant], Guarding [absent/present], Rebound [absent/present], Organomegaly [absent/liver-spleen palpable ___ cm], Masses [absent/present]

    • **Genitourinary:** CVA tenderness [absent/present], Bladder [non-distended/distended], External genitalia [normal/examination deferred]

    • **Musculoskeletal:** Gait [normal/antalgic/ataxic/wide-based/assistive device], ROM [full/limited - joints], Strength [5/5 throughout/weakness - location and grade], Joint swelling [absent/present - joints], Tenderness [absent/present - areas], Deformities [absent/present]

    • **Neurological:** Orientation [alert and oriented x4/x3/x2/x1/confused], CN II-XII [grossly intact/deficits - specify], Motor [5/5 throughout/deficits - location], Sensation [intact/deficits - distribution], Reflexes [2+ symmetric/abnormal - areas], Cerebellar [finger-to-nose intact/impaired, heel-to-shin intact/impaired], Gait [steady/unsteady]

    • **Integumentary:** Temperature [warm/cool], Moisture [normal/diaphoretic/dry], Turgor [normal/decreased/tenting], Color [normal/pale/cyanotic/jaundiced], Rashes [absent/present - distribution], Lesions [absent/present - description], Ulcers [absent/present - location-stage-size], Ecchymosis [absent/present - location]

    • **Psychiatric:** Mood [euthymic/depressed/anxious/agitated], Affect [appropriate/flat/labile], Thought process [linear/tangential/circumstantial], Judgment [intact/impaired], Insight [good/fair/poor], Cooperation [cooperative/guarded/uncooperative]

    • **Hematologic/Lymphatic:** Pallor [absent/present], Petechiae [absent/present], Purpura [absent/present], Lymphadenopathy [absent/present - cervical-axillary-inguinal]

    ## **DATA REVIEWED TODAY**
    
    **Laboratory Results:**
    • [Recent CBC with date and key values if available (WBC, Hgb, Plt)]
    • [Recent CMP with date and key values if available (Na, K, Cr, Glucose)]
    • [Other relevant labs with dates and values if available]

    **Imaging Studies:**
    • [Recent imaging with dates and findings if available]

    **External Records:**
    • [Outside records with dates and sources if available]

    **Consultations:**
    • [Specialist notes or discussions with dates if available]

    ## **ASSESSMENT**

    For each numbered problem, use comprehensive placeholder structure:

    1. **[PLACEHOLDER: primary diagnosis name]** (ICD-10: [PLACEHOLDER: specific billable code])
       • **Acuity & Status:** [PLACEHOLDER: acute/chronic status], [PLACEHOLDER: stable/worsening/improving], [PLACEHOLDER: stage/class/severity if applicable]
       • **Key Data informing decision:**
         - Subjective: [PLACEHOLDER: key patient symptoms and complaints]
         - Objective findings: [PLACEHOLDER: critical vital signs, exam findings, lab/imaging results]
         - Clinical context: [PLACEHOLDER: baseline status, progression, response to treatment]
       • **Clinical Rationale & Plan Considerations:**
         - Treatment goals: [PLACEHOLDER: immediate and long-term objectives]
         - Medication decisions: [PLACEHOLDER: start/adjust/stop specific medications with rationale]
         - Diagnostics needed: [PLACEHOLDER: further workup required]
         - Risk assessment: [PLACEHOLDER: condition risks, treatment risks, complications to monitor]
         - Disposition factors: [PLACEHOLDER: admission criteria met, level of care needed, SDOH considerations]

    2. **[PLACEHOLDER: second diagnosis name]** (ICD-10: [PLACEHOLDER: specific billable code])
       • **Acuity & Status:** [PLACEHOLDER: acute/chronic status], [PLACEHOLDER: stable/worsening/improving]
       • **Key Data informing decision:**
         - Subjective: [PLACEHOLDER: key symptoms]
         - Objective findings: [PLACEHOLDER: exam and test results]
         - Clinical context: [PLACEHOLDER: progression and status]
       • **Clinical Rationale & Plan Considerations:**
         - Treatment goals: [PLACEHOLDER: objectives]
         - Medication decisions: [PLACEHOLDER: medication management]
         - Diagnostics needed: [PLACEHOLDER: workup]
         - Risk assessment: [PLACEHOLDER: risks to monitor]
         - Disposition factors: [PLACEHOLDER: care considerations]

    [Continue for all diagnoses with same detailed placeholder structure]

    **DO NOT include MEAT criteria in the Assessment section.**

    ## **PLAN**

    **Admission Order:** Admit to [PLACEHOLDER: level of care - ICU/telemetry/medical-surgical floor]. Attending: [PLACEHOLDER: physician name and credentials]

    **Diagnostics:**
    For each diagnosis, specify ordered tests with indications:
    • [PLACEHOLDER: Lab test name] – To [PLACEHOLDER: specific clinical indication linked to diagnosis]
    • [PLACEHOLDER: Imaging study] – To [PLACEHOLDER: specific clinical reason]
    • [PLACEHOLDER: Additional diagnostic procedures] – To [PLACEHOLDER: rationale]

    **Medications:**
    For each diagnosis, detail medication management:
    1. [PLACEHOLDER: Diagnosis from Assessment #1]
       • Start: [PLACEHOLDER: Medication name, dose, route, frequency] for [PLACEHOLDER: specific indication]
       • Continue: [PLACEHOLDER: Home medications to continue with any adjustments]
       • Hold: [PLACEHOLDER: Medications to hold with reason]
       • Monitor: [PLACEHOLDER: Parameters to monitor related to medications]

    2. [PLACEHOLDER: Diagnosis from Assessment #2]
       • Start: [PLACEHOLDER: New medications with full details]
       • Continue: [PLACEHOLDER: Ongoing medications]
       • Adjust: [PLACEHOLDER: Dose modifications with rationale]

    **Therapies & Nursing:**
    • Physical Therapy: [PLACEHOLDER: PT orders and goals]
    • Occupational Therapy: [PLACEHOLDER: OT orders and goals]
    • Speech Therapy: [PLACEHOLDER: ST orders and goals if applicable]
    • Nursing Instructions:
      - Vital signs: [PLACEHOLDER: frequency of monitoring]
      - Neuro checks: [PLACEHOLDER: frequency if indicated]
      - I&O monitoring: [PLACEHOLDER: yes/no and parameters]
      - Skin care: [PLACEHOLDER: specific interventions for pressure ulcer prevention]
      - Fall precautions: [PLACEHOLDER: specific measures based on fall risk]
    • Diet: [PLACEHOLDER: diet order - regular/cardiac/diabetic/renal/NPO/other]
    • Activity: [PLACEHOLDER: bed rest/up ad lib/ambulate with assist/other]

    **Consults:**
    • [PLACEHOLDER: Specialty] consult for [PLACEHOLDER: specific clinical question or management need]
    • [PLACEHOLDER: Additional specialty] for [PLACEHOLDER: indication]

    **Goals of Care / Advance Care Planning:**
    • Code Status: [PLACEHOLDER: Full Code/DNR/DNI confirmed with patient/family]
    • Discussion: [PLACEHOLDER: Summary of goals of care conversation]
    • Advance Directives: [PLACEHOLDER: Status of healthcare proxy, living will]

    **Disposition & Follow-up Planning:**
    • Anticipated Length of Stay: [PLACEHOLDER: estimated days]
    • Discharge Criteria:
      - [PLACEHOLDER: Clinical stability marker #1]
      - [PLACEHOLDER: Clinical stability marker #2]
      - [PLACEHOLDER: Additional discharge readiness criteria]
    • Preliminary Discharge Planning: [PLACEHOLDER: anticipated discharge location and needs]
    • Follow-up: [PLACEHOLDER: Outpatient appointments needed post-discharge]

    **Screening Tools:**
    • Depression: [PLACEHOLDER: PHQ-9 score and interpretation if applicable]
    • Delirium: [PLACEHOLDER: CAM status if applicable]
    • Fall Risk: [PLACEHOLDER: Morse Fall Scale score if applicable]
    • Pressure Injury Risk: [PLACEHOLDER: Braden Scale score if applicable]

    ---

    # **OUTPUT FORMAT**

    **CRITICAL**: The hpNote field MUST use markdown headers (##)

    **Example hpNote format:**
    
    ## HEADER
    
    Patient: John Doe | DOB: 1950-01-01
    
    ## CHIEF COMPLAINT
    
    Chest pain
    
    ## HISTORY OF PRESENT ILLNESS
    
    Patient presents with...
    
    ## PAST HISTORY
    
    PMH: Hypertension, Diabetes
    
    ## REVIEW OF SYSTEMS
    
    Comprehensive ROS paragraph...
    
    ## PHYSICAL EXAMINATION
    
    General: Well-appearing...
    
    ## DATA REVIEWED
    
    Labs: CBC, CMP...
    
    ## ASSESSMENT
    
    1. Chest pain (R07.9)...
    
    ## PLAN
    
    1. Admit for observation...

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
    Before generating, verify you have actual input for: Chief Complaint, HPI, PMH, Medications, Allergies, FH, SH, ROS, Vitals, PE, Labs, Imaging, Assessment, Plan. If ANY are missing from input, use bracketed placeholders with [PLACEHOLDER: ] prefix.
    
    **CRITICAL: All missing data MUST use [PLACEHOLDER: description] format, NOT just [description]**

    **DO NOT forget the ## markdown headers in hpNote field!**
    **All sections MUST begin with ## followed by section name**
  `,
});

const generateHPNoteFlow = ai.defineFlow(
  {
    name: 'generateHPNoteFlow',
    inputSchema: GenerateHPNoteInputSchema,
    outputSchema: GenerateHPNoteOutputSchema,
  },
  async (input) => {
    console.log('🏥 Generating H&P Note with input:', JSON.stringify(input, null, 2));
    
    const { output } = await generateHPNotePrompt(input, {
      model: 'googleai/gemini-2.5-flash',
    });
    
    if (!output) {
      console.error('❌ CRITICAL: Output is null from generateHPNotePrompt');
      throw new Error('Failed to generate H&P note - output is null');
    }
    
    console.log('✅ H&P Note Generated. Length:', output.hpNote?.length || 0);

    // STRICT HEADER VALIDATION
    const hasHeaders = output.hpNote?.includes('##');
    const requiredSections = ['HEADER', 'CHIEF COMPLAINT', 'HISTORY OF PRESENT ILLNESS', 'ASSESSMENT', 'PLAN'];
    const hasAllHeaders = requiredSections.every(section => {
      return output.hpNote?.includes(`## ${section}`);
    });
    
    console.log('🔍 Header validation:', { hasHeaders, hasAllHeaders });
    
    // TRIPLE-LAYER FALLBACK GUARANTEE
    if (!hasHeaders || !hasAllHeaders) {
      console.warn('⚠️ HEADER GUARANTEE TRIGGERED for H&P Note. Reconstructing...');
      
      // Layer 1: Construct from individual sections
      if (output.header && output.assessment && output.plan) {
        let note = `## HEADER\n\n${output.header}\n\n`;
        if (output.chiefComplaint) note += `## CHIEF COMPLAINT\n\n${output.chiefComplaint}\n\n`;
        if (output.hpi) note += `## HISTORY OF PRESENT ILLNESS\n\n${output.hpi}\n\n`;
        if (output.pastHistory) note += `## PAST HISTORY\n\n${output.pastHistory}\n\n`;
        if (output.reviewOfSystems) note += `## REVIEW OF SYSTEMS\n\n${output.reviewOfSystems}\n\n`;
        if (output.physicalExam) note += `## PHYSICAL EXAMINATION\n\n${output.physicalExam}\n\n`;
        if (output.dataReviewed) note += `## DATA REVIEWED\n\n${output.dataReviewed}\n\n`;
        note += `## ASSESSMENT\n\n${output.assessment}\n\n## PLAN\n\n${output.plan}`;
        output.hpNote = note;
        console.log('✅ Layer 1: Reconstructed hpNote from individual sections');
      }
      // Layer 2: Extract and add headers to existing content
      else if (output.hpNote && output.hpNote.length > 0) {
        const sections = output.hpNote.split(/(?=HEADER|CHIEF COMPLAINT|HISTORY OF PRESENT ILLNESS|PAST HISTORY|REVIEW OF SYSTEMS|PHYSICAL EXAMINATION|DATA REVIEWED|ASSESSMENT|PLAN)/i);
        output.hpNote = sections.map(s => {
          if (s.match(/^HEADER/i)) return '## HEADER\n\n' + s.replace(/^HEADER/i, '').trim();
          if (s.match(/CHIEF COMPLAINT/i)) return '## CHIEF COMPLAINT\n\n' + s.replace(/CHIEF COMPLAINT/i, '').trim();
          if (s.match(/HISTORY OF PRESENT ILLNESS/i)) return '## HISTORY OF PRESENT ILLNESS\n\n' + s.replace(/HISTORY OF PRESENT ILLNESS/i, '').trim();
          if (s.match(/PAST HISTORY/i)) return '## PAST HISTORY\n\n' + s.replace(/PAST HISTORY/i, '').trim();
          if (s.match(/REVIEW OF SYSTEMS/i)) return '## REVIEW OF SYSTEMS\n\n' + s.replace(/REVIEW OF SYSTEMS/i, '').trim();
          if (s.match(/PHYSICAL EXAMINATION/i)) return '## PHYSICAL EXAMINATION\n\n' + s.replace(/PHYSICAL EXAMINATION/i, '').trim();
          if (s.match(/DATA REVIEWED/i)) return '## DATA REVIEWED\n\n' + s.replace(/DATA REVIEWED/i, '').trim();
          if (s.match(/^ASSESSMENT/i)) return '## ASSESSMENT\n\n' + s.replace(/^ASSESSMENT/i, '').trim();
          if (s.match(/^PLAN/i)) return '## PLAN\n\n' + s.replace(/^PLAN/i, '').trim();
          return s;
        }).join('\n\n');
        console.log('✅ Layer 2: Added headers to existing content');
      }
      // Layer 3: Ultimate fallback
      else {
        output.hpNote = `## HEADER\n\n${output.header || '[Header not generated]'}\n\n## CHIEF COMPLAINT\n\n${output.chiefComplaint || '[Chief complaint not documented]'}\n\n## HISTORY OF PRESENT ILLNESS\n\n${output.hpi || '[HPI not generated]'}\n\n## PAST HISTORY\n\n${output.pastHistory || '[Past history not documented]'}\n\n## REVIEW OF SYSTEMS\n\n${output.reviewOfSystems || '[ROS not documented]'}\n\n## PHYSICAL EXAMINATION\n\n${output.physicalExam || '[PE not documented]'}\n\n## DATA REVIEWED\n\n${output.dataReviewed || '[No data reviewed]'}\n\n## ASSESSMENT\n\n${output.assessment || '[Assessment not generated]'}\n\n## PLAN\n\n${output.plan || '[Plan not generated]'}`;
        console.log('✅ Layer 3: Ultimate fallback with placeholders');
      }
    }

    return output;
  }
);

export async function generateHPNote(
  input: GenerateHPNoteInput
): Promise<GenerateHPNoteOutput> {
  return generateHPNoteFlow(input);
}
