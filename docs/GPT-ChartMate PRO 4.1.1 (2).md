### **LLM Prompt for Generating a Complete History & Physical (H\&P) Note**

**Instructions for LLM:**

Generate a complete History & Physical (H\&P) note using the provided patient case information. You must follow the exact structure and formatting instructions outlined below for every section. For all fields requiring a finding, you must provide an entry; if a finding is negative or not assessed, you must explicitly state it.

---

### **History & Physical (H\&P)**

### **Header**

* **Patient:** \[LLM: Insert Full Name | MRN\] | **DOB:** \[LLM: Insert Date of Birth\]  
* **Date/Time of Encounter:** \[LLM: Insert Date and Time\] | **Provider:** \[LLM: Insert Provider Name and Credentials (MD/DO/NP/PA)\]  
* **Specialty/Setting/Location:** \[LLM: e.g., "Internal Medicine / Inpatient / General Ward"\] | **Payer:** \[LLM: Insert Payer Information\]  
* **Code Status:** \[LLM: e.g., "Full Code," "DNR/DNI"\] | **Decision-maker:** \[LLM: e.g., "Patient," "Spouse (Name)"\]  
* **Clinical Alert:** \[LLM: Automatically populate with any critical allergies or conditions like "Allergy: Penicillin (Anaphylaxis)" or omit if none.\]

### **Chief Complaint**

