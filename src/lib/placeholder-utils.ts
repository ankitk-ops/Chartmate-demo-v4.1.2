/**
 * @fileOverview Placeholder Utility Functions
 * @description Utilities for managing clinical note placeholders including
 * detection, counting, filling, and finalization cleanup
 */

/**
 * Detects if a string contains unfilled placeholders
 */
export function hasPlaceholders(text: string): boolean {
  return /\[PLACEHOLDER:?[^\]]*\]/i.test(text);
}

/**
 * Counts total placeholders in text
 */
export function countPlaceholders(text: string): number {
  const matches = text.match(/\[PLACEHOLDER:?[^\]]*\]/gi);
  return matches ? matches.length : 0;
}

/**
 * Counts filled (replaced) placeholders by comparing original and edited text
 */
export function countFilledPlaceholders(originalText: string, editedText: string): number {
  const originalCount = countPlaceholders(originalText);
  const currentCount = countPlaceholders(editedText);
  return originalCount - currentCount;
}

/**
 * Gets placeholder statistics
 */
export function getPlaceholderStats(text: string): {
  total: number;
  remaining: number;
  filled: number;
  percentComplete: number;
} {
  const total = countPlaceholders(text);
  // Estimate filled by looking for common completion patterns
  // This is approximate since we don't have original text
  const remaining = total;
  const filled = 0; // Would need original to calculate
  const percentComplete = total > 0 ? Math.round((filled / total) * 100) : 100;
  
  return { total, remaining, filled, percentComplete };
}

/**
 * Removes unfilled placeholders and replaces with professional blanks
 */
export function stripUnfilledPlaceholders(text: string): string {
  // Replace unfilled placeholders with underscores for print
  return text.replace(/\[PLACEHOLDER:?[^\]]*\]/gi, '_____________');
}

/**
 * Removes entire lines that contain only unfilled placeholders
 */
export function removeEmptyPlaceholderLines(text: string): string {
  const lines = text.split('\n');
  const filtered = lines.filter(line => {
    // Keep the line if it has content other than placeholders
    const withoutPlaceholders = line.replace(/\[PLACEHOLDER:?[^\]]*\]/gi, '').trim();
    const withoutBullets = withoutPlaceholders.replace(/^[-*•]\s*/, '').trim();
    const withoutLabels = withoutBullets.replace(/^\*\*[^*]+\*\*:?\s*/, '').trim();
    
    // Keep line if it has substantial content after removing placeholders
    return withoutLabels.length > 0;
  });
  
  return filtered.join('\n');
}

/**
 * Removes empty sections (sections with only unfilled placeholders)
 */
export function removeEmptySections(markdown: string): string {
  // Split by headers
  const sections = markdown.split(/^(#{1,6}\s+.+)$/gm);
  const cleaned: string[] = [];
  
  for (let i = 0; i < sections.length; i++) {
    if (sections[i].match(/^#{1,6}\s+/)) {
      // This is a header
      const header = sections[i];
      const content = sections[i + 1] || '';
      
      // Check if content has any real data (not just placeholders)
      const withoutPlaceholders = content.replace(/\[PLACEHOLDER:?[^\]]*\]/gi, '');
      const hasContent = withoutPlaceholders.trim().length > 20; // At least some text
      
      if (hasContent) {
        cleaned.push(header);
        if (content) cleaned.push(content);
      }
      i++; // Skip next since we processed it
    } else if (i === 0) {
      // Content before first header
      cleaned.push(sections[i]);
    }
  }
  
  return cleaned.join('');
}

/**
 * Comprehensive finalization: removes empty sections and strips placeholders
 * ENHANCED with strict empty bracket removal and NOT DOCUMENTED cleanup
 */
export function finalizeNote(markdown: string): string {
  let finalized = markdown;
  
  // Step 1: Remove lines with empty brackets [] or minimal content
  finalized = finalized.split('\n').filter(line => {
    // Remove lines that are ONLY brackets
    if (line.trim().match(/^[-*•]\s*\*\*[^*]+\*\*:?\s*\[\s*\]$/)) return false;
    if (line.trim().match(/^\[\s*\]$/)) return false;
    
    // Remove lines with "NOT DOCUMENTED", "Not documented", "PLACEHOLDER"
    if (line.match(/\[?\s*(NOT\s+DOCUMENTED|Not\s+documented|PLACEHOLDER|To\s+be\s+obtained|Value\s+if\s+available)\s*\]?/i)) return false;
    
    // Remove lines that are just labels with empty content
    if (line.trim().match(/^[-*•]\s*\*\*[^*]+\*\*:?\s*$/)) return false;
    
    return true;
  }).join('\n');
  
  // Step 2: Remove empty placeholder patterns more aggressively
  finalized = finalized.replace(/\[\s*\]/g, ''); // Empty brackets
  finalized = finalized.replace(/\[PLACEHOLDER:?[^\]]*\]/gi, ''); // Any PLACEHOLDER text
  finalized = finalized.replace(/\[NOT\s+DOCUMENTED\]/gi, ''); // NOT DOCUMENTED
  finalized = finalized.replace(/\[To\s+be\s+obtained\]/gi, ''); // To be obtained
  finalized = finalized.replace(/\[Value\s+if\s+available\]/gi, ''); // Value if available
  finalized = finalized.replace(/\[Not\s+documented\]/gi, ''); // Not documented (lowercase)
  
  // Step 3: Remove lines that are now empty after bracket removal
  finalized = removeEmptyPlaceholderLines(finalized);
  
  // Step 4: Remove empty sections
  finalized = removeEmptySections(finalized);
  
  // Step 5: Clean up excessive blank lines (more than 2 consecutive)
  finalized = finalized.replace(/\n{3,}/g, '\n\n');
  
  // Step 6: Trim trailing whitespace from each line
  finalized = finalized.split('\n').map(line => line.trimEnd()).join('\n');
  
  return finalized.trim();
}

/**
 * Extract placeholder description from placeholder string
 */
export function getPlaceholderDescription(placeholder: string): string {
  const match = placeholder.match(/\[PLACEHOLDER:?\s*([^\]]*)\]/i);
  return match ? match[1].trim() : 'Enter value';
}

/**
 * Check if a section is empty (only placeholders, no real content)
 */
export function isSectionEmpty(sectionContent: string): boolean {
  const withoutPlaceholders = sectionContent.replace(/\[PLACEHOLDER:?[^\]]*\]/gi, '');
  const withoutMarkdown = withoutPlaceholders
    .replace(/[#*_\-]/g, '') // Remove markdown symbols
    .replace(/\s+/g, ' ') // Normalize whitespace
    .trim();
  
  return withoutMarkdown.length < 10; // Less than 10 chars of real content
}

/**
 * Get list of all placeholder descriptions in text
 */
export function extractPlaceholders(text: string): string[] {
  const matches = text.match(/\[PLACEHOLDER:?[^\]]*\]/gi);
  if (!matches) return [];
  
  return matches.map(getPlaceholderDescription);
}

/**
 * Check if note is ready for finalization (has some filled content)
 */
export function isNoteReadyToFinalize(text: string): {
  ready: boolean;
  reason?: string;
} {
  const stats = getPlaceholderStats(text);
  
  if (stats.total === 0) {
    return { ready: true }; // No placeholders = fully filled
  }
  
  if (stats.percentComplete < 10) {
    return {
      ready: false,
      reason: 'Less than 10% of placeholders filled. Please complete more fields before finalizing.',
    };
  }
  
  return { ready: true };
}
