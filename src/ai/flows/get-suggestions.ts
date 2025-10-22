import {ai} from '@/ai/genkit';
import { GetSuggestionsInputSchema, type GetSuggestionsInput, GetSuggestionsOutputSchema, type GetSuggestionsOutput } from '@/lib/types';


export async function getSuggestions(input: GetSuggestionsInput): Promise<GetSuggestionsOutput> {
  return getSuggestionsFlow(input);
}

const getSuggestionsPrompt = ai.definePrompt({
  name: 'getSuggestionsPrompt',
  input: {schema: GetSuggestionsInputSchema},
  output: {schema: GetSuggestionsOutputSchema},
  prompt: `
    You are an expert clinical assistant. Your task is to provide concise, relevant, and actionable suggestions to a healthcare provider who is filling out a form.
    Generate 3-5 suggestions for the specific placeholder they are trying to fill, based on the entire context of the clinical form provided.

    **Instructions:**
    1.  Analyze the **Full Form Context** to understand the patient's situation.
    2.  Focus on the **Placeholder to fill**.
    3.  Generate a list of short, clinically appropriate, and directly usable suggestions.
    4.  **For vitals and metrics**: Provide SPECIFIC VALUES with correct units, not generic examples.
    5.  **For numeric fields**: Include proper units (mmHg, bpm, °F, lbs, kg, etc.)

    **Full Form Context:**
    {{json formContext}}

    **Placeholder to fill:**
    "{{{placeholder}}}"

    **CRITICAL RULES FOR SPECIFIC FIELD TYPES:**
    
    **For Blood Pressure:**
    - Provide format: "120/80 mmHg", "134/82 mmHg", "110/70 mmHg"
    - Include mmHg unit ALWAYS
    - Use common ranges: 110-140 systolic, 70-90 diastolic
    
    **For Heart Rate:**
    - Provide format: "72 bpm", "78 bpm", "85 bpm"
    - Include bpm unit ALWAYS
    - Use common range: 60-100 bpm
    
    **For Temperature:**
    - Provide format: "98.6°F", "98.4°F", "99.2°F"
    - Include °F or °C unit ALWAYS
    - Use common range: 97.0-99.5°F
    
    **For Respiratory Rate:**
    - Provide format: "16 breaths/min", "18 breaths/min", "20 breaths/min"
    - Include breaths/min unit ALWAYS
    - Use common range: 12-20 breaths/min
    
    **For SpO2:**
    - Provide format: "98% on Room Air", "96% on Room Air", "94% on 2L NC"
    - Include % and oxygen delivery method ALWAYS
    - Use common range: 95-100%
    
    **For Weight:**
    - Provide format: "180 lbs", "165 lbs", "200 lbs"
    - Include lbs or kg unit ALWAYS
    - If BMI context available, calculate and suggest: "180 lbs (BMI: 26.4)"
    
    **For Height:**
    - Provide format: "5'10\"", "5'8\"", "6'0\""
    - Use feet/inches format for US context
    - Alternative: "70 inches", "68 inches"
    
    **For Pain Score:**
    - Provide format: "3/10", "5/10", "7/10"
    - Use 0-10 scale only
    
    **For Diagnoses:**
    - If HPI mentions symptoms, suggest matching diagnoses
    - Example: 'cough and fever' → 'Pneumonia', 'Acute Bronchitis', 'Influenza'
    
    **For Medications:**
    - Provide format: "Medication dose route frequency"
    - Example: "Lisinopril 10mg PO daily", "Metformin 1000mg PO BID"

    Provide only the list of suggestions in the output, formatted exactly as shown above.
  `,
});

const getSuggestionsFlow = ai.defineFlow(
  {
    name: 'getSuggestionsFlow',
    inputSchema: GetSuggestionsInputSchema,
    outputSchema: GetSuggestionsOutputSchema,
  },
  async (input) => {
    const {output} = await getSuggestionsPrompt(input);
    return output!;
  }
);
