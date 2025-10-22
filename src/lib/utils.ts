import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Clinical Data Normalization Utilities
 * Per GPT-ChartMate PRO specifications
 */

/**
 * Normalize date to YYYY-MM-DD format
 * @param dateInput - Date string in various formats
 * @returns Normalized date string or placeholder
 */
export function normalizeDate(dateInput: string): string {
  if (!dateInput || dateInput.trim() === '') {
    return '[PLACEHOLDER: YYYY-MM-DD]';
  }

  try {
    const date = new Date(dateInput);
    if (isNaN(date.getTime())) {
      return `[PLACEHOLDER: Invalid date - ${dateInput}]`;
    }
    
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    
    return `${year}-${month}-${day}`;
  } catch (error) {
    return `[PLACEHOLDER: Error parsing date - ${dateInput}]`;
  }
}

/**
 * Convert temperature to Fahrenheit if needed
 * @param temp - Temperature value
 * @param unit - Temperature unit (C or F)
 * @returns Temperature in Fahrenheit
 */
export function convertToFahrenheit(temp: number, unit: 'C' | 'F' = 'F'): number {
  if (unit === 'C') {
    return (temp * 9/5) + 32;
  }
  return temp;
}

/**
 * Convert weight to pounds if needed
 * @param weight - Weight value
 * @param unit - Weight unit (kg or lb)
 * @returns Weight in pounds
 */
export function convertToPounds(weight: number, unit: 'kg' | 'lb' = 'lb'): number {
  if (unit === 'kg') {
    return weight * 2.20462;
  }
  return weight;
}

/**
 * Calculate BMI from weight and height
 * @param weightLb - Weight in pounds
 * @param heightInches - Height in inches
 * @returns BMI value rounded to 1 decimal
 */
export function calculateBMI(weightLb: number, heightInches: number): number {
  const weightKg = weightLb / 2.20462;
  const heightM = heightInches * 0.0254;
  const bmi = weightKg / (heightM * heightM);
  return Math.round(bmi * 10) / 10;
}

/**
 * Parse and normalize medication string
 * Format: "name dose route frequency"
 * @param medString - Raw medication string
 * @returns Normalized medication string
 */
export function normalizeMedication(medString: string): string {
  if (!medString || medString.trim() === '') {
    return '[PLACEHOLDER: Medication - name dose route frequency]';
  }

  // Basic normalization - preserve original if already structured
  const cleanMed = medString.trim();
  
  // Check if it already follows the pattern (contains dose/route/frequency indicators)
  const hasStructure = /\d+\s*(mg|mcg|g|ml|units?|tabs?|caps?)/i.test(cleanMed) ||
                       /(po|iv|im|sq|pr|inh|top|sl)/i.test(cleanMed);
  
  if (hasStructure) {
    return cleanMed;
  }
  
  return `${cleanMed} [PLACEHOLDER: dose route frequency]`;
}

/**
 * Format vitals into standardized structure
 * @param vitals - Object containing vital signs
 * @returns Formatted vitals string
 */
export interface VitalsInput {
  temp?: number;
  tempUnit?: 'F' | 'C';
  hr?: number;
  bp?: string;
  rr?: number;
  spo2?: number;
  weight?: number;
  weightUnit?: 'lb' | 'kg';
}

export function formatVitals(vitals: VitalsInput): string {
  const parts: string[] = [];
  
  if (vitals.temp) {
    const tempF = convertToFahrenheit(vitals.temp, vitals.tempUnit);
    parts.push(`T: ${tempF.toFixed(1)}°F`);
  } else {
    parts.push('[PLACEHOLDER: T(°F)]');
  }
  
  parts.push(vitals.hr ? `HR: ${vitals.hr}` : '[PLACEHOLDER: HR]');
  parts.push(vitals.bp ? `BP: ${vitals.bp}` : '[PLACEHOLDER: BP]');
  parts.push(vitals.rr ? `RR: ${vitals.rr}` : '[PLACEHOLDER: RR]');
  parts.push(vitals.spo2 ? `SpO2: ${vitals.spo2}%` : '[PLACEHOLDER: SpO2(%)]');
  
  if (vitals.weight) {
    const weightLb = convertToPounds(vitals.weight, vitals.weightUnit);
    parts.push(`Weight: ${weightLb.toFixed(1)} lb`);
  } else {
    parts.push('[PLACEHOLDER: Weight(lb)]');
  }
  
  return parts.join(', ');
}

