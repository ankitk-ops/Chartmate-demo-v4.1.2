'use server';

import { generateClinicalNote } from '@/ai/flows/generate-clinical-note';
import { generateSOAPNote } from '@/ai/flows/generate-soap-note';
import { generateHPNote } from '@/ai/flows/generate-hp-note';
import { generateProgressNote } from '@/ai/flows/generate-progress-note';
import { generateDAPNote } from '@/ai/flows/generate-dap-note';
import { generateWoundCareNote } from '@/ai/flows/generate-wound-care-note';
import { suggestIcdCodes } from '@/ai/flows/suggest-icd-codes';
import { suggestCPTEMCodes } from '@/ai/flows/suggest-cpt-em-codes';
import { recommendPreventiveCare } from '@/ai/flows/recommend-preventive-care';
import { identifyMIPSQualityMeasures } from '@/ai/flows/identify-mips-quality-measures';
import { scanCDIGaps } from '@/ai/flows/scan-cdi-gaps';
import { generateAuditChecklist } from '@/ai/flows/generate-audit-checklist';
import { autofillIntakeForm } from '@/ai/flows/autofill-intake-form';
import { getSuggestions } from '@/ai/flows/get-suggestions';
import type { 
  GenerateClinicalNoteInput, 
  GenerateClinicalNoteOutput, 
  AutofillIntakeFormInput, 
  AutofillIntakeFormOutput, 
  GetSuggestionsInput, 
  GetSuggestionsOutput, 
  IntakeFormValues 
} from '@/lib/types';

export async function processNaturalLanguage(
  text: string
): Promise<AutofillIntakeFormOutput> {
  const input: AutofillIntakeFormInput = {
    naturalLanguageText: text,
  };
  try {
    const output = await autofillIntakeForm(input);
    return output;
  } catch (error) {
    console.error('Error in autofillIntakeForm flow:', error);
    throw new Error('Failed to process the natural language input.');
  }
}

