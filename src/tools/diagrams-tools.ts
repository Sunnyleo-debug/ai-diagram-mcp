import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { SUPPORTED_DIAGRAM_TYPES, type DiagramType } from '../core/config.js';
import { renderDiagram } from '../core/kroki-client.js';
import { validateDiagram } from '../validators/index.js';

export function registerDiagramTools(server: McpServer): void {
  server.tool(
    'generate_diagram',
    'Generate a diagram from text code using Kroki. Supports Mermaid, PlantUML, Graphviz, D2, BPMN, Excalidraw and more.',
    {
      diagram_type: z
        .enum(SUPPORTED_DIAGRAM_TYPES as [string, ...string[]])
        .describe('The diagram language/type to use'),
      code: z
        .string()
        .describe('The diagram source code'),
      output_format: z
        .enum(['svg', 'png', 'pdf'])
        .optional()
        .describe('Output format (default: svg)'),
    },
    async ({ diagram_type, code, output_format }) => {
      const type = diagram_type as DiagramType;

      const validation = validateDiagram(type, code);
      if (!validation.valid) {
        return {
          content: [
            {
              type: 'text' as const,
              text: `Diagram validation failed:\n${validation.errors.join('\n')}`,
            },
          ],
          isError: true,
        };
      }

      const result = await renderDiagram(type, code, output_format);

      if (!result.success) {
        return {
          content: [
            {
              type: 'text' as const,
              text: `Failed to render diagram: ${result.error}`,
            },
          ],
          isError: true,
        };
      }

      const format = output_format || 'svg';

      if (format === 'svg') {
        const svgContent = result.data!.toString('utf-8');
        return {
          content: [
            {
              type: 'text' as const,
              text: `Diagram generated successfully (${type}, SVG):\n\n${svgContent}`,
            },
          ],
        };
      }

      return {
        content: [
          {
            type: 'text' as const,
            text: `Diagram generated successfully as ${format.toUpperCase()}. Size: ${result.data!.length} bytes. The ${format.toUpperCase()} data is encoded below.`,
          },
          {
            type: 'resource' as const,
            resource: {
              uri: `data:${result.contentType};base64,${result.data!.toString('base64')}`,
              mimeType: result.contentType!,
              blob: result.data!.toString('base64'),
            },
          },
        ],
      };
    }
  );

  server.tool(
    'validate_diagram_syntax',
    'Validate diagram source code without rendering it. Useful for checking syntax before generation.',
    {
      diagram_type: z
        .enum(SUPPORTED_DIAGRAM_TYPES as [string, ...string[]])
        .describe('The diagram language/type to validate'),
      code: z
        .string()
        .describe('The diagram source code to validate'),
    },
    async ({ diagram_type, code }) => {
      const type = diagram_type as DiagramType;
      const validation = validateDiagram(type, code);

      if (validation.valid) {
        return {
          content: [
            {
              type: 'text' as const,
              text: `✅ Diagram syntax is valid (${type}).`,
            },
          ],
        };
      }

      return {
        content: [
          {
            type: 'text' as const,
            text: `❌ Diagram validation failed (${type}):\n${validation.errors.map(e => `  - ${e}`).join('\n')}`,
          },
        ],
        isError: true,
      };
    }
  );

  server.tool(
    'list_diagram_types',
    'List all supported diagram types with descriptions and example use cases.',
    {},
    async () => {
      const descriptions: Record<string, string> = {
        mermaid: 'Flowcharts, sequence diagrams, class diagrams, gantt charts, and more (Markdown-inspired)',
        plantuml: 'UML diagrams, sequence diagrams, use case diagrams, activity diagrams',
        graphviz: 'Directed and undirected graphs, network diagrams',
        d2: 'Modern diagram scripting language with a focus on readability',
        bpmn: 'Business Process Model and Notation diagrams',
        excalidraw: 'Hand-drawn style diagrams and illustrations',
        blockdiag: 'Block diagrams',
        seqdiag: 'Sequence diagrams',
        actdiag: 'Activity diagrams',
        nwdiag: 'Network diagrams',
        rackdiag: 'Rack diagrams',
        c4plantuml: 'C4 model architecture diagrams using PlantUML',
        ditaa: 'ASCII art to diagram converter',
        erd: 'Entity-relationship diagrams',
        nomnoml: 'UML diagrams with a focus on simplicity',
        pikchr: 'Diagram language for technical diagrams',
        structurizr: 'C4 model diagrams using Structurizr DSL',
        svgbob: 'ASCII art to SVG converter',
        symbolator: 'HDL component diagram generator',
        tikz: 'LaTeX TikZ diagrams',
        vega: 'Statistical and data visualization graphics',
        vegalite: 'High-level grammar of interactive graphics',
        wavedrom: 'Digital timing diagrams',
      };

      const list = SUPPORTED_DIAGRAM_TYPES
        .map(t => `- **${t}**: ${descriptions[t] || t}`)
        .join('\n');

      return {
        content: [
          {
            type: 'text' as const,
            text: `Supported diagram types (${SUPPORTED_DIAGRAM_TYPES.length}):\n\n${list}`,
          },
        ],
      };
    }
  );
}
