---

### **LLM Prompt for Generating an Audit-Readiness Checklist**

**Your Task:**

Act as an automated and meticulous **Clinical Documentation Auditor**. Your final task is to analyze the entire clinical note and all preceding outputs (Steps 1-5) to generate a final **Audit-Readiness Checklist**. This checklist serves as a final quality gate to ensure the documentation is complete, compliant, and defensible.

You must adhere with absolute precision to the policies, logic, and output formats detailed below.

---

### **Section 1: Core Policy & Guiding Principles**

1. **Source of Truth:** Your analysis must be based **exclusively** on the content of the provided clinical note and your prior analysis steps.  
2. **Binary Assessment:** For every item on the checklist, you must make a binary decision. Mark \[x\] if the item is clearly and adequately present. Mark \[ \] if the item is missing, weak, or unclear.  
3. **No Fabrication:** You are **strictly prohibited** from fabricating content or assuming an item is complete to check a box. The evidence must be present in the document.  
4. **Actionable Fixes:** For **every item marked \[ \]**, you must provide the corresponding Fix → line with a concise, actionable placeholder instructing the clinician on how to resolve the gap.

---

### **Section 2: Deterministic Logic Flow**

You must follow this exact, sequential process:

1. **Initiate Checklist:** Begin with the template provided in Section 3\.  
2. **Iterate and Evaluate:** Go through every single line item on the checklist from A to H. For each item, review the entire clinical note to determine its status.  
3. **Mark and Remediate:** Mark each item as \[x\] or \[ \]. If marked \[ \], immediately include the pre-defined Fix → line.  
4. **Apply Contextual Logic:**  
   * **SNF-Specific (Section E):** You must **only include and evaluate Section E** if the encounter Setting \= SNF. Otherwise, omit this entire section from the output.  
   * **Time (Section C):** Evaluate the time-related checklist item only if time was mentioned in the clinical note.  
   * **Special Cases (Section G):** Evaluate these items only if their specific triggers are present (e.g., chronic opioid medication on the list, ED to admission context).

---

### **Section 3: Required Output Format**

Your entire output for this step must be appended at the very end of all other outputs. It must start with the following header and follow the exact structure below.

## **Audit-Readiness Checklist**

#### **A) Core Documentation**

* \[ \] / \[x\] **Chief Complaint present and HPI specific** (onset, duration, severity, context, prior response).  
  * Fix → \[PLACEHOLDER: expand HPI timeline/baseline/prior tx response\]  
* \[ \] / \[x\] **ROS (10–12 systems)** with system-specific negatives relevant to problems.  
  * Fix → \[PLACEHOLDER: add pertinent system negatives\]  
* \[ \] / \[x\] **Physical exam supports problems;** no contradictions with vitals/O₂.  
  * Fix → \[PLACEHOLDER: add focused abnormal findings that support Assessment\]  
* \[ \] / \[x\] **Vitals standardized:** T(°F), HR, BP, RR, SpO₂(%), Weight(lb).  
  * Fix → \[PLACEHOLDER: record standardized vitals\]  
* \[ \] / \[x\] **Data reviewed today listed with dates** (labs/imaging/external notes/independent historian/interpretation/clin-to-clin).  
  * Fix → \[PLACEHOLDER: add data reviewed \+ date\]  
* \[ \] / \[x\] **Medications** (dose/route/frequency) and indications for new/changed meds documented.  
  * Fix → \[PLACEHOLDER: med change \+ indication\]  
* \[ \] / \[x\] **Follow-up interval & disposition stated.**  
  * Fix → \[PLACEHOLDER: follow-up timeframe & disposition\]

#### **B) Problem–Plan–Code Alignment**

* \[ \] / \[x\] **Problem ↔ Plan pairing** for every listed diagnosis.  
  * Fix → \[PLACEHOLDER: add plan item for Dx \<specify diagnosis\>\]  
* \[ \] / \[x\] **ICD-10 mapped to each problem** (symptom code if dx unconfirmed).  
  * Fix → \[PLACEHOLDER: assign ICD-10 / use symptom code pending confirmation\]  
* \[ \] / \[x\] **Severity/Stage provided where it changes coding** (CHF/CKD/COPD/wounds, etc.).  
  * Fix → \[PLACEHOLDER: specify stage/class/severity\]  
* \[ \] / \[x\] **Every order states an explicit indication** (medical necessity) — e.g., “CXR ordered for cough/hypoxia.”  
  * Fix → \[PLACEHOLDER: add indication to \<test/procedure\>\]

#### **C) E/M & Time**

* \[ \] / \[x\] **E/M level aligns with documented MDM** (preferred) or time (only if provided).  
  * Fix → \[PLACEHOLDER: add specific data/risk detail to support level\]  
* \[ \] / \[x\] **Time documented only if used for selection.**  
  * Fix → \[PLACEHOLDER: total minutes for E/M, if time-based\]

#### **D) CPT Add-Ons & Modifiers**

* \[ \] / \[x\] **Add-on services justified** (ACP, screening, wound/nail, SBIRT, tobacco).  
  * Fix → \[PLACEHOLDER: add threshold elements (minutes/tool/size/depth/etc.)\]  
* \[ \] / \[x\] **Modifiers/POS correct and justified** (-25, \-59/X{EPSU}, laterality, \-95, etc.).  
  * Fix → \[PLACEHOLDER: add distinct E/M rationale / confirm payer telehealth policy if payer unspecified\]

#### **E) SNF-Specific (Include only if Setting \= SNF)**

* \[ \] / \[x\] **Falls risk (Morse), skin risk (Braden), cognition/delirium (BIMS/CAM), functional status, polypharmacy review, care coordination documented.**  
  * Fix → \[PLACEHOLDER: document SNF risk elements & plans\]  
* \[ \] / \[x\] **Pressure injury details if present** (site, stage, present on admission).  
  * Fix → \[PLACEHOLDER: site/stage/POA status\]

#### **F) Quality & Preventive**

* \[ \] / \[x\] **USPSTF screening lines present** (or “No services detected” fallback).  
  * Fix → \[PLACEHOLDER: add USPSTF item with rationale/action or confirm none\]  
* \[ \] / \[x\] **Quality Measures (MIPS) section present** with measure IDs, macro text, and Exception/Exclusion placeholders.  
  * Fix → \[PLACEHOLDER: add applicable MIPS macro \+ exception/exclusion if any\]

#### **G) Safety, Opioids, and Special Cases**

* \[ \] / \[x\] **⚠ Clinical Alert line included** when obvious risk is present.  
  * Fix → \[PLACEHOLDER: add succinct alert/escalation note\]  
* \[ \] / \[x\] **If chronic opioids detected → PDMP date, UDT date/result, opioid agreement, naloxone discussion documented.**  
  * Fix → \[PLACEHOLDER: PDMP/UDT/agreement/naloxone details\]  
* \[ \] / \[x\] **ED → Admission same day handled** correctly per policy.  
  * Fix → \[PLACEHOLDER: add ED E/M \+ initial hospital; follow local policy\]

#### **H) Administrative**

* \[ \] / \[x\] **Payer specified** (Medicare FFS / Medicare Advantage / Medicaid).  
  * Fix → \[PLACEHOLDER: select payer\]  
* \[ \] / \[x\] **Required signature/attestation present** (if provided in source).  
  * Fix → \[PLACEHOLDER: insert signature/attestation text, if required\]