/**
 * Generate contextual placeholder with description
 * @param field - Field name
 * @param context - Additional context or suggestions
 * @returns Formatted placeholder
 */
export function createPlaceholder(field: string, context?: string): string {
  if (context) {
    return `[PLACEHOLDER: ${field} — ${context}]`;
  }
  return `[PLACEHOLDER: ${field}]`;
}

/**
 * Convert time mentioned to minutes
 * @param timeString - Time string (e.g., "45 min", "1.5 hours", "90")
 * @returns Time in minutes
 */
export function parseTimeToMinutes(timeString: string): number | null {
  if (!timeString || timeString.trim() === '') {
    return null;
  }

  const cleanTime = timeString.toLowerCase().trim();
  
  // Match patterns like "45 min", "1.5 hours", "90"
  const minMatch = cleanTime.match(/(\d+(?:\.\d+)?)\s*(?:min|minute|minutes)?/);
  const hourMatch = cleanTime.match(/(\d+(?:\.\d+)?)\s*(?:hr|hour|hours)/);
  
  if (hourMatch) {
    return Math.round(parseFloat(hourMatch[1]) * 60);
  } else if (minMatch) {
    return Math.round(parseFloat(minMatch[1]));
  }
  
  // If just a number, assume minutes
  const numMatch = cleanTime.match(/^(\d+)$/);
  if (numMatch) {
    return parseInt(numMatch[1], 10);
  }
  
  return null;
}

/**
 * Check if clinical data suggests critical alert
 * @param vitals - Vital signs object
 * @returns Alert message or null
 */
export function checkClinicalAlert(vitals: VitalsInput): string | null {
  const alerts: string[] = [];
  
  if (vitals.spo2 && vitals.spo2 < 90) {
    alerts.push('Critical: SpO2 <90%');
  }
  
  if (vitals.temp) {
    const tempF = vitals.tempUnit === 'C' ? convertToFahrenheit(vitals.temp, 'C') : vitals.temp;
    if (tempF >= 103) {
      alerts.push('Critical: High fever (≥103°F)');
    } else if (tempF < 95) {
      alerts.push('Critical: Hypothermia (<95°F)');
    }
  }
  
  if (vitals.hr) {
    if (vitals.hr > 120) {
      alerts.push('Alert: Tachycardia (HR >120)');
    } else if (vitals.hr < 50) {
      alerts.push('Alert: Bradycardia (HR <50)');
    }
  }
  
  if (vitals.bp) {
    const bpMatch = vitals.bp.match(/(\d+)\/(\d+)/);
    if (bpMatch) {
      const systolic = parseInt(bpMatch[1], 10);
      const diastolic = parseInt(bpMatch[2], 10);
      
      if (systolic >= 180 || diastolic >= 120) {
        alerts.push('Critical: Hypertensive crisis');
      } else if (systolic < 90 || diastolic < 60) {
        alerts.push('Alert: Hypotension');
      }
    }
  }
  
  return alerts.length > 0 ? `⚠ CLINICAL ALERT: ${alerts.join('; ')}` : null;
}

/**
 * Validate ICD-10 code format
 * @param code - ICD-10 code
 * @returns true if valid format
 */
