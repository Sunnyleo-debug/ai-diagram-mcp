export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

const MERMAID_DIAGRAM_PATTERNS: RegExp[] = [
  /^graph\s+(TD|TB|BT|RL|LR)\b/mi,
  /^flowchart\s+(TD|TB|BT|RL|LR)\b/mi,
  /^sequenceDiagram\b/m,
  /^classDiagram\b/m,
  /^stateDiagram(?:-v2)?\b/m,
  /^erDiagram\b/m,
  /^gantt\b/m,
  /^pie\b/m,
  /^mindmap\b/m,
  /^timeline\b/m,
  /^gitGraph\b/m,
  /^quadrantChart\b/m,
  /^requirementDiagram\b/m,
  /^c4context\b/m,
  /^c4container\b/m,
  /^c4component\b/m,
  /^block-beta\b/m,
  /^sankey-beta\b/m,
  /^xychart-beta\b/m,
  /^kanban\b/m,
  /^architecture-beta\b/m,
];

export function validateMermaid(code: string): ValidationResult {
  const errors: string[] = [];

  if (!code || code.trim().length === 0) {
    return { valid: false, errors: ['Diagram code is empty'] };
  }

  const trimmed = code.trim();
  const hasDiagramKeyword = MERMAID_DIAGRAM_PATTERNS.some(pattern => pattern.test(trimmed));

  if (!hasDiagramKeyword) {
    errors.push('Missing diagram type declaration (e.g., graph TD, sequenceDiagram, classDiagram, etc.)');
  }

  const openBrackets = (trimmed.match(/\{/g) || []).length;
  const closeBrackets = (trimmed.match(/\}/g) || []).length;
  if (openBrackets !== closeBrackets) {
    errors.push(`Mismatched curly braces: ${openBrackets} opening vs ${closeBrackets} closing`);
  }

  const openParens = (trimmed.match(/\(/g) || []).length;
  const closeParens = (trimmed.match(/\)/g) || []).length;
  if (openParens !== closeParens) {
    errors.push(`Mismatched parentheses: ${openParens} opening vs ${closeParens} closing`);
  }

  const lines = trimmed.split('\n');
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (line.startsWith('%%') || line.length === 0) continue;

    const unclosedQuote = (line.match(/"/g) || []).length % 2 !== 0;
    if (unclosedQuote && !line.startsWith('%%')) {
      errors.push(`Line ${i + 1}: Possible unclosed quote`);
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
