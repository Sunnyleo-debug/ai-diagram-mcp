export { validateMermaid, type ValidationResult } from './mermaid.js';
export { validatePlantUML } from './plantuml.js';
export { validateGraphviz } from './graphviz.js';

import { validateMermaid, type ValidationResult } from './mermaid.js';
import { validatePlantUML } from './plantuml.js';
import { validateGraphviz } from './graphviz.js';
import type { DiagramType } from '../core/config.js';

export function validateDiagram(diagramType: DiagramType, code: string): ValidationResult {
  switch (diagramType) {
    case 'mermaid':
      return validateMermaid(code);
    case 'plantuml':
    case 'c4plantuml':
      return validatePlantUML(code);
    case 'graphviz':
      return validateGraphviz(code);
    default:
      return { valid: true, errors: [] };
  }
}
