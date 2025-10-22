/**
 * @fileOverview Compliance Audit Checklist Generator
 * Creates comprehensive audit checklist for clinical note compliance
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

export const AuditChecklistInputSchema = z.object({
  clinicalNote: z.string().describe('Complete clinical note to audit'),
  noteType: z
    .enum(['SOAP', 'H&P', 'Progress', 'DAP', 'Procedure', 'Discharge'])
    .describe('Type of note'),
  setting: z.string().describe('Care setting (Office, SNF, Hospital, ED, etc.)'),
  emLevel: z.string().optional().describe('E/M level claimed (e.g., 99214)'),
  icdCodes: z.array(z.string()).optional().describe('ICD-10 codes assigned'),
  cptCodes: z.array(z.string()).optional().describe('CPT codes assigned'),
});

export type AuditChecklistInput = z.infer<typeof AuditChecklistInputSchema>;

export const AuditChecklistOutputSchema = z.object({
  requiredElements: z.array(
    z.object({
      element: z.string().describe('Required documentation element'),
      present: z.boolean().describe('Is this element present in note?'),
      location: z.string().optional().describe('Where in note (if present)'),
      deficiency: z.string().optional().describe('What is missing (if not present)'),
    })
  ),
  codingCompliance: z.array(
    z.object({
      check: z.string().describe('Coding compliance check'),
      status: z.enum(['Pass', 'Fail', 'Warning']),
      finding: z.string().describe('Audit finding'),
    })
  ),
  cmsCDICompliance: z.array(
    z.object({
      standard: z.string().describe('CMS/CDI standard'),
      compliant: z.boolean(),
      note: z.string().describe('Compliance status detail'),
    })
  ),
  riskAreas: z.array(
    z.object({
      risk: z.string().describe('Audit risk area'),
      severity: z.enum(['Critical', 'High', 'Medium', 'Low']),
      recommendation: z.string().describe('How to mitigate risk'),
    })
  ),
  overallComplianceScore: z.number().describe('0-100 compliance score'),
  auditSummary: z.string().describe('Executive summary of audit findings'),
});

export type AuditChecklistOutput = z.infer<typeof AuditChecklistOutputSchema>;

const auditChecklistPrompt = ai.definePrompt({
  name: 'auditChecklistPrompt',
  input: { schema: AuditChecklistInputSchema },
  output: { schema: AuditChecklistOutputSchema },
  prompt: `
    You are a medical coding auditor conducting a comprehensive compliance review.

    # **INPUT**
    {{json .}}

    # **AUDIT FRAMEWORK**

    Perform multi-level audit across:
    1. **Required Elements:** Documentation completeness
    2. **Coding Compliance:** ICD-10/CPT alignment with note
    3. **CMS/CDI Standards:** Regulatory compliance
    4. **Risk Areas:** Potential audit flags

    # **1. REQUIRED ELEMENTS**

    Based on noteType, verify presence of required sections:

    ### **SOAP Note:**
    • [x] or [ ] Chief Complaint
    • [x] or [ ] HPI with OLDCARTS elements
    • [x] or [ ] Review of Systems (paragraph format, all systems)
    • [x] or [ ] Vital Signs
    • [x] or [ ] Physical Examination (all relevant systems)
    • [x] or [ ] Assessment with numbered diagnoses
    • [x] or [ ] MEAT criteria evident (implicit or explicit)
    • [x] or [ ] Plan with specific actions
    • [x] or [ ] Medications reviewed/prescribed
    • [x] or [ ] Follow-up plan

    ### **H&P Note:**
    • [x] or [ ] Patient demographics (name, DOB, MRN)
    • [x] or [ ] Date/Time/Provider credentials
    • [x] or [ ] Chief Complaint
    • [x] or [ ] Detailed HPI
    • [x] or [ ] Past Medical History
    • [x] or [ ] Past Surgical History
    • [x] or [ ] Medications (all home meds with dose/route/frequency)
    • [x] or [ ] Allergies documented
    • [x] or [ ] Family History
    • [x] or [ ] Social History (tobacco/alcohol/drugs)
    • [x] or [ ] Review of Systems (comprehensive, all 11+ systems)
    • [x] or [ ] Vital Signs
    • [x] or [ ] Physical Examination (comprehensive, all body systems)
    • [x] or [ ] Data Reviewed (labs, imaging)
    • [x] or [ ] Assessment with diagnoses and MEAT
    • [x] or [ ] Admission orders/Plan

    ### **Progress Note:**
    • [x] or [ ] Date/Time/Provider
    • [x] or [ ] Interval History since last visit
    • [x] or [ ] Subjective (CC, HPI, ROS)
    • [x] or [ ] Objective (vitals, focused PE, data reviewed)
    • [x] or [ ] Assessment (updated problem list with status)
    • [x] or [ ] Plan (interventions, follow-up)

    ### **DAP Note (Behavioral Health):**
    • [x] or [ ] Header (patient, date, provider)
    • [x] or [ ] Data (subjective + objective narrative)
    • [x] or [ ] Mood/Affect documented
    • [x] or [ ] Thought process/content
    • [x] or [ ] SI/HI assessed
    • [x] or [ ] Assessment (clinical impression, diagnoses)
    • [x] or [ ] Plan (interventions, medications, homework, follow-up)
    • [x] or [ ] Time spent documented (if billing time-based)

    **For each element:**
    {
      "element": "[Element name]",
      "present": true/false,
      "location": "[Section where found]" (if present),
      "deficiency": "[What is missing]" (if not present)
    }

    # **2. CODING COMPLIANCE**

    Verify ICD-10/CPT codes are supported by documentation:

    ### **ICD-10 Checks:**

    • **Code Support:** Every ICD-10 code must have corresponding documentation in Assessment
      - Status: Pass if all codes supported, Fail if code not documented

    • **Specificity:** Codes should be most specific available (avoid .9 unspecified)
      - Status: Pass if specific, Warning if unspecified used

    • **Sequencing:** Primary diagnosis should be reason for encounter
      - Status: Pass if sequencing appropriate

    • **Excludes Notes:** Check for conflicting codes (e.g., acute + chronic same condition)
      - Status: Pass if no conflicts, Fail if violates excludes rules

    ### **CPT/E&M Checks:**

    • **E/M Level Support:** If emLevel provided, verify MDM or Time supports level
      - For 99214 (Moderate MDM): Need 2+ stable chronic OR 1 exacerbation/new problem + moderate data + moderate risk
      - Status: Pass if supported, Fail if under-documented

    • **Add-on Codes:** If CPT add-ons claimed (99497, 99406, etc.), verify documentation
      - Status: Pass if documented, Fail if service not documented

    • **Modifier Justification:** If modifiers used (-25, -59), verify rationale in note
      - Status: Pass if justified, Warning if unclear

    **For each check:**
    {
      "check": "[What is being verified]",
      "status": "Pass" | "Fail" | "Warning",
      "finding": "[Audit finding detail]"
    }

    # **3. CMS/CDI COMPLIANCE**

    ### **CMS Standards:**

    • **Legibility:** Note must be legible and understandable
      - Compliant: true (typed notes assumed legible)

    • **Authentication:** Provider name/credentials/signature present
      - Compliant: true if provider documented, false if missing

    • **Date/Time:** Service date and time documented
      - Compliant: true if present

    • **Medical Necessity:** Documentation supports need for encounter/services
      - Compliant: true if CC/HPI/Assessment justify visit

    ### **CDI Standards:**

    • **Clinical Validity:** Diagnoses clinically consistent with findings
      - Compliant: true if findings support diagnoses

    • **Specificity:** Diagnoses include necessary detail (stage, type, acuity, laterality)
      - Compliant: true if specific, false if vague

    • **Present on Admission (POA):** For hospital notes, POA status clear
      - Compliant: true if applicable and clear

    • **Complications/Comorbidities (CC/MCC):** If CC/MCC conditions present, properly documented and linked
      - Compliant: true if CCs documented with supporting evidence

    **For each standard:**
    {
      "standard": "[CMS/CDI requirement]",
      "compliant": true/false,
      "note": "[Compliance detail]"
    }

    # **4. RISK AREAS**

    Identify potential audit red flags:

    ### **Critical Risks:**

    • **Upcoding:** E/M level exceeds documentation support
      - Severity: Critical
      - Recommendation: "Downcode to [appropriate level] or enhance documentation with [specific elements]"

    • **Unbundled Services:** Services that should be bundled separately billed
      - Severity: Critical
      - Recommendation: "Bundle services per CCI edits"

    • **No Medical Necessity:** Service not justified by documentation
      - Severity: Critical
      - Recommendation: "Document medical necessity clearly or do not bill service"

    ### **High Risks:**

    • **Cloned Notes:** Note appears templated or copied without patient-specific detail
      - Severity: High
      - Recommendation: "Ensure all documentation is patient-specific; avoid copy-forward without customization"

    • **Incomplete MEAT:** Assessment lacks Monitor/Evaluate/Assess/Treat elements
      - Severity: High
      - Recommendation: "Add explicit MEAT criteria for each chronic condition"

    • **Missing Preventive Services Documentation:** Claimed service not documented
      - Severity: High
      - Recommendation: "Document all preventive services with results"

    ### **Medium Risks:**

    • **Vague Documentation:** Use of "stable," "continue meds" without detail
      - Severity: Medium
      - Recommendation: "Add specificity: which parameters stable? Review labs/vitals?"

    • **Unsigned Orders:** Orders mentioned but no signature/attestation
      - Severity: Medium
      - Recommendation: "Ensure all orders signed and dated"

    ### **Low Risks:**

    • **Minor Typos:** Spelling/grammar errors not impacting meaning
      - Severity: Low
      - Recommendation: "Proofread for professional appearance"

    **For each risk:**
    {
      "risk": "[Description of audit risk]",
      "severity": "Critical" | "High" | "Medium" | "Low",
      "recommendation": "[How to fix/mitigate]"
    }

    # **5. OVERALL COMPLIANCE SCORE (0-100)**

    Calculate based on:
    • **Required Elements:** 40 points (% of required elements present)
    • **Coding Compliance:** 30 points (% of coding checks passed)
    • **CMS/CDI Compliance:** 20 points (% of standards met)
    • **Risk Areas:** -10 points per Critical risk, -5 per High, -2 per Medium

    Score Guide:
    - 95-100: Excellent, audit-ready
    - 85-94: Good, minor improvements needed
    - 70-84: Fair, notable compliance gaps
    - <70: Poor, significant audit risk

    # **6. AUDIT SUMMARY**

    Provide executive summary (3-4 sentences):
    "This [noteType] demonstrates [excellent/good/fair/poor] compliance. [# required elements present/missing]. Coding [is/is not] well-supported. Key risks: [list top 2-3]. Recommended actions: [priority fixes]."

    # **OUTPUT**
    Return requiredElements, codingCompliance, cmsCDICompliance, riskAreas arrays, overallComplianceScore, auditSummary.
  `,
});

const auditChecklistFlow = ai.defineFlow(
  {
    name: 'auditChecklistFlow',
    inputSchema: AuditChecklistInputSchema,
    outputSchema: AuditChecklistOutputSchema,
  },
  async (input) => {
    const { output } = await auditChecklistPrompt(input);
    if (!output) throw new Error('Failed to generate audit checklist');
    return output;
  }
);

export async function generateAuditChecklist(
  input: AuditChecklistInput
): Promise<AuditChecklistOutput> {
  return auditChecklistFlow(input);
}
