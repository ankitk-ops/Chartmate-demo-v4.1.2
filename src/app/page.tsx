'use client';

import { useState } from 'react';
import { generateChartMateProOutput, fetchSuggestions } from '@/app/actions';
import Header from '@/components/layout/Header';
import IntakeForm from '@/components/forms/IntakeForm';
import { ComprehensiveOutput } from '@/components/output/ComprehensiveOutput';
import { GenerationProgress } from '@/components/ui/generation-progress';
import type { IntakeFormValues } from '@/lib/types';
import { useToast } from "@/hooks/use-toast";
import jsPDF from 'jspdf';
import 'jspdf-autotable';

export default function Home() {
  const [comprehensiveData, setComprehensiveData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [currentNoteStyle, setCurrentNoteStyle] = useState<string>('Progress');
  const [showProgress, setShowProgress] = useState(false);
  const [formValues, setFormValues] = useState<IntakeFormValues | null>(null);
  const { toast } = useToast();

  const handleGenerateNote = async (data: IntakeFormValues) => {
    setIsLoading(true);
    setShowProgress(true);
    setComprehensiveData(null);
    setCurrentNoteStyle(data.noteStyle || 'Progress');
    setFormValues(data);
    
    console.log('🚀 Starting note generation with style:', data.noteStyle);
    
    try {
      const result = await generateChartMateProOutput(data);
      
      console.log('✅ Received result from server:', Object.keys(result));
      console.log('📝 Note content check:', {
        soapNote: result.soapNote ? `${result.soapNote.length} chars` : 'MISSING',
        hpNote: result.hpNote ? `${result.hpNote.length} chars` : 'MISSING',
        progressNote: result.progressNote ? `${result.progressNote.length} chars` : 'MISSING',
        dapNote: result.dapNote ? `${result.dapNote.length} chars` : 'MISSING',
        woundCareNote: result.woundCareNote ? `${result.woundCareNote.length} chars` : 'MISSING',
      });
      
      setComprehensiveData(result);
      toast({
        title: "Success!",
        description: "Clinical documentation generated successfully.",
      });
    } catch (error) {
      console.error("❌ Error generating note:", error);
      toast({
        variant: "destructive",
        title: "An error occurred",
        description: "Failed to generate the clinical note. Please try again.",
      });
      setShowProgress(false);
    } finally {
      setIsLoading(false);
    }
  };

  const handleProgressComplete = () => {
    setShowProgress(false);
  };

  const handleGetSuggestions = async (context: string): Promise<string[]> => {
    if (!formValues) return [];
    try {
      const result = await fetchSuggestions(formValues, context);
      return result.suggestions || [];
    } catch (error) {
      console.error("Error fetching suggestions:", error);
      return [];
    }
  };
  const handleDownloadPdf = () => {
    if (!comprehensiveData) return;

    const doc = new jsPDF();
    const margin = 15;
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const maxWidth = pageWidth - (margin * 2);
    let y = margin;

    // Helper to strip placeholders for PDF
    const stripPlaceholders = (text: string) => {
      if (!text) return '';
      // Replace [PLACEHOLDER] or [PLACEHOLDER: description] with underscores for filling
      return text.replace(/\[PLACEHOLDER:?\s*([^\]]*)\]/g, (match, desc) => {
        return desc ? `_____________` : '_____________';
      });
    };

    // Helper to check if new page needed
    const checkNewPage = (neededSpace: number = 20) => {
      if (y > pageHeight - neededSpace - margin) {
        doc.addPage();
        y = margin;
        return true;
      }
      return false;
    };

    // ========== ENHANCED HEADER ==========
    doc.setFillColor(41, 98, 255); // Professional blue
    doc.rect(0, 0, pageWidth, 40, 'F');
    
    // Title with gradient effect simulation
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(22);
    doc.setTextColor(255, 255, 255);
    doc.text('GPT-ChartMate PRO 4.1.1', margin, 18);
    
    // Subtitle with icon simulation
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(12);
    doc.setTextColor(230, 240, 255);
    doc.text('✦ Comprehensive AI-Generated Clinical Documentation', margin, 27);
    
    // Generated date and document ID
    doc.setFontSize(9);
    doc.setTextColor(200, 220, 255);
    const docId = `DOC-${Date.now()}`;
    doc.text(`Generated: ${new Date().toLocaleString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })} | ${docId}`, margin, 35);
    
    y = 50;
    doc.setTextColor(0, 0, 0);

    // ========== ENHANCED SECTION RENDERING ==========
    const addSection = (title: string, content: string, options: {
      isSubsection?: boolean;
      color?: [number, number, number];
      icon?: string;
      boxed?: boolean;
    } = {}) => {
      if (!content || content.trim() === '') return;
      
      checkNewPage(30);

      const { isSubsection = false, color = [41, 98, 255], icon = '', boxed = false } = options;

      if (!isSubsection) {
        // Main section with colored accent bar
        doc.setFillColor(color[0], color[1], color[2]);
        doc.roundedRect(margin - 3, y - 6, 5, 12, 1, 1, 'F');
        
        // Icon if provided
        if (icon) {
          doc.setFontSize(14);
          doc.text(icon, margin + 5, y);
        }
        
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(14);
        doc.setTextColor(color[0], color[1], color[2]);
        doc.text(title, margin + (icon ? 12 : 6), y);
        y += 10;
        
        // Elegant underline
        doc.setDrawColor(color[0], color[1], color[2]);
        doc.setLineWidth(1);
        doc.line(margin, y - 2, pageWidth - margin, y - 2);
        doc.setDrawColor(220, 220, 220);
        doc.setLineWidth(0.3);
        doc.line(margin, y, pageWidth - margin, y);
        y += 8;
      } else {
        // Subsection with subtle styling
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(11);
        doc.setTextColor(60, 60, 60);
        
        if (icon) {
          doc.setFontSize(11);
          doc.text(icon, margin + 5, y);
          doc.text(title, margin + 12, y);
        } else {
          doc.text(title, margin + 5, y);
        }
        y += 7;
      }

      // Content with enhanced formatting
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(0, 0, 0);
      
      // FAILSAFE: Normalize line endings before processing
      let cleanContent = stripPlaceholders(content);
      cleanContent = cleanContent
        .replace(/\r\n/g, '\n')     // Windows CRLF -> LF
        .replace(/\r/g, '\n')       // Old Mac CR -> LF
        .replace(/\\n/g, '\n')      // Escaped \n -> actual newline
        .replace(/\\r\\n/g, '\n')   // Escaped \r\n -> newline
        .replace(/\\r/g, '\n');     // Escaped \r -> newline
      
      // Boxed content if requested
      if (boxed) {
        const startY = y;
        const contentLines = cleanContent.split('\n');
        let tempY = y;
        
        contentLines.forEach((line) => {
          if (!line) {
            tempY += 3;
            return;
          }
          const wrappedLines = doc.splitTextToSize(line, maxWidth - 16);
          tempY += wrappedLines.length * 5;
        });
        
        // Draw box
        doc.setFillColor(248, 250, 252);
        doc.roundedRect(margin + 3, startY - 3, maxWidth - 6, tempY - startY + 6, 2, 2, 'F');
        doc.setDrawColor(210, 220, 230);
        doc.setLineWidth(0.5);
        doc.roundedRect(margin + 3, startY - 3, maxWidth - 6, tempY - startY + 6, 2, 2, 'S');
      }
      
      // Render content lines
      const lines = cleanContent.split('\n');
      lines.forEach((line) => {
        if (!line) {
          y += 3;
          return;
        }
        
        checkNewPage();
        
        // Detect formatting cues
        const isBullet = line.trim().startsWith('•') || line.trim().startsWith('-') || line.trim().startsWith('*');
        const isNumbered = /^\d+[\.)]\s/.test(line.trim());
        const hasBoldText = line.includes('**');
        const isCode = line.includes('ICD') || line.includes('CPT') || line.includes('MIPS');
        
        // COMPREHENSIVE BOLD TEXT HANDLING FOR PDF
        if (hasBoldText) {
          // Process the line to handle **bold** patterns
          let currentX = margin + (boxed ? 8 : 5);
          const baseIndent = isBullet || isNumbered ? 10 : 0;
          currentX += baseIndent;
          
          // Split by **...** patterns
          const parts = line.split(/(\*\*[^*\n]+?\*\*)/g);
          let currentLine = '';
          let isFirstPart = true;
          
          parts.forEach((part) => {
            if (!part) return;
            
            const boldMatch = part.match(/^\*\*([^*\n]+?)\*\*$/);
            
            if (boldMatch) {
              // This is bold text
              if (currentLine) {
                // Print accumulated normal text first
                doc.setFont('helvetica', 'normal');
                doc.text(currentLine, currentX, y);
                currentX += doc.getTextWidth(currentLine);
                currentLine = '';
              }
              
              // Print bold text
              doc.setFont('helvetica', 'bold');
              const boldText = boldMatch[1];
              doc.text(boldText, currentX, y);
              currentX += doc.getTextWidth(boldText);
              doc.setFont('helvetica', 'normal');
            } else {
              // Normal text - accumulate it
              currentLine += part;
            }
          });
          
          // Print any remaining normal text
          if (currentLine) {
            doc.setFont('helvetica', 'normal');
            doc.text(currentLine, currentX, y);
          }
          
          y += 5;
        } else if (isBullet || isNumbered) {
          const indentLevel = (line.match(/^[\s]+/) || [''])[0].length / 2;
          const wrappedLines = doc.splitTextToSize(line.trim(), maxWidth - 15 - (indentLevel * 4));
          wrappedLines.forEach((wLine: string, idx: number) => {
            doc.text(wLine, margin + 10 + (indentLevel * 4), y);
            y += 5;
          });
        } else if (isCode) {
          doc.setFont('courier', 'normal');
          doc.setTextColor(0, 100, 0);
          const wrappedLines = doc.splitTextToSize(line, maxWidth - (boxed ? 16 : 10));
          wrappedLines.forEach((wLine: string) => {
            doc.text(wLine, margin + (boxed ? 8 : 5), y);
            y += 5;
          });
          doc.setFont('helvetica', 'normal');
          doc.setTextColor(0, 0, 0);
        } else {
          const wrappedLines = doc.splitTextToSize(line, maxWidth - (boxed ? 16 : 10));
          wrappedLines.forEach((wLine: string) => {
            doc.text(wLine, margin + (boxed ? 8 : 5), y);
            y += 5;
          });
        }
      });
      
      y += 5;
    };

    // ========== PATIENT INFO BOX ==========
    if (comprehensiveData.soapNote || comprehensiveData.hpNote || comprehensiveData.progressNote || comprehensiveData.dapNote || comprehensiveData.woundCareNote) {
      checkNewPage(30);
      doc.setFillColor(250, 252, 255);
      doc.roundedRect(margin, y, maxWidth, 22, 3, 3, 'F');
      doc.setDrawColor(41, 98, 255);
      doc.setLineWidth(1);
      doc.roundedRect(margin, y, maxWidth, 22, 3, 3, 'S');
      
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(41, 98, 255);
      doc.text('📋 DOCUMENT SUMMARY', margin + 5, y + 7);
      
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(60, 60, 60);
      doc.text(`Note Type: ${currentNoteStyle || 'Clinical Note'}`, margin + 5, y + 14);
      doc.text(`Document ID: ${docId}`, margin + 80, y + 14);
      doc.text(`Status: Finalized`, pageWidth - margin - 40, y + 14);
      
      y += 28;
      doc.setTextColor(0, 0, 0);
    }

    // ========== CLINICAL NOTE ==========
    const noteContent = comprehensiveData.soapNote || 
                       comprehensiveData.hpNote || 
                       comprehensiveData.progressNote || 
                       comprehensiveData.dapNote ||
                       comprehensiveData.woundCareNote || 
                       comprehensiveData.clinicalNote || '';
    
    if (noteContent) {
      // Parse the note content to extract sections and avoid duplication
      const sections = noteContent.split(/(?=^##\s)/m);
      const processedSections = new Set<string>();
      
      sections.forEach((section: string) => {
        const lines = section.trim().split('\n');
        if (lines.length === 0) return;
        
        // Extract section title from markdown header
        const headerMatch = lines[0].match(/^##\s+(.+)$/);
        if (headerMatch) {
          const sectionTitle = headerMatch[1].trim();
          const sectionContent = lines.slice(1).join('\n').trim();
          
          // Prevent duplicate sections
          const normalizedTitle = sectionTitle.toUpperCase().replace(/[^A-Z]/g, '');
          if (processedSections.has(normalizedTitle)) {
            return; // Skip duplicate
          }
          processedSections.add(normalizedTitle);
          
          // Render section with appropriate styling
          if (sectionTitle.match(/HEADER|INTERVAL/i)) {
            addSection(sectionTitle, sectionContent, {
              color: [100, 100, 100],
              isSubsection: true
            });
          } else if (sectionTitle.match(/SUBJECTIVE|OBJECTIVE|ASSESSMENT|PLAN|DATA/i)) {
            addSection(sectionTitle, sectionContent, {
              color: [70, 130, 180],
              isSubsection: false
            });
          } else {
            addSection(sectionTitle, sectionContent, {
              color: [41, 98, 255],
              isSubsection: false
            });
          }
        } else if (section.trim()) {
          // Content without header - add as generic section
          addSection('Clinical Content', section.trim(), {
            color: [41, 98, 255],
            isSubsection: false
          });
        }
      });
    }

    // ========== ICD-10 CODES WITH CLINICAL JUSTIFICATION MACROS ==========
    if (comprehensiveData.icdCodes?.icdCodeSuggestions && comprehensiveData.icdCodes.icdCodeSuggestions.length > 0) {
      checkNewPage(50);
      addSection('ICD-10 CODE RECOMMENDATIONS', '', {
        color: [0, 150, 136],
        icon: '💊'
      });
      
      comprehensiveData.icdCodes.icdCodeSuggestions.forEach((item: any, index: number) => {
        checkNewPage(35);
        
        // Diagnosis header box
        doc.setFillColor(232, 245, 233);
        doc.roundedRect(margin + 5, y - 5, maxWidth - 10, 14, 2, 2, 'F');
        doc.setDrawColor(0, 150, 136);
        doc.setLineWidth(0.8);
        doc.roundedRect(margin + 5, y - 5, maxWidth - 10, 14, 2, 2, 'S');
        
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(11);
        doc.setTextColor(0, 100, 80);
        doc.text(`Dx #${item.diagnosisNumber}`, margin + 8, y + 1);
        
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(10);
        doc.setTextColor(40, 40, 40);
        const diagText = doc.splitTextToSize(item.diagnosisText, maxWidth - 40);
        doc.text(diagText[0], margin + 28, y + 1);
        y += 11;
        
        // Primary code badge
        doc.setFillColor(0, 150, 136);
        doc.roundedRect(margin + 10, y, 40, 8, 2, 2, 'F');
        doc.setFont('courier', 'bold');
        doc.setFontSize(9);
        doc.setTextColor(255, 255, 255);
        doc.text(item.primaryCode, margin + 13, y + 5);
        
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9);
        doc.setTextColor(0, 150, 136);
        doc.text('Primary ICD-10 Code', margin + 53, y + 5);
        y += 14;
        
        doc.setTextColor(0, 0, 0);
        
        // ★ CLINICAL JUSTIFICATION MACRO ★
        if (item.clinicalJustification) {
          checkNewPage(30);
          
          // Macro box with distinctive styling
          doc.setFillColor(245, 250, 255);
          const macroLines = doc.splitTextToSize(item.clinicalJustification, maxWidth - 24);
          const macroHeight = macroLines.length * 5 + 14;
          
          doc.roundedRect(margin + 8, y - 3, maxWidth - 16, macroHeight, 2, 2, 'F');
          doc.setDrawColor(100, 150, 200);
          doc.setLineWidth(1);
          doc.roundedRect(margin + 8, y - 3, maxWidth - 16, macroHeight, 2, 2, 'S');
          
          // Macro header
          doc.setFont('helvetica', 'bold');
          doc.setFontSize(9);
          doc.setTextColor(41, 98, 255);
          doc.text('CLINICAL DOCUMENTATION MACRO', margin + 12, y + 2);
          y += 8;
          
          // Macro content with monospace font
          doc.setFont('courier', 'normal');
          doc.setFontSize(8);
          doc.setTextColor(30, 30, 30);
          
          macroLines.forEach((line: string) => {
            checkNewPage();
            doc.text(line, margin + 12, y);
            y += 5;
          });
          
          y += 5;
          doc.setFont('helvetica', 'normal');
          doc.setTextColor(0, 0, 0);
        }
        
        // Companion codes with clinical evidence
        if (item.companionCodes && item.companionCodes.length > 0) {
          checkNewPage(20);
          doc.setFont('helvetica', 'bold');
          doc.setFontSize(9);
          doc.setTextColor(80, 80, 80);
          doc.text('Companion Codes:', margin + 10, y);
          y += 6;
          
          item.companionCodes.forEach((companion: any) => {
            checkNewPage(15);
            
            // Code badge
            doc.setFillColor(230, 230, 230);
            doc.roundedRect(margin + 13, y - 4, 25, 7, 1, 1, 'F');
            doc.setFont('courier', 'bold');
            doc.setFontSize(8);
            doc.setTextColor(50, 50, 50);
            doc.text(companion.code, margin + 15, y);
            
            // Reason
            doc.setFont('helvetica', 'normal');
            doc.setFontSize(9);
            doc.setTextColor(60, 60, 60);
            const reasonLines = doc.splitTextToSize(companion.reason, maxWidth - 55);
            reasonLines.forEach((rLine: string, idx: number) => {
              doc.text(rLine, margin + 42, y + (idx * 5));
            });
            y += Math.max(7, reasonLines.length * 5);
            
            // Clinical evidence
            if (companion.clinicalEvidence) {
              doc.setFont('helvetica', 'italic');
              doc.setFontSize(8);
              doc.setTextColor(100, 100, 100);
              const evidenceLines = doc.splitTextToSize(`Evidence: ${companion.clinicalEvidence}`, maxWidth - 20);
              evidenceLines.forEach((eLine: string) => {
                checkNewPage();
                doc.text(eLine, margin + 15, y);
                y += 4;
              });
              y += 2;
            }
          });
          y += 3;
        }
        
        // Staging/laterality note
        if (item.stagingLateralityNote) {
          checkNewPage(12);
          doc.setFillColor(255, 248, 220);
          const noteLines = doc.splitTextToSize(item.stagingLateralityNote, maxWidth - 20);
          doc.roundedRect(margin + 10, y - 2, maxWidth - 20, noteLines.length * 4 + 6, 2, 2, 'F');
          
          doc.setFont('helvetica', 'italic');
          doc.setFontSize(8);
          doc.setTextColor(150, 100, 0);
          noteLines.forEach((nLine: string) => {
            doc.text(nLine, margin + 13, y);
            y += 4;
          });
          y += 6;
        }
        
        y += 5;
        doc.setTextColor(0, 0, 0);
      });
      
      // General guidance footer
      if (comprehensiveData.icdCodes.generalGuidance) {
        checkNewPage(20);
        doc.setFillColor(250, 250, 250);
        const guidanceLines = doc.splitTextToSize(comprehensiveData.icdCodes.generalGuidance, maxWidth - 14);
        doc.roundedRect(margin + 5, y - 2, maxWidth - 10, guidanceLines.length * 4 + 8, 2, 2, 'F');
        
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(9);
        doc.setTextColor(100, 100, 100);
        doc.text('General Coding Guidance:', margin + 8, y + 2);
        y += 6;
        
        doc.setFont('helvetica', 'italic');
        doc.setFontSize(8);
        guidanceLines.forEach((gLine: string) => {
          doc.text(gLine, margin + 8, y);
          y += 4;
        });
        y += 8;
        doc.setTextColor(0, 0, 0);
      }
    }

    // ========== CPT/E&M CODES WITH BILLING DOCUMENTATION MACROS ==========
    if (comprehensiveData.cptCodes?.primaryEM) {
      checkNewPage(50);
      addSection('CPT/E&M CODE RECOMMENDATIONS', '', {
        color: [76, 175, 80],
        icon: '💰'
      });
      
      // Primary E&M code header
      doc.setFillColor(232, 245, 233);
      doc.roundedRect(margin + 5, y - 5, maxWidth - 10, 16, 3, 3, 'F');
      doc.setDrawColor(76, 175, 80);
      doc.setLineWidth(1);
      doc.roundedRect(margin + 5, y - 5, maxWidth - 10, 16, 3, 3, 'S');
      
      // CPT code badge
      doc.setFillColor(76, 175, 80);
      doc.roundedRect(margin + 10, y - 2, 35, 10, 2, 2, 'F');
      doc.setFont('courier', 'bold');
      doc.setFontSize(12);
      doc.setTextColor(255, 255, 255);
      doc.text(comprehensiveData.cptCodes.primaryEM.code, margin + 13, y + 5);
      
      // Description and basis
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(50, 50, 50);
      const descLines = doc.splitTextToSize(comprehensiveData.cptCodes.primaryEM.description, maxWidth - 60);
      doc.text(descLines[0], margin + 50, y + 2);
      
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(76, 175, 80);
      doc.text(`Basis: ${comprehensiveData.cptCodes.primaryEM.basis}`, margin + 50, y + 8);
      y += 18;
      
      doc.setTextColor(0, 0, 0);
      
      // MDM level if present
      if (comprehensiveData.cptCodes.primaryEM.mdmLevel) {
        checkNewPage(12);
        doc.setFillColor(255, 248, 225);
        doc.roundedRect(margin + 10, y - 2, maxWidth - 20, 10, 2, 2, 'F');
        
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(9);
        doc.setTextColor(180, 100, 0);
        doc.text(`MDM Complexity Level: ${comprehensiveData.cptCodes.primaryEM.mdmLevel}`, margin + 13, y + 3);
        
        if (comprehensiveData.cptCodes.primaryEM.mdmJustification) {
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(8);
          const mdmLines = doc.splitTextToSize(comprehensiveData.cptCodes.primaryEM.mdmJustification, maxWidth - 26);
          y += 6;
          mdmLines.forEach((mdmLine: string) => {
            checkNewPage();
            doc.text(mdmLine, margin + 13, y);
            y += 4;
          });
        }
        y += 8;
        doc.setTextColor(0, 0, 0);
      }
      
      // ★ BILLING DOCUMENTATION MACRO ★
      if (comprehensiveData.cptCodes.primaryEM.billingDocumentation) {
        checkNewPage(40);
        
        // Macro box with professional styling
        doc.setFillColor(250, 255, 250);
        const billingLines = doc.splitTextToSize(comprehensiveData.cptCodes.primaryEM.billingDocumentation, maxWidth - 24);
        const billingHeight = billingLines.length * 5 + 14;
        
        doc.roundedRect(margin + 8, y - 3, maxWidth - 16, billingHeight, 2, 2, 'F');
        doc.setDrawColor(76, 175, 80);
        doc.setLineWidth(0.8);
        doc.roundedRect(margin + 8, y - 3, maxWidth - 16, billingHeight, 2, 2, 'S');
        
        // Macro header
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(9);
        doc.setTextColor(76, 175, 80);
        doc.text('BILLING DOCUMENTATION MACRO', margin + 12, y + 2);
        y += 8;
        
        // Macro content with monospace font for audit readability
        doc.setFont('courier', 'normal');
        doc.setFontSize(8);
        doc.setTextColor(30, 30, 30);
        
        billingLines.forEach((line: string) => {
          checkNewPage();
          doc.text(line, margin + 12, y);
          y += 5;
        });
        
        y += 5;
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(0, 0, 0);
      }
      
      // Time documentation if present
      if (comprehensiveData.cptCodes.primaryEM.timeMinutes) {
        checkNewPage(15);
        doc.setFillColor(240, 245, 255);
        doc.roundedRect(margin + 10, y - 2, maxWidth - 20, 12, 2, 2, 'F');
        
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(9);
        doc.setTextColor(41, 98, 255);
        doc.text(`⏱ Total Time: ${comprehensiveData.cptCodes.primaryEM.timeMinutes} minutes`, margin + 13, y + 3);
        
        if (comprehensiveData.cptCodes.primaryEM.timeJustification) {
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(8);
          doc.setTextColor(60, 60, 60);
          const timeLines = doc.splitTextToSize(comprehensiveData.cptCodes.primaryEM.timeJustification, maxWidth - 26);
          y += 6;
          timeLines.forEach((timeLine: string) => {
            checkNewPage();
            doc.text(timeLine, margin + 13, y);
            y += 4;
          });
        }
        y += 8;
        doc.setTextColor(0, 0, 0);
      }
      
      // Alternative consideration
      if (comprehensiveData.cptCodes.alternativeConsideration) {
        checkNewPage(15);
        doc.setFillColor(245, 250, 255);
        doc.roundedRect(margin + 10, y - 2, maxWidth - 20, 14, 2, 2, 'F');
        
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(9);
        doc.setTextColor(70, 130, 180);
        doc.text(`Alternative Option: ${comprehensiveData.cptCodes.alternativeConsideration.code}`, margin + 13, y + 3);
        
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        doc.setTextColor(80, 80, 80);
        const altLines = doc.splitTextToSize(comprehensiveData.cptCodes.alternativeConsideration.reason, maxWidth - 26);
        y += 7;
        altLines.forEach((altLine: string) => {
          doc.text(altLine, margin + 13, y);
          y += 4;
        });
        y += 8;
        doc.setTextColor(0, 0, 0);
      }
      
      // Add-on codes with clinical evidence
      if (comprehensiveData.cptCodes.addOnCodes && comprehensiveData.cptCodes.addOnCodes.length > 0) {
        checkNewPage(25);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10);
        doc.setTextColor(100, 100, 100);
        doc.text('Add-On Services:', margin + 8, y);
        y += 7;
        
        comprehensiveData.cptCodes.addOnCodes.forEach((addon: any) => {
          checkNewPage(18);
          
          // Add-on code box
          doc.setFillColor(248, 248, 248);
          const addonBoxHeight = addon.clinicalEvidence ? 20 : 12;
          doc.roundedRect(margin + 10, y - 3, maxWidth - 20, addonBoxHeight, 2, 2, 'F');
          
          // Code badge
          doc.setFillColor(150, 150, 150);
          doc.roundedRect(margin + 13, y, 22, 7, 1, 1, 'F');
          doc.setFont('courier', 'bold');
          doc.setFontSize(8);
          doc.setTextColor(255, 255, 255);
          doc.text(addon.code, margin + 15, y + 4);
          
          // Description
          doc.setFont('helvetica', 'bold');
          doc.setFontSize(9);
          doc.setTextColor(70, 70, 70);
          const addonDesc = doc.splitTextToSize(addon.description, maxWidth - 50);
          doc.text(addonDesc[0], margin + 38, y + 4);
          y += 8;
          
          // Rationale
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(8);
          doc.setTextColor(100, 100, 100);
          const ratLines = doc.splitTextToSize(addon.rationale, maxWidth - 30);
          ratLines.forEach((ratLine: string) => {
            doc.text(ratLine, margin + 15, y);
            y += 4;
          });
          
          // Clinical evidence
          if (addon.clinicalEvidence) {
            y += 2;
            doc.setFont('helvetica', 'italic');
            doc.setFontSize(7);
            doc.setTextColor(120, 120, 120);
            const evidLines = doc.splitTextToSize(`Evidence: ${addon.clinicalEvidence}`, maxWidth - 30);
            evidLines.forEach((evidLine: string) => {
              doc.text(evidLine, margin + 15, y);
              y += 4;
            });
          }
          
          y += 6;
        });
        
        doc.setTextColor(0, 0, 0);
      }
      
      // Modifiers
      if (comprehensiveData.cptCodes.modifiers && comprehensiveData.cptCodes.modifiers.length > 0) {
        checkNewPage(20);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10);
        doc.setTextColor(100, 100, 100);
        doc.text('Modifiers:', margin + 8, y);
        y += 7;
        
        comprehensiveData.cptCodes.modifiers.forEach((mod: any) => {
          checkNewPage(10);
          doc.setFont('courier', 'bold');
          doc.setFontSize(9);
          doc.setTextColor(150, 50, 50);
          doc.text(`${mod.modifier}`, margin + 13, y);
          
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(8);
          doc.setTextColor(80, 80, 80);
          const modLines = doc.splitTextToSize(mod.justification, maxWidth - 40);
          modLines.forEach((modLine: string, idx: number) => {
            doc.text(modLine, margin + 30, y + (idx * 4));
          });
          y += Math.max(5, modLines.length * 4 + 2);
        });
        y += 5;
        doc.setTextColor(0, 0, 0);
      }
      
      // Place of Service
      if (comprehensiveData.cptCodes.posCode) {
        checkNewPage(12);
        doc.setFillColor(250, 250, 250);
        doc.roundedRect(margin + 10, y - 2, maxWidth - 20, 10, 2, 2, 'F');
        
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(9);
        doc.setTextColor(100, 100, 100);
        doc.text(`Place of Service: ${comprehensiveData.cptCodes.posCode}`, margin + 13, y + 3);
        
        if (comprehensiveData.cptCodes.generalGuidance) {
          y += 7;
          doc.setFont('helvetica', 'italic');
          doc.setFontSize(8);
          const guidanceLines = doc.splitTextToSize(comprehensiveData.cptCodes.generalGuidance, maxWidth - 26);
          guidanceLines.forEach((gLine: string) => {
            checkNewPage();
            doc.text(gLine, margin + 13, y);
            y += 4;
          });
        }
        y += 10;
        doc.setTextColor(0, 0, 0);
      }
    }

    // ========== USPSTF PREVENTIVE CARE ==========
    if (comprehensiveData.uspstf?.gradeABServices && comprehensiveData.uspstf.gradeABServices.length > 0) {
      checkNewPage(45);
      addSection('USPSTF PREVENTIVE CARE RECOMMENDATIONS', '', {
        color: [156, 39, 176],
        icon: '🏥'
      });
      
      comprehensiveData.uspstf.gradeABServices.forEach((service: any) => {
        checkNewPage(25);
        
        // Service header
        doc.setFillColor(243, 229, 245);
        doc.roundedRect(margin + 8, y - 4, maxWidth - 16, 12, 2, 2, 'F');
        
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10);
        doc.setTextColor(123, 31, 162);
        doc.text(service.service || 'Preventive Service', margin + 11, y + 2);
        
        // Grade badge
        doc.setFillColor(156, 39, 176);
        doc.circle(pageWidth - margin - 15, y + 1, 5, 'F');
        doc.setFont('courier', 'bold');
        doc.setFontSize(9);
        doc.setTextColor(255, 255, 255);
        doc.text(service.grade || 'A', pageWidth - margin - 17, y + 3);
        y += 14;
        
        doc.setTextColor(0, 0, 0);
        
        // Service details
        const detailsArray = [
          { label: 'Eligibility:', value: service.eligibilityRationale || 'Based on age and risk factors' },
          { label: 'Last Done:', value: service.lastDone || 'Not documented' },
          { label: 'Interval:', value: service.intervalGuidance || 'Per USPSTF guidelines' },
          { label: 'Action:', value: service.action || 'Discuss with patient' }
        ];
        
        detailsArray.forEach(detail => {
          checkNewPage(8);
          doc.setFont('helvetica', 'bold');
          doc.setFontSize(8);
          doc.setTextColor(100, 100, 100);
          doc.text(detail.label, margin + 11, y);
          
          doc.setFont('helvetica', 'normal');
          doc.setTextColor(50, 50, 50);
          const valueLines = doc.splitTextToSize(detail.value, maxWidth - 50);
          valueLines.forEach((vLine: string, idx: number) => {
            doc.text(vLine, margin + 35, y + (idx * 4));
          });
          y += Math.max(5, valueLines.length * 4 + 1);
        });
        
        y += 6;
        doc.setTextColor(0, 0, 0);
      });
      
      y += 5;
    }

    // ========== MIPS QUALITY MEASURES ==========
    if (comprehensiveData.mips?.eligibleMeasures && comprehensiveData.mips.eligibleMeasures.length > 0) {
      checkNewPage(45);
      addSection('MIPS QUALITY MEASURES', '', {
        color: [255, 152, 0],
        icon: '📊'
      });
      
      comprehensiveData.mips.eligibleMeasures.forEach((measure: any) => {
        checkNewPage(30);
        
        // Measure header
        doc.setFillColor(255, 243, 224);
        doc.roundedRect(margin + 8, y - 4, maxWidth - 16, 12, 2, 2, 'F');
        doc.setDrawColor(255, 152, 0);
        doc.setLineWidth(0.5);
        doc.roundedRect(margin + 8, y - 4, maxWidth - 16, 12, 2, 2, 'S');
        
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10);
        doc.setTextColor(230, 81, 0);
        const measureTitle = `MIPS #${measure.mipsId || ''}: ${measure.measureName || 'Quality Measure'}`;
        doc.text(measureTitle, margin + 11, y + 2);
        y += 14;
        
        doc.setTextColor(0, 0, 0);
        
        // Eligibility
        if (measure.denominator) {
          doc.setFont('helvetica', 'bold');
          doc.setFontSize(8);
          doc.setTextColor(100, 100, 100);
          doc.text('Denominator:', margin + 11, y);
          doc.setFont('helvetica', 'normal');
          doc.setTextColor(50, 50, 50);
          doc.text(measure.denominator, margin + 35, y);
          y += 5;
        }
        
        // Documentation macro box
        if (measure.macro) {
          checkNewPage(20);
          
          doc.setFillColor(255, 253, 245);
          const macroLines = doc.splitTextToSize(measure.macro, maxWidth - 28);
          const macroBoxHeight = macroLines.length * 5 + 12;
          
          doc.roundedRect(margin + 11, y - 2, maxWidth - 22, macroBoxHeight, 2, 2, 'F');
          doc.setDrawColor(255, 183, 77);
          doc.setLineWidth(1);
          doc.roundedRect(margin + 11, y - 2, maxWidth - 22, macroBoxHeight, 2, 2, 'S');
          
          // Macro header
          doc.setFont('helvetica', 'bold');
          doc.setFontSize(8);
          doc.setTextColor(255, 152, 0);
          doc.text('DOCUMENTATION MACRO', margin + 14, y + 3);
          y += 8;
          
          // Macro content
          doc.setFont('courier', 'normal');
          doc.setFontSize(8);
          doc.setTextColor(40, 40, 40);
          macroLines.forEach((mLine: string) => {
            checkNewPage();
            doc.text(mLine, margin + 14, y);
            y += 5;
          });
          y += 5;
          
          doc.setFont('helvetica', 'normal');
          doc.setTextColor(0, 0, 0);
        }
        
        // Exception/Exclusion
        if (measure.exceptionExclusion) {
          checkNewPage(10);
          doc.setFillColor(255, 245, 230);
          const excLines = doc.splitTextToSize(measure.exceptionExclusion, maxWidth - 28);
          doc.roundedRect(margin + 11, y - 1, maxWidth - 22, excLines.length * 4 + 6, 2, 2, 'F');
          
          doc.setFont('helvetica', 'italic');
          doc.setFontSize(7);
          doc.setTextColor(150, 100, 50);
          doc.text('Exception/Exclusion:', margin + 14, y + 2);
          y += 5;
          excLines.forEach((exLine: string) => {
            doc.text(exLine, margin + 14, y);
            y += 4;
          });
          y += 4;
        }
        
        y += 8;
        doc.setTextColor(0, 0, 0);
      });
    }

    // ========== CDI RECOMMENDATIONS ==========
    if (comprehensiveData.cdi?.summaryGuidance) {
      checkNewPage(30);
      addSection('CDI RECOMMENDATIONS', comprehensiveData.cdi.summaryGuidance, {
        color: [233, 30, 99],
        icon: '✓',
        boxed: true
      });
    }

    // ========== AUDIT CHECKLIST ==========
    if (comprehensiveData.audit?.overallScore) {
      checkNewPage(25);
      addSection('AUDIT CHECKLIST', '', {
        color: [63, 81, 181],
        icon: '✓'
      });
      
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.setTextColor(63, 81, 181);
      doc.text(`Overall Score: ${comprehensiveData.audit.overallScore}/100`, margin + 10, y);
      y += 8;
      
      if (comprehensiveData.audit.recommendations) {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9);
        doc.setTextColor(80, 80, 80);
        const recLines = doc.splitTextToSize(comprehensiveData.audit.recommendations, maxWidth - 15);
        recLines.forEach((rLine: string) => {
          checkNewPage();
          doc.text(rLine, margin + 12, y);
          y += 5;
        });
      }
      y += 8;
      doc.setTextColor(0, 0, 0);
    }

    // ========== PROFESSIONAL FOOTER ON ALL PAGES ==========
    const totalPages = doc.getNumberOfPages();
    for (let i = 1; i <= totalPages; i++) {
      doc.setPage(i);
      
      // Footer separator line
      doc.setDrawColor(200, 200, 200);
      doc.setLineWidth(0.5);
      doc.line(margin, pageHeight - 18, pageWidth - margin, pageHeight - 18);
      
      // Footer content
      doc.setFontSize(7);
      doc.setTextColor(120, 120, 120);
      doc.setFont('helvetica', 'normal');
      doc.text('GPT-ChartMate PRO 4.1.1', margin, pageHeight - 12);
      doc.text('Confidential Medical Document', margin, pageHeight - 8);
      
      // Page number
      doc.setFont('helvetica', 'bold');
      doc.text(`Page ${i} of ${totalPages}`, pageWidth / 2, pageHeight - 10, { align: 'center' });
      
      // Generated date
      doc.setFont('helvetica', 'normal');
      doc.text(new Date().toLocaleDateString(), pageWidth - margin - 30, pageHeight - 10);
    }

    // ========== SAVE PDF ==========
    const fileName = `ChartMate-PRO-${currentNoteStyle || 'Clinical'}-${Date.now()}.pdf`;
    doc.save(fileName);
    
    console.log(`✅ PDF Generated: ${fileName} with ${totalPages} pages`);
  };

  return (
    <>
      <Header />
      <main className="flex-1 w-full max-w-screen-2xl mx-auto p-4 md:p-6 lg:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          <div className="lg:sticky lg:top-8">
            <IntakeForm onSubmit={handleGenerateNote} isLoading={isLoading} />
          </div>
          <div>
            {showProgress && isLoading ? (
              <GenerationProgress 
                noteStyle={currentNoteStyle}
                onComplete={handleProgressComplete}
              />
            ) : (
              <ComprehensiveOutput 
                data={comprehensiveData}
                onDownload={handleDownloadPdf}
                getSuggestions={handleGetSuggestions}
              />
            )}
          </div>
        </div>
      </main>
    </>
  );
}
