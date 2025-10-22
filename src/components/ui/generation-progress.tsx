'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { CheckCircle2, Loader2 } from 'lucide-react';

interface GenerationStep {
  id: string;
  label: string;
  duration: number; // milliseconds
  completed: boolean;
}

interface GenerationProgressProps {
  noteStyle: string;
  onComplete?: () => void;
}

export function GenerationProgress({ noteStyle, onComplete }: GenerationProgressProps) {
  const [steps, setSteps] = useState<GenerationStep[]>([]);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    // Define steps based on note style with appropriate durations
    let baseSteps: GenerationStep[] = [];
    
    // Note-specific steps with realistic timing
    if (noteStyle === 'Wound Care') {
      baseSteps = [
        { id: 'header', label: 'Building Patient Header & Identifiers', duration: 3000, completed: false },
        { id: 'hpi', label: 'Documenting Chief Complaint & HPI', duration: 5000, completed: false },
        { id: 'medical', label: 'Compiling Medical Background', duration: 4000, completed: false },
        { id: 'vitals', label: 'Recording Vital Signs & Exam', duration: 4000, completed: false },
        { id: 'wound-inventory', label: 'Creating Wound Inventory & Measurements', duration: 8000, completed: false },
        { id: 'diagnostics', label: 'Processing Labs & Imaging Results', duration: 5000, completed: false },
        { id: 'assessment', label: 'Formulating Clinical Assessment', duration: 5000, completed: false },
        { id: 'plan', label: 'Developing Treatment Plan', duration: 6000, completed: false },
        { id: 'follow-up', label: 'Generating Follow-Up Protocol', duration: 4000, completed: false },
      ];
    } else if (noteStyle === 'H&P') {
      baseSteps = [
        { id: 'identification', label: 'Recording Patient Identification', duration: 3000, completed: false },
        { id: 'history', label: 'Documenting Complete History', duration: 7000, completed: false },
        { id: 'ros', label: 'Reviewing All Body Systems', duration: 6000, completed: false },
        { id: 'exam', label: 'Performing Physical Examination', duration: 6000, completed: false },
        { id: 'assessment', label: 'Clinical Assessment & Impression', duration: 5000, completed: false },
        { id: 'plan', label: 'Treatment Plan Development', duration: 5000, completed: false },
      ];
    } else if (noteStyle === 'SOAP') {
      baseSteps = [
        { id: 'subjective', label: 'Capturing Subjective Information', duration: 5000, completed: false },
        { id: 'objective', label: 'Recording Objective Findings', duration: 5000, completed: false },
        { id: 'assessment', label: 'Formulating Assessment', duration: 4000, completed: false },
        { id: 'plan', label: 'Creating Plan of Care', duration: 4000, completed: false },
      ];
    } else if (noteStyle === 'DAP') {
      baseSteps = [
        { id: 'data', label: 'Collecting Clinical Data', duration: 5000, completed: false },
        { id: 'assessment', label: 'Analyzing Assessment Findings', duration: 5000, completed: false },
        { id: 'plan', label: 'Developing Action Plan', duration: 4000, completed: false },
      ];
    } else {
      // Progress Note or default
      baseSteps = [
        { id: 'interval', label: 'Documenting Interval History', duration: 4000, completed: false },
        { id: 'current', label: 'Recording Current Status', duration: 5000, completed: false },
        { id: 'assessment', label: 'Clinical Assessment Update', duration: 4000, completed: false },
        { id: 'plan', label: 'Updating Care Plan', duration: 4000, completed: false },
      ];
    }

    // Add common enhancement steps
    const enhancementSteps: GenerationStep[] = [
      { id: 'icd', label: 'Analyzing ICD-10 Diagnostic Codes', duration: 6000, completed: false },
      { id: 'cpt', label: 'Determining CPT/E&M Billing Codes', duration: 5000, completed: false },
      { id: 'uspstf', label: 'Evaluating Preventive Care Measures', duration: 4000, completed: false },
      { id: 'mips', label: 'Identifying MIPS Quality Measures', duration: 4000, completed: false },
      { id: 'cdi', label: 'Scanning for Documentation Gaps', duration: 4000, completed: false },
      { id: 'audit', label: 'Generating Audit Checklist', duration: 3000, completed: false },
      { id: 'finalize', label: 'Finalizing & Validating Report', duration: 2000, completed: false },
    ];

    setSteps([...baseSteps, ...enhancementSteps]);
  }, [noteStyle]);

  useEffect(() => {
    if (steps.length === 0 || currentStepIndex >= steps.length) {
      if (currentStepIndex >= steps.length && onComplete) {
        onComplete();
      }
      return;
    }

    const currentStep = steps[currentStepIndex];
    const stepProgress = 100 / steps.length;
    const baseProgress = currentStepIndex * stepProgress;

    // Animate progress within current step
    const interval = setInterval(() => {
      setProgress((prev) => {
        const newProgress = prev + (stepProgress / (currentStep.duration / 100));
        return Math.min(newProgress, baseProgress + stepProgress);
      });
    }, 100);

    // Complete current step after duration
    const timeout = setTimeout(() => {
      setSteps((prevSteps) =>
        prevSteps.map((step, idx) =>
          idx === currentStepIndex ? { ...step, completed: true } : step
        )
      );
      setCurrentStepIndex((prev) => prev + 1);
      setProgress(baseProgress + stepProgress);
    }, currentStep.duration);

    return () => {
      clearInterval(interval);
      clearTimeout(timeout);
    };
  }, [steps, currentStepIndex, onComplete]);

  if (steps.length === 0) return null;

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="text-lg">Generating Clinical Documentation</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <div className="flex justify-between text-sm text-muted-foreground">
            <span>Progress</span>
            <span>{Math.round(progress)}%</span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        <div className="space-y-3">
          {steps.map((step, index) => (
            <div
              key={step.id}
              className={`flex items-center gap-3 transition-all duration-300 ${
                index === currentStepIndex ? 'opacity-100' : index < currentStepIndex ? 'opacity-60' : 'opacity-30'
              }`}
            >
              {step.completed ? (
                <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0" />
              ) : index === currentStepIndex ? (
                <Loader2 className="w-5 h-5 text-primary animate-spin flex-shrink-0" />
              ) : (
                <div className="w-5 h-5 rounded-full border-2 border-muted flex-shrink-0" />
              )}
              <span
                className={`text-sm ${
                  step.completed
                    ? 'text-green-600 font-medium'
                    : index === currentStepIndex
                    ? 'text-foreground font-medium'
                    : 'text-muted-foreground'
                }`}
              >
                {step.label}
              </span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