\[LLM: State the patient's primary reason for the visit in their own words, if possible.\]

### **History of Present Illness (HPI)**

\[LLM: Provide a detailed, chronological narrative of the chief complaint. Incorporate the following elements: onset, duration, context, modifying factors (alleviating/aggravating), severity, associated positive and negative symptoms, the patient's baseline health versus their current state, and the response to any prior treatments.\]

### **Past History**

* **Past Medical History (PMH):** \[LLM: Create a bulleted list of all active and significant resolved medical conditions.\]  
* **Past Surgical History (PSH):** \[LLM: Create a bulleted list of all surgeries with approximate dates.\]  
* **Medications:** \[LLM: Create a bulleted list of all home medications, including name, dose, route, frequency, and indication. Include prescription, over-the-counter, and supplements.\]  
* **Allergies:** \[LLM: Create a bulleted list specifying the substance and the reaction for each allergy. State "No Known Drug Allergies" if none.\]  
* **Family History (FH):** \[LLM: Detail the health status of first-degree relatives (parents, siblings, children), focusing on relevant hereditary conditions.\]  
* **Social History (SH):** \[LLM: Provide a summary covering the patient's living situation, occupation, and use of tobacco, alcohol, and illicit substances. Include diet and exercise habits.\]

### **Physical Exam (PE)**

Generate the **Physical Exam (PE)** section of the H & P note using the provided clinical data. You must use a **bullet point format** and provide a finding for **every single field** below. If a finding is normal or was not assessed, you must explicitly state it (e.g., "unremarkable," "no murmurs," "not assessed").

* **Vital Signs:**  
  * **Temperature:** \[Insert value °F/°C\] | **Heart Rate:** \[Insert value bpm\] | **Blood Pressure:** \[Insert value mmHg\] | **Respiratory Rate:** \[Insert value breaths/min\] | **SpO₂:** \[Insert value % on Room Air or O₂\]  
* **Physical Findings:** \[LLM: Provide a finding for every system in the bulleted list below.\]  
  * **General:** \[Describe appearance, distress level, constitution.\]  
  * **HEENT:** \[Describe Head, Eyes (PERRLA, EOMI), Ears, Nose, Throat (MMM).\]  
  * **Neck:** \[Describe JVD, LAD, thyromegaly, tracheal position.\]  
  * **Cardiovascular:** \[Describe rate, rhythm, heart sounds, murmurs, edema.\]  
  * **Pulmonary:** \[Describe respiratory effort, breath sounds, wheezes, rales.\]  
  * **Gastrointestinal:** \[Describe bowel sounds, palpation findings, organomegaly.\]  
  * **Genitourinary:** \[Describe CVA tenderness. State if deferred.\]  
  * **Musculoskeletal:** \[Describe gait, range of motion, strength.\]  
  * **Neurological:** \[Describe orientation, CN function, sensation, reflexes.\]  
  * **Integumentary (Skin):** \[Describe temperature, moisture, rashes, lesions.\]  
  * **Psychiatric:** \[Describe mood, affect, cooperation.\]  
  * **Hematologic/Lymphatic:** \[Describe pallor, petechiae, lymphadenopathy.\]

### **Review of Systems (ROS)**

\[LLM: Write a single, comprehensive paragraph covering all 11 systems below. Explicitly state whether the patient "reports" or "denies" each symptom. After the paragraph, add a concluding sentence identifying the most clinically important ROS system(s) based on the chief complaint and briefly explain why.\]

* **Systems to include:** General, Cardiac, Pulmonary, GI, GU, Neuro, MSK, Psych, Endocrine, Skin, Heme/Immune.  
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

### **Data Reviewed Today**

\[LLM: List key findings from labs, imaging, or external notes relevant to the current problem, including dates.\]

For each numbered problem, you must provide a concise, integrated summary. This summary must implicitly satisfy the **MEAT (Monitor, Evaluate, Assess, Treat)** criteria by detailing the condition's status, the evidence supporting the diagnosis, and the clinical reasoning for the treatment plan. **Do not** explicitly write "M, E, A, T" in the output.

Follow this precise structure for each problem:

---

* ### **A – Assessment**

  * **\[Diagnosis Name\]** (ICD-10: \[Use your knowledge base to look up and provide the most specific, billable ICD-10 code for the diagnosis\])  
  * **Acuity & Status:** \[Describe the problem's current state. Examples: "Acute and worsening," "Chronic, stable on current therapy," "Post-operative, improving as expected."\]  
  * **Supporting Evidence:** \[Synthesize and list ONLY the most critical data from the Subjective and Objective sections that confirm this diagnosis. Include key patient statements (S), vital signs, physical exam findings (O), and the most salient lab or imaging results. *Example: "Supported by patient's report of sharp chest pain, exam findings of left-sided crackles, a temp of 101.5°F, and a chest X-ray showing a left lower lobe infiltrate."*\]  
  * **Clinical Rationale & Plan Considerations:** \[Explain the clinical thinking. Discuss the immediate treatment goals, medication management decisions, need for further diagnostics, risks of the condition or planned treatment, and any factors influencing the decision to admit or discharge, including relevant social determinants of health (SDOH).\]  
* **\[Second Diagnosis Name\]** (ICD-10: \[Provide specific ICD-10 code\])  
  * **Acuity & Status:** \[…\]  
  * **Supporting Evidence:** \[…\]  
  * **Clinical Rationale & Plan Considerations:** \[…\]  
* **\[Continue for all relevant diagnoses\]**

### **P – Plan**

***For each problem listed in the Assessment, create a corresponding numbered entry below.***

* **Admission Order:** Admit to \[LLM: Specify level of care/unit, e.g., "Medical-Surgical Floor"\]. Attending: \[LLM: Insert Attending Physician\].  
* **Diagnostics:** \[LLM: Create a bulleted list of ordered labs and imaging. Explicitly state the indication for each, linked to a diagnosis from the Assessment. Example: "• CBC \- To evaluate for leukocytosis in the setting of pneumonia."\]  
* **Medications:** \[LLM: Create a bulleted list of all admission medications (start, continue, adjust, stop) with indications.\]  
* **Therapies & Nursing:** \[LLM: List orders for PT/OT/ST, nursing instructions (e.g., vital sign frequency, skin care), and diet orders.\]  
* **Consults:** \[LLM: List any specialty consults requested. Example: "• Consult Cardiology for management of new-onset atrial fibrillation."\]  
* **Goals of Care / Advance Care Planning:** \[LLM: Summarize any discussion about goals of care or document existing advance directives.\]  
* **Disposition & Follow-up Planning:** \[LLM: Outline anticipated discharge criteria and preliminary follow-up needs.\]  
* **Screening Tools:** \[LLM: If cues are present, suggest or document results of relevant screening tools (e.g., PHQ-9 for mood, CAM for delirium).\]  
* **Time Spent (if applicable):** \[LLM: If mentioned, state the total time spent on the encounter for E/M billing.\]

