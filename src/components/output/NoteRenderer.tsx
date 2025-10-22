'use client';

import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { EditablePlaceholder } from '@/components/ui/editable-placeholder';
import { CheckCircle2, Circle, Edit3, Copy, Check, X, Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';

interface NoteRendererProps {
  noteText: string;
  onPlaceholderSave?: (path: string[], value: string) => void;
  getSuggestions?: (context: string) => Promise<string[]>;
  isFinalized?: boolean;
}

interface NoteSection {
  id: string;
  title: string;
  content: string;
  level: number; // 1 = ##, 2 = ###, etc.
  hasSubsections: boolean;
}

export function NoteRenderer({ noteText, onPlaceholderSave, getSuggestions, isFinalized = false }: NoteRendererProps) {
  const [editedNote, setEditedNote] = React.useState(noteText);
  const [editingSectionId, setEditingSectionId] = React.useState<string | null>(null);
  const [editingContent, setEditingContent] = React.useState<string>('');
  const [copiedSectionId, setCopiedSectionId] = React.useState<string | null>(null);
  const { toast } = useToast();

  React.useEffect(() => {
    setEditedNote(noteText);
  }, [noteText]);

  const handlePlaceholderChange = (sectionId: string, placeholder: string, value: string) => {
    setEditedNote(prev => {
      const newText = prev.replace(placeholder, value);
      if (onPlaceholderSave) {
        onPlaceholderSave(['note', sectionId], value);
      }
      return newText;
    });
  };

  // Parse note into sections based on markdown headers
  const parseSections = (text: string): NoteSection[] => {
    console.log('🔍 NoteRenderer parseSections called with text length:', text?.length || 0);
    console.log('📝 First 300 chars:', text?.substring(0, 300) || 'EMPTY');
    
    const lines = text.split('\n');
    const sections: NoteSection[] = [];
    let currentSection: NoteSection | null = null;
    let contentBuffer: string[] = [];
    let sectionCounter = 0; // Add counter for unique IDs

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      
      // Check for markdown headers
      const headerMatch = line.match(/^(#{1,4})\s+(.+)$/);
      
      if (headerMatch) {
        console.log('✅ Found markdown header:', headerMatch[0]);
        // Save previous section
        if (currentSection) {
          currentSection.content = contentBuffer.join('\n').trim();
          sections.push(currentSection);
        }
        
        // Start new section
        const level = headerMatch[1].length;
        const title = headerMatch[2];
        // Create unique ID with counter to prevent duplicates
        const baseId = title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
        const id = `${baseId}-${sectionCounter++}`;
        
        currentSection = {
          id,
          title,
          content: '',
          level,
          hasSubsections: false,
        };
        contentBuffer = [];
      } else if (line.match(/^---+$/)) {
        // Separator line - skip
        continue;
      } else {
        // Regular content
        contentBuffer.push(line);
      }
    }
    
    // Save last section
    if (currentSection) {
      currentSection.content = contentBuffer.join('\n').trim();
      sections.push(currentSection);
    }

    console.log(`✅ Parsed ${sections.length} sections from note`);
    
    // FALLBACK: If no sections found, treat entire note as single section
    if (sections.length === 0) {
      console.warn('⚠️ NO SECTIONS FOUND - Creating single section with entire content');
      sections.push({
        id: 'full-note-0',
        title: 'Clinical Note',
        content: text.trim(),
        level: 2,
        hasSubsections: false,
      });
    }

    return sections;
  };

  const renderTextWithPlaceholders = (text: string, sectionId: string) => {
    if (!text) return null;

    // FAILSAFE: Normalize all line ending variations
    const normalizedText = text
      .replace(/\r\n/g, '\n')  // Windows CRLF -> LF
      .replace(/\r/g, '\n')    // Old Mac CR -> LF
      .replace(/\\n/g, '\n');   // Escaped \n -> actual newline
    
    // Process text line by line to handle formatting properly
    const lines = normalizedText.split('\n');
    
    return (
      <div>
        {lines.map((line, lineIdx) => {
          // Skip empty lines
          if (!line.trim()) {
            return <div key={`${sectionId}-empty-${lineIdx}`} className="h-1" />;
          }
          
          // Check if this line starts with bullet/asterisk
          const isBulletLine = line.trim().match(/^[-•*]\s/);
          
          // Split line by placeholders while keeping them
          const parts = line.split(/(\[PLACEHOLDER:?[^\]]*\])/g);
          
          // Render bullet lines with proper formatting
          if (isBulletLine) {
            const cleanLine = line.replace(/^\s*[-•*]\s+/, '');
            const bulletParts = cleanLine.split(/(\[PLACEHOLDER:?[^\]]*\])/g);
            
            return (
              <div key={`${sectionId}-line-${lineIdx}`} className="flex items-start gap-2 ml-4 my-1">
                <Circle className="w-2 h-2 mt-2 fill-current text-primary flex-shrink-0" />
                <div className="flex-1">
                  {bulletParts.map((part, partIdx) => {
                    const placeholderMatch = part.match(/\[PLACEHOLDER:?\s*([^\]]*)\]/);
                    
                    if (placeholderMatch) {
                      const fullPlaceholder = part;
                      const description = placeholderMatch[1] || 'Enter value';
                      
                      if (isFinalized) {
                        return (
                          <span key={`bullet-placeholder-${lineIdx}-${partIdx}`} className="inline border-b border-dashed border-muted-foreground/30 px-1 whitespace-nowrap">
                            _____________
                          </span>
                        );
                      }
                      
                      return (
                        <span key={`bullet-placeholder-${lineIdx}-${partIdx}`} className="inline-block align-baseline">
                          <EditablePlaceholder
                            placeholder={description}
                            onSave={(value) => handlePlaceholderChange(sectionId, fullPlaceholder, value)}
                            getSuggestions={getSuggestions}
                            context={text}
                          />
                        </span>
                      );
                    }
                    
                    // Apply bold formatting to text parts
                    if (!part) return null;
                    return <span key={`bullet-text-${lineIdx}-${partIdx}`}>{formatInlineStyles(part)}</span>;
                  })}
                </div>
              </div>
            );
          }
          
          // Regular lines - render inline with proper wrapping
          return (
            <div key={`${sectionId}-line-${lineIdx}`} className="my-1">
              <div className="inline-flex flex-wrap items-baseline">
                {parts.map((part, partIdx) => {
                  const placeholderMatch = part.match(/\[PLACEHOLDER:?\s*([^\]]*)\]/);
                  
                  if (placeholderMatch) {
                    const fullPlaceholder = part;
                    const description = placeholderMatch[1] || 'Enter value';
                    
                    if (isFinalized) {
                      return (
                        <span key={`placeholder-${lineIdx}-${partIdx}`} className="inline border-b border-dashed border-muted-foreground/30 px-1 whitespace-nowrap">
                          _____________
                        </span>
                      );
                    }
                    
                    return (
                      <span key={`placeholder-${lineIdx}-${partIdx}`} className="inline-block align-baseline">
                        <EditablePlaceholder
                          placeholder={description}
                          onSave={(value) => handlePlaceholderChange(sectionId, fullPlaceholder, value)}
                          getSuggestions={getSuggestions}
                          context={text}
                        />
                      </span>
                    );
                  }
                  
                  // Apply bold formatting to non-placeholder text
                  return part ? <span key={`text-${lineIdx}-${partIdx}`} className="whitespace-pre-wrap">{formatInlineStyles(part)}</span> : null;
                })}
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  const formatTextContent = (text: string) => {
    if (!text) return null;

    // ULTRA-ROBUST: Normalize ALL line ending variations and escaped characters
    let cleanedText = text
      .replace(/\r\n/g, '\n')      // Windows CRLF -> LF
      .replace(/\r/g, '\n')        // Old Mac CR -> LF  
      .replace(/\\n/g, '\n')       // Escaped \n -> actual newline
      .replace(/\\r\\n/g, '\n')    // Escaped \r\n -> newline
      .replace(/\\r/g, '\n')       // Escaped \r -> newline
      .replace(/\n{3,}/g, '\n\n')  // Max 2 consecutive newlines
      .replace(/^\s+$/gm, '')      // Remove whitespace-only lines
      .trim();

    const lines = cleanedText.split('\n');
    
    return lines.map((line, idx) => {
      // Skip completely empty lines
      if (!line || line.trim() === '') {
        return <div key={idx} className="h-2" />; // Small spacer instead of blank line
      }

      // Check for various formatting patterns
      
      // Bullet points with asterisk (including nested bullets)
      if (line.match(/^\s*[-•*]\s+/)) {
        const indent = (line.match(/^\s*/) || [''])[0].length;
        const content = line.replace(/^\s*[-•*]\s+/, '');
        return (
          <div key={idx} className="flex items-start gap-2 my-1" style={{ marginLeft: `${indent * 2 + 16}px` }}>
            <Circle className="w-2 h-2 mt-2 fill-current text-primary flex-shrink-0" />
            <span className="flex-1">{formatInlineStyles(content)}</span>
          </div>
        );
      }
      
      // Numbered lists
      if (line.match(/^\s*\d+[\.)]\s+/)) {
        const indent = (line.match(/^\s*/) || [''])[0].length;
        const content = line.replace(/^\s*\d+[\.)]\s+/, '');
        return (
          <div key={idx} className="flex items-start gap-2 my-1" style={{ marginLeft: `${indent * 2 + 16}px` }}>
            <span className="font-semibold text-primary flex-shrink-0">{line.match(/\d+/)}</span>
            <span className="flex-1">{formatInlineStyles(content)}</span>
          </div>
        );
      }
      
      // Checklist items
      if (line.match(/^\s*\[[x ]\]\s+/)) {
        const isChecked = line.includes('[x]');
        const content = line.replace(/^\s*\[[x ]\]\s+/, '');
        return (
          <div key={idx} className="flex items-start gap-2 ml-4 my-1">
            {isChecked ? (
              <CheckCircle2 className="w-4 h-4 mt-1 text-green-600 flex-shrink-0" />
            ) : (
              <Circle className="w-4 h-4 mt-1 text-gray-400 flex-shrink-0" />
            )}
            <span className={`flex-1 ${isChecked ? 'text-muted-foreground' : ''}`}>
              {formatInlineStyles(content)}
            </span>
          </div>
        );
      }
      
      // Field labels with bold formatting (e.g., "**Name:** value" or "Name: value")
      const labelMatch = line.match(/^\s*\*?\*?([A-Z][A-Za-z\s/]+):\*?\*?\s+(.+)$/);
      if (labelMatch) {
        return (
          <div key={idx} className="my-1.5">
            <span className="font-bold text-primary">{labelMatch[1]}:</span>{' '}
            <span>{formatInlineStyles(labelMatch[2])}</span>
          </div>
        );
      }
      
      // Lines that are entirely bold (headers within content)
      if (line.match(/^\*\*.+\*\*$/)) {
        const headerText = line.replace(/^\*\*|\*\*$/g, '');
        return (
          <div key={idx} className="my-2 font-bold text-base text-foreground">
            {headerText}
          </div>
        );
      }
      
      // Regular paragraphs with inline formatting
      return (
        <p key={idx} className="my-1.5 leading-relaxed">
          {formatInlineStyles(line)}
        </p>
      );
    });
  };

  const formatInlineStyles = (text: string) => {
    if (!text) return null;
    
    // ULTRA-COMPREHENSIVE BOLD TEXT HANDLING WITH ALL FAILSAFES
    // Handles: **word**, ** word **, **multiple words**, **text:**, **Text (with parens)**
    // Handles edge cases: extra spaces, newlines, mixed formatting
    
    const parts: React.ReactNode[] = [];
    let partIndex = 0;
    
    try {
      // FAILSAFE: Clean text first - normalize spaces but preserve structure
      const cleanedText = text
        .replace(/\r\n/g, '\n') // Normalize line endings
        .replace(/\r/g, '\n');   // Handle old Mac line endings
      
      let currentIndex = 0;
      
      // Multiple bold pattern variations to catch EVERYTHING
      // Pattern 1: Standard **text** (greedy to allow spaces)
      // Pattern 2: **text** with possible extra spaces inside
      const boldPatterns = [
        /\*\*\s*([^*\n]+?)\s*\*\*/g,  // Main pattern with optional internal spaces
        /\*\*([^*]+?)\*\*/g,           // Fallback pattern
      ];
      
      let bestMatches: Array<{index: number, length: number, text: string}> = [];
      
      // Try all patterns and merge results
      boldPatterns.forEach(pattern => {
        const regex = new RegExp(pattern.source, 'g');
        let match;
        while ((match = regex.exec(cleanedText)) !== null) {
          const matchText = match[1].trim();
          if (matchText.length > 0) { // Only include non-empty matches
            bestMatches.push({
              index: match.index,
              length: match[0].length,
              text: matchText
            });
          }
        }
      });
      
      // Remove duplicate matches (same start position)
      bestMatches = bestMatches.filter((match, idx, arr) => 
        arr.findIndex(m => m.index === match.index) === idx
      ).sort((a, b) => a.index - b.index);
      
      // Render text with bold segments
      bestMatches.forEach((match, idx) => {
        // Add text before the match
        if (match.index > currentIndex) {
          const beforeText = cleanedText.substring(currentIndex, match.index);
          if (beforeText) {
            parts.push(<span key={`text-${partIndex++}`}>{beforeText}</span>);
          }
        }
        
        // Add the bold text
        parts.push(
          <strong key={`bold-${partIndex++}`} className="font-bold text-foreground">
            {match.text}
          </strong>
        );
        
        currentIndex = match.index + match.length;
      });
      
      // Add remaining text after last match
      if (currentIndex < cleanedText.length) {
        const remainingText = cleanedText.substring(currentIndex);
        if (remainingText) {
          parts.push(<span key={`text-${partIndex++}`}>{remainingText}</span>);
        }
      }
      
      // FAILSAFE: If no bold patterns found, return original text
      if (parts.length === 0) {
        return <span>{cleanedText}</span>;
      }
      
      return <>{parts}</>;
      
    } catch (error) {
      // ULTIMATE FAILSAFE: If anything goes wrong, just return the text
      console.error('Error in formatInlineStyles:', error);
      return <span>{text}</span>;
    }
  };

  const handleSectionEdit = (sectionId: string, content: string) => {
    if (isFinalized) {
      toast({
        variant: "destructive",
        title: "Note is Finalized",
        description: "Cannot edit a finalized note. Unlock it first.",
      });
      return;
    }
    setEditingSectionId(sectionId);
    setEditingContent(content);
  };

  const handleSectionSave = () => {
    if (!editingSectionId) return;
    
    // Find and replace the section content in the edited note
    const sectionToEdit = sections.find(s => s.id === editingSectionId);
    if (sectionToEdit) {
      // Replace the content in the note
      const updatedNote = editedNote.replace(sectionToEdit.content, editingContent);
      setEditedNote(updatedNote);
      
      if (onPlaceholderSave) {
        onPlaceholderSave(['note', editingSectionId], editingContent);
      }
    }
    
    setEditingSectionId(null);
    setEditingContent('');
    toast({
      title: "Section Updated",
      description: "Section content has been updated successfully.",
    });
  };

  const handleSectionCopy = (sectionId: string, content: string, title: string) => {
    navigator.clipboard.writeText(content);
    setCopiedSectionId(sectionId);
    setTimeout(() => setCopiedSectionId(null), 2000);
    toast({
      title: "Copied to Clipboard",
      description: `"${title}" section copied successfully.`,
    });
  };

  const sections = parseSections(editedNote);

  // Group sections by level for proper nesting
  const groupedSections: { main: NoteSection; subs: NoteSection[] }[] = [];
  let currentMain: NoteSection | null = null;
  let currentSubs: NoteSection[] = [];

  sections.forEach(section => {
    if (section.level === 2) { // ## header - main section
      if (currentMain) {
        groupedSections.push({ main: currentMain, subs: currentSubs });
      }
      currentMain = section;
      currentSubs = [];
    } else if (section.level === 3 && currentMain) { // ### header - subsection
      currentSubs.push(section);
    } else {
      // Level 1 or standalone - treat as main
      if (currentMain) {
        groupedSections.push({ main: currentMain, subs: currentSubs });
      }
      currentMain = section;
      currentSubs = [];
    }
  });

  // Don't forget the last group
  if (currentMain) {
    groupedSections.push({ main: currentMain, subs: currentSubs });
  }

  if (!editedNote || groupedSections.length === 0) {
    // If note exists but has no sections, show it as plain text with a warning
    if (editedNote && editedNote.trim().length > 0) {
      return (
        <Card>
          <CardContent className="p-6">
            <div className="mb-4 p-3 bg-yellow-50 dark:bg-yellow-950 border border-yellow-200 dark:border-yellow-800 rounded">
              <p className="text-sm text-yellow-800 dark:text-yellow-200 font-semibold">
                ⚠️ Note is displaying in plain text mode (no markdown headers detected)
              </p>
            </div>
            <div className="whitespace-pre-wrap text-sm">
              {editedNote}
            </div>
          </CardContent>
        </Card>
      );
    }
    
    return (
      <Card>
        <CardContent className="p-6">
          <p className="text-muted-foreground">No note content available</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <Accordion type="multiple" defaultValue={groupedSections.map(g => g.main.id)} className="w-full space-y-2">
        {groupedSections.map(({ main, subs }) => (
          <AccordionItem key={main.id} value={main.id} className="border rounded-lg">
            <div className="relative">
              <AccordionTrigger className="px-6 py-4 hover:bg-accent/50 rounded-t-lg">
                <div className="flex items-center gap-3 flex-1">
                  <div className="w-1 h-6 bg-primary rounded-full" />
                  <span className="text-lg font-semibold flex-1 text-left">{main.title}</span>
                </div>
              </AccordionTrigger>
              
              {/* Section Action Buttons - OUTSIDE trigger to prevent nested buttons */}
              <div className="absolute top-4 right-4 flex items-center gap-2 z-10">
                {!isFinalized && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSectionEdit(main.id, main.content);
                    }}
                    className="h-8 w-8 p-0 hover:bg-primary/10 rounded inline-flex items-center justify-center transition-colors"
                    title="Edit this section"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                )}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleSectionCopy(main.id, main.content, main.title);
                  }}
                  className="h-8 w-8 p-0 hover:bg-primary/10 rounded inline-flex items-center justify-center transition-colors"
                  title="Copy section to clipboard"
                >
                  {copiedSectionId === main.id ? (
                    <Check className="w-4 h-4 text-green-600" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>
            <AccordionContent className="px-6 py-4 bg-card">
              {editingSectionId === main.id ? (
                // Edit mode for main section
                <div className="space-y-3">
                  <Textarea
                    value={editingContent}
                    onChange={(e) => setEditingContent(e.target.value)}
                    className="min-h-[200px] font-mono text-sm"
                    placeholder="Edit section content..."
                  />
                  <div className="flex items-center gap-2">
                    <Button onClick={handleSectionSave} size="sm">
                      <Save className="w-4 h-4 mr-2" />
                      Save Changes
                    </Button>
                    <Button onClick={() => setEditingSectionId(null)} variant="outline" size="sm">
                      <X className="w-4 h-4 mr-2" />
                      Cancel
                    </Button>
                  </div>
                </div>
              ) : subs.length > 0 ? (
                // Has subsections - render them in a nested accordion
                <Accordion type="multiple" defaultValue={subs.map(s => s.id)} className="space-y-2">
                  {subs.map(sub => (
                    <AccordionItem key={sub.id} value={sub.id} className="border-l-2 border-primary/30 pl-4 relative">
                      <AccordionTrigger className="py-2 text-base font-medium hover:text-primary">
                        <span className="flex-1 text-left">{sub.title}</span>
                      </AccordionTrigger>
                      
                      {/* Subsection Action Buttons - OUTSIDE trigger */}
                      <div className="absolute top-2 right-0 flex items-center gap-2 z-10">
                        {!isFinalized && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleSectionEdit(sub.id, sub.content);
                            }}
                            className="h-7 w-7 p-0 hover:bg-primary/10 rounded inline-flex items-center justify-center transition-colors"
                            title="Edit subsection"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleSectionCopy(sub.id, sub.content, sub.title);
                          }}
                          className="h-7 w-7 p-0 hover:bg-primary/10 rounded inline-flex items-center justify-center transition-colors"
                          title="Copy subsection"
                        >
                          {copiedSectionId === sub.id ? (
                            <Check className="w-3.5 h-3.5 text-green-600" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                      <AccordionContent className="pt-2">
                        {editingSectionId === sub.id ? (
                          <div className="space-y-3">
                            <Textarea
                              value={editingContent}
                              onChange={(e) => setEditingContent(e.target.value)}
                              className="min-h-[150px] font-mono text-sm"
                              placeholder="Edit subsection content..."
                            />
                            <div className="flex items-center gap-2">
                              <Button onClick={handleSectionSave} size="sm">
                                <Save className="w-4 h-4 mr-2" />
                                Save
                              </Button>
                              <Button onClick={() => setEditingSectionId(null)} variant="outline" size="sm">
                                <X className="w-4 h-4 mr-2" />
                                Cancel
                              </Button>
                            </div>
                          </div>
                        ) : (
                          <div className="prose prose-sm max-w-none">
                            {renderTextWithPlaceholders(sub.content, sub.id)}
                          </div>
                        )}
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              ) : (
                // No subsections - render main content directly
                <div className="prose prose-sm max-w-none">
                  {renderTextWithPlaceholders(main.content, main.id)}
                </div>
              )}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
}
