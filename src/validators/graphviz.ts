import type { ValidationResult } from './mermaid.js';

export function validateGraphviz(code: string): ValidationResult {
  const errors: string[] = [];

  if (!code || code.trim().length === 0) {
    return { valid: false, errors: ['Diagram code is empty'] };
  }

  const trimmed = code.trim();

  if (!/\b(digraph|graph|subgraph)\b/.test(trimmed)) {
    errors.push('Missing graph/digraph/subgraph declaration');
  }

  if (/\bdigraph\b/.test(trimmed) && !trimmed.includes('->') && !trimmed.includes('--')) {
    errors.push('digraph declared but no edges found (use -> for directed edges)');
  }

  const openBraces = (trimmed.match(/\{/g) || []).length;
  const closeBraces = (trimmed.match(/\}/g) || []).length;
  if (openBraces !== closeBraces) {
    errors.push(`Mismatched braces: ${openBraces} opening vs ${closeBraces} closing`);
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