export async function generateChartMateProOutput(
  data: IntakeFormValues
): Promise<any> {
  const input: GenerateClinicalNoteInput = {
    patientName: data.patientName || '',
    patientAge: data.patientAge || 0,
    patientSex: data.patientSex || '',
    patientWeightBmi: data.patientWeightBmi || '',
    patientCodeStatus: data.patientCodeStatus || '',
    patientDecisionMaker: data.patientDecisionMaker || '',
    visitChiefComplaint: data.visitChiefComplaint || '',
    visitOnsetDate: data.visitOnsetDate || '',
    visitDuration: data.visitDuration || '',
    visitInitialVsSubsequent: data.visitInitialVsSubsequent || '',
    visitSetting: data.visitSetting || '',
    visitSpecialty: data.visitSpecialty || '',
    noteStyle: data.noteStyle || '',
    historyHpi: data.historyHpi || '',
    historyPmh: data.historyPmh || '',
    historyPsh: data.historyPsh || '',
    historyFh: data.historyFh || '',
    historySh: data.historySh || '',
    allergies: data.allergies || '',
    medications: data.medications || '',
    immunizations: data.immunizations || '',
    clinicalVitals: data.clinicalVitals || '',
    clinicalRosPeClues: data.clinicalRosPeClues || '',
    clinicalLabsImaging: data.clinicalLabsImaging || '',
    riskScores: data.riskScores || '',
    mentalStatus: data.mentalStatus || '',
    painScore: data.painScore || '',
    adminPayerHints: data.adminPayerHints || '',
    proceduresPerformed: data.proceduresPerformed || '',
    providerRole: data.providerRole || '',
    timeMentioned: data.timeMentioned || '',
  };
  
  try {
    // Step 1: Generate primary clinical note based on note style
    let primaryNote: any;
    const noteStyle = data.noteStyle || 'Progress';
    
    console.log(`📋 Starting note generation. Note style: ${noteStyle}`);
    
    if (noteStyle === 'SOAP') {
      primaryNote = await generateSOAPNote(input);
      console.log('✅ SOAP Note received:', Object.keys(primaryNote));
    } else if (noteStyle === 'H&P' || noteStyle === 'Initial') {
      primaryNote = await generateHPNote(input);
      console.log('✅ H&P Note received:', Object.keys(primaryNote));
    } else if (noteStyle === 'Progress') {
      primaryNote = await generateProgressNote(input);
      console.log('✅ Progress Note received:', Object.keys(primaryNote));
    } else if (noteStyle === 'DAP' || noteStyle === 'Behavioral Health') {
      primaryNote = await generateDAPNote(input);
      console.log('✅ DAP Note received:', Object.keys(primaryNote));
    } else if (noteStyle === 'Wound Care') {
      primaryNote = await generateWoundCareNote(input);
      console.log('✅ Wound Care Note received:', Object.keys(primaryNote));
    } else {
      // Fallback to comprehensive note
      primaryNote = await generateClinicalNote(input);
      console.log('✅ Clinical Note received:', Object.keys(primaryNote));
    }
    
    console.log('📊 Primary note data:', JSON.stringify(primaryNote, null, 2).substring(0, 500));

    // Step 2: Run all enhancement flows in parallel for efficiency
    const [icdCodes, cptCodes, uspstf, mips, cdi, audit] = await Promise.allSettled([
      // ICD-10 Coding (with Google Search)
      suggestIcdCodes({
        clinicalNote: primaryNote.soapNote || primaryNote.hpNote || primaryNote.progressNote || primaryNote.dapNote || primaryNote.woundCareNote || primaryNote.clinicalNote || '',
        assessmentSection: primaryNote.assessment || '',
        patientAge: data.patientAge || undefined,
        patientSex: (data.patientSex === 'Male' ? 'M' : data.patientSex === 'Female' ? 'F' : 'Other') as 'M' | 'F' | 'Other',
        medications: data.medications ? data.medications.split('\n') : [],
        pastMedicalHistory: data.historyPmh ? data.historyPmh.split('\n') : [],
      }),

      // CPT/E&M Coding (with Google Search)
      suggestCPTEMCodes({
        clinicalNote: primaryNote.soapNote || primaryNote.hpNote || primaryNote.progressNote || primaryNote.dapNote || primaryNote.woundCareNote || primaryNote.clinicalNote || '',
        assessmentSection: primaryNote.assessment || '',
        setting: data.visitSetting || 'Office',
        noteType: data.noteStyle || 'Progress',
        timeSpentMinutes: data.timeMentioned ? parseInt(data.timeMentioned) : undefined,
        patientAge: data.patientAge || undefined,
        chronicConditions: data.historyPmh ? data.historyPmh.split('\n') : [],
        screeningToolsUsed: [],
        isTelemedicine: data.visitSetting?.includes('Telemedicine') || false,
      }),

      // USPSTF Preventive Care
      recommendPreventiveCare({
        patientAge: data.patientAge || 0,
        patientSex: (data.patientSex === 'Male' ? 'M' : data.patientSex === 'Female' ? 'F' : 'Other') as 'M' | 'F' | 'Other',
        smokingStatus: data.historySh?.toLowerCase().includes('smoker') ? 'Current' : 'Never',
        clinicalContext: data.visitChiefComplaint + ' ' + data.historyHpi || '',
        knownConditions: data.historyPmh ? data.historyPmh.split('\n') : [],
        isTelemedicine: data.visitSetting?.includes('Telemedicine') || false,
      }),

      // MIPS Quality Measures
      identifyMIPSQualityMeasures({
        patientAge: data.patientAge || 0,
        patientSex: (data.patientSex === 'Male' ? 'M' : data.patientSex === 'Female' ? 'F' : 'Other') as 'M' | 'F' | 'Other',
        setting: data.visitSetting || 'Office',
        diagnoses: data.historyPmh ? data.historyPmh.split('\n') : [],
        smokingStatus: data.historySh?.toLowerCase().includes('smoker') ? 'Current' : 'Never',
        medications: data.medications ? data.medications.split('\n') : [],
        encounterDate: new Date().toISOString().split('T')[0],
        isTelemedicine: data.visitSetting?.includes('Telemedicine') || false,
      }),

      // CDI Gap Scanner
      scanCDIGaps({
        clinicalNote: primaryNote.soapNote || primaryNote.hpNote || primaryNote.progressNote || primaryNote.dapNote || primaryNote.woundCareNote || primaryNote.clinicalNote || '',
        assessmentSection: primaryNote.assessment || '',
        patientAge: data.patientAge || undefined,
        diagnoses: data.historyPmh ? data.historyPmh.split('\n') : [],
      }),

      // Audit Checklist
      generateAuditChecklist({
        clinicalNote: primaryNote.soapNote || primaryNote.hpNote || primaryNote.progressNote || primaryNote.dapNote || primaryNote.woundCareNote || primaryNote.clinicalNote || '',
        noteType: (noteStyle === 'SOAP' ? 'SOAP' : 
                   noteStyle === 'H&P' || noteStyle === 'Initial' ? 'H&P' : 
                   noteStyle === 'DAP' || noteStyle === 'Behavioral Health' ? 'DAP' : 
                   'Progress') as 'SOAP' | 'H&P' | 'Progress' | 'DAP' | 'Procedure' | 'Discharge',
        setting: data.visitSetting || 'Office',
      }),
    ]);

    // Combine all results
    const finalResult = {
      ...primaryNote,
      icdCodes: icdCodes.status === 'fulfilled' ? icdCodes.value : { 
        error: 'Failed to generate ICD-10 codes',
        errorDetails: icdCodes.status === 'rejected' ? icdCodes.reason?.message : undefined 
      },
      cptCodes: cptCodes.status === 'fulfilled' ? cptCodes.value : { 
        error: 'Failed to generate CPT codes',
        errorDetails: cptCodes.status === 'rejected' ? cptCodes.reason?.message : undefined 
      },
      uspstf: uspstf.status === 'fulfilled' ? uspstf.value : { 
        error: 'Failed to generate USPSTF recommendations' 
      },
      mips: mips.status === 'fulfilled' ? mips.value : { 
        error: 'Failed to generate MIPS measures' 
      },
      cdi: cdi.status === 'fulfilled' ? cdi.value : { 
        error: 'Failed to scan CDI gaps' 
      },
      audit: audit.status === 'fulfilled' ? audit.value : { 
        error: 'Failed to generate audit checklist' 
      },
    };
    
    console.log('🎯 Final result keys:', Object.keys(finalResult));
    console.log('📝 Note content check:', {
      soapNote: finalResult.soapNote?.substring(0, 100) || 'MISSING',
      hpNote: finalResult.hpNote?.substring(0, 100) || 'MISSING',
      progressNote: finalResult.progressNote?.substring(0, 100) || 'MISSING',
      dapNote: finalResult.dapNote?.substring(0, 100) || 'MISSING',
      woundCareNote: finalResult.woundCareNote?.substring(0, 100) || 'MISSING',
    });
    
    return finalResult;
  } catch (error) {
    console.error('Error in generateChartMateProOutput:', error);
    throw new Error('Failed to process the clinical note generation.');
  }
}

