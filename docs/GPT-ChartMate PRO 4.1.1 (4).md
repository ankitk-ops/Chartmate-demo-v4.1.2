---

### **LLM Prompt for Generating a Complete DAP Note**

**Instructions for LLM:**

Generate a complete **DAP Note** using the provided patient case information. You must follow the exact structure and formatting instructions outlined below for every section. This format combines subjective and objective findings into the **Data** section. For all fields, you must provide an entry; if a finding is negative or not assessed, you must explicitly state it.

---

### **DAP Note**

### **Header**

* **Patient:** \[LLM: Insert Full Name | MRN\] | **DOB:** \[LLM: Insert Date of Birth\]  
* **Date of Service/Time:** \[LLM: Insert Date and Time of the encounter\] | **Provider:** \[LLM: Insert Provider Name and Credentials\]  
* **Specialty/Setting/Location:** \[LLM: e.g., "Behavioral Health / Outpatient Clinic"\] | **Payer:** \[LLM: Insert Payer Information\]  
* **Clinical Alert:** \[LLM: Automatically populate with any critical alerts like "High Suicide Risk" or "Allergy: Lamotrigine (SJS)," or omit if none.\]

### **D – Data**

\[LLM: Write a comprehensive narrative that synthesizes all subjective and objective information from the session. This section should seamlessly integrate the following points:\]

* **Patient-Reported Information:** \[Include the patient's reported symptoms, concerns, progress since the last session, and any interval events. Use direct quotes where impactful.\]  
* **Objective Observations:** \[Describe the clinician's direct observations of the patient's appearance, mood, affect (e.g., range, intensity, congruence), behavior, and thought process.\]  
* **Collateral Input:** \[Incorporate any relevant information provided by staff, family, or other providers.\]  
* **Screening Tools & Data:** \[Mention any screening tools administered (e.g., PHQ-9, GAD-7) and their scores. Include any relevant vitals or other clinical data reviewed.\]

### **A – Assessment**

* **Clinical Impression:** \[LLM: Provide a concise summary of the patient's current clinical state, progress toward treatment goals, and response to interventions. Example: *"Patient remains moderately depressed but shows improved motivation to engage in behavioral activation techniques."*\]  
* **Psychiatric ROS:** \[LLM: Provide a brief, bulleted summary of key safety and vegetative symptoms.\]  
  1. **SI/HI:** Denies suicidal or homicidal ideation.  
  2. **Psychosis:** Denies hallucinations or paranoia.  
  3. **Mood:** \[e.g., "Reports persistent low mood."\]  
  4. **Sleep:** \[e.g., "Sleep remains fragmented."\]  
  5. **Appetite:** \[e.g., "Appetite is stable."\]  
* **Diagnoses:** \[LLM: Create a numbered list of the patient's diagnoses. For each, provide a concise summary that implicitly satisfies the MEAT criteria.\]  
  1. **\[Primary Diagnosis Name\]** (ICD-10: \[Look up and provide the specific ICD-10 code\])  
     * **Status & Evidence:** \[Describe the current status (e.g., "Stable," "Worsening") and support it with key evidence from the "Data" section.\]  
     * **Clinical Rationale:** \[Explain the clinical thinking and how the current presentation informs the plan.\]  
  2. **\[Continue for all relevant diagnoses\]**

### **P – Plan**

\[LLM: Create a clear, bulleted list of all actions, interventions, and plans moving forward.\]

* **Interventions Provided Today:** \[Describe the therapeutic modalities and techniques used during the session. Example: "Utilized Cognitive Behavioral Therapy (CBT) to challenge negative automatic thoughts related to self-worth."\]  
* **Medications:** \[List any changes to medications. Specify the action (start, stop, continue, adjust), drug name, dose, and indication. State "No changes to medications" if applicable.\]  
* **Counseling & Education:** \[Describe any skills, psychoeducation, or resources provided to the patient. Example: "Educated patient on the connection between thoughts, feelings, and behaviors."\]  
* **Referrals/Consults:** \[List any referrals made or consults requested.\]  
* **Patient Goals/Homework:** \[Outline any agreed-upon tasks or goals for the patient to work on before the next session.\]  
* **Follow-up:** \[Specify the interval for the next appointment. Example: "Follow up in 2 weeks."\]  
* **Time Spent (if applicable):** \[State the total time spent on the encounter for billing purposes.\]

