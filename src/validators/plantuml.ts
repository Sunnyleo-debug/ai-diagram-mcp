import type { ValidationResult } from './mermaid.js';

export function validatePlantUML(code: string): ValidationResult {
  const errors: string[] = [];

  if (!code || code.trim().length === 0) {
    return { valid: false, errors: ['Diagram code is empty'] };
  }

  const trimmed = code.trim();

  if (!trimmed.includes('@startuml') && !trimmed.includes('@startmindmap') &&
      !trimmed.includes('@startsalt') && !trimmed.includes('@startgantt') &&
      !trimmed.includes('@startditaa') && !trimmed.includes('@startjcckit') &&
      !trimmed.includes('@startlatex') && !trimmed.includes('@startmath')) {
    errors.push('Missing @startuml or other @start* directive');
  }

  const startMatches = trimmed.match(/@start\w+/g) || [];
  const endMatches = trimmed.match(/@end\w+/g) || [];
  if (startMatches.length !== endMatches.length) {
    errors.push(`Mismatched @start*/@end* directives: ${startMatches.length} start vs ${endMatches.length} end`);
  }

  const openBrackets = (trimmed.match(/\{/g) || []).length;
  const closeBrackets = (trimmed.match(/\}/g) || []).length;
  if (openBrackets !== closeBrackets) {
    errors.push(`Mismatched curly braces: ${openBrackets} opening vs ${closeBrackets} closing`);
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
