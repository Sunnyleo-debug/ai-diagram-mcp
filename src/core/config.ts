export interface KrokiConfig {
  serverUrl: string;
  outputFormat: 'svg' | 'png' | 'pdf';
  timeout: number;
}

export const DEFAULT_CONFIG: KrokiConfig = {
  serverUrl: 'https://kroki.io',
  outputFormat: 'svg',
  timeout: 30000,
};

export type DiagramType =
  | 'mermaid'
  | 'plantuml'
  | 'graphviz'
  | 'd2'
  | 'bpmn'
  | 'excalidraw'
  | 'blockdiag'
  | 'seqdiag'
  | 'actdiag'
  | 'nwdiag'
  | 'rackdiag'
  | 'c4plantuml'
  | 'ditaa'
  | 'erd'
  | 'nomnoml'
  | 'pikchr'
  | 'structurizr'
  | 'svgbob'
  | 'symbolator'
  | 'tikz'
  | 'vega'
  | 'vegalite'
  | 'wavedrom';

export const SUPPORTED_DIAGRAM_TYPES: DiagramType[] = [
  'mermaid',
  'plantuml',
  'graphviz',
  'd2',
  'bpmn',
  'excalidraw',
  'blockdiag',
  'seqdiag',
  'actdiag',
  'nwdiag',
  'rackdiag',
  'c4plantuml',
  'ditaa',
  'erd',
  'nomnoml',
  'pikchr',
  'structurizr',
  'svgbob',
  'symbolator',
  'tikz',
  'vega',
  'vegalite',
  'wavedrom',
];

export function getConfig(): KrokiConfig {
  return {
    serverUrl: process.env.KROKI_SERVER_URL || DEFAULT_CONFIG.serverUrl,
    outputFormat: (process.env.KROKI_OUTPUT_FORMAT as KrokiConfig['outputFormat']) || DEFAULT_CONFIG.outputFormat,
    timeout: parseInt(process.env.KROKI_TIMEOUT || '', 10) || DEFAULT_CONFIG.timeout,
  };
}
