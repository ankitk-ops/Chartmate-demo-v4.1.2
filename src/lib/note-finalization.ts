/**
 * @fileOverview Utilities for Note Finalization
 * Handles stripping unfilled placeholders and cleaning up notes
 */

/**
 * Removes unfilled placeholders from note content
 * Also removes empty lines and sections that only contained placeholders
 */
export function stripUnfilledPlaceholders(noteContent: string): string {
  if (!noteContent) return '';

  let cleaned = noteContent;

  // Step 1: Remove lines that ONLY contain placeholders (no other meaningful content)
  const lines = cleaned.split('\n');
  const filteredLines = lines.filter(line => {
    const trimmed = line.trim();
    
    // Keep empty lines (for spacing)
    if (!trimmed) return true;
    
    // Keep markdown headers
    if (trimmed.match(/^#+\s/)) return true;
    
    // Keep horizontal rules
    if (trimmed.match(/^---+$/)) return true;
    
    // Check if line only contains placeholder(s) and formatting
    const withoutPlaceholders = trimmed.replace(/\[PLACEHOLDER:?[^\]]*\]/g, '').trim();
    const withoutFormatting = withoutPlaceholders
      .replace(/\*\*/g, '') // Remove bold markers
      .replace(/^[-•]\s*/, '') // Remove bullet points
      .replace(/^-\s*\*\*[^:]+:\*\*\s*/, '') // Remove field labels like "- **Label:**"
      .replace(/^\*\*[^:]+:\*\*\s*/, '') // Remove standalone labels
      .trim();
    
    // If nothing meaningful remains after removing placeholders, skip this line
    return withoutFormatting.length > 0;
  });

  cleaned = filteredLines.join('\n');

  // Step 2: Remove any remaining standalone placeholders
  cleaned = cleaned.replace(/\[PLACEHOLDER:?[^\]]*\]/g, '___________');

  // Step 3: Clean up multiple consecutive empty lines (max 2)
  cleaned = cleaned.replace(/\n{4,}/g, '\n\n\n');

  // Step 4: Remove sections that became empty after placeholder removal
  // Match sections like "### Title\n\n### Next Title" (empty section)
  cleaned = cleaned.replace(/(###\s+[^\n]+)\n+(?=###)/g, '');

  // Step 5: Remove trailing whitespace from lines
  cleaned = cleaned.split('\n').map(line => line.trimEnd()).join('\n');

  // Step 6: Ensure proper spacing after headers
  cleaned = cleaned.replace(/(^#{1,4}\s+.+$)/gm, '$1\n');

  return cleaned.trim();
}

/**
 * Counts unfilled placeholders in content
 */
export function countPlaceholders(noteContent: string): {
  total: number;
  filled: number;
  unfilled: number;
  percentage: number;
} {
  if (!noteContent) return { total: 0, filled: 0, unfilled: 0, percentage: 0 };

  const placeholderMatches = noteContent.match(/\[PLACEHOLDER:?[^\]]*\]/g) || [];
  const total = placeholderMatches.length;
  const unfilled = total;
  const filled = 0; // In current implementation, we don't track filled vs unfilled
  const percentage = total > 0 ? 0 : 100;

  return { total, filled, unfilled, percentage };
}

/**
 * Extracts all placeholders with their context
 */
export interface PlaceholderInfo {
  placeholder: string;
  description: string;
  lineNumber: number;
  context: string;
  section: string;
}

export function extractPlaceholders(noteContent: string): PlaceholderInfo[] {
  if (!noteContent) return [];

  const lines = noteContent.split('\n');
  const placeholders: PlaceholderInfo[] = [];
  let currentSection = '';

  lines.forEach((line, index) => {
    // Track current section
    const headerMatch = line.match(/^#{1,4}\s+(.+)$/);
    if (headerMatch) {
      currentSection = headerMatch[1];
    }

    // Find placeholders in line
    const matches = line.matchAll(/\[PLACEHOLDER:?\s*([^\]]*)\]/g);
    for (const match of matches) {
      placeholders.push({
        placeholder: match[0],
        description: match[1] || 'Enter value',
        lineNumber: index + 1,
        context: line.trim(),
        section: currentSection,
      });
    }
  });

  return placeholders;
}

/**
 * Validates if a note is ready for finalization
 */
export interface ValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
  stats: {
    totalPlaceholders: number;
    criticalUnfilled: number;
    optionalUnfilled: number;
  };
}

export function validateNoteForFinalization(noteContent: string): ValidationResult {
  const result: ValidationResult = {
    isValid: true,
    errors: [],
    warnings: [],
    stats: {
      totalPlaceholders: 0,
      criticalUnfilled: 0,
      optionalUnfilled: 0,
    },
  };

  if (!noteContent || noteContent.trim().length === 0) {
    result.isValid = false;
    result.errors.push('Note content is empty');
    return result;
  }

  const placeholders = extractPlaceholders(noteContent);
  result.stats.totalPlaceholders = placeholders.length;

  // Identify critical vs optional placeholders
  const criticalKeywords = [
    'patient name',
    'date of birth',
    'date of service',
    'diagnosis',
    'assessment',
    'plan',
  ];

  placeholders.forEach(p => {
    const desc = p.description.toLowerCase();
    const isCritical = criticalKeywords.some(keyword => desc.includes(keyword));

    if (isCritical) {
      result.stats.criticalUnfilled++;
      result.warnings.push(
        `Critical field unfilled: "${p.description}" in ${p.section}`
      );
    } else {
      result.stats.optionalUnfilled++;
    }
  });

  // Add warnings for high placeholder counts
  if (result.stats.totalPlaceholders > 50) {
    result.warnings.push(
      `${result.stats.totalPlaceholders} placeholders remain. Consider filling more fields before finalizing.`
    );
  }

  if (result.stats.criticalUnfilled > 0) {
    result.warnings.push(
      `${result.stats.criticalUnfilled} critical fields are unfilled. Recommend completing these before finalization.`
    );
  }

  return result;
}

/**
 * Formats note for PDF export (strips placeholders, cleans formatting)
 */
export function formatNoteForExport(noteContent: string): string {
  let formatted = stripUnfilledPlaceholders(noteContent);

  // Additional PDF-specific formatting
  // Convert markdown bold to nothing (PDF handles its own formatting)
  // Keep the text but remove the ** markers for cleaner export
  formatted = formatted.replace(/\*\*([^*]+)\*\*/g, '$1');

  return formatted;
}
