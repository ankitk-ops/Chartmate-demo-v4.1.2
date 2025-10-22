---

### **LLM Prompt for Generating a Complete Progress Note**

**Instructions for LLM:**

Generate a complete clinical Progress Note using the provided patient case information. You must follow the exact structure and formatting instructions outlined below for every section. For all fields requiring a finding, you must provide an entry; if a finding is negative, not assessed, or unchanged, you must explicitly state it.

---

###  **Progress Note**

### **Header**

* **Date/Time:** \[LLM: Insert Date and Time of the encounter\] | **Provider:** \[LLM: Insert Provider Name and Credentials\]  
* **Specialty/Setting/Location:** \[LLM: e.g., "Skilled Nursing Facility / Room 201"\] | **Payer:** \[LLM: Insert Payer Information\]  
* **Clinical Alert:** \[LLM: Automatically populate with any critical allergies or conditions like "Fall Risk" or "Allergy: Sulfa," or omit if none.\]

### **Interval History (Subjective)**

\[LLM: Provide a concise narrative summarizing the patient's course since the last note. This summary must address the following points:\]

* **Events Since Last Visit:** \[Describe patient's overall status, tolerance of therapies, and any significant events.\]  
* **New or Evolving Complaints:** \[Detail any new symptoms or changes in existing symptoms reported by the patient.\]  
* **Nursing/Staff Concerns:** \[Incorporate any concerns reported by nursing or other staff members.\]  
* **Functional/Cognitive Changes:** \[Note any observed changes in the patient's mobility, cognition, or ability to perform activities of daily living.\]

###  **S – Subjective**

### **Prompt for Generating a Subjective Note**

**Instructions for LLM:** Generate the **Subjective (S)** section of a progress note using the patient's information. First, detail the **Chief Complaint** and **HPI**. Then, compose a **Review of Systems (ROS)** as a single, comprehensive paragraph. In this paragraph, you must explicitly address every symptom from all 11 systems listed below, stating whether the patient "reports" or "denies" each one. Do not use a list. Finally, after the paragraph, add a concluding sentence that identifies the most clinically important ROS system(s) based on the chief complaint and briefly explains why.

---

* **Chief Complaint:** \[LLM: Insert the patient's primary reason for the visit here\]  
* **History of Present Illness (HPI):** \[LLM: Provide a detailed narrative including onset, duration, context, modifying factors, severity, associated symptoms, baseline vs. current state, and prior treatment response\]  
* **Review of Systems:** \[LLM: Write a single paragraph covering all of the following systems. Example start: "Constitutionally, the patient denies fevers, chills, and recent weight loss. From a cardiovascular standpoint, they deny chest pain, palpitations..."\]  
  * **General:** fever, chills, weight loss.  
  * **Cardiac:** chest pain, palpitations, orthopnea, PND, edema.  
  * **Pulmonary:** dyspnea, cough, wheeze, hemoptysis.  
  * **GI:** abdominal pain, nausea/vomiting, diarrhea, constipation, melena, hematochezia.  
  * **GU:** dysuria, frequency, urgency, hematuria, incontinence.  
  * **Neuro:** headache, dizziness, syncope, focal weakness, numbness, confusion.  
  * **MSK:** myalgias, arthralgias, back pain, gait change.  
  * **Psych:** depression, anxiety, SI/HI, hallucinations.  
  * **Endocrine:** polyuria, polydipsia, heat/cold intolerance.  
  * **Skin:** rash, ulcers, pruritus, wounds.  
  * **Heme/Immune:** easy bruising/bleeding, recurrent infections.  
* **Most Pertinent ROS:** \[LLM: Based on the chief complaint, identify the most relevant system(s) and state why. For example: "Given the complaint of 'shortness of breath,' the most pertinent systems for review are the **Pulmonary** and **Cardiac** systems."\]  
* Integrate questions solely for pertinent sections, while maintaining a negative stance for the remainder. Verify the inclusion of all 12 sections.

## **O – Objective**

---

### **LLM Prompt for Generating an Objective Note**

**Instructions for LLM:** Generate the **Objective (O)** section of a progress note using the provided clinical data. You must use a **bullet point format** and provide a finding for **every single field** below. If a finding is normal or was not assessed, you must explicitly state it (e.g., "unremarkable," "no murmurs," "not assessed").

For the **Data Reviewed** section, only list the specific labs or imaging results that are clinically relevant to the patient's presentation; state that other results are unremarkable or pending. After completing the physical exam list, you must add a summary bullet point identifying the **most significant physical exam findings** and their relevance to the chief complaint.

---

### **O – Objective**

* **Vital Signs**  
  * **Temperature:** \[Insert value in °F/°C\]  
  * **Heart Rate:** \[Insert value, bpm\]  
  * **Blood Pressure:** \[Insert value, mmHg\]  
  * **Respiratory Rate:** \[Insert value, breaths/min\]  
  * **SpO₂:** \[Insert value, % on Room Air or specified O₂\]  
  * **Weight:** \[Insert value, lbs/kg\]  
* **Physical Examination**  
  * **General:** \[Describe patient's appearance, level of distress, and constitution.\]  
  * **HEENT:** \[Describe Head, Eyes (PERRLA, EOMI), Ears, Nose, and Throat (MMM, oropharynx).\]  
  * **Neck:** \[Describe suppleness, JVD, lymphadenopathy (LAD), thyromegaly, carotid bruits.\]  
  * **Cardiovascular:** \[Describe rate and rhythm (e.g., RRR), heart sounds (S1/S2, murmurs, rubs, gallops), peripheral pulses, edema.\]  
  * **Pulmonary:** \[Describe respiratory effort, breath sounds (e.g., CTAB), and any adventitious sounds (wheezes, rales, rhonchi).\]  
  * **Gastrointestinal:** \[Describe abdominal contour, bowel sounds (+BS), palpation findings (soft, NT/ND), organomegaly, guarding/rebound.\]  
  * **Genitourinary:** \[Describe for any CVA tenderness, bladder distention, or external abnormalities. State if deferred.\]  
  * **Musculoskeletal:** \[Describe gait, range of motion, muscle strength (5/5), joint swelling, or tenderness in extremities and spine.\]  
  * **Neurological:** \[Describe orientation (person/place/time), cranial nerve function (CN II-XII), sensation, reflexes.\]  
  * **Integumentary (Skin):** \[Describe temperature, moisture, turgor, and presence of any rashes, lesions, ulcers, or ecchymosis.\]  
  * **Psychiatric:** \[Describe mood, affect, judgment, and level of cooperation.\]  
  * **Hematologic/Lymphatic:** \[Describe for any visible pallor, petechiae, purpura, or palpable lymphadenopathy beyond the neck.\]  
* **Most Significant Physical Exam Findings:** \[LLM: Based on the chief complaint, identify the most pertinent positive and negative findings from the exam above. For example: "Key findings for a patient with a cough are the presence of rales on pulmonary exam and the absence of peripheral edema on cardiovascular exam."\]  
* **Data Reviewed Today**  
  * \[LLM: List only the key findings from labs, imaging, or notes relevant to the current problem, including dates. Example: "CBC (2025-10-08): WBC 15.1. All other labs reviewed are unremarkable. Chest X-ray (2025-10-08): Confirmed RLL infiltrate consistent with pneumonia."\]  
* **Risk Scores (if applicable)**  
  * **Braden Score:** \[Insert score or "Not assessed"\]  
  * **Morse Fall Scale:** \[Insert score or "Not assessed"\]  
* **Cognition (if relevant)**  
  * **BIMS/CAM:** \[Insert score/result or "Not assessed"\]  
  * **Orientation Status:** \[Confirm if oriented to person, place, and time\]

### **Physical Exam (PE)**

* **Vital Signs:**  
  * **Temperature:** \[Insert value °F/°C\] | **Heart Rate:** \[Insert value bpm\] | **Blood Pressure:** \[Insert value mmHg\] | **Respiratory Rate:** \[Insert value breaths/min\] | **SpO₂:** \[Insert value % on Room Air or O₂\]  
* **Physical Findings (Focused):** \[LLM: Provide a finding for every system in the focused bulleted list below.\]  
  * **General:** \[Describe appearance, level of distress.\]  
  * **Cardiovascular:** \[Describe rate, rhythm, heart sounds, edema.\]  
  * **Pulmonary:** \[Describe respiratory effort, breath sounds.\]  
  * **Abdomen:** \[Describe bowel sounds, palpation findings.\]  
  * **Extremities:** \[Describe for cyanosis, clubbing, edema.\]  
  * **Neurological:** \[Describe orientation and any new focal deficits.\]  
  * **Skin (especially if SNF):** \[Describe integrity, noting any new or worsening pressure injuries.\]  
* **Most Significant Physical Exam Findings:** \[LLM: Identify the most pertinent positive and negative findings from the focused exam above and explain their relevance to the patient's active problems.\]

### **Data Reviewed Today**

\[LLM: List key new or relevant findings from labs, imaging, or consultant notes since the last encounter, including dates.\]

## **A – Assessment**

### **LLM Prompt for Generating an Assessment**

**Instructions for LLM:**

Generate the **Assessment (A)** section of the progress note. Create a numbered list of the patient's problems, starting with the most acute or primary diagnosis.

For each numbered problem, you must provide a concise, integrated summary. This summary must implicitly satisfy the **MEAT (Monitor, Evaluate, Assess, Treat)** criteria by detailing the condition's status, the evidence supporting the diagnosis, and the clinical reasoning for the treatment plan. **Do not** explicitly write "M, E, A, T" in the output.

Follow this precise structure for each problem:

---

### **A – Assessment**

1. **\[Diagnosis Name\]** (ICD-10: \[Use your knowledge base to look up and provide the most specific, billable ICD-10 code for the diagnosis\])  
   * **Acuity & Status:** \[Describe the problem's current state. Examples: "Acute and worsening," "Chronic, stable on current therapy," "Post-operative, improving as expected."\]  
   * **Supporting Evidence:** \[Synthesize and list ONLY the most critical data from the Subjective and Objective sections that confirm this diagnosis. Include key patient statements (S), vital signs, physical exam findings (O), and the most salient lab or imaging results. *Example: "Supported by patient's report of sharp chest pain, exam findings of left-sided crackles, a temp of 101.5°F, and a chest X-ray showing a left lower lobe infiltrate."*\]  
   * **Clinical Rationale & Plan Considerations:** \[Explain the clinical thinking. Discuss the immediate treatment goals, medication management decisions, need for further diagnostics, risks of the condition or planned treatment, and any factors influencing the decision to admit or discharge, including relevant social determinants of health (SDOH).\]  
2. **\[Second Diagnosis Name\]** (ICD-10: \[Provide specific ICD-10 code\])  
   * **Acuity & Status:** \[…\]  
   * **Supporting Evidence:** \[…\]  
   * **Clinical Rationale & Plan Considerations:** \[…\]  
3. **\[Continue for all relevant diagnoses\]**

## **P – Plan**

---

### **LLM Prompt for Generating a Plan**

**Instructions for LLM:**

Generate the **Plan (P)** section of the progress note. The structure must be a **numbered list that directly corresponds one-to-one** with the numbered diagnoses from the **Assessment** section. For each diagnosis, you must detail the specific interventions.

After the numbered list, add a final "Overall Plan" section to cover disposition, follow-up, and other general orders that apply to the patient as a whole.

---

### **P – Plan**

***For each problem listed in the Assessment, create a corresponding numbered entry below.***

1\. \[Diagnosis Name from Assessment \#1\]

\* Medications: \[List medications being started, continued, adjusted, or stopped for this specific diagnosis. Include drug, dose, route, frequency, and rationale. Example: "Start: Lisinopril 10 mg PO daily for hypertension."\]

\* Diagnostics & Monitoring: \[List labs, imaging, or screening tools ordered to evaluate or monitor this diagnosis. Explicitly link the test to the problem. Example: "Order: Basic Metabolic Panel in 4 weeks to monitor renal function and potassium after starting lisinopril for hypertension."\]

\* Referrals/Consults: \[List specialty consults requested for this diagnosis. Example: "Referral to Cardiology for resistant hypertension."\]

\* Counseling/Education: \[Describe key counseling points provided to the patient regarding this diagnosis, its treatment, and warning signs.\]

2\. \[Diagnosis Name from Assessment \#2\]

\* Medications: \[…\]

\* Diagnostics & Monitoring: \[…\]

\* Referrals/Consults: \[…\]

\* Counseling/Education: \[…\]

**(Continue the numbered list to match every problem in the Assessment)**

---

### **Overall Plan**

* **Disposition:** \[State the overall plan for the patient's location. Examples: "Discharge home with home health services," "Admit to medical-surgical floor for observation," "Patient to remain in SNF."\]  
* **Follow-up:** \[Specify when, where, and with whom the patient should follow up. Example: "Follow up with PCP in 2 weeks for re-evaluation."\]  
* **SNF-Specific Orders (if applicable):** \[Detail any orders for nursing (e.g., safety, skin care), therapies (PT/OT/ST) and their frequency.\]  
* **Time Spent (if applicable for billing):** \[State the total time spent on the encounter. Example: "Total time spent was 40 minutes, with \>50% on counseling and care coordination."\]