export async function fetchSuggestions(
  formContext: IntakeFormValues,
  placeholder: string
): Promise<GetSuggestionsOutput> {
  const input: GetSuggestionsInput = {
    formContext: {
      patientName: formContext.patientName || '',
      patientAge: formContext.patientAge || 0,
      patientSex: formContext.patientSex || '',
      patientWeightBmi: formContext.patientWeightBmi || '',
      patientCodeStatus: formContext.patientCodeStatus || '',
      patientDecisionMaker: formContext.patientDecisionMaker || '',
      visitChiefComplaint: formContext.visitChiefComplaint || '',
      visitOnsetDate: formContext.visitOnsetDate || '',
      visitDuration: formContext.visitDuration || '',
      visitInitialVsSubsequent: formContext.visitInitialVsSubsequent || '',
      visitSetting: formContext.visitSetting || '',
      visitSpecialty: formContext.visitSpecialty || '',
      noteStyle: formContext.noteStyle || '',
      historyHpi: formContext.historyHpi || '',
      historyPmh: formContext.historyPmh || '',
      historyPsh: formContext.historyPsh || '',
      historyFh: formContext.historyFh || '',
      historySh: formContext.historySh || '',
      allergies: formContext.allergies || '',
      medications: formContext.medications || '',
      immunizations: formContext.immunizations || '',
      clinicalVitals: formContext.clinicalVitals || '',
      clinicalRosPeClues: formContext.clinicalRosPeClues || '',
      clinicalLabsImaging: formContext.clinicalLabsImaging || '',
      riskScores: formContext.riskScores || '',
      mentalStatus: formContext.mentalStatus || '',
      painScore: formContext.painScore || '',
      adminPayerHints: formContext.adminPayerHints || '',
      proceduresPerformed: formContext.proceduresPerformed || '',
      providerRole: formContext.providerRole || '',
      timeMentioned: formContext.timeMentioned || '',
    },
    placeholder,
  };
  try {
    const output = await getSuggestions(input);
    return output;
  } catch (error) {
    console.error('Error in getSuggestions flow:', error);
    throw new Error('Failed to fetch suggestions.');
  }
}
