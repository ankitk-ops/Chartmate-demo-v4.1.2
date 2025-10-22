'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { FileText, Code, Stethoscope, ShieldCheck, Activity, CheckSquare, Download, Lock, Unlock, Lightbulb, Copy, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { EditablePlaceholder } from '@/components/ui/editable-placeholder';
import { NoteRenderer } from '@/components/output/NoteRenderer';
import { 
  countPlaceholders, 
  finalizeNote,
  getPlaceholderStats
} from '@/lib/placeholder-utils';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';

interface ComprehensiveOutputProps {
  data: any;
  onDownload?: () => void;
  getSuggestions?: (context: string) => Promise<string[]>;
}

export function ComprehensiveOutput({ data, onDownload, getSuggestions }: ComprehensiveOutputProps) {
  const [editedData, setEditedData] = useState<any>(data);
  const [isFinalized, setIsFinalized] = useState(false);
  const [showFinalizeDialog, setShowFinalizeDialog] = useState(false);
  const [copiedROS, setCopiedROS] = useState(false);
  const [copiedPE, setCopiedPE] = useState(false);
  const { toast } = useToast();

  React.useEffect(() => {
    if (data) {
      console.log('🔄 ComprehensiveOutput received data:', Object.keys(data));
      console.log('📋 Data inspection:', {
        soapNote: data.soapNote ? `${data.soapNote.length} chars` : 'MISSING',
        hpNote: data.hpNote ? `${data.hpNote.length} chars` : 'MISSING',
        progressNote: data.progressNote ? `${data.progressNote.length} chars` : 'MISSING',
        dapNote: data.dapNote ? `${data.dapNote.length} chars` : 'MISSING',
        woundCareNote: data.woundCareNote ? `${data.woundCareNote.length} chars` : 'MISSING',
        clinicalNote: data.clinicalNote ? `${data.clinicalNote.length} chars` : 'MISSING',
      });
      setEditedData(data);
    }
  }, [data]);

  const handlePlaceholderSave = (path: string[], value: string) => {
    if (isFinalized) {
      toast({
        variant: "destructive",
        title: "Note is Finalized",
        description: "Cannot edit a finalized note. Unlock it first to make changes.",
      });
      return;
    }
    
    setEditedData((prev: any) => {
      if (!prev) return prev;
      const newData = { ...prev };
      let current = newData;
      for (let i = 0; i < path.length - 1; i++) {
        if (!current[path[i]]) return prev;
        current = current[path[i]];
      }
      const lastKey = path[path.length - 1];
      if (current && typeof current[lastKey] === 'string') {
        current[lastKey] = current[lastKey].replace(/\[PLACEHOLDER:?[^\]]*\]/g, value);
      }
      return newData;
    });
  };

  const handleFinalize = () => {
    const noteContent = editedData?.soapNote || editedData?.hpNote || editedData?.progressNote || editedData?.dapNote || editedData?.woundCareNote || editedData?.clinicalNote || '';
    const stats = getPlaceholderStats(noteContent);
    
    if (stats.remaining > stats.total * 0.5) {
      toast({
        variant: "destructive",
        title: "Too Many Empty Fields",
        description: `${stats.remaining} placeholders remain unfilled. Please fill at least 50% before finalizing.`,
      });
      return;
    }
    
    setShowFinalizeDialog(true);
  };

  const confirmFinalize = () => {
    setEditedData((prev: any) => {
      const newData = { ...prev };
      
      // Finalize the main note content
      if (newData.soapNote) newData.soapNote = finalizeNote(newData.soapNote);
      if (newData.hpNote) newData.hpNote = finalizeNote(newData.hpNote);
      if (newData.progressNote) newData.progressNote = finalizeNote(newData.progressNote);
      if (newData.dapNote) newData.dapNote = finalizeNote(newData.dapNote);
      if (newData.woundCareNote) newData.woundCareNote = finalizeNote(newData.woundCareNote);
      if (newData.clinicalNote) newData.clinicalNote = finalizeNote(newData.clinicalNote);
      
      return newData;
    });
    
    setIsFinalized(true);
    setShowFinalizeDialog(false);
    
    toast({
      title: "Note Finalized",
      description: "Empty placeholders removed and note locked. You can unlock to edit again.",
    });
  };

  const handleUnlock = () => {
    setIsFinalized(false);
    toast({
      title: "Note Unlocked",
      description: "You can now edit placeholders again.",
    });
  };

  const renderTextWithPlaceholders = (text: string, basePath: string[] = []) => {
    if (!text) return null;

    // Match [PLACEHOLDER] or [PLACEHOLDER: description]
    const parts = text.split(/(\[PLACEHOLDER:?[^\]]*\])/g);

    return parts.map((part, index) => {
      const placeholderMatch = part.match(/\[PLACEHOLDER:?\s*([^\]]*)\]/);
      if (placeholderMatch) {
        const placeholderText = placeholderMatch[1] || 'Enter value';
        return (
          <EditablePlaceholder
            key={`${basePath.join('.')}-${index}`}
            placeholder={placeholderText}
            onSave={(value) => handlePlaceholderSave([...basePath], value)}
            getSuggestions={getSuggestions}
            context={text}
          />
        );
      }
      return <span key={index}>{part}</span>;
    });
  };
  
  if (!data) {
    return (
      <Card>
        <CardContent className="p-6">
          <p className="text-muted-foreground text-center">No data to display. Generate a clinical note to see results.</p>
        </CardContent>
      </Card>
    );
  }

  // Determine which note type was generated - safely access editedData
  const noteContent = editedData?.soapNote || editedData?.hpNote || editedData?.progressNote || editedData?.dapNote || editedData?.woundCareNote || editedData?.clinicalNote || '';
  const noteType = editedData?.soapNote ? 'SOAP' : editedData?.hpNote ? 'H&P' : editedData?.progressNote ? 'Progress' : editedData?.dapNote ? 'DAP' : editedData?.woundCareNote ? 'Wound Care' : 'Clinical';

  console.log('🎯 ComprehensiveOutput render:', {
    noteType,
    noteContentLength: noteContent?.length || 0,
    noteContentPreview: noteContent?.substring(0, 200) || 'EMPTY',
    editedDataKeys: Object.keys(editedData || {}),
    rawSoapNote: editedData?.soapNote || 'NO SOAP NOTE',
    rawSOAPType: typeof editedData?.soapNote,
  });

  return (
    <div className="space-y-6">
      {/* Header with Actions */}
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-4">
          <h2 className="text-2xl font-bold">Generated Documentation</h2>
          {isFinalized && (
            <Badge variant="secondary" className="gap-1">
              <Lock className="w-3 h-3" />
              Finalized
            </Badge>
          )}
        </div>
        <div className="flex gap-2">
          {isFinalized ? (
            <Button onClick={handleUnlock} variant="outline">
              <Unlock className="w-4 h-4 mr-2" />
              Unlock Note
            </Button>
          ) : (
            <Button onClick={handleFinalize} variant="default">
              <Lock className="w-4 h-4 mr-2" />
              Finalize Note
            </Button>
          )}
          {onDownload && (
            <Button onClick={onDownload} variant="outline">
              <Download className="w-4 h-4 mr-2" />
              Download PDF
            </Button>
          )}
        </div>
      </div>

      {/* Placeholder Progress Bar */}
      {!isFinalized && noteContent && (
        <Card>
          <CardContent className="p-4">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="font-medium">Placeholder Completion</span>
                <span className="text-muted-foreground">
                  {getPlaceholderStats(noteContent).remaining} remaining of {getPlaceholderStats(noteContent).total}
                </span>
              </div>
              <Progress 
                value={100 - (getPlaceholderStats(noteContent).remaining / getPlaceholderStats(noteContent).total * 100)} 
                className="h-2"
              />
            </div>
          </CardContent>
        </Card>
      )}

      {/* Finalize Confirmation Dialog */}
      <AlertDialog open={showFinalizeDialog} onOpenChange={setShowFinalizeDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Finalize Clinical Note?</AlertDialogTitle>
            <AlertDialogDescription>
              This will:
              <ul className="list-disc list-inside mt-2 space-y-1">
                <li>Remove all empty/unfilled placeholder fields</li>
                <li>Remove sections with no real content</li>
                <li>Replace remaining placeholders with blank lines</li>
                <li>Lock the note from further editing</li>
              </ul>
              <p className="mt-3 text-sm font-semibold">
                You can unlock the note later to make changes.
              </p>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmFinalize}>
              Finalize Note
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Tabs defaultValue="note" className="w-full">
        <TabsList className="grid w-full grid-cols-7">
          <TabsTrigger value="note">
            <FileText className="w-4 h-4 mr-2" />
            {noteType} Note
          </TabsTrigger>
          <TabsTrigger value="icd">
            <Code className="w-4 h-4 mr-2" />
            ICD-10
          </TabsTrigger>
          <TabsTrigger value="cpt">
            <Code className="w-4 h-4 mr-2" />
            CPT/E&M
          </TabsTrigger>
          <TabsTrigger value="uspstf">
            <Stethoscope className="w-4 h-4 mr-2" />
            USPSTF
          </TabsTrigger>
          <TabsTrigger value="mips">
            <Activity className="w-4 h-4 mr-2" />
            MIPS
          </TabsTrigger>
          <TabsTrigger value="cdi">
            <ShieldCheck className="w-4 h-4 mr-2" />
            CDI
          </TabsTrigger>
          <TabsTrigger value="audit">
            <CheckSquare className="w-4 h-4 mr-2" />
            Audit
          </TabsTrigger>
        </TabsList>

        {/* Clinical Note Tab */}
        <TabsContent value="note" className="space-y-4">
          <Card>
            <CardHeader className="bg-gradient-to-r from-primary/10 to-primary/5">
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5" />
                {noteType} Note
              </CardTitle>
              <p className="text-sm text-muted-foreground mt-1">
                Click any underlined field to edit or get AI suggestions
              </p>
            </CardHeader>
            <CardContent className="pt-6">
              <NoteRenderer
                noteText={noteContent}
                onPlaceholderSave={handlePlaceholderSave}
                getSuggestions={getSuggestions}
                isFinalized={isFinalized}
              />
            </CardContent>
          </Card>

          {/* Smart Phrase Cards - ROS Pertinent Systems */}
          {(editedData?.rosPertinentSystems) && (
            <Card className="border-l-4 border-l-amber-500 bg-amber-50/50 dark:bg-amber-950/20">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Lightbulb className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                  <span>Clinical Smart Phrase: Most Pertinent ROS Systems</span>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(editedData.rosPertinentSystems);
                      setCopiedROS(true);
                      setTimeout(() => setCopiedROS(false), 2000);
                      toast({
                        title: "Copied to Clipboard",
                        description: "ROS smart phrase copied successfully.",
                      });
                    }}
                    className="ml-auto p-2 hover:bg-amber-100 dark:hover:bg-amber-900 rounded transition-colors"
                    title="Copy to clipboard"
                  >
                    {copiedROS ? (
                      <Check className="w-4 h-4 text-green-600" />
                    ) : (
                      <Copy className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                    )}
                  </button>
                </CardTitle>
                <p className="text-sm text-muted-foreground">
                  AI-suggested clinical reasoning for most relevant systems based on chief complaint
                </p>
              </CardHeader>
              <CardContent>
                <div className="bg-white dark:bg-gray-900 p-4 rounded-lg border border-amber-200 dark:border-amber-800">
                  <p className="text-sm leading-relaxed text-gray-700 dark:text-gray-300">
                    {editedData.rosPertinentSystems}
                  </p>
                </div>
                <p className="text-xs text-muted-foreground mt-2 italic">
                  💡 Tip: Use this to quickly understand which ROS systems matter most for this patient's presentation
                </p>
              </CardContent>
            </Card>
          )}

          {/* Smart Phrase Cards - PE Pertinent Findings */}
          {(editedData?.pePertinentFindings) && (
            <Card className="border-l-4 border-l-blue-500 bg-blue-50/50 dark:bg-blue-950/20">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Lightbulb className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                  <span>Clinical Smart Phrase: Most Significant PE Findings</span>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(editedData.pePertinentFindings);
                      setCopiedPE(true);
                      setTimeout(() => setCopiedPE(false), 2000);
                      toast({
                        title: "Copied to Clipboard",
                        description: "PE smart phrase copied successfully.",
                      });
                    }}
                    className="ml-auto p-2 hover:bg-blue-100 dark:hover:bg-blue-900 rounded transition-colors"
                    title="Copy to clipboard"
                  >
                    {copiedPE ? (
                      <Check className="w-4 h-4 text-green-600" />
                    ) : (
                      <Copy className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                    )}
                  </button>
                </CardTitle>
                <p className="text-sm text-muted-foreground">
                  AI-highlighted key physical examination findings and their clinical significance
                </p>
              </CardHeader>
              <CardContent>
                <div className="bg-white dark:bg-gray-900 p-4 rounded-lg border border-blue-200 dark:border-blue-800">
                  <p className="text-sm leading-relaxed text-gray-700 dark:text-gray-300">
                    {editedData.pePertinentFindings}
                  </p>
                </div>
                <p className="text-xs text-muted-foreground mt-2 italic">
                  💡 Tip: Use this to understand the clinical significance of examination findings
                </p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* ICD-10 Codes Tab */}
        <TabsContent value="icd" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>ICD-10 Code Recommendations</CardTitle>
              <p className="text-sm text-muted-foreground">Highest specificity codes with clinical justification macros</p>
            </CardHeader>
            <CardContent>
              {data.icdCodes?.icdCodeSuggestions && data.icdCodes.icdCodeSuggestions.length > 0 ? (
                <div className="space-y-4">
                  {data.icdCodes.icdCodeSuggestions.map((item: any, idx: number) => (
                    <Card key={idx} className="border-l-4 border-l-primary">
                      <CardContent className="pt-4">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <Badge variant="outline" className="mb-2">Dx #{item.diagnosisNumber}</Badge>
                            <h4 className="font-semibold">{item.diagnosisText}</h4>
                          </div>
                          <Badge className="ml-2">{item.primaryCode}</Badge>
                        </div>
                        
                        {/* Clinical Justification Macro */}
                        {/* COMMENTED OUT: Requirement 6 - Hide macro boxes
                        {item.clinicalJustification && (
                          <div className="mt-3 p-3 bg-blue-50 dark:bg-blue-950 rounded">
                            <p className="text-sm font-semibold mb-2 text-blue-900 dark:text-blue-100">Clinical Documentation Macro:</p>
                            <div className="text-sm text-blue-800 dark:text-blue-200 whitespace-pre-line font-mono">
                              {item.clinicalJustification}
                            </div>
                            <button 
                              onClick={() => navigator.clipboard.writeText(item.clinicalJustification)}
                              className="mt-2 text-xs text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-200"
                            >
                              Copy to Clipboard
                            </button>
                          </div>
                        )}
                        */}

                        {item.companionCodes && item.companionCodes.length > 0 && (
                          <div className="mt-3">
                            <p className="text-sm font-medium mb-2">Companion Codes:</p>
                            {item.companionCodes.map((cc: any, ccIdx: number) => (
                              <div key={ccIdx} className="ml-4 mb-3 p-2 bg-gray-50 dark:bg-gray-900 rounded">
                                <div className="flex items-center mb-1">
                                  <Badge variant="secondary" className="mr-2">{cc.code}</Badge>
                                  <span className="text-sm text-muted-foreground">{cc.reason}</span>
                                </div>
                                {cc.clinicalEvidence && (
                                  <div className="mt-1 ml-2 text-xs text-muted-foreground">
                                    <strong>Evidence:</strong> {cc.clinicalEvidence}
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        )}

                        {item.stagingLateralityNote && (
                          <div className="mt-3 p-2 bg-yellow-50 dark:bg-yellow-950 rounded text-sm">
                            <p className="font-medium text-yellow-800 dark:text-yellow-200">Note:</p>
                            <p className="text-yellow-700 dark:text-yellow-300">{item.stagingLateralityNote}</p>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                  
                  {data.icdCodes.generalGuidance && (
                    <Card className="bg-muted">
                      <CardContent className="pt-4">
                        <p className="text-sm font-medium mb-1">General Guidance:</p>
                        <p className="text-sm text-muted-foreground">{data.icdCodes.generalGuidance}</p>
                      </CardContent>
                    </Card>
                  )}
                </div>
              ) : (
                <div className="text-center py-8">
                  <p className="text-muted-foreground mb-2">No ICD-10 codes generated</p>
                  {data.icdCodes?.error && (
                    <div className="text-sm text-red-600 dark:text-red-400">
                      <p>Error: {data.icdCodes.error}</p>
                      {data.icdCodes.errorDetails && (
                        <p className="text-xs mt-1">{data.icdCodes.errorDetails}</p>
                      )}
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* CPT/E&M Codes Tab */}
        <TabsContent value="cpt" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>CPT/E&M Code Recommendations</CardTitle>
              <p className="text-sm text-muted-foreground">Evaluation & Management level with billing documentation macros</p>
            </CardHeader>
            <CardContent>
              {data.cptCodes?.primaryEM ? (
                <div className="space-y-4">
                  {/* Primary E/M Code */}
                  <Card className="border-l-4 border-l-green-500">
                    <CardContent className="pt-4">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h4 className="font-semibold text-lg">{data.cptCodes.primaryEM.code}</h4>
                          <p className="text-sm text-muted-foreground">{data.cptCodes.primaryEM.description}</p>
                        </div>
                        <Badge>{data.cptCodes.primaryEM.basis}</Badge>
                      </div>

                      {data.cptCodes.primaryEM.mdmLevel && (
                        <div className="mt-3">
                          <p className="text-sm"><span className="font-medium">MDM Level:</span> {data.cptCodes.primaryEM.mdmLevel}</p>
                          <p className="text-sm text-muted-foreground mt-1">{data.cptCodes.primaryEM.mdmJustification}</p>
                        </div>
                      )}

                      {/* Billing Documentation Macro */}
                      {/* COMMENTED OUT: Requirement 6 - Hide macro boxes
                      {data.cptCodes.primaryEM.billingDocumentation && (
                        <div className="mt-3 p-3 bg-green-50 dark:bg-green-950 rounded">
                          <p className="text-sm font-semibold mb-2 text-green-900 dark:text-green-100">Billing Documentation Macro:</p>
                          <div className="text-sm text-green-800 dark:text-green-200 whitespace-pre-line font-mono">
                            {data.cptCodes.primaryEM.billingDocumentation}
                          </div>
                          <button 
                            onClick={() => navigator.clipboard.writeText(data.cptCodes.primaryEM.billingDocumentation)}
                            className="mt-2 text-xs text-green-600 hover:text-green-800 dark:text-green-400 dark:hover:text-green-200"
                          >
                            Copy to Clipboard
                          </button>
                        </div>
                      )}
                      */}

                      {data.cptCodes.primaryEM.timeMinutes && (
                        <div className="mt-3">
                          <p className="text-sm"><span className="font-medium">Time:</span> {data.cptCodes.primaryEM.timeMinutes} minutes</p>
                          <p className="text-sm text-muted-foreground mt-1">{data.cptCodes.primaryEM.timeJustification}</p>
                        </div>
                      )}
                    </CardContent>
                  </Card>

                  {/* Alternative Consideration */}
                  {data.cptCodes.alternativeConsideration && (
                    <Card className="bg-blue-50 dark:bg-blue-950">
                      <CardContent className="pt-4">
                        <p className="text-sm font-medium mb-1">Alternative: {data.cptCodes.alternativeConsideration.code}</p>
                        <p className="text-sm text-muted-foreground">{data.cptCodes.alternativeConsideration.reason}</p>
                      </CardContent>
                    </Card>
                  )}

                  {/* Add-On Codes */}
                  {data.cptCodes.addOnCodes && data.cptCodes.addOnCodes.length > 0 && (
                    <div>
                      <h4 className="font-semibold mb-2">Add-On Services:</h4>
                      {data.cptCodes.addOnCodes.map((addon: any, idx: number) => (
                        <Card key={idx} className="mb-2">
                          <CardContent className="pt-4">
                            <div className="flex items-start justify-between mb-2">
                              <div className="flex-1">
                                <Badge variant="outline" className="mb-1">{addon.code}</Badge>
                                <p className="text-sm font-medium">{addon.description}</p>
                                <p className="text-sm text-muted-foreground mt-1">{addon.rationale}</p>
                                {addon.clinicalEvidence && (
                                  <div className="mt-2 p-2 bg-gray-50 dark:bg-gray-900 rounded">
                                    <p className="text-xs font-medium">Clinical Evidence:</p>
                                    <p className="text-xs text-muted-foreground mt-1">{addon.clinicalEvidence}</p>
                                  </div>
                                )}
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}

                  {/* Modifiers */}
                  {data.cptCodes.modifiers && data.cptCodes.modifiers.length > 0 && (
                    <div>
                      <h4 className="font-semibold mb-2">Modifiers:</h4>
                      {data.cptCodes.modifiers.map((mod: any, idx: number) => (
                        <Card key={idx} className="mb-2">
                          <CardContent className="pt-4">
                            <Badge variant="secondary" className="mb-1">{mod.modifier}</Badge>
                            <p className="text-sm text-muted-foreground">{mod.justification}</p>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}

                  {/* POS Code */}
                  <Card className="bg-muted">
                    <CardContent className="pt-4">
                      <p className="text-sm"><span className="font-medium">Place of Service:</span> {data.cptCodes.posCode}</p>
                      <p className="text-sm text-muted-foreground mt-2">{data.cptCodes.generalGuidance}</p>
                    </CardContent>
                  </Card>
                </div>
              ) : (
                <div className="text-center py-8">
                  <p className="text-muted-foreground mb-2">No CPT/E&M codes generated</p>
                  {data.cptCodes?.error && (
                    <div className="text-sm text-red-600 dark:text-red-400">
                      <p>Error: {data.cptCodes.error}</p>
                      {data.cptCodes.errorDetails && (
                        <p className="text-xs mt-1">{data.cptCodes.errorDetails}</p>
                      )}
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* USPSTF Tab */}
        <TabsContent value="uspstf" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Health Maintenance Recommendations</CardTitle>
              <p className="text-sm text-muted-foreground">Grade A & B screening services</p>
            </CardHeader>
            <CardContent>
              {data.uspstf?.gradeABServices && data.uspstf.gradeABServices.length > 0 ? (
                <div className="space-y-3">
                  {data.uspstf.gradeABServices.map((service: any, idx: number) => (
                    <Card key={idx} className="border-l-4 border-l-blue-500">
                      <CardContent className="pt-4">
                        <div className="flex items-start justify-between mb-2">
                          <h4 className="font-semibold">{service.service}</h4>
                          <Badge variant={service.grade === 'A' ? 'default' : 'secondary'}>Grade {service.grade}</Badge>
                        </div>
                        {/* Removed eligibilityRationale display per user request */}
                        <div className="grid grid-cols-2 gap-2 text-sm mt-2">
                          <div>
                            <span className="font-medium">Last Done:</span> {service.lastDone}
                          </div>
                          <div>
                            <span className="font-medium">Interval:</span> {service.intervalGuidance}
                          </div>
                        </div>
                        <div className="mt-2 p-2 bg-muted rounded text-sm">
                          <span className="font-medium">Action:</span> {service.action}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground">{data.uspstf?.fallbackMessage || 'No preventive services detected'}</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* MIPS Tab */}
        <TabsContent value="mips" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>MIPS Quality Measures</CardTitle>
              <p className="text-sm text-muted-foreground">Applicable quality measures with documentation macros</p>
            </CardHeader>
            <CardContent>
              {data.mips?.eligibleMeasures && data.mips.eligibleMeasures.length > 0 ? (
                <div className="space-y-3">
                  {data.mips.eligibleMeasures.map((measure: any, idx: number) => (
                    <Card key={idx} className="border-l-4 border-l-purple-500">
                      <CardContent className="pt-4">
                        <div className="flex items-start justify-between mb-2">
                          <h4 className="font-semibold">{measure.measureName}</h4>
                          <Badge variant="outline">{measure.mipsId}</Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mb-3">{measure.eligibilityRationale}</p>
                        <div className="p-3 bg-muted rounded text-sm font-mono">
                          <p className="font-medium mb-1">Macro:</p>
                          <p className="whitespace-pre-wrap">{measure.macro}</p>
                        </div>
                        {measure.exceptionExclusion && (
                          <div className="mt-2 text-sm text-muted-foreground">
                            <span className="font-medium">Exception/Exclusion:</span> {measure.exceptionExclusion}
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground">{data.mips?.fallbackMessage || 'No MIPS measures detected'}</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* CDI Tab */}
        <TabsContent value="cdi" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Clinical Documentation Integrity (CDI)</CardTitle>
              <p className="text-sm text-muted-foreground">
                Documentation quality score: {data.cdi?.overallCDIScore || 'N/A'}/100
              </p>
            </CardHeader>
            <CardContent>
              {data.cdi ? (
                <div className="space-y-4">
                  {/* Summary */}
                  {data.cdi.summaryGuidance && (
                    <Card className="bg-blue-50 dark:bg-blue-950">
                      <CardContent className="pt-4">
                        <p className="text-sm font-medium mb-1">Summary:</p>
                        <p className="text-sm">{data.cdi.summaryGuidance}</p>
                      </CardContent>
                    </Card>
                  )}

                  {/* Specificity Gaps */}
                  {data.cdi.specificityGaps && data.cdi.specificityGaps.length > 0 && (
                    <Accordion type="single" collapsible>
                      <AccordionItem value="gaps">
                        <AccordionTrigger>
                          Specificity Gaps ({data.cdi.specificityGaps.length})
                        </AccordionTrigger>
                        <AccordionContent>
                          <div className="space-y-2">
                            {data.cdi.specificityGaps.map((gap: any, idx: number) => (
                              <Card key={idx} className="border-l-4 border-l-yellow-500">
                                <CardContent className="pt-4">
                                  <div className="flex items-start justify-between mb-2">
                                    <h5 className="font-semibold text-sm">{gap.finding}</h5>
                                    <Badge variant={gap.priority === 'High' ? 'destructive' : gap.priority === 'Medium' ? 'default' : 'outline'}>
                                      {gap.priority}
                                    </Badge>
                                  </div>
                                  <p className="text-sm text-muted-foreground mb-2">
                                    <span className="font-medium">Current:</span> "{gap.currentDocumentation}"
                                  </p>
                                  <p className="text-sm text-green-600 dark:text-green-400 mb-2">
                                    <span className="font-medium">Recommend:</span> "{gap.recommendation}"
                                  </p>
                                  <p className="text-xs text-muted-foreground">{gap.rationale}</p>
                                </CardContent>
                              </Card>
                            ))}
                          </div>
                        </AccordionContent>
                      </AccordionItem>
                    </Accordion>
                  )}

                  {/* Code Linking Opportunities */}
                  {data.cdi.codeLinkingOpportunities && data.cdi.codeLinkingOpportunities.length > 0 && (
                    <Accordion type="single" collapsible>
                      <AccordionItem value="linking">
                        <AccordionTrigger>
                          Code Linking Opportunities ({data.cdi.codeLinkingOpportunities.length})
                        </AccordionTrigger>
                        <AccordionContent>
                          <div className="space-y-2">
                            {data.cdi.codeLinkingOpportunities.map((link: any, idx: number) => (
                              <Card key={idx}>
                                <CardContent className="pt-4">
                                  <h5 className="font-semibold text-sm mb-1">{link.diagnosis}</h5>
                                  <p className="text-sm text-muted-foreground mb-2">{link.relatedFindings}</p>
                                  <p className="text-sm text-blue-600 dark:text-blue-400">{link.suggestion}</p>
                                </CardContent>
                              </Card>
                            ))}
                          </div>
                        </AccordionContent>
                      </AccordionItem>
                    </Accordion>
                  )}

                  {/* Query Recommendations */}
                  {data.cdi.queryRecommendations && data.cdi.queryRecommendations.length > 0 && (
                    <Accordion type="single" collapsible>
                      <AccordionItem value="queries">
                        <AccordionTrigger>
                          Query Recommendations ({data.cdi.queryRecommendations.length})
                        </AccordionTrigger>
                        <AccordionContent>
                          <div className="space-y-2">
                            {data.cdi.queryRecommendations.map((query: any, idx: number) => (
                              <Card key={idx} className="border-l-4 border-l-orange-500">
                                <CardContent className="pt-4">
                                  <p className="text-sm font-semibold mb-1">{query.query}</p>
                                  <p className="text-xs text-muted-foreground">{query.reason}</p>
                                </CardContent>
                              </Card>
                            ))}
                          </div>
                        </AccordionContent>
                      </AccordionItem>
                    </Accordion>
                  )}
                </div>
              ) : (
                <p className="text-muted-foreground">No CDI analysis available</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Audit Tab */}
        <TabsContent value="audit" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Audit-Readiness Checklist</CardTitle>
              <p className="text-sm text-muted-foreground">
                Compliance score: {data.audit?.overallComplianceScore || 'N/A'}/100
              </p>
            </CardHeader>
            <CardContent>
              {data.audit ? (
                <div className="space-y-4">
                  {/* Summary */}
                  {data.audit.auditSummary && (
                    <Card className="bg-muted">
                      <CardContent className="pt-4">
                        <p className="text-sm">{data.audit.auditSummary}</p>
                      </CardContent>
                    </Card>
                  )}

                  {/* Risk Areas */}
                  {data.audit.riskAreas && data.audit.riskAreas.length > 0 && (
                    <div>
                      <h4 className="font-semibold mb-3">Risk Areas:</h4>
                      <div className="space-y-2">
                        {data.audit.riskAreas.map((risk: any, idx: number) => (
                          <Card 
                            key={idx} 
                            className={`border-l-4 ${
                              risk.severity === 'Critical' ? 'border-l-red-500' : 
                              risk.severity === 'High' ? 'border-l-orange-500' : 
                              risk.severity === 'Medium' ? 'border-l-yellow-500' : 
                              'border-l-blue-500'
                            }`}
                          >
                            <CardContent className="pt-4">
                              <div className="flex items-start justify-between mb-2">
                                <h5 className="font-semibold text-sm">{risk.risk}</h5>
                                <Badge 
                                  variant={
                                    risk.severity === 'Critical' ? 'destructive' : 
                                    risk.severity === 'High' ? 'destructive' : 
                                    'default'
                                  }
                                >
                                  {risk.severity}
                                </Badge>
                              </div>
                              <p className="text-sm text-muted-foreground">{risk.recommendation}</p>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Required Elements, Coding Compliance, CMS/CDI Standards in accordions */}
                  <Accordion type="multiple" className="w-full">
                    {data.audit.requiredElements && data.audit.requiredElements.length > 0 && (
                      <AccordionItem value="required">
                        <AccordionTrigger>Required Elements ({data.audit.requiredElements.filter((e: any) => e.present).length}/{data.audit.requiredElements.length})</AccordionTrigger>
                        <AccordionContent>
                          <div className="space-y-1">
                            {data.audit.requiredElements.map((elem: any, idx: number) => (
                              <div key={idx} className="flex items-start gap-2 text-sm">
                                <span className={elem.present ? 'text-green-600' : 'text-red-600'}>
                                  {elem.present ? '✓' : '✗'}
                                </span>
                                <div>
                                  <span className={elem.present ? '' : 'line-through text-muted-foreground'}>{elem.element}</span>
                                  {!elem.present && elem.deficiency && (
                                    <p className="text-xs text-red-600 mt-1">{elem.deficiency}</p>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        </AccordionContent>
                      </AccordionItem>
                    )}

                    {data.audit.codingCompliance && data.audit.codingCompliance.length > 0 && (
                      <AccordionItem value="coding">
                        <AccordionTrigger>Coding Compliance</AccordionTrigger>
                        <AccordionContent>
                          <div className="space-y-2">
                            {data.audit.codingCompliance.map((check: any, idx: number) => (
                              <div key={idx} className="flex items-start gap-2 text-sm">
                                <Badge 
                                  variant={
                                    check.status === 'Pass' ? 'default' : 
                                    check.status === 'Warning' ? 'secondary' : 
                                    'destructive'
                                  }
                                  className="mt-0.5"
                                >
                                  {check.status}
                                </Badge>
                                <div>
                                  <p className="font-medium">{check.check}</p>
                                  <p className="text-muted-foreground">{check.finding}</p>
                                </div>
                              </div>
                            ))}
                          </div>
                        </AccordionContent>
                      </AccordionItem>
                    )}

                    {data.audit.cmsCDICompliance && data.audit.cmsCDICompliance.length > 0 && (
                      <AccordionItem value="cms">
                        <AccordionTrigger>CMS/CDI Compliance</AccordionTrigger>
                        <AccordionContent>
                          <div className="space-y-2">
                            {data.audit.cmsCDICompliance.map((std: any, idx: number) => (
                              <div key={idx} className="flex items-start gap-2 text-sm">
                                <span className={std.compliant ? 'text-green-600' : 'text-red-600'}>
                                  {std.compliant ? '✓' : '✗'}
                                </span>
                                <div>
                                  <p className="font-medium">{std.standard}</p>
                                  <p className="text-muted-foreground">{std.note}</p>
                                </div>
                              </div>
                            ))}
                          </div>
                        </AccordionContent>
                      </AccordionItem>
                    )}
                  </Accordion>
                </div>
              ) : (
                <p className="text-muted-foreground">No audit checklist available</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