export function validateICD10Format(code: string): boolean {
  // Basic ICD-10 format: Letter followed by 2 digits, optionally more digits/letters
  const icd10Pattern = /^[A-Z]\d{2}(\.\d{1,4})?$/;
  return icd10Pattern.test(code.toUpperCase());
}

/**
 * Validate CPT code format
 * @param code - CPT code
 * @returns true if valid format
 */
export function validateCPTFormat(code: string): boolean {
  // CPT codes are 5 digits
  const cptPattern = /^\d{5}$/;
  return cptPattern.test(code);
}

/**
 * Format diagnosis for Assessment section with MEAT criteria
 * @param diagnosis - Diagnosis name
 * @param icd10 - ICD-10 code
 * @param details - Additional clinical details
 * @returns Formatted diagnosis string
 */
export interface DiagnosisDetails {
  status?: string;
  severity?: string;
  keyData?: string;
  riskDecisions?: string;
}

export function formatDiagnosisWithMEAT(
  diagnosis: string,
  icd10: string,
  details?: DiagnosisDetails
): string {
  const lines: string[] = [];
  
  lines.push(`${diagnosis} (ICD-10: ${icd10}) —`);
  lines.push(`  Status/Severity: ${details?.status || '[PLACEHOLDER: stable/worsening; stage/class]'}`);
  lines.push(`  Key Data informing decision: ${details?.keyData || '[PLACEHOLDER: salient labs/imaging/exam]'}`);
  lines.push(`  Risk/Tx decisions: ${details?.riskDecisions || '[PLACEHOLDER: drug management, escalation/admit considered, procedure risk, SDOH impact]'}`);
  lines.push('  MEAT: M[ ] E[ ] A[ ] T[ ]');
  
  return lines.join('\n');
}

/**
 * Extract age-based USPSTF recommendations
 * @param age - Patient age
 * @param sex - Patient sex
 * @param smokingHistory - Smoking history if available
 * @returns Array of applicable recommendations
 */
export function getUSPSTFByAge(age: number, sex: string, smokingHistory?: string): string[] {
  const recommendations: string[] = [];
  
  // Colorectal cancer screening (45-75)
  if (age >= 45 && age <= 75) {
    recommendations.push('Colorectal Cancer Screening (Grade A): Eligible due to age 45-75. Action: [PLACEHOLDER: Discuss FIT, colonoscopy, or Cologuard options]');
  }
  
  // Breast cancer screening (50-74, female)
  if (sex.toLowerCase().includes('f') && age >= 50 && age <= 74) {
    recommendations.push('Breast Cancer Screening (Grade B): Eligible due to age 50-74. Action: [PLACEHOLDER: Schedule mammography]');
  }
  
  // Lung cancer screening (50-80, smoking history)
  if (age >= 50 && age <= 80 && smokingHistory) {
    const hasSignificantHistory = /\d+\s*pack|smok|tobacco/i.test(smokingHistory);
    if (hasSignificantHistory) {
      recommendations.push('Lung Cancer Screening (Grade B): Eligible due to age and smoking history. Action: [PLACEHOLDER: Discuss low-dose CT screening]');
    }
  }
  
  // AAA screening (65-75, male, smoking history)
  if (sex.toLowerCase().includes('m') && age >= 65 && age <= 75 && smokingHistory) {
    recommendations.push('Abdominal Aortic Aneurysm Screening (Grade B): Eligible due to age, male sex, and smoking history. Action: [PLACEHOLDER: One-time ultrasound screening]');
  }
  
  // Diabetes screening (35-70, overweight/obese)
  if (age >= 35 && age <= 70) {
    recommendations.push('Diabetes Screening (Grade B): Eligible due to age 35-70. Action: [PLACEHOLDER: Check if overweight/obese; if yes, order fasting glucose or HbA1c]');
  }
  
  // Depression screening (all adults)
  recommendations.push('Depression Screening (Grade B): Recommended for all adults. Action: [PLACEHOLDER: PHQ-9 screening]');
  
  return recommendations;
}
